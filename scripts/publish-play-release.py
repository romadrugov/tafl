"""Public release steps for Google Play: look, update store texts, move the tested build to Production.

release-check changes nothing. production never uploads: it takes the build testers already have in Alpha.
"""
import importlib.util
import json
import os
from pathlib import Path
import re

_spec = importlib.util.spec_from_file_location("closed", Path(__file__).with_name("publish-play-closed.py"))
closed = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(closed)
APP = closed.APP
COMMIT = ":commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW"

def load(name, limit):
    """Texts by Google Play language, checked against the store's limits."""
    data = json.loads(Path(f"store/{name}.json").read_text(encoding="utf-8"))
    out = {"no-NO" if k == "nb-NO" else k: v for k, v in data.items()}
    for locale, value in out.items():
        fields = {"text": value} if isinstance(value, str) else value
        for key, size in limit.items():
            if not 0 < len(fields[key]) <= size:
                raise ValueError(f"{name} {locale} {key}: {len(fields[key])} characters")
    return out

def listings():
    return load("listings", {"title": 30, "short": 80, "full": 4000})

def notes():
    return [{"language": k, "text": v} for k, v in load("release-notes", {"text": 500}).items()]

def codes(track):
    return [int(c) for r in track.get("releases", []) for c in r.get("versionCodes", [])]

def pick(tracks, version):
    """The finished Alpha release of this version, if Production has nothing as new or unfinished."""
    if not re.fullmatch(r"\d+\.\d+\.\d+", version or ""):
        raise ValueError("Version is required, such as 1.0.0")
    by = {t["track"]: t for t in tracks}
    found = [r for r in by.get("alpha", {}).get("releases", [])
             if r.get("status") == "completed" and re.fullmatch(rf"Tafl Club {re.escape(version)} \(\d+\)", r.get("name", ""))]
    if len(found) != 1 or len(found[0].get("versionCodes", [])) != 1:
        raise RuntimeError(f"Closed Alpha has no finished release of {version}")
    release = found[0]
    build = int(release["versionCodes"][0])
    production = by.get("production", {})
    if any(r.get("status") not in ("completed", "draft") for r in production.get("releases", [])):
        raise RuntimeError("Production has an unfinished rollout; inspect Play Console")
    live = [int(c) for r in production.get("releases", []) if r.get("status") == "completed" for c in r.get("versionCodes", [])]
    if live and max(live) >= build:
        raise RuntimeError(f"Production already has build {max(live)}")
    return release["name"], build

def show(api, edit):
    for track in api("GET", edit + "/tracks").get("tracks", []):
        for r in track.get("releases", []):
            print(track["track"], r.get("status"), r.get("name"), r.get("versionCodes"), r.get("userFraction", ""))
    # Countries are chosen in Play Console. Without them the release reaches nobody.
    try:
        area = api("GET", edit + "/countryAvailability/production")
        print("Production countries:", len(area.get("countries", [])), "rest of world:", area.get("restOfWorld", False))
    except RuntimeError as exc:
        print("Production countries unknown:", exc)
    details = api("GET", edit + "/details")
    print("Default language:", details.get("defaultLanguage"), "website:", details.get("contactWebsite", "none"), "email set:", bool(details.get("contactEmail")))
    now = {x["language"]: x for x in api("GET", edit + "/listings").get("listings", [])}
    for locale, want in listings().items():
        have = now.get(locale)
        same = have and (have.get("title"), have.get("shortDescription"), have.get("fullDescription")) == (want["title"], want["short"], want["full"])
        print(locale, "same as store/listings.json" if same else "differs" if have else "missing")

def put_texts(api, edit):
    now = {x["language"]: x for x in api("GET", edit + "/listings").get("listings", [])}
    for locale, want in listings().items():
        body = {"language": locale, "title": want["title"], "shortDescription": want["short"], "fullDescription": want["full"]}
        if now.get(locale, {}).get("video"):
            body["video"] = now[locale]["video"]
        api("PUT", edit + "/listings/" + locale, body)
    return f"Store texts sent in {len(listings())} languages; images and tracks untouched."

def put_production(api, edit, version):
    name, build = pick(api("GET", edit + "/tracks").get("tracks", []), version)
    release = {"name": name, "versionCodes": [str(build)], "status": "completed", "releaseNotes": notes()}
    result = api("PUT", edit + "/tracks/production", {"track": "production", "releases": [release]})
    if result.get("track") != "production" or codes(result) != [build]:
        raise RuntimeError("Unexpected track update response")
    return f"Google Play accepted {name} for Production; it appears after Google's review."

def put_notes(api, edit, version):
    """Replace only "What's new" of the release that is live now; the build stays the same."""
    now = [t for t in api("GET", edit + "/tracks").get("tracks", []) if t["track"] == "production"]
    releases = now[0].get("releases", []) if now else []
    if len(releases) != 1 or releases[0].get("status") != "completed":
        raise RuntimeError("Production has no single finished release; inspect Play Console")
    if not re.fullmatch(rf"Tafl Club {re.escape(version or '')} \(\d+\)", releases[0].get("name", "")):
        raise RuntimeError(f"Production has {releases[0].get('name')}, not {version}")
    release = {**releases[0], "releaseNotes": notes()}
    result = api("PUT", edit + "/tracks/production", {"track": "production", "releases": [release]})
    if result.get("track") != "production" or codes(result) != codes({"releases": releases}):
        raise RuntimeError("Unexpected track update response")
    return f"What's new of {release['name']} sent in {len(release['releaseNotes'])} languages; the build is unchanged."

def run(operation, version="", api=closed.request):
    if operation not in ("release-check", "store-texts", "release-notes", "production"):
        raise ValueError("Unknown operation")
    edit = APP + "/edits/" + api("POST", APP + "/edits", {})["id"]
    committed = False
    try:
        if operation == "release-check":
            show(api, edit)
            return "Check only, nothing changed."
        if operation == "store-texts":
            message = put_texts(api, edit)
        else:
            message = (put_notes if operation == "release-notes" else put_production)(api, edit, version)
        api("POST", edit + ":validate")
        # Never repeat an unclear commit blindly: look with release-check first.
        api("POST", edit + COMMIT)
        committed = True
        return message
    finally:
        if not committed:
            try:
                api("DELETE", edit)
            except Exception:
                print("Could not discard edit; check Play Console before retrying.")

if __name__ == "__main__":
    text = run(os.environ["OPERATION"], os.environ.get("VERSION", ""))
    print(text)
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as out:
        out.write("### Google Play release\n\n" + text + "\n")
