const {chromium}=require("/Users/shalone/quickstart/node_modules/playwright");
(async()=>{const b=await chromium.launch({channel:"chrome"});const p=await b.newPage();p.on("pageerror",e=>console.log("ERR",e.message));
await p.goto("http://localhost:5178/three?id="+encodeURIComponent(process.argv[2]));await p.waitForTimeout(4000);
const r=await p.evaluate(([sec,offs,W,H])=>{const S=LessonPlayer.stage,T=S.THREE;const s=LessonPlayer.sections.find(x=>x.id===sec);const out=[];
for(const off of offs){const t=s.t0+off;S.update(t);const st=S.state(t);
for(const [thing,h] of Object.entries(st.holds)){if(!h.who)continue;const a=S.cast[h.who];a.group.updateMatrixWorld(true);const V=a.hand.userData.V;
let bread=null;S.scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry.parameters?.width===W&&o.geometry.parameters?.height===H)bread=o;});
const bc=a.hand.worldToLocal(bread.getWorldPosition(new T.Vector3())).divideScalar(V), g=bread.geometry.parameters, hb=[g.width/2/V,g.height/2/V,g.depth/2/V];
const hits=[];a.group.traverse(o=>{if(o.isInstancedMesh&&o.visible){const m=new T.Matrix4(),v=new T.Vector3();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld);const q=a.hand.worldToLocal(v.clone()).divideScalar(V);
if([0,1,2].every(k=>Math.abs(q.getComponent(k)-bc.getComponent(k))<0.5+hb[k]-0.01))hits.push([q.x,q.y,q.z].map(n=>n.toFixed(1)).join(","));}}});
out.push(`${off} ${thing}@${h.who} center ${[bc.x,bc.y,bc.z].map(n=>n.toFixed(2))} hits ${hits.join(" | ")||"none"}`);}}
return out.join("\n")},[process.argv[3],JSON.parse(process.argv[4]),0.18,0.09]);console.log(r);await b.close()})()
