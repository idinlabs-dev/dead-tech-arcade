# Spec 03 — Cursed Nokia HUD: Requirements

## Tujuan
HUD + menu terasa seperti mesin arcade berhantu Nokia 3310 — bukan halaman web
biasa. Juri harus langsung paham "kostumnya": CRT, kabinet, mesin dingdong.

## Requirements
- R1. Kabinet arcade: marquee judul + layar dalam bezel + deck bawah
      (coin slot, INSERT COIN berkedip).
- R2. Overlay CRT di atas kanvas: scanlines, vignette, scanbar bergerak,
      flicker halus. Tidak menghalangi klik.
- R3. Menu = pilih mesin (3 kartu): `3310 Necro-Snake (PLAYABLE)` — satu-satunya
      yang bisa dimainkan; `Tamagotchi Pet Sematary (CORRUPTED - ERR 666)` dan
      `Floppy Disk Exorcist (HARDWARE DEAD)` — tombol palsu yang memberi feedback
      (toast + suara), bukan dead click.
- R4. HUD: skor, level, panjang, terbaik, FPS (terukur). Tombol Jeda/Mute/Kamera
      mengubah state nyata.
- R5. Leaderboard lokal top 5 (localStorage) + pre-seed hantu arcade:
      SYMBIAN_WRAITH 6660, NOKIA_PHANTOM 4200, CLIPPY_DEMON 1998.
- R6. Game over: skor akhir + detail + simpan nama + MAIN LAGI.
- R7. CursedAudioEngine (Web Audio API saja, tanpa mp3): drone kuburan (55 Hz
      detune + lowpass), beep 8-bit glitchy saat makan, static jumpscare saat
      tabrakan, klaster disonan saat kutukan. Tombol Mute mematikan master gain.
- R8. Responsif 390/768/1440 (D-pad hanya <=768px, mesin menumpuk 1 kolom).

## Yang DIBUANG (Aragon #6)
- Leaderboard global/backend — TIDAK ADA. Hanya localStorage.
- Game kedua/ketiga — TIDAK ADA. Hanya Necro-Snake yang playable.
- Model .glb/.gltf eksternal — TIDAK ADA. Semua prosedural.

## Acceptance
- Screenshot menu: kabinet + 3 mesin + leaderboard pre-seed kelihatan.
- Klik mesin mati: toast muncul (bukan diam).
- Klik Mute: teks tombol berubah + master gain 0.
- Screenshot 390px: D-pad tampil, layout tidak overflow.
