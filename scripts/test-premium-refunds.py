import hashlib
import importlib.util
from pathlib import Path

spec = importlib.util.spec_from_file_location("refunds", Path(__file__).with_name("sync-premium-refunds.py"))
refunds = importlib.util.module_from_spec(spec)
spec.loader.exec_module(refunds)
sent = []
def api(label, url, token, body=None):
    if label == "Game server":
        assert token == "write"
        sent.extend(body["voided"])
        return {"ok": True}
    assert token == "play"
    if "token=next" in url:
        return {"voidedPurchases": [{"purchaseToken": "b"}]}
    return {"voidedPurchases": [{"purchaseToken": "a"}], "tokenPagination": {"nextPageToken": "next"}}
assert refunds.sync("play", "write", api) == 2
assert sent == [hashlib.sha256(x).hexdigest() for x in (b"a", b"b")]
assert refunds.sync("play", "write", lambda label, *a: {"ok": True} if label == "Game server" else {}) == 0
try:
    refunds.sync("play", "write", lambda *a: {})
except SystemExit:
    pass
else:
    raise AssertionError("a silent server must fail the run")
print("Refund sync checks passed.")
