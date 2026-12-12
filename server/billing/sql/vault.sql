BEGIN;
ALTER TABLE tafl_billing.purchase_ledger ADD COLUMN token_envelope text
 CHECK (token_envelope IS NULL OR (length(token_envelope) <= 23000 AND token_envelope LIKE 'v1.%'));
CREATE FUNCTION tafl_billing.record_encrypted_purchase(
 p_hash text,p_user uuid,p_product text,p_test boolean,p_state text,p_envelope text
) RETURNS void LANGUAGE plpgsql SECURITY INVOKER
SET search_path=pg_catalog,tafl_billing AS $$
BEGIN
 IF p_envelope IS NULL OR p_envelope NOT LIKE 'v1.%' OR length(p_envelope)>23000 THEN
   RAISE EXCEPTION 'invalid envelope' USING ERRCODE='23514';
 END IF;
 PERFORM tafl_billing.record_purchase(p_hash,p_user,p_product,p_test,p_state);
 UPDATE tafl_billing.purchase_ledger SET token_envelope=p_envelope WHERE token_hash=p_hash AND user_id=p_user;
 IF NOT FOUND THEN RAISE EXCEPTION 'missing ledger row'; END IF;
END $$;
REVOKE ALL ON FUNCTION tafl_billing.record_encrypted_purchase(text,uuid,text,boolean,text,text) FROM PUBLIC,anon,authenticated;
CREATE TABLE tafl_billing.request_quota(
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 window_start timestamptz NOT NULL,
 hits integer NOT NULL CHECK(hits BETWEEN 1 AND 30)
);
ALTER TABLE tafl_billing.request_quota ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON tafl_billing.request_quota FROM PUBLIC,anon,authenticated;
CREATE FUNCTION tafl_billing.consume_quota(p_user uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,tafl_billing AS $$
DECLARE updated integer; now_at timestamptz:=clock_timestamp();
BEGIN
 INSERT INTO tafl_billing.request_quota AS q(user_id,window_start,hits) VALUES(p_user,now_at,1)
 ON CONFLICT(user_id) DO UPDATE SET
 window_start=CASE WHEN q.window_start<=now_at-interval '1 minute' THEN now_at ELSE q.window_start END,
 hits=CASE WHEN q.window_start<=now_at-interval '1 minute' THEN 1 ELSE q.hits+1 END
 WHERE q.window_start<=now_at-interval '1 minute' OR q.hits<30;
 GET DIAGNOSTICS updated=ROW_COUNT;
 RETURN updated=1;
END $$;
REVOKE ALL ON FUNCTION tafl_billing.consume_quota(uuid) FROM PUBLIC,anon,authenticated;
COMMIT;
