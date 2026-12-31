begin;
insert into auth.users(id,is_anonymous) values('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',true),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',false),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3',false);
insert into auth.identities(user_id,provider,provider_id,identity_data) values('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2','google','tafl-test-premium-2','{}'),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3','google','tafl-test-premium-3','{}');
set local role service_role;
do $$ declare a text:=repeat('a',64);b text:=repeat('b',64);c text:=repeat('c',64);
 guest uuid:='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1';one uuid:='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2';two uuid:='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3';
begin
 if public.tafl_premium_claim(guest,a) is distinct from '{"owned":false,"state":"google_required"}' then raise exception 'guest linked';end if;
 if public.tafl_premium_claim(one,a) is distinct from '{"owned":true,"state":"linked"}' then raise exception 'not linked';end if;
 if public.tafl_premium_claim(one,a) is distinct from '{"owned":true,"state":"linked"}' then raise exception 'repeat failed';end if;
 if public.tafl_premium_claim(two,a) is distinct from '{"owned":false,"state":"other_account"}' then raise exception 'purchase shared';end if;
 perform public.tafl_premium_claim(one,b);
 -- One of two purchases refunded: Premium stays. Both refunded: it ends.
 if public.tafl_premium_void(array[a,a,c])<>2 or public.tafl_premium_void(array[a])<>0 then raise exception 'void count';end if;
 if public.tafl_premium_claim(one,a) is distinct from '{"owned":true,"state":"voided"}' then raise exception 'second purchase lost';end if;
 perform public.tafl_premium_void(array[b]);
 if public.tafl_premium_claim(one,b) is distinct from '{"owned":false,"state":"voided"}' then raise exception 'refund ignored';end if;
 if public.tafl_premium_claim(two,c) is distinct from '{"owned":false,"state":"voided"}' then raise exception 'refunded receipt linked';end if;
 perform public.tafl_premium_claim(one,repeat('d',64));
end $$;
reset role;
select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',true);
set local role authenticated;
do $$ begin
 if public.tafl_premium_status() is distinct from '{"owned":true}' then raise exception 'status wrong';end if;
 begin perform public.tafl_premium_claim('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',repeat('e',64));raise exception 'player can claim';exception when insufficient_privilege then null;end;
 begin perform public.tafl_premium_void(array[repeat('e',64)]);raise exception 'player can void';exception when insufficient_privilege then null;end;
 begin perform 1 from tafl_private.premium_receipts;raise exception 'player can read';exception when insufficient_privilege then null;end;
end $$;
reset role;
-- A deleted account frees its purchase for the owner's next account.
delete from auth.users where id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2';
do $$ begin if public.tafl_premium_claim('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3',repeat('d',64)) is distinct from '{"owned":true,"state":"linked"}' then raise exception 'purchase stuck after deletion';end if;end $$;
rollback;
