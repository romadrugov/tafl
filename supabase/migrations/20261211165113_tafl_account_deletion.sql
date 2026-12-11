-- Verified self-service account deletion and atomic cleanup.
CREATE OR REPLACE FUNCTION tafl_private.require_live_user(u uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if u is null then raise sqlstate 'PT401' using message='AUTH_REQUIRED';end if;
 perform 1 from auth.users where id=u and deleted_at is null for key share;
 if not found then raise sqlstate 'PT401' using message='ACCOUNT_DELETED';end if;
end $function$;

CREATE OR REPLACE FUNCTION tafl_private.room_action(action text, payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); r tafl_private.rooms; c text; n text; f text; sz int; side int; tm int;
 chars text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; v bigint; i int; attempts int;
begin
 perform tafl_private.require_live_user(u);
 if u is null then raise exception 'AUTH_REQUIRED'; end if;
 if exists(select 1 from tafl_private.merged_accounts where source_id=u) then return jsonb_build_object('error','ACCOUNT_MERGED');end if;
 if action='current' then
   update tafl_private.rooms set winner=2-jsonb_array_length(moves)%2,finish_reason='timeout',black_ms=case when jsonb_array_length(moves)%2=0 then 0 else black_ms end,white_ms=case when jsonb_array_length(moves)%2=1 then 0 else white_ms end,turn_started_at=null,expires_at=clock_timestamp()+interval '24 hours'
   where (host_id=u or guest_id=u) and status='paired' and winner=0 and turn_started_at is not null
   and clock_timestamp()>=turn_started_at+((case when jsonb_array_length(moves)%2=0 then black_ms else white_ms end)*interval '1 millisecond');
   select * into r from tafl_private.rooms where ((host_id=u and not host_dismissed) or (guest_id=u and not guest_dismissed)) and status in ('waiting','paired') and expires_at>now() and (payload->>'room_id' is null or id::text=payload->>'room_id') order by (winner=0) desc,created_at desc limit 1;
   if not found then return null; end if;
   return tafl_private.room_payload(r,u);
 end if;
 if action in ('preview','join') then
   c:=upper(trim(coalesce(payload->>'code','')));
   if c !~ '^[A-Z0-9]{6}$' then return jsonb_build_object('error','INVALID_CODE'); end if;
   insert into tafl_private.lookup_limits as l(user_id,window_start,attempts) values(u,now(),1)
   on conflict(user_id) do update set attempts=case when l.window_start<now()-interval '1 minute' then 1 else l.attempts+1 end,
   window_start=case when l.window_start<now()-interval '1 minute' then now() else l.window_start end returning l.attempts into attempts;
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
   select * into r from tafl_private.rooms where ((host_id=u and not host_dismissed) or (guest_id=u and not guest_dismissed)) and status in ('waiting','paired') and expires_at>now() and (payload->>'room_id' is null or id::text=payload->>'room_id') order by (winner=0) desc,created_at desc limit 1 for update;
   if found then
    if r.status='paired' and r.winner=0 then return jsonb_build_object('error','ACTIVE_ROOM'); end if;
    update tafl_private.rooms set status=case when winner=0 then 'closed' else status end,host_dismissed=host_dismissed or host_id=u,guest_dismissed=guest_dismissed or coalesce(guest_id=u,false) where id=r.id;
   end if;
   return null;
 end if;
 if action not in ('create','join') then return jsonb_build_object('error','INVALID_ACTION'); end if;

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
end $function$;

CREATE OR REPLACE FUNCTION tafl_private.social_action(action text, payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); r tafl_private.rooms; next_room tafl_private.rooms; inv tafl_private.invites; peer uuid; current_room jsonb; items jsonb; c text; n text; offset_rows int:=0; stamp timestamptz:=clock_timestamp();
 chars text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; v bigint; k int;
begin
 perform tafl_private.require_live_user(u);
 if u is null then raise exception 'AUTH_REQUIRED';end if;
 if exists(select 1 from tafl_private.merged_accounts where source_id=u) then return jsonb_build_object('error','ACCOUNT_MERGED');end if;
 if action='state' then
  current_room:=tafl_private.room_action('current',payload);
  select coalesce(jsonb_agg(tafl_private.invite_payload(q,u) order by q.created_at desc),'[]'::jsonb) into items
  from (select * from tafl_private.invites where (sender=u or recipient=u) and created_at>now()-interval '24 hours' order by created_at desc limit 30) q;
  return jsonb_build_object('room',current_room,'invites',items);
 end if;
 if action='history' then
  perform tafl_private.room_action('current','{}');
  begin offset_rows:=least(100000,greatest(0,coalesce((payload->>'offset')::int,0))); exception when others then return jsonb_build_object('error','INVALID_ACTION');end;
  select coalesce(jsonb_agg(tafl_private.archive_payload(q,u) order by q.finished_at desc nulls last,q.id desc),'[]'::jsonb) into items
  from (select * from tafl_private.rooms where (host_id=u or guest_id=u) and winner<>0 order by finished_at desc nulls last,id desc limit 26 offset offset_rows) q;
  return jsonb_build_object('items',case when jsonb_array_length(items)>25 then items-25 else items end,'more',jsonb_array_length(items)>25);
 end if;
 if action='detail' then
  select * into r from tafl_private.rooms where id::text=payload->>'room_id' and (host_id=u or guest_id=u) and winner<>0;
  if not found then return jsonb_build_object('error','ROOM_UNAVAILABLE');end if;
  return tafl_private.archive_payload(r,u,true);
 end if;
 if action not in ('invite','accept','decline','cancel_invite') then return jsonb_build_object('error','INVALID_ACTION');end if;
 perform pg_catalog.pg_advisory_xact_lock(20201209);
 -- Close out timed games before checking active-room conflicts.
 perform tafl_private.room_action('current','{}');
 if action='invite' then
  select * into r from tafl_private.rooms where id::text=payload->>'room_id' and (host_id=u or guest_id=u) and winner<>0 and guest_id is not null;
  if not found then return jsonb_build_object('error','ROOM_UNAVAILABLE');end if;
  peer:=case when r.host_id=u then r.guest_id else r.host_id end;
  if not exists(select 1 from auth.users where id=peer and deleted_at is null) then return jsonb_build_object('error','INVITE_UNAVAILABLE');end if;

  select * into inv from tafl_private.invites where ((sender=u and recipient=peer) or (sender=peer and recipient=u)) and status='pending' and expires_at>now() order by created_at desc limit 1;
  if found then return tafl_private.invite_payload(inv,u);end if;

  insert into tafl_private.invites(source_id,sender,recipient) values(r.id,u,peer) returning * into inv;
  return tafl_private.invite_payload(inv,u);
 end if;
 select * into inv from tafl_private.invites where id::text=payload->>'invite_id' and (sender=u or recipient=u) for update;
 if not found then return jsonb_build_object('error','INVITE_UNAVAILABLE');end if;
 if (action='cancel_invite' and inv.sender<>u) or (action<>'cancel_invite' and inv.recipient<>u) then return jsonb_build_object('error','INVITE_UNAVAILABLE');end if;
 if inv.status='accepted' and action='accept' then
  select * into next_room from tafl_private.rooms where id=inv.new_room_id and (host_id=u or guest_id=u) and winner=0 and status='paired' and expires_at>now();
  if found then return tafl_private.room_payload(next_room,u);end if;
 end if;
 if inv.status<>'pending' or inv.expires_at<=now() then return jsonb_build_object('error','INVITE_UNAVAILABLE');end if;
 if action in ('decline','cancel_invite') then
  update tafl_private.invites set status=case when action='decline' then 'declined' else 'cancelled' end where id=inv.id returning * into inv;
  return tafl_private.invite_payload(inv,u);
 end if;
 select * into r from tafl_private.rooms where id=inv.source_id and winner<>0;
 if not found then return jsonb_build_object('error','INVITE_UNAVAILABLE');end if;
 -- Materialize peer's elapsed clock as well, under the same global room-creation lock.
 update tafl_private.rooms set winner=2-jsonb_array_length(moves)%2,finish_reason='timeout',black_ms=case when jsonb_array_length(moves)%2=0 then 0 else black_ms end,white_ms=case when jsonb_array_length(moves)%2=1 then 0 else white_ms end,turn_started_at=null,expires_at=clock_timestamp()+interval '24 hours'
 where (host_id=inv.sender or guest_id=inv.sender) and status='paired' and winner=0 and turn_started_at is not null
 and clock_timestamp()>=turn_started_at+((case when jsonb_array_length(moves)%2=0 then black_ms else white_ms end)*interval '1 millisecond');

 n:=left(trim(coalesce(payload->>'name','')),32);
 loop
  v:=('x'||substr(replace(gen_random_uuid()::text,'-',''),1,8))::bit(32)::bigint;c:='';
  for k in 1..6 loop c:=c||substr(chars,(v%32)::int+1,1);v:=v/32;end loop;
  stamp:=clock_timestamp();
  insert into tafl_private.rooms(code,host_id,guest_id,host_name,guest_name,family,board_size,host_side,clock_minutes,status,expires_at,black_ms,white_ms,turn_started_at)
  values(c,r.host_id,r.guest_id,case when u=r.host_id and n<>'' then n else r.host_name end,case when u=r.guest_id and n<>'' then n else r.guest_name end,r.family,r.board_size,3-r.host_side,r.clock_minutes,'paired',stamp+interval '24 hours',case when r.clock_minutes>0 then r.clock_minutes*60000 end,case when r.clock_minutes>0 then r.clock_minutes*60000 end,case when r.clock_minutes>0 then stamp end)
  on conflict(code) do nothing returning * into next_room;
  exit when found;
 end loop;
 update tafl_private.invites set status='accepted',new_room_id=next_room.id where id=inv.id;


 return tafl_private.room_payload(next_room,u);
end $function$;

CREATE OR REPLACE FUNCTION tafl_private.friends_action(action text, payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); p tafl_private.players; peer tafl_private.players; rel tafl_private.friends; inv tafl_private.direct_invites; r tafl_private.rooms; newroom tafl_private.rooms; n text; c text; f text; sz int; sd int; tm int; stamp timestamptz:=clock_timestamp(); attempts int; data jsonb; friends jsonb; direct jsonb; v bigint; k int; chars text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; target uuid;
begin
 perform tafl_private.require_live_user(u);
 if u is null then raise exception 'AUTH_REQUIRED';end if;
 if exists(select 1 from tafl_private.merged_accounts where source_id=u) then return jsonb_build_object('error','ACCOUNT_MERGED');end if;
 n:=left(trim(coalesce(payload->>'name','')),32);
 select * into p from tafl_private.players where user_id=u;
 if not found then
  loop
   insert into tafl_private.players(user_id,code,name) values(u,upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),coalesce(nullif(n,''),'Player')) on conflict do nothing returning * into p;
   exit when found;
   select * into p from tafl_private.players where user_id=u;exit when found;
  end loop;
 elsif p.last_seen<stamp-interval '30 seconds' or (n<>'' and p.name<>n) then
  update tafl_private.players set name=coalesce(nullif(n,''),name),last_seen=stamp where user_id=u returning * into p;
 end if;
 if p.public_id is null and tafl_private.google_linked(u) then perform tafl_private.ensure_public_id(u);select * into p from tafl_private.players where user_id=u;end if;
 if action='state' then
  data:=tafl_private.social_action('state',payload);
  select coalesce(jsonb_agg(tafl_private.friend_payload(q,u) order by q.updated_at desc),'[]'::jsonb) into friends from (select * from tafl_private.friends where (a=u or b=u) and status in ('accepted','pending') order by updated_at desc limit 200) q;
  select coalesce(jsonb_agg(tafl_private.direct_payload(q,u) order by q.created_at desc),'[]'::jsonb) into direct from (select * from tafl_private.direct_invites where (sender=u or recipient=u) and created_at>now()-interval '24 hours' order by created_at desc limit 30) q;
  return data||jsonb_build_object('player',tafl_private.player_payload(p),'friends',friends,'invites',(data->'invites')||direct,'rooms',tafl_private.active_rooms(u));
 end if;
 if action='profile' then return tafl_private.player_payload(p);end if;
 if action in ('friend_search','friend_request','friend_accept') and not tafl_private.google_linked(u) then return jsonb_build_object('error','GOOGLE_REQUIRED');end if;
 if action='friend_search' then
  n:=left(trim(coalesce(payload->>'name_query','')),32);
  if char_length(n)<2 then return jsonb_build_object('error','INVALID_PLAYER_CODE');end if;
  insert into tafl_private.lookup_limits as l(user_id,window_start,attempts) values(u,now(),1) on conflict(user_id) do update set attempts=case when l.window_start<now()-interval '1 minute' then 1 else l.attempts+1 end,window_start=case when l.window_start<now()-interval '1 minute' then now() else l.window_start end returning l.attempts into attempts;
  if attempts>20 then return jsonb_build_object('error','RATE_LIMIT');end if;
  return (select coalesce(jsonb_agg(tafl_private.player_payload(q)),'[]'::jsonb) from (select p2.* from tafl_private.players p2 where p2.user_id<>u and tafl_private.google_linked(p2.user_id) and (case when n~'^[0-9]{6}$' then p2.public_id=n::integer else strpos(lower(p2.name),lower(n))>0 end) order by (lower(p2.name)=lower(n)) desc,p2.name,p2.code limit 20) q);
 end if;
 if action not in ('friend_request','friend_accept','friend_decline','friend_cancel','friend_remove','friend_rename','direct_invite','direct_accept','direct_decline','direct_cancel') then return jsonb_build_object('error','INVALID_ACTION');end if;
 perform pg_catalog.pg_advisory_xact_lock(20201209);
 if action='friend_request' then
  if payload->>'room_id' is not null then
   select * into r from tafl_private.rooms where id::text=payload->>'room_id' and (host_id=u or guest_id=u) and winner<>0;
   if not found then return jsonb_build_object('error','ROOM_UNAVAILABLE');end if;
   target:=case when r.host_id=u then r.guest_id else r.host_id end;
   if not exists(select 1 from auth.users where id=target and deleted_at is null) then return jsonb_build_object('error','PLAYER_NOT_FOUND');end if;
   -- Historic opponents can be added even before they update the app.
   loop
    insert into tafl_private.players(user_id,code,name,last_seen) values(target,upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),case when r.host_id=u then r.guest_name else r.host_name end,'2000-01-01'::timestamptz) on conflict do nothing returning * into peer;
    exit when found;select * into peer from tafl_private.players where user_id=target;exit when found;
   end loop;
  else
   c:=upper(regexp_replace(coalesce(payload->>'code',''),'[^0-9a-fA-F]','','g'));
   if length(c)<>12 then return jsonb_build_object('error','INVALID_PLAYER_CODE');end if;
   insert into tafl_private.lookup_limits as l(user_id,window_start,attempts) values(u,now(),1) on conflict(user_id) do update set attempts=case when l.window_start<now()-interval '1 minute' then 1 else l.attempts+1 end,window_start=case when l.window_start<now()-interval '1 minute' then now() else l.window_start end returning l.attempts into attempts;
   if attempts>20 then return jsonb_build_object('error','RATE_LIMIT');end if;
   select * into peer from tafl_private.players where code=c;
   if not found then return jsonb_build_object('error','PLAYER_NOT_FOUND');end if;
   target:=peer.user_id;
  end if;
  if target=u then return jsonb_build_object('error','SELF_FRIEND');end if;
  if not tafl_private.google_linked(target) then return jsonb_build_object('error','FRIEND_GOOGLE_REQUIRED');end if;
  select * into rel from tafl_private.friends where a=least(u,target) and b=greatest(u,target);
  if found and rel.status in ('accepted','pending') then return tafl_private.friend_payload(rel,u);end if;
  if found and rel.sender=u and rel.updated_at>stamp-interval '1 hour' then return jsonb_build_object('error','RATE_LIMIT');end if;
  if (select count(*) from tafl_private.friends where (a=u or b=u) and status in ('pending','accepted'))>=200 or (select count(*) from tafl_private.friends where (a=target or b=target) and status in ('pending','accepted'))>=200 then return jsonb_build_object('error','FRIEND_LIMIT');end if;
  insert into tafl_private.friends(a,b,sender,status) values(least(u,target),greatest(u,target),u,'pending') on conflict(a,b) do update set sender=u,status='pending',updated_at=stamp returning * into rel;
  return tafl_private.friend_payload(rel,u);
 end if;
 if action like 'friend_%' then
  select * into rel from tafl_private.friends where id::text=payload->>'friend_id' and (a=u or b=u) for update;
  if not found then return jsonb_build_object('error','FRIEND_UNAVAILABLE');end if;
  if action='friend_accept' and rel.status='accepted' then return tafl_private.friend_payload(rel,u);end if;
  if action='friend_accept' and not tafl_private.google_linked(case when rel.a=u then rel.b else rel.a end) then return jsonb_build_object('error','FRIEND_GOOGLE_REQUIRED');end if;
  if action='friend_rename' and rel.status='accepted' then
   n:=nullif(left(trim(coalesce(payload->>'alias','')),32),'');
   update tafl_private.friends set alias_a=case when a=u then n else alias_a end,alias_b=case when b=u then n else alias_b end where id=rel.id returning * into rel;
   return tafl_private.friend_payload(rel,u);
  end if;
  if action='friend_remove' and rel.status='accepted' then
   update tafl_private.friends set status='removed',alias_a=null,alias_b=null,updated_at=stamp where id=rel.id returning * into rel;
   update tafl_private.direct_invites set status='cancelled' where status='pending' and least(sender,recipient)=rel.a and greatest(sender,recipient)=rel.b;
  elsif rel.status='pending' and ((action='friend_cancel' and rel.sender=u) or (action in ('friend_accept','friend_decline') and rel.sender<>u)) then
   update tafl_private.friends set status=case action when 'friend_accept' then 'accepted' when 'friend_decline' then 'declined' else 'cancelled' end,updated_at=stamp where id=rel.id returning * into rel;
  else return jsonb_build_object('error','FRIEND_UNAVAILABLE');end if;
  return tafl_private.friend_payload(rel,u);
 end if;
 if action='direct_invite' then
  select * into rel from tafl_private.friends where id::text=payload->>'friend_id' and (a=u or b=u) and status='accepted';
  if not found then return jsonb_build_object('error','FRIEND_UNAVAILABLE');end if;
  target:=case when rel.a=u then rel.b else rel.a end;
  perform tafl_private.room_action('current','{}');

  select * into inv from tafl_private.direct_invites where ((sender=u and recipient=target) or (sender=target and recipient=u)) and status='pending' and expires_at>now() order by created_at desc limit 1;
  if found then return tafl_private.direct_payload(inv,u);end if;

  f:=payload->>'family';begin sz:=(payload->>'board_size')::int;sd:=(payload->>'side')::int;tm:=(payload->>'clock_minutes')::int;exception when others then return jsonb_build_object('error','INVALID_SETTINGS');end;
  if f is null or f not in ('brandubh','tablut','copenhagen','berserk') or sz is null or sz not in (7,9,11,13) or (f='berserk' and sz=7) or sd is null or sd not in (0,1,2) or tm is null or tm not in (0,5,10,20) then return jsonb_build_object('error','INVALID_SETTINGS');end if;
  if sd=0 then sd:=1+floor(random()*2)::int;end if;
  insert into tafl_private.direct_invites(sender,recipient,family,board_size,sender_side,clock_minutes) values(u,target,f,sz,sd,tm) returning * into inv;return tafl_private.direct_payload(inv,u);
 end if;
 select * into inv from tafl_private.direct_invites where id::text=payload->>'invite_id' and (sender=u or recipient=u) for update;
 if not found or (action='direct_cancel' and inv.sender<>u) or (action<>'direct_cancel' and inv.recipient<>u) then return jsonb_build_object('error','INVITE_UNAVAILABLE');end if;
 if action='direct_accept' and inv.status='accepted' then
  select * into newroom from tafl_private.rooms where id=inv.new_room_id and winner=0 and status='paired' and expires_at>now();if found then return tafl_private.room_payload(newroom,u);end if;
 end if;
 if inv.status<>'pending' or inv.expires_at<=now() then return jsonb_build_object('error','INVITE_UNAVAILABLE');end if;
 if action in ('direct_decline','direct_cancel') then
  update tafl_private.direct_invites set status=case when action='direct_decline' then 'declined' else 'cancelled' end where id=inv.id returning * into inv;return tafl_private.direct_payload(inv,u);
 end if;
 if not exists(select 1 from tafl_private.friends where a=least(inv.sender,inv.recipient) and b=greatest(inv.sender,inv.recipient) and status='accepted') then return jsonb_build_object('error','FRIEND_UNAVAILABLE');end if;
 update tafl_private.rooms set winner=2-jsonb_array_length(moves)%2,finish_reason='timeout',black_ms=case when jsonb_array_length(moves)%2=0 then 0 else black_ms end,white_ms=case when jsonb_array_length(moves)%2=1 then 0 else white_ms end,turn_started_at=null,expires_at=clock_timestamp()+interval '24 hours'
 where (host_id in(inv.sender,inv.recipient) or guest_id in(inv.sender,inv.recipient)) and status='paired' and winner=0 and turn_started_at is not null and clock_timestamp()>=turn_started_at+((case when jsonb_array_length(moves)%2=0 then black_ms else white_ms end)*interval '1 millisecond');

 select * into peer from tafl_private.players where user_id=inv.sender;
 loop
  v:=('x'||substr(replace(gen_random_uuid()::text,'-',''),1,8))::bit(32)::bigint;c:='';
  for k in 1..6 loop c:=c||substr(chars,(v%32)::int+1,1);v:=v/32;end loop;
  stamp:=clock_timestamp();
  insert into tafl_private.rooms(code,host_id,guest_id,host_name,guest_name,family,board_size,host_side,clock_minutes,status,expires_at,black_ms,white_ms,turn_started_at)
  values(c,inv.sender,inv.recipient,peer.name,p.name,inv.family,inv.board_size,inv.sender_side,inv.clock_minutes,'paired',stamp+interval '24 hours',case when inv.clock_minutes>0 then inv.clock_minutes*60000 end,case when inv.clock_minutes>0 then inv.clock_minutes*60000 end,case when inv.clock_minutes>0 then stamp end)
  on conflict(code) do nothing returning * into newroom;exit when found;
 end loop;
 update tafl_private.direct_invites set status='accepted',new_room_id=newroom.id where id=inv.id;


 return tafl_private.room_payload(newroom,u);
end $function$;

CREATE OR REPLACE FUNCTION tafl_private.account_action(action text, payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); source uuid; ticket_id uuid; entry jsonb; k text; expected bigint; actual bigint; data jsonb; p tafl_private.players; rel tafl_private.friends; peer uuid; transferred int:=0; x jsonb; conflicts text[]:='{}';
begin
 perform tafl_private.require_live_user(u);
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
end $function$;

CREATE OR REPLACE FUNCTION tafl_private.push_device_action(action text, payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); inst uuid; proof text; tok text; existing tafl_private.push_devices; prefs jsonb; room uuid;
begin
 perform tafl_private.require_live_user(u);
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
 if tok is null or length(tok) not between 30 and 4096 or coalesce(payload->>'package_name','') not in('com.taflclub','com.taflclub.test') or coalesce(payload->>'locale','') not in('en','ru','es','de','fr','sv','nb','da','pl','uk') then return jsonb_build_object('error','INVALID_DEVICE');end if;
 if exists(select 1 from tafl_private.push_devices where token=tok and installation<>inst) then return jsonb_build_object('error','TOKEN_IN_USE');end if;
 if existing.id is not null and (existing.user_id<>u or existing.token<>tok) then delete from tafl_private.push_devices where id=existing.id;end if;
 insert into tafl_private.push_devices as d(user_id,installation,token,proof_hash,locale,package_name,games,invitations,friends)
 values(u,inst,tok,proof,payload->>'locale',payload->>'package_name',coalesce((prefs->>'games')::boolean,true),coalesce((prefs->>'invitations')::boolean,true),coalesce((prefs->>'friends')::boolean,true))
 on conflict(installation) do update set locale=excluded.locale,package_name=excluded.package_name,games=excluded.games,invitations=excluded.invitations,friends=excluded.friends,updated_at=now();
 return jsonb_build_object('ok',true);
end $function$;

CREATE OR REPLACE FUNCTION tafl_private.online_streak_days(zone text DEFAULT 'UTC'::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); z text; result jsonb;
begin
 perform tafl_private.require_live_user(u);
 if u is null then raise exception 'AUTH_REQUIRED';end if;
 if exists(select 1 from tafl_private.merged_accounts where source_id=u) then return jsonb_build_object('error','ACCOUNT_MERGED');end if;
 select name into z from pg_catalog.pg_timezone_names where name=zone limit 1;
 z:=coalesce(z,'UTC');
 select coalesce(jsonb_agg(day order by day),'[]'::jsonb) into result from (
  select distinct ((r.finished_at at time zone z)::date-date '1970-01-01') as day
  from tafl_private.rooms r where u in(r.host_id,r.guest_id) and r.guest_id is not null and r.winner in(1,2,3) and r.finished_at is not null and jsonb_array_length(r.moves)>0 and (r.finish_reason<>'timeout' or jsonb_array_length(r.moves)>=2)
 ) q;
 return jsonb_build_object('owner',u,'days',result);
end $function$;

CREATE OR REPLACE FUNCTION tafl_private.deletion_session(u uuid, s uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select exists(select 1 from auth.users x join auth.sessions a on a.user_id=x.id where x.id=u and x.deleted_at is null and a.id=s and (a.not_after is null or a.not_after>now()) and (x.is_anonymous or (a.created_at>now()-interval '10 minutes' and tafl_private.google_linked(u))))
$function$;

CREATE OR REPLACE FUNCTION public.tafl_deletion_session(u uuid, s uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$select tafl_private.deletion_session(u,s)$function$;

CREATE OR REPLACE FUNCTION tafl_private.cleanup_deleted_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=old.id; related_rooms uuid[]; removed_rooms uuid[]; objects uuid[]; merged_sources uuid[];
begin
 perform pg_catalog.pg_advisory_xact_lock(20201209);
 select coalesce(array_agg(source_id),'{}') into merged_sources from tafl_private.merged_accounts where target_id=u;
 select coalesce(array_agg(id),'{}') into related_rooms from tafl_private.rooms where host_id=u or guest_id=u;
 select coalesce(array_agg(id),'{}') into removed_rooms from tafl_private.rooms where (host_id=u or guest_id=u) and (guest_id is null or not exists(select 1 from auth.users x where x.id=case when host_id=u then guest_id else host_id end and x.deleted_at is null));
 select coalesce(array_agg(id),'{}') into objects from (
  select id from tafl_private.friends where u in(a,b,sender)
  union select id from tafl_private.invites where u in(sender,recipient) or source_id=any(related_rooms) or new_room_id=any(related_rooms)
  union select id from tafl_private.direct_invites where u in(sender,recipient) or new_room_id=any(related_rooms)
 ) o;
 delete from tafl_private.push_events where recipient=u or recipient=any(merged_sources) or room_id=any(related_rooms) or object_id=any(objects);
 delete from tafl_private.push_devices where user_id=u or user_id=any(merged_sources);
 update tafl_private.push_devices set foreground_room=null,foreground_at=null where foreground_room=any(related_rooms);
 delete from tafl_private.invites where u in(sender,recipient) or source_id=any(related_rooms) or new_room_id=any(related_rooms);
 delete from tafl_private.direct_invites where u in(sender,recipient) or new_room_id=any(related_rooms);
 delete from tafl_private.friends where u in(a,b,sender);
 delete from tafl_private.rooms where id=any(removed_rooms);
 update tafl_private.rooms set
  host_name=case when host_id=u then 'Deleted player' else host_name end,
  guest_name=case when guest_id=u then 'Deleted player' else guest_name end,
  host_id=case when host_id=u then gen_random_uuid() else host_id end,
  guest_id=case when guest_id=u then gen_random_uuid() else guest_id end,
  host_dismissed=host_dismissed or host_id=u,guest_dismissed=guest_dismissed or guest_id=u,
  winner=case when winner=0 then case when host_id=u then 3-host_side else host_side end else winner end,
  finish_reason=case when winner=0 then 'resign' else finish_reason end,
  turn_started_at=null
 where host_id=u or guest_id=u;
 delete from tafl_private.cloud_records where user_id=u or user_id=any(merged_sources);
 delete from tafl_private.players where user_id=u or user_id=any(merged_sources);
 delete from tafl_private.lookup_limits where user_id=u or user_id=any(merged_sources);
 delete from tafl_private.merge_tickets where source_id=u or source_id=any(merged_sources);
 -- Merged guest sessions must stay blocked even after their target disappears.
 -- Remove the association with the deleted target without reviving those guests.
 update tafl_private.merged_accounts set target_id=gen_random_uuid() where target_id=u;
 delete from tafl_private.merged_accounts where source_id=u;
 return old;
end $function$;

revoke all on function tafl_private.require_live_user(uuid),tafl_private.deletion_session(uuid,uuid),tafl_private.cleanup_deleted_user(),public.tafl_deletion_session(uuid,uuid) from public,anon,authenticated;
grant execute on function tafl_private.deletion_session(uuid,uuid),public.tafl_deletion_session(uuid,uuid) to service_role;
create trigger tafl_cleanup_on_auth_delete before delete on auth.users for each row execute function tafl_private.cleanup_deleted_user();
