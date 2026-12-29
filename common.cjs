const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const folders=process.env.PAGES||'out'
const files={ultra:'双城纪_雅典篇_R10.1.html',hd:'双城纪_雅典篇_R10.1_贴图高清版.html',lite:'双城纪_雅典篇_R10.1_轻量版.html',atlas:'雅典_离线课堂图册_R10.1.html'}
const launch=()=>chromium.launch({...process.env.BROWSER_EXE?{executablePath:process.env.BROWSER_EXE}:{channel:'msedge'},headless:true,args:['--enable-gpu','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
const link=(t,dir=folders)=>pathToFileURL(path.resolve(dir,files[t])).href
fs.mkdirSync('review',{recursive:true})
function watch(p,log){
 p.on('pageerror',e=>log.errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text().slice(0,500))})
 p.on('request',r=>{if(/^https?:/i.test(r.url()))log.errors.push(r.url())})
}
module.exports={launch,files,link,watch}

