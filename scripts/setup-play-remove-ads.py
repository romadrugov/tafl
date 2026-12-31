"""One-time, create-only setup of TAFL Club's Remove ads catalog entry."""
import json
import os
from pathlib import Path
import urllib.error
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
APP = "/androidpublisher/v3/applications/com.taflclub"
PRODUCT = APP + "/onetimeproducts/remove_ads"
# Google spells the path differently for reading; the PATCH spelling answers 404 to GET.
READ_PRODUCT = APP + "/oneTimeProducts/remove_ads"
ACTIVATE = APP + "/oneTimeProducts/remove_ads/purchaseOptions:batchUpdateStates"

class ApiError(RuntimeError):
    def __init__(self, status, message):
        self.status = status
        super().__init__(f"Google Play HTTP {status}: {message}")

def request(method, path, body=None):
    req = urllib.request.Request(
        "https://androidpublisher.googleapis.com" + path,
        data=json.dumps(body).encode() if body is not None else None,
        method=method,
        headers={"Authorization": "Bearer " + os.environ["PLAY_TOKEN"],
                 "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=90) as response:
            data = response.read()
            return json.loads(data) if data else {}
    except urllib.error.HTTPError as exc:
        try:
            msg = str(json.loads(exc.read()).get("error", {}).get("message", ""))[:500]
        except Exception:
            msg = ""
        raise ApiError(exc.code, msg) from None

def money(cents):
    return {"currencyCode":"USD", "units":str(cents // 100),
            "nanos":(cents % 100) * 10_000_000}

FLOOR_CENTS = 299

def amount(price):
    return int(price.get("units", 0)) * 1_000_000_000 + int(price.get("nanos", 0))

def plan(config, api):
    assert config["packageName"] == "com.taflclub"
    assert config["productId"] == "remove_ads"
    assert config["purchaseOptionId"] == "buy"
    default = config["defaultUsdCents"]
    tiers = config["regionalUsdCents"]
    assert default == 499 and all(FLOOR_CENTS <= c <= default for c in tiers.values())
    assert len({x["languageCode"] for x in config["listings"]}) == 10
    conversions = {}
    def convert(cents):
        if cents not in conversions:
            conversions[cents] = api("POST", APP + "/pricing:convertRegionPrices", {"price":money(cents)})
        return conversions[cents]
    # Google rounds local prices. A hundredfold price shows the rate without that rounding.
    reference = convert(FLOOR_CENTS * 100)["convertedRegionPrices"]
    for cents in {default, *tiers.values()}:
        convert(cents)
    def regional(region):
        for cents in range(tiers.get(region, default), default + 1, 10):
            price = convert(cents)["convertedRegionPrices"][region]["price"]
            floor = reference[region]["price"]
            if price.get("currencyCode") != floor.get("currencyCode"):
                raise RuntimeError("Currency differs for " + region)
            if amount(price) * 100 >= amount(floor):
                return price
        raise RuntimeError("No price at or above the minimum for " + region)
    base = conversions[default]
    version = base["regionVersion"]["version"]
    regions = []
    for region, item in sorted(base["convertedRegionPrices"].items()):
        price = regional(region)
        # Keep the stated US sticker price, rather than a converted rounding.
        if region == "US":
            price = money(default)
        if not price.get("currencyCode"):
            raise RuntimeError("Missing currency for " + region)
        regions.append({"regionCode":region,"price":price,"availability":"AVAILABLE"})
    if any(x["regionVersion"]["version"] != version for x in conversions.values()):
        raise RuntimeError("Google pricing region versions differ")
    if not regions or "US" not in {r["regionCode"] for r in regions}:
        raise RuntimeError("Google returned incomplete regional pricing")
    missing = set(tiers) - {r["regionCode"] for r in regions}
    if missing:
        print("Unavailable for independent regional pricing:", ", ".join(sorted(missing)))
    other = base["convertedOtherRegionsPrice"]
    option = {"purchaseOptionId":"buy",
              "buyOption":{"legacyCompatible":True,"multiQuantityEnabled":False},
              "regionalPricingAndAvailabilityConfigs":regions,
              "newRegionsConfig":{"usdPrice":other["usdPrice"],"eurPrice":other["eurPrice"],
                                  "availability":"AVAILABLE"}}
    product = {"packageName":"com.taflclub","productId":"remove_ads",
               "listings":config["listings"],"purchaseOptions":[option]}
    return product, version

def get_product(api):
    try:
        return api("GET", READ_PRODUCT)
    except ApiError as exc:
        if exc.status != 404:
            raise
        return None

def option_of(product):
    options = product.get("purchaseOptions", [])
    if product.get("productId") != "remove_ads" or len(options) != 1:
        raise RuntimeError("Existing product differs from intended catalog entry; no changes made")
    option = options[0]
    if option.get("purchaseOptionId") != "buy" or "buyOption" not in option:
        raise RuntimeError("Unexpected purchase option; no changes made")
    if option["buyOption"].get("multiQuantityEnabled"):
        raise RuntimeError("Unexpected multi-quantity purchase option")
    return option

def price_key(price):
    return (price["currencyCode"], int(price.get("units", 0)), int(price.get("nanos", 0)))

def region_prices(option):
    return {r["regionCode"]:(price_key(r["price"]), r.get("availability"))
            for r in option["regionalPricingAndAvailabilityConfigs"]}

def check_plan(product, intended):
    actual, expected = option_of(product), option_of(intended)
    if region_prices(actual) != region_prices(expected):
        raise RuntimeError("Saved prices differ from current plan; no activation attempted")
    actual_listings = {r["languageCode"]:(r["title"],r["description"]) for r in product["listings"]}
    expected_listings = {r["languageCode"]:(r["title"],r["description"]) for r in intended["listings"]}
    if actual_listings != expected_listings:
        raise RuntimeError("Saved listings differ from plan; no activation attempted")
    for key in ("usdPrice", "eurPrice"):
        if price_key(actual["newRegionsConfig"][key]) != price_key(expected["newRegionsConfig"][key]):
            raise RuntimeError("Other-region prices differ; no activation attempted")

def setup(config, api=request):
    existing = get_product(api)
    if existing and option_of(existing).get("state") == "ACTIVE":
        print("remove_ads already active; leaving existing prices unchanged")
        return existing
    intended, version = plan(config, api)
    if existing is None:
        query = urllib.parse.urlencode({"updateMask":"listings,purchaseOptions",
                                        "allowMissing":"true","regionsVersion.version":version})
        existing = api("PATCH", PRODUCT + "?" + query, intended)
    check_plan(existing, intended)
    state = option_of(existing).get("state")
    if state != "DRAFT":
        raise RuntimeError("Unexpected state; refusing automatic activation: " + str(state))
    api("POST", ACTIVATE, {"requests":[{"activatePurchaseOptionRequest":{
        "packageName":"com.taflclub","productId":"remove_ads","purchaseOptionId":"buy"}}]})
    confirmed = get_product(api)
    if not confirmed or option_of(confirmed).get("state") != "ACTIVE":
        raise RuntimeError("Google Play has not confirmed ACTIVE state")
    check_plan(confirmed, intended)
    return confirmed

def main():
    config = json.loads((ROOT / "config/play-remove-ads.json").read_text())
    product = setup(config)
    option = option_of(product)
    lines = ["### Remove ads catalog", "", "Google Play state: **" + option["state"] + "**",
             "", "| Region | Price |", "|---|---:|"]
    for r in sorted(option["regionalPricingAndAvailabilityConfigs"], key=lambda r:r["regionCode"]):
        currency, units, nanos = price_key(r["price"])
        amount = str(units) + (("." + f"{nanos:09d}".rstrip("0")) if nanos else "")
        lines.append(f"| {r['regionCode']} | {currency} {amount} |")
    summary = "\n".join(lines) + "\n"
    print(summary)
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as out:
        out.write(summary)

if __name__ == "__main__":
    main()
