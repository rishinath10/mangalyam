// node render.cjs <months|receipt> <outDir> [stills: 0.1,2,...]   Frames -> silent mp4, and the sound cues as JSON.
const {chromium}=require("playwright");const fs=require("fs"),path=require("path"),{execFileSync}=require("child_process");
const [,,name,out,stills]=process.argv;const FPS=30;
(async()=>{const b=await chromium.launch({args:["--allow-file-access-from-files"]});const open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on("pageerror",e=>console.log("ERR",e.message));await p.goto("file://"+path.join(__dirname,name+".html"));await p.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>{}))]));return p};
const p0=await open();const {dur,cues}=await p0.evaluate(()=>({dur:DUR,cues}));
if(stills){const T=stills.split(",").map(Number);for(const t of T){await p0.evaluate(t=>seek(t),t);await p0.screenshot({path:`${out}/${name}-${t}.png`})}console.log(name,dur.toFixed(2));return b.close()}
const n=Math.round(dur*FPS),dir=`${out}/f-${name}`;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});let next=0;const work=async p=>{for(let i;(i=next++)<n;){await p.evaluate(t=>seek(t),i/FPS);await p.screenshot({path:`${dir}/${String(i).padStart(5,"0")}.jpg`,type:"jpeg",quality:94})}};
await Promise.all([p0,await open(),await open()].map(work));await b.close();fs.writeFileSync(`${out}/${name}.json`,JSON.stringify({dur,cues}));
execFileSync("ffmpeg",["-loglevel","error","-y","-framerate",String(FPS),"-i",`${dir}/%05d.jpg`,"-c:v","libx264","-preset","veryfast","-crf","17","-pix_fmt","yuv420p","-movflags","+faststart",`${out}/${name}-silent.mp4`]);console.log(name,n,"frames",dur.toFixed(2)+"s")})().catch(e=>{console.log("STOP",e.message.slice(0,300));process.exit(1)});
