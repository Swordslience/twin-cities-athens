import * as T from 'three'
import pose from './athenaPose.json'
function statueMatrix(){
 const y=new T.Vector3(...pose.up).normalize()
 const x=new T.Vector3().crossVectors(y,new T.Vector3(0,0,1)).normalize()
 const z=new T.Vector3().crossVectors(x,y)
 const a=pose.center
 const align=new T.Matrix4().set(x.x,x.y,x.z,-a[0],-z.x,-z.y,-z.z,a[2],y.x,y.y,y.z,-a[1],0,0,0,1)
 return new T.Matrix4().makeTranslation(...pose.anchor).multiply(new T.Matrix4().makeRotationZ(pose.yaw)).multiply(new T.Matrix4().makeScale(pose.scale,pose.scale,pose.scale)).multiply(align)
}
export async function installAthena({world,items,unpack,lightU,vert,frag,R,redraw=()=>{}}){
 const TIER=__TIER__,ULTRA=TIER==='ultra',LITE=TIER==='lite';
 const a=await unpack('athena'),len=new DataView(a).getUint32(0,true),report=JSON.parse(new TextDecoder().decode(new Uint8Array(a,4,len)))
 const uniforms={...lightU}
 for(let id of ['athenaColor','athenaNormal','athenaRM']){
  const image=document.getElementById(id);await image.decode()
  const tex=new T.Texture(image)
  tex.flipY=false;tex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());tex.needsUpdate=true
  uniforms[id]={value:tex}
 }
 const vs='varying vec3 statueN;varying vec2 statueUV;'+vert.replace('lp=position;', 'statueN=mat3(instanceMatrix)*normal;statueUV=uv;lp=position;')
 const base=frag.slice(0,frag.indexOf('void main(){'))
 const lights=frag.slice(frag.indexOf(' float l=max(0.,dot(fn,sun))'),frag.indexOf(' if(t==7.||t==9.)sh='))
 const haze=frag.slice(frag.indexOf(' float path=max(ds-'))
 const fs=base+`
 varying vec2 statueUV;varying vec3 statueN;
 uniform sampler2D athenaColor,athenaNormal,athenaRM;
 void main(){
  vec3 c=texture2D(athenaColor,statueUV).rgb;
  vec3 rm=texture2D(athenaRM,statueUV).rgb;
  vec3 detail=texture2D(athenaNormal,statueUV).xyz*2.-1.;
  vec3 macro=normalize(statueN);vec3 D=dFdx(wp),E=dFdy(wp);
  vec2 S=dFdx(statueUV),T=dFdy(statueUV);
  vec3 X=cross(E,macro),Y=cross(macro,D);
  vec3 tg=X*S.x+Y*T.x,bt=X*S.y+Y*T.y;
  float norm=inversesqrt(max(1.e-18,max(dot(tg,tg),dot(bt,bt))));
  vec3 fn=normalize(macro*max(.4,detail.z)+.81*norm*(detail.x*tg+detail.y*bt));
  float ds=length(cameraPosition-wp);
 `+lights+`
  vec3 V=normalize(cameraPosition-wp),H=normalize(V+sun);
  float metal=rm.b,r=clamp(rm.g,.22,.96);
  float sky=.5+.5*fn.z,fr=pow(1.-max(0.,dot(fn,V)),4.);
  vec3 amb=mix(vec3(.39,.312,.247),vec3(.467,.55,.73),sky);
  vec3 bright=amb*(.83+.12*sh)+vec3(.136,.104,.073)*(1.-sh)+sunRGB*(1.12*sh*l+.045);
  float sheen=pow(max(0.,dot(H,fn)),mix(123.,14.,r));
  vec3 metalHue=mix(vec3(.059),c,metal);
  vec3 reflection=mix(vec3(.236,.175,.119),vec3(.519,.648,.794),smoothstep(-.41,.52,reflect(-V,fn).z));
  vec3 lit=c*sqrt(bright)*(.975-.18*metal)+metalHue*(sh*sunRGB*sheen*(1.27-r)+reflection*(.25+.55*fr));
  lit=pow(lit,vec3(1.048));
 `+haze
 const mat=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide})
 // Match the imported figure's shadow, bronze response, sky reflection and haze.
 // The local marble is sampled in world space, so there is no UV seam on the drum.
 const support=items.find(b=>b.k==='Athena | plinth').mesh
 support.geometry.computeVertexNormals()
 const finish=fs.slice(fs.indexOf('vec3 V=normalize(cameraPosition-wp)'))
 const stoneFS=base+`
 varying vec3 statueN;
 void main(){
  vec3 macro=normalize(statueN);
  float ds=length(cameraPosition-wp);
  float kind=floor(paint.a+.5);
  float copper=step(15.5,kind);
  vec2 st=vec2(wp.x+.53*wp.y-.24*wp.z,wp.z+.33*wp.y-.18*wp.x);
  vec3 crystals=texture2D(marbleMap,st*.317).rgb;
  vec3 pits=texture2D(grain,st*.875).rgb;
  vec3 relief=vec3(crystals.rg-.502,pits.b-.5)*.38;
  vec3 fn=normalize(macro+relief-macro*dot(relief,macro));
  vec3 c=paint.rgb/255.;
  c*=1.+.19*(crystals.b-.553)+(.112+.153*copper)*(pits.r-.5);
  c*=mix(.22,1.,ao)*mix(.80,1.,smoothstep(-.02,.119,lp.z));
  c*=1.-.2*smoothstep(2.795,2.87,lp.z);
  // Dust collects at the inner curve of the flutes and below the projecting lip.
  float shaft=smoothstep(1.15,1.31,lp.z)*(1.-smoothstep(2.27,2.39,lp.z));
  float groove=.5-.5*cos(24.*atan(lp.y,lp.x+.00001));
  float age=texture2D(grain,vec2(st.x*.64,st.y*1.18)).g;
  c*=1.-shaft*groove*(.055+.08*age)-.093*exp(-abs(lp.z-2.405)*11.);
  c*=.99+.125*(age-.50);
  vec3 rm=vec3(1.,mix(.58,.435,copper)+.15*(pits.g-.5),mix(.031,.32,copper));
 `+lights+finish
 support.material=new T.ShaderMaterial({uniforms:lightU,vertexShader:'varying vec3 statueN;'+vert.replace('lp=position;', 'statueN=mat3(instanceMatrix)*normal;lp=position;'),fragmentShader:stoneFS,side:T.DoubleSide})
 const m=statueMatrix()
 const anchorV=new T.Vector3(...pose.anchor)
 function build(count,faces,buf,off){
  const data=new Uint16Array(buf,off,count*8),position=new Float32Array(count*3),normal=new Int16Array(count*3),uv=new Uint16Array(count*2)
  for(let i=0;i<count;i++){
   for(let j=0;j<3;j++){
    position[i*3+j]=data[i*8+j]/65535-(j===1?0:.5);normal[i*3+j]=data[i*8+j+3]
   }
   uv[i*2]=data[i*8+6];uv[i*2+1]=data[i*8+7]
  }
  off+=count*16
  const index=new (count<65535?Uint16Array:Uint32Array)(buf,off,faces*3);off+=index.byteLength
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(position,3))
  geo.setAttribute('normal',new T.BufferAttribute(normal,3,true))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2,true))
  geo.setAttribute('pig',new T.BufferAttribute(new Uint8Array(count*4),4))
  geo.setAttribute('ambientOcc',new T.BufferAttribute(new Uint8Array(count).fill(255),1,true))
  geo.setIndex(new T.BufferAttribute(index,1))
  const mesh=new T.InstancedMesh(geo,mat,1);mesh.setMatrixAt(0,m);mesh.computeBoundingSphere()
  return {mesh,next:off}
 }
 if(ULTRA){
  let off=(len+7)&~3
  report.levels.forEach(({count,faces},level)=>{
   const lv=build(count,faces,a,off);off=lv.next
   lv.mesh.name=level?'Athena.distance':'Athena.near'
   world.add(lv.mesh)
   items.push({mesh:lv.mesh,k:lv.mesh.name,g:'sanctuary',lo:level?45:0,hi:level?1e5:45,list:[{p:anchorV,m}]})
  })
  if(off!==a.byteLength)throw Error('Athena geometry sizes')
  return
 }
 let offset=(len+7)&~3
 const farLv=build(report.levels[0].count,report.levels[0].faces,a,offset);offset=farLv.next
 farLv.mesh.name='Athena.distance'
 const farItem={mesh:farLv.mesh,k:'Athena.distance',g:'sanctuary',lo:0,hi:1e5,list:[{p:anchorV,m}]}
 items.push(farItem)
 if(offset!==a.byteLength)throw Error('Athena geometry sizes')
 world.add(farLv.mesh)
 if(!LITE&&document.getElementById('athenaHi')){
  window.__athenaNear={anchor:anchorV,loaded:false,loading:false,failed:false,load:async()=>{
   const s=window.__athenaNear;if(s.loaded||s.loading||s.failed)return;s.loading=true
   try{
   const b=await unpack('athenaHi'),l=new DataView(b).getUint32(0,true),r=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,l)))
   let o=(l+7)&~3
   const lv=build(r.levels[0].count,r.levels[0].faces,b,o);o=lv.next
   if(o!==b.byteLength)throw Error('Athena near geometry sizes')
   lv.mesh.name='Athena.near';lv.mesh.visible=false
   world.add(lv.mesh)
   items.push({mesh:lv.mesh,k:'Athena.near',g:'sanctuary',lo:0,hi:45,list:[{p:anchorV,m}]})
   farItem.lo=45;farItem.hi=1e5
   s.loaded=true
   }catch(err){
    s.failed=true
    console.warn('雅典娜近景数据未能展开，继续使用常驻模型。',err)
   }finally{s.loading=false}
   if(s.loaded)redraw()
  }}
 }
}
