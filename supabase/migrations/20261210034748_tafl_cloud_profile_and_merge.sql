-- Cloud data is private; only the authenticated linked owner can read/write.
create table tafl_private.cloud_records (
 user_id uuid not null, key text not null, value jsonb, rev bigint not null default 1,
 updated_at timestamptz not null default now(), primary key(user_id,key),
 check (char_length(key)<=150), check(rev>0)
);
alter table tafl_private.cloud_records enable row level security;
revoke all on tafl_private.cloud_records from public,anon,authenticated;
create table tafl_private.merge_tickets (
 ticket uuid primary key default gen_random_uuid(), source_id uuid not null,
 expires_at timestamptz not null default now()+interval '15 minutes'
);
alter table tafl_private.merge_tickets enable row level security;
revoke all on tafl_private.merge_tickets from public,anon,authenticated;
create table tafl_private.merged_accounts (
 source_id uuid primary key, target_id uuid not null, merged_at timestamptz not null default now(),
 check(source_id<>target_id)
);
alter table tafl_private.merged_accounts enable row level security;
revoke all on tafl_private.merged_accounts from public,anon,authenticated;
create function tafl_private.google_linked(u uuid) returns boolean language sql stable set search_path='' as $$
 select exists(select 1 from auth.users x join auth.identities i on i.user_id=x.id where x.id=u and not x.is_anonymous and i.provider='google')
$$;
revoke all on function tafl_private.google_linked(uuid) from public,anon,authenticated;
create function tafl_private.account_action(action text,payload jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); source uuid; ticket_id uuid; entry jsonb; k text; expected bigint; actual bigint; data jsonb; p tafl_private.players; rel tafl_private.friends; peer uuid; transferred int:=0; x jsonb; conflicts text[]:='{}';
begin
 if u is null then raise exception 'AUTH_REQUIRED';end if;
 if exists(select 1 from tafl_private.merged_accounts where source_id=u) then return jsonb_build_object('error','ACCOUNT_MERGED');end if;
 if action='merge_ticket' then
  if not exists(select 1 from auth.users where id=u and is_anonymous) then return jsonb_build_object('error','GUEST_REQUIRED');end if;
  delete from tafl_private.merge_tickets where expires_at<now() or source_id=u;
  insert into tafl_private.merge_tickets(source_id) values(u) returning ticket into ticket_id;
  return jsonb_build_object('ticket',ticket_id);
 end if;
 if not tafl_private.google_linked(u) then return jsonb_build_object('error','GOOGLE_REQUIRED');end if;
 if action='merge_guest' then
  perform pg_catalog.pg_advisory_xact_lock(20201209);
  select source_id into source from tafl_private.merge_tickets where ticket::text=payload->>'ticket' and expires_at>now() for update;
  if not found then return jsonb_build_object('error','MERGE_TICKET_EXPIRED');end if;
  if source=u then delete from tafl_private.merge_tickets t where t.source_id=source;return jsonb_build_object('ok',true,'rooms',0);end if;
  if not exists(select 1 from auth.users where id=source and is_anonymous) or exists(select 1 from tafl_private.merged_accounts m where m.source_id=source) then return jsonb_build_object('error','GUEST_REQUIRED');end if;
  -- A game between these two accounts cannot have the same owner on both seats.
  if exists(select 1 from tafl_private.rooms where (host_id=source and guest_id=u) or (host_id=u and guest_id=source)) then return jsonb_build_object('error','MERGE_SELF_GAME');end if;
  update tafl_private.rooms set host_id=u where host_id=source;get diagnostics transferred=row_count;
  update tafl_private.rooms set guest_id=u where guest_id=source;get diagnostics actual=row_count;transferred:=transferred+actual;
  delete from tafl_private.invites where (sender=source and recipient=u) or (sender=u and recipient=source);
  delete from tafl_private.direct_invites where (sender=source and recipient=u) or (sender=u and recipient=source);
  update tafl_private.invites set sender=u where sender=source;
  update tafl_private.invites set recipient=u where recipient=source;
  update tafl_private.direct_invites set sender=u where sender=source;
  update tafl_private.direct_invites set recipient=u where recipient=source;
  for rel in select * from tafl_private.friends where a=source or b=source loop
   peer:=case when rel.a=source then rel.b else rel.a end;
   delete from tafl_private.friends where id=rel.id;
   if peer=u then continue;end if;
   insert into tafl_private.friends as f(id,a,b,sender,status,updated_at) values(rel.id,least(u,peer),greatest(u,peer),case when rel.sender=source then u else peer end,rel.status,rel.updated_at)
   on conflict(a,b) do update set status=case when f.status='accepted' or excluded.status='accepted' then 'accepted' when excluded.updated_at>f.updated_at then excluded.status else f.status end,sender=case when excluded.updated_at>f.updated_at then excluded.sender else f.sender end,updated_at=greatest(f.updated_at,excluded.updated_at);
  end loop;
  if not exists(select 1 from tafl_private.players where user_id=u) then update tafl_private.players set user_id=u where user_id=source;else delete from tafl_private.players where user_id=source;end if;
  delete from tafl_private.lookup_limits where user_id=source;
  insert into tafl_private.merged_accounts(source_id,target_id) values(source,u);
  delete from tafl_private.merge_tickets t where t.source_id=source;
  return jsonb_build_object('ok',true,'rooms',transferred);
 end if;
 if action='cloud_sync' then
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text,3030));
  if jsonb_typeof(coalesce(payload->'patch','[]'::jsonb))<>'array' or octet_length(payload::text)>5000000 then return jsonb_build_object('error','CLOUD_LIMIT');end if;
  if jsonb_array_length(coalesce(payload->'patch','[]'::jsonb))>2000 then return jsonb_build_object('error','CLOUD_LIMIT');end if;
  for entry in select value from jsonb_array_elements(coalesce(payload->'patch','[]'::jsonb)) loop
   k:=entry->>'key';
   if k is null or k!~'^(result|save|custom|puzzle-ledger|puzzle-progress|legacy-puzzle|legacy-tactic):[A-Za-z0-9_.:-]{1,120}$|^(profile|avatar|puzzle-active|puzzle-meta)$' or not(entry?'value') or coalesce(entry->>'base','')!~'^[0-9]{1,15}$' or octet_length((entry->'value')::text)>650000 then return jsonb_build_object('error','CLOUD_INVALID');end if;
   expected:=(entry->>'base')::bigint;
   select rev into actual from tafl_private.cloud_records where user_id=u and key=k;
   if coalesce(actual,0)<>expected then conflicts:=array_append(conflicts,k);end if;
  end loop;
  if cardinality(conflicts)=0 then
   for entry in select value from jsonb_array_elements(coalesce(payload->'patch','[]'::jsonb)) loop
    insert into tafl_private.cloud_records as c(user_id,key,value) values(u,entry->>'key',entry->'value') on conflict(user_id,key) do update set value=excluded.value,rev=c.rev+1,updated_at=now();
   end loop;
   if (select count(*) from tafl_private.cloud_records where user_id=u)>10000 or (select coalesce(sum(octet_length(value::text)),0) from tafl_private.cloud_records where user_id=u)>5000000 then raise exception 'CLOUD_LIMIT';end if;
  end if;
  select coalesce(jsonb_object_agg(key,jsonb_build_object('rev',rev,'value',value)),'{}'::jsonb) into data from tafl_private.cloud_records where user_id=u;
  return jsonb_build_object('entries',data,'conflicts',to_jsonb(conflicts));
 end if;
 return jsonb_build_object('error','INVALID_ACTION');
end $$;
revoke all on function tafl_private.account_action(text,jsonb) from public,anon;
grant execute on function tafl_private.account_action(text,jsonb) to authenticated;
create function public.tafl_account_action(action text,payload jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$ select tafl_private.account_action(action,payload) $$;
revoke all on function public.tafl_account_action(text,jsonb) from public,anon;
grant execute on function public.tafl_account_action(text,jsonb) to authenticated;
-- Restrict new social links to real Google identities; legacy friendships stay intact.
do $$ declare d text; k text; begin
 select pg_get_functiondef('tafl_private.friends_action(text,jsonb)'::regprocedure) into d;
 k:=' if u is null then raise exception ''AUTH_REQUIRED'';end if;';
 if strpos(d,k)=0 then raise exception 'friends auth guard missing';end if;
 d:=replace(d,k,k||chr(10)||' if exists(select 1 from tafl_private.merged_accounts where source_id=u) then return jsonb_build_object(''error'',''ACCOUNT_MERGED'');end if;');
 k:=' if action=''profile'' then return tafl_private.player_payload(p);end if;';
 if strpos(d,k)=0 then raise exception 'profile marker missing';end if;
 d:=replace(d,k,k||chr(10)||$f$ if action in ('friend_search','friend_request','friend_accept') and not tafl_private.google_linked(u) then return jsonb_build_object('error','GOOGLE_REQUIRED');end if;
 if action='friend_search' then
  n:=left(trim(coalesce(payload->>'name_query','')),32);
  if char_length(n)<2 then return jsonb_build_object('error','INVALID_PLAYER_CODE');end if;
  insert into tafl_private.lookup_limits as l(user_id,window_start,attempts) values(u,now(),1) on conflict(user_id) do update set attempts=case when l.window_start<now()-interval '1 minute' then 1 else l.attempts+1 end,window_start=case when l.window_start<now()-interval '1 minute' then now() else l.window_start end returning l.attempts into attempts;
  if attempts>20 then return jsonb_build_object('error','RATE_LIMIT');end if;
  return (select coalesce(jsonb_agg(tafl_private.player_payload(q)),'[]'::jsonb) from (select p2.* from tafl_private.players p2 where p2.user_id<>u and tafl_private.google_linked(p2.user_id) and strpos(lower(p2.name),lower(n))>0 order by (lower(p2.name)=lower(n)) desc,p2.name,p2.code limit 20) q);
 end if;$f$);
 k:='  if target=u then return jsonb_build_object(''error'',''SELF_FRIEND'');end if;';
 if strpos(d,k)=0 then raise exception 'target guard missing';end if;
 d:=replace(d,k,k||chr(10)||'  if not tafl_private.google_linked(target) then return jsonb_build_object(''error'',''FRIEND_GOOGLE_REQUIRED'');end if;');
 k:='  if action=''friend_accept'' and rel.status=''accepted'' then return tafl_private.friend_payload(rel,u);end if;';
 if strpos(d,k)=0 then raise exception 'accept marker missing';end if;
 d:=replace(d,k,k||chr(10)||'  if action=''friend_accept'' and not tafl_private.google_linked(case when rel.a=u then rel.b else rel.a end) then return jsonb_build_object(''error'',''FRIEND_GOOGLE_REQUIRED'');end if;');
 execute d;
 select pg_get_functiondef('tafl_private.room_action(text,jsonb)'::regprocedure) into d;
 d:=regexp_replace(d,'(if u is null then raise exception ''AUTH_REQUIRED'';[ ]*end if;)','\1'||chr(10)||' if exists(select 1 from tafl_private.merged_accounts where source_id=u) then return jsonb_build_object(''error'',''ACCOUNT_MERGED'');end if;');
 if strpos(d,'ACCOUNT_MERGED')=0 then raise exception 'room guard missing';end if;execute d;
 select pg_get_functiondef('tafl_private.social_action(text,jsonb)'::regprocedure) into d;
 d:=regexp_replace(d,'(if u is null then raise exception ''AUTH_REQUIRED'';[ ]*end if;)','\1'||chr(10)||' if exists(select 1 from tafl_private.merged_accounts where source_id=u) then return jsonb_build_object(''error'',''ACCOUNT_MERGED'');end if;');
 if strpos(d,'ACCOUNT_MERGED')=0 then raise exception 'social guard missing';end if;execute d;
end $$;
