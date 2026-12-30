"""Replace the Google Play images with store/graphics in one edit. Texts and tracks are never touched.

Without GRAPHICS_WRITE=true it only checks the files and prints what the store has now.
"""
import json, os, pathlib, urllib.error, urllib.request
from PIL import Image
ROOT="https://androidpublisher.googleapis.com"
BASE="/androidpublisher/v3/applications/com.taflclub/edits"
DIR=pathlib.Path("store/graphics")
SIZES={"icon":(512,512),"featureGraphic":(1024,500),"phoneScreenshots":(1080,1920),"tenInchScreenshots":(2560,1600),"sevenInchScreenshots":(2560,1600)}
def api(method,path,body=None,media=None):
    data=body if media else json.dumps(body).encode() if body is not None else None
    req=urllib.request.Request(ROOT+path,data=data,method=method,headers={"Authorization":"Bearer "+os.environ["PLAY_TOKEN"],"Content-Type":media or "application/json"})
    try:
        with urllib.request.urlopen(req,timeout=90) as response: result=response.read()
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"{method} {path.split('?')[0]} HTTP {exc.code}: {exc.read(1500).decode(errors='replace')}") from None
    return json.loads(result) if result else {}
def collect():
    groups={}
    for folder in json.loads(pathlib.Path("store/graphics.json").read_text())["locales"]:
        phone,tablet=(sorted((DIR/folder/x).glob("*.jpg")) for x in ("phone","tablet"))
        assert len(phone)==7 and len(tablet)==4,(folder,len(phone),len(tablet))
        groups["no-NO" if folder=="nb-NO" else folder]={"icon":[DIR/"icon-512.png"],"featureGraphic":[DIR/"feature-graphic.png"],"phoneScreenshots":phone,"tenInchScreenshots":tablet}
    for sets in groups.values():
        for kind,files in sets.items():
            for f in files:
                with Image.open(f) as im: assert im.size==SIZES[kind] and im.mode=="RGB" and f.stat().st_size<=(1024*1024 if kind=="icon" else 8*1024*1024),(str(f),im.size,im.mode)
    return groups
def main():
    groups=collect();print("Images checked:",len(groups),"languages",flush=True)
    path=BASE+"/"+api("POST",BASE,{})["id"];committed=False
    try:
        have={x["language"] for x in api("GET",path+"/listings").get("listings",[])}
        print("Languages in the store:",sorted(have),flush=True)
        assert not set(groups)-have,("no listing for",sorted(set(groups)-have))
        write=os.environ.get("GRAPHICS_WRITE")=="true"
        for locale,sets in groups.items():
            lp=path+"/listings/"+locale+"/"
            now={kind:len(api("GET",lp+kind).get("images",[])) for kind in SIZES}
            print(locale,now,flush=True)
            if not write: continue
            # Old 7-inch images would keep showing the old look.
            if now["sevenInchScreenshots"]: sets["sevenInchScreenshots"]=sets["tenInchScreenshots"]
            for kind,files in sets.items():
                api("DELETE",lp+kind)
                ids=[api("POST","/upload"+lp+kind+"?uploadType=media",f.read_bytes(),"image/png" if f.suffix==".png" else "image/jpeg")["image"]["id"] for f in files]
                assert [x["id"] for x in api("GET",lp+kind).get("images",[])]==ids,(locale,kind,"order or count differs")
        if not write: return print("Check only, nothing changed.")
        # A review that is already running must not be interrupted. Never repeat an unclear commit blindly.
        api("POST",path+":commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW");committed=True
        print("COMMITTED: images only. Google may review them before they show.",flush=True)
    finally:
        if not committed: api("DELETE",path);print("Edit discarded.",flush=True)
if __name__=="__main__": main()
