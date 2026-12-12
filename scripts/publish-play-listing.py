"""Upload approved listing and exact artwork in one Play edit; never write tracks."""
import hashlib, json, os, pathlib, sys, time, urllib.request, urllib.error, zipfile
from PIL import Image
from io import BytesIO
PKG="com.taflclub"
ROOT="https://androidpublisher.googleapis.com"
BASE=f"/androidpublisher/v3/applications/{PKG}/edits"
DRIVE_ID="1SEFD9Ttlkd4rLJp6u0h0k8f4LVbqOXEN"
SHA="754c44b19a6fddb4d6eefc3c6b2f656efa29c2457ed26d6a217eb63f428b3fc8"
TOKEN=os.environ["PLAY_TOKEN"]
def request(method,path,body=None,media=None,host=ROOT):
    headers={"Authorization":"Bearer "+TOKEN}
    if body is not None:
        headers["Content-Type"]=media or "application/json"
        if not media: body=json.dumps(body,ensure_ascii=False).encode()
    req=urllib.request.Request(host+path,data=body,headers=headers,method=method)
    try:
        with urllib.request.urlopen(req,timeout=90) as response: return response.read()
    except urllib.error.HTTPError as exc:
        # Never print bearer headers or signed asset URLs.
        raise RuntimeError(f"{method} {path.split('?')[0]} HTTP {exc.code}: {exc.read(1500).decode(errors='replace')}") from None
def api(method,path,body=None,media=None):
    result=request(method,path,body,media)
    return json.loads(result) if result else {}
def verify_png(b,size,kind):
    with Image.open(BytesIO(b)) as im:
        assert im.format=="PNG" and im.size==size,(kind,im.size,im.format)
        assert im.mode=="RGB" or kind=="icon" and im.mode=="RGBA",(kind,im.mode)
        im.verify()
    if kind=="icon": assert len(b)<=1024*1024
def main():
    listings=json.loads(pathlib.Path("store/listings.json").read_text())
    assert set(listings)=={"en-US","ru-RU","es-419","de-DE","fr-FR","sv-SE","nb-NO","da-DK","pl-PL","uk"}
    for locale,v in listings.items():
        assert v["title"]=="Tafl Club – Viking Chess" and 0<len(v["short"])<=80 and 0<len(v["full"])<=4000,locale
    data=request("GET",f"/drive/v3/files/{DRIVE_ID}?alt=media",host="https://www.googleapis.com")
    assert hashlib.sha256(data).hexdigest()==SHA,"Approved artwork archive digest mismatch"
    z=zipfile.ZipFile(BytesIO(data)); assert not z.testzip()
    icon=z.read("icon-512.png");verify_png(icon,(512,512),"icon")
    prepared={}
    for folder,listing in listings.items():
        locale="no-NO" if folder=="nb-NO" else folder
        groups={"icon":[icon],"featureGraphic":[z.read(folder+"/feature-graphic.png")],"phoneScreenshots":[z.read(folder+f"/phone/{i:02}.png") for i in range(1,7)],"tenInchScreenshots":[z.read(folder+"/tablet/"+x) for x in ["01-game.png","02-games.png"]]}
        for typ,items in groups.items():
            for b in items: verify_png(b,{"icon":(512,512),"featureGraphic":(1024,500),"phoneScreenshots":(1080,1920),"tenInchScreenshots":(2560,1600)}[typ],typ)
        prepared[locale]=(listing,groups)
    print("All 100 approved images validated; 10 listings validated.",flush=True)
    edit=api("POST",BASE,{})["id"]
    path=BASE+"/"+edit
    committed=False
    try:
        details=api("GET",path+"/details")
        existing={x["language"]:x for x in api("GET",path+"/listings").get("listings",[])}
        print("Default store language:",details.get("defaultLanguage"),"Existing listings:",sorted(existing),flush=True)
        # Preserve video and unrelated metadata. Map equivalent default language if present.
        # Do not delete any other listing or any other image type.
        for locale,(listing,groups) in prepared.items():
            payload={"language":locale,"title":listing["title"],"shortDescription":listing["short"],"fullDescription":listing["full"]}
            if existing.get(locale,{}).get("video"): payload["video"]=existing[locale]["video"]
            lp=path+"/listings/"+locale
            api("PUT",lp,payload)
            for typ,items in groups.items():
                ip=lp+"/"+typ
                api("DELETE",ip)
                ids=[]
                for b in items:
                    response=api("POST","/upload"+ip+"?uploadType=media",b,"image/png")
                    ids.append(response["image"]["id"])
                actual=api("GET",ip).get("images",[])
                assert [x["id"] for x in actual]==ids,(locale,typ,"image order/count mismatch")
            actual=api("GET",lp)
            assert all(actual.get(k)==v for k,v in payload.items()),(locale,"listing readback mismatch")
            print("Staged and verified",locale,flush=True)
        # Validation is idempotent. Retry only transient server failures.
        # Commit performs its own validation, so an unavailable optional
        # preflight is not equivalent to a rejected edit.
        for attempt,delay in enumerate((0,5,15,35),1):
            if delay: time.sleep(delay)
            try:
                api("POST",path+":validate")
                print("Play validated full edit.",flush=True)
                break
            except RuntimeError as exc:
                if not any(f" HTTP {code}:" in str(exc) for code in (429,500,502,503,504)):
                    raise
                print(f"Validation attempt {attempt}: transient server error",flush=True)
        else:
            print("Preflight unavailable; using commit's own server-side validation.",flush=True)
        # Never retry an ambiguous commit blindly. No track changes; hold
        # existing review: refuse to interrupt changes already in review.
        # Google explicitly requires automatic review for this app; omit
        # changesNotSentForReview rather than passing true or false.
        api("POST",path+":commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW")
        committed=True
        print("COMMITTED: 10 localized listings and 100 images; no track edits. Google may send metadata for review automatically; no release promoted.",flush=True)
        # Independently confirm persisted listing data using a new read edit.
        check=api("POST",BASE,{})["id"]
        cp=BASE+"/"+check
        try:
            for locale,(listing,groups) in prepared.items():
                lp=cp+"/listings/"+locale
                actual=api("GET",lp)
                assert all(actual.get(k)==v for k,v in {"title":listing["title"],"shortDescription":listing["short"],"fullDescription":listing["full"]}.items()),(locale,"persisted text mismatch")
                for typ,items in groups.items():
                    assert len(api("GET",lp+"/"+typ).get("images",[]))==len(items),(locale,typ,"persisted image count mismatch")
            print("VERIFIED persisted 10 listings and 100 images.",flush=True)
        finally:
            api("DELETE",cp)
    finally:
        if not committed:
            try: api("DELETE",path);print("Uncommitted edit discarded.",flush=True)
            except Exception as e: print("Could not discard edit:",str(e),file=sys.stderr)
def permission_probe():
    # Temporary edits only; do not save changes to the app.
    listing=json.loads(pathlib.Path("store/listings.json").read_text())["en-US"]
    for variant in ("unchanged", "english-text-only"):
        edit=api("POST",BASE,{})["id"]
        path=BASE+"/"+edit
        try:
            existing=api("GET",path+"/listings/en-US")
            print("Probe",variant,"current title:",existing.get("title"),flush=True)
            if variant=="english-text-only":
                payload={"language":"en-US","title":listing["title"],"shortDescription":listing["short"],"fullDescription":listing["full"]}
                if existing.get("video"): payload["video"]=existing["video"]
                api("PUT",path+"/listings/en-US",payload)
            try:
                api("POST",path+":validate")
                print("PROBE",variant,"validation succeeded",flush=True)
            except RuntimeError as e:
                print("PROBE",variant,"validation failed:",str(e),flush=True)
        finally:
            api("DELETE",path)
            print("Probe discarded, no commit",flush=True)

if __name__=="__main__":
    if os.environ.get("STORE_PROBE")=="true": permission_probe()
    else: main()
