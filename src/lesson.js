// The map is drawn from the same metric XY survey as the physical city.
// Coordinates for the text anchors refer to the teacher's slide 28.
export function lesson(plan,go){
 const paper=document.getElementById('paper');
 let xy=([x,y])=>[459+x/2.92,749-y/2.92].map(v=>+v.toFixed(2));
 const line=p=>p.map(xy).join(' ');
 let roads=[...plan.streets,plan.road];
 let paths=roads.map(p=>'<polyline points="'+line(p)+'"/>').join('');
 function wall(points){
  return '<polyline points="'+line(points)+'" fill="none" stroke="currentColor" stroke-width="2.7"/><polyline points="'+line(points)+'" fill="none" stroke="currentColor" stroke-width="5.8" stroke-dasharray="2.1 9.8"/>';
 }
 const button=(name,x,y,i,X=x,Y=y,type='',a=0)=>{
  const track=X===x&&Y===y?'':'<path d="M'+X+' '+Y+' L'+x+' '+y+'"/><circle cx="'+X+'" cy="'+Y+'" r="2.5"/>';
  return '<g tabindex="0" role="button" data-go="'+i+'" aria-label="'+name+'" class="anchor '+type+'">'+track+'<text transform="translate('+x+' '+y+') rotate('+a+')">'+name+'</text></g>'
 }
 const river=(name,x,y,i,a=0)=>button(name,x,y,i,x,y,'rname',a);
 const pin=(u,v,w,h,a=0)=>'<rect x="'+(u-w/2)+'" y="'+(v-h/2)+'" width="'+w+'" height="'+h+'" rx="1" transform="rotate('+a+' '+u+' '+v+')"/>';
 paper.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="6 320 945 698" role="group" aria-label="雅典城市平面示意图，点地名可进入三维景观">
 <defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(33)"><path d="M1 0V7" stroke="#c26642" opacity=".2"/></pattern>
 <pattern id="olive" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r=".74" fill="#887848" opacity=".19"/></pattern>
 <clipPath id="limit"><rect x="20" y="338" width="917" height="663"/></clipPath></defs>
 <rect x="14" y="332" width="929" height="675" fill="#f9f3e1" stroke="#9c916e" stroke-width=".7"/>
 <g clip-path="url(#limit)">
 <polygon points="${line(plan.wall)}" fill="#ede6c9"/><polygon points="${line(plan.wall)}" fill="url(#olive)"/>
 <polygon class="roman" points="${line(plan.extension)} ${line(plan.wall.slice(9,17).reverse())}" fill="url(#hatch)"/>
 <path fill="#e3caa7" d="M401 723Q438 690 494 707L509 729Q491 761 407 753Z M273 701Q315 644 368 691L344 719Z"/>
 <g fill="none" stroke-linecap="butt" stroke-linejoin="round">
 <g stroke="#398ea4" stroke-width="3.7"><polyline points="${line(plan.eridanos)}"/><polyline points="${line(plan.ilissos)}"/></g>
 <g stroke="#8b836e" stroke-width="3.1">${paths}</g><g stroke="#fff9e6" stroke-width="1.7">${paths}</g>
 <g color="#3a3d33">${wall(plan.wall)}${plan.port.map(wall).join('')}</g>
 <g color="#ab5336" class="roman">${wall(plan.extension)}</g></g>
 <g fill="#594630" stroke="#fff6df" stroke-width="1.6">${[plan.north,plan.east,plan.dip].map(p=>{const [x,y]=xy(p);return '<circle cx="'+x+'" cy="'+y+'" r="4.3"/>'}).join('')}</g>
 <g fill="#b25e42" stroke="#934e35" stroke-width=".5">
 ${pin(300,594,12,8,-12)}${pin(459,749,25,10,-13)}${pin(453,729,10,5,-13)}${pin(409,748,5,4)}${pin(418,741,10,7,-11)}
 ${pin(317,610,6,27,7)}${pin(329,586,6,15,7)}${pin(351,567,21,5,14)}${pin(355,649,29,6,3)}${pin(371,650,6,5,3)}${pin(652,821,36,14)}
 <path d="M477 814 A16 16 0 1 0 455 809L462 802 A8 8 0 1 1 472 804Z M215 735Q233 713 252 727L265 753Q241 756 215 735Z"/>
 </g><rect x="628" y="805" width="50" height="32" fill="none" stroke="#996f4f" stroke-width="1.7"/>
 <g class="legendText" fill="#293b37">
 ${button('阿哈奈门',520,361,1,520,380)}
 ${button('迪普利翁门',239,467,1,222,490)}
 ${button('狄奥查亚门',602,536,35,654,526)}
 ${button('古典时代居民常住区',461,463,7,461,463,'region')}
 ${river('艾 里 达 奈 斯 河',428,537,34,3)}
 ${river('伊 利 索 斯 河',702,902,1,-36)}
 ${button('提塞翁',262,590,6,300,594)}
 ${button('市场',355,612,4,355,612,'region')}
 ${button('雅典最高法院',305,704,1,343,703)}
 ${button('厄瑞克忒翁神庙',490,681,26,453,729)}
 ${button('雅典卫城',452,721,0,452,721,'region')}
 ${button('雅典娜神庙',359,770,27,409,748)}
 ${button('帕特农神庙',548,757,2,467,749)}
 ${button('狄奥尼索斯剧院',509,835,8,473,812)}
 ${button('奥林匹亚',612,862,35,650,826)}
 ${button('宙斯神庙',612,882,35)}
 ${button('北长墙（到比雷埃夫斯）',103,722,1,103,722,'minor',-43)}
 ${button('南长墙（到比雷埃夫斯）',141,982,1,141,982,'minor',-7)}
 <g class="roman">${button('罗马元首哈德良',785,473,35,785,473,'lateText')}${button('时期所加之城墙',785,494,35,786,517,'lateText')}</g>
 </g></g>
 <rect x="20" y="338" width="917" height="663" fill="none" stroke="#5e5b48" stroke-width="1.6"/>
 <g transform="translate(67 452)" fill="#3d4940" text-anchor="middle"><text y="-7" font-size="16">北</text><path d="M0 0L-8 33 0 25 8 33Z"/></g>
 <g transform="translate(785 921)" font-size="16" fill="#2e352e"><rect width="152" height="80" fill="#f8f1de" stroke="#8b8065"/><path d="M18 24h62" stroke="#8b836e" stroke-width="4"/><path d="M18 24h62" stroke="#fff9e6" stroke-width="2"/><text x="93" y="29">道路</text><path d="M18 55h62" stroke="#3a3d33" stroke-width="2.7"/><path d="M18 55h62" stroke="#3a3d33" stroke-width="5.8" stroke-dasharray="2.1 9.8"/><text x="93" y="60">城墙</text></g></svg>`
 const svg=paper.querySelector('svg');
 const activate=e=>{const n=e.target.closest('[data-go]');if(n){e.preventDefault();go(+n.dataset.go)}};
 svg.onclick=activate;svg.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')activate(e)};
 let zoom=1,x=0,y=0,grip;
 function update(){svg.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')'}
 function magnify(f){zoom=Math.min(4,Math.max(1,f));x=y=0;update()}
 document.getElementById('plus').onclick=()=>magnify(zoom*1.35);
 document.getElementById('minus').onclick=()=>magnify(zoom/1.35);
 document.getElementById('fit').onclick=()=>magnify(1);
 paper.onwheel=e=>{e.preventDefault();magnify(zoom*(e.deltaY<0?1.22:.82))};
 paper.onpointerdown=e=>{if(zoom>1&&!e.target.closest('[data-go]')){grip=[e.clientX-x,e.clientY-y];paper.setPointerCapture(e.pointerId)}};
 paper.onpointermove=e=>{if(grip){let a=(zoom-1)*paper.clientWidth*.5,b=(zoom-1)*paper.clientHeight*.5;x=Math.min(a,Math.max(-a,e.clientX-grip[0]));y=Math.min(b,Math.max(-b,e.clientY-grip[1]));update()}};
 paper.onlostpointercapture=paper.onpointercancel=paper.onpointerup=()=>grip=null;
 return ()=>magnify(1)
}
