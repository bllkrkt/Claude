const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const assets=path.resolve('yan/src/main/assets'),meta=JSON.parse(fs.readFileSync(assets+'/index.html','utf8').match(/Object.assign\(SPM,(.*)\);/)[1]);
const entries={};
for(const [k,m] of Object.entries(meta)){
 if(!/^(h|b|c|e)_/.test(k))continue;
 entries[k]=m;
 if(/^h_(war|arc|mag|asn)$/.test(k))for(let i=1;i<4;i++)entries[k+'_'+i]=m
}
const src=process.argv[2]||'../atlas-test';
const html=`<!doctype html><meta charset="utf-8"><title>Efsane Yolu • Animasyonlar</title>
<style>body{margin:auto;background:#081a2b;color:#fff1ce;font:13px system-ui}header{position:sticky;top:0;background:#0e2536;display:flex;align-items:center;justify-content:space-between;padding:10px 20px;z-index:1}h1{font:24px Georgia;margin:0}button,select{font:inherit;background:#244459;color:white;border:1px solid #80a3a5;padding:6px 12px;border-radius:7px}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:6px;padding:8px}figure{margin:0;border-radius:10px;overflow:hidden;background:radial-gradient(ellipse at center,#7492a3,#254361);text-align:center}canvas{width:100%;display:block}figcaption{background:#122738;padding:4px}small{color:#aeddee}</style>
<header><h1>Efsane Yolu · v33.2</h1><select id="action"><option value="all">Tüm hareketler</option></select><button id="stopper">Duraklat</button></header>
<main></main><script>
const entries=${JSON.stringify(entries)},actors=[],labels={idle:"Bekleme",run:"Koşu",a1:"Saldırı I",a2:"Saldırı II",sp:"Özel",roll:"Takla",hit:"Hasar",die:"Yenilgi",jump:"Sıçrama",cr:"Eğilme",wal:"Duvar",mv:"Hareket",atk:"Saldırı"};
for(let k in labels)action.add(new Option(labels[k],k))
for(const [key,m] of Object.entries(entries)){
 const fig=document.createElement("figure"),cv=document.createElement("canvas"),im=new Image(),caption=document.createElement("figcaption");
 cv.width=330;cv.height=265;im.src="./"+key+".webp";fig.append(cv,caption);document.querySelector("main").append(fig);
 actors.push({key,im,m,caption,x:cv.getContext("2d"),fig});
}
let paused=false,elapsed=0,last=0;
stopper.onclick=()=>{paused=!paused;last=performance.now();stopper.textContent=paused?"Oynat":"Duraklat"};
function show(t){
 for(const {key,im,m,caption,x,fig}of actors){
 let seq=Object.keys(m.a),a=action.value==="all"?seq[Math.floor(t/1450)%seq.length]:action.value;
 fig.hidden=!m.a[a];if(fig.hidden||!im.naturalWidth)continue;
 let [row,n,fps,loop,off=0]=m.a[a],i=Math.floor((t%1450)*fps/1000);i=loop?i%n:Math.min(n-1,i);
 x.clearRect(0,0,330,265);let w=m.c*178/m.h;
 x.drawImage(im,(i+off)*m.c,row*m.c,m.c,m.c,158-m.x*w,233-m.y*w,w,w);
 const [family,id,tier]=key.split('_'),names={war:'Savaşçı',arc:'Okçu',mag:'Büyücü',asn:'Suikastçı',sage:'Bilge',merch:'Tüccar',vil0:'Köylü I',vil1:'Köylü II',vil2:'Köylü III',vil3:'Köylü IV',slime:'Balçık',bat:'Yarasa',spider:'Örümcek',archer:'Goblin Okçu',imp:'İblis',frog:'Kurbağa',spore:'Spor',shade:'Hayalet',star:'Yıldız',crab:'Yengeç',jelly:'Denizanası',cog:'Çark',gob:'Goblin',wisp:'Ruh',storm:'Fırtına',asker:'Asker',kitap:'Kitap',koyun:'Koyun',beetle:'Böcek',knight:'Şövalye',mummy:'Mumya',skel:'İskelet',clock:'Saat',mimic:'Taklitçi',wolf:'Kurt',harpy:'Harpi',scorp:'Akrep',kok:'Kök Devi',golem:'Kristal Golem',heykel:'Firavun',mantar:'Spor Kralı',bekci:'Yıldız Bekçisi',saat:'Zaman Bekçisi',hortlak:'Ruh Lordu',yutucu:'Yıldız Yiyen',kadim:'Kadim Gölge',ayi:'Peluş Ayı',murek:'Mürekkep',ruya:'Rüya Hırsızı',kara:'Kara Şövalye',kral:'Gölge Kral',cadi:'Bataklık Cadısı',kartal:'Fırtına Kartalı',golge:'Gölge İkiz',kraken:'Derin Kraken',akrep:'Dev Akrep',ayna:'Ayna Kraliçesi',ejder:family==='c'?'Ejder':'Buz Ejderi',kemik:'Kemik Ejderi',yildiz:'Yarık Yutan',yilan:'Şelale Yılanı',firtina:'Fırtına Devi',tilki:'Tilki',peri:'Peri',baykus:'Baykuş',golgek:'Gölge Kedi'};
 const name=names[id]+(tier?' '+tier:'')+' · '+labels[a];if(caption.textContent!==name)caption.textContent=name
 }}
function tick(t){if(!paused&&t-last>50){elapsed+=t-last;show(elapsed);last=t}else if(paused)last=t;requestAnimationFrame(tick)}
action.onchange=()=>{elapsed=0;show(0)};requestAnimationFrame(tick)
</script>`;
fs.writeFileSync(src+'/index.html',html);
(async()=>{const b=await chromium.launch({channel:'chrome'});const pg=await b.newPage({viewport:{width:1340,height:850}});
await pg.goto(require('url').pathToFileURL(path.resolve(src,'index.html')).href);
console.log(await pg.evaluate(async()=>{paused=true;await Promise.all(actors.map(v=>v.im.decode()));show(0);return actors.length}));
await pg.screenshot({path:'../karakter33.png',fullPage:true});await b.close()})();
