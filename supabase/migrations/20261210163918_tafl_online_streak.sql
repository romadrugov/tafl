create function tafl_private.online_streak_days(zone text default 'UTC') returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid(); z text; result jsonb;
begin
 if u is null then raise exception 'AUTH_REQUIRED';end if;
 if exists(select 1 from tafl_private.merged_accounts where source_id=u) then return jsonb_build_object('error','ACCOUNT_MERGED');end if;
 select name into z from pg_catalog.pg_timezone_names where name=zone limit 1;
 z:=coalesce(z,'UTC');
 select coalesce(jsonb_agg(day order by day),'[]'::jsonb) into result from (
  select distinct ((r.finished_at at time zone z)::date-date '1970-01-01') as day
  from tafl_private.rooms r where u in(r.host_id,r.guest_id) and r.guest_id is not null and r.winner in(1,2,3) and r.finished_at is not null and jsonb_array_length(r.moves)>0 and (r.finish_reason<>'timeout' or jsonb_array_length(r.moves)>=2)
 ) q;
 return jsonb_build_object('owner',u,'days',result);
end $$;
revoke all on function tafl_private.online_streak_days(text) from public,anon;
grant execute on function tafl_private.online_streak_days(text) to authenticated;
create function public.tafl_online_streak_days(zone text default 'UTC') returns jsonb language sql stable security invoker set search_path='' as $$select tafl_private.online_streak_days(zone)$$;
revoke all on function public.tafl_online_streak_days(text) from public,anon;
grant execute on function public.tafl_online_streak_days(text) to authenticated;
