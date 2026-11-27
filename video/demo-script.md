# Demo Video — Dead Tech Arcade (Kiroween 2026, Costume Contest)

File: `demo-video.mp4` — 1280×720, 30 fps, H.264 + AAC (audio senyap),
**durasi 165,000 detik = 2:45** (maksimal 3:00), 19,4 MB, `faststart` on.
Siap upload ke YouTube (Public/Unlisted) untuk submit Devpost.

## Cara dibuat (jujur soal keterbatasan)

Sandbox ini headless Chrome SwiftShader cuma 1–3 FPS, jadi rekaman
real-time 60 FPS tidak mungkin di sini. Video dirakit dari frame
headless-capture terverifikasi (`shots/*.jpg`, hook `bash run-shots.sh`
baru saja jalan ulang: **21/21 PASS, 0 console error**) + slide asli
yang dirender dari dokumen `.kiro/` repo ini, dengan gerakan zoom
perlahan (zoompan) dan teks narasi yang dibakar ke video (burned-in).
Tidak ada musik, font, atau footage berhak cipta. Tidak ada voiceover —
narasi disampaikan lewat teks overlay besar yang terbaca.
Skrip build: `video/build_video.py`, slide: `video/build_slides.py`.

## Naskah per segmen (teks overlay persis seperti di video)

### HOOK — 0:00–0:25
| Waktu | Gambar | Teks |
|---|---|---|
| 0:00–0:09 | Gameplay arena (wide) | Judul: DEAD TECH ARCADE — "Bagaimana jika game Snake di Nokia 3310 yang sudah mati..." |
| 0:09–0:17 | Cursed Orb + banner kutukan | "...bangkit kembali di kuburan 3D?" |
| 0:17–0:25 | Level 2 Blood Magenta | "Ini Dead Tech Arcade — dibangun dengan Kiro." |

### COSTUME CONTEST + GAMEPLAY — 0:25–1:10
| Waktu | Gambar | Teks |
|---|---|---|
| 0:25–0:35 | Menu arcade CRT | MENU ARCADE CRT — "Tiga mesin. Satu masih hidup. Kabinet, scanlines, vignette." |
| 0:35–0:44 | Gameplay wide | SOUL ORB +10 — "Makan soul orb: ular memanjang, skor naik, kecepatan naik." |
| 0:44–0:52 | Cursed Orb | CURSED ORB +50 — "Tiap orb ke-6 terkutuk: +50 poin, tapi kena kutukan 3 detik." |
| 0:52–1:01 | Follow-cam level 2 | NAIK LEVEL — "Tiap 5 orb naik level — arena berubah warna, makin gelap." |
| 1:01–1:10 | Game Over | GAME OVER — "Tabrak pagar atau ekor sendiri. Simpan skor, main lagi." |

### KIRO DEEP-DIVE — 1:10–2:20 (paling penting buat skor)
| Waktu | Slide | Isi |
|---|---|---|
| 1:10–1:20 | BUKTI KIRO: FOLDER .kiro/ | Tree lengkap: spec.md, steering/, specs/ 01–03, hooks/ |
| 1:20–1:32 | STEERING | fable5-3d-engine.md + horror-ui-system.md — aturan yang diikuti build |
| 1:32–1:44 | SPECS | 01 Graveyard, 02 Snake+Camera, 03 Cursed Nokia HUD — kontrak dulu, baru build |
| 1:44–1:58 | HOOKS | Output ASLI `bash run-shots.sh` (run 27 Nov 2026): 21/21 PASS, 0 console errors |
| 1:58–2:10 | ALUR KERJA KIRO | Specs → Steering → Build → Hooks verify → Baca screenshot → Perbaiki |
| 2:10–2:20 | JUJUR SOAL PEMAKAIAN KIRO | Yang dipakai vs yang TIDAK dipakai (Kiro CLI tidak dijalankan di sandbox) |

### KESIMPULAN — 2:20–2:45
| Waktu | Slide | Isi |
|---|---|---|
| 2:20–2:32 | 0 ASET EKSTERNAL | three.js vendor lokal, tanpa CDN/.glb/mp3/backend; target >55 FPS GPU; jujur: sandbox headless 1–3 FPS |
| 2:32–2:45 | COBA SENDIRI | Dead Tech Arcade — link demo di halaman Devpost Kiroween 2026; submit s.d. 5 Des 2026 05:00 WIB |

## Yang disederhanakan karena keterbatasan sandbox

1. **Bukan rekaman real-time.** Gerakan gameplay berupa still frame
   dengan zoom perlahan, bukan video 60 FPS. Di mesin bergpu, game
   aslinya jalan mulus — frame di video ini adalah frame game asli,
   bukan mockup.
2. **Tanpa voiceover.** Narasi hanya teks overlay. Kalau mau, voiceover
   bisa direkam di HP/laptop dan di-mux dengan ffmpeg tanpa mengubah
   durasi (audio track saat ini senyap).
3. **Tanpa cuplikan IDE Kiro.** Segmen deep-dive memakai slide dari isi
   `.kiro/` + output terminal hook asli, bukan rekaman layar Kiro —
   karena Kiro CLI tidak tersedia di sandbox ini. Kalau ada akses Kiro,
   potongan rekaman IDE bisa menggantikan slide 1:20–1:44 tanpa
   mengubah struktur.
4. **Ular di follow-cam agak terlalu terang (bloom)** — cacat yang
   sudah diketahui dari verifikasi MVP, bukan dari video ini.

## Verifikasi (27 Nov 2026)

- `ffprobe`: durasi 165.000000 dtk, 1280×720, 30/1 fps, H.264 + AAC.
- 9 probe frame dibaca (t=4, 13, 30, 50, 75, 100, 130, 150, 162):
  semua segmen ada, teks terbaca. Satu cacat zoom (tepi slide
  terpotong di v1) sudah diperbaiki dan diverifikasi ulang di v2.
- Tidak ada aset berhak cipta: semua gambar dari game repo ini,
  semua teks ditulis dari dokumen repo, font DejaVu (bebas).
