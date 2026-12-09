-- Authoritative server clocks: existing games stay untimed.
alter table tafl_private.rooms add column black_ms bigint check(black_ms>=0), add column white_ms bigint check(white_ms>=0), add column turn_started_at timestamptz;
update tafl_private.rooms set clock_minutes=0 where clock_minutes<>0;
create function tafl_private.start_room_clock() returns trigger language plpgsql set search_path='' as $$
begin
 if old.status='waiting' and new.status='paired' and new.clock_minutes>0 then
  new.black_ms:=new.clock_minutes*60000;new.white_ms:=new.clock_minutes*60000;new.turn_started_at:=clock_timestamp();
 end if;
 return new;
end $$;
revoke all on function tafl_private.start_room_clock() from public,anon,authenticated;
create trigger start_room_clock before update on tafl_private.rooms for each row execute function tafl_private.start_room_clock();
create or replace function tafl_private.room_payload(r tafl_private.rooms, viewer uuid, preview boolean default false)
returns jsonb language sql volatile set search_path='' as $$
 select jsonb_build_object('id',case when preview then null else r.id end,'code',case when preview then null else r.code end,
 'host_name',r.host_name,'guest_name',r.guest_name,'family',r.family,'board_size',r.board_size,
 'host_side',r.host_side,'clock_minutes',r.clock_minutes,'status',r.status,'is_host',r.host_id=viewer,'expires_at',r.expires_at,
 'moves',case when preview then '[]'::jsonb else r.moves end,'winner',case when preview then 0 else r.winner end,'finish_reason',case when preview then '' else r.finish_reason end,
 'black_ms',case when preview then null else r.black_ms end,'white_ms',case when preview then null else r.white_ms end,'turn_started_at',case when preview then null else r.turn_started_at end,'server_now',clock_timestamp())
$$;
-- Materialize a timeout when either participant reads the room, including after reconnect.
-- Recheck the deadline inside the UPDATE; concurrent moves and reads cannot both win.
do $$ declare def text; begin
 select pg_get_functiondef('tafl_private.room_action(text,jsonb)'::regprocedure) into def;
 def:=replace(def,'if action=''current'' then', 'if action=''current'' then
   update tafl_private.rooms set winner=2-jsonb_array_length(moves)%2,finish_reason=''timeout'',black_ms=case when jsonb_array_length(moves)%2=0 then 0 else black_ms end,white_ms=case when jsonb_array_length(moves)%2=1 then 0 else white_ms end,turn_started_at=null,expires_at=clock_timestamp()+interval ''24 hours''
   where (host_id=u or guest_id=u) and status=''paired'' and winner=0 and turn_started_at is not null and expires_at>now()
   and clock_timestamp()>=turn_started_at+((case when jsonb_array_length(moves)%2=0 then black_ms else white_ms end)*interval ''1 millisecond'');');
 execute def;
end $$;
create or replace function public.tafl_game_commit(viewer uuid,room_id uuid,expected_ply int,move_path jsonb,new_winner int,new_reason text,resign boolean default false)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r tafl_private.rooms; player_side int; active_side int; stamp timestamptz; elapsed bigint; left_ms bigint;
begin
 select * into r from tafl_private.rooms where id=room_id and (host_id=viewer or guest_id=viewer) and status='paired' and expires_at>now() for update;
 if not found then return jsonb_build_object('error','ROOM_UNAVAILABLE');end if;
 if r.winner<>0 then return tafl_private.room_payload(r,viewer);end if;
 stamp:=clock_timestamp();active_side:=1+jsonb_array_length(r.moves)%2;
 if r.turn_started_at is not null then
  elapsed:=greatest(0,floor(extract(epoch from stamp-r.turn_started_at)*1000)::bigint);
  left_ms:=greatest(0,(case when active_side=1 then r.black_ms else r.white_ms end)-elapsed);
  if left_ms=0 then
   update tafl_private.rooms set winner=3-active_side,finish_reason='timeout',black_ms=case when active_side=1 then 0 else black_ms end,white_ms=case when active_side=2 then 0 else white_ms end,turn_started_at=null,expires_at=stamp+interval '24 hours' where id=r.id returning * into r;
   return tafl_private.room_payload(r,viewer);
  end if;
 end if;
 if jsonb_array_length(r.moves)<>expected_ply then return jsonb_build_object('error','STALE_GAME');end if;
 player_side:=case when r.host_id=viewer then r.host_side else 3-r.host_side end;
 if resign then
  update tafl_private.rooms set winner=3-player_side,finish_reason='resigned',black_ms=case when active_side=1 and left_ms is not null then left_ms else black_ms end,white_ms=case when active_side=2 and left_ms is not null then left_ms else white_ms end,turn_started_at=null,expires_at=stamp+interval '24 hours' where id=r.id returning * into r;
 else
  if player_side<>active_side or expected_ply>=2000 or jsonb_typeof(move_path)<>'array' or new_winner is null or new_winner not between 0 and 3 then return jsonb_build_object('error','ILLEGAL_MOVE');end if;
  update tafl_private.rooms set moves=moves||jsonb_build_array(move_path),winner=new_winner,finish_reason=left(coalesce(new_reason,''),160),black_ms=case when active_side=1 and left_ms is not null then left_ms else black_ms end,white_ms=case when active_side=2 and left_ms is not null then left_ms else white_ms end,turn_started_at=case when new_winner=0 and left_ms is not null then stamp else null end,expires_at=stamp+interval '24 hours' where id=r.id returning * into r;
 end if;
 return tafl_private.room_payload(r,viewer);
end $$;
revoke all on function public.tafl_game_commit(uuid,uuid,int,jsonb,int,text,boolean) from public,anon,authenticated;
grant execute on function public.tafl_game_commit(uuid,uuid,int,jsonb,int,text,boolean) to service_role;
