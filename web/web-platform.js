// Browser-only runtime, injected only into the generated web package.
(()=>{
 'use strict';
 const authParams=['code','error','error_code','error_description','sb_flow_id'];
 function redirect(){
  const url=new URL(location.href),local=['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  if(url.origin!=='https://play.taflclub.com'&&!local)throw Error('native');
  if(!['/','/index.html','/local','/online','/puzzles','/learn','/profile','/settings','/account','/friends','/invitations','/online-history','/join','/online-new'].includes(url.pathname))throw Error('native');
  return url.origin+'/';
 }
 function matchesCallback(url,expected){
  try{const target=new URL(expected),canonical=new URL(redirect());
   return target.href===canonical.href&&url.origin===target.origin&&url.pathname===target.pathname&&!url.username&&!url.password&&!url.hash;
  }catch{return false}
 }
 function hasCallback(url){return authParams.some(k=>url.searchParams.has(k))}
 function cleanCallback(url){
  if(url.origin!==location.origin||url.pathname!==location.pathname)return;
  const clean=new URL(location.href);for(const k of authParams)clean.searchParams.delete(k);
  history.replaceState(history.state,'',clean.pathname+clean.search+clean.hash);
 }
 Object.defineProperty(window,'TAFL_WEB',{value:Object.freeze({enabled:true,redirect,matchesCallback,hasCallback,cleanCallback}),writable:false});
 document.documentElement.dataset.platform='web';
})();
