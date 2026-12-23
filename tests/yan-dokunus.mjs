// Ekranda ikinci bir parmak/avuç dururken düğmeler çalışmalı; tek parmakta çift basış, kaydırmada yanlış basış olmamalı.
// Kullanım: node yan-dokunus.mjs <index.html>  (~15 sn)
import {createRequire} from 'module';import path from 'path';
const {chromium}=createRequire(import.meta.url)('playwright');
const errors=[],b=await chromium.launch(),c=await b.newContext({viewport:{width:900,height:415},hasTouch:true,isMobile:true}),p=await c.newPage();
p.on('pageerror',e=>errors.push(e.message));
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForFunction(()=>!document.querySelector('#load'));
const cdp=await c.newCDPSession(p),yolla=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints}),S={x:12,y:300,id:1};
await p.evaluate(()=>{window.__n={};for(const k in ACT){const f=ACT[k];if(typeof f==='function')ACT[k]=(...a)=>{__n[k]=(__n[k]||0)+1;return f(...a)}}});
const bas=async(sec,basili,eylem,bekle,sure=90)=>{const l=p.locator(sec).first();if(!await l.count()){errors.push(`${basili?'iki':'tek'} parmak ${sec}: ekranda yok (`+await p.evaluate(()=>state+'/'+menu)+')');return}await l.scrollIntoViewIfNeeded();await p.waitForTimeout(250);const q=await l.boundingBox(),T={x:q.x+q.width/2,y:q.y+q.height/2,id:2},d=basili?[S]:[];
  await p.evaluate(()=>{__n={}});await yolla('touchStart',[...d,T]);await p.waitForTimeout(sure);await yolla('touchEnd',basili?[T]:[]);await p.waitForTimeout(550);
  const r=await p.evaluate(k=>[state+'/'+menu,__n[k]|0],eylem);if(r[0]!==bekle||r[1]!==1)errors.push(`${basili?'iki':'tek'} parmak ${sec}: ${r} (beklenen ${bekle},1)`)};
const tur=async v=>{for(const[a,m]of[['chap','title/chap'],['back','title/title'],['town','title/town'],['back','title/title'],['bag','title/bag'],['back','title/title'],['set','title/set'],['back','title/title']])await bas(`#scr [data-a=${a}]`,v,a,m)};
await tur(false);await bas('#scr [data-a=town]',false,'town','title/town',900);await bas('#scr [data-a=back]',false,'back','title/title');
await yolla('touchStart',[S]);await tur(true);
await p.evaluate(()=>{loadChapter(0);startRun(false)});await p.waitForTimeout(400);await bas('#pbtn',true,'pause','play/pause');await bas('#scr [data-a=home]',true,'home','title/title');await yolla('touchEnd',[]);
// kaydırma basış sayılmaz
await bas('#scr [data-a=town]',false,'town','title/town');await p.evaluate(()=>{__n={}});
{const q=await p.locator('#scr [data-a=back]').first().boundingBox(),x=q.x+q.width/2,y=Math.min(q.y+q.height/2,395);await yolla('touchStart',[{x,y,id:3}]);for(let i=1;i<9;i++){await yolla('touchMove',[{x,y:y-i*12,id:3}]);await p.waitForTimeout(16)}await yolla('touchEnd',[]);await p.waitForTimeout(500);
 const r=await p.evaluate(()=>[menu,Object.keys(__n).join()]);if(r[0]!=='town'||r[1])errors.push('kaydırma basış saydı: '+r)}
// harita her kayıtlı bölümde açılmalı (21 günlük ve 25/26 modlar haritada yok; v32.1'de Oyna ve Geri ölüyordu)
for(const cur of [21,22,24,25,26,7]){const c2=await b.newContext({viewport:{width:900,height:415},hasTouch:true,isMobile:true}),q=await c2.newPage();q.on('pageerror',e=>errors.push('cur'+cur+' '+e.message));
 await q.addInitScript(cur=>{const d=[0,1,2,4,5,6];localStorage['efsane-yolu-v1']=JSON.stringify({v:1,cur,lvs:Array.from({length:27},(_,i)=>({done:d.includes(i)?1:0,star:d.includes(i)?3:0,best:90,chest:[],coin:[],cp:-1}))})},cur);
 await q.goto('file://'+path.resolve(process.argv[2]));await q.waitForFunction(()=>!document.querySelector('#load'));
 const r=[await q.evaluate(()=>CH)];for(const a of ['chap','back','town','back','shop','back','chap']){await q.locator(`#scr [data-a=${a}]`).first().tap({timeout:3000}).catch(()=>errors.push('cur'+cur+' '+a+' basılamadı'));r.push(await q.evaluate(()=>menu))}
 r.push(await q.evaluate(()=>MCH));if(r.slice(1,8).join()!=='chap,title,town,title,shop,title,chap')errors.push('cur'+cur+': '+r);console.log('cur',cur,r.join(' '));await c2.close()}
// oturum içinde: günlük / Altın Avı / Hayatta Kalma başlat → ana menü → harita
for(const n of [21,25,26]){const r=await p.evaluate(n=>{SV.lvs[2].done=1;ACT.home();loadChapter(n);startRun(false);ACT.pause();ACT.home();ACT.chap();const a=menu;ACT.back();return a+menu},n);if(r!=='chaptitle')errors.push('mod'+n+' '+r)}
console.log('errors',errors);await b.close();process.exit(errors.length?1:0);
