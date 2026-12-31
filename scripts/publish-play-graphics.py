"""Replace the Google Play images with store/graphics in one edit. Texts and tracks are never touched.

Without GRAPHICS_WRITE=true it only checks the files and prints what the store has now.
"""
import hashlib, json, os, pathlib, urllib.error, urllib.request
from PIL import Image
ROOT="https://androidpublisher.googleapis.com"
BASE="/androidpublisher/v3/applications/com.taflclub/edits"
DIR=pathlib.Path("store/graphics")
SIZES={"icon":(512,512),"featureGraphic":(1024,500),"phoneScreenshots":(1080,1920),"tenInchScreenshots":(2560,1440),"sevenInchScreenshots":(2560,1440)}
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
        assert len(phone)==8 and len(tablet)==5,(folder,len(phone),len(tablet))
        groups["no-NO" if folder=="nb-NO" else folder]={"icon":[DIR/"icon-512.png"],"featureGraphic":[DIR/"feature-graphic.png"],"phoneScreenshots":phone,"tenInchScreenshots":tablet}
    for sets in groups.values():
        for kind,files in sets.items():
            for f in files:
                with Image.open(f) as im: assert im.size==SIZES[kind] and im.mode=="RGB" and f.stat().st_size<=8*1024*1024,(str(f),im.size,im.mode)
    return groups
def main():
    groups=collect();print("Images checked:",len(groups),"languages",flush=True)
    path=BASE+"/"+api("POST",BASE,{})["id"];committed=False
    try:
        have={x["language"] for x in api("GET",path+"/listings").get("listings",[])}
        print("Languages in the store:",sorted(have),flush=True)
        assert not set(groups)-have,("no listing for",sorted(set(groups)-have))
        write=os.environ.get("GRAPHICS_WRITE")=="true";changed=0
        for locale,sets in groups.items():
            lp=path+"/listings/"+locale+"/"
            have={kind:[x["sha256"] for x in api("GET",lp+kind).get("images",[])] for kind in SIZES}
            # Old 7-inch images would keep showing the old look.
            if have["sevenInchScreenshots"]: sets["sevenInchScreenshots"]=sets["tenInchScreenshots"]
            # Only what differs is sent again.
            todo={k:v for k,v in sets.items() if have[k]!=[hashlib.sha256(f.read_bytes()).hexdigest() for f in v]};changed+=len(todo)
            print(locale,{k:len(v) for k,v in have.items()},"to replace:",list(todo),flush=True)
            if not write: continue
            for kind,files in todo.items():
                api("DELETE",lp+kind)
                ids=[api("POST","/upload"+lp+kind+"?uploadType=media",f.read_bytes(),"image/png" if f.suffix==".png" else "image/jpeg")["image"]["id"] for f in files]
                assert [x["id"] for x in api("GET",lp+kind).get("images",[])]==ids,(locale,kind,"order or count differs")
        if not write: return print("Check only, nothing changed.")
        if not changed: return print("The store already has these images.")
        # A review that is already running must not be interrupted. Never repeat an unclear commit blindly.
        api("POST",path+":commit?changesInReviewBehavior=ERROR_IF_IN_REVIEW");committed=True
        print("COMMITTED: images only. Google may review them before they show.",flush=True)
    finally:
        if not committed: api("DELETE",path);print("Edit discarded.",flush=True)
if __name__=="__main__": main()
