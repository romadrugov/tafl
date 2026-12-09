-- Run against a test database (or in a rollback-only transaction).
begin;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
set local role authenticated;
select set_config('tafl.test.code',public.tafl_room_action('create','{"family":"brandubh","board_size":7,"side":1,"clock_minutes":5,"name":"Host"}')->>'code',true);
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
select set_config('tafl.test.room',public.tafl_room_action('join',jsonb_build_object('code',current_setting('tafl.test.code'),'name','Guest'))->>'id',true);
reset role;set local role service_role;
select public.tafl_game_commit('11111111-1111-4111-8111-111111111111',current_setting('tafl.test.room')::uuid,0,'[3,2]',0,'',false)->'moves';
select public.tafl_game_commit('22222222-2222-4222-8222-222222222222',current_setting('tafl.test.room')::uuid,1,null,0,'',true)->>'winner';
reset role;set local role authenticated;
do $$ declare p jsonb;begin
 if has_table_privilege('authenticated','tafl_private.invites','select') or has_function_privilege('anon','public.tafl_social_action(text,jsonb)','execute') then raise exception 'private access exposed';end if;
 p:=public.tafl_social_action('history');if jsonb_array_length(p->'items')<>1 or p->'items'->0->>'move_count' is distinct from '1' or p->'items'->0->'moves'<>'[]'::jsonb then raise exception 'history summary failed';end if;
 p:=public.tafl_social_action('detail',jsonb_build_object('room_id',current_setting('tafl.test.room')));if p->>'winner' is distinct from '1' or p->'moves'<>'[[3,2]]'::jsonb then raise exception 'archive detail failed';end if;
end $$;
select set_config('tafl.test.inv',public.tafl_social_action('invite',jsonb_build_object('room_id',current_setting('tafl.test.room')))->>'id',true);
do $$ begin
 if public.tafl_social_action('invite',jsonb_build_object('room_id',current_setting('tafl.test.room')))->>'id' is distinct from current_setting('tafl.test.inv') then raise exception 'duplicate invitation';end if;
 if public.tafl_social_action('accept',jsonb_build_object('invite_id',current_setting('tafl.test.inv')))->>'error' is distinct from 'INVITE_UNAVAILABLE' then raise exception 'sender accepted own invitation';end if;
end $$;
select set_config('request.jwt.claim.sub','33333333-3333-4333-8333-333333333333',true);
do $$ begin
 if jsonb_array_length(public.tafl_social_action('history')->'items')<>0 then raise exception 'foreign history visible';end if;
 if public.tafl_social_action('detail',jsonb_build_object('room_id',current_setting('tafl.test.room')))->>'error' is distinct from 'ROOM_UNAVAILABLE' then raise exception 'foreign detail visible';end if;
 if public.tafl_social_action('accept',jsonb_build_object('invite_id',current_setting('tafl.test.inv')))->>'error' is distinct from 'INVITE_UNAVAILABLE' then raise exception 'foreign invite accepted';end if;
end $$;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
do $$ begin
 if public.tafl_social_action('state')->'invites'->0->>'incoming' is distinct from 'true' then raise exception 'incoming invitation missing';end if;
 if public.tafl_social_action('decline',jsonb_build_object('invite_id',current_setting('tafl.test.inv')))->>'status' is distinct from 'declined' then raise exception 'decline failed';end if;
end $$;
select set_config('tafl.test.inv2',public.tafl_social_action('invite',jsonb_build_object('room_id',current_setting('tafl.test.room')))->>'id',true);
do $$ begin if public.tafl_social_action('cancel_invite',jsonb_build_object('invite_id',current_setting('tafl.test.inv2')))->>'status' is distinct from 'cancelled' then raise exception 'cancel failed';end if;end $$;
select set_config('tafl.test.inv3',public.tafl_social_action('invite',jsonb_build_object('room_id',current_setting('tafl.test.room')))->>'id',true);
select set_config('tafl.test.wait',public.tafl_room_action('create','{"family":"brandubh","board_size":7,"side":1,"clock_minutes":0,"name":"Host"}')->>'id',true);
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
do $$ begin if public.tafl_social_action('accept',jsonb_build_object('invite_id',current_setting('tafl.test.inv3')))->>'error' is distinct from 'ACTIVE_ROOM' then raise exception 'accept while peer busy';end if;end $$;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
select public.tafl_room_action('close',jsonb_build_object('room_id',current_setting('tafl.test.wait')));
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
do $$ declare p jsonb;begin
 p:=public.tafl_social_action('accept',jsonb_build_object('invite_id',current_setting('tafl.test.inv3'),'name','Guest'));
 if p->>'host_side' is distinct from '2' or p->>'winner' is distinct from '0' or p->>'black_ms' is distinct from '300000' or p->>'white_ms' is distinct from '300000' or p->>'id'=current_setting('tafl.test.room') or p->'moves'<>'[]'::jsonb then raise exception 'rematch creation failed: %',p;end if;
 if public.tafl_social_action('accept',jsonb_build_object('invite_id',current_setting('tafl.test.inv3')))->>'id' is distinct from p->>'id' then raise exception 'accept not idempotent';end if;
 if public.tafl_room_action('create','{"family":"brandubh","board_size":7,"side":1,"clock_minutes":0}')->>'error' is distinct from 'ACTIVE_ROOM' then raise exception 'multiple active rooms';end if;
 if public.tafl_room_action('close',jsonb_build_object('room_id',p->>'id'))->>'error' is distinct from 'ACTIVE_ROOM' then raise exception 'live match closed without resignation';end if;
 if public.tafl_social_action('detail',jsonb_build_object('room_id',current_setting('tafl.test.room')))->'moves'<>'[[3,2]]'::jsonb then raise exception 'old result modified';end if;
end $$;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
do $$ begin if public.tafl_room_action('current')->>'winner' is distinct from '0' then raise exception 'sender did not receive rematch';end if;end $$;
reset role;rollback;
select 'online social checks passed' as result;
