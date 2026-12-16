const {chromium}=require("/Users/shalone/quickstart/node_modules/playwright");const S=process.argv[2],shots=JSON.parse(process.argv[3]);
(async()=>{const b=await chromium.launch({channel:"chrome",args:["--use-angle=metal"]});const p=await b.newPage({viewport:{width:1280,height:900}});p.on("pageerror",e=>console.log("ERR",e.message));p.on("console",m=>{if(m.type()==="error"&&!/404/.test(m.text()))console.log("CONSOLE",m.text())});
await p.goto("http://localhost:5178/three?id="+encodeURIComponent(""+(process.env.LID||"believe-3d/01-who-is-god")+""));await p.waitForTimeout(5000);
const err=await p.evaluate(()=>document.body.innerText.match(/can't find[^\n]*|Error[^\n]*/)?.[0]);if(err)console.log("PAGE",err);
const secs=await p.evaluate(()=>LessonPlayer.sections.map(s=>[s.id,s.t0,s.t1]));
for(const [id,off,name] of shots){const s=secs.find(x=>x[0]===id);const t=off<0?s[2]+off:s[1]+off;
await p.evaluate((t)=>{const b=document.querySelector("#chips button");b.dataset.t=t;b.click()},t);await p.waitForTimeout(1200);
await p.addStyleTag({content:"#stage button,#stage [class*=play]{opacity:0!important}"});await (await p.$("#stage")).screenshot({path:`${S}/${process.env.OUT||"who"}/${name}.png`})}
await b.close()})()
