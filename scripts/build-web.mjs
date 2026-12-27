import {mkdir,readFile,writeFile,readdir,copyFile,rm} from 'node:fs/promises';
import {resolve,join,extname} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const source=resolve('www'),out=resolve('dist/web');
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
const allowed=new Set(['.html','.js','.css','.svg','.png','.webp','.ico','.woff2','.txt']);
const files=(await readdir(source,{withFileTypes:true})).filter(x=>x.isFile()&&allowed.has(extname(x.name))).map(x=>x.name).sort();
assert(files.includes('index.html')&&files.includes('account.js')&&files.includes('online.js')&&files.includes('expanded-reserve.js'));
// Android-only layers: web.css carries the browser versions.
const nativeOnly=['daily-puzzles.css','mobile-update.css'];
for(const f of nativeOnly)assert(files.includes(f),'Android-only file is missing: '+f);
for(const f of files)if(!nativeOnly.includes(f))await copyFile(join(source,f),join(out,f));
for(const f of ['web-platform.js','web-ads.js','web-desktop.js','web-banner.js','web.css','daily-lab.html'])await copyFile(join('web',f),join(out,f));
let html=await readFile(join(out,'index.html'),'utf8');
for(const f of nativeOnly){
 const tag=f.endsWith('.css')?`<link rel="stylesheet" href="${f}">`:`<script src="${f}"></script>`;
 assert.equal(html.split(tag).length,2,'Android-only tag changed: '+f);html=html.replace(tag,'');
}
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
html[data-web-boot=desktop]{background:#efece4}
html[data-web-boot=desktop][data-theme=dark]{background:#1e1f1c}
html[data-web-boot=desktop] body{opacity:0!important;pointer-events:none!important}
</style>`;
html=html.replace('<meta name="tafl-version"',boot+'<meta name="tafl-version"');
// calm.css is the final paint layer, so the browser styles go before it.
const calmTag='<link rel="stylesheet" href="calm.css">';
assert.equal(html.split(calmTag).length,2,'Calm layer tag changed');
html=html.replace(calmTag,'<link rel="stylesheet" href="web.css">'+calmTag);
html=html.replace('</head>','<meta name="referrer" content="no-referrer"><script src="web-platform.js"></script><script src="web-ads.js"></script></head>');
// Web-only mock slot, after the catalog; hidden until web-banner.js enables preview.
const bannerAnchor='<div class="carousel" id="variants" aria-label="Game variants" tabindex="0"></div>';
assert(html.includes(bannerAnchor),'Web banner: catalog markup changed');
html=html.replace(bannerAnchor,bannerAnchor+'<aside id="webAdPreview" hidden aria-live="off">Test advertisement — no real ads</aside>');
const adMock=id=>'<aside id="'+id+'" class="webAdMock" hidden aria-live="off">Test advertisement — no real ads</aside>';
const placements=[
 ['<div id="onlineContent"></div></section>','<div id="onlineContent"></div>'+adMock('webAdOnline')+'</section>'],
 ['</body>',adMock('webAdMatch')+'<script src="web-banner.js"></script><script src="web-desktop.js"></script></body>']
];
for(const [anchor,markup] of placements){assert.equal(html.split(anchor).length,2,'Web ad placement anchor changed');html=html.replace(anchor,markup)}

// Static metadata is available before JavaScript and independent of saved locale.
const description='Play Hnefatafl (Viking chess) online at Tafl Club. Challenge friends or AI, solve daily puzzles, and learn Brandubh, Tablut and Copenhagen rules.';
html=html.replace(/<title>[^<]*<\/title>/,'<title>Play Hnefatafl Online – Viking Chess | Tafl Club</title>');
html=html.replace('</head>',`<meta name="description" content="${description}"><link rel="canonical" href="https://play.taflclub.com/"><meta property="og:type" content="website"><meta property="og:site_name" content="Tafl Club"><meta property="og:title" content="Play Hnefatafl Online – Viking Chess"><meta property="og:description" content="${description}"><meta property="og:url" content="https://play.taflclub.com/"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="Play Hnefatafl Online – Viking Chess"><meta name="twitter:description" content="${description}"><script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"Tafl Club","url":"https://play.taflclub.com/","description":"${description}","applicationCategory":"GameApplication","operatingSystem":"Web browser","browserRequirements":"Requires JavaScript"}</script></head>`);
html=html.replace('</body>','<noscript><section><h2>Play Hnefatafl online</h2><p>Explore Viking chess variants including Brandubh, Tablut and Copenhagen. Play against AI or friends, learn the rules and solve daily puzzles. Enable JavaScript to play.</p><p><a href="https://taflclub.com/">About Tafl Club</a></p></section></noscript></body>');

await writeFile(join(out,'index.html'),html);
// Normalize the public web brand in every shipped text asset, including localized strings.
for(const file of await readdir(out)){if(!/\.(html|js|css|svg)$/.test(file))continue;const p=join(out,file),s=await readFile(p,'utf8'),normalized=s.replace(/\bTAFL( |%20|&nbsp;)(?:Club|CLUB)\b/g,'Tafl$1Club').replace(/\bTafl( |%20|&nbsp;)CLUB\b/g,'Tafl$1Club');if(normalized!==s)await writeFile(p,normalized)}
// Section links rely on the Cloudflare Pages app fallback (no 404.html). An explicit
// rewrite to /index.html would answer with a redirect to / and lose the section.
const routes=['local','online','puzzles','learn','profile','settings','account','friends','invitations','online-history','join','online-new'];
await writeFile(join(out,'_redirects'),routes.map(p=>'/'+p+'/ /'+p+' 301').join('\n')+'\n');
await writeFile(join(out,'CNAME'),'play.taflclub.com\n');
await writeFile(join(out,'.nojekyll'),'');
// Index the public game entry, not account screens or experimental tools.
const origin='https://play.taflclub.com';
await writeFile(join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
await writeFile(join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+origin+'/</loc></url></urlset>\n');
const nonPublic=['profile','settings','account','friends','invitations','online-history','join','online-new','daily-lab.html'];
await writeFile(join(out,'_headers'),nonPublic.flatMap(p=>['/'+p+'\n  X-Robots-Tag: noindex, nofollow','/'+p+'/\n  X-Robots-Tag: noindex, nofollow']).join('\n')+'\n');
const pkg=JSON.parse(await readFile('package.json','utf8'));
const hashes={};
for(const f of (await readdir(out)).sort())hashes[f]=createHash('sha256').update(await readFile(join(out,f))).digest('hex');
await writeFile(join(out,'build.json'),JSON.stringify({version:pkg.version,platform:'web',origin:'https://play.taflclub.com',files:hashes},null,2)+'\n');
console.log('Web package built at '+out+' with '+Object.keys(hashes).length+' assets');
