import {spawn} from 'node:child_process';import fs from 'node:fs';import {pathToFileURL} from 'node:url';
export const sim=await import(pathToFileURL('C:/Projeler/hackathon-takim-7/src/sim/index.js'));
const src=fs.readFileSync('C:/Projeler/hackathon-takim-7/tests/balance.test.js','utf8');
export const PLAN=eval(src.match(/const PLAN = (\[[\s\S]*?\n\]);/)[1]);
export function gun(n,region){let s=sim.createInitialState(region),k=0;while(s.phase==='playing'){while(k<PLAN.length){const [t,x,z]=PLAN[k];if(sim.balance.STRUCTURES[t].unlockDay>s.day)break;const r=sim.place(s,t,x,z);if(!r.ok)break;s=r.state;k++;}if(s.day>=n)break;s=sim.endDay(s).state;}return s;}
export const uyu=ms=>new Promise(r=>setTimeout(r,ms));
const URLB='https://takim7-hackathon.github.io/hackathon-takim-7/';
export async function ac(port,W=1600,H=900,ek=[]){
 const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+process.cwd()+'/prof'+port,`--window-size=${W+17},${H+152}`,'--force-device-scale-factor='+(1920/W),'--use-angle=d3d11','--enable-gpu','--mute-audio','--no-first-run','--auto-accept-this-tab-capture','--autoplay-policy=no-user-gesture-required','--disable-renderer-backgrounding','--disable-background-timer-throttling','--allow-file-access-from-files',...ek,'about:blank']);
 let t;for(let i=0;i<40;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page');if(t)break}catch{}await uyu(300)}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const bek={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){bek[m.id]?.(m);delete bek[m.id]}};
 const c=(method,params={})=>new Promise(r=>{const i=++id;bek[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 const js=async x=>{const r=await c('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true});if(r.error||r.result?.exceptionDetails)console.log('HATA',JSON.stringify(r.error||r.result.exceptionDetails.exception?.description).slice(0,400));return r.result?.result?.value};
 await c('Page.enable');
 const foto=async ad=>{const r=await c('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(ad+'.jpg',Buffer.from(r.result.data,'base64'))};
 let fx=800,fy=500;
 const imlec=`(()=>{if(document.getElementById('imlec'))return;const d=document.createElement('div');d.id='imlec';d.style.cssText='position:fixed;left:0;top:0;z-index:99999;pointer-events:none;width:26px;height:26px;transform:translate(800px,500px)';d.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l15 11-7 1-4 7z" fill="#fff" stroke="#111" stroke-width="1.4"/></svg>';document.documentElement.append(d);addEventListener('mousemove',e=>{d.style.transform='translate('+(e.clientX-3)+'px,'+(e.clientY-2)+'px)'},true)})()`;
 const git=async(x,y,ms=600)=>{const x0=fx,y0=fy,t0=Date.now();for(;;){const k=Math.min(1,(Date.now()-t0)/ms),e=k*k*(3-2*k);fx=x0+(x-x0)*e;fy=y0+(y-y0)*e;await c('Input.dispatchMouseEvent',{type:'mouseMoved',x:fx,y:fy});if(k>=1)break;await uyu(16)}};
 const bas=async()=>{await uyu(120);await c('Input.dispatchMouseEvent',{type:'mousePressed',x:fx,y:fy,button:'left',buttons:1,clickCount:1});await uyu(70);await c('Input.dispatchMouseEvent',{type:'mouseReleased',x:fx,y:fy,button:'left',clickCount:1})};
 const yer=async sel=>js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
 const tik=async(sel,ms)=>{const p=await yer(sel);if(!p){console.log('YOK',sel);return false}await git(p[0],p[1],ms);await bas();return true};
 const yukle=async(state,ay={})=>{const A=JSON.stringify(JSON.stringify({pauseAtDayEnd:true,guide:true,sound:true,openingSeen:true,...ay}));
  await c('Page.navigate',{url:URLB});await uyu(1500);await js(`localStorage.setItem('takim7-habitat-settings-v1',${A});${state?`localStorage.setItem('takim7-habitat-save-v1',${JSON.stringify(sim.serializeState(state))})`:`localStorage.removeItem('takim7-habitat-save-v1')`}`);await c('Page.navigate',{url:URLB});await uyu(3500);await js(imlec)};
 const basla=()=>js(`(async()=>{const st=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:30},width:{ideal:1920},height:{ideal:1080},cursor:'never'},preferCurrentTab:true,selfBrowserSurface:'include'});await new Promise(r=>setTimeout(r,1500));const s=st.getVideoTracks()[0].getSettings();const m=['video/mp4;codecs=avc1.640033','video/webm;codecs=vp9,opus'].find(x=>MediaRecorder.isTypeSupported(x));window.__p=[];window.__r=new MediaRecorder(st,{mimeType:m,videoBitsPerSecond:24e6,audioBitsPerSecond:192e3});__r.ondataavailable=e=>__p.push(e.data);__r.start(1000);return m+' '+s.width+'x'+s.height+'@'+s.frameRate+' ses:'+st.getAudioTracks().length})()`);
 const bitir=async dosya=>{const n=await js(`(async()=>{await new Promise(r=>{__r.onstop=r;__r.stop()});window.__b=new Blob(__p,{type:__r.mimeType});return __b.size})()`);const ps=[];for(let i=0;i<n;i+=6e6){ps.push(Buffer.from(await js(`(async()=>{const b=__b.slice(${i},${i+6e6});return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)})})()`),'base64'))}fs.writeFileSync(dosya,Buffer.concat(ps));console.log(dosya,(n/1e6).toFixed(1)+' MB')};
 const kapat=async()=>{await Promise.race([c('Browser.close'),uyu(3000)])};
 return {c,js,foto,git,bas,yer,tik,yukle,basla,bitir,kapat};
}
