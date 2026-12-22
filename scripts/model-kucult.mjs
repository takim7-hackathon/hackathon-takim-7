// Modelleri yayın için küçültür: varliklar/*.glb (orijinal) → public/models/*.glb (küçük kopya).
// Doku 1024 px WebP olur; indeks/normal/uv daha küçük sayı türüyle yazılır. Üçgen sayısı değişmez.
// Görüntü işini tarayıcı yapar (ek paket gerekmez):
//   node scripts/model-kucult.mjs   → yazılan adresi tarayıcıda aç, "BİTTİ" yazınca kapanır.
import { createServer } from 'node:http';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PORT = 5199;
const SRC = resolve(import.meta.dirname, '../varliklar');
const OUT = resolve(import.meta.dirname, '../public/models');
const files = readdirSync(SRC).filter((f) => f.endsWith('.glb'));

function readGlb(buf) {
  const len = buf.readUInt32LE(12);
  return { json: JSON.parse(buf.subarray(20, 20 + len)), bin: buf.subarray(28 + len) };
}
const view = (g, i) => {
  const v = g.json.bufferViews[i];
  return g.bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
};

function shrink(g, webp) {
  const { json } = g;
  const chunks = []; const views = []; let offset = 0;
  const add = (buf, extra = {}) => {
    const pad = (4 - (buf.length % 4)) % 4;
    views.push({ buffer: 0, byteOffset: offset, byteLength: buf.length, ...extra });
    chunks.push(buf, Buffer.alloc(pad));
    offset += buf.length + pad;
    return views.length - 1;
  };
  const floats = (acc) => {
    const v = json.bufferViews[acc.bufferView];
    if (v.byteStride && v.byteStride !== { VEC2: 8, VEC3: 12 }[acc.type]) throw new Error('aralıklı veri desteklenmiyor');
    const raw = view(g, acc.bufferView).subarray(acc.byteOffset || 0);
    const n = acc.count * { SCALAR: 1, VEC2: 2, VEC3: 3 }[acc.type];
    return acc.componentType === 5126
      ? Float32Array.from({ length: n }, (_, i) => raw.readFloatLE(i * 4))
      : Uint32Array.from({ length: n }, (_, i) => (acc.componentType === 5125 ? raw.readUInt32LE(i * 4) : raw.readUInt16LE(i * 2)));
  };
  const bytes = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
  const done = new Set();
  for (const mesh of json.meshes) for (const p of mesh.primitives) {
    const each = [['INDEX', p.indices], ...Object.entries(p.attributes)];
    for (const [name, i] of each) {
      if (i === undefined || done.has(i)) continue;
      done.add(i);
      const acc = json.accessors[i];
      const data = floats(acc);
      if (name === 'INDEX') {
        const small = data.every((x) => x < 65535);
        acc.componentType = small ? 5123 : 5125;
        acc.bufferView = add(bytes(small ? Uint16Array.from(data) : data), { target: 34963 });
      } else if (name === 'NORMAL') {
        const out = new Int8Array(acc.count * 4);
        for (let k = 0; k < acc.count; k++) for (let c = 0; c < 3; c++) out[k * 4 + c] = Math.round(Math.max(-1, Math.min(1, data[k * 3 + c])) * 127);
        Object.assign(acc, { componentType: 5120, normalized: true });
        delete acc.min; delete acc.max;
        acc.bufferView = add(bytes(out), { target: 34962, byteStride: 4 });
      } else if (name === 'TEXCOORD_0' && data.every((x) => x >= 0 && x <= 1)) {
        Object.assign(acc, { componentType: 5123, normalized: true });
        delete acc.min; delete acc.max;
        acc.bufferView = add(bytes(Uint16Array.from(data, (x) => Math.round(x * 65535))), { target: 34962 });
      } else acc.bufferView = add(bytes(data), { target: 34962 });
      delete acc.byteOffset;
    }
  }
  if (done.size !== json.accessors.length || json.images.length !== 1) throw new Error('beklenmeyen dosya yapısı');
  json.images = [{ name: json.images[0].name, mimeType: 'image/webp', bufferView: add(webp) }];
  for (const t of json.textures) { t.extensions = { EXT_texture_webp: { source: t.source } }; delete t.source; }
  const ext = ['KHR_mesh_quantization', 'EXT_texture_webp'];
  json.extensionsUsed = [...new Set([...(json.extensionsUsed || []), ...ext])];
  json.extensionsRequired = [...new Set([...(json.extensionsRequired || []), ...ext])];
  json.bufferViews = views;
  json.buffers = [{ byteLength: offset }];
  let head = Buffer.from(JSON.stringify(json));
  head = Buffer.concat([head, Buffer.alloc((4 - (head.length % 4)) % 4, 0x20)]);
  const out = Buffer.alloc(20);
  out.write('glTF', 0); out.writeUInt32LE(2, 4); out.writeUInt32LE(28 + head.length + offset, 8);
  out.writeUInt32LE(head.length, 12); out.write('JSON', 16);
  const bh = Buffer.alloc(8); bh.writeUInt32LE(offset, 0); bh.write('BIN\0', 4);
  return Buffer.concat([out, head, bh, ...chunks]);
}

const PAGE = `<!doctype html><meta charset="utf-8"><title>Model küçültme</title><pre id="log"></pre><script type="module">
const log = (t) => { document.getElementById('log').textContent += t + '\\n'; };
for (const f of ${JSON.stringify(files)}) {
  const img = await createImageBitmap(await (await fetch('/doku/' + f)).blob());
  const s = Math.min(1, 1024 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height);
  const webp = await new Promise((r) => c.toBlob(r, 'image/webp', 0.86));
  if (webp.type !== 'image/webp') throw log('Bu tarayıcı WebP yazamıyor');
  log(img.width + ' px · ' + await (await fetch('/yaz/' + f, { method: 'POST', body: webp })).text());
}
log('BİTTİ'); fetch('/bitti', { method: 'POST' });
</script>`;

const server = createServer((req, res) => {
  const [, action, name] = req.url.split('/');
  if (action === '') { res.setHeader('content-type', 'text/html; charset=utf-8'); res.end(PAGE); return; }
  if (action === 'bitti' && req.method === 'POST') { res.end('tamam'); console.log('BİTTİ'); server.close(); server.closeIdleConnections(); setTimeout(() => process.exit(0), 300); return; }
  if (!files.includes(name)) { res.statusCode = 404; res.end(); return; }
  const src = readFileSync(resolve(SRC, name));
  const g = readGlb(src);
  if (action === 'doku') { res.setHeader('content-type', g.json.images[0].mimeType); res.end(view(g, g.json.images[0].bufferView)); return; }
  if (action === 'yaz' && req.method === 'POST') {
    const parts = [];
    req.on('data', (d) => parts.push(d)).on('end', () => {
      try {
        const out = shrink(g, Buffer.concat(parts));
        writeFileSync(resolve(OUT, name), out);
        const line = `${name}: ${Math.round(src.length / 1024)} KB → ${Math.round(out.length / 1024)} KB`;
        console.log(line); res.end(line);
      } catch (e) { console.error(name, e); res.statusCode = 500; res.end(`${name}: HATA ${e.message}`); }
    });
    return;
  }
  res.statusCode = 404; res.end();
});
server.listen(PORT, '127.0.0.1', () => console.log(`Tarayıcıda aç: http://localhost:${PORT}/`));
