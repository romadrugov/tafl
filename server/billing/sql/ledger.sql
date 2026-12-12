-- Draft only: validate in an isolated PostgreSQL 17 instance before deployment.
BEGIN;
CREATE SCHEMA tafl_billing;
REVOKE ALL ON SCHEMA tafl_billing FROM PUBLIC, anon, authenticated;
CREATE TABLE tafl_billing.purchase_ledger (
  token_hash text PRIMARY KEY CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id text NOT NULL CHECK (product_id = 'remove_ads'),
  is_test boolean NOT NULL,
  state text NOT NULL CHECK (state IN ('pending','verified_unacknowledged','active','revoked')),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  verified_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
ALTER TABLE tafl_billing.purchase_ledger ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON tafl_billing.purchase_ledger FROM PUBLIC, anon, authenticated;
CREATE INDEX purchase_active_owner ON tafl_billing.purchase_ledger(user_id, is_test)
WHERE state = 'active';

-- SECURITY INVOKER: only the database owner or a future explicitly granted
-- backend role can execute this function. No client-callable RPC is exposed.
-- Caller must hold a per-token session lock across verification/acknowledgement.
CREATE FUNCTION tafl_billing.record_purchase(
  p_hash text, p_user uuid, p_product text, p_test boolean, p_state text
) RETURNS void LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog, tafl_billing AS $$
DECLARE changed integer;
BEGIN
  INSERT INTO tafl_billing.purchase_ledger AS l (token_hash,user_id,product_id,is_test,state)
    VALUES (p_hash,p_user,p_product,p_test,p_state)
  ON CONFLICT (token_hash) DO UPDATE SET
    state = excluded.state, verified_at = clock_timestamp()
  WHERE l.user_id = excluded.user_id AND l.product_id = excluded.product_id
    AND l.is_test = excluded.is_test
    AND (l.state <> 'revoked' OR excluded.state = 'revoked')
    AND (l.state <> 'active' OR excluded.state IN ('active','revoked'))
    AND (l.state <> 'verified_unacknowledged' OR excluded.state <> 'pending');
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 1 THEN RAISE EXCEPTION 'purchase ownership or state conflict' USING ERRCODE = '23514'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION tafl_billing.record_purchase(text,uuid,text,boolean,text) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION tafl_billing.has_remove_ads(p_user uuid, p_test boolean DEFAULT false)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER
SET search_path = pg_catalog, tafl_billing AS $$
 SELECT EXISTS (SELECT 1 FROM tafl_billing.purchase_ledger
  WHERE user_id = p_user AND product_id = 'remove_ads' AND is_test = p_test AND state = 'active');
$$;
REVOKE ALL ON FUNCTION tafl_billing.has_remove_ads(uuid,boolean) FROM PUBLIC,anon,authenticated;
COMMIT;
