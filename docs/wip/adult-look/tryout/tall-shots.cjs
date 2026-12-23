// node tall-shots.cjs <out folder> [section ids…]: screenshots of a try-out lesson (the studio must be running on 5178).
// LESSON=03-host-poses picks the poses lesson (default 02-tall-styles); DPR=2 for sharp ones.
const {chromium}=require("playwright");const out=process.argv[2],only=process.argv.slice(3);
(async()=>{const b=await chromium.launch({args:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});const p=await b.newPage({viewport:{width:1280,height:900},deviceScaleFactor:+(process.env.DPR||1)});
p.on("pageerror",e=>console.log("ERR",e.message));p.on("console",m=>{if(m.type()==="error"&&!/404/.test(m.text()))console.log("CONSOLE",m.text())});
await p.goto("http://localhost:5178/three?id=adult-mock/"+(process.env.LESSON||"02-tall-styles"));await p.waitForTimeout(16000);
const err=await p.evaluate(()=>document.body.innerText.match(/can't find[^\n]*|Error[^\n]*|No mark[^\n]*/)?.[0]);if(err)console.log("PAGE",err);
const secs=await p.evaluate(()=>LessonPlayer.sections.map(s=>[s.id,s.t0,s.t1]));
await p.addStyleTag({content:"#stage button,#stage [class*=play]{opacity:0!important}"});
for(const s of secs){if(only.length&&!only.includes(s[0]))continue;
await p.evaluate((t)=>{const b=document.querySelector("#chips button");b.dataset.t=t;b.click()},s[1]+1.5);await p.waitForTimeout(2200);
await (await p.$("#stage")).screenshot({path:`${out}/${s[0]}.png`})}
await b.close()})()
