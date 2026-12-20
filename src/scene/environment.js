import * as THREE from 'three';
import { GAME, EVENTS } from '../sim/balance.js';
import { regionOf, eventsOnDay } from '../sim/rates.js';
import { SUN_DIR } from './sun.js';

// Güneş alçaldığı için (10°) düz zemine daha az ışık düşer; yapılar okunur kalsın diye biraz güçlü.
const SUN_INTENSITY = 2.8;

// Canlılık öğeleri (Faz 5 kartı A): her biri durumdaki veriye bağlıdır, süs için sayı uydurulmaz.
//  · Güneş ışığı: bölge güneş çarpanı (K-025) ile parlaklık; kutupta güneş ufka yakın, açı alçak.
//  · Gün-gece: "uzun gece" olayı (K-020) sürerken güneş söner, sahne kararır.
//  · Yapı ışıkları: çalışan (bağlı) basınçlı yapıların pencere ışığı; gece belirginleşir.
//  · İniş tozu: çalışan iniş alanında toz; ikmal günü (RESUPPLY) yoğunlaşır (Apollo 12 tozu, NASA).
// Sahne durumu yalnızca OKUR.
const CELL = 1.0;
const wx = (gx) => (gx - (GAME.grid.cols - 1) / 2) * CELL;
const wz = (gz) => (gz - (GAME.grid.rows - 1) / 2) * CELL;
const LIT_TYPES = new Set(['life-support', 'sleep-quarters', 'galley', 'hygiene-exercise', 'greenhouse', 'medbay', 'central-hub', 'science-station']);

// Yumuşak yuvarlak ışık lekesi (dosya gerekmez)
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.35)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export class Environment {
  constructor(scene) {
    this.scene = scene;
    this.hemi = new THREE.HemisphereLight(0xc6dcf0, 0x16202a, 1.15);
    this.sun = new THREE.DirectionalLight(0xfff0d8, SUN_INTENSITY);
    // Güney kutbu: güneş ufka yakın (alçak açı) → uzun gölgeler. Yön arazi gölgesiyle aynı (sun.js).
    this.sun.position.copy(SUN_DIR).multiplyScalar(60);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera; // üs sahası ve çevresi (±18 birim ≈ 900 m)
    sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 20; sc.far = 110;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.03;
    this.rim = new THREE.DirectionalLight(0x6fa8d6, 0.65);
    this.rim.position.set(8, 5, -9);
    scene.add(this.hemi, this.sun, this.rim);

    this.dayBg = new THREE.Color(0x030507);
    this.nightBg = new THREE.Color(0x010203);

    this.glowGroup = new THREE.Group();
    scene.add(this.glowGroup);
    this.glowMat = new THREE.SpriteMaterial({
      map: glowTexture(), color: 0xffd38a, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending,
    });

    this.dust = this.buildDust();
    scene.add(this.dust);
    this.dustLevel = 0;
  }

  buildDust() {
    const n = 140;
    const pos = new Float32Array(n * 3);
    this.dustSeeds = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      this.dustSeeds[i * 3] = Math.random() * Math.PI * 2;
      this.dustSeeds[i * 3 + 1] = 0.15 + Math.random() * 0.75;
      this.dustSeeds[i * 3 + 2] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0xb7aa96, size: 0.05, transparent: true, opacity: 0, depthWrite: false,
    }));
    pts.visible = false;
    return pts;
  }

  update(state, operational) {
    const region = regionOf(state);
    const ev = eventsOnDay(state.day);
    const night = ev.longNight;
    const solar = region.solar * (night ? EVENTS.longNight.solarFactor : 1);
    this.sun.intensity = SUN_INTENSITY * Math.min(1.4, solar);
    this.hemi.intensity = night ? 0.45 : 1.15;
    this.rim.intensity = night ? 0.35 : 0.65;
    this.scene.background = night ? this.nightBg : this.dayBg;
    if (this.scene.fog) this.scene.fog.color.copy(night ? this.nightBg : this.dayBg);

    // Yapı ışıkları
    this.glowGroup.clear();
    for (const s of state.structures) {
      if (!operational.has(s.uid) || !LIT_TYPES.has(s.type)) continue;
      const sp = new THREE.Sprite(this.glowMat);
      sp.scale.setScalar(night ? 0.9 : 0.5);
      sp.position.set(wx(s.x), 0.5, wz(s.z));
      this.glowGroup.add(sp);
    }
    this.glowMat.opacity = night ? 0.55 : 0.18;

    // İniş tozu
    const pad = state.structures.find((s) => s.type === 'landing-pad' && operational.has(s.uid));
    if (pad) {
      this.dust.visible = true;
      this.dust.position.set(wx(pad.x), 0, wz(pad.z));
      this.dustLevel = state.resupply && state.resupply.day === state.day && state.resupply.added ? 0.8 : 0.3;
    } else {
      this.dust.visible = false;
    }
  }

  tick(t) {
    if (!this.dust.visible) return;
    const pos = this.dust.geometry.attributes.position;
    const time = t / 1000;
    for (let i = 0; i < pos.count; i++) {
      const a = this.dustSeeds[i * 3] + time * 0.25;
      const r = this.dustSeeds[i * 3 + 1];
      const h = (this.dustSeeds[i * 3 + 2] + time * 0.08) % 1;
      pos.setXYZ(i, Math.cos(a) * r, h * 0.5, Math.sin(a) * r);
    }
    pos.needsUpdate = true;
    this.dust.material.opacity = this.dustLevel;
  }
}
