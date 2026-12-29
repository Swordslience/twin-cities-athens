const {launch,link,watch,files}=require('./common.cjs')
const fs=require('fs'),z=require('zlib'),assert=require('node:assert/strict')
const {createHash}=require('crypto'),hash=data=>createHash('sha256').update(data).digest('hex')
;(async()=>{
 let details={}
 const buf=z.gunzipSync(fs.readFileSync('assets/polis.gz')),n=buf.readUInt32LE(),db=JSON.parse(buf.subarray(4,4+n))
 const raw=Buffer.from(buf)
 let end=0,k=0
 for(const [key,num,nf,lo,span,off] of db.meshes){
  const a=4+n+off+8*num,bytes=nf*3*(num<65535?2:4)
  end=(end+3)&~3;assert.ok(end<=a)
  raw.copyWithin(end,a,a+bytes);assert.ok(raw.subarray(end,end+bytes).equals(buf.subarray(a,a+bytes)));k++;end+=bytes
 }
 details.buffers={orig:buf.length,after:end,indicesChecked:k}
 let pair=new Map()
 for(let [name,x,y,h,r,s1,s2,s3,g,min,max] of db.instances){
  if(g==='homes'&&/^(Oikos|Block)\./.test(name)){
   let key=JSON.stringify([name.split('.')[1],x,y,h,r,s1,s2,s3]);if(!pair.has(key))pair.set(key,[]);pair.get(key).push([min,max])
  }
 }
 for(let p of pair.values())assert.deepEqual(p.sort((a,b)=>a[0]-b[0]),[[0,132],[132,100000]])
 details.pairs=pair.size
 for(const [t,f] of Object.entries(files)){
  if(t==='atlas')continue
  let data=fs.readFileSync('out/'+f,'utf8')
  const asset=id=>Buffer.from(data.split('id="'+id+'"')[1].split('>')[1].split('<')[0],'base64')
  let stat=details[t]={}
  stat.size=Buffer.byteLength(data);stat.sha256=hash(data)
  assert.ok(asset('data').equals(fs.readFileSync('assets/polis.gz')))
  stat.tex={}
  for(let [id,file] of Object.entries({usage:'surface.png',mineral:'pentelic.jpg',patterns:'patterns.png',plots:'plots.png',grit:'grit.png',athenaColor:'athenaColor.jpg',athenaNormal:'athenaNormal.jpg',athenaRM:'athenaRM.jpg'})){
   const img=Buffer.from(data.split('id="'+id+'"')[1].split('base64,')[1].split('"')[0],'base64')
   assert.ok(img.equals(fs.readFileSync('assets/'+(t==='lite'?'lite/':t==='hd'&&id==='usage'?'hd/':'')+file)))
   const {width,height}=await require('sharp')(img).metadata()
   stat.tex[id]=[width,height]
  }
  stat.athena=[]
  for(let id of t==='hd'?['athena','athenaHi']:['athena']){
   const b=z.gunzipSync(asset(id)),len=b.readUInt32LE(),meta=JSON.parse(b.subarray(4,4+len))
   let off=(len+7)&~3
   for(let {count,faces} of meta.levels){
    off+=16*count;let ind=new (count<65535?Uint16Array:Uint32Array)(b.buffer,b.byteOffset+off,faces*3);off+=ind.byteLength
    assert.ok(ind.every(v=>v<count));stat.athena.push(faces)
   }
   assert.equal(off,b.length)
  }
 }
 fs.writeFileSync('review/resources.json',JSON.stringify(details,null,2));console.log(details.buffers,details.pairs)
})().catch(e=>{console.error(e);process.exitCode=1})

