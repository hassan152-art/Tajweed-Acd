const http=require('http'),fs=require('fs'),path=require('path')
http.createServer((q,r)=>{const n=path.basename(q.url.split('?')[0])||'index.html'
 if(q.method==='POST'){const o=fs.createWriteStream(path.join(__dirname,'out-'+n));q.pipe(o);return o.on('finish',()=>r.end('ok'))}
 const f=path.join(__dirname,n);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}
 r.setHeader('Content-Type',{'.html':'text/html; charset=utf-8','.json':'application/json','.woff2':'font/woff2'}[path.extname(f)]||'text/plain');fs.createReadStream(f).pipe(r)}).listen(4598,'127.0.0.1')
