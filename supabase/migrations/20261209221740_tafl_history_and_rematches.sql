-- Archive finished games and private invitations, with one live room per player.
alter table tafl_private.rooms add column finished_at timestamptz;
update tafl_private.rooms set finished_at=expires_at-interval '24 hours' where winner<>0;
create function tafl_private.finish_room_stamp() returns trigger language plpgsql set search_path='' as $$
begin
 if old.winner=0 and new.winner<>0 then new.finished_at:=clock_timestamp(); end if;
 if old.status='waiting' and new.status='paired' and new.clock_minutes>0 then
  new.black_ms:=new.clock_minutes*60000;new.white_ms:=new.clock_minutes*60000;new.turn_started_at:=clock_timestamp();
 end if;
 return new;
end $$;
revoke all on function tafl_private.finish_room_stamp() from public,anon,authenticated;
create trigger finish_room_stamp before update on tafl_private.rooms for each row execute function tafl_private.finish_room_stamp();
create index rooms_finished_host on tafl_private.rooms(host_id,finished_at desc,id desc) where winner<>0;
create index rooms_finished_guest on tafl_private.rooms(guest_id,finished_at desc,id desc) where winner<>0;
create table tafl_private.invites(
 id uuid primary key default gen_random_uuid(),
 source_id uuid not null references tafl_private.rooms(id),
 sender uuid not null,recipient uuid not null check(sender<>recipient),
 status text not null default 'pending' check(status in ('pending','accepted','declined','cancelled','expired')),
 created_at timestamptz not null default clock_timestamp(),
 expires_at timestamptz not null default clock_timestamp()+interval '24 hours',
 new_room_id uuid references tafl_private.rooms(id)
);
create index invites_sender on tafl_private.invites(sender,created_at desc);
create index invites_recipient on tafl_private.invites(recipient,created_at desc);
alter table tafl_private.invites enable row level security;
revoke all on tafl_private.invites from public,anon,authenticated;
-- Keep existing current endpoint compatible with the move service. Finished rooms never block new games.
do $$ declare def text; begin
 select pg_get_functiondef('tafl_private.room_action(text,jsonb)'::regprocedure) into def;
 def:=replace(def,'and turn_started_at is not null and expires_at>now()', 'and turn_started_at is not null');
 def:=replace(def,'order by created_at desc limit 1;', 'order by (winner=0) desc,created_at desc limit 1;');
 def:=replace(def,'and status in (''waiting'',''paired'') and expires_at>now() limit 1;', 'and status in (''waiting'',''paired'') and winner=0 and expires_at>now() limit 1;');
 def:=replace(def,'update tafl_private.rooms set status=case when winner=0 then ''closed'' else status end, host_dismissed=host_dismissed or host_id=u, guest_dismissed=guest_dismissed or coalesce(guest_id=u,false) where ((host_id=u and not host_dismissed) or (guest_id=u and not guest_dismissed)) and status in (''waiting'',''paired'') and expires_at>now();', 'select * into r from tafl_private.rooms where ((host_id=u and not host_dismissed) or (guest_id=u and not guest_dismissed)) and status in (''waiting'',''paired'') and expires_at>now() and (payload->>''room_id'' is null or id::text=payload->>''room_id'') order by (winner=0) desc,created_at desc limit 1 for update;
   if found then
    if r.status=''paired'' and r.winner=0 then return jsonb_build_object(''error'',''ACTIVE_ROOM''); end if;
    update tafl_private.rooms set status=case when winner=0 then ''closed'' else status end,host_dismissed=host_dismissed or host_id=u,guest_dismissed=guest_dismissed or coalesce(guest_id=u,false) where id=r.id;
   end if;');
 execute def;
end $$;
create function tafl_private.archive_payload(r tafl_private.rooms,u uuid,full_record boolean default false)
returns jsonb language sql volatile set search_path='' as $$
 select (tafl_private.room_payload(r,u)-'code'-'expires_at'-'server_now'-'turn_started_at') || jsonb_build_object('finished_at',r.finished_at,'move_count',jsonb_array_length(r.moves),'moves',case when full_record then r.moves else '[]'::jsonb end)
$$;
revoke all on function tafl_private.archive_payload(tafl_private.rooms,uuid,boolean) from public,anon,authenticated;
create function tafl_private.invite_payload(i tafl_private.invites,u uuid)
returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',i.id,'source_id',i.source_id,'incoming',i.recipient=u,'status',case when i.status='pending' and i.expires_at<=now() then 'expired' else i.status end,'created_at',i.created_at,'expires_at',i.expires_at,'new_room_id',i.new_room_id,
 'opponent',case when r.host_id=u then r.guest_name else r.host_name end,'family',r.family,'board_size',r.board_size,'clock_minutes',r.clock_minutes,'your_side',case when r.host_id=u then 3-r.host_side else r.host_side end)
 from tafl_private.rooms r where r.id=i.source_id
$$;
revoke all on function tafl_private.invite_payload(tafl_private.invites,uuid) from public,anon,authenticated;
create function tafl_private.social_action(action text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); r tafl_private.rooms; next_room tafl_private.rooms; inv tafl_private.invites; peer uuid; current_room jsonb; items jsonb; c text; n text; offset_rows int:=0; stamp timestamptz:=clock_timestamp();
 chars text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; v bigint; k int;
begin
 if u is null then raise exception 'AUTH_REQUIRED';end if;
 if action='state' then
  current_room:=tafl_private.room_action('current','{}');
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
  if exists(select 1 from tafl_private.rooms where (host_id=u or guest_id=u) and status in ('waiting','paired') and winner=0 and expires_at>now()) then return jsonb_build_object('error','ACTIVE_ROOM');end if;
  select * into inv from tafl_private.invites where ((sender=u and recipient=peer) or (sender=peer and recipient=u)) and status='pending' and expires_at>now() order by created_at desc limit 1;
  if found then return tafl_private.invite_payload(inv,u);end if;
  if exists(select 1 from tafl_private.invites where sender=u and status='pending' and expires_at>now()) then return jsonb_build_object('error','INVITE_PENDING');end if;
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
 if exists(select 1 from tafl_private.rooms where (host_id in (inv.sender,inv.recipient) or guest_id in (inv.sender,inv.recipient)) and status in ('waiting','paired') and winner=0 and expires_at>now()) then return jsonb_build_object('error','ACTIVE_ROOM');end if;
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
 update tafl_private.invites set status='cancelled' where id<>inv.id and status='pending' and (sender in (inv.sender,inv.recipient) or recipient in (inv.sender,inv.recipient));
 return tafl_private.room_payload(next_room,u);
end $$;
revoke all on function tafl_private.social_action(text,jsonb) from public,anon,authenticated;
grant execute on function tafl_private.social_action(text,jsonb) to authenticated;
create function public.tafl_social_action(action text,payload jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path='' as $$ select tafl_private.social_action(action,payload) $$;
revoke all on function public.tafl_social_action(text,jsonb) from public,anon,authenticated;
grant execute on function public.tafl_social_action(text,jsonb) to authenticated;
