import * as T from 'three';
import {surveyGrove,placeGrove} from './treeKit.js';

// Athens full-city grove material: cluster-smoothed normals (offline GLB), native t==7
// leaf light envelope (same shadow PCF, wide/local cascades, sky ambient, R04 response
// and atmospheric haze as native foliage), single gentle crown-interior occlusion term,
// warm olive texture tint, and restrained bark light so branches never glow inside crown.
const treeVert=`
uniform mat4 uPieceLocal;uniform vec3 uCrownC,uCrownR;
varying vec3 wp;varying vec3 tn;varying vec2 tuv;varying vec3 tc;varying float vAO,vSeed,vH;
#ifdef TREE_COLOR
attribute vec3 color;
#endif
void main(){
 vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
 wp=w.xyz;tuv=uv;
 #ifdef TREE_COLOR
 tc=color;
 #else
 tc=vec3(1.);
 #endif
 mat3 im=mat3(modelMatrix*instanceMatrix);
 tn=normalize(transpose(inverse(im))*normal);
 vec3 rp=(uPieceLocal*vec4(position,1.)).xyz;
 float dx=(rp.x-uCrownC.x)/max(uCrownR.x,.05),dy=(rp.y-uCrownC.y)/max(uCrownR.y,.05),dz=(rp.z-uCrownC.z)/max(uCrownR.z,.05);
 float rE=sqrt(dx*dx+dz*dz+.28*dy*dy);
 float shell=smoothstep(.18,1.05,rE);
 vH=clamp(dy*.5+.5,0.,1.);
 vAO=mix(.12,1.,shell)*mix(.88,1.04,vH);
 vec3 tr=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);
 vSeed=fract(sin(dot(tr,vec3(12.9898,78.233,37.719)))*43758.5453);
 gl_Position=projectionMatrix*viewMatrix*w;
}`;

const treeFrag=`
varying vec3 wp;varying vec3 tn;varying vec2 tuv;varying vec3 tc;varying float vAO,vSeed,vH;
uniform sampler2D treeMap;uniform float treeAlpha,treeLeaf;uniform vec3 treeTint;
uniform vec3 sun,air,sunRGB;uniform sampler2D grain,shadowM,shadowF;
uniform mat4 wide,localM;uniform float haze,micro,px,spacing;uniform vec3 selector;
float shadow(sampler2D sm,mat4 mat,vec3 p,float stepSize,float bias){
 vec3 q=(mat*vec4(p,1.)).xyz*.5+.5;
 vec2 f=fract(q.xy/stepSize-.5);vec2 a=q.xy-f*stepSize;
 float z=q.z-bias;vec2 h=vec2(stepSize,0.);
 return mix(mix(step(z,texture2D(sm,a).r),step(z,texture2D(sm,a+h.xy).r),f.x),mix(step(z,texture2D(sm,a+h.yx).r),step(z,texture2D(sm,a+h.xx).r),f.x),f.y);
}
void main(){
 float ds=length(wp-cameraPosition);
 vec3 V=normalize(cameraPosition-wp);
 float cut=mix(treeAlpha,treeAlpha*.88,smoothstep(30.,110.,ds));
 vec4 tx=texture2D(treeMap,tuv);
 if(tx.a<cut)discard;
 vec3 n=normalize(tn);
 vec3 amb=mix(vec3(.19,.125,.09),vec3(.325,.443,.71),.55+.45*n.z);
 amb*=mix(vec3(1.),vec3(.86,.74,.79),selector.y);
 amb*=mix(vec3(1.),vec3(1.04,1.09,1.06),selector.z);
 float l0=max(0.,dot(n,sun));
 float footprint=max(3120./px-.61,0.);
 float shR=shadow(shadowM,wide,wp+n*.18,1./px,.000054+footprint*.00012);
 vec3 bs=(wide*vec4(wp,1.)).xyz;
 shR=mix(shR,1.,smoothstep(.96,.999,max(abs(bs.x),abs(bs.y))));
 vec3 q=(localM*vec4(wp,1.)).xyz;float fade=smoothstep(.86,.99,max(abs(q.x),abs(q.y)));
 if(fade<1.){
  float delta=min(.24,spacing*(.5+1.1*(1.-l0)));
  vec3 samplePos=wp+n*delta;
  float bias=min(.000124,.00000073+spacing*(.000109+.000257*(1.-l0)));
  float fineShadow=shadow(shadowF,localM,samplePos,1./micro,bias);
  if(ds<60.&&fade<.98){
   const vec2 disk[6]=vec2[6](vec2(.288,.084),vec2(-.233,.476),vec2(.487,.523),vec2(-.807,.204),vec2(.113,.882),vec2(.713,-.632));
   vec3 st=(localM*vec4(samplePos,1.)).xyz*.5+.5;
   float visibility=0.;
   for(int j=0;j<6;j++){
    vec2 dp=disk[j]*(1.61/micro);
    visibility+=step(st.z-bias*1.45,texture2D(shadowF,st.xy+dp).r);
    visibility+=step(st.z-bias*1.45,texture2D(shadowF,st.xy-dp).r);
   }
   fineShadow=mix(fineShadow,visibility/12.,.773);
  }
  shR=mix(fineShadow,shR,fade);
 }
 float aoK=clamp(vAO,0.,1.);
 if(treeLeaf>.5){
  float sh=.143+.857*shR;
  float l=.33+.42*l0;
  float ao=mix(.74,1.08,aoK),sunOcc=mix(.90,1.,aoK);
  vec3 lighting=amb*(.69+.17*sh)*ao+sunRGB*sh*(.054+1.28*l)*sunOcc;
  lighting+=vec3(.084,.102,.072)*sh*pow(max(0.,dot(-V,sun)),2.)*aoK;
  vec3 color=tx.rgb*(.65+.35*tc)*treeTint*mix(vec3(.96,.98,.96),vec3(1.05,1.04,1.04),vSeed);
  color=mix(color,vec3(.324,.459,.168),.04)*vec3(.99,1.02,.98);
  float dirt=mix(.94,1.06,aoK);
  vec3 lit=pow(max(vec3(0.),color*dirt)*sqrt(max(vec3(0.),lighting)),vec3(1.14))*1.035;
  float sheen=pow(max(0.,dot(n,normalize(V+sun))),22.)*aoK*sh;
  lit+=vec3(.014,.018,.010)*sheen;
  float path=max(ds-max(0.,cameraPosition.z-190.)*.94,0.)/(1.+smoothstep(275.,860.,cameraPosition.z)*1.55);
  float fog=1.-exp(-haze*path*mix(.000312,.000718,smoothstep(725.,2260.,path)));
  vec3 airBase=mix(vec3(.726,.747,.735),vec3(.531,.656,.768),smoothstep(620.,1530.,path));
  vec3 atmosphere=mix(mix(airBase,vec3(.87,.641,.536),selector.y),air,smoothstep(1050.,9950.,path));
  gl_FragColor=vec4(mix(lit,atmosphere,clamp(fog,0.,1.)),1.);
  return;
 }
 // Bark: shaded inside crown so branches integrate into foliage mass instead of glowing.
 if(dot(n,V)<0.)n=-n;
 float shB=.20+.80*shR,lb=.326+.374*l0;
 float bao=mix(.46,1.,clamp(vH*1.3+.2,0.,1.))*mix(.65,1.05,aoK);
 vec3 lightingB=amb*(.69+.17*shB)*bao+sunRGB*shB*(.054+1.28*lb)*mix(.75,1.,aoK);
 vec3 cb=tx.rgb*(.55+.45*tc)*treeTint*bao*.72;
 vec3 litB=pow(max(vec3(0.),cb)*sqrt(max(vec3(0.),lightingB)),vec3(1.14))*1.035;
 float pathB=max(ds-max(0.,cameraPosition.z-190.)*.94,0.)/(1.+smoothstep(275.,860.,cameraPosition.z)*1.55);
 float fogB=1.-exp(-haze*pathB*mix(.000312,.000718,smoothstep(725.,2260.,pathB)));
 vec3 airBaseB=mix(vec3(.726,.747,.735),vec3(.531,.656,.768),smoothstep(620.,1530.,pathB));
 vec3 atmosphereB=mix(mix(airBaseB,vec3(.87,.641,.536),selector.y),air,smoothstep(1050.,9950.,pathB));
 gl_FragColor=vec4(mix(litB,atmosphereB,clamp(fogB,0.,1.)),1.);
}`;

// Cutout-only depth material for shadow maps (opaque bark + alpha-tested foliage).
const shadowVert=`
varying vec2 vUv;varying vec3 vWp;
void main(){
 vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
 vWp=w.xyz;vUv=uv;
 vec4 cp=projectionMatrix*viewMatrix*w;
 cp.z+=0.00003*cp.w;
 gl_Position=cp;
}`;
const shadowFrag=`
uniform sampler2D treeMap;uniform float treeAlpha;
varying vec2 vUv;varying vec3 vWp;
void main(){
 float ds=distance(vWp,cameraPosition);
 float cut=mix(treeAlpha,treeAlpha*.88,smoothstep(30.,110.,ds));
 if(texture2D(treeMap,vUv).a<cut)discard;
}`;

export function stepLod(L,cur,d){
 let t=0;
 for(let i=0;i<L.length;i++)if(d<L[i].max)t=i+1;
 if(cur<0||cur>L.length)return t;
 if(t===cur)return cur;
 if(t>cur)return d<L[t-1].max*.925?t:cur;
 return d>L[cur-1].max*1.075?t:cur;
}

export function createAthensGrove({lightU,grove,names}){
 const surveys=surveyGrove(grove),scene=new T.Scene(),shadowScene=new T.Scene(),models={},shadowGroups={};
 scene.matrixAutoUpdate=false;shadowScene.matrixAutoUpdate=false;
 const MAX_T02_NEAR=128,MAX_T02_MID=224,MAX_T06=32,MAX_SH=420;
 const capFor=name=>name==='T02-olive-2'?MAX_T02_MID:name.includes('olive')?MAX_T02_NEAR:MAX_T06;

 const makeMat=(pc,name)=>{
  const map=pc.material.map;
  map.colorSpace=T.NoColorSpace;map.anisotropy=4;map.needsUpdate=true;
  const col=pc.material.color||{r:1,g:1,b:1},leaf=pc.leaf?1:0,alpha=pc.material.alphaTest||.38;
  // NoColorSpace raw sRGB sample: leaf mean (.357,.397,.220); tints solve for warm olive (B/G~0.48).
  const k=leaf?(name.includes('cypress')?[1.42,1.42,1.46]:[1.40,1.50,1.70]):[1.08,.96,.78];
  const sv=surveys[name],crownCy=sv.collar.y+sv.height*(name.includes('cypress')?.53:.56);
  const mat=new T.ShaderMaterial({
   uniforms:{...lightU,treeMap:{value:map},treeAlpha:{value:alpha},treeLeaf:{value:leaf},
    treeTint:{value:new T.Vector3(col.r*k[0],col.g*k[1],col.b*k[2])},
    uPieceLocal:{value:pc.local.clone()},
    uCrownC:{value:new T.Vector3((sv.box.min.x+sv.box.max.x)*.5,crownCy,(sv.box.min.z+sv.box.max.z)*.5)},
    uCrownR:{value:new T.Vector3(Math.max(.4,sv.widthX*.43),Math.max(.5,sv.height*.46),Math.max(.4,sv.widthZ*.43))}},
   vertexShader:treeVert,fragmentShader:treeFrag,side:leaf?T.DoubleSide:T.FrontSide,
   defines:pc.geometry.attributes.color?{TREE_COLOR:''}:{}});
  return mat;
 };
 for(const name of names){
  const pieces=grove[name];if(!pieces)continue;
  models[name]={name,parts:pieces.map(pc=>{
   const mesh=new T.InstancedMesh(pc.geometry,makeMat(pc,name),capFor(name));
   mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.count=0;mesh.visible=false;mesh.renderOrder=22;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
   return {mesh,local:pc.local,n:0,tri:(pc.geometry.index?pc.geometry.index.count:pc.geometry.attributes.position.count)/3};
  })};
 }
 // Dedicated cutout shadow meshes (independent of main meshes so shadow passes never clobber main matrices).
 const buildShadowGroup=(key,modelName)=>{
  const pieces=grove[modelName];if(!pieces)return null;
  const parts=pieces.map(pc=>{
   const map=pc.material.map;if(map){map.colorSpace=pc.leaf?T.NoColorSpace:map.colorSpace;map.needsUpdate=true}
   const mat=pc.leaf?new T.ShaderMaterial({uniforms:{treeMap:{value:map},treeAlpha:{value:pc.material.alphaTest||.38}},vertexShader:shadowVert,fragmentShader:shadowFrag,colorWrite:false,depthWrite:true,depthTest:true,side:T.DoubleSide})
    :new T.ShaderMaterial({uniforms:{},vertexShader:shadowVert,fragmentShader:'void main(){gl_FragColor=vec4(0.);}',colorWrite:false,depthWrite:true,depthTest:true,side:T.FrontSide});
   const mesh=new T.InstancedMesh(pc.geometry,mat,MAX_SH);
   mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.count=0;mesh.visible=false;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);shadowScene.add(mesh);
   return {mesh,local:pc.local};
  });
  return shadowGroups[key]={modelName,parts,n:0};
 };
 buildShadowGroup('T06','italian-cypress-mature-2');
 buildShadowGroup('T02',models['T02-olive-2']?'T02-olive-2':(names.find(n=>n==='T02-olive-0')||names.find(n=>n==='T02-olive-1')||''));

 const nearOlive=names.find(n=>n==='T02-olive-0')||names.find(n=>n==='T02-olive-1');
 const ladder=model=>{
  if(model==='T06')return names.includes('italian-cypress-mature-2')?[{name:'italian-cypress-mature-2',max:48}]:[];
  const L=[];if(names.includes('T02-olive-2'))L.push({name:'T02-olive-2',max:90});
  if(nearOlive)L.push({name:nearOlive,max:68});
  return L;
 };
 let planHash=0,committedHash=-1,lastPlanOn=false,lastPlanPx=0,lastPlanPy=0,lastPlanPz=0,lastPlanU=false,lastPlanD=false,hasPlanOnce=false;const slots=[],active=[],flags=new Uint8Array(8192);let drawn=0,shDrawn=0,triEst=0,overflowFrames=0;const modelKeys=Object.keys(models),shKeys=Object.keys(shadowGroups),buckets={},shBuckets={},h={},shH={},lastH={},lastN={},lastShH={},lastShN={};for(const k of modelKeys){buckets[k]=[];lastH[k]=-1;lastN[k]=-1}for(const k of shKeys){shBuckets[k]=[];lastShH[k]=-1;lastShN[k]=-1}
 return {
  scene,shadowScene,surveys,names,slots,flags,
  addSlot(spec,anchor,bound){
   const L=ladder(spec.model).filter(l=>models[l.name]&&surveys[l.name]);
   if(!L.length)return null;
   const slot={i:slots.length,spec,anchor,p:new T.Vector3(anchor.x,anchor.y,anchor.z),L,lod:0,d:0,mats:{},shMats:[],inView:false,active:false,bound};
   for(const lv of L){
    const base=placeGrove(surveys[lv.name],anchor);
    slot.mats[lv.name]=models[lv.name].parts.map(p=>new T.Matrix4().multiplyMatrices(base,p.local));
   }
   const sg=slot.spec.model==='T06'?shadowGroups.T06:shadowGroups.T02;
   if(sg){
    const sv=surveys[sg.modelName];
    if(sv){const base=placeGrove(sv,anchor);slot.shMats=sg.parts.map(p=>new T.Matrix4().multiplyMatrices(base,p.local))}
   }
   slots.push(slot);return slot;
  },
  plan(cam,viewVolume,on,effDist,culled,ultraFlag,denseFlag){
    const px=cam.position.x,py=cam.position.y,pz=cam.position.z;
    if(hasPlanOnce&&on===lastPlanOn&&px===lastPlanPx&&py===lastPlanPy&&pz===lastPlanPz&&!!ultraFlag===lastPlanU&&!!denseFlag===lastPlanD)return;
    hasPlanOnce=true;lastPlanOn=on;lastPlanPx=px;lastPlanPy=py;lastPlanPz=pz;lastPlanU=!!ultraFlag;lastPlanD=!!denseFlag;
    let ph=2166136261;
    for(const s of slots){
     if(!on){s.lod=0;s.d=0;s.inView=false;ph=Math.imul(ph^(s.i*8),16777619)>>>0;continue}
     s.d=effDist(s.p,cam);
     s.lod=stepLod(s.L,s.lod,s.d);
     s.inView=true;
     ph=Math.imul(ph^((s.i*8)+(s.lod|0)),16777619)>>>0;
    }
    planHash=ph;
   },
  // Single active set (no main-frustum gate) used identically by main rendering, shadow rendering and old-tree hiding.
  commit(){
   if(planHash===committedHash)return;committedHash=planHash;
   drawn=0;triEst=0;active.length=0;
   for(const k of modelKeys){buckets[k].length=0;h[k]=2166136261}
   for(const k of shKeys){shBuckets[k].length=0;shH[k]=2166136261}
   let dropped=0;
   for(const s of slots){
    if(s.lod<=0){s.active=false;flags[s.i]=0;continue}
    const nm=s.L[s.lod-1].name,bk=buckets[nm];
    if(bk.length>=capFor(nm)){s.active=false;flags[s.i]=0;dropped++;continue}
    s.active=true;flags[s.i]=1;active.push(s);bk.push(s);
    h[nm]=Math.imul(h[nm]^s.i,16777619)>>>0;
    const key=s.spec.model==='T06'?'T06':'T02',sb=shBuckets[key];
    sb.push(s);shH[key]=Math.imul(shH[key]^s.i,16777619)>>>0;
   }
   if(dropped)overflowFrames++;
   drawn=active.length;
   for(const nm of modelKeys){
    const arr=buckets[nm],n=arr.length,ch=h[nm]!==lastH[nm]||n!==lastN[nm],md=models[nm];
    lastH[nm]=h[nm];lastN[nm]=n;
    if(ch){
     for(const p of md.parts)p.n=0;
     for(const s of arr){const mats=s.mats[nm];if(!mats)continue;for(let i=0;i<md.parts.length;i++){const p=md.parts[i];p.mesh.instanceMatrix.array.set(mats[i].elements,p.n*16);p.n++}}
     for(const p of md.parts){p.mesh.count=p.n;p.mesh.visible=p.n>0;if(p.n)p.mesh.instanceMatrix.needsUpdate=true}
    }
    for(const p of md.parts)triEst+=p.tri*p.n;
   }
   for(const k of shKeys){
    const g=shadowGroups[k],arr=shBuckets[k],ch=shH[k]!==lastShH[k]||arr.length!==lastShN[k];
    lastShH[k]=shH[k];lastShN[k]=arr.length;
    if(ch){
     for(const p of g.parts)p.n=0;
     const n=Math.min(arr.length,MAX_SH);
     for(let j=0;j<n;j++){const shM=arr[j].shMats;if(!shM||!shM.length)continue;for(let i=0;i<g.parts.length;i++){const p=g.parts[i];p.mesh.instanceMatrix.array.set(shM[i].elements,p.n*16);p.n++}}
     for(const p of g.parts){p.mesh.count=p.n;p.mesh.visible=p.n>0;if(p.n)p.mesh.instanceMatrix.needsUpdate=true}
    }
   }
   shDrawn=drawn;
  },
  lodOf(i){const s=slots[i];return s&&s.active?s.lod:0},
  drawing(){return drawn>0},
  renderShadow(R,camera,target,overrideRoot){
   if(!shDrawn)return;
   const prevAuto=R.autoClear,prevOvr=overrideRoot?overrideRoot.overrideMaterial:null;
   R.autoClear=false;if(overrideRoot)overrideRoot.overrideMaterial=null;
   R.setRenderTarget(target);R.render(shadowScene,camera);
   if(overrideRoot)overrideRoot.overrideMaterial=prevOvr;
   R.autoClear=prevAuto;
  },
  audit(){
   const byModel={},lodHist=[0,0,0];
   for(const s of slots){lodHist[s.lod>0?Math.min(2,s.lod):0]=(lodHist[s.lod>0?Math.min(2,s.lod):0]||0)+1;if(s.active){const nm=s.L[s.lod-1].name;byModel[nm]=(byModel[nm]||0)+1}}
   return{slotCount:slots.length,activeCount:drawn,shadowCount:shDrawn,activeByModel:byModel,lodHist,overflowFrames,tris:triEst,
    models:Object.keys(models),
    samples:slots.slice(0,16).map(s=>({i:s.i,model:s.spec.model,suf:s.spec.suffix,lod:s.lod,active:s.active,d:+s.d.toFixed(2),x:+s.anchor.x.toFixed(2),y:+s.anchor.y.toFixed(2),z:+s.anchor.z.toFixed(2),H:+s.anchor.H.toFixed(2)}))};
  }
 };
}
