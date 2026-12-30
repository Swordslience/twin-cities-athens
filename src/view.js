import baseView from './baseView.json';
import {installAthena} from './athena.js';
import {spring} from './spring.js';
import {lesson} from './lesson.js';
import plan from './plan.json';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {treeFiles,loadGrove} from './treeAssets.js';
import {createAthensGrove} from './grove.js';
const TIER=__TIER__,ULTRA=TIER==='ultra',HD=TIER==='hd',LITE=TIER==='lite';
const out=document.getElementById('scene'),$=id=>document.getElementById(id),vec=(...args)=>new T.Vector3(...args),rad=Math.PI/180;
function pt(x,y,z){return [x*Math.cos(.225)-y*Math.sin(.225),x*Math.sin(.225)+y*Math.cos(.225),z+151.23]}
function hill(x,y,z,site=0){let [u,v,a]=[[-16,59,.216],[-122,24,.2],[-145.75,3.62,.2]][site];return [u+x*Math.cos(a)-y*Math.sin(a),v+x*Math.sin(a)+y*Math.cos(a),z+151.23]}
const er=hill,gate=(x,y,z)=>hill(x,y,z,1),nike=(x,y,z)=>hill(x,y,z,2);
let views=[
 ['卫城山巅','由西南门道辨认高地、祭祀空间与城下住宅。',[-295,-215,218],[-42,24,149],26.4],
 ['全城鸟瞰','从西南望向全城，辨认高地、广场、城门和穿过下城的河流。',[-615,-1047,1111],[-91,224,70],55],
 ['帕特农','短边八柱，长边十七柱。观察柱身收分和横梁与山花的层次。',[72,-49,170],[7,-1,157.7],32],
 ['女像柱廊','南侧女像柱支承檐部。人物、配色与衣纹为概括示意。',[-7,31,157],[-20,52,154.8],33],
 ['古代广场','沿广场西缘寻找柱廊与议事厅。打开标注，可看节庆大道和水道的推定走向。',[-135,220,210],[-359,438,65],42],
 ['市集','找到市场、手工业品与通行空间。摊位和人物的位置为情境设计。',[-328,379.6,64.3],[-297,384,63.75],53],
 ['柱廊与议事','公共事务与日常交易为何集中在同一片开敞空间旁？',[-294,394,80],[-431,436,73],36],
 ['民居','从院落观察房间入口、檐下空间与取水器物。',[-110,341,81],[-127,363,63.8],39],
 ['南坡剧场','三面木席围着夯土歌舞场，台阶把座区分开。近处的长屋是舞台布景和更衣用的台屋。',[106,-281,154],[17,-112,111],39],
 ['读图','上北下南。观察卫城、市场和河道的位置。后期东墙为分期叠加，扩建区留空。',[-35,193,2640],[-35,194,62],48],
 ['院内手艺','找出织机下的坠砣和井口的提绳。坐姿织作与提水动作是教学示意。',[-121.2,362.75,64.55],[-127.9,361.95,62.92],55],
 ['山下望卫城','从广场上空望向卫城，沿山脊辨认山门、武装雅典娜和帕特农。',[-302,449,149],[-34,36,135],25],
 ['东南取水处','观察中厅两侧的水池和汲水陶罐。布局参考早期泉屋，狮首出水和人物活动为教学推想。',[-257.45,281.45,65.23],[-252.22,278.87,63.32],50.7],
 ['公民集会','普尼克斯山的集会空间与广场议事厅有何区别？山坡与讲台为概括复原。',[-694,-123,182],[-612,11,103],38],
 ['巷口','从低矮的住宅外墙和相邻门户观察街巷尺度。',[-114.8,354.55,64.52],[-131.6,354.5,64.18],58],
 ['山门西坡','本景用全宽石阶示意登山路线。约前400年建成的是宽坡，规划中的石阶未建成。',[-253,-37,166],[-161,18,150],35],
 ['西门廊','中央通道对着卫城内部。远处武装雅典娜为现代示意造型。',[-172.3,12.3,149],[-120,23,155.4],33],
 ['东山花','雅典娜诞生。两端的马群象征日升月落，顶端是棕榈叶与莨苕叶组合的石饰。',pt(58,-.36,17.07),pt(34.5,0,17.12),45.1],
 ['西山花','雅典娜与波塞冬争夺阿提卡。中间橄榄树、两侧车马和金属附件采用推想复原。',pt(-57,.36,17.41),pt(-34.5,0,17.19),46.9],
 ['柱廊内','沿南廊仰看侧光下的柱槽、柱头与檐部，寻找格状天花。内层浮雕可在 23 近看。',[25.351,-6.149,154.43],[18.798,-10.419,159.03],56],
 ['东门前','八柱外廊之后还有六柱门廊。比较进深和檐下光照。',pt(48,-3.85,3.8),pt(26,0,7.9),55],
 ['神庙与城','在低处观察神庙的体量、台阶和东侧祭祀空间。',pt(62,-31,5.39),pt(9,-1,8.76),39],
 ['檐下彩饰','仰看格状石天花和内层浮雕。行列概括了节庆题材，具体设色属推测。',pt(32.1,-4.5,9.8),pt(29.18,-3.69,12.64),66],
 ['南廊六像','六尊少女像支撑南廊。看两组承重腿与前伸膝的差别。',er(-3.68,-18.32,3.9),er(-7.15,-9.06,2.842),36],
 ['发辫与衣褶','观察下垂的衣纹、肩前发绺和浅盘。手臂依据古代复制品推演。',er(-7.11,-12.18,3.66),er(-8.08,-9.892,3.377),39],
 ['北廊','四根正面柱和两根侧柱围合，门框与凹格天花有雕刻装饰。',er(2.23,28.61,7.42),er(-5.66,9.29,2.116),43],
 ['厄瑞克忒翁','东廊面向卫城上层。观察前后标高与南、北门廊的差异。',[8.417,43.37,153.43],[-16.227,55.367,155.53],46],
 ['胜利神庙','山门西南的高台上，两端各有四根爱奥尼亚柱。',[-156.467,-7.94,156.63],[-145.162,3.739,156.03],40],
 ['山门五道','从西侧观察山门横墙的五处通道。中央门洞最宽。',gate(-11.68,-.23,2.46),gate(2.45,0,3.39),60],
 ['登山行人','对照人的身高看连续长阶与休息平台。全宽台阶及行人站位为教学示意。',gate(-33.44,-.91,-.94),gate(-27.64,3.39,.52),46],
 ['门内回望','由卫城向西看，门洞、柱列和两侧翼廊如何引导通行？',gate(33.21,7.56,6.194),gate(2,0,5.536),39],
 ['发辫背面','粗辫沿后颈下垂，增加头颈与肩背间的石材厚度。',er(-5.39,-7.079,3.836),er(-6.204,-9.77,3.528),39],
 ['武装雅典娜','原青铜像已失。观察盔冠、长矛与盾牌。浅色衣甲、卷涡和台座均为现代创作。',[-96.66,26.71,157.183],[-80,33,157.45],47.5],
 ['胜利女神浮雕','护栏南面。整理凉鞋、牵牛、装饰战利品的母题来自残片，板序和缺损部位经过推演。',[-145.426,-4.120,153.01],[-145.991,-1.888,152.86],30.8],
 ['城北河道','艾里达奈斯河流经市场北侧。河宽、明暗渠和过水设施均为示意，水量随季节变化。',[-323,444,137],[-205,530,62],42],
 ['东部增墙','位置依教材画出。东墙属后期叠加，扩建区不补建筑。宙斯神庙在古典场景中只示未完工场址。',[1456,-627,765],[791,254,71],48],
 ['西坡坡脚','四段长阶接入山门前的平台。全宽石阶为教学示意，古典时期由宽坡登山。',[-246,-20,137],[-189,10,139],45],
 ['泉屋与广场','从广场进入泉屋中厅，可走向两侧水池。立面、檐饰和器具为推想。',[-254.588,296.819,67.29],[-257.92,279.84,64.6],42]
];
const vert='attribute float ambientOcc;varying float ao;varying vec2 tuv;varying vec3 wp;varying vec3 lp;varying vec4 paint;attribute vec4 pig;void main(){ao=ambientOcc;lp=position;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);wp=w.xyz;paint=pig;tuv=vec2(0.);if(pig.w>8.5&&pig.w<12.5){float f=pig.w-9.;tuv=vec2(step(.5,f)*(1.-step(2.5,f)),step(1.5,f));paint.a=9.;}gl_Position=projectionMatrix*viewMatrix*w;}';
const frag=/* glsl */`
varying float ao;varying vec2 tuv;varying vec3 wp,lp;varying vec4 paint;uniform sampler2D sprig;
uniform highp sampler3D oracle,eLux,pLux;
uniform sampler2D marbleMap,surface,patterns,grit,plots;uniform vec2 contactLayers;uniform vec3 visibleLayers;uniform vec3 selector;uniform float spacing;
uniform vec3 sun,air,sunRGB;uniform sampler2D grain,shadowM,shadowF;
uniform mat4 wide,localM;uniform float haze,micro,season,focusRange,px;
float shadow(sampler2D sm,mat4 mat,vec3 p,float stepSize,float bias){
 vec3 q=(mat*vec4(p,1.)).xyz*.5+.5;
 vec2 f=fract(q.xy/stepSize-.5);vec2 a=q.xy-f*stepSize;
 float z=q.z-bias;vec2 h=vec2(stepSize,0.);
 return mix(mix(step(z,texture2D(sm,a).r),step(z,texture2D(sm,a+h.xy).r),f.x),mix(step(z,texture2D(sm,a+h.yx).r),step(z,texture2D(sm,a+h.xx).r),f.x),f.y);
}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec3 fn=normalize(cross(dFdx(wp),dFdy(wp))),lv=normalize(cross(dFdx(lp),dFdy(lp)));
 float ds=length(wp-cameraPosition);float t=floor(paint.a+.5);
 vec3 color=paint.rgb/255.;
 if(t==9.){
  vec4 sprout=texture2D(sprig,tuv,-.17);
  if(sprout.a<mix(.39,.187,smoothstep(22.,139.,ds)))discard;
  color*=sprout.rgb*1.34;
 }
 vec3 n=abs(fn);
 vec2 uv=n.z>.65?wp.xy:vec2(n.x>n.y?wp.y:wp.x,wp.z);
 vec3 noise=texture2D(grain,uv*.064).rgb;
 float medium=texture2D(grain,uv*.006).g;
 float grainy=texture2D(grain,uv*.79).b;
 float lump=texture2D(grain,uv*.206).r;
 float dirt=1.+.204*(noise.r-.5)+.164*(medium-.5)+.15*(grainy-.5)+.135*(lump-.5);
 if(t==6.){
  vec3 land=texture2D(grain,wp.xy*.00091).rgb;
  color*=.91+.19*land.y+.135*(noise.g-.5);dirt+=.247*(land.r-.5);
  if(distance(paint.rgb,vec3(179.,158.,116.))<.7){
   float grasses=.52*land.r+.34*texture2D(grain,wp.xy*.0026).r+.14*noise.r;
   float canopy=smoothstep(.27,.738,grasses)*smoothstep(.59,.955,n.z);
   float contrast=texture2D(grain,wp.xy*.0145).g;
   color=mix(color*vec3(1.005,.959,.91),vec3(.386,.458,.211),canopy*.958);
   color*=.969+.099*contrast;
   vec2 mp=wp.xy/3072.+.5;
   vec3 landuse=texture2D(surface,clamp(mp+vec2(noise.g-.5,lump-.5)*.00094,.0001,.9999)).rgb*visibleLayers;
   float compact=smoothstep(.06,.891,landuse.r+(.21*noise.b-.097));
   vec3 earth=mix(vec3(.536,.423,.301),vec3(.753,.664,.512),.51*medium+.32*noise.g+.17*lump);
   float shoulder=smoothstep(.096,.846,landuse.g);
   vec3 dry=mix(color,earth,.74*compact);
   dry=mix(dry,vec3(.68,.551,.391),shoulder*.46);
   vec3 sedge=mix(vec3(.353,.392,.215),vec3(.546,.524,.307),noise.g);
   color=mix(dry,sedge,smoothstep(.03,.77,landuse.b)*.91);
   // Limestone dust and dry orchard ground visible between houses at high altitude.
   float aerial=smoothstep(438.,1860.,cameraPosition.z);
   vec3 highGround=vec3(.734,.658,.49)*mix(vec3(1.,.98,.938),vec3(.648,.765,.577),smoothstep(.323,.801,land.x*.54+.33*texture2D(grain,wp.xy*.0026).r+.13*noise.r));
   color=mix(color,highGround+vec3(.036,.048,.058),aerial*.46);
   color=mix(color,vec3(.633,.555,.391),.122*(1.-aerial)*(1.-compact));

   // Drier, bleached parcels and planted strips outside the circuit only.
   vec2 fuv=mp+vec2(land.g-.5,land.b-.5)*.0061;
   float parcel=texture2D(plots,clamp(fuv,.0002,.9998)).r;
   float edgeFalloff=1.-smoothstep(.444,.499,max(abs(mp.x-.5),abs(mp.y-.5)));
   float openField=edgeFalloff*smoothstep(.018,.18,parcel)*smoothstep(.889,.987,n.z)*(1.-smoothstep(96.,214.,wp.z))*(1.-compact)*(1.-shoulder);
   vec3 crop=mix(vec3(.397,.473,.258),vec3(.806,.683,.417),parcel);
   color=mix(color,crop,.51*openField);
   dirt*=1.+aerial*clamp(.34*dot(fn.xy,sun.xy),-.18,.16);
   dirt*=1.+.067*openField*(noise.g+medium-1.);
   float drift=smoothstep(.24,.86,texture2D(grain,wp.xy*.0052).r+.136*lump);
   dirt*=.924+.107*drift+.053*grainy;
   if(ds<147.)fn=normalize(fn+vec3(texture2D(grain,wp.xy*.87).rg-.5,0.)*.23*(1.-smoothstep(18.,147.,ds)));
  }
  color*=.9+.1*n.z;
 }
 if(t>0.9&&t<3.1){
  if(t==2.){
    float damp=1.-smoothstep(.08,.55+.33*medium+.25*grainy,lp.z);
    float stain=texture2D(grain,vec2(uv.x*.43,uv.y*.047)).g;
    dirt=(.95+.12*stain+.092*(noise.b-.5)+.71*(dirt-1.))*(1.-damp*.21);
    color=mix(color,vec3(.79,.682,.546),.036);
  }
  if(t==3.||t==1.&&n.z>.85){
   vec2 p=uv*(t==3.?vec2(.96,2.1):vec2(.71,.96));
   p.x+=floor(p.y)*.533;
   vec2 v=abs(fract(p)-.5);
   float line=1.-smoothstep(.476,.50,max(v.x,v.y));
   float tile=hash(floor(p));
   dirt*=1.+((line-1.)*.36+(tile-.5)*.117)*(1.-smoothstep(.02,.45,fwidth(p.y)));
  }
 }
 if(t==4.){
  vec2 a=abs(lv.y)>abs(lv.x)?lp.xy:lp.yx;
  vec2 co=a*vec2(2.26,2.39);
  float lod=1.-smoothstep(.13,.87,max(fwidth(co.x),fwidth(co.y)));
  float line=abs(fract(co.x)-.5), seam=fract(co.y);
  float barrel=exp(-185.*(line-.46)*(line-.46));
  float tile=hash(floor(co));
  float patina=texture2D(grain,uv*.034).g;
  dirt=mix(1.,dirt,.63);
  dirt*=1.+lod*(.077*sin(6.283*co.x)+.066*barrel+.065*seam-.105*(1.-smoothstep(.0,.074,seam))+.14*(tile-.5));
  if(color.r-color.b>.21){
   color*=vec3(.987,.986,.994)*(.947+.105*patina);
   fn=normalize(fn+(abs(lv.y)>abs(lv.x)?vec3(1.,.1,.0):vec3(.1,1.,.0))*.29*lod*sin(6.283*co.x));
  }
 }
 if(t==5.)dirt*=.74+.48*texture2D(grain,uv*vec2(.13,.92)).g;
 if(t==7.){
   vec3 foliage=texture2D(grain,vec2(wp.x+wp.y*.716,wp.z+.73*wp.y-.17*wp.x)*.269).rgb;
   float leaves=.26*noise.r+.31*foliage.r+.43*foliage.b;
   if(ds<112.&&leaves<.393-.118*smoothstep(31.,112.,ds))discard;
   color=mix(color,vec3(.36,.414,.229),.3)*(.48+.86*noise.g); dirt+=.49*(grainy-.5)+.8*(leaves-.47);
 }
 if(t==6.&&n.z>.95){
  float market=1.-smoothstep(1.+.12*noise.g,1.22,length((wp.xy-vec2(-313.,430.))/vec2(105.,132.)));
  if(abs(wp.z-62.)<.02){
   float path=1.-smoothstep(2.,6.+noise.r,abs(wp.y-381.-sin(wp.x*.18)));
   color=mix(color,mix(vec3(.753,.64,.478),vec3(.81,.698,.527),path),market);
   dirt=mix(dirt,1.+.22*(noise.g-.5)+.11*(grainy-.5)+.149*(lump-.5)+.12*(medium-.5),market);
  }
  if(abs(wp.z-151.23)<.016&&length(wp.xy)<195.){
   vec3 gravel=texture2D(marbleMap,wp.xy*.173).rgb;
   float wear=1.-smoothstep(1.6,4.12,abs(wp.y-27.-5.*sin(wp.x*.075))+.97*noise.b);
   float streaks=texture2D(grain,vec2(wp.x*.031,wp.y*.095-wp.x*.031)).r;
   float outcrop=smoothstep(.635,.763,.241*noise.b+.232*lump+.455*streaks+.174*grainy)*(1.-wear);
   fn=normalize(fn+vec3(gravel.xy-.502,0.)*(1.075+.475*outcrop));
   color=mix(vec3(.668,.539,.394),vec3(.859,.755,.582),.46*medium+.35*noise.r+.19*wear);
   color=mix(color,vec3(.683,.638,.567),outcrop);
   dirt=1.+.138*(noise.r-.5)+.281*(lump-.5)+.239*(grainy-.5)+.24*(gravel.b-.555);
  }
 }
 if(t==6.&&n.z<.99&&wp.z>96.&&length(wp.xy)<250.){
  float exposed=(1.-smoothstep(.6,.99,n.z))*smoothstep(96.,118.,wp.z)*(1.-smoothstep(215.,250.,length(wp.xy)));
  float layer=texture2D(grain,vec2((wp.x+wp.y*.815)*.0073,wp.z*.128+.057*medium-.011*wp.x)).r;
  color=mix(color,mix(vec3(.494,.422,.344),vec3(.731,.657,.527),noise.g*.54+.46*layer),exposed);
  dirt*=mix(1.,.776+.44*layer+.172*(grainy-.5),exposed);
 }
 if(t==6.&&distance(paint.rgb,vec3(200.,170.,129.))<.7){
  float square=1.-smoothstep(142.,220.,length(wp.xy-vec2(-310.,430.)));
  color=mix(vec3(.802,.681,.505),vec3(.854,.736,.566),square*.86);
  dirt=1.+.164*(noise.r-.5)+.157*(grainy-.5)+.073*(lump-.5);
 }
 if(t==6.&&abs(wp.z-62.)<.022){
  vec2 lane=wp.xy-vec2(-127.5,354.07);
  float worn=(1.-smoothstep(1.3,2.65+.88*noise.r,abs(lane.y-.097*lane.x)))*(1.-smoothstep(12.,20.,abs(lane.x)));
  color=mix(color,vec3(.761,.631,.473),worn);
 }
 // Layered metric materials. Road masks respect the fork and fade beyond the inner districts.
 if(t==6.&&n.z>.48){
   vec2 maskUV=(wp.xy-vec2(-160.,165.))/819.2+.5;
   float inMap=1.-smoothstep(.483,.5,max(abs(maskUV.x-.5),abs(maskUV.y-.5)));
   vec3 pat=texture2D(patterns,clamp(maskUV,.001,.999)).rgb*inMap;
   float local=1.-smoothstep(290.,730.,ds);
   float contact=mix(1.,contactLayers.x,float(wp.z<80.||wp.z>149.));
   if(wp.x< -277.&&wp.y>365.&&wp.y<465.)contact=contactLayers.y;
   float stones=0.,rubble=.40,shadowFoot=pat.b*contact;
   bool road=distance(paint.rgb,vec3(200.,170.,129.))<.7;
   bool agora=abs(wp.z-62.)<.032&&wp.y>260.&&wp.x< -207.;
   bool topSite=abs(wp.z-151.23)<.03&&length(wp.xy)<195.;
   if(road){
    float toe=(1.-smoothstep(7.,14.,distance(wp.xy,vec2(-221.,4.))));
    float shoulder=(1.-smoothstep(.163,.34,pat.r+.04*(noise.r-.5)))*inMap;
    float edgeStone=(1.-smoothstep(.031,.085,abs(pat.r-.154)))*inMap;
    float printBand=1.-smoothstep(.027,.09,abs(pat.r-.65+.094*(lump-.5)+.068*(medium-.5)));
    float gritEdge=shoulder*(.42+.58*medium);
    color*=1.+.097*printBand-.24*gritEdge;
    color=mix(color,vec3(.656,.565,.449),edgeStone*.84);
    stones=edgeStone*(1.-toe); rubble=.34+.91*shoulder*(1.-toe*.38)+.18*toe;
    color=mix(color,vec3(.765,.647,.493),toe*(.56+.29*medium));
   }else if(agora||topSite){
    float worn=smoothstep(.033,.329,pat.g)*(1.-smoothstep(.5,.72,pat.g));
    float ribbon=smoothstep(.08,.47,pat.r)*visibleLayers.y;
    stones=smoothstep(.63,.826,pat.g+.039*(lump-.5));
    vec3 compact=topSite?vec3(.878,.785,.636):vec3(.81,.697,.54);
    color=mix(color,compact,.62*max(ribbon,worn));
    dirt*=1.+.165*(medium-.5)+.086*(lump-.5)-.118*shadowFoot;
    rubble=.57+smoothstep(.515,.747,.58*noise.g+.42*medium)*.51-.39*worn;
   }else if(wp.z>78.&&wp.z<150.&&length(wp.xy)<242.){
    float ledge=smoothstep(.59,.82,medium*.44+.23*lump+.33*noise.r+.18*pat.b);
    color=mix(color,vec3(.654,.567,.43),ledge*.76);
    rubble+=ledge*.84;
   }
   if(stones>.002){
    float angle=topSite?.225:(wp.y>404.?1.434:wp.y>355.?.012:wp.y>280.?-.041:0.);
    vec2 q=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*wp.xy;
    if(road)q*=2.25;
    q/=vec2(1.246,.73);
    float vwidth=max(fwidth(q.x),fwidth(q.y));
    q.x+=.52*floor(q.y)+.21*hash(vec2(floor(q.y),1.));
    float cut=hash(floor(q));
    vec2 df=abs(fract(q)-.5);
    float joint=smoothstep(.468,.5,max(df.x,df.y));
    float nearby=1.-smoothstep(.22,1.11,vwidth);
    vec3 blocks=mix(vec3(.628,.545,.443),vec3(.867,.818,.715),.48+.19*(medium-.5)+(.26+.34*nearby)*(cut-.5));
    color=mix(color,blocks*(1.-joint*nearby*.39),stones*.94);
    dirt=mix(dirt,1.+.112*(lump-.47)+.14*(grainy-.54),.65*stones);
   }
   if(ds<138.){
    vec3 chips=texture2D(grit,wp.xy*.2).rgb-.502;
    vec3 flint=texture2D(grit,mat2(.123,.078,-.078,.123)*wp.xy+.43).rgb-.502;
    float amount=(1.-smoothstep(43.,138.,ds))*rubble*(1.-.86*stones);
    chips+=flint*.69;
    dirt*=1.+amount*chips.z*1.44;
    fn=normalize(fn+vec3(chips.xy*amount*.73,0.));
   }
   dirt*=1.-.39*shadowFoot*local;
 }
 if(t==22.){
   vec3 mineral=texture2D(marbleMap,lp.xy*.314).rgb;
   float wear=.66+.17*cos(lp.y*1.72)+.17*noise.b;
   dirt=1.+.089*(medium-.5)+.104*(mineral.b-.51)+.082*(lump-.5)+.074*(noise.g-.5);
   if(n.z>.81){fn=normalize(fn+vec3(mineral.xy-.502,0.)*.38);dirt+=.072*(wear-.59);}
 }
 if(t==23.){
   float lip=smoothstep(-.21,.63,lp.z);
   dirt*=.58+.43*lip+.096*grainy+.135*(noise.g-.5);
   color=mix(color,vec3(.686,.582,.478),.26);
 }
 if(t==24.){
   vec2 board=abs(lp.x)<14.74+.592*lp.y?lp.xy:vec2(lp.y,abs(lp.x)+.356*lp.y);
   float a=board.y;
   float cut=board.x*.36+floor(lp.z*2.995)*.59;
   vec2 uvB=board*vec2(.093,1.57);
   float growth=texture2D(grain,uvB).g;
   float grainL=sin(89.*a+15.*growth+3.15*noise.r);
   float seams=smoothstep(.491,.499,abs(fract(cut)-.5));
   float nearB=1.-smoothstep(18.,102.,ds);
   dirt=(.796+.369*growth+.137*(hash(vec2(floor(cut),2.))-.5))*(1.+nearB*(.071*grainL-.47*seams));
 }
 if(t==8.){
  float u=wp.x*.83+wp.y*.59;
  vec2 planes=vec2(u,wp.z-.044*wp.x+.55*medium);
  vec3 rock=texture2D(grain,planes*vec2(.014,.052)).rgb;
  float lines=texture2D(grain,planes*vec2(.038,.31)).r;
  float joint=smoothstep(.31,.58,texture2D(grain,planes*vec2(.07,.018)).r);
  color=mix(vec3(.478,.416,.381),vec3(.756,.675,.56),.18+.59*medium+.18*joint);
  color*=.89+.18*rock.b;
  dirt=(.68+.28*rock.r+.18*lines+.16*noise.r+.085*(lump-.5))*(.875+.125*joint);
  dirt*=1.-.21*smoothstep(.73,.86,lines);
 }
 // Splash-darkened stone close to the waterline. Limit to the two basins.
 if(abs(wp.z-62.39)<.31&&abs(wp.x+258.)<11.&&abs(wp.y-280.)<6.&&t<19.5&&n.z<.91){
   vec2 r=mat2(.98384,.17903,-.17903,.98384)*(wp.xy-vec2(-257.92,279.84));
   if(abs(r.x)>5.24&&abs(r.x)<8.7&&abs(r.y)<2.86){
    float wet=1.-smoothstep(62.335,62.435+.095*grainy+.061*lump,wp.z);
    color=mix(color,vec3(.254,.293,.176),wet*grainy*.45);dirt*=1.-.28*wet;
   }
 }
 // Natural offsets in the visible wall blocks, excluding the fluted columns.
 if(t==13.&&n.z<.19&&wp.z>150.&&wp.z<166.){
   vec2 rel=mat2(.974794,-.223106,.223106,.974794)*wp.xy;
   float cavity=1.-smoothstep(12.,13.1,abs(rel.y));
   float isWall=max(cavity*(1.-smoothstep(27.,28.,abs(rel.x))),1.-smoothstep(8.,11.,distance(wp.xy,vec2(-16.,59.))));
   vec2 coords=vec2(abs(fn.x)>.57?rel.y:rel.x,wp.z-151.23);
   coords*=vec2(.58,1.96);coords.x+=floor(coords.y)*.51;
   color*=1.+isWall*.093*(hash(floor(coords))-.5);
 }
 vec3 macro=fn;
 float rough=.78;
 if(t>=13.&&t<17.){
  vec2 tex=uv*.181+paint.rb*.041;
  vec3 cryst=texture2D(marbleMap,tex).rgb;
  vec2 slopes=(cryst.xy-.502)*.448;
  vec3 normalShift=n.z>.65?vec3(slopes,0.):n.x>n.y?vec3(0.,slopes):vec3(slopes.x,0.,slopes.y);
  fn=normalize(macro+normalShift*(t==16.?.48:1.));
  color*=vec3(1.0,.998,.988)+vec3(.106,.187,.229)*(cryst.z-.553);
  dirt=mix(1.,dirt,.58)+.119*(cryst.z-.57);
  rough=t==16.?.23:.53+.25*(cryst.z-.55);
 }
 float l=max(0.,dot(fn,sun));
 vec3 pos=wp+macro*(.29+.39*(1.-l));
 // A 2048-wide shadow covers 1.52 m per texel. Adjust only the coarse
 // cascade, leaving the full-resolution camera and local shadows intact.
 float footprint=max(3120./px-.61,0.);
 float sh=shadow(shadowM,wide,pos,1./px,.000054+footprint*(.000053+.00016*(1.-l)));
 vec3 bs=(wide*vec4(wp,1.)).xyz;
 sh=mix(sh,1.,smoothstep(.96,.999,max(abs(bs.x),abs(bs.y))));
 vec3 q=(localM*vec4(wp,1.)).xyz;float fade=smoothstep(.86,.99,max(abs(q.x),abs(q.y)));
 if(fade<1.){
   float delta=min(.36,spacing*(.67+1.43*(1.-l)));
   vec3 samplePos=wp+macro*delta;
   float bias=min(.000124,.00000073+spacing*(.000109+.000257*(1.-l)));
   float fineShadow=shadow(shadowF,localM,samplePos,1./micro,bias);
   if(ds<60.&&fade<.98){

     // Twelve fixed, paired offsets in the light plane avoid noise during a pan.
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
   sh=mix(fineShadow,sh,fade);
 }
 if(t==7.||t==9.)sh=.143+.857*sh;
 if(t==7.)l=.326+.374*l;
 if(t==9.)l=.34+.53*abs(dot(fn,sun));
 vec3 amb=mix(vec3(.19,.125,.09),vec3(.325,.443,.71),.55+.45*fn.z);
 amb*=mix(vec3(1.),vec3(.86,.74,.79),selector.y);
 amb*=mix(vec3(1.),vec3(1.04,1.09,1.06),selector.z);
 vec3 lighting=amb*(.69+.17*sh)*ao+sunRGB*sh*(.054+1.28*l);
 vec3 spec=vec3(0.);
 if(abs(wp.x)<48.&&abs(wp.y)<36.&&abs(wp.z-161.)<13.){
  vec3 rel=wp+macro*.29-vec3(0.,0.,151.23);
  vec3 p=vec3(mat2(.974794,-.223106,.223106,.974794)*rel.xy,rel.z);
  vec3 u=(p+vec3(42.,22.,.5))/vec3(84.,44.,24.);
  vec3 blend=smoothstep(vec3(.0),vec3(.085,.12,.055),min(u,1.-u));
  float fadeGI=blend.x*blend.y*blend.z;
  vec4 gi=texture(oracle,u);
  float reflectance=dot(gi.gba,selector);
  vec3 reflected=vec3( .311,.278,.244)*(.36+.25*gi.r+.24*sh)+sunRGB*vec3(.598,.541,.476)*reflectance*(1.1-.38*fn.z);
  vec3 skyL=vec3(.172,.252,.409)*gi.r*(.93+.59*fn.z);
  vec3 sol=sunRGB*sh*(.016+1.011*l);
  lighting=mix(lighting,(reflected+skyL)*ao+sol,fadeGI);
 }
 if(wp.z>143.&&wp.z<169.&&wp.x<12.&&wp.y> -16.&&wp.y<90.){
 bool gate=wp.x< -70.;
 vec3 rel=wp+macro*(gate?.226:.163)-(gate?vec3(-122.,24.,151.23):vec3(-16.,59.,151.23));
 float ang=gate?.2:.216;
 vec3 coord=vec3(mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*rel.xy,rel.z);
 vec3 uv3=gate?(coord+vec3(40.,30.,6.))/vec3(68.,60.,23.):(coord+vec3(24.,19.,4.))/vec3(45.,42.,19.);
 vec3 overlap=smoothstep(vec3(0.),vec3(.099,.104,.06),min(uv3,1.-uv3));
 float g=overlap.x*overlap.y*overlap.z;
 if(g>.001){vec4 gi=gate?texture(pLux,uv3):texture(eLux,uv3); float bounce=dot(gi.gba,selector);
 vec3 refl=vec3(.311,.278,.244)*(.36+.25*gi.r+.24*sh)+sunRGB*vec3(.598,.541,.476)*bounce*(1.1-.38*fn.z);
 vec3 skyL=vec3(.172,.252,.409)*gi.r*(.93+.59*fn.z);
 lighting=mix(lighting,(refl+skyL)*ao+sunRGB*sh*(.016+1.011*l)+(gate?vec3(.055,.052,.048)*(1.-gi.r):vec3(.0)),g);}
 }
 if(t==22.)lighting+=vec3(.115,.093,.069)*(1.-sh);
 if(t==8.){
   lighting+=vec3(.194,.121,.065)*(1.-sh)*vec3(1.,.96,.83);
 }
 if(wp.z>148.&&wp.z<151.3&&length(wp.xy-vec2(-17.,69.))<8.3)
   lighting+=vec3(.132,.103,.072)*(1.-sh)*ao*(1.-smoothstep(5.,8.3,length(wp.xy-vec2(-17.,69.))));
 float room=1.-smoothstep(.83,1.,length(vec2((wp.x+257.9)/12.3,(wp.y-279.8)/5.8)));
 lighting+=room*vec3(.129,.118,.099)*ao*(1.-sh)*smoothstep(60.,62.,wp.z)*(1.-smoothstep(65.5,67.5,wp.z));
 // Indirect sky and marble bounce on the deep, north-western pediment recess.
 if(abs(wp.z-169.)<4.1&&t>=13.&&t<=15.){
   vec2 localTemple=mat2(.974794,-.223106,.223106,.974794)*wp.xy;
   float fill=(1.-smoothstep(1.2,2.8,abs(abs(localTemple.x)-34.57)))*smoothstep(166.37,166.8,wp.z);
   lighting+=vec3(.148,.156,.184)*fill*ao*(1.-sh*.89);
 }
 vec3 V=normalize(cameraPosition-wp);
 vec3 wh=normalize(sun+V);
 float fres=pow(1.-clamp(dot(fn,V),0.,1.),4.);
 float gloss=pow(max(.0,dot(wh,fn)),mix(157.,18.,rough));
 float sky=max(.0,reflect(-V,fn).z);
 if(t==19.||t==16.){
   float ox=smoothstep(.61,.785,.53*noise.g+.36*lump+.11*medium);
   vec3 bronze=mix(color*vec3(1.19,1.077,.94),vec3(.248,.349,.297),ox*.53);
   color=bronze*(.93+.265*grainy);
   float hot=pow(max(.0,dot(wh,fn)),mix(101.,42.,noise.b));
   spec=(vec3(.98,.734,.427)*sunRGB*hot*sh*(1.36-.73*ox)+vec3(.50,.396,.244)*(.57*sky*sky+.64*fres)*ao)*(t==16.?.87:1.);
 }else if(t>=13.||t==1.||t==3.){
   if(t>=13.)dirt*=.982+.035*noise.b;
   spec=vec3(.054,.072,.097)*fres*ao+sunRGB*sh*gloss*(t>=13.?.095:.037);
 }
 if(t==20.||t==21.){
   vec3 wave=texture2D(grain,wp.xy*vec2(.25,1.13)).rgb-.5;
   float ripple=sin(31.*wp.y+8.*wp.x+7.*wave.r)*.034;
   vec3 wn=normalize(fn+vec3(wave.r*.185,wave.g*.276+1.48*ripple,.0));
   float fr=.036+.89*pow(1.-max(.0,dot(V,wn)),3.);
   vec3 reflectedSky=mix(air,vec3(.33,.54,.716),clamp(reflect(-V,wn).z,0.,1.));
   vec3 deep=mix(vec3(.084,.281,.293),vec3(.248,.494,.481),.63*medium+.37*noise.r);
   if(t==20.&&length(wp.xy-vec2(-256.,285.))>18.)deep=mix(deep,vec3(.173,.347,.318),.505);
   if(t==21.)deep=mix(vec3(.507,.693,.672),vec3(.865,.918,.904),grainy);
   color=mix(deep,reflectedSky,(t==20.?.103:.23)+.48*fr);
   lighting=mix(vec3(.54,.634,.73),vec3(1.16,1.2,1.23),sh);
   dirt=1.+.095*wave.b;
   spec=sh*sunRGB*pow(max(0.,dot(wh,wn)),152.)*1.65+vec3(.045,.072,.09)*fr;
 }
 if(t==7.||t==9.){
   color=mix(color,vec3(.324,.459,.168),.087);
   color*=vec3(.991,1.028,.944);
   lighting+=vec3(.084,.102,.072)*sh*pow(max(0.,dot(-V,sun)),2.);
 }
 // R04 response for stone, plaster, soil and foliage. Keep local occlusion and separate metals.
 vec3 lit=max(vec3(.0),color*dirt)*sqrt(max(vec3(0.),lighting))+spec;
 if(t>=13.&&t<16.){
  lit-=.576*max(vec3(0.),lit-.808);
  lit*=1.-.062*(1.-smoothstep(5.,54.,ds))*(1.-sh);
 }
 lit=pow(max(vec3(0.),lit),vec3(1.14))*1.035;
 if(t==16.||t==19.)lit=pow(max(vec3(.0001),pow(color*dirt,vec3(2.1))*lighting+spec),vec3(.49));
 float path=max(ds-max(0.,cameraPosition.z-190.)*.94,0.)/(1.+smoothstep(275.,860.,cameraPosition.z)*1.55);
 float fog=1.-exp(-haze*path*mix(.000312,.000718,smoothstep(725.,2260.,path)));
 vec3 airBase=mix(vec3(.726,.747,.735),vec3(.531,.656,.768),smoothstep(620.,1530.,path));
 vec3 atmosphere=mix(mix(airBase,vec3(.87,.641,.536),selector.y),air,smoothstep(1050.,9950.,path));
 gl_FragColor=vec4(mix(lit,atmosphere,clamp(fog,0.,1.)),1.);
}
`;
const post=`
varying vec2 uv0;
uniform sampler2D image0,dep,grain;
uniform vec3 sun,air,zenith;uniform vec2 stepUV,clip;
uniform mat4 inv,viewworld;uniform float aa,ss,sampleScale;
float distanceAt(vec2 p){float z=texture2D(dep,p).x;return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));}
void main(){
 vec2 u=uv0;float d=distanceAt(u);
 vec3 col=texture2D(image0,u).rgb;
 if(texture2D(dep,u).r>=1.){
  vec3 ray=normalize(mat3(viewworld)*(inv*vec4(u*2.-1.,1.,1.)).xyz);
  float dotS=max(dot(ray,sun),0.);float y=clamp(ray.z*1.7,0.,1.);
  float evening=1.-smoothstep(.287,.375,zenith.g);
  vec3 sky=mix(air,zenith,pow(max(y-.016,0.),.74-.12*evening));
  vec2 v=ray.xy/max(ray.z+.06,.02);
  // Low frequency advection, then two rotated cloud scales, in sky space.
  vec2 drift=texture2D(grain,mat2(.013,-.009,.009,.013)*v+.36).rg-.5;
  vec2 flow=v+drift*vec2(.48,.35);
  vec3 f=texture2D(grain,flow*vec2(.027,.042)).rgb;
  vec3 veil=texture2D(grain,mat2(.034,.051,-.051,.034)*flow+.38).rgb;
  float wisp=texture2D(grain,mat2(.122,-.088,.088,.122)*v+.23).b;
  float b=smoothstep(.602,.823,.72*f.r+.28*veil.r+.125*f.g+.116*wisp)*smoothstep(.0,.28,ray.z);
  vec3 cloud=mix(mix(vec3(1.,.984,.925),vec3(1.,.776,.696),evening),air,.28);
  cloud*=.952+.122*dotS+.055*(veil.g-.45);
  col=mix(sky,cloud,b*.65)+vec3(1.,.78,.51)*(.22*pow(dotS,12.)+.63*pow(dotS,450.));
 }else{
  float sum=0.;vec2 dx=vec2(stepUV.x,0.),dy=vec2(0.,stepUV.y);
  vec2 slope=vec2(dFdx(d),dFdy(d));
  float rand=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float m=min(42.,max(5.,(1.3+.008*d)/(d*stepUV.y)));
  for(int i=0;i<14;i++){
   float a=float(i)*2.399+rand*6.28;
   vec2 h=vec2(cos(a),sin(a))*(1.5+m*pow((float(i)+.3)/14.,1.7));
   vec2 off=floor(h+.5);float delta=d-distanceAt(u+off*stepUV);
   float world=max(length(off)*d*stepUV.y,.008);
   float k=delta+clamp(dot(slope,off),-world,world);
   sum+=smoothstep(.03,.6,k/world)*smoothstep(.0,.24,delta/world)*(1.-smoothstep(1.,4.,delta/(m*d*stepUV.y+.3)));
  }
  if(sampleScale>1.01){
   vec2 dxy=stepUV*.232*sampleScale;
   col=.28*col+.18*(texture2D(image0,u+dxy).rgb+texture2D(image0,u-dxy).rgb+texture2D(image0,u+vec2(-dxy.x,dxy.y)).rgb+texture2D(image0,u+vec2(dxy.x,-dxy.y)).rgb);
  }
  col*=1.-min(.34,ss*sum/14.)*(1.-smoothstep(24.,310.,d));
  vec3 adjacent=(texture2D(image0,u+dx).rgb+texture2D(image0,u-dx).rgb+texture2D(image0,u+dy).rgb+texture2D(image0,u-dy).rgb)*.25;
  col+=clamp((texture2D(image0,u).rgb-adjacent)*aa,-.04,.04);
 }
 gl_FragColor=vec4(clamp((col-.5)*1.06+.5,0.,1.),1.);
}
`;
let R,world,cam,ctrl,items=[],big,fine,focus,quad,pass,ground,stats={},ready=false,auto=false,mode=0,hide=false,moving=false,labels=false,shot=0,ultra=true,dense=true,period=0,frame=0;
const S=new T.Vector3(),A=vec(.789,.82,.822),make=(k,v)=>k[v],keep={homes:true,trees:true,life:true,roads:true,later:false,traces:false,river:true};
let pool,waterRAF=0,waterActive=true,waterPrev=0,lightU,fxU,ts=0,snap=null,grove=null;
// 试位新树与旧树排序用同一套有效距离（含高空/最高档/非实体档修正与远裁）。
function treeDist(p,c){
 let d=p.distanceTo(c.position);
 if(c.position.z>300)d*=.55;
 if(ultra)d*=.71;
 if(!dense)d*=1.52;
 return d;
}
function treeCull(p,c){
 if(!dense){let d=p.distanceTo(c.position);if(c.position.z>300)d*=.55;if(d>1510&&c.position.z<1230)return true}
 return false;
}
function uni(ob){return Object.fromEntries(Object.entries(ob).map(([k,value])=>[k,{value}]))}
function grainTexture(){
 const buf=new Uint8Array(512*512*4);let seed=400;
 function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 let noise=[];
 for(let k=0;k<8;k++){let n=4<<k;noise.push(Float32Array.from({length:n*n},rnd))}
 for(let i=0;i<512*512;i++){
  let x=i%512,y=i>>9,r=0,g=0,b=0;
  for(let j=0;j<8;j++){
   let n=4<<j,X=x*n/512,Y=y*n/512,u=X|0,v=Y|0,x1=X-u,y1=Y-v;
   x1=x1*x1*(3-2*x1);y1=y1*y1*(3-2*y1);
   let z=noise[j],h=(a,b)=>z[(b%n)*n+a%n];
   let f=(h(u,v)*(1-x1)+h(u+1,v)*x1)*(1-y1)+(h(u,v+1)*(1-x1)+h(u+1,v+1)*x1)*y1-.5;
   r+=f*.6*Math.pow(.7,j);g+=f*.37;b+=f*.066*j;
  }
  for(let [j,v]of [r,g,b].entries())buf[4*i+j]=Math.min(255,Math.max(0,127+v*255));buf[4*i+3]=255;
 }
 let t=new T.DataTexture(buf,512,512);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
function rt(w,n=0){return new T.WebGLRenderTarget(w,w,{depthTexture:new T.DepthTexture(w,w,T.UnsignedIntType),samples:n})}
function status(s){$('load').textContent=s}
let suspended=false,restored=false;
function offerAtlas(msg){
 const initial=Number(new URLSearchParams(location.hash.slice(1)).get('view'));
 const n=ready?shot+1:(Number.isInteger(initial)&&initial>0&&initial<=views.length?initial:1);
 if($('catalog').open)$('catalog').close();
 $('start').hidden=false;status(msg);
 const link=$('openAtlas');link.href='雅典_离线课堂图册_R10.1.html#view='+n;
 link.hidden=false;link.textContent='打开同目录图册 · '+String(n).padStart(2,'0')+' '+views[n-1][0]+' ↗';
 link.focus({preventScroll:true});
}
function setupRecovery(){
 out.addEventListener('webglcontextlost',e=>{
  e.preventDefault();suspended=true;stopSpin();
  cancelAnimationFrame(waterRAF);cancelAnimationFrame(frame);clearTimeout(refining);
  // Remove the previous renderer's dispose listeners while WebGL is lost.
  big?.dispose();fine?.dispose();ground?.dispose();pool?.release();
  offerAtlas(restored?'图形设备再次中断，可切换到课堂图册。':'图形设备暂时中断，正在等待浏览器恢复。也可切换到课堂图册。')
 });
 out.addEventListener('webglcontextrestored',()=>{
  if(restored||!ready)return;
  restored=true;suspended=false;
  try{
   if(ULTRA){$('quality').value='0';$('quality').onchange({target:$('quality')})}
   else{
    dense=false;
    big.setSize(Math.min(2048,big.width),Math.min(2048,big.height));fine.setSize(1024,1024);
    lightU.px.value=big.width;lightU.micro.value=fine.width;
    sun(period)
   }
   if(R.getContext().isContextLost()||R.getContext().getError())throw Error('GPU');
   $('start').hidden=true
  }catch{ suspended=true;offerAtlas('图形设备未能恢复，可切换到课堂图册。') }
 });
}
const V=T.Vector3;
async function start(){
 if(!out.getContext('webgl2',{powerPreference:'high-performance',preserveDrawingBuffer:true,alpha:false}))throw Error('WebGL 2 不可用');
 status('正在展开古城与建筑…');
 const buf=await unpack('data');
 let len=new DataView(buf).getUint32(0,true),db=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len)));
 R=new T.WebGLRenderer({canvas:out,powerPreference:'high-performance',preserveDrawingBuffer:true,alpha:false});
 let gl=R.getContext(),ex=gl.getExtension('WEBGL_debug_renderer_info'),device=ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):'';
 ultra=ULTRA;dense=!LITE;stats.device=device;
 setupRecovery();
 // 树木升级素材与城市数据并行读取；失败只提示一次并保留原树。
 const groveReady=(ULTRA||HD)?loadGrove().then(g=>({grove:g,names:treeFiles()})).catch(e=>{console.warn('[新树] 模型读取失败，保留原树：'+(e&&e.message||e));return null}):null;
 world=new T.Scene();cam=new T.PerspectiveCamera(39,1,.2,15000);cam.up.set(0,0,1);ctrl=new OrbitControls(cam,out);
 ctrl.enableDamping=false;ctrl.minDistance=1.6;ctrl.maxDistance=3600;ctrl.maxPolarAngle=Math.PI*.591;ctrl.zoomSpeed=.86;ctrl.rotateSpeed=.54;ctrl.screenSpacePanning=false;
 let grain=grainTexture();await $('leaflet').decode();let sprig=new T.Texture($('leaflet'));sprig.needsUpdate=true;sprig.anisotropy=Math.min(12,R.capabilities.getMaxAnisotropy());depth.uniforms.sprig.value=sprig;big=rt(Math.min(R.capabilities.maxTextureSize,ULTRA?5120:2048));fine=rt(Math.min(R.capabilities.maxTextureSize,ULTRA?4096:HD?1536:1024));ground=rt(4,ULTRA?4:0);
 await $('mineral').decode();
 const marbleMap=new T.Texture($('mineral'));marbleMap.wrapS=marbleMap.wrapT=T.RepeatWrapping;marbleMap.anisotropy=Math.min(16,R.capabilities.getMaxAnisotropy());marbleMap.needsUpdate=true;
 const field=await unpack('gi');
 const oracle=new T.Data3DTexture(new Uint8Array(field),192,104,56);oracle.format=T.RGBAFormat;oracle.type=T.UnsignedByteType;oracle.minFilter=oracle.magFilter=T.LinearFilter;oracle.needsUpdate=true;
 async function unpack(id){
 try{
  let code=$(id).textContent.trim();$(id).remove();
  let bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(code):Uint8Array.from(atob(code),c=>c.charCodeAt(0));
  code=null;
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  bytes=null;
  return await new Response(stream).arrayBuffer();
 }catch(e){throw Error('无法解压内嵌资源 '+id+'。请检查文件是否完整，或更新浏览器。',{cause:e})}
 }
 async function volumeMap(id){const t=new T.Data3DTexture(new Uint8Array(await unpack(id)),152,128,52);
 t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
 const [eLux,pLux]=await Promise.all(['eLux','pLux'].map(volumeMap));
 await $('usage').decode();
 const surface=new T.Texture($('usage'));surface.needsUpdate=true;surface.anisotropy=4;
 const masks=await Promise.all(['patterns','grit','plots'].map(async id=>{
   let im=$(id);await im.decode();let t=new T.Texture(im);t.anisotropy=Math.min(id==='grit'?12:4,R.capabilities.getMaxAnisotropy());
   if(id==='grit')t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t
 }));
 lightU=uni({patterns:masks[0],grit:masks[1],plots:masks[2],contactLayers:new T.Vector2(1,1),marbleMap,surface,visibleLayers:vec(1,1,1),oracle,eLux,pLux,selector:vec(1,0,0),spacing:.02,sun:S,air:A,grain,sprig,sunRGB:vec(1,.9,.69),haze:1,shadowM:big.depthTexture,shadowF:fine.depthTexture,wide:new T.Matrix4(),localM:new T.Matrix4(),micro:fine.width,px:big.width});
 pool=spring(R,world,vert,frag,lightU);
 let lit=new T.ShaderMaterial({uniforms:lightU,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide});
 const carving=key=>key.startsWith('Spirit |')||key.startsWith('NK | frieze')||key.startsWith('NK | warrior')||key.startsWith('NK | wreath')||key.startsWith('Kore')||key.startsWith('Anathema ')||/^PT \| (East birth|West contest|procession|metope|apex|fluted)/.test(key);
 const carved=new T.ShaderMaterial({uniforms:lightU,side:T.DoubleSide,vertexShader:'varying vec3 stoneN;'+vert.replace('lp=position;','stoneN=transpose(inverse(mat3(modelMatrix*instanceMatrix)))*normal;lp=position;'),fragmentShader:'varying vec3 stoneN;'+frag.replace('float ds=length(wp-cameraPosition);','vec3 N=normalize(stoneN+vec3(.00001));fn=normalize(mix(fn,dot(N,fn)<0.?-N:N,paint.a==14.?.45:.938));float ds=length(wp-cameraPosition);')});
 const human=new T.ShaderMaterial({uniforms:lightU,side:T.DoubleSide,vertexShader:'varying vec3 skinN;'+vert.replace('lp=position;','skinN=mat3(modelMatrix*instanceMatrix)*normal;lp=position;'),fragmentShader:'varying vec3 skinN;'+frag.replace('float ds=length(wp-cameraPosition);','vec3 N=normalize(skinN+vec3(.00001));fn=normalize(mix(fn,dot(N,fn)<0.?-N:N,.882));float ds=length(wp-cameraPosition);').replace('vec3(0.),lighting)','vec3(0.),lighting+.047)')});
 const ao=await unpack("relief"),sizeAO=new DataView(ao).getUint32(0,true);
 const relief=JSON.parse(new TextDecoder().decode(new Uint8Array(ao,4,sizeAO)));
 // Decode each mesh before reusing its packed vertex bytes. Only indices must
 // survive, so keep a compact buffer instead of pinning the whole city archive.
 let geo={},indexEnd=0;const packedIndices=[],raw=new Uint8Array(buf);
 for(let [key,n,nf,lo,span,offset] of db.meshes){
  const at=4+len+offset,v=new Uint16Array(buf,at,n*4),idx=new (n<65535?Uint16Array:Uint32Array)(buf,at+n*8,nf*3),p=new Float32Array(n*3),c=new Uint8Array(n*4);
  for(let i=0;i<n;i++){
   for(let j=0;j<3;j++)p[i*3+j]=lo[j]+span[j]*v[i*4+j]/65535;
   c.set(db.pal[v[i*4+3]],4*i)
  }
  const shadeBytes=relief[key]&&relief[key][1]===n?new Uint8Array(ao,4+sizeAO+relief[key][0],n):new Uint8Array(n).fill(255);
  let g=new T.BufferGeometry();g.setAttribute('ambientOcc',new T.BufferAttribute(shadeBytes,1,true));g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('pig',new T.BufferAttribute(c,4));geo[key]=g;
  indexEnd=(indexEnd+3)&~3;
  if(indexEnd>idx.byteOffset)throw Error('模型索引顺序异常');
  raw.copyWithin(indexEnd,idx.byteOffset,idx.byteOffset+idx.byteLength);
  packedIndices.push([key,idx.constructor,indexEnd,idx.length]);indexEnd+=idx.byteLength;
 }
 const indices=buf.transferToFixedLength?buf.transferToFixedLength(indexEnd):buf.slice(0,indexEnd);
 stats.cityIndexBytes=indices.byteLength;
 for(const [key,Type,start,size] of packedIndices){
  const g=geo[key];g.setIndex(new T.BufferAttribute(new Type(indices,start,size),1));
  if(key.startsWith('Demos.')||key.startsWith('Attic.')||carving(key)||key.startsWith('Krene | water'))g.computeVertexNormals();
 }
 let batches=new Map();
 // Full-city tree upgrade: whitelist only g==='trees' olive/cypress suffixes {'0'..'6','8'} ('7','9' stone pines never touched).
 // Group by exact (x,y,z) position key: each slot must own exactly one Twig(0..54), Branch(54..192) and Canopy(192..) record.
 const ALLOWED_SUF={0:1,1:1,2:1,3:1,4:1,5:1,6:1,8:1};
 const posGroups=(ULTRA||HD)?new Map():null;
 for(let idx=0;idx<db.instances.length;idx++){
  let t=db.instances[idx],[k,x,y,z,a,s1,s2,s3,g,lo,hi]=t,cell=g==='homes'||g==='trees'?Math.floor(x/570)+'/'+Math.floor(y/570):'';
  let id=[k,cell,g,lo,hi].join(".");if(!batches.has(id))batches.set(id,{k,g,lo,hi,list:[]});
  const v={p:vec(x,y,z),m:new T.Matrix4().makeRotationZ(a).scale(vec(s1,s2,s3)).setPosition(x,y,z)};
  if(posGroups&&g==='trees'&&typeof k==='string'){
   const dot=k.lastIndexOf('.'),pre=k.slice(0,dot),suf=k.slice(dot+1);
   if(ALLOWED_SUF[suf]&&(pre==='Twig'||pre==='Branch'||pre==='Canopy')){
    const pk=x+'|'+y+'|'+z;
    let grp=posGroups.get(pk);if(!grp)posGroups.set(pk,grp={suf,records:[]});
    grp.records.push({k,pre,lo,hi,a,s1,s2,s3,v});
   }
  }
  batches.get(id).list.push(v);
 }
 for(let b of batches.values()){
  let m=new T.InstancedMesh(geo[b.k],b.k.startsWith('Krene | water')?pool.material:(b.k.startsWith('Demos.')||b.k.startsWith('Attic.'))?human:carving(b.k)?carved:lit,b.list.length);
  b.list.forEach((v,i)=>m.setMatrixAt(i,v.m));m.computeBoundingSphere();b.mesh=m;world.add(m);items.push(b);
  if(b.list.length>1&&(b.hi<99999||b.lo>0)){
   const radius=geo[b.k].boundingSphere;
   for(let v of b.list)v.bound=radius.clone().applyMatrix4(v.m)
  }
  if(LITE&&b.g==='homes')for(let v of b.list)v.courtyard=Math.hypot(v.p.x+127,v.p.y-363)<65;
 }
 // Build candidate slots atomically: strict 3-tier structure + species suffix consistency. Union bounding sphere covers all 3 old tiers.
 const unionSpheres=list=>{
  let c=list[0].center.clone(),R0=list[0].radius;
  for(let i=1;i<list.length;i++){const s=list[i],d=c.distanceTo(s.center);if(d+s.radius>R0){const nr=(R0+d+s.radius)*.5;if(d>1e-6)c.lerp(s.center,(nr-R0)/d);R0=nr}}
  return new T.Sphere(c,R0*1.04);
 };
 const candSlots=[];
 for(const [pk,grp] of posGroups||[]){
  const rs=grp.records,suf=grp.suf;
  if(rs.length!==3)continue;
  const tw=rs.find(r=>r.pre==='Twig'&&r.lo===0&&r.hi===54),br=rs.find(r=>r.pre==='Branch'&&r.lo===54&&r.hi===192),cn=rs.find(r=>r.pre==='Canopy'&&r.lo===192&&r.hi>=9200);
  if(!tw||!br||!cn)continue;
  const g0=geo[tw.k];if(!g0.boundingBox)g0.computeBoundingBox();if(!g0.boundingSphere)g0.computeBoundingSphere();
  for(const r of rs){const gg=geo[r.k];if(!gg.boundingSphere)gg.computeBoundingSphere()}
  const bb=g0.boundingBox,base=new T.Vector3((bb.min.x+bb.max.x)/2,(bb.min.y+bb.max.y)/2,bb.min.z).applyMatrix4(tw.v.m);
  const anchor={x:base.x,y:base.y,z:base.z,a:tw.a,H:tw.s3*(bb.max.z-bb.min.z),Wx:tw.s1*(bb.max.x-bb.min.x),Wy:tw.s2*(bb.max.y-bb.min.y)};
  const spec={key:pk,model:suf==='0'?'T06':'T02',suffix:tw.k,suf};
  candSlots.push({spec,anchor,bound:unionSpheres(rs.map(r=>geo[r.k].boundingSphere.clone().applyMatrix4(r.v.m))),records:rs});
 }
 await installAthena({world,items,unpack,lightU,vert,frag,R,redraw:()=>draw(true)});
 const gd=groveReady?await groveReady:null;
 if(gd){
  try{
   grove=createAthensGrove({lightU,grove:gd.grove,names:gd.names});
   const usedBatches=new Set();for(const b of items)for(const t of b.list)t.grove=-1;
   for(const ps of candSlots){
    const sl=grove.addSlot(ps.spec,ps.anchor,ps.bound);
    if(sl)for(const r of ps.records){r.v.grove=sl.i;usedBatches.add(r.v)}
    else console.warn('[新树] 缺少模型，保留原树 '+ps.spec.suffix);
   }
   // Flag only batches that actually contain replaced records, for shadow-pass matrix rebuild.
   for(const b of items)b.hasGrove=b.g==='trees'&&b.list.some(t=>t.grove>=0);
   stats.trees={slots:grove.slots.length,candidates:candSlots.length};
  }catch(e){console.warn('[新树] 接入失败，保留原树：'+(e&&e.message||e));grove=null;for(const it of items)it.hasGrove=false}
 }
 fxU=uni({image0:ground.texture,dep:ground.depthTexture,grain,stepUV:new T.Vector2(),clip:new T.Vector2(),inv:cam.projectionMatrixInverse,viewworld:cam.matrixWorld,air:A,sun:S,zenith:vec(.2,.44,.72),aa:.162,ss:1.17,sampleScale:1});
 quad=new T.Scene();pass=new T.OrthographicCamera(-1,1,1,-1,0,1);quad.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:fxU,vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:post})));
 status('正在计算山体与柱廊的投影…');await new Promise(requestAnimationFrame);
 ready=true;setupUI();
 const saved=()=>{const k=Number(new URLSearchParams(location.hash.slice(1)).get('view'));return Number.isInteger(k)&&k>=1&&k<=views.length?k-1:0};
 const openSaved=(first=false)=>{
  setView(saved(),first);if(first)sun(0);
  const d=new URLSearchParams(location.hash.slice(1)).get('detail');
  if(shot===32&&(d==='base'||d==='helmet'))$(d==='base'?'pedestal':'seat').click()
 };
 openSaved(true);window.addEventListener('hashchange',()=>openSaved());
 if(suspended)throw Error('图形设备在启动时中断，请重开轻量版或使用课堂图册。');
 stats.init=performance.now();document.body.dataset.ready=1;$('start').hidden=true;
}


const depth=new T.ShaderMaterial({uniforms:{sprig:{value:null}},side:T.DoubleSide,colorWrite:false,vertexShader:vert,fragmentShader:'varying vec2 tuv;varying vec4 paint;uniform sampler2D sprig;void main(){if(paint.a>8.5&&paint.a<9.5&&texture2D(sprig,tuv).a<.29)discard;gl_FragColor=vec4(1.);}'});
const viewVolume=new T.Frustum(),vp=new T.Matrix4();
function groveEnabled(){return keep.trees!==false&&dense&&((ULTRA&&ultra)||HD)}
function populate(shadow=0){
 if(!shadow){cam.updateMatrixWorld();viewVolume.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))}
 if(!shadow&&grove){grove.plan(cam,viewVolume,groveEnabled(),treeDist,treeCull,ultra,dense);grove.commit()}
 for(let b of items){
  let m=b.mesh;
  m.visible=keep[b.g]!==false;
  if(!m.visible)continue;
  if(shadow===1){
   if(b.k==='Athena.near'||b.g==='life'||b.k.startsWith('Kore |')||b.k.startsWith('IO |')||b.k.startsWith('PT | metope')||b.k.startsWith('PT | procession')||b.k==='PT | fluted drum'||b.k==='PT | ceiling coffer'||b.lo===0&&b.g==='homes'||b.g==='trees'&&b.hi<=275){m.visible=false;continue}
   if(b.hasGrove&&grove){
    let n=0;for(const t of b.list){if(t.grove>=0&&grove.flags[t.grove])continue;m.setMatrixAt(n++,t.m)}
    m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;
   }else if(m.count!==b.list.length){b.list.forEach((v,i)=>m.setMatrixAt(i,v.m));m.count=b.list.length;m.instanceMatrix.needsUpdate=true}
   continue
  }
  if(b.hi>=99999&&b.lo===0)continue;
  
  let n=0;
  for(let t of b.list){
   if(!shadow&&t.bound&&!viewVolume.intersectsSphere(t.bound))continue;
   let d=t.p.distanceTo(cam.position);
   if(b.g==='trees'&&cam.position.z>300)d*=.55;
   if(!dense&&b.g==='trees'&&d>1510&&cam.position.z<1230)continue;
   if(ultra){
    if(b.g==='homes')d*=.70;
    else if(b.g==='trees')d*=.71;
    else if(b.g==='life')d*=.65;
    else if(b.g==='sanctuary')d*=.67;
   }
   // Apply the same cutoff to both members of each near/far pair.
   if(!dense&&b.g==='homes')d*=LITE&&!t.courtyard?2.4:1.52;
   if(!dense&&b.g==='life'&&(b.k.startsWith('figure.')||(b.k.startsWith('Demos.')||b.k.startsWith('Attic.'))))d*=1.56;
   if(!dense&&b.g==='trees')d*=1.52;

   if(d>=b.lo&&d<b.hi){if(t.grove>=0&&grove&&grove.flags[t.grove])continue;m.setMatrixAt(n++,t.m)}
  }
  m.count=n;m.visible=n>0;if(n)m.instanceMatrix.needsUpdate=true;
 }
}
function shade(main){
 if(suspended)return;
 let target=main?big:fine;
 let center=main?vec(-205,255,64):ctrl.target.clone(),width=main?1560:Math.max(ctrl.target.z>149&&Math.hypot(ctrl.target.x,ctrl.target.y)<185?7:(Math.hypot(ctrl.target.x+315,ctrl.target.y-381)<67?Math.max(42.,cam.position.distanceTo(ctrl.target)*1.14):15),Math.min(470,cam.position.distanceTo(ctrl.target)*.683));
 if(!main)lightU.spacing.value=2*width/fine.width;
 let camera=new T.OrthographicCamera(-width,width,width,-width,1,main?6200:2150);
 camera.up.set(0,0,1);camera.position.copy(S).multiplyScalar(main?3000:1100).add(center);
 camera.lookAt(center);camera.updateMatrixWorld(true);
 lightU[main?'wide':'localM'].value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 if(grove){cam.updateMatrixWorld();viewVolume.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));grove.plan(cam,viewVolume,groveEnabled(),treeDist,treeCull,ultra,dense);grove.commit()}
 populate(main?1:2);world.overrideMaterial=depth;R.setRenderTarget(target);R.render(world,camera);
 if(grove&&groveEnabled())grove.renderShadow(R,camera,target,world);
 R.setRenderTarget(null);world.overrideMaterial=null;
}
function sun(i){
 lightU.selector.value.set(i===0?1:0,i===1?1:0,i===2?1:0);period=i;S.set(...[[.45,-.76,.72],[-.82,-.43,.274],[.24,.21,1.1]][i]).normalize();
 lightU.sunRGB.value.set(...[[1,.89,.69],[1.49,.833,.453],[.996,.974,.923]][i]);
 A.set(...[[.78,.852,.914],[.997,.727,.589],[.768,.864,.932]][i]);
 fxU.zenith.value.set(...[[.233,.47,.705],[.261,.262,.476],[.168,.414,.691]][i]);
 mark('light',i);shade(true);draw(true)
}
let refining=0,lock=false;
function advanceWater(now){
  if(waterActive&&pool.near.value)pool.time.value=(pool.time.value+Math.min(.072,Math.max(0,now-waterPrev)/1000))%8192;
  waterPrev=now;
}
function flowing(){
 cancelAnimationFrame(waterRAF);
 if(suspended||!ready||!waterActive||!pool.near.value||document.hidden||keep.agora===false||auto||!$('book').hidden)return;
 waterRAF=requestAnimationFrame(now=>{
  if(now-waterPrev<32){flowing();return}
  advanceWater(now);
  draw(true,true);
 });
}
function draw(rest=false,springTick=false){
 if(!ready||suspended)return;
 if(HD&&window.__athenaNear&&!window.__athenaNear.loaded&&!window.__athenaNear.loading&&!window.__athenaNear.failed&&cam.position.distanceTo(window.__athenaNear.anchor)<60)window.__athenaNear.load();
 const pixelCount=innerWidth*innerHeight;
 let ratio=Math.min(devicePixelRatio||1,2,Math.sqrt((restored&&!ULTRA?9e5:ULTRA?(ultra?8294400:dense?3.9e6:1.27e6):HD?2.1e6:1.2e6)/pixelCount))*(ULTRA?(rest||ultra?1:dense?.81:.7):rest?1:HD?.8:.7);
 let w=Math.max(1,Math.round(innerWidth*ratio)),h=Math.max(1,Math.round(innerHeight*ratio));
 if(out.width!==w||out.height!==h)R.setSize(w,h,false);
 // Supersample the final inspection frame, keep the native viewport for export.
 const scale=ultra&&rest?Math.max(1,Math.min(1.5,Math.sqrt(8294400/(w*h)),R.capabilities.maxTextureSize/Math.max(w,h))):1;
 const rw=Math.round(w*scale),rh=Math.round(h*scale);
 ground.setSize(rw,rh);fxU.stepUV.value.set(1/rw,1/rh);stats.renderWidth=rw;stats.renderHeight=rh;fxU.sampleScale.value=scale;
 cam.near=Math.max(.078,Math.min(12,cam.position.distanceTo(ctrl.target)*.003));cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
 lightU.contactLayers.value.set(+keep.trees,+keep.life);lightU.visibleLayers.value.set(+keep.homes,+keep.roads,+keep.river);fxU.clip.value.set(cam.near,cam.far);if(!springTick){
  if(!rest&&!auto)advanceWater(performance.now());
  if(rest)shade(false);populate();pool.capture(cam,items,w,h);
  $('flowSwitch').hidden=!pool.near.value;
 }
 R.setClearColor(new T.Color(A.x,A.y,A.z),1);let addG=!!(grove&&grove.drawing()&&groveEnabled());
  if(addG)world.add(grove.scene);
  R.setRenderTarget(ground);R.render(world,cam);
  if(addG)world.remove(grove.scene);
  let tri=R.info.render.triangles,calls=R.info.render.calls;
  stats.tri=tri;stats.calls=calls;
 R.setRenderTarget(null);R.render(quad,pass);stats.width=w;stats.height=h;stats.tier=ULTRA?(ultra?'最高':dense?'高清':'兼容'):HD?'贴图高清':'轻量';stats.shot=shot;stats.frames=(stats.frames||0)+1;
 $('perf').textContent=stats.tier+' · '+rw+' × '+rh+' · '+(stats.tri/10000).toFixed(0)+' 万面 · '+stats.calls+' 批次'+(window.__athenaNear?.failed?' · 雅典娜使用常驻模型':'');
 if(!springTick&&labels&&$('book').hidden)showLabels();
 if(rest)flowing();else cancelAnimationFrame(waterRAF);
}
function dirty(){
 if(!ready||lock||suspended)return;
 clearTimeout(refining);cancelAnimationFrame(frame);
 frame=requestAnimationFrame(()=>draw(false));refining=setTimeout(()=>{cancelAnimationFrame(frame);draw(true)},170)
}
function mark(id,i){Array.from($(id).children).forEach((e,k)=>{e.classList.toggle('on',k===i);e.setAttribute('aria-pressed',k===i)})}
let catalogBtns=[];
function markView(i){catalogBtns.forEach((e,k)=>{if(!e)return;e.classList.toggle('on',k===i);e.setAttribute('aria-current',k===i?'true':'false')})}
const detailViews={
 11:['回到广场','俯看天际线',[-329,448,78],[-99,66,126],31,'从广场低处回望，比较房顶、岩壁和高地的遮挡关系。'],
 12:['近看水流','取水全景',[-253.25,280.39,63.15],[-251.225,278.58,62.94],53,'顺着狮口的水流，看看一股水落在池中，另一股怎样流进陶罐。可暂停观察。'],
 19:['廊外侧光','回到柱廊',[28.4,-13.6,153.3],[15,-9,160.5],47,'从外侧观察柱槽与转角处的光影。与内廊的格状天花相比较。'],
 27:['近看山花','神庙全景',nike(-11.53,.15,7.97),nike(-4.45,0,7.87),31,'观察三角形空间里的立像、坐像与斜倚像。群像的排列和姿态为教学推想。'],
 32:['近看盔冠','回到全身',[-87.81,29.6,162.16],[-80.3,33,162.35],26.3,'近看盔冠、胸甲、长矛与盾沿。这尊模型用来示意武装形象。']
};
let detailActive=null;
function setView(i,silent=false){
 cancelAnimationFrame(frame);clearTimeout(refining);stopSpin();shot=i;lock=true;theatreSeat=false;detailActive=null;$('pedestal').hidden=i!==32;$('pedestal').textContent=baseView[0];$('seat').hidden=i!==8&&!detailViews[i];$('seat').textContent=detailViews[i]?.[0]||'坐上看台';ctrl.maxPolarAngle=Math.PI*([19,22,24,31,32].includes(i)?.896:.591);
 let [nm,cap,eye,goal,angle]=views[i];cam.position.set(...eye);ctrl.target.set(...goal);
 cam.fov=Math.min(112,2*Math.atan(Math.tan(angle*rad/2)*Math.max(1,(i===9?1:1.46)/(innerWidth/innerHeight)))/rad);
 ctrl.update();lock=false;markView(i);$('index').textContent=String(i+1).padStart(2,0);$('place').innerText=nm;$('desc').textContent=cap;
 setPaper(false);setPeriod(i===9?later:i===35);
 labels=i===9||i===8||i===36;$('mapKey').hidden=i!==9;$('tag').classList.toggle('on',labels);$('marks').hidden=!labels;if(!silent)draw(true);
}
let spinner,theatreSeat=false;
function stopSpin(){auto=false;cancelAnimationFrame(spinner);if(ctrl)ctrl.autoRotate=false;$('spin').classList.remove('on')}
function toggleSpin(){
 if(auto){stopSpin();draw(true);return}
 auto=ctrl.autoRotate=true;$('spin').classList.add('on');ctrl.autoRotateSpeed=.8;
 let last=performance.now();
 function spin(t){if(!auto||suspended)return;advanceWater(t);lock=true;ctrl.update(Math.max(.001,(t-last)*.001));lock=false;last=t;draw();spinner=requestAnimationFrame(spin)}
 spinner=requestAnimationFrame(spin)
}
const names=[
 ['卫城 · 祭祀',-65,28,169,0],['市场 · 古代广场',-342,435,67,4],['陶工区方向',-819,810,68,1],['普尼克斯山 · 集会',-627,24,123,13],['狄奥尼索斯剧院',22,-149,98,8],['古典时代居民常住区',-166,799,75,7],['迪普利翁门',...plan.dip,65,1],['卫城山门',-122,24,160,15],['厄瑞克忒翁',-16,59,162,3],['赫淮斯托斯神庙',-463,453,86,6],['圆厅',-418,373,72,6],['南柱廊',-308,292,70,4],['市集 · 交换',-295,383,65,5],['民居院落',-127,364,67,7],['阿哈奈门',...plan.north,65,1],['长墙向比雷埃夫斯 ↙',-1022,23,50,1],['泛雅典娜节大道',-213,312,72,4],['东南取水处',-258,280,67,12],['议事厅',-422,404,73,6],['艾里达奈斯河道',-300,519,63,4],['大排水沟',-389,452,64,4],['狄奥查亚门',...plan.east,65,1],['奥林匹亚宙斯神庙 · 未完',...plan.olym,72,35],['伊利索斯河',674,-381,62,1],['艾里达奈斯河',128,569,69,34],['罗马时期东扩',1112,365,74,35],['雅典最高法院',-342,136,104,1],['提塞翁（赫淮斯托斯神庙）',-463,453,91,6],['帕特农神庙',1,0,168,2],['雅典娜胜利神庙',-145.75,3.62,157,27]];
let later=true,resetPaper;
function setPeriod(active){
 const prev=keep.later,old=keep.traces;keep.later=active;keep.traces=shot===9||shot===35;
 $('eastLayer').checked=active;
 $('periodNote').hidden=!active||shot===9;
 $('book').classList.toggle('noRoman',!later);
 $('late2').textContent=later?'隐藏罗马时期增墙':'叠加罗马时期增墙';
 $('timeline').textContent=later?'隐藏罗马时期东扩':'叠加罗马时期东扩';
 $('timeline').classList.toggle('on',later);
 if(ready && (keep.later!==prev || keep.traces!==old))shade(true)
}
function positionFlyouts(){
 const bar=$('toolsBar').getBoundingClientRect(),rail=$('rail').getBoundingClientRect()
 if(!bar.height||!rail.height)return
 const space=Math.ceil(innerHeight-Math.min(rail.top,bar.top))+10
 document.documentElement.style.setProperty('--lift',space+'px')
}
function flyout(name='',refresh=true){
 positionFlyouts()
 for(const [id,button] of [['panel','tools'],['infoCard','infoBtn']]){
  const active=name===id
  $(id).hidden=!active;$(button).classList.toggle('on',active)
  $(button).setAttribute('aria-expanded',String(active))
 }
 if(refresh&&labels&&$('book').hidden&&!document.body.classList.contains('clear'))showLabels()
}
function setPaper(active){
 $('book').hidden=!active;document.body.classList.toggle('book',active);
 if(active){flyout('',false);resetPaper?.()}
}

function trace(){
 let m=$('mapline');if(!m){m=document.createElement('canvas');m.id='mapline';m.style.cssText='position:fixed;inset:0;pointer-events:none';$('marks').append(m)}
 m.hidden=shot===4?(cam.position.distanceTo(ctrl.target)<169||ctrl.getPolarAngle()>1.35):shot!==9||cam.position.distanceTo(ctrl.target)<470||ctrl.getPolarAngle()>.8;
 if(shot===8||shot===36)m.hidden=false;
 if(m.hidden)return;
 let g=m.getContext('2d'),s=Math.min(devicePixelRatio,2);
 m.width=innerWidth*s;m.height=innerHeight*s;g.scale(s,s);
 if(shot===8||shot===36)return;
 function drawLine(pts,z,outline,color,w,dash=[]){
  g.beginPath();
  pts.forEach(([x,y,h],i)=>{let p=vec(x,y,h??z).project(cam);g[i?'lineTo':'moveTo']((p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2)});
  g.lineJoin='round';g.setLineDash(dash);g.lineWidth=w+(color==='#157c692b'?.9:2);g.strokeStyle=color==='#157c692b'?'#204e4859':'rgba(22,24,21,.63)';g.stroke();
  if(color){g.closePath();g.fillStyle=color;g.fill()}
  g.lineWidth=w;g.strokeStyle=outline;g.stroke()
 }
 if(shot===4){
  if(keep.river){
   drawLine(plan.stream,63,'#8edffe',null,2.5,[7,4]);drawLine(plan.drain,63,'#8edffe',null,2.5,[7,4]);
  }
  if(keep.roads)drawLine(plan.road.slice(2,9),65,'#ffcc69',null,3)
  return;
 }
 if(keep.river) for(let p of [plan.ilModel,plan.erModel])drawLine(p,64,'#77dffb',null,3.4);
 if(later)drawLine(plan.extension,65,'#ff9983',null,3.25,[8,5]);
 if(keep.roads){
  for(let p of plan.streets)drawLine(p,60,'#f8e6bd',null,1.1);
  
  for(let p of plan.port)drawLine(p,50,'#eed8a5',null,1.6,[5,5]);
  drawLine(plan.wall,64,'#fff4cf',null,2.14);

 }
 drawLine([...plan.acropolis,plan.acropolis[0]],152,'#fff2a8','#edb15d59',2);
 drawLine([[-403,485],[-363,520],[-313,513],[-267,475],[-237,418],[-244,365],[-270,320],[-300,302],[-351,315],[-386,347],[-402,412],[-403,485]],68,'#96e5cd','#157c692b',1.2);
 if(keep.roads)drawLine(plan.road,65,'#ffc666',null,3);
}
// Screen distances are in CSS pixels. Place high-priority rivers first and
// reserve real button bounds before accepting another label.
function planTags(){
 const narrow=innerWidth<760, W=innerWidth, H=innerHeight;
 const g=$('mapline').getContext('2d'),u=Math.min(H/945,W/1260,1.14);
 g.setLineDash([]);g.lineCap='round';g.lineJoin='round';
 const occupied=[];
 for(let sel of ['#toolsBar','header>div','#mapKey','#rail','#infoCard','#panel']){
  let el=document.querySelector(sel),b=el&&el.getBoundingClientRect();
  if(b&&b.width>0)occupied.push([b.left,b.top,b.right,b.bottom])
 }
 const tune=narrow?[[24,-8,-86],[0,-60,32],[1,-82,-19],[25,5,46],[23,0,50],[5,-70,-84],[6,-32,-34],[22,24,24],[4,-10,37],[21,76,-52],[14,0,-51]]:
 [[24,-44,-36],[5,-28,-12],[14,48,28],[6,-42,-36],[21,39,19],[25,-18,-25],[23,39,48],[1,-31,17],[0,-90,12],[22,31,34],[28,207,13],[8,207,-95],[29,-165,59],[4,-136,65],[27,-139,-58],[26,-98,-34],[3,-124,18],[15,-22,36],[16,100,2]];
 for(let i=0;i<names.length;i++)$('marks').children[i].hidden=true;
 for(let [i,sx,sy] of tune){
  if(i===25&&!later||[23,24].includes(i)&&!keep.river||[6,14,15,16,21].includes(i)&&!keep.roads)continue;
  const [txt,x,y,z]=names[i],p=vec(x,y,z).project(cam),ax=(p.x+1)*W/2,ay=(1-p.y)*H/2;
  if(ax<3||ax>W-3||ay<8||ay>H-8||p.z<0||p.z>1)continue;
  const el=$('marks').children[i];el.hidden=false;
  el.textContent=({0:'雅典卫城',1:'市场',8:'厄瑞克忒翁神庙',3:'普尼克斯山',22:'宙斯神庙遗址',27:'提塞翁'})[i]||txt;
  if(i===22)el.textContent=narrow?'宙斯神庙址':'奥林匹亚宙斯神庙址';
  el.className='planPin '+([23,24].includes(i)?'waterPin':i===25?'latePin':'');
  const w=el.offsetWidth,h=el.offsetHeight;let cr=null;
  for(let [dx,dy]of [[0,0],[0,33],[0,-33],[39,0],[-39,0],[-63,-36],[56,36],[0,66],[0,-68],[-83,0],[83,0]]){
   let cx=Math.min(W-w/2-7,Math.max(w/2+7,ax+sx*(narrow?.64:u)+dx)),cy=ay+sy*(narrow?.74:u)+dy;
   let l=cx-w/2,t=cy-h/2,r=l+w,b=t+h;
   if(t<18||b>H-56||occupied.some(([a,b,c,d])=>r>a-5&&l<c+5&&t<d+5&&cy+h/2>b-5))continue;
   cr=[l,t,r,b];el.style.left=cx+'px';el.style.top=cy+'px';break
  }
  if(!cr){el.hidden=true;continue}
  occupied.push(cr);
  const [l,t,r,b]=cr,bx=Math.min(r,Math.max(l,ax)),by=Math.min(b,Math.max(t,ay));
  const tone=i===25?'#ff9679':[23,24].includes(i)?'#89e8ff':'#ffdf97';
  g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.lineWidth=3;g.strokeStyle='#18231eef';g.stroke();
  g.lineWidth=1.32;g.strokeStyle=tone;g.stroke();
  g.fillStyle=tone;g.beginPath();g.arc(ax,ay,3.2,0,6.284);g.fill();g.strokeStyle='#392622';g.lineWidth=1;g.stroke()
 }
}
// Fixed architectural anchors; names follow the camera, not the screenshot.
function detailTags(){
 const g=$('mapline').getContext('2d'),w=innerWidth,h=innerHeight;
 const coef=Math.min(1,w/1320,h/820);
 const pins=shot===8&&theatreSeat?[['夯土歌舞场',22,-163,92.74,132,19],['舞台台屋',22,-178,96.1,-128,-74],['侧入口',46,-169,92.7,-33,-62]]:shot===8?[
 ['木席看台',5,-135,100,-162,-90],['席间阶道',34,-132,100.9,192,-108],['夯土歌舞场',24,-159,92.74,-242,-38],
 ['台屋',21,-180,98,-133,34],['侧入口',59,-169,95.1,127,-35]
 ]:[
 ['山门前平台',-144,19.4,151.46,-192,-22],['全宽长阶（示意）',-191,10.06,136.93,189,3],['石阶侧缘',-201.18,1.53,133.36,171,11]
 ];
 for(const m of $('marks').querySelectorAll('button'))m.hidden=true;
 const blocked=['rail','toolsBar','infoCard','panel'].map(id=>$(id).getBoundingClientRect()).filter(r=>r.width)
 const placed=[];g.font='600 '+(w>1040?15:12)+'px Microsoft YaHei, sans-serif';
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 for(let [txt,x,y,z,dx,dy] of pins){
   let p=vec(x,y,z).project(cam);let px=(p.x+1)*w/2,py=(1-p.y)*h/2;
   if(p.z>1||p.z<0||px<1||py<1||px>w||py>h)continue;
   let tw=g.measureText(txt).width*.5+10;
   let tx=Math.max(tw+8,Math.min(w-tw-8,px+dx*Math.max(.48,coef))),ty=Math.max(83,Math.min(h-111,py+dy*coef));
   for(let i=0;i<9&&(placed.some(([a,b,c])=>Math.abs(ty-b)<36&&Math.abs(tx-a)<tw+c+3)||blocked.some(r=>tx+tw>r.left-6&&tx-tw<r.right+6&&ty+20>r.top&&ty-20<r.bottom));i++)ty-=36;
   if(ty<68||ty>h-80)continue;
   placed.push([tx,ty,tw]);
   g.beginPath();g.moveTo(px,py);g.lineTo(tx,ty);
   g.strokeStyle='#132622';g.lineWidth=3.2;g.stroke();g.strokeStyle='#ffe5a6';g.lineWidth=1.45;g.stroke();
   g.beginPath();g.arc(px,py,3.9,0,Math.PI*2);g.fillStyle='#f4d6a2';g.fill();g.strokeStyle='#172923';g.stroke();
   g.beginPath();g.roundRect(tx-tw,ty-15,tw*2,30,4);g.fillStyle='#102622ef';g.fill();g.strokeStyle='#eac484';g.lineWidth=.88;g.stroke();
   g.fillStyle='#fff1c9';g.fillText(txt,tx,ty+.2)
 }
}
function showLabels(){
 trace();
 if(shot===8||shot===36){detailTags();return}
 if(shot===9&&!$('mapline').hidden&&ctrl.getPolarAngle()<.41&&cam.position.distanceTo(ctrl.target)>1250){planTags();return}
 const used=[],blocked=['rail','toolsBar','panel','infoCard','mapKey'].map(id=>$(id).getBoundingClientRect()).filter(r=>r.width);
 for(let [i,[nm,x,y,z,k]]of names.entries()){
  let p=vec(x,y,z).project(cam),a=(p.x+1)*innerWidth/2,b=(1-p.y)*innerHeight/2,elem=$('marks').children[i];
  if(elem.className){elem.textContent=nm;elem.className=""}
  const far=cam.position.distanceTo(ctrl.target)>600;
  elem.hidden=!!(p.z>1||p.z<0||a<58||a>innerWidth-58||b<(shot===9?49:100)||b>innerHeight-56||blocked.some(r=>a+72>r.left&&a-72<r.right&&b+12>r.top&&b-36<r.bottom)||(shot===9&&(i===27||i===4&&innerWidth>=960&&ctrl.getPolarAngle()<.21&&cam.position.distanceTo(ctrl.target)>1900))||far&&(i>6&&i<14||i>16&&i<=20||i===2)||[19,20,23,24].includes(i)&&!keep.river||i===25&&(!later||shot!==9)||i>=21&&shot!==9||!far&&Math.hypot(x-ctrl.target.x,y-ctrl.target.y)>Math.max(75,cam.position.distanceTo(ctrl.target)*.72)||used.some(([u,v])=>Math.abs(u-a)<120&&Math.abs(v-b)<(shot===9&&innerWidth>=960?37:49)));
  if(!elem.hidden&&shot===9&&cam.position.distanceTo(ctrl.target)>1900&&ctrl.getPolarAngle()<.21&&innerWidth>=960&&i===0){b+=23;a-=48}
  if(!elem.hidden){elem.style.left=a+'px';elem.style.top=b+'px';used.push([a,b])}
 }
}
function setupUI(){
 function showDetail(which){
  const view=which==='pedestal'?baseView:detailViews[shot];
  if(detailActive===view){setView(shot);return}
  const [,back,eye,goal,angle,desc]=view;
  cancelAnimationFrame(frame);clearTimeout(refining);stopSpin();lock=true;detailActive=view;
  cam.position.set(...eye);ctrl.target.set(...goal);
  cam.fov=Math.min(112,2*Math.atan(Math.tan(angle*rad/2)*Math.max(1,1.46/(innerWidth/innerHeight)))/rad);
  ctrl.update();lock=false;
  $('seat').textContent=which==='seat'?back:detailViews[shot][0];
  $('pedestal').textContent=which==='pedestal'?back:baseView[0];
  $('desc').innerText=desc;draw(true)
 }
 $('pedestal').onclick=()=>showDetail('pedestal');
 $('seat').onclick=()=>{
  if(detailViews[shot])return showDetail('seat');
  if(theatreSeat){setView(8);return}
  cancelAnimationFrame(frame);clearTimeout(refining);stopSpin();theatreSeat=true;lock=true;
  cam.position.set(15.797,-136.602,101.140);ctrl.target.set(22.2,-174.6,94.65);
  cam.fov=51;ctrl.update();lock=false;
  $('seat').textContent='剧场全景';$('desc').innerText='从观众席向下看，歌队在前方的夯土场活动。台屋面向观众，两旁留出登场和退场的通道。';
  if(labels)$('tag').click();
  draw(true)
 };
 resetPaper=lesson(plan,i=>{setView(i);if(i===9)setPaper(false)});
 $('to3').onclick=()=>{setPaper(false);draw(true)};
 $('readIt').onclick=()=>setView(9);$('returnMap').onclick=()=>{stopSpin();setPaper(true)};
 const resizeUI=new ResizeObserver(()=>{
  positionFlyouts()
  if(ready&&labels&&$('book').hidden&&!document.body.classList.contains('clear'))showLabels()
 })
 resizeUI.observe($('toolsBar'));resizeUI.observe($('rail'))
 const cat=$('catalog'),catList=$('catalogList');
 for(const [title,ids] of [['全城与河流',[0,1,9,34,35]],['广场与生活',[4,5,6,7,8,10,11,12,13,14,37]],['登上卫城',[15,16,28,29,30,32,36]],['帕特农神庙',[2,17,18,19,20,21,22]],['女像柱与胜利神庙',[3,23,24,25,26,27,31,33]]]){
  const sec=document.createElement('section');sec.className='catSec';
  const h=document.createElement('h4');h.textContent=title;sec.appendChild(h);
  const grid=document.createElement('div');grid.className='catGrid';
  for(const j of ids){
   const b=document.createElement('button');b.type='button';
   b.innerHTML='<small>'+String(j+1).padStart(2,'0')+'</small><span>'+views[j][0]+'</span>';
   b.setAttribute('aria-current','false');b.onclick=()=>{cat.close();setView(j)};
   catalogBtns[j]=b;grid.appendChild(b)
  }
  sec.appendChild(grid);catList.appendChild(sec)
 }
 $('catalogBtn').onclick=()=>{if(cat.open){cat.close();return}flyout();cat.showModal();markView(shot);catalogBtns[shot]?.focus({preventScroll:true});catalogBtns[shot]?.scrollIntoView({block:'nearest'})};
 $('catalogClose').onclick=()=>cat.close();
 cat.addEventListener('click',e=>{if(e.target===cat)cat.close()});
 $('prevView').onclick=()=>setView((shot+views.length-1)%views.length);
 $('nextView').onclick=()=>setView((shot+1)%views.length);
 $('infoBtn').onclick=()=>flyout($('infoCard').hidden?'infoCard':'');
 names.forEach(([n,x,y,z,k])=>{let b=document.createElement('button');b.textContent=n;b.onclick=()=>setView(k);$('marks').appendChild(b)});
 ctrl.addEventListener('change',dirty);ctrl.addEventListener('start',()=>{if(auto){stopSpin();dirty()}});
 $('timeline').onclick=$('late2').onclick=()=>{later=!later;setPeriod(later);draw(true)};
 $('eastLayer').onchange=e=>{if(shot===9)later=e.target.checked;setPeriod(e.target.checked);draw(true)};
 $('reset').onclick=()=>setView(shot);$('spin').onclick=toggleSpin;
 $('tag').onclick=()=>{$('marks').hidden=labels;labels=!labels;$('mapKey').hidden=shot!==9||!labels;$('tag').classList.toggle('on',labels);if(labels)showLabels()};
 $('tools').onclick=()=>flyout($('panel').hidden?'panel':'');$('close').onclick=()=>{flyout();$('tools').focus()};
 document.querySelectorAll('#light button').forEach((n,j)=>n.onclick=()=>sun(j));
 $('haze').oninput=e=>{lightU.haze.value=+e.target.value;dirty()};
 if($('quality')){$('quality').value=ULTRA?'2':HD?'1':dense?'1':'0';
 $('quality').onchange=e=>{ultra=e.target.value==='2';dense=e.target.value!=='0';ground.dispose();ground=rt(4,dense?4:0);fxU.image0.value=ground.texture;fxU.dep.value=ground.depthTexture;
 const W=Math.min(R.capabilities.maxTextureSize,ultra?5120:dense?4096:2048),L=Math.min(R.capabilities.maxTextureSize,ultra?4096:dense?3072:1536);big.setSize(W,W);fine.setSize(L,L);
 lightU.micro.value=fine.width;lightU.px.value=big.width;sun(period)};}
 document.querySelectorAll('[data-layer]').forEach(el=>el.onchange=()=>{keep[el.dataset.layer]=el.checked;sun(period)});
 if(!document.fullscreenEnabled)$('full').hidden=true;
 $('full').onclick=async()=>{try{
  if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()
 }catch{$('full').title='此窗口暂时无法进入全屏'}};
 document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'退出全屏':'全屏'})
 $('clean').onclick=()=>{
  flyout('',false)
  if(document.body.classList.toggle('clear'))$('back').focus({preventScroll:true})
  else{positionFlyouts();draw(true)}
 };
 $('shot').onclick=()=>{draw(true);let a=document.createElement('a');a.download='雅典_'+views[shot][0]+'.png';a.href=out.toDataURL();a.click()};
 $('back').onclick=$('clean').onclick;
 $('flowSwitch').onclick=()=>{waterActive=!waterActive;$('flowSwitch').textContent=waterActive?'暂停水流':'继续水流';flowing()};
 const stopOnHide=()=>{if(document.hidden){stopSpin();cancelAnimationFrame(waterRAF)}else draw(true)};document.addEventListener('visibilitychange',stopOnHide);
 document.addEventListener('keydown',e=>{
  if(suspended||cat.open||e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return
  const k=e.key.toLowerCase()
  if(k==='escape'){
   if(!$('panel').hidden||!$('infoCard').hidden){
    const opener=$('panel').hidden?'infoBtn':'tools';flyout();$(opener).focus({preventScroll:true})
   }else if(document.body.classList.contains('clear'))$('back').click()
   else if(!$('book').hidden)$('to3').click()
   return
  }
  if(e.target.matches('input,select'))return
  if(k==='h')$('clean').click();if(k==='f')$('full').click();if(k==='r')setView(shot)
  if(/^[0-9]$/.test(k))setView((+k+9)%10)
  if(k==='arrowright'||k==='arrowleft'){
   e.preventDefault();setView((shot+(k==='arrowright'?1:views.length-1))%views.length)
  }
 });
 window.onresize=()=>{if(!ready)return;positionFlyouts();let angle=detailActive?detailActive[4]:views[shot][4];cam.fov=theatreSeat?51:Math.min(112,2*Math.atan(Math.tan(angle*rad/2)*Math.max(1,(shot===9?1:1.46)/(innerWidth/innerHeight)))/rad);draw(true)};
 out.ondblclick=e=>{let r=new T.Raycaster();r.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);let hits=r.intersectObjects(world.children.filter(o=>o.visible));if(hits.length){let p=hits[0].point;ctrl.target.copy(p);cam.position.lerp(p,.44);ctrl.update();draw(true)}};
 window.audit={stats,views,setView,draw,cam,ctrl,world,R,keep,sun,stopSpin,grove:()=>grove,groveOn:groveEnabled};
}
start().catch(e=>{console.warn(e);offerAtlas(e.message==='WebGL 2 不可用'?'此窗口无法使用 WebGL 2。可用新版 Edge 或 Chrome 重试，或改用课堂图册。':'三维场景未能载入。'+e.message)});

