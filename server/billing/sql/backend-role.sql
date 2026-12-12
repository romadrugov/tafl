BEGIN;
CREATE ROLE tafl_billing_backend NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
GRANT USAGE ON SCHEMA tafl_billing TO tafl_billing_backend;
GRANT SELECT,INSERT,UPDATE ON tafl_billing.purchase_ledger,tafl_billing.request_quota TO tafl_billing_backend;
CREATE POLICY billing_backend_ledger ON tafl_billing.purchase_ledger FOR ALL TO tafl_billing_backend USING (true) WITH CHECK (true);
CREATE POLICY billing_backend_quota ON tafl_billing.request_quota FOR ALL TO tafl_billing_backend USING (true) WITH CHECK (true);
GRANT EXECUTE ON FUNCTION tafl_billing.record_purchase(text,uuid,text,boolean,text),
 tafl_billing.has_remove_ads(uuid,boolean),
 tafl_billing.record_encrypted_purchase(text,uuid,text,boolean,text,text),
 tafl_billing.consume_quota(uuid) TO tafl_billing_backend;
-- Only the session metadata needed for revocation/expiry validation, no user profile data.
GRANT USAGE ON SCHEMA auth TO tafl_billing_backend;
GRANT SELECT(id,user_id,not_after) ON auth.sessions TO tafl_billing_backend;
-- Role stays NOLOGIN until a dedicated credential is provisioned outside the repository.
COMMIT;
