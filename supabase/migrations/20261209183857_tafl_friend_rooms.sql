-- Tafl Club 0.20.0: private friend rooms, no game moves yet.
create schema if not exists tafl_private;
revoke all on schema tafl_private from public, anon, authenticated;
grant usage on schema tafl_private to authenticated;
create table tafl_private.rooms (
 id uuid primary key default gen_random_uuid(),
 code text not null unique check (code ~ '^[A-Z0-9]{6}$'),
 host_id uuid not null,
 guest_id uuid,
 host_name text not null check (char_length(host_name) between 1 and 32),
 guest_name text check (char_length(guest_name) between 1 and 32),
 family text not null check (family in ('brandubh','tablut','copenhagen','berserk')),
 board_size int not null check (board_size in (7,9,11,13) and (family <> 'berserk' or board_size <> 7)),
 host_side int not null check (host_side in (1,2)),
 clock_minutes int not null check (clock_minutes in (0,5,10,20)),
 status text not null default 'waiting' check (status in ('waiting','paired','closed')),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '30 minutes',
 check (host_id <> guest_id)
);
create index rooms_host_idx on tafl_private.rooms(host_id);
create index rooms_guest_idx on tafl_private.rooms(guest_id);
create table tafl_private.lookup_limits (user_id uuid primary key, window_start timestamptz not null, attempts int not null);
alter table tafl_private.rooms enable row level security;
alter table tafl_private.lookup_limits enable row level security;
revoke all on all tables in schema tafl_private from public, anon, authenticated;
create function tafl_private.room_payload(r tafl_private.rooms, viewer uuid, preview boolean default false)
returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',case when preview then null else r.id end,'code',case when preview then null else r.code end,
 'host_name',r.host_name,'guest_name',r.guest_name,'family',r.family,'board_size',r.board_size,
 'host_side',r.host_side,'clock_minutes',r.clock_minutes,'status',r.status,'is_host',r.host_id=viewer,'expires_at',r.expires_at)
$$;
revoke all on function tafl_private.room_payload(tafl_private.rooms,uuid,boolean) from public, anon, authenticated;
create function tafl_private.room_action(action text, payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r tafl_private.rooms; c text; n text; f text; sz int; side int; tm int;
 chars text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; v bigint; i int; attempts int;
begin
 if u is null then raise exception 'AUTH_REQUIRED'; end if;
 if action='current' then
   select * into r from tafl_private.rooms where (host_id=u or guest_id=u) and status in ('waiting','paired') and expires_at>now() order by created_at desc limit 1;
   if not found then return null; end if;
   return tafl_private.room_payload(r,u);
 end if;
 if action in ('preview','join') then
   c:=upper(trim(coalesce(payload->>'code','')));
   if c !~ '^[A-Z0-9]{6}$' then return jsonb_build_object('error','INVALID_CODE'); end if;
   insert into tafl_private.lookup_limits as l(user_id,window_start,attempts) values(u,now(),1)
   on conflict(user_id) do update set attempts=case when l.window_start<now()-interval '1 minute' then 1 else l.attempts+1 end,
   window_start=case when l.window_start<now()-interval '1 minute' then now() else l.window_start end returning lookup_limits.attempts into attempts;
   if attempts>20 then return jsonb_build_object('error','RATE_LIMIT'); end if;
   if action='preview' then
     select * into r from tafl_private.rooms where code=c and status='waiting' and expires_at>now() and host_id<>u;
     if not found then return jsonb_build_object('error','ROOM_UNAVAILABLE'); end if;
     return tafl_private.room_payload(r,u,true);
   end if;
 end if;
 -- Serialize mutations across participants so one user cannot occupy two rooms.
 perform pg_catalog.pg_advisory_xact_lock(20201209);
 if action='close' then
   update tafl_private.rooms set status='closed' where (host_id=u or guest_id=u) and status in ('waiting','paired') and expires_at>now();
   return null;
 end if;
 if action not in ('create','join') then return jsonb_build_object('error','INVALID_ACTION'); end if;
 select * into r from tafl_private.rooms where (host_id=u or guest_id=u) and status in ('waiting','paired') and expires_at>now() limit 1;
 if found then return jsonb_build_object('error','ACTIVE_ROOM'); end if;
 n:=left(trim(coalesce(payload->>'name','')),32); if n='' then n:='Player'; end if;
 if action='join' then
   update tafl_private.rooms set guest_id=u,guest_name=n,status='paired',expires_at=now()+interval '24 hours'
   where code=c and status='waiting' and host_id<>u and expires_at>now() returning * into r;
   if not found then return jsonb_build_object('error','ROOM_UNAVAILABLE'); end if;
   return tafl_private.room_payload(r,u);
 end if;
 f:=payload->>'family';
 begin sz:=(payload->>'board_size')::int;side:=(payload->>'side')::int;tm:=(payload->>'clock_minutes')::int;
 exception when others then return jsonb_build_object('error','INVALID_SETTINGS'); end;
 if f is null or f not in ('brandubh','tablut','copenhagen','berserk') or sz is null or sz not in (7,9,11,13) or (f='berserk' and sz=7) or side is null or side not in (0,1,2) or tm is null or tm not in (0,5,10,20) then
   return jsonb_build_object('error','INVALID_SETTINGS');
 end if;
 if side=0 then side:=1+floor(random()*2)::int; end if;
 loop
   v:=('x'||substr(replace(gen_random_uuid()::text,'-',''),1,8))::bit(32)::bigint; c:='';
   for i in 1..6 loop c:=c||substr(chars,(v%32)::int+1,1);v:=v/32;end loop;
   insert into tafl_private.rooms(code,host_id,host_name,family,board_size,host_side,clock_minutes) values(c,u,n,f,sz,side,tm) on conflict(code) do nothing returning * into r;
   exit when found;
 end loop;
 return tafl_private.room_payload(r,u);
end $$;
revoke all on function tafl_private.room_action(text,jsonb) from public, anon, authenticated;
grant execute on function tafl_private.room_action(text,jsonb) to authenticated;
create function public.tafl_room_action(action text,payload jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path='' as $$ select tafl_private.room_action(action,payload) $$;
revoke all on function public.tafl_room_action(text,jsonb) from public, anon, authenticated;
grant execute on function public.tafl_room_action(text,jsonb) to authenticated;
