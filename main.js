// Dead Tech Arcade — MVP core loop + polish Aragon (Kiroween 2026)
// Snake 3D neon di kuburan. Three.js r160, prosedural, tanpa aset eksternal.
// Aturan gerak: waktu simulasi (simTime + accumulator), BUKAN wall-clock mentah.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ---------- Palet (satu tempat, sama dengan style.css :root) ----------
const PALETTE = {
  bg: 0x0a0614, ground: 0x120a24, arenaFloor: 0x1a1030,
  neonGreen: 0x39ff6a, neonGreenDim: 0x1d9e42, neonOrange: 0xff7a1a,
  neonPink: 0xff2e88, bone: 0xe8e0c8, stone: 0x6b6f8e, stoneDark: 0x3a3d5c,
  iron: 0x232033, tree: 0x1a1026, moon: 0xf2ead0, grid: 0x39ff6a,
};
const GRID = 21;            // arena 21x21 sel
const CELL = 1;
const HALF = (GRID - 1) / 2; // 10
const BOARD_KEY = 'dta-board-v1';
// Pre-seed leaderboard arcade (Aragon #5) — skor hantu mesin dingdong.
const SEED_BOARD = [
  { name: 'SYMBIAN_WRAITH', score: 6660, level: 9 },
  { name: 'NOKIA_PHANTOM', score: 4200, level: 7 },
  { name: 'CLIPPY_DEMON', score: 1998, level: 5 },
];
// Tema level (Aragon #4): langit/kabut berubah tiap level.
const LEVEL_THEMES = {
  1: { name: 'TOXIC GREEN', bg: 0x0a0614, fog: 0x0a0614, fogDensity: 0.013, torch: 0x39ff6a, grid: 0x39ff6a },
  2: { name: 'BLOOD MAGENTA', bg: 0x14030e, fog: 0x1a0512, fogDensity: 0.017, torch: 0xff2e88, grid: 0xff2e88 },
  3: { name: 'VOID MONOCHROME', bg: 0x000000, fog: 0x050505, fogDensity: 0.02, torch: 0xcfcfcf, grid: 0x888888 },
};

// ---------- Error surface (biar kelihatan di screenshot kalau gagal) ----------
const errBox = document.getElementById('err');
function showError(msg) {
  errBox.textContent = 'ERROR: ' + msg;
  errBox.classList.remove('hidden');
  console.error(msg);
}
window.addEventListener('error', (e) => { showError(e.message); window.__DTA_ERROR__ = String(e.message); });

// ---------- Renderer / scene / kamera ----------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;

const scene = new THREE.Scene();
scene.background = new THREE.Color(PALETTE.bg);
scene.fog = new THREE.FogExp2(PALETTE.bg, 0.013);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 16, 21);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 0, 0);
controls.enabled = false; // hanya aktif di mode kamera "bebas"

// ---------- Bloom: neon menyala (Aragon #2) ----------
const composer = new EffectComposer(renderer);
composer.setPixelRatio(1); // hemat SwiftShader / GPU kentang
composer.setSize(window.innerWidth, window.innerHeight);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.5, 0.45, 0.85);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// ---------- Cahaya ----------
// CACAT 1 (arena terlalu gelap): ambient naik + hemisphere agar nisan/pagar
// terbaca, moonlight diperkuat agar mengenai nisan dari atas-belakang.
scene.add(new THREE.AmbientLight(0x8f86c8, 0.95));
scene.add(new THREE.HemisphereLight(0x9a8fd0, 0x241a33, 0.55));
const moonLight = new THREE.DirectionalLight(0xdde4ff, 1.9);
moonLight.position.set(-12, 20, -8);
scene.add(moonLight);
const torchA = new THREE.PointLight(PALETTE.neonGreen, 14, 20, 1.6);
torchA.position.set(-12, 2.5, -12);
scene.add(torchA);
const torchB = new THREE.PointLight(PALETTE.neonGreen, 14, 20, 1.6);
torchB.position.set(12, 2.5, 12);
scene.add(torchB);

// ---------- Helper ----------
function M(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}
function rand(a, b) { return a + Math.random() * (b - a); }
function cellToWorld(cx, cz) { return { x: (cx - HALF) * CELL, z: (cz - HALF) * CELL }; }

// Tekstur radial (glow / kabut) — dibuat prosedural via canvas, bukan file eksternal.
function radialTexture(inner, outer) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// ---------- CursedAudioEngine (Aragon #3) — Web Audio API saja, tanpa mp3 ----------
const CursedAudio = {
  ctx: null, master: null, muted: false, _noiseBuf: null,
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);
      this._startDrone();
    } catch (e) { /* audio opsional */ }
  },
  _startDrone() {
    // Drone kuburan: dua sine 55 Hz detune + lowpass, pelan, looping.
    const g = this.ctx.createGain();
    g.gain.value = 0.05;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 220;
    for (const f of [55, 55.7, 110.3]) {
      const o = this.ctx.createOscillator();
      o.type = 'sine'; o.frequency.value = f;
      o.connect(lp); o.start();
    }
    lp.connect(g); g.connect(this.master);
  },
  _tone(freq, dur, type = 'square', vol = 0.06, when = 0, slideTo = null) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator();
    const gn = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gn.gain.setValueAtTime(vol, t);
    gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(gn); gn.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  },
  _noise(dur, vol = 0.25, when = 0) {
    if (!this.ctx) return;
    if (!this._noiseBuf) {
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this._noiseBuf = buf;
    }
    const t = this.ctx.currentTime + when;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuf; src.loop = true;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1200; bp.Q.value = 0.6;
    const gn = this.ctx.createGain();
    gn.gain.setValueAtTime(vol, t);
    gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(bp); bp.connect(gn); gn.connect(this.master);
    src.start(t); src.stop(t + dur);
  },
  eat() { // beep 8-bit glitchy: lompatan frekuensi acak cepat
    for (let i = 0; i < 3; i++) this._tone(rand(700, 1500), 0.06, 'square', 0.055, i * 0.05);
    this._tone(1760, 0.09, 'square', 0.05, 0.15);
  },
  cursedEat() { // makan orb terkutuk: arp turun + derit
    this._tone(880, 0.12, 'sawtooth', 0.06, 0, 220);
    this._tone(932, 0.12, 'sawtooth', 0.05, 0.05, 233);
    this._noise(0.25, 0.12);
  },
  level() { [523, 659, 784, 1046].forEach((f, i) => this._tone(f, 0.11, 'square', 0.055, i * 0.08)); },
  over() { // static jumpscare: ledakan noise + saw turun
    this._noise(0.7, 0.3);
    this._tone(220, 0.55, 'sawtooth', 0.09, 0, 55);
  },
  curse() { // klaster disonan minor-2
    [110, 116.5, 220, 233].forEach((f) => this._tone(f, 0.6, 'sine', 0.05, 0));
  },
  click() { this._tone(520, 0.06, 'square', 0.05); },
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.9; },
};
function sfx(kind) {
  if (CursedAudio.muted) return;
  CursedAudio.ensure();
  if (kind === 'eat') CursedAudio.eat();
  else if (kind === 'cursedEat') CursedAudio.cursedEat();
  else if (kind === 'level') CursedAudio.level();
  else if (kind === 'over') CursedAudio.over();
  else if (kind === 'curse') CursedAudio.curse();
  else CursedAudio.click();
}

// ---------- 1. Arena kuburan ----------
let gridMat = null;
const tombstones = []; // disimpan untuk kutukan "nisan bergeser"
function groundArena() {
  const g = new THREE.Group();
  g.name = 'groundArena';
  const ground = M(new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ color: 0x181130, roughness: 1 }), 0, -0.05, 0);
  ground.rotation.x = -Math.PI / 2;
  g.add(ground);
  const floor = M(new THREE.PlaneGeometry(GRID, GRID),
    new THREE.MeshStandardMaterial({ color: 0x221840, roughness: 0.85 }), 0, 0, 0);
  floor.rotation.x = -Math.PI / 2;
  g.add(floor);
  const grid = new THREE.GridHelper(GRID, GRID, PALETTE.grid, 0x2a1a4a);
  grid.material.transparent = true;
  grid.material.opacity = 0.22; // dulu 0.35 — grid mendominasi, nisan tenggelam
  grid.material.vertexColors = false; // biar warna grid bisa diganti tema level
  grid.material.color.set(PALETTE.grid);
  grid.position.y = 0.02;
  gridMat = grid.material;
  g.add(grid);
  return g;
}

function tombstone(seed) {
  // Siluet nisan klasik: kotak + atap setengah lingkaran (ExtrudeGeometry).
  const s = new THREE.Shape();
  s.moveTo(-0.45, 0);
  s.lineTo(-0.45, 0.85);
  s.absarc(0, 0.85, 0.45, Math.PI, 0, true);
  s.lineTo(0.45, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: false });
  const mat = new THREE.MeshStandardMaterial({
    // Rim/emissive tipis agar siluet nisan terbaca di arena gelap (CACAT 1).
    color: seed % 3 === 0 ? PALETTE.stoneDark : PALETTE.stone, roughness: 0.95,
    emissive: 0x353a5e, emissiveIntensity: 0.45,
  });
  const grp = new THREE.Group();
  grp.name = 'tombstone';
  const slab = new THREE.Mesh(geo, mat);
  slab.position.z = -0.09;
  grp.add(slab);
  grp.add(M(new THREE.BoxGeometry(1.05, 0.18, 0.5),
    new THREE.MeshStandardMaterial({ color: PALETTE.stoneDark, roughness: 1 }), 0, 0.09, 0));
  // Retakan neon di sebagian nisan
  if (seed % 2 === 0) {
    const crack = M(new THREE.BoxGeometry(0.07, 0.7, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x000000, emissive: PALETTE.neonGreen, emissiveIntensity: 2.4 }),
      rand(-0.2, 0.2), 0.75, 0.11);
    crack.rotation.z = rand(-0.3, 0.3);
    grp.add(crack);
  }
  grp.rotation.y = rand(0, Math.PI * 2);
  grp.rotation.z = rand(-0.08, 0.08);
  return grp;
}

function deadTree() {
  const grp = new THREE.Group();
  grp.name = 'deadTree';
  const mat = new THREE.MeshStandardMaterial({ color: PALETTE.tree, roughness: 1 });
  grp.add(M(new THREE.CylinderGeometry(0.07, 0.22, 2.4, 6), mat, 0, 1.2, 0));
  for (let i = 0; i < 4; i++) {
    const b = M(new THREE.CylinderGeometry(0.03, 0.07, rand(0.9, 1.4), 5), mat, 0, 0, 0);
    b.position.set(rand(-0.3, 0.3), rand(1.6, 2.3), rand(-0.3, 0.3));
    b.rotation.set(rand(-0.9, 0.9), 0, rand(0.5, 1.1) * (i % 2 ? 1 : -1));
    grp.add(b);
  }
  return grp;
}

function fence() {
  const grp = new THREE.Group();
  grp.name = 'fence';
  const postMat = new THREE.MeshStandardMaterial({ color: PALETTE.iron, roughness: 0.6, metalness: 0.6 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x2e2b44, roughness: 0.6, metalness: 0.5 });
  const E = HALF + 0.9; // pagar di luar grid
  const postGeo = new THREE.CylinderGeometry(0.07, 0.07, 1.3, 6);
  const capGeo = new THREE.ConeGeometry(0.1, 0.25, 6);
  for (let i = -6; i <= 6; i++) {
    const t = (i / 6) * E;
    for (const [x, z] of [[t, -E], [t, E], [-E, t], [E, t]]) {
      grp.add(M(postGeo, postMat, x, 0.65, z));
      grp.add(M(capGeo, postMat, x, 1.42, z));
    }
  }
  for (const y of [0.5, 1.05]) {
    grp.add(M(new THREE.BoxGeometry(E * 2 + 0.4, 0.07, 0.07), railMat, 0, y, -E));
    grp.add(M(new THREE.BoxGeometry(E * 2 + 0.4, 0.07, 0.07), railMat, 0, y, E));
    grp.add(M(new THREE.BoxGeometry(0.07, 0.07, E * 2 + 0.4), railMat, -E, y, 0));
    grp.add(M(new THREE.BoxGeometry(0.07, 0.07, E * 2 + 0.4), railMat, E, y, 0));
  }
  return grp;
}

function moonAndStars() {
  const grp = new THREE.Group();
  grp.name = 'moonAndStars';
  const moon = M(new THREE.CircleGeometry(3.6, 40),
    new THREE.MeshBasicMaterial({ color: PALETTE.moon, fog: false }), -16, 7, -28);
  // Bulan rendah di horizon agar masuk frame kamera wide (0,17,21 -> origin,
  // FOV 60°): di y=18 bulan 41° di atas tengah frame, di luar frustum.
  moon.lookAt(0, 4, 0);
  grp.add(moon);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture('rgba(242,234,208,0.85)', 'rgba(242,234,208,0)'), fog: false,
    transparent: true, depthWrite: false,
  }));
  glow.scale.set(16, 16, 1);
  glow.position.copy(moon.position);
  grp.add(glow);
  const n = 350, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), e = rand(0.15, 1.4), r = 55;
    pos[i * 3] = Math.cos(a) * Math.cos(e) * r;
    pos[i * 3 + 1] = Math.sin(e) * r;
    pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  grp.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfc4ff, size: 0.18, fog: false })));
  return grp;
}

function mistPlanes() {
  const grp = new THREE.Group();
  grp.name = 'mist';
  const tex = radialTexture('rgba(154,143,192,0.35)', 'rgba(154,143,192,0)');
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(rand(9, 14), 3),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.32, depthWrite: false }));
    p.rotation.x = -Math.PI / 2;
    p.position.set(rand(-14, 14), 0.35, rand(-14, 14));
    p.userData.baseX = p.position.x;
    p.userData.phase = i * 1.3;
    grp.add(p);
  }
  return grp;
}

function jackOLantern() {
  const grp = new THREE.Group();
  grp.name = 'jackOLantern';
  const body = M(new THREE.SphereGeometry(0.55, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xd35400, emissive: PALETTE.neonOrange, emissiveIntensity: 0.55, roughness: 0.7 }),
    0, 0.5, 0);
  body.scale.y = 0.85;
  grp.add(body);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  grp.add(M(new THREE.ConeGeometry(0.09, 0.16, 4), eyeMat, -0.2, 0.62, 0.48));
  grp.add(M(new THREE.ConeGeometry(0.09, 0.16, 4), eyeMat, 0.2, 0.62, 0.48));
  grp.add(M(new THREE.BoxGeometry(0.08, 0.22, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x2d5016, roughness: 1 }), 0, 1.02, 0));
  return grp;
}

function graveyard() {
  const g = new THREE.Group();
  g.name = 'graveyard';
  g.add(groundArena());
  g.add(fence());
  g.add(moonAndStars());
  g.add(mistPlanes());
  // Nisan di ring luar (di luar pagar, jadi tidak menghalangi arena main)
  for (let i = 0; i < 16; i++) {
    const t = tombstone(i);
    const a = (i / 16) * Math.PI * 2 + rand(-0.15, 0.15);
    const r = rand(13.5, 18);
    t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    t.userData.homeRotZ = t.rotation.z;
    t.userData.homeX = t.position.x;
    t.userData.homeZ = t.position.z;
    tombstones.push(t);
    g.add(t);
  }
  for (let i = 0; i < 5; i++) {
    const tr = deadTree();
    const a = (i / 5) * Math.PI * 2 + 0.5;
    tr.position.set(Math.cos(a) * rand(15, 19), 0, Math.sin(a) * rand(15, 19));
    g.add(tr);
  }
  const p = jackOLantern();
  p.position.set(-13.5, 0, 13.5);
  g.add(p);
  const p2 = jackOLantern();
  p2.position.set(13.8, 0, -12.5);
  p2.scale.setScalar(0.8);
  g.add(p2);
  return g;
}

// ---------- 2. Soul orb (+ Cursed Orb, Aragon #4) ----------
const orbLight = new THREE.PointLight(PALETTE.neonOrange, 7, 9, 1.6);
let orbCoreMat = null, orbHaloMat = null;
function soulOrb() {
  const grp = new THREE.Group();
  grp.name = 'soulOrb';
  orbCoreMat = new THREE.MeshStandardMaterial({
    // Emissive diturunkan 2.2 -> 1.6 (CACAT 2): masih di atas threshold bloom
    // 0.85 jadi tetap menyala, tapi tidak lagi jadi blob putih.
    color: 0xffb347, emissive: PALETTE.neonOrange, emissiveIntensity: 1.6, roughness: 0.3,
  });
  const core = M(new THREE.SphereGeometry(0.34, 24, 18), orbCoreMat, 0, 0.55, 0);
  core.name = 'orbCore';
  grp.add(core);
  orbHaloMat = new THREE.SpriteMaterial({
    map: radialTexture('rgba(255,122,26,0.9)', 'rgba(255,122,26,0)'),
    transparent: true, depthWrite: false,
  });
  const halo = new THREE.Sprite(orbHaloMat);
  halo.scale.set(1.6, 1.6, 1); // dulu 2.2 — halo raksasa penyebab blob putih di follow-cam
  halo.position.y = 0.55;
  grp.add(halo);
  orbLight.position.y = 0.55;
  grp.add(orbLight);
  return grp;
}
function paintOrb(cursed) {
  if (cursed) {
    orbCoreMat.color.set(0xff9ff3);
    orbCoreMat.emissive.set(PALETTE.neonPink);
    orbLight.color.set(PALETTE.neonPink);
    orbMesh.scale.setScalar(1.25);
  } else {
    orbCoreMat.color.set(0xffb347);
    orbCoreMat.emissive.set(PALETTE.neonOrange);
    orbLight.color.set(PALETTE.neonOrange);
    orbMesh.scale.setScalar(1);
  }
}

// ---------- Partikel ledakan neon (Aragon #4) ----------
const P_MAX = 150;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(P_MAX * 3);
const pCol = new Float32Array(P_MAX * 3);
const pVel = new Float32Array(P_MAX * 3);
const pLife = new Float32Array(P_MAX);
for (let i = 0; i < P_MAX; i++) pPos[i * 3 + 1] = -999;
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
  size: 0.26, vertexColors: true, transparent: true, opacity: 0.95,
  map: radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)'),
  depthWrite: false, blending: THREE.AdditiveBlending,
}));
particles.name = 'burstParticles';
particles.frustumCulled = false;
function spawnBurst(worldPos, hex, n = 18) {
  const col = new THREE.Color(hex);
  let spawned = 0;
  for (let i = 0; i < P_MAX && spawned < n; i++) {
    if (pLife[i] > 0) continue;
    pPos[i * 3] = worldPos.x; pPos[i * 3 + 1] = 0.55; pPos[i * 3 + 2] = worldPos.z;
    const a = rand(0, Math.PI * 2), sp = rand(2, 5.5);
    pVel[i * 3] = Math.cos(a) * sp;
    pVel[i * 3 + 1] = rand(1.5, 4.5);
    pVel[i * 3 + 2] = Math.sin(a) * sp;
    pLife[i] = rand(0.4, 0.9);
    pCol[i * 3] = col.r; pCol[i * 3 + 1] = col.g; pCol[i * 3 + 2] = col.b;
    spawned++;
  }
  pGeo.attributes.position.needsUpdate = true;
  pGeo.attributes.color.needsUpdate = true;
}
function updateParticles(dt) {
  let any = false;
  for (let i = 0; i < P_MAX; i++) {
    if (pLife[i] <= 0) continue;
    any = true;
    pLife[i] -= dt;
    if (pLife[i] <= 0) { pPos[i * 3 + 1] = -999; continue; }
    pVel[i * 3 + 1] -= 4 * dt;
    pPos[i * 3] += pVel[i * 3] * dt;
    pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt;
    pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
  }
  if (any) pGeo.attributes.position.needsUpdate = true;
}

// ---------- 3. Snake ----------
// CACAT 2: emissive ular diturunkan agar di follow-cam segmen + kepala
// bermata terbaca, bukan kolom putih overexposed. Warna dasar tetap neon
// terang, dan bloom threshold naik (0.6 -> 0.85) jadi hanya highlight yang bloom.
const snakeHeadMat = new THREE.MeshStandardMaterial({ color: 0x7dff9b, emissive: PALETTE.neonGreen, emissiveIntensity: 0.55, roughness: 0.35 });
const snakeBodyMat = new THREE.MeshStandardMaterial({ color: 0x2fd95a, emissive: PALETTE.neonGreen, emissiveIntensity: 0.45, roughness: 0.4 });
const snakeBellyMat = new THREE.MeshStandardMaterial({ color: 0x0e3d1c, emissive: PALETTE.neonGreenDim, emissiveIntensity: 0.25, roughness: 0.5 });

function snakeSegment(isHead) {
  const grp = new THREE.Group();
  grp.name = isHead ? 'snakeHead' : 'snakeSegment';
  grp.add(M(new THREE.BoxGeometry(0.86, 0.5, 0.86), isHead ? snakeHeadMat : snakeBodyMat, 0, 0.3, 0));
  if (isHead) {
    for (const s of [-1, 1]) {
      grp.add(M(new THREE.SphereGeometry(0.13, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.25 }),
        0.32, 0.48, s * 0.22));
      grp.add(M(new THREE.SphereGeometry(0.06, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x000000 }), 0.43, 0.48, s * 0.22));
    }
    const tongue = M(new THREE.BoxGeometry(0.3, 0.04, 0.05),
      new THREE.MeshStandardMaterial({ color: PALETTE.neonOrange, emissive: PALETTE.neonOrange, emissiveIntensity: 0.7 }),
      0.55, 0.32, 0);
    tongue.name = 'tongue';
    grp.add(tongue);
  } else {
    grp.add(M(new THREE.BoxGeometry(0.7, 0.12, 0.7), snakeBellyMat, 0, 0.08, 0));
  }
  return grp;
}

// ---------- State game ----------
const G = {
  state: 'menu', // menu | playing | paused | over
  cells: [], prevCells: [],
  dir: { x: 1, z: 0 }, pendingDir: null,
  orb: { x: 14, z: 10 }, orbCursed: false, orbSpawnCount: 0,
  score: 0, level: 1, orbs: 0, best: 0,
  acc: 0, simTime: 0, fps: 0, flash: 0,
  camMode: 'follow', // follow | orbit | wide | top
  muted: false, savedThisRun: false,
  curse: null, // { type: 'fog'|'reverse'|'shift', until: simTime }
  shake: { t: 0, dur: 1, mag: 0 },
  demo: new URLSearchParams(location.search).has('demo'),
  keepBloom: new URLSearchParams(location.search).has('keepbloom'),
};
G.best = Number(localStorage.getItem('dta-best') || 0);

const world = graveyard();
scene.add(world);
const orbMesh = soulOrb();
scene.add(orbMesh);
scene.add(particles);
const snakeGroup = new THREE.Group();
snakeGroup.name = 'snake';
scene.add(snakeGroup);
let segMeshes = [];

// ---------- Tema level + petir (Aragon #4) ----------
function applyLevelTheme(level) {
  const th = LEVEL_THEMES[Math.min(level, 3)];
  scene.background.set(th.bg);
  scene.fog.color.set(th.fog);
  scene.fog.density = G.curse && G.curse.type === 'fog' ? 0.055 : th.fogDensity;
  torchA.color.set(th.torch);
  torchB.color.set(th.torch);
  if (gridMat) gridMat.color.set(th.grid);
}
function lightning() {
  G.flash = 1;
}
function shake(dur, mag) {
  G.shake = { t: dur, dur, mag };
}

// ---------- Kutukan 3 detik (Aragon #4) ----------
const CURSE_TEXT = {
  fog: '☠ KUTUKAN: KABUT MENEBAL — kau hampir tidak bisa melihat!',
  reverse: '☠ KUTUKAN: KONTROL TERBALIK — atas jadi bawah!',
  shift: '☠ KUTUKAN: NISAN BERGESER — kuburan menolak diam!',
};
function triggerCurse() {
  const types = ['fog', 'reverse', 'shift'];
  const type = types[Math.floor(Math.random() * types.length)];
  G.curse = { type, until: G.simTime + 3 };
  if (type === 'fog') scene.fog.density = 0.055;
  if (type === 'shift') {
    for (const t of tombstones) {
      if (Math.random() < 0.5) {
        t.rotation.z = t.userData.homeRotZ + rand(-0.35, 0.35);
        t.position.x = t.userData.homeX + rand(-0.4, 0.4);
        t.position.z = t.userData.homeZ + rand(-0.4, 0.4);
      }
    }
  }
  const banner = document.getElementById('curse-banner');
  banner.textContent = CURSE_TEXT[type];
  banner.classList.remove('hidden');
  sfx('curse');
  shake(0.25, 0.3);
}
function clearCurse() {
  if (!G.curse) return;
  if (G.curse.type === 'shift') {
    for (const t of tombstones) {
      t.rotation.z = t.userData.homeRotZ;
      t.position.x = t.userData.homeX;
      t.position.z = t.userData.homeZ;
    }
  }
  G.curse = null;
  applyLevelTheme(G.level);
  document.getElementById('curse-banner').classList.add('hidden');
}

function resetSnake() {
  G.cells = [{ x: 10, z: 10 }, { x: 9, z: 10 }, { x: 8, z: 10 }];
  G.prevCells = G.cells.map((c) => ({ ...c }));
  G.dir = { x: 1, z: 0 };
  G.pendingDir = null;
  G.score = 0; G.level = 1; G.orbs = 0; G.acc = 0; G.flash = 0;
  G.orbSpawnCount = 0;
  G.savedThisRun = false;
  clearCurse();
  applyLevelTheme(1);
  spawnOrb();
  syncSnakeMeshes(true);
}

function syncSnakeMeshes(snap) {
  while (segMeshes.length < G.cells.length) {
    const m = snakeSegment(segMeshes.length === 0);
    segMeshes.push(m);
    snakeGroup.add(m);
  }
  while (segMeshes.length > G.cells.length) {
    const m = segMeshes.pop();
    snakeGroup.remove(m);
  }
  renderSnake(snap ? 1 : 0);
}

function renderSnake(alpha) {
  for (let i = 0; i < G.cells.length; i++) {
    const cur = G.cells[i];
    const prev = G.prevCells[Math.min(i, G.prevCells.length - 1)] || cur;
    const cx = prev.x + (cur.x - prev.x) * alpha;
    const cz = prev.z + (cur.z - prev.z) * alpha;
    const w = cellToWorld(cx, cz);
    const m = segMeshes[i];
    m.position.set(w.x, 0, w.z);
    if (i === 0) {
      m.rotation.y = Math.atan2(-G.dir.z, G.dir.x);
    } else {
      const nxt = G.cells[Math.max(0, i - 1)];
      m.rotation.y = Math.atan2(-(nxt.z - cur.z), nxt.x - cur.x);
    }
    const taper = 1 - (i / Math.max(1, G.cells.length)) * 0.35;
    m.scale.setScalar(i === 0 ? 1.08 : taper);
    m.position.y = Math.sin(G.simTime * 6 - i * 0.7) * 0.03;
  }
}

function freeCell() {
  for (let tries = 0; tries < 500; tries++) {
    const x = Math.floor(rand(1, GRID - 1)), z = Math.floor(rand(1, GRID - 1));
    if (G.cells.some((c) => c.x === x && c.z === z)) continue;
    const head = G.cells[0];
    if (Math.abs(x - head.x) + Math.abs(z - head.z) < 3) continue;
    return { x, z };
  }
  return { x: 5, z: 5 };
}
function spawnOrb() {
  G.orbSpawnCount += 1;
  // Tiap orb ke-6 adalah Cursed Orb: +50 poin tapi kutukan 3 detik.
  G.orbCursed = G.orbSpawnCount % 6 === 0;
  G.orb = freeCell();
  const w = cellToWorld(G.orb.x, G.orb.z);
  orbMesh.position.set(w.x, 0, w.z);
  paintOrb(G.orbCursed);
}

function stepMs() { return Math.max(90, 230 - (G.level - 1) * 15); }

function tick() {
  if (G.pendingDir) {
    if (!(G.pendingDir.x === -G.dir.x && G.pendingDir.z === -G.dir.z)) G.dir = G.pendingDir;
    G.pendingDir = null;
  }
  G.prevCells = G.cells.map((c) => ({ ...c }));
  const head = G.cells[0];
  const nh = { x: head.x + G.dir.x, z: head.z + G.dir.z };
  if (nh.x < 0 || nh.x >= GRID || nh.z < 0 || nh.z >= GRID) return gameOver('Kamu menabrak pagar kuburan.');
  const eating = nh.x === G.orb.x && nh.z === G.orb.z;
  const bodyToCheck = eating ? G.cells : G.cells.slice(0, -1);
  if (bodyToCheck.some((c) => c.x === nh.x && c.z === nh.z)) return gameOver('Kamu menggigit ekormu sendiri.');
  G.cells.unshift(nh);
  if (eating) {
    const w = cellToWorld(nh.x, nh.z);
    if (G.orbCursed) {
      G.score += 50;
      spawnBurst(w, PALETTE.neonPink, 20);
      sfx('cursedEat');
      toast('☠ CURSED ORB +50 — tapi kuburan mengutukmu 3 detik!');
      triggerCurse();
    } else {
      G.score += 10;
      spawnBurst(w, Math.random() < 0.5 ? PALETTE.neonGreen : PALETTE.neonOrange, 18);
      sfx('eat');
      shake(0.12, 0.1);
    }
    G.orbs += 1;
    if (G.orbs % 5 === 0) {
      G.level += 1;
      const th = LEVEL_THEMES[Math.min(G.level, 3)];
      applyLevelTheme(G.level);
      lightning();
      toast(`⬆ LEVEL ${G.level} — ${th.name}! Ular makin cepat!`);
      sfx('level');
    }
    spawnOrb();
    syncSnakeMeshes(false);
  } else {
    G.cells.pop();
  }
  updateHUD();
}

function gameOver(reason) {
  G.state = 'over';
  clearCurse();
  shake(0.3, 0.5);
  sfx('over');
  if (G.score > G.best) {
    G.best = G.score;
    localStorage.setItem('dta-best', String(G.best));
  }
  document.getElementById('over-reason').textContent = reason;
  document.getElementById('over-score').textContent = G.score;
  document.getElementById('over-level').textContent = G.level;
  document.getElementById('over-length').textContent = G.cells.length;
  document.getElementById('over-orbs').textContent = G.orbs;
  const saveBtn = document.getElementById('btn-save');
  saveBtn.disabled = false;
  saveBtn.textContent = '💾 Simpan skor';
  renderBoards();
  showOverlay('over-ov');
  updateHUD();
}

function setDir(x, z) {
  // Diizinkan juga saat jeda (berguna untuk antre belokan + verifikasi deterministik).
  if (G.state !== 'playing' && G.state !== 'paused') return;
  // Kutukan 'reverse': kontrol terbalik.
  if (G.curse && G.curse.type === 'reverse') { x = -x; z = -z; }
  if (x === -G.dir.x && z === -G.dir.z) return; // tolak balik 180°
  G.pendingDir = { x, z };
}

// ---------- Autopilot demo (?demo=1) ----------
// Greedy ke orb, tapi dengan flood-fill: jangan masuk ke jebakan yang ruang
// bebasnya lebih kecil dari panjang ular (ular akan mati terjebak ekor sendiri).
function reachableCount(from, body) {
  const blocked = new Set(body.map((c) => c.x + ',' + c.z));
  const seen = new Set([from.x + ',' + from.z]);
  const q = [from];
  let n = 0;
  while (q.length) {
    const c = q.pop();
    n++;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = c.x + dx, nz = c.z + dz, k = nx + ',' + nz;
      if (nx < 0 || nx >= GRID || nz < 0 || nz >= GRID) continue;
      if (blocked.has(k) || seen.has(k)) continue;
      seen.add(k);
      q.push({ x: nx, z: nz });
    }
  }
  return n;
}
function autoSteer() {
  const head = G.cells[0];
  const opts = [
    { x: 1, z: 0 }, { x: -1, z: 0 }, { x: 0, z: 1 }, { x: 0, z: -1 },
  ].filter((d) => !(d.x === -G.dir.x && d.z === -G.dir.z));
  const cands = [];
  for (const d of opts) {
    const nx = head.x + d.x, nz = head.z + d.z;
    if (nx < 0 || nx >= GRID || nz < 0 || nz >= GRID) continue;
    if (G.cells.slice(0, -1).some((c) => c.x === nx && c.z === nz)) continue;
    const dist = Math.abs(nx - G.orb.x) + Math.abs(nz - G.orb.z);
    const room = reachableCount({ x: nx, z: nz }, G.cells.slice(0, -1));
    cands.push({ d, dist, room });
  }
  if (!cands.length) return;
  const safe = cands.filter((c) => c.room >= G.cells.length);
  const pool = safe.length ? safe : cands;
  pool.sort((a, b) => (a.dist - b.dist) || (b.room - a.room));
  G.pendingDir = pool[0].d;
}

// ---------- HUD / overlay / leaderboard ----------
const $ = (id) => document.getElementById(id);
function updateHUD() {
  $('hud-score').textContent = G.score;
  $('hud-level').textContent = G.level;
  $('hud-length').textContent = G.cells.length;
  $('hud-best').textContent = G.best;
}
function showOverlay(id) {
  for (const o of ['menu', 'pause-ov', 'over-ov']) $(o).classList.add('hidden');
  if (id) $(id).classList.remove('hidden');
}
let toastTimer = null;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
function loadBoard() {
  try {
    const raw = localStorage.getItem(BOARD_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* abaikan */ }
  return SEED_BOARD.map((e) => ({ ...e })); // pre-seed kalau belum ada simpanan
}
function renderBoards() {
  const board = loadBoard();
  for (const id of ['board-menu', 'board-over']) {
    const ol = $(id);
    if (!ol) continue;
    ol.innerHTML = '';
    board.forEach((e, i) => {
      const li = document.createElement('li');
      li.innerHTML = `<span class="nm">${i + 1}. ${e.name}</span><span>Lv ${e.level}</span><span class="sc">${e.score}</span>`;
      ol.appendChild(li);
    });
  }
}

// ---------- Alur: start / pause / restart ----------
function startGame() {
  CursedAudio.ensure();
  resetSnake();
  G.state = 'playing';
  showOverlay(null);
  sfx('click');
  updateHUD();
}
function togglePause() {
  if (G.state === 'playing') { G.state = 'paused'; showOverlay('pause-ov'); sfx('click'); }
  else if (G.state === 'paused') { G.state = 'playing'; showOverlay(null); sfx('click'); }
}
function toggleMute() {
  G.muted = !G.muted;
  CursedAudio.setMuted(G.muted);
  const b = $('btn-mute');
  b.textContent = G.muted ? '🔇 Senyap' : '🔊 Suara';
  b.classList.toggle('off', G.muted);
}
function toggleCam() {
  G.camMode = G.camMode === 'follow' ? 'orbit' : 'follow';
  controls.enabled = G.camMode === 'orbit';
  $('btn-cam').textContent = G.camMode === 'follow' ? '🎥 Ikut' : '🎥 Bebas';
  toast(G.camMode === 'orbit' ? 'Kamera bebas — drag untuk orbit, scroll untuk zoom' : 'Kamera mengikuti ular');
}
function saveScore() {
  if (G.savedThisRun) return;
  const name = ($('name-input').value.trim() || 'ANONIM').toUpperCase().slice(0, 12);
  const board = loadBoard();
  board.push({ name, score: G.score, level: G.level, date: new Date().toISOString().slice(0, 10) });
  board.sort((a, b) => b.score - a.score);
  localStorage.setItem(BOARD_KEY, JSON.stringify(board.slice(0, 5)));
  G.savedThisRun = true;
  const b = $('btn-save');
  b.disabled = true;
  b.textContent = '✓ Tersimpan';
  renderBoards();
  toast('Skor tersimpan di leaderboard lokal 🏆');
}

$('btn-start').addEventListener('click', startGame);
$('btn-resume').addEventListener('click', togglePause);
$('btn-restart').addEventListener('click', startGame);
$('btn-restart-pause').addEventListener('click', startGame);
$('btn-pause').addEventListener('click', togglePause);
$('btn-mute').addEventListener('click', toggleMute);
$('btn-cam').addEventListener('click', toggleCam);
$('btn-save').addEventListener('click', saveScore);
document.querySelectorAll('#dpad button').forEach((b) => {
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const map = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const [x, z] = map[b.dataset.dir];
    setDir(x, z);
  });
});
// Mesin arcade palsu (Aragon #5): tidak bisa dimainkan, kasih feedback jujur.
document.querySelectorAll('.machine.dead button').forEach((b) => {
  b.addEventListener('click', () => {
    CursedAudio.ensure();
    toast(b.dataset.msg || 'Mesin ini sudah mati. Jangan disentuh.');
    sfx('curse');
  });
});

window.addEventListener('keydown', (e) => {
  const k = e.key;
  const dirs = {
    ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
    ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
    ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
    ArrowRight: [1, 0], d: [1, 0], D: [1, 0],
  };
  if (dirs[k]) { e.preventDefault(); setDir(...dirs[k]); return; }
  if (k === ' ') { e.preventDefault(); if (G.state === 'menu' || G.state === 'over') startGame(); else togglePause(); }
  if (k === 'p' || k === 'P') togglePause();
  if (k === 'm' || k === 'M') toggleMute();
  if (k === 'c' || k === 'C') toggleCam();
  if (k === 'r' || k === 'R') { if (G.state !== 'menu') startGame(); }
});

// Swipe mobile
let touchStart = null;
canvas.addEventListener('touchstart', (e) => { touchStart = e.touches[0]; }, { passive: true });
canvas.addEventListener('touchend', (e) => {
  if (!touchStart) return;
  const dx = e.changedTouches[0].clientX - touchStart.clientX;
  const dy = e.changedTouches[0].clientY - touchStart.clientY;
  touchStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0);
  else setDir(0, dy > 0 ? 1 : -1);
}, { passive: true });

// ---------- Kamera: sutradara + shake (Aragon #4) ----------
const smoothDir = new THREE.Vector3(1, 0, 0);
function updateCamera(dt) {
  // CACAT 2: di follow-cam bloom diturunkan (0.5 -> 0.35) — ular dekat kamera
  // tidak lagi overexposed; di menu/wide/orbit/top bloom penuh tetap menyala.
  if (bloomPass.enabled) {
    bloomPass.strength = (G.camMode === 'follow' && G.state !== 'menu') ? 0.35 : 0.5;
  }
  if (G.camMode === 'orbit') { controls.update(); }
  else if (G.camMode === 'wide') {
    camera.position.lerp(new THREE.Vector3(0, 17, 21), 1 - Math.exp(-2 * dt));
    camera.lookAt(0, 0, 0);
  } else if (G.camMode === 'top') {
    camera.position.lerp(new THREE.Vector3(0, 30, 0.5), 1 - Math.exp(-2 * dt));
    camera.lookAt(0, 0, 0);
  } else if (G.state === 'menu') {
    // Attract mode: orbit pelan mengelilingi kuburan.
    const a = G.simTime * 0.12;
    const target = new THREE.Vector3(Math.cos(a) * 19, 9.5, Math.sin(a) * 19);
    camera.position.lerp(target, 1 - Math.exp(-1.2 * dt));
    camera.lookAt(0, 0.5, 0);
  } else {
    const head = G.cells[0];
    const hw = cellToWorld(head.x, head.z);
    smoothDir.lerp(new THREE.Vector3(G.dir.x, 0, G.dir.z), 1 - Math.exp(-3 * dt)).normalize();
    // CACAT 2: kamera ditarik mundur (6.5 -> 8.5, tinggi 5.6 -> 7.0) supaya
    // ular lebih kecil di frame dan arena di belakang masih kelihatan.
    const desired = new THREE.Vector3(
      hw.x - smoothDir.x * 8.5, 7.0, hw.z - smoothDir.z * 8.5);
    camera.position.lerp(desired, 1 - Math.exp(-3.5 * dt));
    camera.lookAt(hw.x + smoothDir.x * 3.5, 0.4, hw.z + smoothDir.z * 3.5);
  }
  // Camera shake ~200ms saat makan/menabrak.
  if (G.shake.t > 0) {
    G.shake.t -= dt;
    const k = G.shake.mag * (G.shake.t / G.shake.dur);
    camera.position.x += (Math.random() - 0.5) * k;
    camera.position.y += (Math.random() - 0.5) * k * 0.6;
    camera.position.z += (Math.random() - 0.5) * k;
  }
}

// ---------- Loop utama ----------
let lastT = performance.now();
let fpsFrames = 0, fpsLast = performance.now();
let lowFpsTime = 0, bloomAutoOff = false;
function animate(now) {
  requestAnimationFrame(animate);
  // dt di-clamp 1000ms (bukan 50/250ms): di mesin lambat (SwiftShader 0.5-2 FPS),
  // clamp kecil membuat waktu simulasi jalan 12-25% kecepatan nyata sehingga
  // ular nyaris tidak bergerak dan semua cek berbasis waktu jadi flaky.
  // Backlog dibatasi 8 tick/frame supaya tidak spiral-of-death.
  const dtMs = Math.min(1000, now - lastT);
  lastT = now;
  const dt = dtMs / 1000;
  G.simTime += dt;

  if (G.state === 'playing') {
    if (G.demo) autoSteer();
    G.acc += dtMs;
    const step = stepMs();
    let guard = 0;
    while (G.acc >= step && guard++ < 8) {
      tick();
      G.acc -= step;
      if (G.state !== 'playing') { G.acc = 0; break; }
    }
    if (G.acc > step * 8) G.acc = 0; // buang backlog (tab lama disembunyikan, dll)
    renderSnake(Math.min(1, G.acc / step));
  } else {
    renderSnake(1);
  }

  // Kutukan kedaluwarsa (pakai simTime).
  if (G.curse && G.simTime > G.curse.until) clearCurse();
  // Petir level-up: flash memudar.
  if (G.flash > 0) {
    G.flash = Math.max(0, G.flash - dt * 2.2);
    moonLight.intensity = 1.9 + G.flash * 9;
    document.getElementById('flash').style.opacity = String(G.flash * 0.55);
  } else {
    moonLight.intensity = 1.9;
  }

  const pulse = 1 + Math.sin(G.simTime * (G.orbCursed ? 9 : 5)) * 0.18;
  orbMesh.scale.setScalar((G.orbCursed ? 1.25 : 1) * pulse);
  orbMesh.children[0].rotation.y = G.simTime * 1.5;
  for (const m of world.children) {
    if (m.name !== 'mist') continue;
    for (const p of m.children) p.position.x = p.userData.baseX + Math.sin(G.simTime * 0.07 + p.userData.phase) * 2.5;
  }
  torchA.intensity = 13 + Math.sin(G.simTime * 2.3) * 2;
  torchB.intensity = 13 + Math.sin(G.simTime * 2.3 + 2) * 2;

  updateParticles(dt);
  updateCamera(dt);
  composer.render();

  fpsFrames += 1;
  if (now - fpsLast >= 1000) {
    G.fps = Math.round((fpsFrames * 1000) / (now - fpsLast));
    fpsFrames = 0;
    fpsLast = now;
    $('hud-fps').textContent = G.fps;
    // Mode hemat otomatis: kalau FPS < 12 selama 5 detik, matikan bloom sekali.
    // (Di GPU kentang/VM software rendering, bloom adalah biaya terbesar.)
    // ?keepbloom=1 menonaktifkan mode hemat (untuk demo/verifikasi).
    if (!bloomAutoOff && !G.keepBloom && G.fps > 0 && G.fps < 12) {
      lowFpsTime += 1;
      if (lowFpsTime >= 5) {
        bloomAutoOff = true;
        bloomPass.enabled = false;
        toast('Mode hemat: bloom dimatikan (FPS rendah)');
      }
    } else {
      lowFpsTime = 0;
    }
  }
  window.__DTA_READY__ = true;
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- Init ----------
resetSnake();
renderBoards();
updateHUD();
if (G.demo) startGame();
requestAnimationFrame(animate);

// API debug untuk capture/verification (dipakai capture.mjs, bukan gameplay)
window.__GAME__ = {
  get state() { return G.state; },
  get score() { return G.score; },
  get length() { return G.cells.length; },
  get level() { return G.level; },
  get orbs() { return G.orbs; },
  get fps() { return G.fps; },
  get best() { return G.best; },
  get curse() { return G.curse ? G.curse.type : null; },
  get orbCursed() { return G.orbCursed; },
  get head() { return { ...G.cells[0] }; },
  get dir() { return { ...G.dir }; },
  clearCurse: () => clearCurse(),
  get theme() { return LEVEL_THEMES[Math.min(G.level, 3)].name; },
  info() {
    return {
      calls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
      cam: camera.position.toArray().map((v) => +v.toFixed(2)),
      canvas: [renderer.domElement.width, renderer.domElement.height],
      simTime: +G.simTime.toFixed(2),
    };
  },
  probePixels() {
    // Render sekali lalu baca piksel tengah — jalan di task yang sama sehingga
    // buffer belum di-clear (tanpa preserveDrawingBuffer).
    composer.render();
    const gl = renderer.getContext();
    const px = new Uint8Array(4 * 5);
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    gl.readPixels(Math.floor(w / 2) - 2, Math.floor(h / 2), 5, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return Array.from(px);
  },
  particlesAlive() { let n = 0; for (let i = 0; i < P_MAX; i++) if (pLife[i] > 0) n++; return n; },
  setBloom(on) { bloomPass.enabled = !!on; },
  get bloomOn() { return bloomPass.enabled; },
  start: startGame,
  pause: togglePause,
  // Satu tick logika secara sinkron — untuk verifikasi deterministik
  // (tidak tergantung FPS / waktu nyata). Jalan juga saat jeda supaya
  // tes bisa membekukan loop real-time dulu (pause -> step -> resume).
  step() { if (G.state === 'playing' || G.state === 'paused') { tick(); renderSnake(1); } },
  setDirection: (x, z) => setDir(x, z),
  setShot(name) {
    if (name === 'follow' || name === 'orbit') { G.camMode = name; controls.enabled = name === 'orbit'; }
    else if (name === 'wide' || name === 'top') { G.camMode = name; controls.enabled = false; }
  },
  forceEat() {
    const h = G.cells[0];
    const nx = h.x + G.dir.x, nz = h.z + G.dir.z;
    if (nx >= 0 && nx < GRID && nz >= 0 && nz < GRID) {
      G.orb = { x: nx, z: nz };
      const w = cellToWorld(nx, nz);
      orbMesh.position.set(w.x, 0, w.z);
    }
  },
  forceCursedEat() {
    // Taruh Cursed Orb tepat di depan kepala.
    const h = G.cells[0];
    const nx = h.x + G.dir.x, nz = h.z + G.dir.z;
    if (nx >= 0 && nx < GRID && nz >= 0 && nz < GRID) {
      G.orb = { x: nx, z: nz };
      G.orbCursed = true;
      paintOrb(true);
      const w = cellToWorld(nx, nz);
      orbMesh.position.set(w.x, 0, w.z);
    }
  },
};
