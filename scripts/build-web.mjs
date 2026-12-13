import {mkdir,readFile,writeFile,readdir,copyFile,rm} from 'node:fs/promises';
import {resolve,join,extname} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const source=resolve('www'),out=resolve('dist/web');
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
const allowed=new Set(['.html','.js','.css','.svg','.png','.webp','.ico','.woff2']);
const files=(await readdir(source,{withFileTypes:true})).filter(x=>x.isFile()&&allowed.has(extname(x.name))).map(x=>x.name).sort();
assert(files.includes('index.html')&&files.includes('account.js')&&files.includes('online.js')&&files.includes('expanded-reserve.js'));
for(const f of files)await copyFile(join(source,f),join(out,f));
for(const f of ['web-platform.js','web-ads.js','web-desktop.js','web.css'])await copyFile(join('web',f),join(out,f));
let html=await readFile(join(out,'index.html'),'utf8');
assert(html.includes('</head>')&&html.includes('<meta name="tafl-version"'));
// Set the browser layout and saved appearance before any body content can paint.
// Release the desktop gate after the first complete synchronous shell render.
const boot=`<script>
(()=>{const root=document.documentElement;
 let theme='system',collapsed=false;try{theme=localStorage.getItem('tafl.theme')||'system';collapsed=localStorage.getItem('tafl.web.rail.v3')==='1'}catch{}
 root.dataset.theme=theme==='dark'||(theme!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';
 if(matchMedia('(min-width: 1000px) and (hover: hover) and (pointer: fine)').matches){
  root.dataset.webBoot='desktop';root.dataset.webDesktop='true';root.dataset.webCollapsed=String(collapsed);
  // If the shell script failed, restore the shared interface rather than leave an invisible page.
  document.addEventListener('DOMContentLoaded',()=>{if(root.dataset.webBoot==='desktop'){
   root.dataset.webDesktop='false';const rail=document.getElementById('desktopRail');if(rail)rail.hidden=true;delete root.dataset.webBoot
  }},{once:true});
 }
})();
</script><style>
html[data-web-boot=desktop]{background:#f6eddd}
html[data-web-boot=desktop][data-theme=dark]{background:#1f1d19}
html[data-web-boot=desktop] body{opacity:0!important;pointer-events:none!important}
</style>`;
html=html.replace('<meta name="tafl-version"',boot+'<meta name="tafl-version"');
html=html.replace('</head>','<meta name="referrer" content="no-referrer"><link rel="stylesheet" href="web.css"><script src="web-platform.js"></script><script src="web-ads.js"></script></head>');
html=html.replace('</body>','<script src="web-desktop.js"></script></body>');
await writeFile(join(out,'index.html'),html);
// Normalize the public web brand in every shipped text asset, including localized strings.
for(const file of await readdir(out)){if(!/\.(html|js|css|svg)$/.test(file))continue;const p=join(out,file),s=await readFile(p,'utf8'),normalized=s.replace(/\bTAFL( |%20|&nbsp;)(?:Club|CLUB)\b/g,'Tafl$1Club').replace(/\bTafl( |%20|&nbsp;)CLUB\b/g,'Tafl$1Club');if(normalized!==s)await writeFile(p,normalized)}
// Exact SPA routes; asset names and unknown paths are not redirected.
const routes=['local','online','puzzles','learn','profile','settings','account','friends','invitations','online-history','join','online-new'];
await writeFile(join(out,'_redirects'),routes.flatMap(p=>['/'+p+' /index.html 200','/'+p+'/ /'+p+' 301']).join('\n')+'\n');
await writeFile(join(out,'CNAME'),'play.taflclub.com\n');
await writeFile(join(out,'.nojekyll'),'');
await writeFile(join(out,'robots.txt'),'User-agent: *\nDisallow: /\n');
const pkg=JSON.parse(await readFile('package.json','utf8'));
const hashes={};
for(const f of (await readdir(out)).sort())hashes[f]=createHash('sha256').update(await readFile(join(out,f))).digest('hex');
await writeFile(join(out,'build.json'),JSON.stringify({version:pkg.version,platform:'web',origin:'https://play.taflclub.com',files:hashes},null,2)+'\n');
console.log('Web package built at '+out+' with '+Object.keys(hashes).length+' assets');
