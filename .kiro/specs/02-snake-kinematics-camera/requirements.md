# Spec 02 — Snake Kinematics & Camera: Requirements

## Tujuan
Ular terasa seperti Nokia 3310 yang hidup: gerak grid yang presisi tapi belok
mulus, kamera seperti sutradara (bukan kamera statis).

## Requirements
- R1. Grid 21×21. Ular mulai panjang 3 di tengah, arah awal +X.
- R2. Tick tetap (`stepMs()`: 230ms Lv 1, -15ms/level, min 90ms), accumulator
      dari `dt` yang di-clamp — gerakan dari waktu simulasi.
- R3. Render interpolasi antar tick (alpha = acc/step) supaya belok mulus.
- R4. Balik 180° ditolak. Kontrol: WASD/panah, swipe, D-pad.
- R5. Makan orb: panjang +1, skor +10 (orb normal) / +50 (Cursed Orb).
- R6. Tiap 5 orb: level +1, kecepatan naik, tema warna berubah + petir.
- R7. Tabrak dinding/ekor = game over.
- R8. Kamera: follow (di belakang kepala, arah dihaluskan), orbit bebas
      (OrbitControls), wide/top (shot demo), attract mode orbit pelan di menu.
- R9. Juice: shake saat makan (120ms) & menabrak (300ms); ledakan 15-20 partikel
      neon tiap makan orb.
- R10. Cursed Orb tiap orb ke-6: kutukan acak 3 detik (kabut menebal / kontrol
       terbalik / nisan bergeser) + banner + suara disonan.

## Acceptance
- Demo autopilot (`?demo=1`) makan >=1 orb dalam 14 detik, skor +10, panjang +1.
- Cursed Orb dimakan: skor +50, banner kutukan tampil, partikel >0.
- Level 2 tercapai: tema jadi BLOOD MAGENTA.
- Tabrak dinding: state 'over', overlay muncul.
