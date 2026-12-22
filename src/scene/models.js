import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Modeller `public/models/<dosya>` altından yüklenir (Faz 3). Dosya yoksa sahne geçici blok gösterir.
const TRIANGLE_LIMIT = 25000; // CLAUDE.md kural 9 (performans hedefi)
export const SLOT_SIZE = 0.72; // bir ızgara karesine sığacak model boyu (sahne birimi)

const loader = new GLTFLoader();
const assetCache = new Map();

export const MODEL_TRIANGLE_LIMIT = TRIANGLE_LIMIT;

export function countTriangles(object) {
  let count = 0;
  object.traverse((child) => {
    if (!child.isMesh) return;
    const geo = child.geometry;
    count += geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3;
  });
  return Math.round(count);
}

// Geçici blok (kit Faz 3 yedek planı): kategori renginde küp + taban plakası.
export function makePlaceholder(color = 0x5fb3e8) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.36, 0.5),
    new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.22 }),
  );
  body.position.y = 0.2;
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.035, 0.62),
    new THREE.MeshStandardMaterial({ color: 0x26333e, roughness: 0.95 }),
  );
  base.position.y = 0.02;
  group.add(base, body);
  group.userData.isPlaceholder = true;
  return group;
}

// GLB'yi bir kez yükler (önbellek); hata olursa null döner, çağıran geçici blokta kalır.
export function loadModelAsset(file) {
  if (!assetCache.has(file)) {
    const url = `${import.meta.env.BASE_URL}models/${file}`;
    assetCache.set(file, loader.loadAsync(url).then((gltf) => {
      const triangles = countTriangles(gltf.scene);
      if (triangles > TRIANGLE_LIMIT) {
        console.warn(`${file}: ${triangles} üçgen, hedef ${TRIANGLE_LIMIT}.`);
      }
      return gltf.scene;
    }).catch((err) => {
      console.error(`Model yüklenemedi (${file}).`, err);
      return null;
    }));
  }
  return assetCache.get(file);
}

// Yüklenen modeli kareye sığdırır: klonlar (materyaller ayrı), ölçekler, tabanı y=0'a oturtur.
// yawDeg (structures.json "modelYaw"): modelin bağlantı ağzını +z'ye (kapı yönü, K-042) çevirir.
export function instantiateModel(source, yawDeg = 0) {
  const clone = source.clone(true);
  clone.position.set(0, 0, 0);
  clone.traverse((o) => {
    if (!o.isMesh) return;
    o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
  });
  const box = new THREE.Box3().setFromObject(clone);
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 1e-6);
  clone.scale.multiplyScalar(SLOT_SIZE / maxDim);
  clone.updateMatrixWorld(true);
  const fitted = new THREE.Box3().setFromObject(clone);
  const center = fitted.getCenter(new THREE.Vector3());
  clone.position.x -= center.x;
  clone.position.z -= center.z;
  clone.position.y -= fitted.min.y;
  const wrapper = new THREE.Group();
  wrapper.add(clone);
  wrapper.rotation.y = (yawDeg * Math.PI) / 180;
  wrapper.userData.isModel = true;
  return wrapper;
}
