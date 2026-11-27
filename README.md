# 💀 DEAD TECH ARCADE

**Snake Nokia 3310 bangkit dari kubur — jadi Snake 3D neon di kuburan.**
Entri Kiroween 2026 Costume Contest (Devpost). Deadline submit: **5 Des 2026 05:00 WIB**.
Proyek baru, dibangun 30 Okt – 4 Des 2026. Three.js prosedural, tanpa aset eksternal,
tanpa backend, tanpa CDN wajib.

![Menu arcade](shots/1-menu.jpg)
![Arena level 2 — Blood Magenta](shots/2d-level2.jpg)

## Cara menjalankan

Tidak perlu install apa-apa. Semua dependensi sudah di-vendor lokal di `lib/`.

```bash
cd kiroween-dead-tech-arcade
python3 -m http.server 8123
# buka http://localhost:8123
```

Bisa juga **double-click `index.html`** — game jalan dari `file://` (WebGL, Three.js,
dan semua aset lokal).

## Kontrol

| Input | Aksi |
|---|---|
| `WASD` / panah | Belok ular |
| `Spasi` | Mulai / jeda |
| `P` | Jeda |
| `M` | Suara on/off |
| `C` | Ganti kamera (Ikut / Bebas / Lebar / Atas) |
| `R` | Restart |
| Swipe / D-pad layar (≤768px) | Belok (mobile) |

Tombol di HUD: **Jeda**, **Suara**, **Kamera** — semuanya benar-benar mengubah state,
bukan sekadar tampil.

## Cara main

- Makan **soul orb** (hijau/oranye): +10 poin, ular memanjang 1, kecepatan naik tiap level.
- Setiap **5 orb naik 1 level** — tema arena berubah:
  - **Lv 1 Toxic Green** — hijau neon, kabut tipis.
  - **Lv 2 Blood Magenta** — grid + kabut magenta, petir sesekali.
  - **Lv 3 Void Monochrome** — hampir hitam-putih, petir lebih sering.
- Setiap **orb ke-6 itu CURSED ORB** (+50 poin) — tapi kena kutukan 3 detik, acak:
  kabut menebal, kontrol terbalik, atau batu nisan bergeser.
- Tabrak **pagar atau ekor sendiri = GAME OVER**. Simpan skormu di leaderboard lokal
  (top 5, `localStorage`) — sudah terisi 3 hantu pendahulu: SYMBIAN_WRAITH 6660,
  NOKIA_PHANTOM 4200, CLIPPY_DEMON 1998.
- Menu arcade berisi 3 mesin: **3310 Necro-Snake (PLAYABLE)** + 2 mesin rusak
  (Tamagotchi Pet Sematary — ERR 666, Floppy Disk Exorcist — HARDWARE DEAD).
  Mesin rusak bisa disentuh: muncul toast + suara kutukan, bukan klik mati.

## Yang ada di scene

Semua prosedural (fungsi bernama jelas di `main.js`, tanpa `.glb`/`.gltf`):

- `graveyard()` — tanah grid neon 21×21, pagar kayu + rantai, ~20 batu nisan
  dengan retakan hijau, kabut, bulan, lampu neon.
- `snakeSegment()` — ular neon grid-based, belok mulus (interpolasi antar tick),
  kepala bermata.
- `soulOrb()` / Cursed Orb — orb berdenyut, spawn acak, tidak pernah di atas ular.
- `neonParticles()` — ledakan 15–20 partikel neon tiap orb dimakan (satu `THREE.Points`, didaur ulang).
- **UnrealBloomPass** (strength 0.65) + overlay **CRT CSS** (scanlines, vignette,
  scanbar, flicker) + bingkai kabinet arcade berhantu (marquee, bezel, coin slot).
- **CursedAudioEngine** — Web Audio API saja, tanpa file mp3: drone kuburan,
  beep 8-bit glitchy saat makan, static jumpscare saat tabrakan, arpeggio naik level.
- Juice: camera shake saat makan (~120ms) / tabrakan (~300ms), attract mode
  (kamera orbit pelan di menu), mode hemat otomatis (bloom mati kalau FPS < 12
  selama 5 detik).

## Struktur file

```
index.html          UI + HUD + overlay menu / jeda / game over + kabinet arcade
main.js             seluruh logika game (~38 KB): grid, ular, orb, kutukan, tema, audio, partikel
style.css           palet horor-neon di :root (satu sumber, sama dengan PALETTE di main.js)
lib/                three.js r160 + OrbitControls + postprocessing (bloom) — vendor lokal
.kiro/              bukti pemakaian Kiro (dinilai juri):
  spec.md           indeks spesifikasi
  steering/         fable5-3d-engine.md, horror-ui-system.md
  specs/            01-procedural-graveyard, 02-snake-kinematics-camera, 03-cursed-nokia-hud
                    (masing-masing requirements.md / design.md / tasks.md)
  hooks/            headless-verify.md (screenshot + FPS otomatis), kiro-usage.md (jujur: apa yang dipakai)
capture.mjs         harness verifikasi headless (CDP, tanpa dependensi)
run-shots.sh        launch-chrome.sh + capture.mjs + matikan Chrome
shots/              screenshot verifikasi + report.json
```

## Verifikasi (headless, 27 Nov 2026)

```bash
bash run-shots.sh   # Chrome headless via CDP, ~3,5 menit
```

Hasil run terakhir: **21/21 cek PASS, 0 console error.**
Yang dicek: boot menu, kabinet + CRT, leaderboard pre-seed, 3 mesin arcade,
tombol start/mute/kamera/jeda/lanjut, tengah permainan deterministik (skor 100,
panjang 9, level 2), orb dimakan, cursed orb dimakan (+50, kutukan aktif,
partikel 20, banner), naik level ke BLOOD MAGENTA, game over, restart, D-pad 390px.

Screenshot yang sudah dibaca (semua di `shots/`): `1-menu.jpg` (menu muat penuh
1280×800), `2-mid-wide.jpg` (arena wide — bulan, nisan, pagar terbaca),
`2b-mid-follow.jpg` (follow-cam — segmen ular terbaca, tidak overexposed),
`2c-curse.jpg` (kutukan nisan bergeser + banner pink), `2d-level2.jpg`
(grid magenta level 2), `3-gameover.jpg` (overlay game over + simpan skor),
`4-mobile390.jpg`, `5-tablet768.jpg`, `6-desktop1440.jpg` (responsif 390/768/1440).

### Perbaikan visual 27 Nov (2 cacat dari screenshot)
- **Arena terlalu gelap:** ambient 0.6 → 0.95 + HemisphereLight 0.55, moonlight
  1.1 → 1.9, exposure 1.15 → 1.3, fog Lv1 0.02 → 0.013 (Lv2 0.017, Lv3 0.02),
  grid opacity 0.35 → 0.22, kabut 0.5 → 0.32, nisan diberi emissive tipis
  0.45 + retakan 1.6 → 2.4, bulan dipindah ke horizon (-16, 7, -28) agar
  masuk frame wide. Piksel tengah naik [22,15,54] → [52,46,73].
- **Bloom follow-cam overexposed:** bloom strength 0.65 → 0.5 (0.35 di
  follow-cam), threshold 0.6 → 0.85, emissive ular kepala 1.1 → 0.55 /
  badan 0.85 → 0.45, halo orb 2.2 → 1.6, orbLight 10 → 7, kamera follow
  ditarik mundur (6.5 → 8.5, tinggi 5.6 → 7.0). Neon tetap menyala,
  segmen + mata kepala terbaca.
- **Harness:** shot 2 & 2c kini deterministik (pause + forceEat + step),
  bukan autopilot real-time — autopilot mati di SwiftShader ~1 FPS
  (8 tick/frame, satu keputusan belok → ular lurus ke pagar), yang sempat
  membuat run pertama pasca-perbaikan 20/21 (shot wide/follow ketutup
  game over, banner kutukan kedaluwarsa). Bukan bug gameplay: di 60 FPS
  nyata 1 tick terjadi tiap ~4 frame dan pemain sempat belok.

**FPS — jujur:** **3 FPS di headless Chrome SwiftShader** (software rendering,
1,5 shared CPU di sandbox ini; viewport 800×500 juga 3 FPS). Bloom ON vs OFF
hampir tidak beda — bukan bloom yang jadi bottleneck, tapi renderer
software-nya. Target **>55 FPS di GPU nyata BELUM terverifikasi** — butuh cek
di mesin dengan GPU. Game-nya sendiri jalan dengan waktu simulasi (bukan
wall-clock), jadi di mesin lambat game melambat, bukan rusak; di 60 FPS
gerakannya normal.

### Flag debug

- `?demo=1` — autopilot main sendiri (flood-fill anti-jebakan), untuk demo/screenshot.
- `?keepbloom=1` — matikan mode hemat otomatis (bloom tetap nyala walau FPS rendah).
- `window.__GAME__` di console: `state, score, length, level, orbs, fps, curse,
  theme, particlesAlive(), start(), pause(), setDirection(), setShot(), step(),
  forceEat(), forceCursedEat(), info(), probePixels()`.

## Yang belum

- Video demo < 3 menit — **SELESAI 27 Nov 2026**: `demo-video.mp4` (2:45,
  1280×720, H.264+AAC, 19 MB, senyap). Dibangun dari frame terverifikasi +
  slide `.kiro/` (bukan rekaman real-time — sandbox 1–3 FPS). Detail +
  naskah: `video/demo-script.md`. Tinggal upload ke YouTube (lihat
  `SUBMIT.md` bagian 6–7).
- Pendaftaran Devpost + push ke GitHub (butuh login user — bukan bagian repo ini).
  Paket submit lengkap: `SUBMIT.md`.
- Cek FPS di mesin GPU nyata (target >55 FPS).
- Polish lanjutan (opsional): snake di follow-cam masih agak terlalu terang
  (bloom), autopilot demo kadang masih mati di ujung permainan (wajar — game
  memang harus bisa kalah).
