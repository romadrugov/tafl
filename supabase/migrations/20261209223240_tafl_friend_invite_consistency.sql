-- Include the opponent's public code only for participants, and prevent overlapping outgoing requests.
grant select on tafl_private.players to service_role;
create or replace function tafl_private.room_payload(r tafl_private.rooms, viewer uuid, preview boolean default false)
returns jsonb language sql volatile set search_path='' as $$
 select jsonb_build_object('id',case when preview then null else r.id end,'code',case when preview then null else r.code end,
 'host_name',r.host_name,'guest_name',r.guest_name,'family',r.family,'board_size',r.board_size,
 'host_side',r.host_side,'clock_minutes',r.clock_minutes,'status',r.status,'is_host',r.host_id=viewer,'expires_at',r.expires_at,
 'moves',case when preview then '[]'::jsonb else r.moves end,'winner',case when preview then 0 else r.winner end,'finish_reason',case when preview then '' else r.finish_reason end,
 'black_ms',case when preview then null else r.black_ms end,'white_ms',case when preview then null else r.white_ms end,'turn_started_at',case when preview then null else r.turn_started_at end,'server_now',clock_timestamp(),
 'opponent_code',case when not preview and viewer in(r.host_id,r.guest_id) then (select code from tafl_private.players where user_id=case when r.host_id=viewer then r.guest_id else r.host_id end) end)
$$;
do $$ declare d text;begin
 select pg_get_functiondef('tafl_private.social_action(text,jsonb)'::regprocedure) into d;
 d:=replace(d,'if exists(select 1 from tafl_private.invites where sender=u and status=''pending'' and expires_at>now()) then','if exists(select 1 from tafl_private.invites where sender=u and status=''pending'' and expires_at>now()) or exists(select 1 from tafl_private.direct_invites where sender=u and status=''pending'' and expires_at>now()) then');
 d:=replace(d,'return tafl_private.room_payload(next_room,u);'||chr(10)||'end', 'update tafl_private.direct_invites set status=''cancelled'' where status=''pending'' and (sender in (inv.sender,inv.recipient) or recipient in (inv.sender,inv.recipient));'||chr(10)||' return tafl_private.room_payload(next_room,u);'||chr(10)||'end');
 execute d;
end $$;