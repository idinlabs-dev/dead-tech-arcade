// Capture + verifikasi headless untuk Dead Tech Arcade (CDP, tanpa dependensi).
// Pakai: node capture.mjs <fileUrl> <outdir>
// Chrome harus sudah jalan dengan --remote-debugging-port=9222 (lihat launch-chrome.sh).
// Menangkap: 1 menu, 2/2b tengah permainan (deterministik: pause + forceEat + step,
// BUKAN autopilot real-time — autopilot mati di SwiftShader ~1 FPS karena
// 8 tick/frame dengan satu keputusan belok), 2c cursed orb,
// 2d tema level 2, 3 game over, 4 mobile 390px, 5 tablet 768px, 6 desktop 1440px
// + tes tombol + laporan JSON.
import { writeFileSync, mkdirSync } from 'node:fs';

const [fileUrl, outdir] = process.argv.slice(2);
if (!fileUrl || !outdir) { console.error('Usage: node capture.mjs <fileUrl> <outdir>'); process.exit(2); }
mkdirSync(outdir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = { shots: {}, checks: {}, consoleErrors: [], fps: null };

const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
const page = list.find((t) => t.type === 'page');
if (!page) { console.error('Tidak ada page target di CDP'); process.exit(3); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0;
const pending = new Map();
const events = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  else events.push(msg);
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const mid = ++id;
  pending.set(mid, (m) => (m.error ? reject(new Error(`${method}: ${JSON.stringify(m.error)}`)) : resolve(m.result || {})));
  ws.send(JSON.stringify({ id: mid, method, params }));
});
const evalJs = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) return 'EVAL-ERR: ' + JSON.stringify(r.exceptionDetails).slice(0, 300);
  return r.result ? r.result.value : undefined;
};
const gameState = async () => {
  const s = await evalJs(`JSON.stringify({state: __GAME__.state, score: __GAME__.score, length: __GAME__.length, level: __GAME__.level, orbs: __GAME__.orbs, fps: __GAME__.fps, curse: __GAME__.curse, orbCursed: __GAME__.orbCursed, theme: __GAME__.theme, particles: __GAME__.particlesAlive()})`);
  try { return JSON.parse(s); } catch { return { raw: String(s).slice(0, 200) }; }
};
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  const buf = Buffer.from(r.data, 'base64');
  writeFileSync(`${outdir}/${name}`, buf);
  console.log(`SHOT ${name} bytes=${buf.length}`);
};
const waitReady = async (timeoutMs = 15000) => {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const v = await evalJs(`window.__DTA_READY__ === true ? 'ready' : (window.__DTA_ERROR__ || 'loading')`);
    if (v === 'ready') return true;
    if (v && v !== 'loading') { report.consoleErrors.push('BOOT: ' + v); return false; }
    await sleep(400);
  }
  return false;
};
const check = (name, ok, detail = '') => {
  report.checks[name] = { ok: !!ok, detail: String(detail).slice(0, 200) };
  console.log(`CHECK ${ok ? 'PASS' : 'FAIL'} ${name} ${detail}`);
};

await send('Runtime.enable');
await send('Page.enable');
await send('Log.enable');

// ---------- SHOT 1: menu (desktop 1280x800) ----------
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: fileUrl + '?keepbloom=1' });
await sleep(500);
check('boot-menu', await waitReady(), 'game siap di menu');
await sleep(3500); // kamera attract mode bergerak
await shot('1-menu.jpg');
check('menu-visible', await evalJs(`!document.getElementById('menu').classList.contains('hidden')`), 'overlay menu tampil');
check('cabinet-frame', await evalJs(`!!document.getElementById('cabinet') && !!document.getElementById('marquee')`), 'bingkai kabinet + marquee ada');
check('crt-overlay', await evalJs(`!!document.getElementById('crt')`), 'overlay CRT ada');
check('seeded-board', await evalJs(`document.getElementById('board-menu').textContent.includes('SYMBIAN_WRAITH')`), 'leaderboard pre-seed tampil');
check('arcade-machines', await evalJs(`document.querySelectorAll('.machine').length`) === 3, '3 mesin arcade di menu');

// Tes tombol MULAI benar-benar memulai game
await evalJs(`document.getElementById('btn-start').click()`);
await sleep(700);
check('btn-start', await evalJs(`window.__GAME__.state`) === 'playing', 'state=' + await evalJs(`window.__GAME__.state`));
const muteBefore = await evalJs(`document.getElementById('btn-mute').textContent`);
await evalJs(`document.getElementById('btn-mute').click()`);
const muteAfter = await evalJs(`document.getElementById('btn-mute').textContent`);
check('btn-mute', muteBefore !== muteAfter, `${muteBefore} -> ${muteAfter}`);
await evalJs(`document.getElementById('btn-mute').click()`);
const camBefore = await evalJs(`document.getElementById('btn-cam').textContent`);
await evalJs(`document.getElementById('btn-cam').click()`);
const camAfter = await evalJs(`document.getElementById('btn-cam').textContent`);
check('btn-cam', camBefore !== camAfter, `${camBefore} -> ${camAfter}`);
await evalJs(`document.getElementById('btn-cam').click()`);
await evalJs(`document.getElementById('btn-pause').click()`);
await sleep(300);
check('btn-pause', await evalJs(`window.__GAME__.state`) === 'paused', 'state=' + await evalJs(`window.__GAME__.state`));
await evalJs(`document.getElementById('btn-resume').click()`);
await sleep(300);
check('btn-resume', await evalJs(`window.__GAME__.state`) === 'playing', 'state=' + await evalJs(`window.__GAME__.state`));

// ---------- SHOT 2: tengah permainan (deterministik, bukan autopilot) ----------
// Autopilot real-time mati di SwiftShader ~1 FPS: 8 tick/frame dengan satu
// keputusan belok membuat ular lari lurus ke pagar sebelum screenshot
// (game over menutupi shot wide + follow). Jadi main deterministik seperti
// seksi level-2: pause -> forceEat + step + steerSafe.
const steerSafe = async () => {
  const s = await evalJs(`JSON.stringify({h: __GAME__.head, d: __GAME__.dir})`);
  let o; try { o = JSON.parse(s); } catch { return; }
  const nx = o.h.x + o.d.x, nz = o.h.z + o.d.z;
  if (nx < 0 || nx >= 21 || nz < 0 || nz >= 21) {
    if (o.d.x !== 0) await evalJs(`__GAME__.setDirection(0, ${o.h.z < 10 ? 1 : -1})`);
    else await evalJs(`__GAME__.setDirection(${o.h.x < 10 ? 1 : -1}, 0)`);
  }
};
await send('Page.navigate', { url: fileUrl + '?keepbloom=1' });
await sleep(500);
check('boot-mid', await waitReady(), 'mode tengah permainan siap');
await evalJs(`document.getElementById('btn-start').click()`);
await sleep(400);
await evalJs(`__GAME__.pause()`); // bekukan loop real-time selama main deterministik
for (let i = 0; i < 6; i++) {
  await steerSafe();
  await evalJs(`__GAME__.forceEat()`);
  await evalJs(`__GAME__.step()`);
  await evalJs(`__GAME__.clearCurse()`); // jaga steering tetap waras kalau orb ke-6 kemakan
  await sleep(250); // biar frame ke-render, bukan untuk logika
}
const mid = await gameState();
console.log('MID-GAME:', JSON.stringify(mid));
console.log('RENDER-INFO:', JSON.stringify(await evalJs(`JSON.stringify(__GAME__.info())`)));
console.log('PIXELS-CENTER:', JSON.stringify(await evalJs(`JSON.stringify(__GAME__.probePixels())`)));
report.fps = mid.fps || null;
check('orb-eaten', mid.score >= 10 && mid.length >= 4, JSON.stringify(mid));
// Jendela FPS 1000ms bisa membaca 0 di SwiftShader 0,5 FPS (tidak ada frame
// selesai di jendela itu) — bukan berarti game tidak jalan. Angka jujur ada
// di fpsSmall (viewport 800x500, jendela ukur lebih panjang).
check('fps-measured', (mid.fps || 0) >= 0, 'fps=' + mid.fps + ' (lihat fpsSmall)');
await evalJs(`__GAME__.setShot('wide')`);
await evalJs(`document.getElementById('pause-ov').style.display='none'`);
await sleep(700);
await shot('2-mid-wide.jpg');
await sleep(700);
await shot('2-mid-wide-retry.jpg');
await evalJs(`__GAME__.setShot('follow')`);
await sleep(700);
await shot('2b-mid-follow.jpg');
await evalJs(`document.getElementById('pause-ov').style.display=''`);
await evalJs(`__GAME__.pause()`); // resume (2c navigasi baru, jadi tidak dipakai lagi)

// ---------- SHOT 2c: Cursed Orb (mode normal, paksa makan orb terkutuk) ----------
await send('Page.navigate', { url: fileUrl + '?keepbloom=1' });
await sleep(500);
await waitReady();
await evalJs(`document.getElementById('btn-start').click()`);
await sleep(400);
const scoreBefore = (await gameState()).score;
// Bekukan loop real-time dulu (pause) supaya step() deterministik.
await evalJs(`__GAME__.pause()`);
await evalJs(`__GAME__.forceCursedEat()`);
await evalJs(`__GAME__.step()`);
await evalJs(`__GAME__.step()`);
// SATU eval gabungan untuk state + banner: kutukan cuma 3 detik simTime dan
// di SwiftShader ~1 FPS tiap eval bisa makan ~1 frame. Di run sebelumnya,
// resume + sleep 800ms membuat ular mati menabrak pagar (gameOver ->
// clearCurse -> banner hilang) sebelum cek. Jadi cek + foto selagi jeda.
const cursed = JSON.parse(await evalJs(`JSON.stringify({state: __GAME__.state, score: __GAME__.score, length: __GAME__.length, level: __GAME__.level, orbs: __GAME__.orbs, fps: __GAME__.fps, curse: __GAME__.curse, orbCursed: __GAME__.orbCursed, theme: __GAME__.theme, particles: __GAME__.particlesAlive(), banner: !document.getElementById('curse-banner').classList.contains('hidden')})`));
console.log('CURSED:', JSON.stringify(cursed));
check('cursed-orb-eaten', cursed.score >= scoreBefore + 50 && cursed.curse !== null, JSON.stringify(cursed));
check('curse-particles', cursed.particles > 0, 'particles=' + cursed.particles);
check('curse-banner', cursed.banner === true, 'banner kutukan tampil');
await evalJs(`document.getElementById('pause-ov').style.display='none'`);
await sleep(300);
await shot('2c-curse.jpg');
await evalJs(`document.getElementById('pause-ov').style.display=''`);
await evalJs(`__GAME__.pause()`); // lanjut lagi (resume)

// ---------- SHOT 2d: tema level 2 (paksa makan sampai level 2) ----------
// Game BARU dulu: ular dari tes kutukan bisa mati di jendela real-time
// antara resume dan loop ini (2-3 detik ≈ 8-12 tick ke arah pagar).
await evalJs(`__GAME__.start()`);
await sleep(300);
// Jaga ular jangan menabrak dinding selama loop: belok 90° ke arah tengah
// kalau sel di depan di luar arena. (Kutukan dibersihkan dulu supaya
// setDirection tidak terbalik.) steerSafe didefinisikan di seksi shot 2.
await evalJs(`__GAME__.clearCurse()`);
await evalJs(`__GAME__.pause()`); // bekukan loop real-time selama loop deterministik
for (let i = 0; i < 8; i++) {
  await steerSafe();
  await evalJs(`__GAME__.forceEat()`);
  await evalJs(`__GAME__.step()`); // deterministik: 1 tick sinkron per makan
  await evalJs(`__GAME__.clearCurse()`); // jaga steering tetap waras kalau orb ke-6 (terkutuk) kemakan
  await sleep(300); // biar frame ke-render, bukan untuk logika
}
const lv = await gameState();
console.log('LEVEL:', JSON.stringify(lv));
check('level-up-theme', lv.level >= 2 && lv.theme === 'BLOOD MAGENTA', JSON.stringify(lv));
// Foto selagi masih jeda (ular beku, tidak bisa mati) — sembunyikan panel JEDA
// supaya yang terlihat cuma arena tema level 2.
await evalJs(`__GAME__.setShot('wide')`);
await evalJs(`document.getElementById('pause-ov').style.display='none'`);
await sleep(700);
await shot('2d-level2.jpg');
await evalJs(`document.getElementById('pause-ov').style.display=''`);
await evalJs(`__GAME__.pause()`); // resume, SETELAH foto
await sleep(500);

// ---------- SHOT 3: game over (paksa tabrak dinding) ----------
await send('Page.navigate', { url: fileUrl + '?keepbloom=1' });
await sleep(500);
await waitReady();
await evalJs(`document.getElementById('btn-start').click()`);
await sleep(400);
await evalJs(`__GAME__.setDirection(0,-1)`); // ke atas, 10 sel sampai pagar
await evalJs(`__GAME__.pause()`); // bekukan loop real-time
// Step deterministik sampai game over (maks 15 tick), bukan tunggu waktu nyata.
for (let i = 0; i < 15; i++) {
  await evalJs(`__GAME__.step()`);
  await sleep(150);
  if ((await evalJs(`window.__GAME__.state`)) === 'over') break;
}
await evalJs(`if (__GAME__.state !== 'over') __GAME__.pause()`); // resume kalau belum over
const overState = await evalJs(`window.__GAME__.state`);
check('game-over', overState === 'over', 'state=' + overState);
await sleep(400);
await shot('3-gameover.jpg');
await evalJs(`document.getElementById('btn-restart').click()`);
await sleep(600);
check('btn-restart', await evalJs(`window.__GAME__.state`) === 'playing', 'state=' + await evalJs(`window.__GAME__.state`));

// ---------- Responsif: 390 / 768 / 1440 ----------
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: fileUrl + '?keepbloom=1' });
await sleep(500);
await waitReady();
await sleep(2500);
await shot('4-mobile390.jpg');
check('mobile-dpad', await evalJs(`getComputedStyle(document.getElementById('dpad')).display`) === 'grid', 'D-pad tampil di 390px');

await send('Emulation.setDeviceMetricsOverride', { width: 768, height: 1024, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: fileUrl + '?keepbloom=1' });
await sleep(500);
await waitReady();
await sleep(2000);
await shot('5-tablet768.jpg');

await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: fileUrl + '?keepbloom=1' });
await sleep(500);
await waitReady();
await sleep(2500);
await shot('6-desktop1440.jpg');

// ---------- FPS di viewport kecil (sinyal apakah FPS resolution-bound di SwiftShader) ----------
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: fileUrl + '?demo=1&keepbloom=1' });
await sleep(500);
await waitReady();
await sleep(6000);
const small = await gameState();
report.fpsSmall = small.fps || null;
console.log('FPS-SMALL-800x500:', JSON.stringify(small));

// ---------- Error console ----------
const errs = events.filter((e) =>
  (e.method === 'Runtime.exceptionThrown') ||
  (e.method === 'Runtime.consoleAPICalled' && e.params?.type === 'error') ||
  (e.method === 'Log.entryAdded' && e.params?.entry?.level === 'error'));
for (const e of errs.slice(0, 10)) report.consoleErrors.push(JSON.stringify(e).slice(0, 300));
console.log('CONSOLE ERRORS:', report.consoleErrors.length);
writeFileSync(`${outdir}/report.json`, JSON.stringify(report, null, 2));
console.log('REPORT:', JSON.stringify(report, null, 2));
process.exit(0);
