# Spec 01 — Procedural Graveyard: Design

## Komposisi
- Arena main di tengah (21×21, pusat 0,0). Dekorasi di ring radius 13-19.
- Kamera wide `(0, 17, 21)` melihat: lantai grid hijau -> pagar -> nisan -> pohon
  -> bulan di kiri atas. Depth: kabut menipiskan objek jauh.

## Builder (main.js)
- `graveyard()` — komposer: memanggil semua builder di bawah, mengembalikan Group.
- `groundArena()` — plane tanah 70×70 + lantai arena + GridHelper (vertexColors
  dimatikan supaya warna grid bisa diganti tema level).
- `tombstone(seed)` — Shape + ExtrudeGeometry; `seed % 2` menentukan retakan neon;
  `seed % 3` menentukan warna batu gelap/terang. Simpan `userData.homeRotZ/homeX/homeZ`
  untuk kutukan "nisan bergeser".
- `deadTree()` — CylinderGeometry batang meruncing + 4 dahan miring acak.
- `fence()` — tiang tiap ~1.8 unit + 2 rel tiap sisi + tutup kerucut.
- `moonAndStars()` — CircleGeometry bulan (MeshBasicMaterial, fog:false) + Sprite
  glow (CanvasTexture radial) + Points 350 bintang.
- `mistPlanes()` — 6 PlaneGeometry + CanvasTexture radial, `userData.baseX/phase`
  untuk drift.
- `jackOLantern()` — SphereGeometry dipipihkan + mata cone hitam + tangkai.

## Cahaya
- Ambient ungu 0.6 + DirectionalLight bulan (1.1, biru pucat) + 2 PointLight
  hijau di sudut berlawanan (intensitas 13±2 berdenyut sinus).
