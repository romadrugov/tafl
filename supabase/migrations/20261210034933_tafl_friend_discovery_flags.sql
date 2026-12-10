create or replace function tafl_private.player_payload(p tafl_private.players) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('code',p.code,'name',p.name,'online',p.last_seen>now()-interval '90 seconds','linked',tafl_private.google_linked(p.user_id))
$$;
grant execute on function tafl_private.google_linked(uuid) to service_role;
do $$ declare d text;k text;begin
 select pg_get_functiondef('tafl_private.room_payload(tafl_private.rooms,uuid,boolean)'::regprocedure) into d;
 k:='''opponent_code'',case when not preview';
 if strpos(d,k)=0 then raise exception 'room payload marker';end if;
 d:=replace(d,k,'''opponent_linked'',case when not preview and viewer in(r.host_id,r.guest_id) then tafl_private.google_linked(case when r.host_id=viewer then r.guest_id else r.host_id end) else false end,'||chr(10)||' ''opponent_code'',case when not preview');
 execute d;
end $$;
