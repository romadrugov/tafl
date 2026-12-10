begin;
insert into auth.users(id,is_anonymous) values('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',false),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',false),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3',true);
insert into auth.identities(user_id,provider,provider_id,identity_data) values('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1','google','tafl-publicid-test-1','{}'),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2','google','tafl-publicid-test-2','{}');
set local role authenticated;
select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',true);
select set_config('tafl.public1',public.tafl_friends_action('profile','{"name":"Public Test A"}')->>'public_id',true);
select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',true);
select set_config('tafl.public2',public.tafl_friends_action('profile','{"name":"Public Test B"}')->>'public_id',true);
do $$ declare p jsonb;begin
 if current_setting('tafl.public1')!~'^[0-9]{6}$' or current_setting('tafl.public2')!~'^[0-9]{6}$' or current_setting('tafl.public1')=current_setting('tafl.public2') then raise exception 'invalid public ids';end if;
 if public.tafl_friends_action('profile','{"name":"Changed Test B"}')->>'public_id' is distinct from current_setting('tafl.public2') then raise exception 'id changed';end if;
 p:=public.tafl_friends_action('friend_search',jsonb_build_object('name_query',current_setting('tafl.public1')));
 if jsonb_array_length(p)<>1 or p->0->>'public_id' is distinct from current_setting('tafl.public1') then raise exception 'id lookup failed %',p;end if;
 if jsonb_array_length(public.tafl_friends_action('friend_search','{"name_query":"Public Test A"}'))<>1 then raise exception 'name search failed';end if;
 if public.tafl_friends_action('friend_request',jsonb_build_object('code',p->0->>'code'))->>'status' is distinct from 'pending' then raise exception 'friend request failed';end if;
end $$;
select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3',true);
do $$ begin if public.tafl_friends_action('profile','{"name":"Unlinked Test"}')->>'public_id' is not null then raise exception 'guest got public id';end if;if public.tafl_friends_action('friend_search',jsonb_build_object('name_query',current_setting('tafl.public1')))->>'error' is distinct from 'GOOGLE_REQUIRED' then raise exception 'guest search allowed';end if;end $$;
reset role;rollback;select 'unique stable six-digit public IDs, name and ID search, linked-only requests passed' as result;