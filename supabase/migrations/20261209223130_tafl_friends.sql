-- Private player directory, mutual friendships, direct invitations.
create table tafl_private.players(
 user_id uuid primary key, code text not null unique check(code ~ '^[0-9A-F]{12}$'),
 name text not null check(char_length(name) between 1 and 32), last_seen timestamptz not null default clock_timestamp()
);
create table tafl_private.friends(
 id uuid primary key default gen_random_uuid(), a uuid not null,b uuid not null, sender uuid not null,
 status text not null check(status in ('pending','accepted','declined','cancelled','removed')),
 updated_at timestamptz not null default clock_timestamp(), unique(a,b),check(a<b),check(sender in(a,b))
);
create index friends_b on tafl_private.friends(b,status);
create table tafl_private.direct_invites(
 id uuid primary key default gen_random_uuid(), sender uuid not null,recipient uuid not null check(sender<>recipient),
 family text not null check(family in ('brandubh','tablut','copenhagen','berserk')),board_size int not null check(board_size in (7,9,11,13) and (family<>'berserk' or board_size<>7)),
 sender_side int not null check(sender_side in (1,2)),clock_minutes int not null check(clock_minutes in (0,5,10,20)),
 status text not null default 'pending' check(status in ('pending','accepted','declined','cancelled','expired')),
 created_at timestamptz not null default clock_timestamp(),expires_at timestamptz not null default clock_timestamp()+interval '24 hours',new_room_id uuid references tafl_private.rooms(id)
);
create index direct_sender on tafl_private.direct_invites(sender,created_at desc);
create index direct_recipient on tafl_private.direct_invites(recipient,created_at desc);
alter table tafl_private.players enable row level security;
alter table tafl_private.friends enable row level security;
alter table tafl_private.direct_invites enable row level security;
revoke all on tafl_private.players,tafl_private.friends,tafl_private.direct_invites from public,anon,authenticated;
create function tafl_private.player_payload(p tafl_private.players) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('code',p.code,'name',p.name,'online',p.last_seen>now()-interval '90 seconds')
$$;
create function tafl_private.friend_payload(f tafl_private.friends,u uuid) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',f.id,'status',f.status,'incoming',f.sender<>u,'player',tafl_private.player_payload(p)) from tafl_private.players p where p.user_id=case when f.a=u then f.b else f.a end
$$;
create function tafl_private.direct_payload(i tafl_private.direct_invites,u uuid) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',i.id,'kind','direct','incoming',i.recipient=u,'status',case when i.status='pending' and i.expires_at<=now() then 'expired' else i.status end,'created_at',i.created_at,'expires_at',i.expires_at,'new_room_id',i.new_room_id,'opponent',p.name,'family',i.family,'board_size',i.board_size,'clock_minutes',i.clock_minutes,'your_side',case when i.sender=u then i.sender_side else 3-i.sender_side end) from tafl_private.players p where p.user_id=case when i.sender=u then i.recipient else i.sender end
$$;
revoke all on function tafl_private.player_payload(tafl_private.players),tafl_private.friend_payload(tafl_private.friends,uuid),tafl_private.direct_payload(tafl_private.direct_invites,uuid) from public,anon,authenticated;
create function tafl_private.friends_action(action text,payload jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); p tafl_private.players; peer tafl_private.players; rel tafl_private.friends; inv tafl_private.direct_invites; r tafl_private.rooms; newroom tafl_private.rooms; n text; c text; f text; sz int; sd int; tm int; stamp timestamptz:=clock_timestamp(); attempts int; data jsonb; friends jsonb; direct jsonb; v bigint; k int; chars text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; target uuid;
begin
 if u is null then raise exception 'AUTH_REQUIRED';end if;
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
 if action='state' then
  data:=tafl_private.social_action('state','{}');
  select coalesce(jsonb_agg(tafl_private.friend_payload(q,u) order by q.updated_at desc),'[]'::jsonb) into friends from (select * from tafl_private.friends where (a=u or b=u) and status in ('accepted','pending') order by updated_at desc limit 200) q;
  select coalesce(jsonb_agg(tafl_private.direct_payload(q,u) order by q.created_at desc),'[]'::jsonb) into direct from (select * from tafl_private.direct_invites where (sender=u or recipient=u) and created_at>now()-interval '24 hours' order by created_at desc limit 30) q;
  return data||jsonb_build_object('player',tafl_private.player_payload(p),'friends',friends,'invites',(data->'invites')||direct);
 end if;
 if action='profile' then return tafl_private.player_payload(p);end if;
 if action not in ('friend_request','friend_accept','friend_decline','friend_cancel','friend_remove','direct_invite','direct_accept','direct_decline','direct_cancel') then return jsonb_build_object('error','INVALID_ACTION');end if;
 perform pg_catalog.pg_advisory_xact_lock(20201209);
 if action='friend_request' then
  if payload->>'room_id' is not null then
   select * into r from tafl_private.rooms where id::text=payload->>'room_id' and (host_id=u or guest_id=u) and winner<>0;
   if not found then return jsonb_build_object('error','ROOM_UNAVAILABLE');end if;
   target:=case when r.host_id=u then r.guest_id else r.host_id end;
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
  if action='friend_remove' and rel.status='accepted' then
   update tafl_private.friends set status='removed',updated_at=stamp where id=rel.id returning * into rel;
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
  if exists(select 1 from tafl_private.rooms where (host_id=u or guest_id=u) and status in ('waiting','paired') and winner=0 and expires_at>now()) then return jsonb_build_object('error','ACTIVE_ROOM');end if;
  select * into inv from tafl_private.direct_invites where ((sender=u and recipient=target) or (sender=target and recipient=u)) and status='pending' and expires_at>now() order by created_at desc limit 1;
  if found then return tafl_private.direct_payload(inv,u);end if;
  if exists(select 1 from tafl_private.direct_invites where sender=u and status='pending' and expires_at>now()) or exists(select 1 from tafl_private.invites where sender=u and status='pending' and expires_at>now()) then return jsonb_build_object('error','INVITE_PENDING');end if;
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
 if exists(select 1 from tafl_private.rooms where (host_id in(inv.sender,inv.recipient) or guest_id in(inv.sender,inv.recipient)) and status in ('waiting','paired') and winner=0 and expires_at>now()) then return jsonb_build_object('error','ACTIVE_ROOM');end if;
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
 update tafl_private.direct_invites set status='cancelled' where id<>inv.id and status='pending' and (sender in(inv.sender,inv.recipient) or recipient in(inv.sender,inv.recipient));
 update tafl_private.invites set status='cancelled' where status='pending' and (sender in(inv.sender,inv.recipient) or recipient in(inv.sender,inv.recipient));
 return tafl_private.room_payload(newroom,u);
end $$;
revoke all on function tafl_private.friends_action(text,jsonb) from public,anon,authenticated;
grant execute on function tafl_private.friends_action(text,jsonb) to authenticated;
create function public.tafl_friends_action(action text,payload jsonb default '{}'::jsonb) returns jsonb language sql security invoker set search_path='' as $$select tafl_private.friends_action(action,payload)$$;
revoke all on function public.tafl_friends_action(text,jsonb) from public,anon,authenticated;
grant execute on function public.tafl_friends_action(text,jsonb) to authenticated;
