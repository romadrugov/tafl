import copy
import importlib.util
import json
from pathlib import Path
import unittest

path = Path(__file__).with_name("setup-play-remove-ads.py")
spec = importlib.util.spec_from_file_location("catalog", path)
p = importlib.util.module_from_spec(spec)
spec.loader.exec_module(p)
config = json.loads((p.ROOT / "config/play-remove-ads.json").read_text())

class CatalogTests(unittest.TestCase):
    def mock(self, existing=None, mismatch=False):
        state = {"product":existing}
        calls = []
        def api(method, path, body=None):
            calls.append((method,path))
            if path.endswith("/oneTimeProducts/remove_ads") and method == "GET":
                if state["product"] is None: raise p.ApiError(404,"not found")
                return copy.deepcopy(state["product"])
            if "convertRegionPrices" in path:
                price = body["price"]
                return {"regionVersion":{"version":"2026/01"},
                        "convertedRegionPrices":{r:{"price":price} for r in ["US","AR","PL","DE"]},
                        "convertedOtherRegionsPrice":{"usdPrice":price,"eurPrice":{**price,"currencyCode":"EUR"}}}
            if method == "PATCH" and path.split("?")[0].endswith("/onetimeproducts/remove_ads"):
                state["product"] = copy.deepcopy(body)
                option = state["product"]["purchaseOptions"][0]
                option["state"] = "DRAFT"
                if mismatch: option["regionalPricingAndAvailabilityConfigs"][0]["price"] = p.money(199)
                return copy.deepcopy(state["product"])
            if path == p.ACTIVATE:
                state["product"]["purchaseOptions"][0]["state"] = "ACTIVE"
                return {"oneTimeProducts":[state["product"]]}
            raise AssertionError((method,path))
        return calls, api
    def test_create_activate_and_skip(self):
        calls, api = self.mock()
        product = p.setup(config,api)
        prices = p.region_prices(p.option_of(product))
        self.assertEqual(prices["US"][0],("USD",4,990000000))
        self.assertEqual(prices["AR"][0],("USD",2,990000000))
        self.assertEqual(prices["PL"][0],("USD",3,990000000))
        self.assertEqual(prices["DE"][0],("USD",4,990000000))
        self.assertEqual(p.option_of(product)["state"],"ACTIVE")
        self.assertEqual(sum(method=="PATCH" for method,path in calls),1)
        p.setup(config,api)
        self.assertEqual(sum(method=="PATCH" for method,path in calls),1)
    def test_price_mismatch_stops_activation(self):
        calls, api = self.mock(mismatch=True)
        with self.assertRaises(RuntimeError): p.setup(config,api)
        self.assertNotIn(("POST",p.ACTIVATE),calls)
    def test_permission_error_is_not_missing(self):
        def api(*args): raise p.ApiError(403,"forbidden")
        with self.assertRaises(p.ApiError): p.setup(config,api)
    def test_rounding_never_goes_below_minimum(self):
        def api(method, path, body=None):
            cents = p.amount(body["price"]) // 10_000_000
            local = {"currencyCode":"ARS","units":str(cents // 100),"nanos":0}
            return {"regionVersion":{"version":"2026/01"},
                    "convertedRegionPrices":{"US":{"price":body["price"]},"AR":{"price":local}},
                    "convertedOtherRegionsPrice":{"usdPrice":body["price"],"eurPrice":body["price"]}}
        product, _ = p.plan(config, api)
        self.assertEqual(p.region_prices(p.option_of(product))["AR"][0], ("ARS",3,0))
    def test_minimum(self):
        c = copy.deepcopy(config)
        c["regionalUsdCents"]["AR"]=199
        with self.assertRaises(AssertionError): p.plan(c,lambda *a:None)

if __name__ == "__main__":
    unittest.main()
