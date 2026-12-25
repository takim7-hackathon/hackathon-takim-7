// node montaj.mjs plan.json cikti.mp4 port
import {ac,uyu} from './lib.mjs';import fs from 'node:fs';import http from 'node:http';
const [,,pl,cikti,port]=process.argv;const plan=JSON.parse(fs.readFileSync(pl,'utf8'));
const tip={mp4:'video/mp4',mjs:'text/javascript',woff2:'font/woff2',jpg:'image/jpeg'};
const srv=http.createServer((q,r)=>{const p=decodeURIComponent(q.url.slice(1));if(!p){r.setHeader('content-type','text/html');return r.end('<meta charset=utf-8><body style="margin:0;background:#000">')}if(!fs.existsSync(p)){r.statusCode=404;return r.end()}const b=fs.readFileSync(p);r.setHeader('content-type',tip[p.split('.').pop()]||'application/octet-stream');r.end(b)}).listen(0);
const b=await ac(+port,1600,1000);await b.c('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port+'/'});await uyu(600);
const w=await b.js(`(async()=>{const P=${JSON.stringify(plan)};window.P=P;
for(const [ad,f,ur] of P.fontlar){const ff=new FontFace(ad,'url(/'+f+')',{weight:'400 700',unicodeRange:ur});await ff.load();document.fonts.add(ff)}
const S=await import('/ses.mjs');const ctx=new AudioContext({sampleRate:44100});await ctx.resume();const dst=ctx.createMediaStreamDestination();const lim=ctx.createDynamicsCompressor();lim.threshold.value=-6;lim.ratio.value=12;lim.connect(dst);
const bufs={};for(const s of P.sesler)bufs[s.ad]??=await S.renderSound(s.ad);
const blob={};for(const s of P.sahneler)blob[s.f]??=URL.createObjectURL(await(await fetch('/'+s.f)).blob());
for(const s of P.sahneler){if(/jpg$/.test(s.f)){const i=new Image;i.src=blob[s.f];await i.decode();s.v=i;s.res=1;continue}const v=document.createElement('video');v.muted=true;v.preload='auto';v.src=blob[s.f];v.playbackRate=1;await new Promise(r=>v.onloadeddata=r);v.currentTime=s.in;await new Promise(r=>v.onseeked=r);v.playbackRate=s.hiz||1;s.v=v}
const c=document.createElement('canvas');c.width=1920;c.height=1080;c.style.width='100%';document.body.append(c);const g=c.getContext('2d',{alpha:false});
const st=c.captureStream(30);st.addTrack(dst.stream.getAudioTracks()[0]);
const rec=new MediaRecorder(st,{mimeType:'video/mp4;codecs=avc1.640033,mp4a.40.2',videoBitsPerSecond:P.bit||12e6,audioBitsPerSecond:192e3});window.__p=[];rec.ondataavailable=e=>__p.push(e.data);
const yazi=(y,t)=>{const a=Math.min(1,(t-y.t0)/.35,(y.t1-t)/.35);if(a<=0)return;g.globalAlpha=a;g.textBaseline='alphabetic';
 if(y.tip==='baslik'){g.textAlign='center';g.shadowColor='#000';g.shadowBlur=24;g.fillStyle='#fff';g.font='600 104px Oxanium';g.fillText(y.a,960,y.y||470);g.font='400 40px "Exo 2"';g.fillStyle='#e9eef2';g.fillText(y.b||'',960,(y.y||470)+72);g.shadowBlur=0}
 else{g.font='600 '+(y.boy||46)+'px Oxanium';const w1=g.measureText(y.a).width;g.font='400 30px "Exo 2"';const w2=y.b?g.measureText(y.b).width:0;const w=Math.max(w1,w2)+88,h=y.b?134:92,x=960-w/2,yy=(y.y||928)-h;g.fillStyle='rgba(9,16,24,.88)';g.beginPath();g.roundRect(x,yy,w,h,18);g.fill();g.textAlign='center';g.fillStyle='#fff';g.font='600 '+(y.boy||46)+'px Oxanium';g.fillText(y.a,960,yy+(y.b?60:62));if(y.b){g.fillStyle='#f0b849';g.font='400 30px "Exo 2"';g.fillText(y.b,960,yy+106)}}
 g.globalAlpha=1};
const X=P.gecis??.3;let T0,n=0,son=0,mx=0;
const ciz=()=>{const t=ctx.currentTime-T0;n++;if(son)mx=Math.max(mx,t-son);son=t;g.fillStyle='#000';g.fillRect(0,0,1920,1080);
 for(const s of P.sahneler){if(t>s.t0-.12&&!s.cal&&t<s.t1){s.cal=1;s.res||s.v.play()}if(t>=s.t0&&t<s.t1+X){const x=s.sert?0:X;g.globalAlpha=x?Math.min(1,(t-s.t0)/x):1;const W=s.v.videoWidth||s.v.naturalWidth,H=s.v.videoHeight||s.v.naturalHeight,z=s.res?1.012+(s.ken??.06)*(t-s.t0)/(s.t1-s.t0):s.zoom||1.012,k=Math.max(1920/W,1080/H)*z,o=s.odak||[.5,.5];g.drawImage(s.v,(1920-W*k)*o[0],(1080-H*k)*o[1],W*k,H*k);g.globalAlpha=1}else if(t>=s.t1+X&&s.cal===1){s.res||s.v.pause();s.cal=2}}
 for(const y of P.yazilar)yazi(y,t);
 const kar=Math.max(P.ac?1-t/P.ac:0,(t-(P.sure-.8))/.7);if(kar>0){g.globalAlpha=Math.min(1,kar);g.fillStyle='#000';g.fillRect(0,0,1920,1080);g.globalAlpha=1}
 if(t<P.sure)requestAnimationFrame(ciz);else{rec.onstop=()=>{window.__b=new Blob(__p,{type:'video/mp4'});window.__bitti=n+' kare, en uzun ara '+(mx*1000|0)+' ms'};rec.stop()}};
g.fillRect(0,0,1920,1080);rec.start(1000);await new Promise(r=>setTimeout(r,30));T0=ctx.currentTime+.03;
for(const s of P.sesler){const o=ctx.createBufferSource();o.buffer=bufs[s.ad];const q=ctx.createGain();q.gain.value=s.v??1;o.connect(q).connect(lim);o.start(T0+s.t)}
requestAnimationFrame(ciz);return 'basladi'})()`);console.log(w);
if(w){await uyu(plan.sure*1000);let s;for(let i=0;i<40&&!s;i++){await uyu(400);s=await b.js('window.__bitti||""')}console.log(s);
const n=await b.js('__b.size'),ps=[];for(let i=0;i<n;i+=6e6)ps.push(Buffer.from(await b.js(`(async()=>{const x=__b.slice(${i},${i+6e6});return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(x)})})()`),'base64'));fs.writeFileSync(cikti,Buffer.concat(ps));console.log(cikti,(n/1e6).toFixed(1)+' MB')}
await b.kapat();process.exit(0);
