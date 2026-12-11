-- Personal friend names and private avatar access.
alter table tafl_private.friends add column alias_a text check(char_length(alias_a)<=32), add column alias_b text check(char_length(alias_b)<=32);
CREATE OR REPLACE FUNCTION tafl_private.friend_payload(f tafl_private.friends, u uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select jsonb_build_object('id',f.id,'status',f.status,'incoming',f.sender<>u,
 'alias',case when f.status='accepted' then case when f.a=u then f.alias_a else f.alias_b end else null end,
 'player',tafl_private.player_payload(p)||case when f.status='accepted' then jsonb_build_object('avatar',
 case when cr.value->>'mode'='default' then null
 when cr.value->>'mode'='custom' and length(cr.value->>'data')<=240000 and cr.value->>'data' ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' then cr.value->>'data'
 when ga.url ~ '^https://([a-zA-Z0-9-]+[.])*googleusercontent[.]com/' and length(ga.url)<=2048 then ga.url else null end) else '{}'::jsonb end)
 from tafl_private.players p
 left join tafl_private.cloud_records cr on f.status='accepted' and cr.user_id=p.user_id and cr.key='avatar'
 left join lateral (select coalesce(i.identity_data->>'avatar_url',i.identity_data->>'picture') as url from auth.identities i where f.status='accepted' and i.user_id=p.user_id and i.provider='google' limit 1) ga on true
 where u in(f.a,f.b) and p.user_id=case when f.a=u then f.b else f.a end
$function$;
revoke all on function tafl_private.friend_payload(tafl_private.friends,uuid) from public,anon,authenticated;
CREATE OR REPLACE FUNCTION tafl_private.friends_action(action text, payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); p tafl_private.players; peer tafl_private.players; rel tafl_private.friends; inv tafl_private.direct_invites; r tafl_private.rooms; newroom tafl_private.rooms; n text; c text; f text; sz int; sd int; tm int; stamp timestamptz:=clock_timestamp(); attempts int; data jsonb; friends jsonb; direct jsonb; v bigint; k int; chars text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; target uuid;
begin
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
