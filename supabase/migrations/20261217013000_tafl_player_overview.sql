-- Read only the opponent's online totals and games played with the caller.
create function tafl_private.player_overview(payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid := auth.uid();
 p tafl_private.players;
 totals jsonb;
 shared jsonb;
 recent jsonb;
begin
 perform tafl_private.require_live_user(u);
 if exists(select 1 from tafl_private.merged_accounts where source_id=u) then
  return jsonb_build_object('error','ACCOUNT_MERGED');
 end if;
 select * into p from tafl_private.players where code=payload->>'code' and user_id<>u;
 if not found or not tafl_private.google_linked(p.user_id) or
    (not tafl_private.google_linked(u) and not exists (
     select 1 from tafl_private.rooms where winner<>0 and
     ((host_id=u and guest_id=p.user_id) or (guest_id=u and host_id=p.user_id)))) then
  return jsonb_build_object('error','NOT_FOUND');
 end if;
 select jsonb_build_object('games',count(*),'wins',count(*) filter(where winner=case when host_id=p.user_id then host_side else 3-host_side end),'draws',count(*) filter(where winner=3))
 into totals from tafl_private.rooms where winner<>0 and p.user_id in(host_id,guest_id);
 with games as (
  select id,family,board_size,host_side,clock_minutes,finished_at,host_id=u as is_host,
   winner,jsonb_array_length(moves) as move_count
  from tafl_private.rooms where winner<>0 and
   ((host_id=u and guest_id=p.user_id) or (guest_id=u and host_id=p.user_id))
 )
 select jsonb_build_object('wins',count(*) filter(where winner=case when is_host then host_side else 3-host_side end),
  'losses',count(*) filter(where winner=case when is_host then 3-host_side else host_side end),
  'draws',count(*) filter(where winner=3)),
  (select jsonb_agg(g order by finished_at desc nulls last,id) from (select * from games order by finished_at desc nulls last,id limit 5) g)
 into shared,recent from games;
 return jsonb_build_object('player',tafl_private.player_payload(p),'totals',totals,'score',shared,'recent',coalesce(recent,'[]'::jsonb));
end $$;
create function public.tafl_player_overview(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$
 select tafl_private.player_overview(payload)
$$;
revoke all on function tafl_private.player_overview(jsonb),public.tafl_player_overview(text,jsonb) from public,anon;
grant execute on function tafl_private.player_overview(jsonb),public.tafl_player_overview(text,jsonb) to authenticated;
