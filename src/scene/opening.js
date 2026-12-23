import * as THREE from 'three';
import { GAME, DEFAULT_REGION } from '../sim/balance.js';
import { createInitialState, makeStructure, orientDoors } from '../sim/index.js';
import { GUIDE_PLAN } from '../sim/guide.js';
import structuresData from '../content/structures.json';
import { loadModelAsset } from './models.js';

// Açılış sahnesi (K-047): oyunun kendi 3B sahnesinde kısa bir film; ayrı video dosyası yoktur.
// Üs, rehberin yerleşimiyle (GUIDE_PLAN) kendiliğinden kurulur. Oyun durumuna ve kayda dokunmaz.
const WAIT_Z = GAME.grid.rows / 2 + 0.9; // astronotların bekleme yeri (crew.js ile aynı)
const LOAD_LIMIT = 15000; // yavaş internette en çok bu kadar beklenir (ms); sonra eldekiyle başlar
const POP = 0.45; // yapının yerine oturma süresi (sn)

// cam/at: [başlangıç, bitiş]; fov: görüş açısı (küçük = yakınlaştırılmış)
export const SHOTS = [
  { sec: 5, fov: [6, 17], cam: [[0, 1.5, 12], [0, 1.1, 10]], at: [[0, 6, -80], [0, 4.2, -80]] },
  { sec: 5, fov: [34, 34], cam: [[1.9, 0.55, WAIT_Z + 2.3], [0.7, 0.75, WAIT_Z + 2.7]], at: [[0, 0.45, WAIT_Z - 1], [0, 0.5, WAIT_Z - 2]] },
  { sec: 8, fov: [40, 40], cam: [[-6.5, 2.6, 6.4], [5.6, 3.8, 7.6]], at: [[-0.6, 0.2, 0], [0, 0, 0.8]], build: true },
  { sec: 5, fov: [40, 40], cam: [[6.4, 4.2, 9.4], [3.2, 6.6, 13.5]], at: [[0, 0.4, 0], [0, 1.6, -2]] },
];

const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

export class Opening {
  constructor(game, { onProgress, onReady, onShot, onEnd, wait }) {
    Object.assign(this, { game, onProgress, onReady, onShot, onEnd, wait, shot: -1, time: 0, placed: 0, running: false });
    const { camera, controls } = game;
    this.before = { pos: camera.position.clone(), target: controls.target.clone(), fov: camera.fov };
    controls.enabled = false;
    this.state = { ...createInitialState(DEFAULT_REGION), structures: [] };
    this.plan = orientDoors(GUIDE_PLAN.map(([type, x, z], i) => ({
      ...makeStructure(type, x, z, { uid: `acilis-${i}` }), status: 'active', remainingHours: 0,
    })));
    game.setGridVisible(false);
    game.setHints([], null);
    game.setGhost(null, null);
    game.update(this.state, {});
    game.crew.reset();
    this.pose(SHOTS[0], 0);
    this.load();
  }

  async load() {
    const files = structuresData.structures.map((s) => s.model).filter(Boolean);
    let done = 0;
    const step = () => { done += 1; if (!this.over) this.onProgress(done / (files.length + 2)); };
    const all = [...files.map(loadModelAsset), this.game.terrain.ready, this.game.terrain.sky.ready, this.wait].map((p) => Promise.resolve(p).then(step));
    await Promise.race([Promise.all(all), new Promise((r) => { setTimeout(r, LOAD_LIMIT); })]);
    if (!this.over) this.onReady();
  }

  // clock: müziğin saniyesi; kare atlanırsa film müziği yakalar
  start(clock) {
    this.clock = clock;
    this.running = true;
  }

  pose(shot, t) {
    const { camera } = this.game;
    const k = ease(t);
    const v = (pair) => pair[0].map((a, i) => mix(a, pair[1][i], k));
    camera.position.set(...v(shot.cam));
    camera.lookAt(new THREE.Vector3(...v(shot.at)));
    const fov = mix(...shot.fov, k);
    const wide = camera.aspect < 1.2 ? 1.2 / camera.aspect : 1; // dik telefonda üs kadraja sığsın
    camera.fov = Math.min(75, fov * wide);
    camera.updateProjectionMatrix();
  }

  tick(dt) {
    if (!this.running) return;
    this.time = Math.max(this.time + dt, this.clock?.() || 0);
    let t = this.time; let i = 0;
    while (i < SHOTS.length && t >= SHOTS[i].sec) { t -= SHOTS[i].sec; i += 1; }
    if (i >= SHOTS.length) { this.running = false; this.onEnd(); return; }
    const shot = SHOTS[i];
    if (i !== this.shot) { this.shot = i; this.onShot(i); }
    this.pose(shot, t / shot.sec);

    const want = shot.build ? Math.ceil((t / (shot.sec - 1.2)) * this.plan.length)
      : i > SHOTS.findIndex((s) => s.build) ? this.plan.length : 0;
    if (Math.min(want, this.plan.length) > this.placed) {
      this.placed = Math.min(want, this.plan.length);
      this.state = { ...this.state, structures: this.plan.slice(0, this.placed) };
      this.game.update(this.state, {});
    }
    this.game.crew.pad.visible = false; // bekleme şeridi filmde görünmez
    for (const { node } of this.game.nodes.values()) {
      const age = Math.min(1, (node.userData.age || 0) + dt / POP);
      node.userData.age = age;
      node.scale.setScalar(0.05 + 0.95 * (1 - (1 - age) ** 3));
    }
  }

  stop() {
    this.over = true;
    this.running = false;
    const { game, before } = this;
    game.update({ ...this.state, structures: [] }, {});
    game.crew.reset();
    game.setGridVisible(true);
    game.camera.position.copy(before.pos);
    game.camera.fov = before.fov;
    game.camera.updateProjectionMatrix();
    game.controls.target.copy(before.target);
    game.controls.enabled = true;
    game.controls.update();
  }
}
