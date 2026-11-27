# Fable-5 3D Engine — Steering

Aturan mesin 3D untuk Dead Tech Arcade, diturunkan dari skill Fable-5 3D Animation
(dataset 63 sesi, pola yang terbukti: Earth digital twin, Taj Mahal, Wind-Up Chase).

## 1. Self-contained dulu
- Satu folder: `index.html` + `main.js` + `style.css`, three.js r160 di-vendor lokal
  di `lib/` (three.module.js, OrbitControls.js, postprocessing, shaders).
- Import map: `three` -> `./lib/three.module.js`, `three/addons/` -> `./lib/`.
- Tanpa CDN wajib saat demo. Tanpa file aset eksternal (tekstur/glb/mp3).

## 2. Aset prosedural, penamaan jelas
- Tiap bagian scene = fungsi bernama jelas yang mengembalikan `THREE.Group`:
  `graveyard()`, `groundArena()`, `tombstone()`, `deadTree()`, `fence()`,
  `moonAndStars()`, `mistPlanes()`, `jackOLantern()`, `soulOrb()`, `snakeSegment()`.
- Material dinamai (`snakeHeadMat`, `snakeBodyMat`, ...). Palet di SATU tempat
  (`PALETTE` di `main.js`, harus sama dengan `:root` di `style.css`).
- Satu focal point: ular hijau neon. Yang lain gelap/ungu.

## 3. Disposal Three.js (jangan bocor memori)
- Geometri & material dibuat sekali di module scope / builder, dipakai ulang.
- Mesh ular didaur ulang via pool `segMeshes` (tambah/hapus seperlunya, jangan
  buat geometry baru tiap frame).
- Partikel: SATU `THREE.Points` dengan 150 slot, didaur ulang (slot mati -> y=-999).
- Tekstur canvas (glow/kabut) dibuat sekali, dipakai ulang semua sprite.
- Tidak ada `new THREE.*Geometry` di dalam loop `animate()`.

## 4. Gerakan dari waktu simulasi
- `simTime` maju dari `dt` yang di-clamp (maks 50ms). Animasi denyut/kabut/orbit
  memakai `simTime`. Logika ular memakai accumulator + `stepMs()` tetap.
- Jangan pakai `Date.now()` / wall-clock untuk gameplay.

## 5. Kamera adalah sutradara
- Mode: `follow` (default, di belakang kepala, arah dihaluskan), `orbit`
  (OrbitControls, drag/scroll), `wide` & `top` (shot demo).
- Menu = attract mode: orbit pelan mengelilingi kuburan.
- Juice: camera shake ~200ms saat makan (mag kecil) & menabrak (mag besar).

## 6. Target performa
- Target >55 FPS di GPU nyata (desktop/laptop). Ukur via counter
  `requestAnimationFrame` di HUD + `window.__GAME__.fps`.
- Headless SwiftShader (software rendering) PASTI lebih lambat — laporkan angkanya
  apa adanya, jangan diklaim sebagai FPS GPU. Kalau FPS headless <15, turunkan
  `composer.setPixelRatio` / kekuatan bloom dulu sebelum menyalahkan scene.
- Bloom: `UnrealBloomPass` strength 0.85, radius 0.55, threshold 0.5,
  composer pixel ratio 1.
