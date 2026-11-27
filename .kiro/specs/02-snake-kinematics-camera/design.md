# Spec 02 — Snake Kinematics & Camera: Design

## State
- `G.cells`: array `{x,z}` (index 0 = kepala). `G.prevCells`: posisi sebelum tick
  (untuk interpolasi). `G.dir` + `G.pendingDir` (validasi 180° di `tick()`).
- `G.acc`: accumulator ms. `stepMs()` dari level. `renderSnake(alpha)`:
  `pos = lerp(prev, cur, alpha)`, kepala menghadap `G.dir`, badan menghadap
  segmen di depannya, taper mengecil ke ekor, denyut sinus `simTime`.

## Makan & level
- `spawnOrb()`: sel acak bebas (bukan di ular, jarak Manhattan >=3 dari kepala).
  `orbSpawnCount % 6 === 0` -> Cursed Orb (magenta, `paintOrb(true)`).
- `tick()`: hitung kepala baru -> cek dinding -> cek ekor (ekor dikecualikan
  kalau tidak makan) -> unshift; kalau makan: skor, partikel `spawnBurst()`,
  shake, sfx, cek level (`orbs % 5`), `applyLevelTheme()` + `lightning()`.
- `LEVEL_THEMES`: 1 Toxic Green, 2 Blood Magenta, 3 Void Monochrome —
  mengubah `scene.background`, `fog`, warna torch, warna grid.

## Kutukan (3 detik, kedaluwarsa via simTime)
- `triggerCurse()`: pilih acak fog/reverse/shift; `clearCurse()` kembalikan
  (nisan ke `userData.home*`, fog ke tema level).
- `reverse`: `setDir()` membalik input. `fog`: `fog.density = 0.055`.
  `shift`: 50% nisan digeser rotasi/posisi acak.

## Partikel
- Satu `THREE.Points` 150 slot (`pPos/pVel/pLife/pCol`). `spawnBurst(pos, hex, n)`
  mengisi slot mati; `updateParticles(dt)` menggerakkan + gravitasi, slot mati
  disembunyikan (y=-999). Additive blending, vertexColors.

## Kamera
- `updateCamera(dt)`: follow = `head - smoothDir*6.5 + y 5.6`, lookAt kepala +
  arah*2.5; `smoothDir` di-lerp (tidak patah saat belok 90°).
- Menu: orbit `radius 19, y 9.5, sudut = simTime*0.12`.
- Shake: `G.shake {t, dur, mag}` — offset acak * mag * (t/dur) setelah lookAt.
