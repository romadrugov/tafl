-- Add lifetime head-to-head wins to accepted friend payloads. No client writes or new public RPC.
create index if not exists rooms_finished_pair_idx on tafl_private.rooms(host_id,guest_id) where winner<>0;
CREATE OR REPLACE FUNCTION tafl_private.friend_payload(f tafl_private.friends, u uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select jsonb_build_object('id',f.id,'status',f.status,'incoming',f.sender<>u,
 'alias',case when f.status='accepted' then case when f.a=u then f.alias_a else f.alias_b end else null end,
 'player',tafl_private.player_payload(p)||case when f.status='accepted' then jsonb_build_object('avatar',
 case when cr.value->>'mode'='default' then null
 when cr.value->>'mode'='custom' and length(cr.value->>'data')<=240000 and cr.value->>'data' ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' then cr.value->>'data'
 when ga.url ~ '^https://([a-zA-Z0-9-]+[.])*googleusercontent[.]com/' and length(ga.url)<=2048 then ga.url else null end) else '{}'::jsonb end)||case when f.status='accepted' then jsonb_build_object('score',jsonb_build_object('wins',score.wins,'losses',score.losses,'draws',score.draws)) else '{}'::jsonb end
 from tafl_private.players p
 left join tafl_private.cloud_records cr on f.status='accepted' and cr.user_id=p.user_id and cr.key='avatar'
 left join lateral (select coalesce(i.identity_data->>'avatar_url',i.identity_data->>'picture') as url from auth.identities i where f.status='accepted' and i.user_id=p.user_id and i.provider='google' limit 1) ga on true
 left join lateral (
  select count(*) filter(where r.winner=case when r.host_id=u then r.host_side else 3-r.host_side end) as wins,
         count(*) filter(where r.winner in (1,2) and r.winner<>case when r.host_id=u then r.host_side else 3-r.host_side end) as losses,
         count(*) filter(where r.winner=3) as draws
  from tafl_private.rooms r
  where f.status='accepted' and u in(f.a,f.b) and r.winner<>0 and ((r.host_id=f.a and r.guest_id=f.b) or (r.host_id=f.b and r.guest_id=f.a))
 ) score on true
 where u in(f.a,f.b) and p.user_id=case when f.a=u then f.b else f.a end
$function$;
revoke all on function tafl_private.friend_payload(tafl_private.friends,uuid) from public,anon,authenticated;
