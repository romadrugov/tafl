alter table tafl_private.rooms add column moves jsonb not null default '[]'::jsonb, add column winner int not null default 0 check(winner between 0 and 3), add column finish_reason text not null default '';
create or replace function tafl_private.room_payload(r tafl_private.rooms, viewer uuid, preview boolean default false)
returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('id',case when preview then null else r.id end,'code',case when preview then null else r.code end,
 'host_name',r.host_name,'guest_name',r.guest_name,'family',r.family,'board_size',r.board_size,
 'host_side',r.host_side,'clock_minutes',r.clock_minutes,'status',r.status,'is_host',r.host_id=viewer,'expires_at',r.expires_at,
 'moves',case when preview then '[]'::jsonb else r.moves end,'winner',case when preview then 0 else r.winner end,'finish_reason',case when preview then '' else r.finish_reason end)
$$;
-- Only the authenticated edge service may commit a validated turn. Compare-and-swap prevents stale/double moves.
create function public.tafl_game_commit(viewer uuid,room_id uuid,expected_ply int,move_path jsonb,new_winner int,new_reason text,resign boolean default false)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r tafl_private.rooms; player_side int;
begin
 select * into r from tafl_private.rooms where id=room_id and (host_id=viewer or guest_id=viewer) and status='paired' and expires_at>now() for update;
 if not found then return jsonb_build_object('error','ROOM_UNAVAILABLE');end if;
 if r.winner<>0 or jsonb_array_length(r.moves)<>expected_ply then return jsonb_build_object('error','STALE_GAME');end if;
 player_side:=case when r.host_id=viewer then r.host_side else 3-r.host_side end;
 if resign then
  update tafl_private.rooms set winner=3-player_side,finish_reason='resigned',expires_at=now()+interval '24 hours' where id=r.id returning * into r;
 else
  if player_side<>1+expected_ply%2 or expected_ply>=2000 or jsonb_typeof(move_path)<>'array' or new_winner is null or new_winner not between 0 and 3 then return jsonb_build_object('error','ILLEGAL_MOVE');end if;
  update tafl_private.rooms set moves=moves||jsonb_build_array(move_path),winner=new_winner,finish_reason=left(coalesce(new_reason,''),160),expires_at=now()+interval '24 hours' where id=r.id returning * into r;
 end if;
 return tafl_private.room_payload(r,viewer);
end $$;
grant usage on schema tafl_private to service_role;
grant select,update on tafl_private.rooms to service_role;
grant execute on function tafl_private.room_payload(tafl_private.rooms,uuid,boolean) to service_role;
revoke all on function public.tafl_game_commit(uuid,uuid,int,jsonb,int,text,boolean) from public,anon,authenticated;
grant execute on function public.tafl_game_commit(uuid,uuid,int,jsonb,int,text,boolean) to service_role;
-- Finished games are still readable until dismissed; a player who dismisses must not erase the other player's result.
alter table tafl_private.rooms add column host_dismissed boolean not null default false, add column guest_dismissed boolean not null default false;
do $$ declare def text; begin
 select pg_get_functiondef('tafl_private.room_action(text,jsonb)'::regprocedure) into def;
 def:=replace(def,'(host_id=u or guest_id=u) and status in (''waiting'',''paired'') and expires_at>now()', '((host_id=u and not host_dismissed) or (guest_id=u and not guest_dismissed)) and status in (''waiting'',''paired'') and expires_at>now()');
 def:=replace(def,'update tafl_private.rooms set status=''closed'' where', 'update tafl_private.rooms set status=case when winner=0 then ''closed'' else status end, host_dismissed=host_dismissed or host_id=u, guest_dismissed=guest_dismissed or coalesce(guest_id=u,false) where');
 execute def;
end $$;