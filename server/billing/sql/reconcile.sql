-- Draft migration; only apply after isolated tests and production review.
BEGIN;
ALTER TABLE tafl_billing.purchase_ledger
 ADD COLUMN next_check_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 ADD COLUMN check_failures integer NOT NULL DEFAULT 0 CHECK(check_failures BETWEEN 0 AND 16),
 ADD COLUMN check_lease uuid,
 ADD COLUMN check_lease_until timestamptz,
 ADD CONSTRAINT billing_lease_pair CHECK ((check_lease IS NULL)=(check_lease_until IS NULL));
CREATE INDEX billing_recheck_due ON tafl_billing.purchase_ledger(next_check_at)
 WHERE state <> 'revoked' AND token_envelope IS NOT NULL;

-- A bounded, leased batch. Concurrent workers cannot claim the same row.
CREATE FUNCTION tafl_billing.claim_rechecks(p_lease uuid,p_limit integer)
RETURNS TABLE(token_hash text,user_id uuid,is_test boolean,token_envelope text,check_failures integer)
LANGUAGE sql SECURITY INVOKER SET search_path=pg_catalog,tafl_billing AS $$
 WITH due AS (
  SELECT l.token_hash FROM tafl_billing.purchase_ledger l
  WHERE l.state <> 'revoked' AND l.token_envelope IS NOT NULL
   AND l.next_check_at<=clock_timestamp()
   AND (l.check_lease_until IS NULL OR l.check_lease_until<=clock_timestamp())
   AND p_lease IS NOT NULL AND p_limit BETWEEN 1 AND 4
  ORDER BY l.next_check_at,l.token_hash LIMIT greatest(0,least(p_limit,4))
  FOR UPDATE SKIP LOCKED
 )
 UPDATE tafl_billing.purchase_ledger l
 SET check_lease=p_lease, check_lease_until=clock_timestamp()+interval '5 minutes'
 FROM due WHERE l.token_hash=due.token_hash
 RETURNING l.token_hash,l.user_id,l.is_test,l.token_envelope,l.check_failures
$$;

-- Lease ownership prevents stale workers from overwriting retry scheduling.
-- Only the verification core can change purchase state.
CREATE FUNCTION tafl_billing.finish_recheck(p_hash text,p_lease uuid,p_outcome text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,tafl_billing AS $$
DECLARE changed integer;
BEGIN
 IF p_outcome IS NULL OR p_outcome NOT IN ('ok','pending','retry') THEN RAISE EXCEPTION 'invalid recheck outcome'; END IF;
 UPDATE tafl_billing.purchase_ledger AS l SET
  next_check_at=clock_timestamp()+CASE
   WHEN p_outcome='ok' THEN interval '6 hours'
   WHEN p_outcome='pending' THEN interval '5 minutes'
   ELSE make_interval(secs=>least(21600,60*(1<<least(l.check_failures,8))))
  END,
  check_failures=CASE WHEN p_outcome='retry' THEN least(16,l.check_failures+1) ELSE 0 END,
  check_lease=NULL,check_lease_until=NULL
 WHERE l.token_hash=p_hash AND l.check_lease=p_lease;
 GET DIAGNOSTICS changed=ROW_COUNT;
 RETURN changed=1;
END $$;
REVOKE ALL ON FUNCTION tafl_billing.claim_rechecks(uuid,integer),tafl_billing.finish_recheck(text,uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION tafl_billing.claim_rechecks(uuid,integer),tafl_billing.finish_recheck(text,uuid,text) TO tafl_billing_backend;
COMMIT;
