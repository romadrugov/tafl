\set ON_ERROR_STOP on
BEGIN;
INSERT INTO auth.users(id) VALUES ('11111111-1111-4111-8111-111111111111');
SET LOCAL ROLE tafl_billing_backend;
SELECT tafl_billing.record_encrypted_purchase(repeat('a',64),'11111111-1111-4111-8111-111111111111','remove_ads',false,'active','v1.fixture');
DO $$ BEGIN
 IF NOT tafl_billing.has_remove_ads('11111111-1111-4111-8111-111111111111') THEN RAISE EXCEPTION 'backend grant failed'; END IF;
 IF NOT tafl_billing.consume_quota('11111111-1111-4111-8111-111111111111') THEN RAISE EXCEPTION 'backend quota failed'; END IF;
END $$;
SELECT id,user_id,not_after FROM auth.sessions LIMIT 0;
RESET ROLE;
DO $$ BEGIN
 IF (SELECT rolcanlogin OR rolbypassrls OR rolsuper FROM pg_roles WHERE rolname='tafl_billing_backend') THEN RAISE EXCEPTION 'unexpected role privilege'; END IF;
 IF has_schema_privilege('authenticated','tafl_billing','USAGE') OR has_schema_privilege('anon','tafl_billing','USAGE') THEN RAISE EXCEPTION 'client access'; END IF;
END $$;
ROLLBACK;
