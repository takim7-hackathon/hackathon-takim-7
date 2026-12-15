import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Teknik sınır (CLAUDE.md kural 9), denge sayısı değil: model başına üçgen hedefi.
const TRIANGLE_LIMIT = 25000;
// Vitrinde her model bu boyda bir kutuya sığdırılır (sahne birimi).
const SLOT_SIZE = 1.6;

const loader = new GLTFLoader();

function countTriangles(object) {
  let count = 0;
  object.traverse((child) => {
    if (!child.isMesh) return;
    const geo = child.geometry;
    count += geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3;
  });
  return Math.round(count);
}

// Modeli SLOT_SIZE kutusuna sığdırır, tabanını y=0'a oturtur.
function fitToSlot(object) {
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const scale = SLOT_SIZE / Math.max(size.x, size.y, size.z);
  object.scale.setScalar(scale);
  const fitted = new THREE.Box3().setFromObject(object);
  const center = fitted.getCenter(new THREE.Vector3());
  object.position.set(-center.x, -fitted.min.y, -center.z);
  const wrapper = new THREE.Group();
  wrapper.add(object);
  return wrapper;
}

// Geçici blok (kit Faz 3 yedek planı): model gelene kadar kategori renginde küp.
export function makePlaceholder(color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(SLOT_SIZE * 0.7, SLOT_SIZE * 0.5, SLOT_SIZE * 0.7),
    new THREE.MeshStandardMaterial({ color, roughness: 0.8, transparent: true, opacity: 0.55 })
  );
  mesh.position.y = SLOT_SIZE * 0.25;
  const group = new THREE.Group();
  group.add(mesh);
  return group;
}

// entry.model doluysa GLB'yi yükler; yoksa ya da yüklenemezse geçici blok döner.
export async function loadEntry(entry, color) {
  if (!entry.model) return { object: makePlaceholder(color), status: 'geçici' };
  try {
    const url = `${import.meta.env.BASE_URL}models/${entry.model}`;
    const gltf = await loader.loadAsync(url);
    const triangles = countTriangles(gltf.scene);
    if (triangles > TRIANGLE_LIMIT) {
      console.warn(`${entry.name}: ${triangles} üçgen, hedef ${TRIANGLE_LIMIT}.`);
    }
    return { object: fitToSlot(gltf.scene), status: 'model', triangles };
  } catch (err) {
    console.error(`${entry.name}: model yüklenemedi (${entry.model}).`, err);
    return { object: makePlaceholder(color), status: 'hata' };
  }
}
