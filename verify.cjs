const {launch,link,watch,files}=require('./common.cjs'),fs=require('fs'),sharp=require('sharp')
function sample(){
 const {R,world,stats}=audit, gl=R.getContext(),px=new Uint8Array(4)
 const cv=document.createElement('canvas');cv.width=80;cv.height=45
 const ctx=cv.getContext('2d');ctx.drawImage(R.domElement,0,0,80,45)
 const a=ctx.getImageData(0,0,80,45).data
 let sum=0,sq=0;for(let i=0;i<a.length;i+=4){const x=(a[i]+a[i+1]+a[i+2])/3;sum+=x;sq+=x*x}
 const dev=Math.sqrt(Math.max(0,sq/3600-(sum/3600)**2))
 const stat=world.children.filter(x=>x.visible&&x.count>0&&x.name.startsWith('Athena.')).map(x=>x.geometry.index.count/3)
 return {id:stats.shot+1,scene:document.getElementById('place').textContent,mean:+(sum/3600).toFixed(1),sigma:+dev.toFixed(1),athena:stat,draw:stats.tri,gl:gl.getError(),res:[stats.renderWidth,stats.renderHeight],mem:{...R.info.memory}}
}
async function verify(b,t){
 const p=await b.newPage({offline:true,viewport:{width:1920,height:1080}}),log={browser:b.version(),tier:t,errors:[],views:[],details:[],repeats:[],checks:{}}
 watch(p,log);p.setDefaultTimeout(12000)
 const check=(name,ok,data=ok)=>{log.checks[name]=data;if(!ok)log.errors.push(name+': '+JSON.stringify(data))}
 const read=async(name)=>{
  const r=await p.evaluate(sample)
  if(r.gl||r.sigma<5||r.draw<100||r.athena.length!==1)log.errors.push([name,r])
  return r
 }
 const go=async n=>p.evaluate(n=>audit.setView(n-1),n),click=async id=>p.locator('#'+id).click(),snap=async n=>p.screenshot({path:'review/'+t+'-'+n+'.jpg',quality:90}),wait=ms=>p.waitForTimeout(ms)
 try{
  const begin=Date.now();await p.goto(link(t));await p.waitForFunction(()=>document.body.dataset.ready==='1',null,{timeout:60000});log.readyMs=Date.now()-begin
  log.stats=await p.evaluate(()=>({...audit.stats,surface:document.getElementById('usage').naturalWidth,normal:document.getElementById('athenaNormal').naturalWidth}))
  check('map size',log.stats.surface==={ultra:3072,hd:2048,lite:1024}[t],log.stats.surface)
  check('startup',await p.evaluate(t=>t==='hd'?!window.__athenaNear.loaded&&!!document.getElementById('athenaHi'):!window.__athenaNear,t))
  await snap('home');await click('catalogBtn');await snap('catalog')
  const nav=await p.evaluate(()=>[document.querySelectorAll('.catSec').length,Array.from(document.querySelectorAll('.catGrid button small'),e=>+e.textContent).sort((a,b)=>a-b),document.querySelectorAll('.catGrid button.on').length])
  check('catalog',nav[0]===5&&nav[1].length===38&&nav[1].every((n,j)=>n===j+1)&&nav[2]===1,nav)
  await p.keyboard.press('ArrowRight');check('modal',await p.evaluate(()=>audit.stats.shot===0&&document.getElementById('catalog').open));await p.keyboard.press('Escape')
  if(t==='hd'){
   const r=await p.evaluate(()=>{audit.setView(32);const s=window.__athenaNear.loading;audit.setView(1);return s})
   await p.waitForFunction(()=>window.__athenaNear.loaded)
   const a=await read('quick switch');check('deferred load',r&&a.id===2&&a.athena[0]===46500,a)
  }
  await click('catalogBtn');await p.locator('.catGrid button').filter({hasText:'武装雅典娜'}).click()
  check('jump',await p.evaluate(()=>audit.stats.shot===32&&!document.getElementById('catalog').open))
  for(let j=1;j<=38;j++){
   await go(j);const r=await read('view '+j);log.views.push(r)
   if(j!==r.id)log.errors.push('wrong id '+j)
   if(t==='hd')await p.screenshot({path:'review/view'+j+'.jpg',quality:85})
   if(j===33)check('athena',r.athena[0]===(t==='lite'?46500:429998),r.athena)
   if([9,12,13,20,28,33].includes(j)){
    for(let id of j===33?['seat','pedestal']:['seat']){
     const name=j+'-'+id
     const txt=await p.locator('#'+id).innerText();await click(id)
     const a=await read(name);log.details.push([name,a]);await snap(name)
     check(name,(await p.locator('#'+id).innerText())!==txt)
     await click(id);check(name+' back',(await p.locator('#'+id).innerText())===txt)
    }
   }
  }
  await click('nextView');check('wrap next',await p.evaluate(()=>audit.stats.shot===0));await p.keyboard.press('ArrowLeft');check('wrap prev',await p.evaluate(()=>audit.stats.shot===37))
  await p.keyboard.press('0');await click('timeline');check('period',await p.evaluate(()=>audit.stats.shot===9&&!audit.keep.later))
  await click('returnMap');await click('late2');await click('plus');await click('fit');await click('to3')
  check('paper',await p.evaluate(()=>audit.keep.later&&document.getElementById('book').hidden))
  await click('returnMap');await p.locator('#paper [data-go="4"]').first().click()
  check('paper to market',await p.evaluate(()=>audit.stats.shot===4&&document.getElementById('book').hidden))
  await click('tools')
  for(let el of await p.locator('[data-layer]').all()){
   const id=await el.getAttribute('data-layer');await el.click();check('hide '+id,await p.evaluate(x=>audit.keep[x]===false,id));await el.click()
  }
  for(let i of [1,2,0]){await p.locator('#light button').nth(i).click();await read('light'+i)}
  if(t==='ultra'){
   for(let i of ['1','0','2','0','1','2']){
    await p.selectOption('#quality',i);const r=await read('quality '+i)
    check('switch '+i,r.res[0]===({0:1503,1:1920,2:2880})[i],r)
   }
  }else check('locked',await p.locator('#quality').count()===0)
  await p.focus('#haze');await p.keyboard.press('Escape');check('esc',!await p.isVisible('#panel'))
  await click('clean');await p.keyboard.press('Escape');check('clean',await p.isVisible('#rail'))
  if(await p.isVisible('#full')){await click('full');await wait(200);check('fullscreen',await p.evaluate(()=>!!document.fullscreenElement));await click('full');await wait(180)}
  await go(13);await click('seat')
  const ticks=async()=>p.evaluate(()=>[audit.stats.frames,audit.world.children.find(x=>x.material.uniforms.clockSec).material.uniforms.clockSec.value,audit.stats.renderWidth])
  await wait(200);await click('flowSwitch');let a=await ticks();await wait(350);let c=await ticks();check('pause',a[0]===c[0]&&a[1]===c[1],[a,c])
  await click('flowSwitch');await wait(400);let d=await ticks();check('resume',d[0]>c[0]&&d[1]>c[1],[c,d])
  await click('spin');await wait(450);let e=await ticks();check('orbit water',e[1]>d[1],[d,e])
  await p.mouse.click(615,309);await wait(440);a=await ticks();await wait(360);c=await ticks();check('manual after orbit',c[0]>a[0]&&c[2]===log.stats.renderWidth,[a,c])
  const capture=await p.evaluate(async()=>{
   const canv=document.createElement('canvas');canv.width=240;canv.height=135;let g=canv.getContext('2d')
   const frame=()=>{g.drawImage(audit.R.domElement,0,0,240,135);return g.getImageData(0,0,240,135).data}
   const a=frame();await new Promise(r=>setTimeout(r,380));let b=frame(),changed=0;for(let i=0;i<b.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>6)changed++
   return changed
  });check('animated pixels',capture>15,capture)
  await go(33);await click('infoBtn');await snap('info');await click('infoBtn')
  const lod=await p.evaluate(t=>{
   const a=audit,center=t==='hd'?window.__athenaNear.anchor:a.ctrl.target.clone()
   const out=[];for(const d of [90,67.2,60,45.01,45,44.99,24,8,24,44.99,45,45.01,60,67.2,90]){
    a.cam.position.copy(center);a.cam.position.x-=d;a.cam.lookAt(center);a.draw(false)
    const m=a.world.children.filter(m=>m.name.startsWith('Athena.')&&m.visible&&m.count)
    out.push([d,...m.map(x=>x.geometry.index.count/3)])
   }return out
  },t)
  check('distance',lod.every(x=>x.length===2&&(t!=='lite'||x[1]===46500))&&(t!=='hd'||lod.every(([d,f])=>f===(d>=45?46500:429998))),lod)
  for(let i=0;i<3;i++)for(let n of [2,10,9,13,33,37]){await go(n);log.repeats.push(await read('repeat '+n))}
  check('resource counts',log.repeats.slice(12).every((r,i)=>r.mem.geometries===log.repeats[i+6].mem.geometries&&r.mem.textures===log.repeats[i+6].mem.textures))
  await go(33);await click('pedestal')
  await p.evaluate(()=>{window.__glTest=audit.R.getContext().getExtension('WEBGL_lose_context');window.__glTest.loseContext()})
  await p.waitForSelector('#openAtlas');await wait(200)
  await p.evaluate(()=>window.__glTest.restoreContext());await p.waitForSelector('#start',{state:'hidden'});await wait(450)
  let r=await read('recovered');check('restore',r.id===33&&r.sigma>5,r)
  await p.evaluate(()=>audit.R.getContext().getExtension('WEBGL_lose_context').loseContext());await p.waitForSelector('#openAtlas')
  await click('openAtlas');await p.waitForSelector('#choice');await p.waitForFunction(()=>document.querySelector('img').naturalWidth>0)
  check('atlas',await p.evaluate(()=>document.getElementById('label').textContent.includes('雅典娜')&&document.getElementById('choice').length===38))
 }catch(e){log.errors.push(e.stack.slice(0,750));await snap('failure').catch(()=>{})}
 finally{fs.writeFileSync('review/verify-'+t+'.json',JSON.stringify(log,null,2));console.log(t,log.views.length,log.details.length,log.repeats.length,log.errors);await p.close();if(log.errors.length)process.exitCode=1}
}
;(async()=>{let b=await launch();try{for(let t of process.argv.length>2?process.argv.slice(2):['hd','lite','ultra'])await verify(b,t)}finally{await b.close()}})()

