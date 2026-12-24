// parcali (fragmented) mp4 -> standart mp4, goruntu/ses verisi aynen
import fs from 'node:fs';const [,,gir,cik]=process.argv;const B=fs.readFileSync(gir);
const kut=(a,z)=>{const o=[];for(let p=a;p<z;){let n=B.readUInt32BE(p),h=8;const t=B.toString('latin1',p+4,p+8);if(n===1){n=Number(B.readBigUInt64BE(p+8));h=16}if(n===0)n=z-p;o.push({t,p,n,b:p+h,e:p+n});p+=n}return o};
const bul=(k,...y)=>{let c=k;for(const t of y){c=kut(c.b,c.e).find(x=>x.t===t);if(!c)return null}return c};
const top=kut(0,B.length);const moov=top.find(x=>x.t==='moov');const box=(t,...d)=>{const g=Buffer.concat(d);const h=Buffer.alloc(8);h.writeUInt32BE(g.length+8);h.write(t,4,'latin1');return Buffer.concat([h,g])};
const u32=(...a)=>{const b=Buffer.alloc(a.length*4);a.forEach((x,i)=>b.writeUInt32BE(x>>>0,i*4));return b};const ham=k=>B.subarray(k.p,k.e);
const T=kut(moov.b,moov.e).filter(x=>x.t==='trak').map(tr=>{const tk=bul(tr,'tkhd'),v=B[tk.b];const md=bul(tr,'mdia','mdhd'),mv=B[md.b];return{tr,id:B.readUInt32BE(tk.b+(v?20:12)),ts:B.readUInt32BE(md.b+(mv?20:12)),tip:B.toString('latin1',bul(tr,'mdia','hdlr').b+8,bul(tr,'mdia','hdlr').b+12),s:[]}});
const trex={};for(const x of kut(bul(moov,'mvex').b,bul(moov,'mvex').e).filter(x=>x.t==='trex'))trex[B.readUInt32BE(x.b+4)]={d:B.readUInt32BE(x.b+12),z:B.readUInt32BE(x.b+16),f:B.readUInt32BE(x.b+20)};
let sira=[];
for(const mf of top.filter(x=>x.t==='moof'))for(const tf of kut(mf.b,mf.e).filter(x=>x.t==='traf')){
 const th=bul(tf,'tfhd'),fl=B.readUInt32BE(th.b)&0xffffff;let p=th.b+4;const id=B.readUInt32BE(p);p+=4;const tr=T.find(x=>x.id===id);let D={...trex[id]},base=mf.p;
 if(fl&1){base=Number(B.readBigUInt64BE(p));p+=8}if(fl&2)p+=4;if(fl&8){D.d=B.readUInt32BE(p);p+=4}if(fl&16){D.z=B.readUInt32BE(p);p+=4}if(fl&32){D.f=B.readUInt32BE(p);p+=4}
 const td=bul(tf,'tfdt');let dt=td?(B[td.b]?Number(B.readBigUInt64BE(td.b+4)):B.readUInt32BE(td.b+4)):null;let pos=base;
 for(const r of kut(tf.b,tf.e).filter(x=>x.t==='trun')){const f=B.readUInt32BE(r.b)&0xffffff,n=B.readUInt32BE(r.b+4);let q=r.b+8;if(f&1){pos=base+B.readInt32BE(q);q+=4}let ilk=null;if(f&4){ilk=B.readUInt32BE(q);q+=4}
  const par={id,p:pos,s:[]};for(let i=0;i<n;i++){let d=D.d,z=D.z,g=i===0&&ilk!==null?ilk:D.f,c=0;if(f&256){d=B.readUInt32BE(q);q+=4}if(f&512){z=B.readUInt32BE(q);q+=4}if(f&1024){g=B.readUInt32BE(q);q+=4}if(f&2048){c=B.readInt32BE(q);q+=4}
   const o={d,z,k:!(g&0x10000),c,dt};if(dt!==null)dt+=d;pos+=z;tr.s.push(o);par.s.push(o)}par.n=pos-par.p;sira.push(par)}}
for(const t of T){for(let i=0;i<t.s.length-1;i++)if(t.s[i+1].dt!==null)t.s[i].d=t.s[i+1].dt-t.s[i].dt;console.log(t.tip,t.s.length,'ornek',(t.s.reduce((a,x)=>a+x.d,0)/t.ts).toFixed(2)+' sn','ilk dt',t.s[0].dt,'anahtar',t.s.filter(x=>x.k).length,'c',t.s.some(x=>x.c))}
const MTS=1000,sure=t=>Math.round(t.s.reduce((a,x)=>a+x.d,0)/t.ts*MTS);const full=box('ftyp',Buffer.from('mp42\0\0\0\0mp42isom','latin1'));
const kur=ofs=>{const traks=T.map(t=>{
 const rle=(f)=>{const o=[];for(const s of t.s){const v=f(s);if(o.length&&o.at(-1)[1]===v)o.at(-1)[0]++;else o.push([1,v])}return o};
 const pr=sira.filter(x=>x.id===t.id);const stsc=[];pr.forEach((x,i)=>{if(!stsc.length||stsc.at(-1)[1]!==x.s.length)stsc.push([i+1,x.s.length,1])});
 const tt=rle(s=>s.d),ct=rle(s=>s.c);const stbl=[ham(bul(t.tr,'mdia','minf','stbl','stsd')),box('stts',u32(0,tt.length,...tt.flat()))];
 if(t.s.some(s=>s.c))stbl.push(box('ctts',u32(0x01000000,ct.length,...ct.flat())));
 if(t.tip==='vide'){const k=[];t.s.forEach((s,i)=>s.k&&k.push(i+1));stbl.push(box('stss',u32(0,k.length,...k)))}
 stbl.push(box('stsc',u32(0,stsc.length,...stsc.flat())),box('stsz',u32(0,0,t.s.length,...t.s.map(s=>s.z))),box('stco',u32(0,pr.length,...pr.map(x=>x.yeni+ofs))));
 const mi=bul(t.tr,'mdia','minf');const mh=kut(mi.b,mi.e).filter(x=>x.t!=='stbl').map(ham);
 const tk=Buffer.from(ham(bul(t.tr,'tkhd')));const tv=tk[8];if(tv)tk.writeBigUInt64BE(BigInt(sure(t)),8+28);else tk.writeUInt32BE(sure(t),8+20);tk[11]=3;
 const md=Buffer.from(ham(bul(t.tr,'mdia','mdhd')));const L=t.s.reduce((a,x)=>a+x.d,0);if(md[8])md.writeBigUInt64BE(BigInt(L),8+24);else md.writeUInt32BE(L,8+16);
 return box('trak',tk,box('mdia',md,ham(bul(t.tr,'mdia','hdlr')),box('minf',...mh,box('stbl',...stbl))))});
 const uz=Math.max(...T.map(sure));const mv=Buffer.alloc(100);mv.writeUInt32BE(MTS,12);mv.writeUInt32BE(uz,16);mv.writeUInt32BE(0x10000,20);mv.writeUInt16BE(0x100,24);mv.writeUInt32BE(0x10000,36);mv.writeUInt32BE(0x10000,52);mv.writeUInt32BE(0x40000000,68);mv.writeUInt32BE(Math.max(...T.map(t=>t.id))+1,96);
 return box('moov',box('mvhd',mv),...traks)};
let y=0;for(const x of sira){x.yeni=y;y+=x.n}const m0=kur(0);const m=kur(full.length+m0.length+8);const mh=Buffer.alloc(8);mh.writeUInt32BE(y+8);mh.write('mdat',4);
fs.writeFileSync(cik,Buffer.concat([full,m,mh,...sira.map(x=>B.subarray(x.p,x.p+x.n))]));console.log(cik,(fs.statSync(cik).size/1e6).toFixed(1)+' MB');
