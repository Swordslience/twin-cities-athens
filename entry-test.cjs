const {launch,link,watch}=require('./common.cjs'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
 let b=await launch(),log={errors:[],routes:[]}
 try{
 let p=await b.newPage({offline:true,viewport:{width:1366,height:768}});watch(p,log)
 const url=pathToFileURL(path.resolve(process.env.PAGES||'out','00_雅典_R10.1_课堂入口.html')).href
 for(let [t,n] of [['atlas',10],['lite',13],['hd',33],['ultra',9]]){
  await p.goto(url);await p.selectOption('#view',String(n));assert.equal(await p.locator('#view option').count(),38)
  if(t==='atlas'){
   for(let [width,height] of [[390,844],[320,568],[1366,768]]){
    await p.setViewportSize({width,height});let ok=await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&[...document.querySelectorAll('nav a')].every(e=>e.getBoundingClientRect().width>=100))
    assert.ok(ok);await p.screenshot({path:'review/entry-'+width+'.jpg',quality:84})
   }
  }
  await p.click('#'+t);await p.waitForURL(link(t)+'#view='+n)
  if(t==='atlas'){
   await p.waitForFunction(()=>document.querySelector('img')?.naturalWidth>0)
   for(let i=0;i<38;i++){
    await p.selectOption('#choice',String(i));await p.evaluate(()=>document.querySelector('img').decode())
    assert.ok(await p.evaluate(()=>document.querySelector('img').naturalWidth>0))
   }
  }else{
   await p.waitForFunction(()=>document.body.dataset.ready==='1',null,{timeout:65000})
   assert.equal(await p.evaluate(()=>audit.stats.shot+1),n)
   if(t==='hd'){
    for(const d of ['base','helmet']){
     await p.goto(link(t)+'#view=33&detail='+d)
     await p.waitForFunction(id=>document.getElementById(id).textContent==='回到全身',d==='base'?'pedestal':'seat')
    }
    await p.click('#tools')
    const dl=p.waitForEvent('download');await p.click('#shot');const file=await dl
    let dim=await require('sharp')(await file.path()).metadata();log.export=[dim.width,dim.height];assert.equal(dim.width,1366)
   }
  }
  log.routes.push([t,n])
 }
 await p.close()
 p=await b.newPage({offline:true});watch(p,log)
 await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind==='webgl2'?null:g.call(this,kind,...args)}})
 await p.goto(link('lite')+'#view=13');await p.waitForSelector('#openAtlas')
 await p.click('#openAtlas');await p.waitForFunction(()=>document.querySelector('img')?.naturalWidth>0)
 log.noGL=await p.locator('#label').textContent();assert.ok(log.noGL.includes('取水'))
 await p.close()
 p=await b.newPage({offline:true});watch(p,log)
 await p.goto(link('hd'));await p.waitForFunction(()=>document.body.dataset.ready==='1')
 await p.evaluate(()=>{document.getElementById('athenaHi').textContent='AAAA';audit.setView(32)})
 await p.waitForFunction(()=>window.__athenaNear.failed)
 log.brokenNear=await p.evaluate(()=>{audit.setView(0);audit.setView(32);return audit.world.children.filter(m=>m.visible&&m.name.startsWith('Athena.')).map(m=>m.geometry.index.count/3)})
 assert.deepEqual(log.brokenNear,[46500]);assert.deepEqual(log.errors,[])
 }finally{fs.writeFileSync('review/entry.json',JSON.stringify(log,null,2));console.log(log);await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

