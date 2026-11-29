import {readFileSync,writeFileSync,existsSync,mkdirSync,cpSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const run=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit',shell:process.platform==='win32'});
const edit=(p,f)=>writeFileSync(p,f(readFileSync(p,'utf8')));
mkdirSync('dist',{recursive:true});
cpSync('www','dist',{recursive:true});
edit('dist/index.html',html=>html.replace('href="icon.png"','href="icon.svg"').replaceAll('0.6.5','0.12.3').replace('</style>',`
/* Capacitor 8 SystemBars safe area fallback for older Android WebViews. */
:root{--tafl-top:var(--safe-area-inset-top,env(safe-area-inset-top,0px));--tafl-bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px));--tafl-left:var(--safe-area-inset-left,env(safe-area-inset-left,0px));--tafl-right:var(--safe-area-inset-right,env(safe-area-inset-right,0px))}
body{padding:var(--tafl-top) var(--tafl-right) var(--tafl-bottom) var(--tafl-left);background-color:var(--bg)}
main{min-height:calc(100dvh - var(--tafl-top) - var(--tafl-bottom))}
main.inGame{min-height:calc(100dvh - var(--tafl-top) - var(--tafl-bottom))}
.modal,#ruleModal{padding-top:calc(14px + var(--tafl-top));padding-bottom:calc(14px + var(--tafl-bottom))}
</style>`));
if(!existsSync('android'))run('npx',['cap','add','android']);
if(!readFileSync('android/app/build.gradle','utf8').includes('com.taflclub'))throw new Error('Generated Android project has stale package ID; remove generated android/ and regenerate.');
run('npx',['cap','sync','android']);
edit('android/app/build.gradle',s=>s.replace(/versionCode\s+\d+/,'versionCode 48').replace(/versionName\s+["'][^"']+["']/,'versionName "0.12.3"'));
// Test variant installs beside the production app and never overwrites existing saves.
edit('android/app/build.gradle',s=>s.includes('applicationIdSuffix')?s:s.replace(/buildTypes\s*\{/, 'buildTypes {\n        debug { applicationIdSuffix ".test" }'));
mkdirSync('android/app/src/debug',{recursive:true});
writeFileSync('android/app/src/debug/AndroidManifest.xml', '<manifest xmlns:android="http://schemas.android.com/apk/res/android" xmlns:tools="http://schemas.android.com/tools"><application android:label="TAFL Club Test" tools:replace="android:label"/></manifest>');
const res='android/app/src/main/res';
// Apply the display name even when reusing an existing generated project.
edit(res+'/values/strings.xml',s=>s.replace(/(<string name="(?:app_name|title_activity_main)">)[^<]*(<\/string>)/g,'$1TAFL Club$2'));
mkdirSync(res+'/drawable',{recursive:true});

 // The web mark is the sole source of the Android vector. No duplicate art.
const iconSvg=readFileSync('www/icon.svg','utf8');
if(!iconSvg.includes('viewBox="0 0 108 108"'))throw Error('Unexpected icon viewport');
const iconPaths=[...iconSvg.matchAll(/<path\s+([^>]*?)\s*\/>/g)].map(m=>{
 const attrs=Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]));
 if(!attrs.d||!attrs.fill)throw Error('Icon path missing required attributes');
 const names={d:'pathData',fill:'fillColor',stroke:'strokeColor','stroke-width':'strokeWidth','stroke-linecap':'strokeLineCap','stroke-linejoin':'strokeLineJoin'};
 return '<path '+Object.entries(attrs).map(([k,v])=>{
  if(!names[k])throw Error('Unsupported icon attribute: '+k);
  return 'android:'+names[k]+'="'+(v==='none'?'#00000000':v)+'"';
 }).join(' ')+'/>';
});
if(iconPaths.length<12)throw Error('Incomplete icon');
writeFileSync(res+'/drawable/tafl_icon.xml','<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">\n'+iconPaths.join('\n')+'\n</vector>\n');
edit('android/app/src/main/AndroidManifest.xml',s=>s.replace(/@mipmap\/ic_launcher_round/g,'@drawable/tafl_icon').replace(/@mipmap\/ic_launcher/g,'@drawable/tafl_icon'));
console.log('Capacitor Android project prepared');
