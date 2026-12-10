create extension if not exists pg_cron;
create extension if not exists pg_net;

create table tafl_private.push_devices(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null,
 installation uuid not null unique,
 token text not null unique check(length(token) between 30 and 4096),
 proof_hash text not null,
 locale text not null check(locale in ('en','ru','es')),
 package_name text not null check(package_name in ('com.taflclub','com.taflclub.test')),
 games boolean not null default true,
 invitations boolean not null default true,
 friends boolean not null default true,
 foreground_room uuid,
 foreground_at timestamptz,
 updated_at timestamptz not null default now()
);
create index push_devices_owner on tafl_private.push_devices(user_id);
alter table tafl_private.push_devices enable row level security;
revoke all on tafl_private.push_devices from public,anon,authenticated;

create table tafl_private.push_events(
 id uuid primary key default gen_random_uuid(),
 recipient uuid not null, kind text not null check(kind in ('turn','finished','joined','invite','invite_accepted','friend_request','friend_accepted')),
 object_id uuid not null, room_id uuid, event_key text not null unique,
 created_at timestamptz not null default now(), expires_at timestamptz not null,
 details jsonb not null default '{}'
);
create table tafl_private.push_deliveries(
 id uuid primary key default gen_random_uuid(),event_id uuid not null references tafl_private.push_events(id) on delete cascade,
 device_id uuid not null references tafl_private.push_devices(id) on delete cascade,
 state text not null default 'pending' check(state in ('pending','leased','sent','skipped','failed')),
 attempts int not null default 0,available_at timestamptz not null default now(), lease_until timestamptz,
 lease_id uuid, last_error text, unique(event_id,device_id)
);
create index push_due on tafl_private.push_deliveries(available_at) where state in ('pending','leased');
alter table tafl_private.push_events enable row level security;
alter table tafl_private.push_deliveries enable row level security;
revoke all on tafl_private.push_events,tafl_private.push_deliveries from public,anon,authenticated;
-- Shared secret for scheduled invocations; never returned to a client.
create table tafl_private.push_worker_secret(singleton boolean primary key default true check(singleton), secret text not null);
insert into tafl_private.push_worker_secret(secret) values(encode(extensions.gen_random_bytes(32),'hex'));
alter table tafl_private.push_worker_secret enable row level security;
revoke all on tafl_private.push_worker_secret from public,anon,authenticated;

create function tafl_private.push_device_action(action text,payload jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); inst uuid; proof text; tok text; existing tafl_private.push_devices; prefs jsonb; room uuid;
begin
 if u is null then raise exception 'AUTH_REQUIRED';end if;
 if exists(select 1 from tafl_private.merged_accounts where source_id=u) then return jsonb_build_object('error','ACCOUNT_MERGED');end if;
 if coalesce(payload->>'installation','')!~'^[0-9a-fA-F-]{36}$' or coalesce(payload->>'proof','')!~'^[0-9a-f]{64}$' then return jsonb_build_object('error','INVALID_DEVICE');end if;
 inst:=(payload->>'installation')::uuid;proof:=encode(extensions.digest(payload->>'proof','sha256'),'hex');
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(inst::text,1441));
 select * into existing from tafl_private.push_devices where installation=inst;
 if found and existing.proof_hash<>proof then return jsonb_build_object('error','INVALID_DEVICE');end if;
 if action='unregister' then
  delete from tafl_private.push_devices where installation=inst and user_id=u and proof_hash=proof;
  return jsonb_build_object('ok',true);
 end if;
 if action='presence' then
  if coalesce(payload->>'room_id','')~'^[0-9a-fA-F-]{36}$' then
   select id into room from tafl_private.rooms where id::text=payload->>'room_id' and u in(host_id,guest_id) and winner=0;
  end if;
  update tafl_private.push_devices set foreground_room=room,foreground_at=case when room is not null then now() else null end,updated_at=now() where installation=inst and user_id=u and proof_hash=proof;
  return jsonb_build_object('ok',true);
 end if;
 if action<>'register' then return jsonb_build_object('error','INVALID_ACTION');end if;
 tok:=payload->>'token';prefs:=coalesce(payload->'preferences','{}');
 if tok is null or length(tok) not between 30 and 4096 or coalesce(payload->>'package_name','') not in('com.taflclub','com.taflclub.test') or coalesce(payload->>'locale','') not in('en','ru','es') then return jsonb_build_object('error','INVALID_DEVICE');end if;
 if exists(select 1 from tafl_private.push_devices where token=tok and installation<>inst) then return jsonb_build_object('error','TOKEN_IN_USE');end if;
 if existing.id is not null and (existing.user_id<>u or existing.token<>tok) then delete from tafl_private.push_devices where id=existing.id;end if;
 insert into tafl_private.push_devices as d(user_id,installation,token,proof_hash,locale,package_name,games,invitations,friends)
 values(u,inst,tok,proof,payload->>'locale',payload->>'package_name',coalesce((prefs->>'games')::boolean,true),coalesce((prefs->>'invitations')::boolean,true),coalesce((prefs->>'friends')::boolean,true))
 on conflict(installation) do update set locale=excluded.locale,package_name=excluded.package_name,games=excluded.games,invitations=excluded.invitations,friends=excluded.friends,updated_at=now();
 return jsonb_build_object('ok',true);
end $$;
revoke all on function tafl_private.push_device_action(text,jsonb) from public,anon;
grant execute on function tafl_private.push_device_action(text,jsonb) to authenticated;
create function public.tafl_push_device(action text,payload jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$ select tafl_private.push_device_action(action,payload) $$;
revoke all on function public.tafl_push_device(text,jsonb) from public,anon;
grant execute on function public.tafl_push_device(text,jsonb) to authenticated;

create function tafl_private.push_enqueue(u uuid,k text,obj uuid,room uuid,dedupe text,expiry timestamptz,extra jsonb default '{}') returns void language plpgsql security definer set search_path='' as $$
declare eid uuid;
begin
 if u is null or expiry<=now() or not exists(select 1 from tafl_private.push_devices where user_id=u and updated_at>now()-interval '60 days') then return;end if;
 insert into tafl_private.push_events(recipient,kind,object_id,room_id,event_key,expires_at,details)
 values(u,k,obj,room,dedupe||':'||u::text,expiry,extra) on conflict(event_key) do nothing returning id into eid;
 if eid is null then return;end if;
 insert into tafl_private.push_deliveries(event_id,device_id)
 select eid,d.id from tafl_private.push_devices d where d.user_id=u and d.updated_at>now()-interval '60 days' and
 case when k in ('turn','finished','joined') then d.games when k in ('invite','invite_accepted') then d.invitations else d.friends end;
end $$;
revoke all on function tafl_private.push_enqueue(uuid,text,uuid,uuid,text,timestamptz,jsonb) from public,anon,authenticated;

create function tafl_private.push_room_event() returns trigger language plpgsql security definer set search_path='' as $$
declare ply int; nxt uuid; expiry timestamptz;
begin
 if new.host_id<>old.host_id or new.guest_id is distinct from old.guest_id and old.guest_id is not null then return new;end if;
 if new.status='paired' and old.status='waiting' and new.guest_id is not null then
  perform tafl_private.push_enqueue(new.host_id,'joined',new.id,new.id,'joined:'||new.id,least(new.expires_at,now()+interval '10 minutes'));return new;
 end if;
 if new.winner<>0 and old.winner=0 and new.guest_id is not null then
  perform tafl_private.push_enqueue(new.host_id,'finished',new.id,new.id,'finished:'||new.id,now()+interval '1 day');
  perform tafl_private.push_enqueue(new.guest_id,'finished',new.id,new.id,'finished:'||new.id,now()+interval '1 day');return new;
 end if;
 if new.status='paired' and new.winner=0 and jsonb_array_length(new.moves)>jsonb_array_length(old.moves) then
  ply:=jsonb_array_length(new.moves);nxt:=case when 1+ply%2=new.host_side then new.host_id else new.guest_id end;
  expiry:=least(new.expires_at,now()+case when new.clock_minutes>0 then interval '2 minutes' else interval '1 day' end);
  perform tafl_private.push_enqueue(nxt,'turn',new.id,new.id,'turn:'||new.id||':'||ply,expiry,jsonb_build_object('ply',ply));
 end if;
 return new;
exception when others then raise warning 'push room enqueue failed: %',sqlstate;return new;
end $$;
revoke all on function tafl_private.push_room_event() from public,anon,authenticated;
create trigger push_room_event after update on tafl_private.rooms for each row execute function tafl_private.push_room_event();

create function tafl_private.push_invite_event() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' and new.status='pending' then
  perform tafl_private.push_enqueue(new.recipient,'invite',new.id,null,tg_table_name||':invite:'||new.id,least(new.expires_at,now()+interval '1 day'),jsonb_build_object('table',tg_table_name));
 elsif tg_op='UPDATE' and old.status='pending' and new.status='accepted' and new.new_room_id is not null then
  perform tafl_private.push_enqueue(new.sender,'invite_accepted',new.id,new.new_room_id,tg_table_name||':accepted:'||new.id,now()+interval '10 minutes',jsonb_build_object('table',tg_table_name));
 end if;return new;
exception when others then raise warning 'push invite enqueue failed: %',sqlstate;return new;
end $$;
revoke all on function tafl_private.push_invite_event() from public,anon,authenticated;
create trigger push_invite_event after insert or update of status on tafl_private.invites for each row execute function tafl_private.push_invite_event();
create trigger push_direct_event after insert or update of status on tafl_private.direct_invites for each row execute function tafl_private.push_invite_event();

create function tafl_private.push_friend_event() returns trigger language plpgsql security definer set search_path='' as $$
declare peer uuid; stamp text;
begin
 if tg_op='UPDATE' and old.status=new.status then return new;end if;
 peer:=case when new.sender=new.a then new.b else new.a end;stamp:=extract(epoch from new.updated_at)::text;
 if new.status='pending' then perform tafl_private.push_enqueue(peer,'friend_request',new.id,null,'friend:request:'||new.id||':'||stamp,now()+interval '1 day');
 elsif tg_op='UPDATE' and old.status='pending' and new.status='accepted' then perform tafl_private.push_enqueue(new.sender,'friend_accepted',new.id,null,'friend:accepted:'||new.id||':'||stamp,now()+interval '1 day');end if;
 return new;
exception when others then raise warning 'push friend enqueue failed: %',sqlstate;return new;
end $$;
revoke all on function tafl_private.push_friend_event() from public,anon,authenticated;
create trigger push_friend_event after insert or update of status on tafl_private.friends for each row execute function tafl_private.push_friend_event();

create function tafl_private.push_merged_event() returns trigger language plpgsql security definer set search_path='' as $$
begin delete from tafl_private.push_devices where user_id=new.source_id;return new;end $$;
revoke all on function tafl_private.push_merged_event() from public,anon,authenticated;
create trigger push_merged_event after insert on tafl_private.merged_accounts for each row execute function tafl_private.push_merged_event();

create function tafl_private.push_valid(e tafl_private.push_events,d tafl_private.push_devices) returns boolean language plpgsql stable set search_path='' as $$
begin
 if e.recipient<>d.user_id or e.expires_at<=now() or d.updated_at<now()-interval '60 days' then return false;end if;
 if e.kind in('turn','finished','joined') then
  if not d.games then return false;end if;
  if d.foreground_room=e.room_id and d.foreground_at>now()-interval '45 seconds' then return false;end if;
  return exists(select 1 from tafl_private.rooms r where r.id=e.room_id and e.recipient in(r.host_id,r.guest_id) and
   case e.kind when 'turn' then r.winner=0 and r.status='paired' and r.expires_at>now() and jsonb_array_length(r.moves)=(e.details->>'ply')::int when 'joined' then r.winner=0 and r.status='paired' and r.expires_at>now() else r.winner<>0 end);
 elsif e.kind in('invite','invite_accepted') then
  if not d.invitations then return false;end if;
  if e.details->>'table'='direct_invites' then return exists(select 1 from tafl_private.direct_invites i where i.id=e.object_id and ((e.kind='invite' and i.recipient=e.recipient and i.status='pending' and i.expires_at>now()) or (e.kind='invite_accepted' and i.sender=e.recipient and i.status='accepted')));
  else return exists(select 1 from tafl_private.invites i where i.id=e.object_id and ((e.kind='invite' and i.recipient=e.recipient and i.status='pending' and i.expires_at>now()) or (e.kind='invite_accepted' and i.sender=e.recipient and i.status='accepted')));end if;
 else
  return d.friends and exists(select 1 from tafl_private.friends f where f.id=e.object_id and e.recipient in(f.a,f.b) and ((e.kind='friend_request' and f.status='pending' and f.sender<>e.recipient) or (e.kind='friend_accepted' and f.status='accepted' and f.sender=e.recipient)));
 end if;
end $$;
revoke all on function tafl_private.push_valid(tafl_private.push_events,tafl_private.push_devices) from public,anon,authenticated;

create function tafl_private.push_worker(action text,payload jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb; batch uuid:=gen_random_uuid(); did uuid; status text;
begin
 if not exists(select 1 from tafl_private.push_worker_secret where secret=payload->>'secret') then return jsonb_build_object('error','UNAUTHORIZED');end if;
 if action='health' then return jsonb_build_object('ok',true);end if;
 if action='claim' then
  update tafl_private.push_deliveries q set state='skipped' from tafl_private.push_events e,tafl_private.push_devices d where q.event_id=e.id and q.device_id=d.id and q.state in('pending','leased') and (q.state='pending' or q.lease_until<=now()) and not tafl_private.push_valid(e,d);
  update tafl_private.push_deliveries set state='failed' where state in('pending','leased') and attempts>=5 and (state='pending' or lease_until<=now());
  with due as (select q.id from tafl_private.push_deliveries q join tafl_private.push_events e on e.id=q.event_id join tafl_private.push_devices d on d.id=q.device_id where (q.state='pending' or (q.state='leased' and q.lease_until<=now())) and q.available_at<=now() and q.attempts<5 and tafl_private.push_valid(e,d) order by q.available_at limit 25 for update of q skip locked),
  claimed as (update tafl_private.push_deliveries q set state='leased',lease_until=now()+interval '2 minutes',lease_id=batch,attempts=q.attempts+1 from due where q.id=due.id returning q.*)
  select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'lease_id',batch,'token',d.token,'locale',d.locale,'package_name',d.package_name,'kind',e.kind,'object_id',e.object_id,'room_id',e.room_id,'expires_at',e.expires_at)), '[]') into result from claimed q join tafl_private.push_events e on e.id=q.event_id join tafl_private.push_devices d on d.id=q.device_id;
  return result;
 end if;
 if action='complete' then
  did:=(payload->>'id')::uuid;status:=payload->>'status';
  if status not in('sent','retry','invalid','failed') then return jsonb_build_object('error','INVALID_ACTION');end if;
  if status='invalid' then
   delete from tafl_private.push_devices d using tafl_private.push_deliveries q where q.id=did and q.device_id=d.id and q.state='leased' and q.lease_id::text=payload->>'lease_id';
  else
   update tafl_private.push_deliveries q set state=case when status='retry' and q.attempts<5 then 'pending' when status='sent' then 'sent' else 'failed' end,available_at=now()+make_interval(secs=>least(300,15*(2^q.attempts)::int)),lease_until=null,lease_id=null,last_error=left(coalesce(payload->>'error',''),100) where q.id=did and q.state='leased' and q.lease_id::text=payload->>'lease_id';
  end if;return jsonb_build_object('ok',true);
 end if;
 return jsonb_build_object('error','INVALID_ACTION');
end $$;
revoke all on function tafl_private.push_worker(text,jsonb) from public,anon,authenticated;
grant execute on function tafl_private.push_worker(text,jsonb) to service_role;
create function public.tafl_push_worker(action text,payload jsonb default '{}') returns jsonb language sql security invoker set search_path='' as $$select tafl_private.push_worker(action,payload)$$;
revoke all on function public.tafl_push_worker(text,jsonb) from public,anon,authenticated;
grant execute on function public.tafl_push_worker(text,jsonb) to service_role;

create function tafl_private.push_tick() returns void language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from tafl_private.push_deliveries where (state='pending' and available_at<=now()) or (state='leased' and lease_until<=now())) then
  perform net.http_post(url=>'https://nzwzqodtaizvdvrafdul.supabase.co/functions/v1/tafl-push',headers=>jsonb_build_object('Content-Type','application/json','x-tafl-worker',(select secret from tafl_private.push_worker_secret)),body=>'{}'::jsonb,timeout_milliseconds=>10000);
 end if;
end $$;
revoke all on function tafl_private.push_tick() from public,anon,authenticated;
select cron.schedule('tafl-push-dispatch','10 seconds','select tafl_private.push_tick()');
select cron.schedule('tafl-push-cleanup','15 4 * * *',$cleanup$delete from tafl_private.push_events where created_at<now()-interval '7 days';delete from tafl_private.push_devices where updated_at<now()-interval '60 days';$cleanup$);
