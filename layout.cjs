const {launch,link,watch}=require('./common.cjs'),fs=require('fs')
const sizes=[[1920,1080],[1641,940],[1600,900],[1366,768],[1280,720],[1024,768],[844,390],[761,574],[740,360],[390,844],[360,720],[320,568],[960,540],[667,375],[568,320],[1024,500]]
function measure(ids){
 const nodes=ids.split(' ').map(id=>document.getElementById(id))
 let hits=[]
 const rects=nodes.map(el=>el.getBoundingClientRect())
 for(let i=0;i<nodes.length;i++){
  let el=nodes[i],a=rects[i]
  if(!a.width||!a.height)continue
  if(a.left<-1||a.top<-1||a.right>innerWidth+1||a.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+2)hits.push(el.id+' overflow')
  for(let j=0;j<i;j++){
   let b=rects[j];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)hits.push(el.id+'+'+nodes[j].id)
  }
 }
 return hits
}
;(async()=>{let b=await launch();try{
for(let t of process.argv.slice(2).length?process.argv.slice(2):['lite','hd','ultra']){
 let log={errors:[],tests:[],issues:[]},p=await b.newPage({offline:true});watch(p,log)
 await p.goto(link(t)+'#view=33');await p.waitForFunction(()=>document.body.dataset.ready==='1');await p.waitForTimeout(380)
 const test=async (state,ids='rail toolsBar panel infoCard mapKey')=>{
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const hits=await p.evaluate(measure,ids),[w,h]=Object.values(p.viewportSize())
  if(hits.length)log.issues.push({w,h,state,hits})
  log.tests.push([w,h,state,hits])
  if((hits.length||[390,844,1366].includes(w))&&t==='hd')await p.screenshot({path:'review/layout-'+w+state+'.jpg',quality:88})
 }
 for(let [width,height] of sizes){
  await p.setViewportSize({width,height})
  await p.evaluate(()=>{audit.setView(32);if(document.getElementById('infoCard').hidden)document.getElementById('infoBtn').click()});await test('info')
  await p.evaluate(()=>document.getElementById('tools').click());await test('panel')
  await p.evaluate(()=>{document.getElementById('close').click();audit.setView(9);document.getElementById('infoBtn').click()});await test('map')
  await p.evaluate(()=>{document.getElementById('returnMap').click()});await test('paper','rail toolsBar paper to3 late2')
  await p.evaluate(()=>{document.getElementById('to3').click();document.getElementById('catalogBtn').click()});await test('catalog','catalog')
  await p.keyboard.press('Escape')
 }
 await p.close();console.log(t,log.errors,log.issues,log.tests.length)
 fs.writeFileSync('review/layout-'+t+'.json',JSON.stringify(log,null,1))
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})

