# Spec 01 — Procedural Graveyard: Requirements

## Tujuan
Arena kuburan 3D yang langsung terbaca sebagai "kuburan berhantu" dalam 1 detik
pertama, semuanya prosedural (tanpa aset eksternal), dan tidak menghalangi arena
main 21×21.

## Requirements
- R1. Tanah gelap + lantai arena 21×21 + grid neon tipis (opacity 0.35).
- R2. Pagar besi mengelilingi arena (tiang + rel + tutup kerucut), di luar grid.
- R3. 16 nisan prosedural (ExtrudeGeometry: kotak + atap setengah lingkaran),
      variasi rotasi/tilt, sebagian beretakan neon hijau. Posisi di ring luar pagar.
- R4. 5 pohon mati (batang + 4 dahan), di luar pagar.
- R5. Bulan pucat + glow + 350 bintang + kabut ungu (FogExp2).
- R6. 6 bidang kabut bergerak pelan (drift sinus dari simTime).
- R7. 2 jack-o'-lantern (bola oranye + mata hitam) di sudut luar pagar.
- R8. Tidak ada satu pun objek dekorasi di dalam sel arena main.

## Acceptance
- Screenshot wide shot: nisan, pagar, bulan, kabut semuanya kelihatan.
- Tidak ada mesh abu-abu placeholder — semua material punya warna dari PALETTE.
