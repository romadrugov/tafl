"""Tell the game server which Premium purchases Google Play has refunded.

Only SHA-256 hashes of purchase tokens leave this script; nothing about orders is printed.
"""
import hashlib
import json
import os
import urllib.error
import urllib.parse
import urllib.request

VOIDED = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/com.taflclub/purchases/voidedpurchases"
SERVER = "https://nzwzqodtaizvdvrafdul.supabase.co/functions/v1/tafl-premium"

def request(label, url, token, body=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as response:
            return json.load(response)
    except urllib.error.HTTPError as exc:
        hint = " (the publisher account needs the financial data permission in Play Console)" if label == "Google Play" and exc.code in (401, 403) else ""
        raise SystemExit(f"{label}: HTTP {exc.code}{hint}") from None
    except (urllib.error.URLError, OSError, ValueError) as exc:
        raise SystemExit(f"{label}: request failed ({type(exc).__name__})") from None

def sync(play_token, write_token, api=request):
    """Google keeps the last 30 days, so a daily run may repeat hashes; the server ignores repeats."""
    page, total = None, 0
    while True:
        result = api("Google Play", VOIDED + ("?" + urllib.parse.urlencode({"token": page}) if page else ""), play_token)
        hashes = [hashlib.sha256(p["purchaseToken"].encode()).hexdigest() for p in result.get("voidedPurchases", [])]
        # An empty list is sent too: it proves that the server function and its table work.
        if api("Game server", SERVER, write_token, {"voided": hashes}) != {"ok": True}:
            raise SystemExit("Game server: unexpected answer")
        total += len(hashes)
        following = result.get("tokenPagination", {}).get("nextPageToken")
        if not following:
            return total
        if following == page:
            raise SystemExit("Google Play: repeated page")
        page = following

if __name__ == "__main__":
    sync(os.environ["PLAY_TOKEN"], os.environ["WRITE_TOKEN"].strip())
    print("Refund check finished.")
