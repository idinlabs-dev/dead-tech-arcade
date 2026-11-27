# Horror UI System — Steering

Sistem UI horor-neon Dead Tech Arcade. Satu palet, satu tipografi, semua
feedback punya tujuan (bukan hiasan lambat).

## Palet (SATU tempat: `style.css :root` + `PALETTE` di `main.js`)
| Token | Nilai | Pakai untuk |
|---|---|---|
| `--bg` | `#0a0614` | latar luar kabinet |
| `--bg-2` | `#160b2e` | panel |
| `--neon-green` | `#39ff6a` | ular, skor, tombol utama, grid Lv 1 |
| `--neon-orange` | `#ff7a1a` | soul orb, judul, tombol mulai |
| `--neon-pink` | `#ff2e88` | Cursed Orb, kutukan, mesin corrupt |
| `--bone` | `#e8e0c8` | teks angka / nama |
| `--muted` | `#9a8fc0` | teks sekunder |
| `--danger` | `#ff3355` | game over |

## Tipografi
- Font sistem (`Segoe UI`, system-ui) — tanpa webfont eksternal (self-contained).
- Judul: 900, letter-spacing 2-4px, UPPERCASE.
- Chromatic aberration di judul: `text-shadow: 2px 0 rgba(255,0,80,.45),
  -2px 0 rgba(0,255,255,.45)` + glow warna tema.
- Angka (skor/FPS): `font-variant-numeric: tabular-nums` supaya tidak goyang.

## Kostum visual (bukan kanvas polos)
- Kabinet arcade: marquee atas (judul + tengkorak), layar dalam bezel + glow,
  deck bawah (coin slot, INSERT COIN berkedip).
- Overlay CRT di atas kanvas: scanlines, vignette, scanbar bergerak (7 dtk),
  flicker halus. `pointer-events: none` — jangan halangi klik.
- Tema level mengubah langit/kabut: Lv 1 Toxic Green, Lv 2 Blood Magenta,
  Lv 3 Void Monochrome + petir (flash putih + kilat cahaya bulan).

## Feedback / juice
- Makan orb: ledakan 15-20 partikel neon + shake 120ms + beep 8-bit glitchy.
- Cursed Orb: banner pink berdenyut 3 detik + suara klaster disonan.
- Level naik: toast + petir + ganti tema warna.
- Game over: overlay merah + static jumpscare (noise).
- Tombol harus mengubah STATE nyata (jeda/mute/kamera/restart) — dibuktikan
  tes klik di `capture.mjs`, bukan cuma tampil.

## Responsif
- Cek 3 lebar: 390 (D-pad muncul, HUD ringkas, mesin menumpuk 1 kolom),
  768 (mesin 1 kolom, deck ringkas), 1440 (kabinet 1180px, mesin 3 kolom).
- Kabinet: `height: 100dvh`, layar `flex: 1` — jangan pakai tinggi tetap px.
