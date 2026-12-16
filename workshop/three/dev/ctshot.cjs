const {chromium}=require("/Users/shalone/quickstart/node_modules/playwright");
(async()=>{const b=await chromium.launch({channel:"chrome",args:["--use-angle=metal"]});const p=await b.newPage({viewport:{width:1280,height:720}});
p.on("pageerror",e=>console.log("ERR",e.message));p.on("console",m=>{if(m.type()==="error")console.log("CON",m.text())});
await p.goto("file://"+process.argv[2]);await p.waitForTimeout(4000);await p.screenshot({path:process.argv[3]});
await p.click("#b3");await p.waitForTimeout(2500);await p.screenshot({path:process.argv[4]});await b.close()})()
