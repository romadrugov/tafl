import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("release", Path(__file__).with_name("publish-play-release.py"))
p = importlib.util.module_from_spec(spec)
spec.loader.exec_module(p)
ALPHA = {"status": "completed", "name": "Tafl Club 1.0.0 (168)", "versionCodes": ["168"]}

class ReleaseTests(unittest.TestCase):
    def fake(self, alpha=ALPHA, production=()):
        calls = []
        def api(method, path, body=None, content_type=None):
            calls.append((method, path, body))
            if path.endswith("/edits"): return {"id": "abc"}
            if path.endswith("/tracks"):
                return {"tracks": [{"track": "alpha", "releases": [alpha]}, {"track": "production", "releases": list(production)}]}
            if method == "PUT": return body
            return {}
        return calls, api
    def writes(self, calls): return [path.split("/abc")[1] for method, path, body in calls if method == "PUT"]
    def committed(self, calls): return any(":commit" in path for method, path, body in calls)
    def test_check_never_writes(self):
        calls, api = self.fake()
        p.run("release-check", "", api)
        self.assertEqual(self.writes(calls), [])
        self.assertFalse(self.committed(calls))
        self.assertEqual(calls[-1][0], "DELETE")
    def test_production_moves_the_alpha_build(self):
        calls, api = self.fake()
        self.assertIn("accepted", p.run("production", "1.0.0", api))
        self.assertEqual(self.writes(calls), ["/tracks/production"])
        release = next(body for method, path, body in calls if method == "PUT")["releases"][0]
        self.assertEqual((release["versionCodes"], release["status"], len(release["releaseNotes"])), (["168"], "completed", 10))
        self.assertTrue(self.committed(calls))
        self.assertFalse(any("uploadType" in path for method, path, body in calls))
    def test_production_refuses(self):
        live = {"status": "completed", "versionCodes": ["168"]}
        for version, kwargs in (("1.0.1", {}), ("1.0.0", {"alpha": {**ALPHA, "status": "draft"}}), ("1.0.0", {"production": [live]}),
                                ("1.0.0", {"production": [{"status": "inProgress", "versionCodes": ["150"]}]})):
            calls, api = self.fake(**kwargs)
            with self.assertRaises(RuntimeError): p.run("production", version, api)
            self.assertEqual(self.writes(calls), [])
            self.assertFalse(self.committed(calls))
            self.assertEqual(calls[-1][0], "DELETE")
        with self.assertRaises(ValueError): p.run("production", "", self.fake()[1])
    def test_notes_keep_the_live_build(self):
        live = {**ALPHA, "releaseNotes": [{"language": "en-US", "text": "old"}]}
        calls, api = self.fake(production=[live])
        p.run("release-notes", "1.0.0", api)
        self.assertEqual(self.writes(calls), ["/tracks/production"])
        release = next(body for method, path, body in calls if method == "PUT")["releases"][0]
        self.assertEqual({**release, "releaseNotes": 0}, {**live, "releaseNotes": 0})
        self.assertEqual(release["releaseNotes"], p.notes())
        self.assertTrue(self.committed(calls))
        for version, production in (("1.0.1", [live]), ("1.0.0", []), ("1.0.0", [{**live, "status": "inProgress"}]), ("1.0.0", [live, live])):
            calls, api = self.fake(production=production)
            with self.assertRaises(RuntimeError): p.run("release-notes", version, api)
            self.assertEqual(self.writes(calls), [])
            self.assertFalse(self.committed(calls))
    def test_texts_leave_tracks_alone(self):
        calls, api = self.fake()
        p.run("store-texts", "", api)
        self.assertEqual(len(self.writes(calls)), 10)
        self.assertTrue(all(x.startswith("/listings/") for x in self.writes(calls)))

if __name__ == "__main__":
    unittest.main()
