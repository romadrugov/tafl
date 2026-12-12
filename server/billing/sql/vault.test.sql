\set ON_ERROR_STOP on
BEGIN;
INSERT INTO auth.users(id) VALUES ('11111111-1111-4111-8111-111111111111');
DO $$
DECLARE u uuid:='11111111-1111-4111-8111-111111111111';
BEGIN
 PERFORM tafl_billing.record_encrypted_purchase(repeat('a',64),u,'remove_ads',false,'active','v1.fixture');
 IF NOT tafl_billing.has_remove_ads(u) OR NOT EXISTS(SELECT 1 FROM tafl_billing.purchase_ledger WHERE user_id=u AND token_envelope='v1.fixture') THEN RAISE EXCEPTION 'missing durable encrypted record'; END IF;
 BEGIN
 PERFORM tafl_billing.record_encrypted_purchase(repeat('b',64),u,'remove_ads',false,'active','plaintext');
 RAISE EXCEPTION 'plaintext accepted';
 EXCEPTION WHEN check_violation THEN NULL; END;
 FOR i IN 1..30 LOOP IF NOT tafl_billing.consume_quota(u) THEN RAISE EXCEPTION 'quota denied early'; END IF; END LOOP;
 IF tafl_billing.consume_quota(u) THEN RAISE EXCEPTION 'quota exceeded'; END IF;
 UPDATE tafl_billing.request_quota SET window_start=clock_timestamp()-interval '2 minutes' WHERE user_id=u;
 IF NOT tafl_billing.consume_quota(u) THEN RAISE EXCEPTION 'quota did not reset'; END IF;
 IF has_table_privilege('authenticated','tafl_billing.request_quota','SELECT') OR has_function_privilege('anon','tafl_billing.record_encrypted_purchase(text,uuid,text,boolean,text,text)','EXECUTE') THEN RAISE EXCEPTION 'client permissions leaked'; END IF;
END $$;
ROLLBACK;
