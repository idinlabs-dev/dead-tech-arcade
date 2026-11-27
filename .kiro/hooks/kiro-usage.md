# Hooks — Pemakaian Kiro (jujur)

## Yang benar-benar dipakai
- **Specs (`.kiro/specs/`)**: 01-procedural-graveyard, 02-snake-kinematics-camera,
  03-cursed-nokia-hud — masing-masing requirements/design/tasks. Ditulis dulu
  sebagai kontrak, build mengikuti kontrak itu.
- **Steering (`.kiro/steering/`)**: `fable5-3d-engine.md` (self-contained,
  penamaan prosedural, disposal, target FPS) + `horror-ui-system.md`
  (palet neon-cursed, tipografi retro, CRT, kabinet).
- **Hooks (`.kiro/hooks/headless-verify.md`)**: aturan verifikasi otomatis —
  tiap komponen 3D baru selesai -> `bash run-shots.sh` harus hijau + screenshot
  dibaca sebelum dianggap selesai.
- **Agent build**: proyek dibangun oleh agen mengikuti spec & steering di atas,
  dengan verifikasi screenshot headless per iterasi.

## Yang TIDAK dipakai (jujur — jangan dinilai sebagai sudah dipakai)
- **Kiro CLI / Kiro hooks otomatis**: tidak ada Kiro CLI yang dijalankan di
  sandbox ini, jadi tidak ada hook yang tereksekusi otomatis (mis. hook on-save
  / on-test). File `.kiro/` di repo ini adalah spec + steering + dokumentasi
  hooks sebagai dokumen — kalau juri membuka proyek di Kiro, file-file inilah
  yang harus dibaca Kiro lebih dulu.
- **Kiro agent mode / chat history Kiro**: tidak ada; diskusi konsep dilakukan
  di luar (LMArena / Gemini Argon) dan hasilnya diterapkan sebagai revisi
  terhadap spec ini.

## Kalau dibuka di Kiro
1. Baca `.kiro/spec.md` dulu (indeks + peta spec).
2. Baca `.kiro/steering/*.md` (mesin 3D + UI horor).
3. Jalankan `python3 -m http.server 8123` dari folder ini, buka `http://localhost:8123`.
4. Verifikasi: `bash run-shots.sh` (butuh Chrome + CDP port 9222).
