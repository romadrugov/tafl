-- Materialize expired clocks even when neither player polls the game.
create index if not exists rooms_active_clock_idx on tafl_private.rooms(turn_started_at) where status='paired' and winner=0 and turn_started_at is not null;
create function tafl_private.push_expire_clocks() returns void language plpgsql security definer set search_path='' as $$
begin
 with due as (
  select id from tafl_private.rooms where status='paired' and winner=0 and turn_started_at is not null and clock_minutes>0
   and clock_timestamp()>=turn_started_at+((case when jsonb_array_length(moves)%2=0 then black_ms else white_ms end)*interval '1 millisecond')
  order by turn_started_at limit 100 for update skip locked
 )
 update tafl_private.rooms r set winner=2-jsonb_array_length(r.moves)%2,finish_reason='timeout',
  black_ms=case when jsonb_array_length(r.moves)%2=0 then 0 else r.black_ms end,white_ms=case when jsonb_array_length(r.moves)%2=1 then 0 else r.white_ms end,
  turn_started_at=null,expires_at=clock_timestamp()+interval '24 hours' from due where r.id=due.id and r.winner=0;
end $$;
revoke all on function tafl_private.push_expire_clocks() from public,anon,authenticated;
-- Active foreground turn notifications wait instead of being lost if the app goes offline.
do $$ declare d text;k text;begin
 select pg_get_functiondef('tafl_private.push_valid(tafl_private.push_events,tafl_private.push_devices)'::regprocedure) into d;
 k:='if d.foreground_room=e.room_id and d.foreground_at>now()-interval ''45 seconds'' then return false;end if;';
 if strpos(d,k)=0 then raise exception 'foreground marker missing';end if;
 d:=replace(d,k,'if e.kind=''finished'' and d.foreground_room=e.room_id and d.foreground_at>now()-interval ''45 seconds'' then return false;end if;');
 k:='when ''joined'' then r.winner=0 and r.status=''paired'' and r.expires_at>now()';
 if strpos(d,k)=0 then raise exception 'join marker missing';end if;
 d:=replace(d,k,k||' and jsonb_array_length(r.moves)=0');
 execute d;
 select pg_get_functiondef('tafl_private.push_worker(text,jsonb)'::regprocedure) into d;
 k:='and q.attempts<5 and tafl_private.push_valid(e,d) order by q.available_at limit 25';
 if strpos(d,k)=0 then raise exception 'claim marker missing';end if;
 d:=replace(d,k,'and q.attempts<5 and tafl_private.push_valid(e,d) and not (e.kind in (''turn'',''joined'') and d.foreground_room is not distinct from e.room_id and coalesce(d.foreground_at>now()-interval ''45 seconds'',false)) order by q.available_at limit 10');
 execute d;
end $$;
create or replace function tafl_private.push_tick() returns void language plpgsql security definer set search_path='' as $$
declare t text;
begin
 perform tafl_private.push_expire_clocks();
 if exists(select 1 from tafl_private.push_deliveries q join tafl_private.push_events e on e.id=q.event_id join tafl_private.push_devices d on d.id=q.device_id
   where ((q.state='pending' and q.available_at<=now()) or (q.state='leased' and q.lease_until<=now()))
   and (not tafl_private.push_valid(e,d) or not(e.kind in ('turn','joined') and d.foreground_room is not distinct from e.room_id and coalesce(d.foreground_at>now()-interval '45 seconds',false)))) then
  delete from tafl_private.push_worker_tickets where expires_at<=now();
  t:=encode(extensions.gen_random_bytes(32),'hex');
  insert into tafl_private.push_worker_tickets values(encode(extensions.digest(t,'sha256'),'hex'),now()+interval '45 seconds');
  perform net.http_post(url=>'https://nzwzqodtaizvdvrafdul.supabase.co/functions/v1/tafl-push',headers=>jsonb_build_object('Content-Type','application/json','x-tafl-worker',t),body=>'{}'::jsonb,timeout_milliseconds=>30000);
 end if;
end $$;
