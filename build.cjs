const fs=require('fs'),path=require('path'),es=require('esbuild');
const T=__dirname,A=path.join(T,'assets'),S=path.join(T,'src'),O=path.join(T,'out');
const lic=fs.readFileSync(path.join(T,'Three.js-LICENSE.txt'),'utf8');
const rd=f=>fs.readFileSync(path.join(A,f));
const b64=b=>b.toString('base64');
const names={ultra:'双城纪_雅典篇_R10.1',hd:'双城纪_雅典篇_R10.1_贴图高清版',lite:'双城纪_雅典篇_R10.1_轻量版'};
const titles={ultra:'双城纪 · 雅典 R10.1｜卫城与下城',hd:'双城纪 · 雅典 R10.1｜贴图高清版 · 卫城与下城',lite:'双城纪 · 雅典 R10.1｜轻量版 · 卫城与下城'};
const tags={ultra:'',hd:'贴图高清版',lite:'轻量版'};
const groveNames={ultra:['T02-olive-0','T02-olive-2','italian-cypress-mature-2'],hd:['T02-olive-1','T02-olive-2','italian-cypress-mature-2'],lite:[]};
const groveNotice='tevy · CC0 1.0 · https://tevy.dev/models/italian-cypress-mature\n'+fs.readFileSync(path.join(T,'Meshoptimizer-LICENSE.md'),'utf8')+'\ntevy · CC0 1.0 · https://tevy.dev/models/olive-tree\nTreeGen · https://github.com/SamG-Coder/ProcThreeTree\n'+fs.readFileSync(path.join(A,'grove','LICENSE'),'utf8')+'\n树形改造（根颈对齐、团簇平滑法线、alpha bleed 去黑边、暖橄榄调色与 WebP 重编码）为本次工程修改；原始 CC0 模型版权归作者所有。';
const groveTags=tier=>groveNames[tier].map(n=>'<script type="application/octet-stream" data-grove="'+n+'">'+b64(rd('grove/'+n+'.glb'))+'</script>').join('')+(groveNames[tier].length?'<!--\n'+groveNotice+'\n-->':'');
fs.mkdirSync(O,{recursive:true});
// 全城换树精修（2026-12-30）只重发最高画质与贴图高清两档，默认重建这两档；轻量版沿用 R10.1 原版（out/ 里保留），可用 node build.cjs lite 手动重建
const TIERS=process.argv.slice(2).filter(t=>names[t]);
for(const tier of (TIERS.length?TIERS:['ultra','hd'])){
  const js='/*! '+lic+' */\n'+es.buildSync({absWorkingDir:S,entryPoints:['view.js'],bundle:true,minify:true,write:false,legalComments:'inline',format:'iife',define:{__TIER__:JSON.stringify(tier)}}).outputFiles[0].text;
  let h=fs.readFileSync(path.join(S,'index.html'),'utf8');
  const swap=(a,b)=>{if(h.split(a).length!==2)throw Error('template anchor missing: '+a.slice(0,60));h=h.replace(a,()=>b)};
  swap('<title>双城纪 · 雅典 R09｜卫城与下城</title>',`<title>${titles[tier]}</title>`);
  if(tier!=='ultra')swap('<small>ATHENS　/　c. 400 BCE　·　R10.1</small>',`<small>ATHENS　/　c. 400 BCE　·　R10.1　·　${tags[tier]}</small>`);
  if(tier!=='ultra')swap('<label>画质<select id="quality"><option value="2" selected>最高</option><option value="1">高清</option><option value="0">兼容</option></select></label>','');
  if(tier==='hd')swap('<script id="eLux"','<script id="athenaHi" type="application/octet-stream">@@ATHENAHI@@</script><script id="eLux"');
  const png=f=>rd((tier==='lite'?'lite/':tier==='hd'&&f==='surface.png'?'hd/':'')+f);
  const surface=png('surface.png'),expected={ultra:3072,hd:2048,lite:1024}[tier];
  if(surface.readUInt32BE(16)!==expected||surface.readUInt32BE(20)!==expected)throw Error(tier+' surface size');
  const sub={
    '@@AM@@':b64(tier==='lite'?rd('lite/athenaRM.jpg'):rd('athenaRM.jpg')),
    '@@AN@@':b64(tier==='lite'?rd('lite/athenaNormal.jpg'):rd('athenaNormal.jpg')),
    '@@AC@@':b64(tier==='lite'?rd('lite/athenaColor.jpg'):rd('athenaColor.jpg')),
    '@@ATHENA@@':b64(rd(tier==='ultra'?'athena.gz':tier==='lite'?'athena_compact.gz':'athena_far.gz')),
    '@@PLOTS@@':b64(png('plots.png')),
    '@@GRIT@@':b64(png('grit.png')),
    '@@PATTERNS@@':b64(png('patterns.png')),
    '@@SURFACE@@':b64(surface),
    '@@LEAF@@':b64(rd('sprig.png')),
    '@@ER@@':b64(rd('er.gz')),
    '@@PR@@':b64(rd('pr.gz')),
    '@@AO@@':b64(rd('sculpt.gz')),
    '@@GI@@':b64(rd('light.gz')),
    '@@STONE@@':b64(tier==='lite'?rd('lite/pentelic.jpg'):rd('pentelic.jpg')),
    '@@DATA@@':b64(rd('polis.gz')),
    '@@JS@@':js.replace(/<\/script/ig,'<\\/script'),
  };
  if(tier==='hd')sub['@@ATHENAHI@@']=b64(rd('athena_near.gz'));
  for(const [k,v] of Object.entries(sub)){if(h.split(k).length<2){console.log('  (skip unused placeholder)',k);continue}h=h.split(k).join(v)}
  if(groveNames[tier].length){const jsEsc=js.replace(/<\/script/ig,'<\\/script'),anchor='<script>'+jsEsc;if(h.split(anchor).length!==2)throw Error('grove anchor missing');h=h.replace(anchor,()=>groveTags(tier)+anchor)}
  if(/@@[A-Z]+@@/.test(h))throw Error('unfilled placeholder: '+h.match(/@@[A-Z]+@@/)[0]);
  const f=path.join(O,names[tier]+'.html');fs.writeFileSync(f,h);
  console.log(tier,f,(fs.statSync(f).size/1048576).toFixed(2)+' MB');
}
