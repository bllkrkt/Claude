const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const base=path.resolve(__dirname,'../../src/main/assets'),h=fs.readFileSync(path.join(base,'index.html'),'utf8');
const meta=JSON.parse(h.match(/Object.assign\(SPM,(.*)\);/)[1]);
(async()=>{
 const b=await chromium.launch(process.env.CHROME?{channel:'chrome'}:{});
 try{
 const pg=await b.newPage();
 await pg.addScriptTag({path:path.join(__dirname,'art.js')});
 let total=0,files=0;
 const dest=process.argv[2]||path.join(base,'spr');
 fs.mkdirSync(dest,{recursive:true});
 for(const [key,m] of Object.entries(meta)){
  if(!/^(h|b|bp|c|e)_/.test(key))continue;
  const hero=/^h_(war|arc|mag|asn)$/.test(key);
  for(let i=0;i<(hero?4:1);i++)for(let layer of hero?['','b','c']:['']){
   const name=key+(i?'_'+i:''),file=name+(layer?'_'+layer:'')+'.webp';
   if(process.argv[3]&&!new RegExp(process.argv[3]).test(file))continue;
   const {data,count}=await pg.evaluate(args=>sheet(...args),[name,m,layer]);
   fs.writeFileSync(path.join(dest,file),Buffer.from(data,'base64'));
   if(!layer)total+=count;files++
  }
 }
 console.log({files,total});
 }finally{await b.close()}
})();
