import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { loadEntry } from './models.js';

// Faz 3 birleştirme vitrini: 24 yapı kategori satırlarında, 4 astronot son satırda.
// Yerleşim kuralları (kare, mesafe) Faz 4'te; burada yalnızca modeller yan yana.
const SPACING = 4.3;

// Geçici blok etiketi soluk, yüklenemeyen kırmızı çerçeveli (index.html stilleri).
function makeLabel(text, tag, status) {
  const el = document.createElement('div');
  el.className = `label label-${status}`;
  el.title = status === 'model' ? text : `${text} · ${status === 'hata' ? 'yüklenemedi' : 'geçici blok'}`;
  const badge = tag ? `<span class="badge badge-${tag.toLowerCase()}">${tag}</span>` : '';
  el.innerHTML = `${text}${badge}`;
  const label = new CSS2DObject(el);
  label.position.set(0, 2.3, 0);
  return label;
}

async function addRow(parent, entries, rowIndex, colorOf) {
  const offset = ((entries.length - 1) * SPACING) / 2;
  const results = await Promise.all(entries.map((e) => loadEntry(e, colorOf(e))));
  results.forEach(({ object, status }, i) => {
    const entry = entries[i];
    object.position.set(i * SPACING - offset, 0, rowIndex * SPACING);
    object.add(makeLabel(entry.name, entry.tag, status));
    object.userData.id = entry.id;
    parent.add(object);
  });
  return results;
}

export async function buildShowcase(content, crew) {
  const root = new THREE.Group();
  const colorById = Object.fromEntries(content.categories.map((c) => [c.id, c.color]));
  const rows = content.categories.map((c) => content.structures.filter((s) => s.category === c.id));
  const startRow = -(rows.length) / 2;

  const all = [];
  for (let r = 0; r < rows.length; r++) {
    all.push(...(await addRow(root, rows[r], startRow + r, (e) => colorById[e.category])));
  }
  all.push(...(await addRow(root, crew.crew, startRow + rows.length, () => crew.color)));

  const ready = all.filter((r) => r.status === 'model').length;
  return { root, ready, total: all.length };
}
