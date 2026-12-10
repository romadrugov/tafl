-- A human-readable ID is an alias; internal UUID/code and game ownership are unchanged.
alter table tafl_private.players add column public_id integer check(public_id between 100000 and 999999), add constraint players_public_id_unique unique(public_id);
create function tafl_private.ensure_public_id(u uuid) returns void language plpgsql set search_path='' as $$
declare candidate integer; n integer;
begin
 if not tafl_private.google_linked(u) then return;end if;
 perform 1 from tafl_private.players where user_id=u and public_id is null for update;
 if not found then return;end if;
 for n in 1..128 loop
  candidate:=100000+floor(random()*900000)::integer;
  begin
   update tafl_private.players set public_id=candidate where user_id=u and public_id is null;
   return;
  exception when unique_violation then null;
  end;
 end loop;
 raise exception 'PLAYER_ID_CAPACITY';
end $$;
revoke all on function tafl_private.ensure_public_id(uuid) from public,anon,authenticated;
do $$ declare u uuid;begin
 for u in select p.user_id from tafl_private.players p where tafl_private.google_linked(p.user_id) loop perform tafl_private.ensure_public_id(u);end loop;
end $$;
create or replace function tafl_private.player_payload(p tafl_private.players) returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('code',p.code,'public_id',case when tafl_private.google_linked(p.user_id) then p.public_id else null end,'name',p.name,'online',p.last_seen>now()-interval '90 seconds','linked',tafl_private.google_linked(p.user_id))
$$;
do $$ declare d text;k text;begin
 select pg_get_functiondef('tafl_private.friends_action(text,jsonb)'::regprocedure) into d;
 k:=' if action=''state'' then';
 if strpos(d,k)=0 then raise exception 'state marker missing';end if;
 d:=replace(d,k,' if p.public_id is null and tafl_private.google_linked(u) then perform tafl_private.ensure_public_id(u);select * into p from tafl_private.players where user_id=u;end if;'||chr(10)||k);
 k:='and strpos(lower(p2.name),lower(n))>0 order by (lower(p2.name)=lower(n)) desc,p2.name,p2.code limit 20';
 if strpos(d,k)=0 then raise exception 'search marker missing';end if;
 d:=replace(d,k,$f$and (case when n~'^[0-9]{6}$' then p2.public_id=n::integer else strpos(lower(p2.name),lower(n))>0 end) order by (lower(p2.name)=lower(n)) desc,p2.name,p2.code limit 20$f$);
 execute d;
end $$;
