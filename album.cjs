const fs=require('fs')
const src=process.argv[2]||'assets/atlas-template.html'
let s=fs.readFileSync(src,'utf8').replaceAll('\r','')
if(!s.includes('R09 课堂图册')||!s.includes('select(0)\n</script>'))throw Error('请使用 R09 离线课堂图册')
s=s.replace('R09 课堂图册','R10.1 课堂图册').replace('select(0)\n</script>',`function initial(){
 const v=order.indexOf(Number(new URLSearchParams(location.hash.slice(1)).get('view'))-1);
 select(v<0?0:v)
}
initial();window.addEventListener('hashchange',initial)
</script>`)
fs.mkdirSync('out',{recursive:true})
fs.writeFileSync('out/雅典_离线课堂图册_R10.1.html',s)


