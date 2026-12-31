-- Premium belongs to the game account. A Google Play purchase is linked once, to the
-- first Google-linked game account that presents its signed receipt.
-- Only a SHA-256 of the purchase token is stored, never the token or the order.
create table tafl_private.premium_receipts (
 token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
 -- Null when the account was deleted (the purchase can be linked again),
 -- or when a refund arrived for a purchase that nobody had linked.
 user_id uuid references auth.users(id) on delete set null,
 linked_at timestamptz,
 voided_at timestamptz
);
create index premium_receipts_owner on tafl_private.premium_receipts(user_id) where voided_at is null;
alter table tafl_private.premium_receipts enable row level security;
revoke all on tafl_private.premium_receipts from public,anon,authenticated;

create function tafl_private.premium_owned(u uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from tafl_private.premium_receipts where user_id=u and voided_at is null)
$$;
revoke all on function tafl_private.premium_owned(uuid) from public,anon,authenticated;

-- The signed-in player sees only their own state.
create function tafl_private.premium_status() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'AUTH_REQUIRED';end if;
 return jsonb_build_object('owned',tafl_private.premium_owned(u));
end $$;
revoke all on function tafl_private.premium_status() from public,anon;
grant execute on function tafl_private.premium_status() to authenticated;
create function public.tafl_premium_status() returns jsonb language sql stable security invoker set search_path='' as $$ select tafl_private.premium_status() $$;
revoke all on function public.tafl_premium_status() from public,anon;
grant execute on function public.tafl_premium_status() to authenticated;

-- Called only by the tafl-premium Edge Function, after it verified Google's signature and the user.
create function public.tafl_premium_claim(p_user uuid,p_hash text) returns jsonb language plpgsql security definer set search_path='' as $$
declare r tafl_private.premium_receipts; s text;
begin
 if not tafl_private.google_linked(p_user) then return jsonb_build_object('owned',false,'state','google_required');end if;
 insert into tafl_private.premium_receipts(token_hash,user_id,linked_at) values(p_hash,p_user,now()) on conflict(token_hash) do nothing;
 select * into r from tafl_private.premium_receipts where token_hash=p_hash for update;
 if r.voided_at is not null then s:='voided';
 elsif r.user_id is null then
  update tafl_private.premium_receipts set user_id=p_user,linked_at=now() where token_hash=p_hash;s:='linked';
 elsif r.user_id=p_user then s:='linked';
 else s:='other_account';end if;
 return jsonb_build_object('owned',tafl_private.premium_owned(p_user),'state',s);
end $$;
revoke all on function public.tafl_premium_claim(uuid,text) from public,anon,authenticated;
grant execute on function public.tafl_premium_claim(uuid,text) to service_role;

-- Refunds and chargebacks reported by Google Play. An unknown purchase is stored too,
-- so its old receipt cannot be linked afterwards.
create function public.tafl_premium_void(p_hashes text[]) returns integer language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 if p_hashes is null or cardinality(p_hashes)>1000 then raise exception 'INVALID_BATCH';end if;
 insert into tafl_private.premium_receipts as r(token_hash,voided_at) select distinct h,now() from unnest(p_hashes) h
 on conflict(token_hash) do update set voided_at=excluded.voided_at where r.voided_at is null;
 get diagnostics n=row_count;return n;
end $$;
revoke all on function public.tafl_premium_void(text[]) from public,anon,authenticated;
grant execute on function public.tafl_premium_void(text[]) to service_role;
