const {launch,link,watch,files}=require('./common.cjs'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const shots=[1,2,3,6,9,13,33,34,36,38]
const pct=(arr,f)=>[...arr].sort((a,b)=>a-b)[Math.ceil(arr.length*f)-1]
;(async()=>{
 const b=await launch()
 try{
  for(const t of ['hd','lite','ultra']){
   for(const old of (process.env.ORIGINAL?[false,true]:[false])){
    const p=await b.newPage({offline:true,viewport:{width:1920,height:1080}})
    const log={version:old?'R10':'R10.1',tier:t,browser:b.version(),errors:[],rows:[]};watch(p,log)
    const u=old?pathToFileURL(path.join(process.env.ORIGINAL,files[t].replace('R10.1','R10'))).href:link(t)
    const t0=Date.now();await p.goto(u);await p.waitForFunction(()=>document.body.dataset.ready==='1',null,{timeout:65000});log.load=Date.now()-t0
    for(const n of shots){
     const r=await p.evaluate(async n=>{
      const a=audit;a.setView(n-1);await new Promise(r=>setTimeout(r,350))
      if(window.__athenaNear?.loading)await new Promise(r=>setTimeout(r,650))
      const gl=a.R.getContext(),px=new Uint8Array(4)
      const spin=()=>{a.cam.position.sub(a.ctrl.target).applyAxisAngle(a.cam.up,.003).add(a.ctrl.target);a.cam.lookAt(a.ctrl.target);a.draw(false)}
      const fence=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
      for(let i=0;i<8;i++){await new Promise(requestAnimationFrame);spin()}
      fence();let start=performance.now(),end=start,frames=[],tris=[]
      for(let i=0;i<48;i++){
       await new Promise(requestAnimationFrame);let now=performance.now();if(i)frames.push(now-end)
       end=now;spin();tris.push(a.stats.tri)
      }
      fence();let elapsed=performance.now()-start
      frames.sort((a,b)=>a-b)
      return {n,name:a.views[n-1][0],size:[a.stats.width,a.stats.height],fps:+(48000/elapsed).toFixed(1),p50:+frames[23].toFixed(2),p95:+frames[44].toFixed(2),meanTri:Math.round(tris.reduce((a,b)=>a+b)/48),gl:gl.getError(),device:a.stats.device}
     },n)
     log.rows.push(r);if(r.gl)log.errors.push(r.gl)
    }
    const fps=log.rows.map(r=>r.fps);log.median=+((pct(fps,.5)+pct(fps,.6))/2).toFixed(1);log.min=Math.min(...fps)
    console.log(t,log.version,log.load,log.median,log.min,log.errors)
    fs.writeFileSync('review/bench-'+log.version+'-'+t+'.json',JSON.stringify(log,null,2));await p.close()
   }
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

