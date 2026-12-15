"""Publish a verified Tafl Club AAB only to the existing closed Alpha testing track."""
import hashlib
import json
import os
from pathlib import Path
import re
import urllib.error
import urllib.request

BASE = "https://androidpublisher.googleapis.com"
APP = "/androidpublisher/v3/applications/com.taflclub"
MIN_BUILD = 149

def request(method, path, body=None, content_type="application/json"):
    if body is not None and not isinstance(body, bytes):
        body = json.dumps(body).encode()
    req = urllib.request.Request(
        BASE + path, data=body, method=method,
        headers={"Authorization": "Bearer " + os.environ["PLAY_TOKEN"],
                 "Content-Type": content_type},
    )
    try:
        with urllib.request.urlopen(req, timeout=300) as response:
            raw = response.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        # Do not print headers, tokens, or arbitrary response bodies.
        try:
            error = json.loads(exc.read()).get("error", {})
            status = error.get("status", "")
            message = str(error.get("message", ""))[:400]
        except Exception:
            status, message = "", ""
        raise RuntimeError(f"Play API {method} HTTP {exc.code}: {status} {message}") from None

def publish(version, build, payload, api=request):
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+(?:\.[0-9]+)?", version) or build < MIN_BUILD:
        raise ValueError("Unexpected version or pre-automation build")
    digest = hashlib.sha256(payload).hexdigest()
    edit_id = api("POST", APP + "/edits", {})["id"]
    if not re.fullmatch(r"[A-Za-z0-9_-]+", edit_id):
        raise ValueError("Unexpected edit ID")
    edit = APP + "/edits/" + edit_id
    committed = False
    try:
        tracks = api("GET", edit + "/tracks").get("tracks", [])
        alpha = next((t for t in tracks if t.get("track") == "alpha"), None)
        if alpha is None:
            raise RuntimeError("Existing closed Alpha track not found; no track was changed")
        releases = alpha.get("releases", [])
        active = [int(c) for r in releases if r.get("status") == "completed"
                  for c in r.get("versionCodes", [])]
        if any(r.get("status") != "completed" for r in releases):
            raise RuntimeError("Alpha track contains an unfinished release; inspect Play Console")
        if active and max(active) >= build:
            return f"Skipped: alpha track already has build {max(active)}"
        # Refuse to publish an older build than any other existing track.
        codes = [int(c) for t in tracks for r in t.get("releases", [])
                 for c in r.get("versionCodes", [])]
        if codes and max(codes) >= build:
            raise RuntimeError("Version code already used by another track or release")
        bundles = api("GET", edit + "/bundles").get("bundles", [])
        existing = next((b for b in bundles if int(b["versionCode"]) == build), None)
        if existing:
            if existing.get("sha256", "").lower() != digest:
                raise RuntimeError("Version code already uploaded with different bundle; increment it")
        else:
            uploaded = api("POST", "/upload" + edit + "/bundles?uploadType=media",
                           payload, "application/octet-stream")
            if int(uploaded["versionCode"]) != build or uploaded.get("sha256", "").lower() != digest:
                raise RuntimeError("Uploaded bundle does not match expected version/hash")
        release = {"name": f"Tafl Club {version} ({build})",
                   "versionCodes": [str(build)], "status": "completed"}
        result = api("PUT", edit + "/tracks/alpha", {"track": "alpha", "releases": [release]})
        if result.get("track") != "alpha" or not any(
            r.get("status") == "completed" and str(build) in r.get("versionCodes", [])
            for r in result.get("releases", [])
        ):
            raise RuntimeError("Unexpected track update response")
        api("POST", edit + ":validate")
        api("POST", edit + ":commit")
        committed = True
        return f"Google Play accepted closed Alpha release {version} (build {build}); availability may lag."
    finally:
        if not committed:
            try:
                api("DELETE", edit)
            except Exception:
                print("Could not discard edit; check Play Console before retrying.")

def main():
    version = os.environ["VERSION"]
    package = Path("signed/package.txt").read_text()
    match = re.search(r"name='com\.taflclub' versionCode='([0-9]+)' versionName='([^']+)'", package)
    if not match or match[2] != version:
        raise ValueError("Unexpected signed package metadata")
    build = int(match[1])
    payload = Path(f"signed/TAFL-{version}.aab").read_bytes()
    if not payload or not os.environ.get("PLAY_TOKEN"):
        raise ValueError("Missing signed bundle or short-lived token")
    message = publish(version, build, payload)
    print(message)
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as out:
        out.write("### Google Play closed Alpha testing\n\n" + message + "\n")

if __name__ == "__main__":
    main()
