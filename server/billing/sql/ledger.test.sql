\set ON_ERROR_STOP on
BEGIN;
INSERT INTO auth.users(id) VALUES ('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');
DO $$
DECLARE u uuid := '11111111-1111-4111-8111-111111111111'; v uuid := '22222222-2222-4222-8222-222222222222';
BEGIN
 IF tafl_billing.has_remove_ads(u) THEN RAISE EXCEPTION 'empty ledger granted'; END IF;
 PERFORM tafl_billing.record_purchase(repeat('a',64),u,'remove_ads',false,'pending');
 IF tafl_billing.has_remove_ads(u) THEN RAISE EXCEPTION 'pending granted'; END IF;
 PERFORM tafl_billing.record_purchase(repeat('a',64),u,'remove_ads',false,'verified_unacknowledged');
 IF tafl_billing.has_remove_ads(u) THEN RAISE EXCEPTION 'unacknowledged granted'; END IF;
 PERFORM tafl_billing.record_purchase(repeat('a',64),u,'remove_ads',false,'active');
 IF NOT tafl_billing.has_remove_ads(u) OR tafl_billing.has_remove_ads(v) THEN RAISE EXCEPTION 'ownership mismatch'; END IF;
 BEGIN
  PERFORM tafl_billing.record_purchase(repeat('a',64),v,'remove_ads',false,'active');
  RAISE EXCEPTION 'owner reassignment succeeded';
 EXCEPTION WHEN check_violation THEN NULL; END;
 PERFORM tafl_billing.record_purchase(repeat('b',64),u,'remove_ads',false,'active');
 PERFORM tafl_billing.record_purchase(repeat('a',64),u,'remove_ads',false,'revoked');
 IF NOT tafl_billing.has_remove_ads(u) THEN RAISE EXCEPTION 'one refund removed other grant'; END IF;
 BEGIN
  PERFORM tafl_billing.record_purchase(repeat('a',64),u,'remove_ads',false,'active');
  RAISE EXCEPTION 'revoked token reactivated';
 EXCEPTION WHEN check_violation THEN NULL; END;
 PERFORM tafl_billing.record_purchase(repeat('b',64),u,'remove_ads',false,'revoked');
 PERFORM tafl_billing.record_purchase(repeat('c',64),u,'remove_ads',true,'active');
 IF tafl_billing.has_remove_ads(u) OR NOT tafl_billing.has_remove_ads(u,true) THEN RAISE EXCEPTION 'test leaked into production'; END IF;
 BEGIN
  PERFORM tafl_billing.record_purchase(repeat('c',64),u,'remove_ads',false,'active');
  RAISE EXCEPTION 'test changed to production';
 EXCEPTION WHEN check_violation THEN NULL; END;
 IF has_schema_privilege('authenticated','tafl_billing','USAGE') OR
    has_schema_privilege('anon','tafl_billing','USAGE') OR
    has_table_privilege('authenticated','tafl_billing.purchase_ledger','SELECT') OR
    has_function_privilege('authenticated','tafl_billing.record_purchase(text,uuid,text,boolean,text)','EXECUTE') THEN
    RAISE EXCEPTION 'client privileges leaked'; END IF;
 DELETE FROM auth.users WHERE id=u;
 IF EXISTS (SELECT 1 FROM tafl_billing.purchase_ledger WHERE user_id=u) THEN RAISE EXCEPTION 'deletion did not cascade'; END IF;
END $$;
ROLLBACK;
