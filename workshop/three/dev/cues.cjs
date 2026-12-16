const {chromium}=require("/Users/shalone/quickstart/node_modules/playwright");
(async()=>{const b=await chromium.launch({channel:"chrome"});const p=await b.newPage();
await p.goto("http://localhost:5178/three?id="+encodeURIComponent(process.argv[2]));await p.waitForTimeout(4000);
console.log(await p.evaluate(()=>{const L=LessonPlayer;const out=L.sections.map(s=>`${s.id} ${s.t0.toFixed(1)}-${s.t1.toFixed(1)}`);const tl=L.stage.timeline||L.timeline;return out.join("\n")+"\n"+(tl?tl.cues.filter(c=>c.camera||c.go).map(c=>`${c.t.toFixed(1)} ${c.go||""} ${c.camera||""}`).join("\n"):"no tl")}));await b.close()})()
