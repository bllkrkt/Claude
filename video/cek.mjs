// node cek.mjs <proje> <three klasörü> <çıktı> <genişlik> <t1,t2,… | tüm> <toplam saniye> [işçi]
import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const{chromium}=createRequire(import.meta.url)('playwright');
const[,,proje,three,out,w,ts,sn='60',n='4']=process.argv,dir=path.dirname(new URL(import.meta.url).pathname);fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];const f=u.startsWith('/three/')?path.join(three,u.slice(7)):path.join(dir,u);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
await new Promise(r=>srv.on('listening',r));
const all=ts==='tüm',list=all?[...Array(sn*30).keys()].map(i=>[i,i/30]):ts.split(',').map(t=>[t,+t]);
const todo=list.filter(([k])=>!all||!fs.existsSync(`${out}/${String(k).padStart(5,'0')}.jpg`));let i=0;const t0=Date.now();
await Promise.all([...Array(+n)].map(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('HATA',e.stack.slice(0,400)));p.on('console',m=>m.type()==='error'&&!/favicon|404/.test(m.text())&&console.log(m.text().slice(0,300)));
 await p.goto(`http://localhost:${srv.address().port}/${proje}/sahne.html?w=${w}`);await p.waitForFunction('window.hazir',{timeout:60000});
 while(i<todo.length){const[k,t]=todo[i++];const d=await p.evaluate(t=>window.kare(t),t);const f=`${out}/${all?String(k).padStart(5,'0'):k}.jpg`;fs.writeFileSync(f+'.t',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(f+'.t',f)}
 await b.close()}));console.log(todo.length,'kare',(Date.now()-t0)/1000,'sn');srv.close();
