# Spec 03 — Cursed Nokia HUD: Design

## Layout (index.html)
```
#app
  #cabinet (flex column, 100dvh, max-width 1180px)
    #marquee — judul + tengkorak + sub Kiroween
    #screen (flex:1, position:relative, bezel + glow)
      canvas#scene
      #crt — scanlines + scanbar + vignette + flicker
      #flash — overlay putih petir (opacity dari JS)
      #curse-banner — banner pink kutukan
      header#hud — brand + stats + tombol
      section#menu.overlay — panel.wide + .machines (3 kartu)
      section#pause-ov / #over-ov
      nav#dpad, #toast, #err
    #deck — coin slot + INSERT COIN + "NO REFUNDS"
```

## CursedAudioEngine (main.js)
- `ensure()` di gesture pertama (klik MULAI): AudioContext + master gain 0.9.
- Drone: osc sine 55 / 55.7 / 110.3 Hz -> lowpass 220 Hz -> gain 0.05, jalan terus.
- `eat()`: 3 square blip frekuensi acak 700-1500 Hz + 1760 Hz.
- `cursedEat()`: saw turun 880->220 + noise 0.25 dtk.
- `level()`: arp square 523/659/784/1046.
- `over()`: noise burst bandpass 0.7 dtk + saw 220->55.
- `curse()`: sine cluster 110/116.5/220/233 (minor-2 disonan) 0.6 dtk.
- `setMuted(m)`: master gain 0 / 0.9. Tombol Mute mengubah teks + class `.off`.
- Semua suara lewat `sfx(kind)` — satu pintu, gampang diuji.

## Leaderboard
- `loadBoard()`: localStorage `dta-board-v1`, kalau kosong kembalikan salinan
  `SEED_BOARD` (tanpa menulis — seed hanya default tampilan).
- `saveScore()`: gabung seed + skor user, sort desc, simpan top 5.
- Best score terpisah: `dta-best`.

## CRT (style.css)
- `.crt-scanlines`: repeating-linear-gradient 1px/3px, rgba hitam 0.28.
- `.crt-scanbar`: gradient hijau 90px, animasi top -10% -> 110% 7 detik.
- `.crt-vignette`: radial-gradient transparan 52% -> hitam 0.62.
- `.crt-flicker`: opacity steps 4 detik.
- Judul: chromatic aberration via text-shadow merah/sian + glow.
