const {chromium}=require("playwright");const out=process.argv[2];
const shots=[["host",2,"host"],["wide",2.5,"wide"],["detail",1.5,"detail"],["quote",2,"quote"],["fine-host",2,"fine-host"],["fine-wide",2,"fine-wide"],["church-wide",1.5,"church"]];
(async()=>{const b=await chromium.launch({args:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});const p=await b.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1.5});
await p.goto("http://localhost:5178/three?id=adult-mock/01-confession");await p.waitForTimeout(8000);
const secs=await p.evaluate(()=>LessonPlayer.sections.map(s=>[s.id,s.t0,s.t1]));
await p.addStyleTag({content:"#stage button,#stage [class*=play]{opacity:0!important}"});
for(const [id,off,name] of shots){const s=secs.find(x=>x[0]===id);
await p.evaluate((t)=>{const b=document.querySelector("#chips button");b.dataset.t=t;b.click()},s[1]+off);await p.waitForTimeout(2500);
await p.evaluate((q)=>{document.getElementById("mockq")?.remove();if(!q)return;const st=document.querySelector("#stage");st.style.position="relative";const d=document.createElement("div");d.id="mockq";
d.style.cssText="position:absolute;right:5%;bottom:9%;width:44%;background:rgba(18,12,10,.82);border-left:4px solid #c79a3e;padding:22px 26px;color:#f5ead8;font:400 25px/1.4 Georgia,'DejaVu Serif',serif;border-radius:4px;z-index:50";
d.innerHTML="“While he was still a long way off, his father caught sight of him, and was <span style='color:#e9c46a'>filled with compassion</span>.”<div style='margin-top:12px;font:600 15px/1 Georgia,serif;letter-spacing:.12em;text-transform:uppercase;color:#c79a3e'>Luke 15:20</div>";st.appendChild(d);
const c=document.createElement("div");c.id="mockc";c.style.cssText="position:absolute;left:3%;bottom:4%;color:rgba(245,234,216,.7);font:italic 14px Georgia,serif;z-index:50";c.textContent="Rembrandt, The Return of the Prodigal Son, about 1668";d.appendChild(c);c.style.position="fixed";},name==="quote");
await (await p.$("#stage")).screenshot({path:`${out}/${name}.png`})}
await b.close()})()
