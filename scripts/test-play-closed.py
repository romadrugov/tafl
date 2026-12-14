import hashlib
import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("publisher", Path(__file__).with_name("publish-play-closed.py"))
p = importlib.util.module_from_spec(spec)
spec.loader.exec_module(p)

class PublishTests(unittest.TestCase):
    def fake(self, active=148, status="completed", uploaded_hash=None, other=None):
        calls = []
        def api(method, path, body=None, content_type=None):
            calls.append((method, path, body))
            if path.endswith("/edits"): return {"id": "abc"}
            if method == "GET" and path.endswith("/tracks"):
                tracks = [{"track":"alpha","releases":[{"status":status,"versionCodes":[str(active)]}]}]
                if other: tracks.append({"track":"production","releases":[{"status":"completed","versionCodes":[str(other)]}]})
                return {"tracks": tracks}
            if method == "GET" and path.endswith("/bundles"): return {"bundles":[]}
            if method == "POST" and "uploadType=media" in path:
                return {"versionCode":149,"sha256":uploaded_hash or hashlib.sha256(body).hexdigest()}
            if method == "PUT": return body
            return {}
        return calls, api
    def test_success(self):
        calls, api = self.fake()
        self.assertIn("accepted", p.publish("0.21.11",149,b"bundle",api))
        writes = [path for method,path,body in calls if method=="PUT"]
        self.assertEqual(writes,[p.APP+"/edits/abc/tracks/alpha"])
        self.assertTrue(calls[-1][1].endswith(":commit"))
    def test_repeat(self):
        calls, api = self.fake(active=149)
        self.assertIn("Skipped",p.publish("0.21.11",149,b"bundle",api))
        self.assertFalse(any("uploadType" in path or method=="PUT" for method,path,body in calls))
    def test_reject_draft_hash_and_other_track(self):
        for kwargs in ({"status":"draft"},{"uploaded_hash":"bad"},{"other":150}):
            calls, api = self.fake(**kwargs)
            with self.assertRaises(RuntimeError):
                p.publish("0.21.11",149,b"bundle",api)
            self.assertFalse(any(path.endswith(":commit") for method,path,body in calls))
            self.assertEqual(calls[-1][0],"DELETE")
    def test_missing_alpha(self):
        calls, fake = self.fake()
        def api(method,path,body=None,content_type=None):
            if method=="GET" and path.endswith("/tracks"):
                return {"tracks":[{"track":"internal","releases":[]},{"track":"production","releases":[]}]}
            return fake(method,path,body,content_type)
        with self.assertRaisesRegex(RuntimeError,"Alpha track not found"):
            p.publish("0.21.11",149,b"bundle",api)
        self.assertFalse(any(method=="PUT" or "uploadType" in path for method,path,body in calls))
    def test_old_build(self):
        calls, api = self.fake()
        with self.assertRaises(ValueError): p.publish("0.21.10",148,b"bundle",api)
        self.assertEqual(calls,[])

if __name__ == "__main__":
    unittest.main()
