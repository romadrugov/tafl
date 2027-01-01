import importlib.util
import json
import subprocess
import tempfile
from pathlib import Path

spec = importlib.util.spec_from_file_location("installs", Path(__file__).with_name("read-play-installs.py"))
installs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(installs)
prefix = "stats/installs/installs_com.taflclub_202701_"
def get(url, token):
    assert token == "play" and url.startswith(installs.API + "pubsite_prod_1/o")
    if "alt=media" in url:
        return "Date,Daily User Installs\n2027-01-01,7\n".encode("utf-16")
    return json.dumps({"items": [{"name": prefix + d + ".csv", "updated": "x"} for d in ("overview", "device")]}).encode()
reports = installs.collect("gs://pubsite_prod_1/stats/installs/", "202701", "play", get)
assert list(reports) == ["overview"] and "2027-01-01,7" in reports["overview"]["csv"]
assert installs.collect("pubsite_prod_1", "202701", "play", lambda *a: b"{}") == {}
for bucket, month in (("other", "202701"), ("pubsite_prod_1", "2027-1")):
    try:
        installs.collect(bucket, month, "play", get)
    except SystemExit:
        pass
    else:
        raise AssertionError("bad input must be refused")
with tempfile.TemporaryDirectory() as d:
    subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-subj", "/CN=test", "-keyout", d + "/k", "-out", d + "/c"], check=True, capture_output=True)
    message = installs.encrypt(b"secret 7", Path(d, "c").read_text())
    assert "secret" not in message
    opened = subprocess.run(["openssl", "cms", "-decrypt", "-inform", "PEM", "-inkey", d + "/k"], input=message.encode(), capture_output=True, check=True)
    assert opened.stdout == b"secret 7"
print("Install report checks passed.")
