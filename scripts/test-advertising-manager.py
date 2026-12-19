import contextlib, io, json, os, unittest
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from urllib.parse import urlsplit, parse_qs
from unittest.mock import patch
# Test the exact Python embedded in the workflow, without network or secrets.
from pathlib import Path
import textwrap
import types
workflow = (Path(__file__).resolve().parents[1] / '.github/workflows/advertising-manager.yml').read_text()
embedded = workflow.split("          python3 - <<'PY'\n", 1)[1].rsplit('          PY\n', 1)[0]
a = types.ModuleType('advertising_manager')
exec(compile(textwrap.dedent(embedded), 'advertising_manager', 'exec'), a.__dict__)

class TestAdvertising(unittest.TestCase):
    def setUp(self):
        self.calls = []
        self.day = (datetime.now(ZoneInfo('America/Buenos_Aires')).date()-timedelta(days=1))
        self.other = 'ca-app-pub-other~123'
        self.env = {'CLIENT_ID':'SECRET_ID','CLIENT_SECRET':'SECRET_VALUE','REFRESH_TOKEN':'SECRET_REFRESH','DAYS':'7'}
    def api(self,label,url,token=None,data=None,content_type=None):
        self.calls.append((label,url,data))
        if label == 'OAuth':
            return {'access_token':'SECRET_ACCESS'}
        if label in ('AdSense','AdMob'):
            return {('accounts' if label=='AdSense' else 'account'):[{'name':a.ACCOUNT}]}
        if label == 'AdSense sites':
            return {'sites':[{'domain':'unrelated.example','state':'READY'},{'domain':a.SITE,'state':'GETTING_READY'}]}
        if label == 'AdSense unit':
            return {'name':a.SLOT,'displayName':'Banner','state':'ACTIVE'}
        if label == 'AdMob apps':
            return {'apps':[{'appId':self.other,'platform':'ANDROID'},
                            {'appId':a.APP,'platform':'ANDROID','linkedAppInfo':{'appStoreId':'com.taflclub'}}]}
        if label == 'AdMob units':
            return {'adUnits':[{'appId':self.other,'displayName':'UNRELATED_UNIT'},{'appId':a.APP,'displayName':'home_banner'}]}
        if label == 'AdSense ad code':
            return {'adCode':'<script>TEST_SNIPPET</script>'}
        if label == 'AdSense report':
            q = parse_qs(urlsplit(url).query)
            self.assertEqual(q['filters'],['DOMAIN_CODE==play.taflclub.com'])
            self.assertIn('IMPRESSIONS_RPM', q['metrics'])
            return {'headers':[{'name':k, **({'currencyCode':'USD'} if k=='ESTIMATED_EARNINGS' else {})} for k in ['DATE','AD_UNIT_ID','ESTIMATED_EARNINGS','IMPRESSIONS','CLICKS']], 'rows':[{'cells':[{'value':v} for v in [self.day.isoformat(),'PRIVATE_UNIT','0.812345','10','2']]}]}
        if label == 'AdMob report':
            spec = json.loads(data)['reportSpec']
            self.assertEqual(spec['dimensionFilters'],[{'dimension':'APP','matchesAny':{'values':[a.APP]}}])
            self.assertEqual(content_type,'application/json')
            return [{'header':{'localizationSettings':{'currencyCode':'USD'}}},{'row':{'dimensionValues':{'APP':{'value':a.APP},'AD_UNIT':{'value':'PRIVATE_UNIT'},'DATE':{'value':self.day.strftime('%Y%m%d')}},'metricValues':{'ESTIMATED_EARNINGS':{'microsValue':'812345'},'IMPRESSIONS':{'integerValue':'10'},'CLICKS':{'integerValue':'2'}}}},{'footer':{'matchingRowCount':'1'}}]
        if label == 'Private storage':
            self.assertEqual(url, a.INGEST)
            self.assertEqual(token, 'a'*64)
            self.payload = json.loads(data)
            return {'ok':True}
        self.fail('Unexpected API '+label)
    def execute(self, op):
        output=io.StringIO()
        with patch.dict(os.environ, self.env|{'OPERATION':op},clear=True),patch.object(a,'request',side_effect=self.api),contextlib.redirect_stdout(output):
            a.run()
        result=output.getvalue()
        for text in ['SECRET_', 'PRIVATE_METRIC','PRIVATE_UNIT','0.812345','a'*64, 'unrelated.example','UNRELATED_UNIT']:
            self.assertNotIn(text,result)
        return result
    def test_check(self):
        self.assertIn('AdMob account: OK',self.execute('check'))
    def test_sites(self):
        self.assertIn('"autoAdsEnabled": null',self.execute('sites'))
    def test_units(self):
        self.assertIn('home_banner',self.execute('ad-units'))
    def test_code(self):
        self.assertIn('TEST_SNIPPET',self.execute('ad-code'))
    def test_report(self):
        result=self.execute('report')
        self.assertIn('AdSense report: retrieved',result)
        self.assertIn('AdMob report: retrieved',result)
    def test_daily(self):
        result=self.execute('daily')
        self.assertIn('GETTING_READY',result)
        self.assertIn('AdMob report: retrieved',result)
    def test_storage(self):
        self.env['WRITE_TOKEN']='  '+ 'a'*64 +'\n'
        self.assertIn('Private storage: saved successfully',self.execute('report'))
        self.assertEqual(len(self.payload['rows']),2)
        self.assertEqual({r['platform'] for r in self.payload['rows']},{'adsense','admob'})
        self.assertTrue(all(r['earnings']=='0.812345' for r in self.payload['rows']))
        self.assertEqual(self.payload['status']['state'],'GETTING_READY')
    def test_malformed_secret(self):
        self.env['WRITE_TOKEN']='not-hex'
        with self.assertRaisesRegex(SystemExit, 'write secret must be'):
            self.execute('report')
        self.assertFalse(any(call[0]=='Private storage' for call in self.calls))
    def test_no_secret(self):
        self.assertIn('missing write secret',self.execute('report'))
        self.assertFalse(any(call[0]=='Private storage' for call in self.calls))
    def test_invalid_input(self):
        with self.assertRaises(SystemExit): self.execute('bad')
        self.assertFalse(self.calls)
    def test_app_mismatch(self):
        orig = self.api
        self.api = lambda label,*args,**kw: {'apps':[{'appId':a.APP,'platform':'ANDROID','linkedAppInfo':{'appStoreId':'bad'}}]} if label=='AdMob apps' else orig(label,*args,**kw)
        with self.assertRaisesRegex(SystemExit, 'package mismatch'): self.execute('report')
    def test_bad_report(self):
        orig = self.api
        self.api = lambda label,*args,**kw: [{'header':{}},{'row':{'dimensionValues':{'APP':{'value':self.other}}}},{'footer':{}}] if label=='AdMob report' else orig(label,*args,**kw)
        with self.assertRaisesRegex(SystemExit, 'Unexpected app'): self.execute('report')
if __name__ == '__main__': unittest.main()
