"""Print Google Play install reports for one month, encrypted for whoever asked.

The repository and its logs are public, so numbers leave this script only as a CMS message
that the requester's private key can open.
"""
import base64
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request

API = "https://storage.googleapis.com/storage/v1/b/"
# Totals live in "overview"; the rest split the same numbers.
DIMENSIONS = ("overview", "country", "app_version")

def fetch(url, token):
    req = urllib.request.Request(url, headers={"Authorization": "Bearer " + token})
    try:
        with urllib.request.urlopen(req, timeout=60) as response:
            return response.read()
    except urllib.error.HTTPError as exc:
        hint = " (the publisher account needs account-wide View app information in Play Console)" if exc.code in (401, 403) else ""
        raise SystemExit(f"Google Play reports: HTTP {exc.code}{hint}") from None
    except (urllib.error.URLError, OSError) as exc:
        raise SystemExit(f"Google Play reports: request failed ({type(exc).__name__})") from None

def collect(bucket, month, token, get=fetch):
    bucket = bucket.strip().removeprefix("gs://").split("/")[0]
    if not re.fullmatch(r"pubsite_prod[a-z0-9_]{1,80}", bucket):
        raise SystemExit("Bucket must look like pubsite_prod_…")
    if not re.fullmatch(r"20\d\d(0[1-9]|1[0-2])", month):
        raise SystemExit("Month must be YYYYMM")
    prefix = f"stats/installs/installs_com.taflclub_{month}_"
    listing = json.loads(get(f"{API}{bucket}/o?" + urllib.parse.urlencode({"prefix": prefix, "fields": "items(name,updated)"}), token))
    reports = {}
    for item in listing.get("items", []):
        dimension = item["name"].removeprefix(prefix).removesuffix(".csv")
        if dimension in DIMENSIONS:
            raw = get(f"{API}{bucket}/o/{urllib.parse.quote(item['name'], safe='')}?alt=media", token)
            # Google writes these files in UTF-16.
            text = raw.decode("utf-16" if raw[:2] in (b"\xff\xfe", b"\xfe\xff") else "utf-8-sig")
            reports[dimension] = {"updated": item["updated"], "csv": text}
    return reports

def encrypt(data, certificate):
    if not re.fullmatch(r"-----BEGIN CERTIFICATE-----[A-Za-z0-9+/=\s]+-----END CERTIFICATE-----\s*", certificate):
        raise SystemExit("A PEM certificate is required")
    with tempfile.NamedTemporaryFile("w", suffix=".pem") as file:
        file.write(certificate)
        file.flush()
        result = subprocess.run(["openssl", "cms", "-encrypt", "-binary", "-aes256", "-outform", "PEM", file.name],
                                input=data, capture_output=True)
    if result.returncode:
        raise SystemExit("Encryption failed")
    return result.stdout.decode()

if __name__ == "__main__":
    # The certificate comes as base64 of a PEM file, because workflow inputs are single-line.
    try:
        certificate = base64.b64decode(os.environ["CERTIFICATE"], validate=True).decode("ascii")
    except ValueError:
        raise SystemExit("The certificate must be base64 of a PEM file") from None
    reports = collect(os.environ["BUCKET"], os.environ["MONTH"], os.environ["PLAY_TOKEN"])
    sys.stdout.write(encrypt(json.dumps(reports).encode(), certificate))
