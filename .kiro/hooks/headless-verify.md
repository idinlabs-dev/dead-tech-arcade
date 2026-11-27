# Hooks — Headless Verify (otomatis tiap komponen 3D baru selesai)

## Aturan
Setiap kali Kiro (atau agen) selesai menulis/mengubah komponen 3D baru
(mesh, kamera, efek, HUD yang menyentuh scene), JANGAN anggap selesai sebelum
`bash run-shots.sh` hijau. Screenshot adalah bukti, bukan kode.

## Yang dijalankan otomatis (capture.mjs via CDP)
```
bash run-shots.sh
# 1. launch-chrome.sh  -> Chrome headless :9222 (policy all-origins, WebGL on)
# 2. node capture.mjs file://.../index.html shots/
# 3. fuser -k 9222/tcp (matikan Chrome)
```
`capture.mjs` memeriksa (PASS/FAIL di `shots/report.json`):
- Boot: `window.__DTA_READY__` true, tanpa console error.
- Menu: overlay tampil, kabinet + CRT + 3 mesin + leaderboard pre-seed.
- Tombol: MULAI/Jeda/Mute/Kamera/Restart mengubah state nyata.
- Gameplay demo 14 dtk: skor >= 10, panjang >= 4, FPS terukur.
- Cursed Orb: skor +50, kutukan aktif, partikel > 0, banner tampil.
- Level 2: tema jadi BLOOD MAGENTA.
- Game over: tabrak dinding -> state 'over' -> restart -> 'playing'.
- Responsif: 390px (D-pad tampil), 768px, 1440px.

## FPS check
- `report.json` menyimpan `fps` (diukur via rAF counter di HUD).
- Target >55 FPS di GPU nyata. Headless SwiftShader (software) pasti lebih
  lambat — catat angkanya di README apa adanya, jangan diklaim sebagai FPS GPU.
- Kalau FPS headless <15: turunkan `composer.setPixelRatio` / kekuatan bloom
  dulu, baru pertimbangkan mengurangi objek scene.

## Membaca hasil
- Buka `shots/1-menu.jpg`, `2-mid-wide.jpg`, `2c-curse.jpg`, `2d-level2.jpg`,
  `3-gameover.jpg`, `4-mobile390.jpg` — baca seperti dailies film: komposisi,
  cahaya, apakah ular/orb terbaca.
- Perbaiki -> `bash run-shots.sh` lagi. Minimal 3 frame dibaca per iterasi
  (awal, tengah, akhir).
