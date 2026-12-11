alter table tafl_private.push_devices drop constraint push_devices_locale_check;
alter table tafl_private.push_devices add constraint push_devices_locale_check check(locale in ('en','ru','es','de','fr','sv','nb','da','pl','uk'));
CREATE OR REPLACE FUNCTION tafl_private.push_device_action(action text, payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); inst uuid; proof text; tok text; existing tafl_private.push_devices; prefs jsonb; room uuid;
begin
 if u is null then raise exception 'AUTH_REQUIRED';end if;
 if exists(select 1 from tafl_private.merged_accounts where source_id=u) then return jsonb_build_object('error','ACCOUNT_MERGED');end if;
 if coalesce(payload->>'installation','')!~'^[0-9a-fA-F-]{36}$' or coalesce(payload->>'proof','')!~'^[0-9a-f]{64}$' then return jsonb_build_object('error','INVALID_DEVICE');end if;
 inst:=(payload->>'installation')::uuid;proof:=encode(extensions.digest(payload->>'proof','sha256'),'hex');
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(inst::text,1441));
 select * into existing from tafl_private.push_devices where installation=inst;
 if found and existing.proof_hash<>proof then return jsonb_build_object('error','INVALID_DEVICE');end if;
 if action='unregister' then
  delete from tafl_private.push_devices where installation=inst and user_id=u and proof_hash=proof;
  return jsonb_build_object('ok',true);
 end if;
 if action='presence' then
  if coalesce(payload->>'room_id','')~'^[0-9a-fA-F-]{36}$' then
   select id into room from tafl_private.rooms where id::text=payload->>'room_id' and u in(host_id,guest_id) and winner=0;
  end if;
  update tafl_private.push_devices set foreground_room=room,foreground_at=case when room is not null then now() else null end,updated_at=now() where installation=inst and user_id=u and proof_hash=proof;
  return jsonb_build_object('ok',true);
 end if;
 if action<>'register' then return jsonb_build_object('error','INVALID_ACTION');end if;
 tok:=payload->>'token';prefs:=coalesce(payload->'preferences','{}');
 if tok is null or length(tok) not between 30 and 4096 or coalesce(payload->>'package_name','') not in('com.taflclub','com.taflclub.test') or coalesce(payload->>'locale','') not in('en','ru','es','de','fr','sv','nb','da','pl','uk') then return jsonb_build_object('error','INVALID_DEVICE');end if;
 if exists(select 1 from tafl_private.push_devices where token=tok and installation<>inst) then return jsonb_build_object('error','TOKEN_IN_USE');end if;
 if existing.id is not null and (existing.user_id<>u or existing.token<>tok) then delete from tafl_private.push_devices where id=existing.id;end if;
 insert into tafl_private.push_devices as d(user_id,installation,token,proof_hash,locale,package_name,games,invitations,friends)
 values(u,inst,tok,proof,payload->>'locale',payload->>'package_name',coalesce((prefs->>'games')::boolean,true),coalesce((prefs->>'invitations')::boolean,true),coalesce((prefs->>'friends')::boolean,true))
 on conflict(installation) do update set locale=excluded.locale,package_name=excluded.package_name,games=excluded.games,invitations=excluded.invitations,friends=excluded.friends,updated_at=now();
 return jsonb_build_object('ok',true);
end $function$;
