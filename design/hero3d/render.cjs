// node render.cjs name w h samples [extra query, or pages]
const {open,sleep}=require('./cdp.cjs');const [name,w,h,n,extra]=process.argv.slice(2);(async()=>{const e=await open(9990+Number(process.env.PORT||0));const p=await e.page(1300,1000);await p.go('http://127.0.0.1:4598/index.html?w='+w+'&h='+h+'&n='+n+(extra?'&'+extra:''),500)
 let r;for(;;){r=await p.run('return [window.ready,window.bad,window.took,window.progress]');if(r[0])break;await sleep(400)}
 console.log(name,JSON.stringify(r));if(r[1])process.exit(1)
 const post=(file,expr)=>p.run('const x=document.querySelector("canvas");const b=await ('+expr+');await fetch("/'+file+'",{method:"POST",body:b});return Math.round(b.size/1024)+"KB"')
 console.log('png',await post(name+'.png','new Promise(r=>x.toBlob(r,"image/png"))'))
 for(const [s,q] of [[1,.8],[.55,.8]])console.log(s,await post(name+'-'+Math.round(w*s)+'.webp','(()=>{const c=document.createElement("canvas");c.width=Math.round(x.width*'+s+');c.height=Math.round(x.height*'+s+');const g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(x,0,0,c.width,c.height);return new Promise(r=>c.toBlob(r,"image/webp",'+q+'))})()'))
 e.close();process.exit(0)})().catch(x=>{console.log(x);process.exit(1)})
