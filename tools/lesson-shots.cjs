// Pictures of a 3D lesson at chosen moments. The Studio must be running (STUDIO_PORT, else 5178).
// node tools/lesson-shots.cjs <course>/<lesson> <outdir> '[["section",seconds,"name"],...]' [phone]   (no list: prints the sections and their times)
const {chromium}=require("playwright");const [,,L,O,J,PH]=process.argv;require("fs").mkdirSync(O,{recursive:true});
(async()=>{const b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});const p=await b.newPage({viewport:PH?{width:420,height:800}:{width:760,height:560}});
p.on("pageerror",e=>console.log("ERR",e.message));p.on("console",m=>{if(m.type()==="error"&&!/404/.test(m.text()))console.log("CON",m.text().slice(0,300))});
await p.goto(`http://localhost:${process.env.STUDIO_PORT||5178}/three?id=`+encodeURIComponent(L));await p.waitForFunction(()=>window.LessonPlayer?.timeline?.cues?.length,null,{timeout:60000}).catch(async()=>console.log("NOT READY",(await p.evaluate(()=>document.body.innerText)).slice(0,600)));await p.waitForTimeout(1500);
const secs=await p.evaluate(()=>LessonPlayer.sections.map(s=>[s.id,+s.t0.toFixed(1),+s.t1.toFixed(1)]));if(!J||J==="[]"){console.log(JSON.stringify(secs));}
for(const [id,off,name] of JSON.parse(J||"[]")){const s=secs.find(x=>x[0]===id);if(!s){console.log("no section",id);continue}const t=off<0?s[2]+off:s[1]+off;
await p.evaluate(t=>{const b=document.querySelector("#chips button");b.dataset.t=t;b.click()},t);await p.waitForTimeout(900);
await p.addStyleTag({content:"#bigplay{opacity:0!important}"});await (await p.$("#stage")).screenshot({path:`${O}/${name}.png`})}
await b.close()})();
