import * as T from 'three';
// One reflected and one transmitted view of the room. Recomputed on a camera
// or lighting change, retained while only the jet and ripple phases advance.
export function spring(R,world,vert,frag,shared){
 const TIER=__TIER__,ULTRA=TIER==='ultra',LITE=TIER==='lite';
 const reflection=new T.WebGLRenderTarget(ULTRA?960:1,ULTRA?540:1), room=new T.WebGLRenderTarget(ULTRA?960:1,ULTRA?540:1);
 const nearState={value:0};
 const mirror=new T.PerspectiveCamera(),flip=new T.Matrix4().makeScale(1,1,-1);flip.elements[14]=124.666;
 mirror.matrixAutoUpdate=mirror.matrixWorldAutoUpdate=false;
 const pass=new T.ShaderMaterial({side:T.DoubleSide,uniforms:shared,vertexShader:vert,fragmentShader:frag.replace('void main(){','void main(){if(wp.z<62.334||paint.a>19.5)discard;')});
 const optical={...shared,clockSec:{value:0},bounceMap:{value:reflection.texture},rearMap:{value:room.texture},springVP:{value:new T.Matrix4()},closePool:{value:0}};
 const jetV='uniform float clockSec; varying vec3 jetNormal;'+vert.replace('lp=position;',`
 jetNormal=mat3(instanceMatrix)*normal;
 lp=position;`).replace('wp=w.xyz;',`
 if(pig.w>20.5&&pig.r<=164.){
  float z=position.z;
  bool intoJar=position.y<0.;
  float u=sqrt(clamp((1.593-z)/(intoJar?.716:1.264),0.,1.));
  float phase=u*30.-clockSec*13.;
  float thickness=1.+smoothstep(.08,.32,u)*(.112*sin(phase)+.061*cos(1.72*phase)+.21*smoothstep(.92,1.,u));
  float jetX=(intoJar?6.288:6.647)-(intoJar?.384:.547)*u;
  vec2 dev=position.xy-vec2(sign(position.x)*jetX,intoJar?-.964:.981);
  w.xy+=mat2(.98384,-.17903,.17903,.98384)*(dev*(thickness-1.));
 }
 if(pig.w>20.5&&pig.r>164.&&position.z<.495){
  float phase=fract(clockSec*(2.9+1.2*fract(.473*pig.r))+.719*pig.r);
  vec2 o=vec2(sign(position.x)*6.10,.981);
  vec2 d=(position.xy-o)*(.44+phase*1.67);
  w.xy+=mat2(.98384,-.17903,.17903,.98384)*(o+d-position.xy);
  w.z=62.327+(.036+.066*fract(pig.r*.38))*4.*phase*(1.-phase)+.73*(position.z-.38);
 }
 wp=w.xyz;`);
 const lakeF=`uniform sampler2D bounceMap,rearMap;
 uniform mat4 springVP;
 varying vec3 jetNormal;
 uniform float clockSec,closePool;
 `+frag.replace(' if(t==20.||t==21.){',`
 if((t==20.||t==21.)&&closePool>.5){
  vec4 xyzw=springVP*vec4(wp,1.);
  vec2 suv=xyzw.xy/xyzw.w*.5+.5;
  float ti=clockSec;
  vec3 clearSky=mix(vec3(.71,.838,.953),vec3(1.,.705,.377),selector.y);
  vec3 result;
  if(t==20.){
   vec2 p=lp.xy;
   vec2 delta=p-vec2(sign(p.x)*6.10,.981);
   float d=length(delta),phase=68.*d-13.6*ti+.56*sin(3.5*ti+21.*d);
   vec2 h=texture2D(grain,p*.41+vec2(.008,-.031)*ti).rg-.5;
   vec2 h2=texture2D(grain,p.yx*.77+vec2(-.023,.013)*ti).gr-.5;
   float wave=cos(phase+.73*h.x)+.42*cos(109.*d-17.5*ti+.6*h2.y);
   vec2 grad=(.082*h+.042*h2)+delta/max(.003,d)*(.21*exp(-d*3.19)+.027*exp(-.81*d))*wave;
   vec3 wn=normalize(vec3(mat2(.98384,-.17903,.17903,.98384)*grad,1.));
   float nv=clamp(dot(wn,V),0.,1.);
   float fresW=.023+.85*pow(1.-nv,4.6);
   vec2 ray=p+grad*.26-.26*(mat2(.98384,.17903,-.17903,.98384)*V.xy);
   vec2 tile=ray*vec2(1.36,1.61);tile.x+=.5*mod(floor(tile.y),2.);
   vec2 mortar=abs(fract(tile)-.5);
   float joints=smoothstep(.472,.498,max(mortar.x,mortar.y));
   float caustic=sin(ray.x*19.+h.x*3.+ti*1.3)+.7*cos(ray.y*22.+ti*1.56+h2.y*3.)+.35*sin(17.*ray.y-11.*ray.x-ti*.9);
   float edge=min(min(abs(p.x)-5.45,8.245-abs(p.x)),2.614-abs(p.y));
   float depth=1.-smoothstep(.0,.32,edge);
   float foot=length(p-vec2(sign(p.x)*5.904,-.964));
   float lip=1.-smoothstep(.274,.511,foot);
   float shade=1.-.36*depth-.37*lip;
   vec3 bottom=mix(vec3(.126,.334,.337),vec3(.278,.582,.566),.56+.23*(h.y+h2.x)+.245*(hash(floor(tile))-.5));
   bottom+=vec3(.173,.168,.142)*pow(max(.0,1.-abs(caustic)*2.45),3.)*(.41+.59*sh);
   bottom*=.96+.17*texture2D(marbleMap,ray*.43).b;
   bottom*=shade*(1.-.244*joints)*(.796+.228*sh);
   vec3 mir=texture2D(bounceMap,clamp(suv+grad*vec2(.46,.59),.001,.999)).rgb;
   float aperture=smoothstep(.08,.6,reflect(-V,wn).y);
   mir=mix(mir,clearSky,.064+.17*aperture);
   float crest=clamp(.245+fresW+dot(grad,vec2(.86,-1.07)),.012,.92);
   result=mix(bottom,mir,crest);
   result+=vec3(.91,.97,1.)*(.68*pow(max(.0,reflect(-V,wn).z),73.)+pow(max(0.,dot(wn,wh)),112.)*sh+.21*max(0.,wave-.76)*exp(-2.41*d));
   float spray=(1.-smoothstep(.004,.124,d+.035*h2.x))*(.39+.64*texture2D(grain,delta*3.+ti*.12).r);
   result=mix(result,vec3(.926,.982,1.),spray);
   result+=vec3(.081,.12,.115)*exp(-d*5.)+.084*exp(-edge*65.);
  }else{
   float ht=max(1.593-lp.z,0.);
   vec3 J=normalize(jetNormal+vec3(.00001));
   vec2 noiseW=texture2D(grain,vec2(3.8*lp.y,1.1*sqrt(ht+.01)-ti*2.13)).rg-.5;
   vec3 jn=normalize(J+vec3(noiseW.xy,noiseW.x)*(.084+.29*ht));
   float facing=abs(dot(jn,V));
   float rim=pow(1.-clamp(facing,0.,1.),2.35);
   vec3 refr=texture2D(rearMap,clamp(suv+vec2(jn.y,-jn.z)*.083+noiseW*.014,.003,.997)).rgb;
   float str=pow(max(.0,cos(6.9*jn.y+.41*noiseW.y+ht*1.38)),14.);
   float glitter=pow(max(.0,dot(reflect(-V,jn),normalize(vec3(.13,.79,.55)))),8.);
   result=mix(refr*vec3(.879,.961,.982),vec3(.146,.394,.432),.176);
   result=mix(result,clearSky,clamp(.067+rim*1.19+str*.418+.49*glitter+.19*noiseW.x,0.,1.));
   result+=max(0.,noiseW.y)*.166;
   if(paint.r>164.)result=mix(vec3(.343,.569,.632),vec3(.954,.984,1.),.31+.65*facing);
  }
  gl_FragColor=vec4(result,1.);return;
 }
 if(t==20.||t==21.){`);
 // Lightweight near view keeps the moving water surface, but never renders
 // the city into additional reflection / refraction targets.
 const waterFS=LITE?lakeF
  .replace('texture2D(bounceMap,clamp(suv+grad*vec2(.46,.59),.001,.999)).rgb','mix(vec3(.25,.32,.33),clearSky,.12+.22*nv)')
  .replace('texture2D(rearMap,clamp(suv+vec2(jn.y,-jn.z)*.083+noiseW*.014,.003,.997)).rgb','mix(vec3(.29,.42,.42),vec3(.63,.69,.66),.45+noiseW.x)'):lakeF;
 const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:optical,vertexShader:jetV,fragmentShader:waterFS});
 function capture(cam,list,w,h){
  const near=cam.position.distanceTo(new T.Vector3(-257.92,279.84,62.5))<29 &&cam.position.z>62.36;
  nearState.value=+near;
  if(LITE){optical.closePool.value=+near;return}
  optical.closePool.value=+near;
  if(!near)return;
  const factor=Math.min(1,(TIER==='hd'?768:1120)/Math.max(w,h));
  const width=Math.max(2,Math.round(w*factor)),height=Math.max(2,Math.round(h*factor));
  reflection.setSize(width,height);room.setSize(width,height);
  cam.updateMatrixWorld(true);
  optical.springVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  mirror.projectionMatrix.copy(cam.projectionMatrix);
  mirror.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
  mirror.matrixWorld.multiplyMatrices(flip,cam.matrixWorld);
  mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
  const seen=[];
  for(const batch of list){
   let obj=batch.mesh;
   if(obj.visible&&!batch.k.startsWith('Krene |')){obj.visible=false;seen.push(obj)}
  }
  world.overrideMaterial=pass;
  R.setClearColor(0xb2cedb,1);
  R.setRenderTarget(reflection);R.render(world,mirror);
  R.setRenderTarget(room);R.render(world,cam);
  R.setRenderTarget(null);world.overrideMaterial=null;
  for(const obj of seen)obj.visible=true;
 }
 return {material,capture,time:optical.clockSec,near:nearState,release(){reflection.dispose();room.dispose()}}
}

