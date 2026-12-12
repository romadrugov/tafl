\set ON_ERROR_STOP on
BEGIN;
INSERT INTO auth.users(id) VALUES ('11111111-1111-4111-8111-111111111111');
SET LOCAL ROLE tafl_billing_backend;
SELECT tafl_billing.record_encrypted_purchase(repeat('a',64),'11111111-1111-4111-8111-111111111111','remove_ads',false,'active','v1.fixture');
SELECT tafl_billing.record_encrypted_purchase(repeat('b',64),'11111111-1111-4111-8111-111111111111','remove_ads',false,'revoked','v1.fixture');
DO $$ DECLARE n integer; BEGIN
 SELECT count(*) INTO n FROM tafl_billing.claim_rechecks('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',4);
 IF n<>1 THEN RAISE EXCEPTION 'expected one non-revoked claim'; END IF;
 SELECT count(*) INTO n FROM tafl_billing.claim_rechecks('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',4);
 IF n<>0 THEN RAISE EXCEPTION 'duplicate lease'; END IF;
 IF tafl_billing.finish_recheck(repeat('a',64),'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb','ok') THEN RAISE EXCEPTION 'wrong lease accepted'; END IF;
 IF NOT tafl_billing.finish_recheck(repeat('a',64),'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','retry') THEN RAISE EXCEPTION 'retry finish failed'; END IF;
 IF NOT tafl_billing.has_remove_ads('11111111-1111-4111-8111-111111111111') THEN RAISE EXCEPTION 'retry revoked ownership'; END IF;
 IF NOT EXISTS(SELECT 1 FROM tafl_billing.purchase_ledger WHERE token_hash=repeat('a',64) AND check_failures=1 AND check_lease IS NULL AND next_check_at>clock_timestamp()) THEN RAISE EXCEPTION 'retry delay missing'; END IF;
 UPDATE tafl_billing.purchase_ledger SET next_check_at=clock_timestamp()-interval '1 second' WHERE token_hash=repeat('a',64);
 SELECT count(*) INTO n FROM tafl_billing.claim_rechecks('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',4);
 IF n<>1 THEN RAISE EXCEPTION 'retry not reclaimed'; END IF;
 UPDATE tafl_billing.purchase_ledger SET check_lease_until=clock_timestamp()-interval '1 second' WHERE token_hash=repeat('a',64);
 SELECT count(*) INTO n FROM tafl_billing.claim_rechecks('cccccccc-cccc-cccc-cccc-cccccccccccc',4);
 IF n<>1 THEN RAISE EXCEPTION 'expired lease not recovered'; END IF;
 IF NOT tafl_billing.finish_recheck(repeat('a',64),'cccccccc-cccc-cccc-cccc-cccccccccccc','ok') THEN RAISE EXCEPTION 'success finish failed'; END IF;
 IF NOT EXISTS(SELECT 1 FROM tafl_billing.purchase_ledger WHERE token_hash=repeat('a',64) AND check_failures=0 AND next_check_at>clock_timestamp()+interval '5 hours') THEN RAISE EXCEPTION 'success schedule missing'; END IF;
END $$;
RESET ROLE;
DO $$ BEGIN
 IF has_function_privilege('authenticated','tafl_billing.claim_rechecks(uuid,integer)','EXECUTE') OR has_function_privilege('anon','tafl_billing.finish_recheck(text,uuid,text)','EXECUTE') THEN RAISE EXCEPTION 'client can execute reconciliation'; END IF;
END $$;
ROLLBACK;
