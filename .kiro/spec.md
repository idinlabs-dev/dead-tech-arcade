# Dead Tech Arcade — Spec Index (Kiroween 2026, Costume Contest)

Game arcade 3D browser: Nokia 3310 "bangkit dari kubur" — Snake neon yang
dimainkan di arena kuburan horor-neon. Proyek baru, dibangun 30 Okt–4 Des 2026.
Submit paling lambat 5 Des 2026 05:00 WIB.

## Peta .kiro/ (ini bukti studi kasus Kiro, bukan formalitas)
- **Steering** (`.kiro/steering/`):
  - `fable5-3d-engine.md` — self-contained, penamaan mesh prosedural, disposal
    Three.js, gerakan dari simTime, target >55 FPS.
  - `horror-ui-system.md` — palet neon-cursed, tipografi retro, CRT, kabinet.
- **Specs** (`.kiro/specs/` — masing-masing requirements/design/tasks):
  - `01-procedural-graveyard/` — arena kuburan prosedural.
  - `02-snake-kinematics-camera/` — ular + kamera + juice + Cursed Orb.
  - `03-cursed-nokia-hud/` — kabinet/CRT/menu arcade + CursedAudioEngine.
- **Hooks** (`.kiro/hooks/`):
  - `headless-verify.md` — screenshot + FPS check otomatis tiap komponen 3D
    baru selesai (`bash run-shots.sh`).
  - `kiro-usage.md` — catatan jujur pemakaian Kiro (apa yang dipakai / tidak).

## Mekanisme inti (satu saja, harus jalan dulu)
1. Snake grid 21×21, belok mulus (interpolasi antar tick dari waktu simulasi).
2. Makan soul-orb: panjang +1, skor +10; tiap 5 orb naik level, kecepatan naik.
3. Tabrak pagar/ekor = game over → skor akhir + restart.

## Yang DIBUANG (keputusan sadar)
- Leaderboard global/backend, game kedua/ketiga, model .glb/.gltf eksternal.
- Tetap prosedural + localStorage + Web Audio API saja.

## Cara jalanin
`python3 -m http.server 8123` dari folder ini, buka `http://localhost:8123`.
Verifikasi: `bash run-shots.sh` (Chrome headless + CDP, screenshot 7 frame).
