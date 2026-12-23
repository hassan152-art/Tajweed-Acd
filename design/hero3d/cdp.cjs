// A hidden Edge of our own (its own empty profile), driven over its debugging port
const {spawn}=require('child_process'),path=require('path')
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
exports.sleep=sleep
exports.open=async(port)=>{
  const p=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--no-first-run','--hide-scrollbars','--remote-debugging-port='+port,'--user-data-dir='+path.join(__dirname,'edge-9-'+port%3),'about:blank'],{stdio:'ignore'})
  // never wait forever: after MAX seconds stop our browser and say so
  setTimeout(()=>{console.log("STUCK: stopped after "+(process.env.MAX||50)+" seconds");p.kill();process.exit(2)},(process.env.MAX||50)*1000).unref()
  for(let i=0;i<40;i++){try{await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();break}catch{await sleep(250)}}
  const page=async(w,h,mobile)=>{
    const t=await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'})).json()
    const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r)
    let n=0;const wait=new Map(),errors=[]
    ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){wait.get(d.id)(d)}else if(d.method==='Runtime.exceptionThrown')errors.push(d.params.exceptionDetails.text)}
    const send=(method,params={})=>new Promise((r,j)=>{const id=++n;wait.set(id,d=>d.error?j(new Error(method+': '+d.error.message)):r(d.result));ws.send(JSON.stringify({id,method,params}))})
    await send('Page.enable');await send('Runtime.enable')
    await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:mobile?2:1.5,mobile:!!mobile})
    if(process.env.CALM)await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});const run=async e=>{const r=await send('Runtime.evaluate',{expression:`(async()=>{${e}})()`,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description);return r.result.value}
    return {send,run,errors,go:async(u,ms=2500)=>{await send('Page.navigate',{url:u});await sleep(ms)},shot:async(f,clip)=>{const r=await send('Page.captureScreenshot',{format:'png',...(clip&&{clip:{...clip,scale:1}})});require('fs').writeFileSync(f,Buffer.from(r.data,'base64'))}}
  }
  return {page,close:()=>p.kill()}
}
