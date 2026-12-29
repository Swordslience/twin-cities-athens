// Reuse the Studio model's UV boundaries and normals at low detail.
import {MeshoptSimplifier as opt} from './meshopt_simplifier.mjs'
import fs from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
const buf=gunzipSync(fs.readFileSync('assets/athena_near.gz'))
const len=buf.readUInt32LE(),start=(len+7)&~3,meta=JSON.parse(buf.subarray(4,4+len))
const {count:n,faces}=meta.levels[0]
const v=new Uint16Array(buf.buffer,buf.byteOffset+start,n*8)
const idx=new Uint32Array(buf.buffer,buf.byteOffset+start+16*n,faces*3)
const p=new Float32Array(n*3),uv=new Float32Array(n*2)
for(let i=0;i<n;++i){
 for(let j=0;j<3;j++)p[i*3+j]=v[i*8+j]/65535
 for(let j=0;j<2;j++)uv[i*2+j]=v[i*8+6+j]/65535
}
await opt.ready
// Retain split UV vertices on the part inspected at the base.
const remap=opt.generatePositionRemap(p,3),locks=new Uint8Array(n)
for(let i=0;i<n;i++){
 const j=remap[i]
 if(j===i)continue
 const height=-.074*p[3*i]+p[3*i+1]-.194*p[3*i+2]+.103
 if(height<.30 && Math.hypot(uv[2*i]-uv[2*j],uv[2*i+1]-uv[2*j+1])>.08)locks[i]=locks[j]=2
}
let [ix,error]=opt.simplifyWithAttributes(idx,p,3,uv,2,[.8,.8],locks,46500*3,.015,['Permissive','RegularizeLight'])
const [m,count]=opt.compactMesh(ix),pack=new Uint16Array(8*count)
for(let i=0;i<n;i++)if(m[i]<count)pack.set(v.subarray(i*8,i*8+8),m[i]*8)
const tri=count<65535?new Uint16Array(ix):ix
meta.levels=[{count,faces:ix.length/3,error}]
const json=Buffer.from(JSON.stringify(meta)),header=Buffer.alloc((json.length+7)&~3)
header.writeUInt32LE(json.length);json.copy(header,4)
const gz=gzipSync(Buffer.concat([header,Buffer.from(pack.buffer),Buffer.from(tri.buffer)]),{level:9})
fs.writeFileSync('assets/athena_compact.gz',gz)
console.log(meta.levels,gz.length)

