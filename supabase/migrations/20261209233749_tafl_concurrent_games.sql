-- Independent concurrent games: all mutations remain scoped to a room ID.
create index rooms_active_host on tafl_private.rooms(host_id,created_at desc) where winner=0 and status in ('waiting','paired');
create index rooms_active_guest on tafl_private.rooms(guest_id,created_at desc) where winner=0 and status='paired';
create function tafl_private.active_rooms(u uuid) returns jsonb language sql volatile set search_path='' as $$
 select coalesce(jsonb_agg((tafl_private.room_payload(q,u)-'moves'-'server_now')||jsonb_build_object('move_count',jsonb_array_length(q.moves)) order by (q.status='paired' and (case when q.host_id=u then q.host_side else 3-q.host_side end)=1+jsonb_array_length(q.moves)%2) desc,q.created_at desc),'[]'::jsonb)
 from tafl_private.rooms q where (host_id=u or guest_id=u) and winner=0 and status in ('waiting','paired') and expires_at>now()
$$;
revoke all on function tafl_private.active_rooms(uuid) from public,anon,authenticated;
do $$ declare d text; k text; begin
 select pg_get_functiondef('tafl_private.room_action(text,jsonb)'::regprocedure) into d;
 k:='and status in (''waiting'',''paired'') and expires_at>now() order by (winner=0) desc,created_at desc limit 1;';
 if strpos(d,k)=0 then raise exception 'current selector missing';end if;
 d:=replace(d,k,'and status in (''waiting'',''paired'') and expires_at>now() and (payload->>''room_id'' is null or id::text=payload->>''room_id'') order by (winner=0) desc,created_at desc limit 1;');
 k:=' select * into r from tafl_private.rooms where ((host_id=u and not host_dismissed) or (guest_id=u and not guest_dismissed)) and status in (''waiting'',''paired'') and winner=0 and expires_at>now() limit 1;'||chr(10)||' if found then return jsonb_build_object(''error'',''ACTIVE_ROOM''); end if;';
 if strpos(d,k)=0 then raise exception 'create guard missing';end if;
 d:=replace(d,k,'');
 execute d;
 select pg_get_functiondef('tafl_private.social_action(text,jsonb)'::regprocedure) into d;
 d:=replace(d,'current_room:=tafl_private.room_action(''current'',''{}'');','current_room:=tafl_private.room_action(''current'',payload);');
 -- Keep idempotence for a pending invitation to the same opponent, but allow unrelated invitations and active matches.
 d:=regexp_replace(d,'(^|\n)[ \t]*if exists\(select 1 from tafl_private\.[^\n]+then return jsonb_build_object\(''error'',''(ACTIVE_ROOM|INVITE_PENDING)''\);end if;','\1','g');
 d:=regexp_replace(d,'(^|\n)[ \t]*update tafl_private\.(direct_invites|invites) set status=''cancelled'' where [^\n]+\(sender in [^\n]+;','\1','g');
 execute d;
 select pg_get_functiondef('tafl_private.friends_action(text,jsonb)'::regprocedure) into d;
 d:=replace(d,'data:=tafl_private.social_action(''state'',''{}'');','data:=tafl_private.social_action(''state'',payload);');
 d:=replace(d,'''player'',tafl_private.player_payload(p),''friends'',friends,''invites'',(data->''invites'')||direct','''player'',tafl_private.player_payload(p),''friends'',friends,''invites'',(data->''invites'')||direct,''rooms'',tafl_private.active_rooms(u)');
 d:=regexp_replace(d,'(^|\n)[ \t]*if exists\(select 1 from tafl_private\.[^\n]+then return jsonb_build_object\(''error'',''(ACTIVE_ROOM|INVITE_PENDING)''\);end if;','\1','g');
 d:=regexp_replace(d,'(^|\n)[ \t]*update tafl_private\.(direct_invites|invites) set status=''cancelled'' where [^\n]+\(sender in[^\n]+;','\1','g');
 execute d;
end $$;
