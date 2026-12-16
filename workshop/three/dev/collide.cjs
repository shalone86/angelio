const {chromium}=require("/Users/shalone/quickstart/node_modules/playwright");
(async()=>{const b=await chromium.launch({channel:"chrome",args:["--use-angle=metal"]});
for(const id of process.argv.slice(2)){const p=await b.newPage({viewport:{width:800,height:600}});p.on("pageerror",e=>console.log("ERR",e.message));
await p.goto("http://localhost:5178/three?id="+encodeURIComponent(id));await p.waitForTimeout(4000);
const r=await p.evaluate(()=>LessonPlayer.stage.collisions());
console.log("== "+id+": "+r.length);for(const c of r)console.log(`  ${c.t}s ${c.place}: ${c.a} × ${c.b}`);await p.close()}
await b.close()})()
