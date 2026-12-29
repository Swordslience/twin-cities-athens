const fs=require('fs'),data=JSON.parse(fs.readFileSync('assets/views.json','utf8'))
const names={hd:['贴图高清版','双城纪_雅典篇_R10.1_贴图高清版.html'],lite:['轻量版','双城纪_雅典篇_R10.1_轻量版.html'],ultra:['最高画质','双城纪_雅典篇_R10.1.html'],atlas:['离线图册','雅典_离线课堂图册_R10.1.html']}
const nav=Object.entries(names).map(([k,[label,file]])=>'<a id="'+k+'" href="'+file+'#view=1">'+label+'<span>↗</span></a>').join('')
const opts=data.map((name,i)=>'<option value="'+(i+1)+'">'+String(i+1).padStart(2,'0')+'　'+name+'</option>').join('')
const cover='data:image/jpeg;base64,'+fs.readFileSync('assets/cover.jpg').toString('base64')
fs.writeFileSync('out/00_雅典_R10.1_课堂入口.html',fs.readFileSync('src/entry.html','utf8').replace('@@COVER@@',cover).replace('@@OPTIONS@@',opts).replace('@@LINKS@@',nav))
