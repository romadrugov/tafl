import { Buffer } from "node:buffer";
// Server-only purchase verification. No browser/client imports.
import { createHmac, createHash, timingSafeEqual } from "node:crypto";

export const PACKAGE = "com.taflclub";
export const PRODUCT = "remove_ads";
const API = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/" + PACKAGE;
const ACK = "ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED";
const WAIT_ACK = "ACKNOWLEDGEMENT_STATE_PENDING";
const UNUSED = "CONSUMPTION_STATE_YET_TO_BE_CONSUMED";

export function accountBinding(userId, secret) {
  if (typeof userId !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(userId)) throw new Error("invalid authenticated user");
  if (typeof secret !== "string" || Buffer.byteLength(secret) < 32) throw new Error("missing account binding secret");
  return createHmac("sha256", secret).update("tafl:play:v1:" + userId.toLowerCase()).digest("hex");
}
export function tokenDigest(token) {
  if (typeof token !== "string" || !token || token.length > 4096 || /[\s\x00-\x1f]/.test(token)) throw new Error("invalid purchase token");
  return createHash("sha256").update(token).digest("hex");
}
function sameBinding(actual, expected) {
  return typeof actual === "string" && /^[a-f0-9]{64}$/.test(actual) &&
    typeof expected === "string" && /^[a-f0-9]{64}$/.test(expected) &&
    timingSafeEqual(Buffer.from(actual,"hex"), Buffer.from(expected,"hex"));
}
export function classify(purchase, expectedBinding, { allowTest = false } = {}) {
  const result = (state, reason, acknowledge = false) => ({state, reason, acknowledge});
  if (!purchase || typeof purchase !== "object") return result("unknown","invalid_response");
  const binding = purchase.obfuscatedExternalAccountId;
  if (!binding) return result("legacy","unbound_receipt");
  if (!sameBinding(binding, expectedBinding)) return result("denied","account_mismatch");
  if (purchase.testPurchaseContext && !allowTest) return result("denied","test_purchase");
  const lines = purchase.productLineItem;
  if (!Array.isArray(lines) || lines.length !== 1 || lines[0]?.productId !== PRODUCT)
    return result("denied","wrong_product");
  const status = purchase.purchaseStateContext?.purchaseState;
  if (status === "CANCELLED") return result("revoked","cancelled");
  if (status === "PENDING") return result("pending","payment_pending");
  if (status !== "PURCHASED") return result("unknown","unrecognized_state");
  const offer = lines[0].productOfferDetails;
  if (!offer || offer.purchaseOptionId !== "buy" || offer.rentOfferDetails || offer.preorderOfferDetails ||
      offer.quantity !== 1) return result("denied","unexpected_offer");
  if (offer.consumptionState === "CONSUMPTION_STATE_CONSUMED" || offer.refundableQuantity === 0)
    return result("revoked","consumed_or_refunded");
  if (offer.consumptionState !== UNUSED || offer.refundableQuantity !== 1)
    return result("unknown","unknown_quantity_or_consumption");
  if (purchase.acknowledgementState === ACK) return result("active","verified");
  if (purchase.acknowledgementState === WAIT_ACK) return result("verified_unacknowledged","needs_ack",true);
  return result("unknown","unknown_acknowledgement");
}
export class PlayApiError extends Error {
  constructor(status) { super("Google Play request failed: HTTP " + status); this.status = status; }
}
export function makePlayClient({ accessToken, fetchImpl = fetch }) {
  if (typeof accessToken !== "function") throw new Error("missing token provider");
  async function request(method,path,body) {
    const bearer = await accessToken();
    if (!bearer) throw new Error("missing Google access token");
    const response = await fetchImpl(API+path,{
      method, redirect:"error", signal:AbortSignal.timeout(15000),
      headers:{Authorization:"Bearer "+bearer,"Content-Type":"application/json"},
      ...(body === undefined ? {} : {body:JSON.stringify(body)})
    });
    if (!response.ok) throw new PlayApiError(response.status);
    if (method === "GET") return await response.json();
  }
  return {
    get(token) { tokenDigest(token); return request("GET","/purchases/productsv2/tokens/"+encodeURIComponent(token)); },
    acknowledge(token) { tokenDigest(token); return request("POST","/purchases/products/"+PRODUCT+"/tokens/"+encodeURIComponent(token)+":acknowledge",{}); }
  };
}
// store.withTokenLock must serialize checks for this token across all workers.
// store.record must atomically reject a token already bound to a different account,
// persist before acknowledgement, and not grant access for non-active states.
// Neither unknown nor failed network responses revoke a previously verified grant.
// The caller must authenticate userId and enforce per-user rate limits before invoking.
export async function verifyPurchase({ userId, bindingSecret, token, play, store, allowTest = false }) {
  const expected = accountBinding(userId,bindingSecret);
  const hash = tokenDigest(token);
  return store.withTokenLock(hash,async()=>{
    const inspect = async()=>{ const purchase=await play.get(token); return {...classify(purchase,expected,{allowTest}),isTest:Boolean(purchase?.testPurchaseContext)}; };
    let verdict = await inspect();
    const persist = async(v)=>{
      if (["active","verified_unacknowledged","revoked","pending"].includes(v.state)) {
        await store.record({tokenHash:hash,userId,productId:PRODUCT,isTest:v.isTest,state:v.state});
      }
    };
    await persist(verdict);
    if (verdict.acknowledge) {
      // Persist token ownership before acknowledgement. If acknowledgement fails,
      // retry later; the client is not told that a new grant is active.
      try { await play.acknowledge(token); }
      catch (err) {
        // An earlier attempt may have succeeded despite a lost response.
        const refreshed = await inspect();
        if (refreshed.state !== "active") throw err;
        verdict = refreshed;
      }
      verdict = await inspect();
      await persist(verdict);
    }
    return {state:verdict.state,reason:verdict.reason,owned:verdict.state==="active"};
  });
}
