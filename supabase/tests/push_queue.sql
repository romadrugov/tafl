begin;
insert into auth.users(id,is_anonymous) values('cccccccc-cccc-4ccc-8ccc-ccccccccccc1',false),('cccccccc-cccc-4ccc-8ccc-ccccccccccc2',false);
insert into auth.identities(user_id,provider,provider_id,identity_data) values('cccccccc-cccc-4ccc-8ccc-ccccccccccc1','google','tafl-push-test-1','{}'),('cccccccc-cccc-4ccc-8ccc-ccccccccccc2','google','tafl-push-test-2','{}');
select set_config('request.jwt.claim.sub','cccccccc-cccc-4ccc-8ccc-ccccccccccc1',true);
set local role authenticated;
do $$ declare p jsonb; begin
 p:=public.tafl_push_device('register',jsonb_build_object('installation','cccccccc-cccc-4ccc-8ccc-cccccccccc11','proof',repeat('a',64),'token',repeat('A',140),'locale','ru','package_name','com.taflclub.test'));
 if p->>'ok' is distinct from 'true' then raise exception 'device registration %',p;end if;
end $$;
select set_config('tafl.push.p1',public.tafl_friends_action('profile','{"name":"Push Test A"}')->>'code',true);
select set_config('request.jwt.claim.sub','cccccccc-cccc-4ccc-8ccc-ccccccccccc2',true);
do $$ declare p jsonb;begin
 p:=public.tafl_push_device('register',jsonb_build_object('installation','cccccccc-cccc-4ccc-8ccc-cccccccccc22','proof',repeat('b',64),'token',repeat('B',140),'locale','es','package_name','com.taflclub.test'));
 if p->>'ok' is distinct from 'true' then raise exception 'device registration %',p;end if;
 if public.tafl_push_device('unregister',jsonb_build_object('installation','cccccccc-cccc-4ccc-8ccc-cccccccccc11','proof',repeat('b',64)))->>'error' is distinct from 'INVALID_DEVICE' then raise exception 'foreign device access';end if;
 if public.tafl_push_device('register',jsonb_build_object('installation','cccccccc-cccc-4ccc-8ccc-cccccccccc33','proof',repeat('b',64),'token',repeat('A',140),'locale','es','package_name','com.taflclub.test'))->>'error' is distinct from 'TOKEN_IN_USE' then raise exception 'token theft';end if;
end $$;
select set_config('tafl.push.rel',public.tafl_friends_action('friend_request',jsonb_build_object('code',current_setting('tafl.push.p1'),'name','Push Test B'))->>'id',true);
select set_config('request.jwt.claim.sub','cccccccc-cccc-4ccc-8ccc-ccccccccccc1',true);
select public.tafl_friends_action('friend_accept',jsonb_build_object('friend_id',current_setting('tafl.push.rel')));
select set_config('tafl.push.room',public.tafl_room_action('create','{"family":"brandubh","board_size":7,"side":1,"clock_minutes":0,"name":"Push Test A"}')->>'id',true);
reset role;
update tafl_private.rooms set status='paired',guest_id='cccccccc-cccc-4ccc-8ccc-ccccccccccc2',guest_name='Push Test B' where id::text=current_setting('tafl.push.room');
update tafl_private.rooms set moves='[[1,2]]' where id::text=current_setting('tafl.push.room');
do $$ declare s text; b jsonb; q jsonb;begin
 if (select count(*) from tafl_private.push_events where recipient in('cccccccc-cccc-4ccc-8ccc-ccccccccccc1','cccccccc-cccc-4ccc-8ccc-ccccccccccc2'))<>4 then raise exception 'event trigger count';end if;
 select secret into s from tafl_private.push_worker_secret;
 b:=tafl_private.push_worker('claim',jsonb_build_object('secret',s));
 if (select count(*) from jsonb_array_elements(b) v where v->>'token' in(repeat('A',140),repeat('B',140)))<>2 then raise exception 'claim/stale suppression';end if;
 for q in select value from jsonb_array_elements(b) where value->>'token' in(repeat('A',140),repeat('B',140)) loop
  perform tafl_private.push_worker('complete',jsonb_build_object('secret',s,'id',q->>'id','lease_id',q->>'lease_id','status','sent'));
 end loop;
 if (select count(*) from tafl_private.push_deliveries q join tafl_private.push_events e on e.id=q.event_id where e.recipient in('cccccccc-cccc-4ccc-8ccc-ccccccccccc1','cccccccc-cccc-4ccc-8ccc-ccccccccccc2') and q.state='sent')<>2 then raise exception 'complete failed';end if;
 if exists(select 1 from jsonb_array_elements(tafl_private.push_worker('claim',jsonb_build_object('secret',s))) v where v->>'token' in(repeat('A',140),repeat('B',140))) then raise exception 'duplicate dispatch';end if;
end $$;
-- Clock expiry works without the players polling.
update tafl_private.rooms set clock_minutes=5,black_ms=300000,white_ms=1000,turn_started_at=now()-interval '2 seconds' where id::text=current_setting('tafl.push.room');
select tafl_private.push_expire_clocks();
do $$ begin
 if not exists(select 1 from tafl_private.rooms where id::text=current_setting('tafl.push.room') and winner=1 and finish_reason='timeout' and white_ms=0) then raise exception 'clock expiry failed';end if;
 if (select count(*) from tafl_private.push_events where room_id::text=current_setting('tafl.push.room') and kind='finished')<>2 then raise exception 'timeout notifications missing';end if;
end $$;
rollback;select 'device ownership, triggers, stale request suppression, leases, deduplication and background timeout passed' as result;