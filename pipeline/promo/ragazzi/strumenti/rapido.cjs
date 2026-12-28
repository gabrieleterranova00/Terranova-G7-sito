// dalla cartella di lavoro: node <qui>/rapido.cjs <nome> <t,t,...>: fotogrammi diretti dal browser, con errori e tempi
const {chromium}=require("playwright"),fs=require("fs"),G=__dirname+"/../../../galleria",Q=process.cwd();
(async()=>{const s=require(G+"/servi.cjs")(Q+"/comp"),b=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]}),p=await b.newPage({viewport:{width:1080,height:1920}});
p.on("pageerror",e=>console.log("ERR",e.message.slice(0,300),(e.stack||"").split("\n")[1]));p.on("console",m=>{if(m.type()=="error")console.log("LOG",m.text().slice(0,300));});
const z=Date.now();await p.goto(`http://127.0.0.1:${s.address().port}/`);await p.waitForFunction("!!(window.__timelines&&window.__timelines.video)",null,{timeout:15000,polling:200}).catch(()=>console.log("niente timeline"));console.log("pronto",Date.now()-z);
const d="snap/"+process.argv[2];fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true});
for(const t of process.argv[3].split(",").map(Number)){const a=Date.now();await p.evaluate(async t=>{const v=t<+document.querySelector("#chiude").dataset.start?document.querySelector("#apre"):document.querySelector("#chiude"),q=t-+v.dataset.start;v.style.visibility=q>=0&&q<+v.dataset.duration?"visible":"hidden";if(q>=0&&Math.abs(v.currentTime-q)>.01)await new Promise(k=>{v.onseeked=k;v.currentTime=q;setTimeout(k,1500)});window.__timelines.video.seek(t,false);},t);const m=Date.now()-a;await p.screenshot({path:`${d}/at-${t}s.png`});console.log(t,m,Date.now()-a);}
await b.close();s.close();})();
