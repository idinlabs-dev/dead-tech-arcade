// Probe FPS: bloom ON vs OFF (butuh Chrome CDP :9222 sudah jalan).
// Pakai: node fps-probe.mjs <fileUrl>
import { writeFileSync } from 'node:fs';
const [fileUrl] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
const page = list.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 0; const pending = new Map();
ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const mid = ++id;
  pending.set(mid, (m) => (m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result || {})));
  ws.send(JSON.stringify({ id: mid, method, params }));
});
const evalJs = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
  if (r.exceptionDetails) return 'EVAL-ERR';
  return r.result ? r.result.value : undefined;
};
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: fileUrl + '?demo=1&keepbloom=1' });
await sleep(1000);
let ok = false;
for (let i = 0; i < 30; i++) { if ((await evalJs(`window.__DTA_READY__`)) === true) { ok = true; break; } await sleep(400); }
console.log('boot:', ok);
await sleep(8000);
console.log('FPS bloom ON :', await evalJs(`__GAME__.fps`), 'bloomOn=', await evalJs(`__GAME__.bloomOn`));
await evalJs(`__GAME__.setBloom(false)`);
await sleep(8000);
console.log('FPS bloom OFF:', await evalJs(`__GAME__.fps`), 'bloomOn=', await evalJs(`__GAME__.bloomOn`));
process.exit(0);
