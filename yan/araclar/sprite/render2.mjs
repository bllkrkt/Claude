import { createRequire } from 'module';const { chromium } = createRequire('/home/user/Claude/tests/x.js')('playwright');
import fs from 'fs';
const cfgs=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const out=process.argv[3];fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const only=process.argv[4]?process.argv[4].split(','):null;const allMeta=fs.existsSync(out+'/meta.json')?JSON.parse(fs.readFileSync(out+'/meta.json')):{};
for(const [name,C] of Object.entries(cfgs)){if(only&&!only.includes(name))continue;const pg=await b.newPage();
 pg.on('console',m=>{if(m.type()==='error')console.log(name,'ERR',m.text().slice(0,160))});pg.on('pageerror',e=>console.log(name,'PE',e.message));
 await pg.addInitScript(c=>{window.CFG=c},C);await pg.goto('http://localhost:8765/render2.html');
 await pg.waitForFunction(()=>window.RES,null,{timeout:300000});const R=await pg.evaluate(()=>window.RES);
 fs.writeFileSync(out+'/'+name+'.png',Buffer.from(R.png.split(',')[1],'base64'));delete R.png;allMeta[name]=R;console.log(name,R.meta.map(m=>m.k+(m.miss?'!YOK':'')).join(' '));await pg.close()}
fs.writeFileSync(out+'/meta.json',JSON.stringify(allMeta));await b.close();
