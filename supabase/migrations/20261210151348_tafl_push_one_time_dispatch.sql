create table tafl_private.push_worker_tickets(ticket_hash text primary key, expires_at timestamptz not null);
alter table tafl_private.push_worker_tickets enable row level security;
revoke all on tafl_private.push_worker_tickets from public,anon,authenticated;
create function tafl_private.push_authorize(ticket text) returns jsonb language plpgsql security definer set search_path='' as $$
declare h text; s text;
begin
 if coalesce(ticket,'')!~'^[a-f0-9]{64}$' then return jsonb_build_object('error','UNAUTHORIZED');end if;
 delete from tafl_private.push_worker_tickets where expires_at<=now();
 delete from tafl_private.push_worker_tickets where ticket_hash=encode(extensions.digest(ticket,'sha256'),'hex') and expires_at>now() returning ticket_hash into h;
 if h is null then return jsonb_build_object('error','UNAUTHORIZED');end if;
 select secret into s from tafl_private.push_worker_secret;
 return jsonb_build_object('ok',true,'secret',s);
end $$;
revoke all on function tafl_private.push_authorize(text) from public,anon,authenticated;
grant execute on function tafl_private.push_authorize(text) to service_role;
create function public.tafl_push_authorize(ticket text) returns jsonb language sql security invoker set search_path='' as $$select tafl_private.push_authorize(ticket)$$;
revoke all on function public.tafl_push_authorize(text) from public,anon,authenticated;
grant execute on function public.tafl_push_authorize(text) to service_role;
create or replace function tafl_private.push_tick() returns void language plpgsql security definer set search_path='' as $$
declare t text;
begin
 if exists(select 1 from tafl_private.push_deliveries where (state='pending' and available_at<=now()) or (state='leased' and lease_until<=now())) then
  delete from tafl_private.push_worker_tickets where expires_at<=now();
  t:=encode(extensions.gen_random_bytes(32),'hex');
  insert into tafl_private.push_worker_tickets values(encode(extensions.digest(t,'sha256'),'hex'),now()+interval '45 seconds');
  perform net.http_post(url=>'https://nzwzqodtaizvdvrafdul.supabase.co/functions/v1/tafl-push',headers=>jsonb_build_object('Content-Type','application/json','x-tafl-worker',t),body=>'{}'::jsonb,timeout_milliseconds=>15000);
 end if;
end $$;
update tafl_private.push_worker_secret set secret=encode(extensions.gen_random_bytes(32),'hex');
