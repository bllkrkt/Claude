const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const assets=path.resolve(__dirname,'../../src/main/assets'),meta=JSON.parse(fs.readFileSync(assets+'/index.html','utf8').match(/Object.assign\(SPM,(.*)\);/)[1]);
(async()=>{const b=await chromium.launch(process.env.CHROME?{channel:'chrome'}:{});try{
const p=await b.newPage(),dir=process.argv[2]||assets+'/spr';
let bad=[],repeat=[],count=0;
for(const [k,m] of Object.entries(meta)){
 if(!/^(h|b|bp|c|e)_/.test(k))continue;
 for(let tier=0;tier<(/^h_(war|arc|mag|asn)$/.test(k)?4:1);tier++){
 let key=k+(tier?'_'+tier:'');
 const q=await p.evaluate(async([m,data])=>{
 const im=new Image;im.src='data:image/webp;base64,'+data;await im.decode();
 const cv=document.createElement('canvas'),w=m.c;cv.width=cv.height=w;const x=cv.getContext('2d',{willReadFrequently:true});
 let bad=[],repeat=[],count=0;
 for(const [a,[row,n,,,off=0]]of Object.entries(m.a)){
 let ids=new Set;
 for(let i=0;i<n;i++){
 x.clearRect(0,0,w,w);x.drawImage(im,(off+i)*w,row*w,w,w,0,0,w,w);
 const d=x.getImageData(0,0,w,w).data;let area=0,hash=0,edge=false;
 for(let l=3;l<d.length;l+=4)if(d[l]>45){
 const j=l>>2;area++;hash=(Math.imul(hash,31)+j+d[l-1])|0;
 if(j%w===0||j%w===w-1||j<w||j>=w*(w-1))edge=true}
 if(edge||!area)bad.push([a,i,area]);ids.add(hash);count++;
 }
 if(ids.size<n)repeat.push([a,ids.size,n]);
 }
 return {bad,repeat,count}},[m,fs.readFileSync(dir+'/'+key+'.webp').toString('base64')]);
 if(q.bad.length)bad.push([key,q.bad]);if(q.repeat.length)repeat.push([key,q.repeat]);count+=q.count
 }}
 console.log(JSON.stringify({count,bad,repeat}));if(bad.length)process.exitCode=1
}finally{await b.close()}})();
