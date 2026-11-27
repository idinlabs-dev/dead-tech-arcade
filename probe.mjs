// Probe cepat: buka URL di Chrome CDP, laporkan dukungan WebGL + isi #r.
import { writeFileSync } from 'node:fs';
const url = process.argv[2];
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
  if (r.exceptionDetails) return 'EVAL-ERR: ' + JSON.stringify(r.exceptionDetails).slice(0, 200);
  return r.result ? r.result.value : undefined;
};
await send('Runtime.enable'); await send('Page.enable');
await send('Page.navigate', { url });
await sleep(3000);
console.log('R:', await evalJs(`document.getElementById('r') ? document.getElementById('r').textContent : 'no-#r'`));
console.log('READY:', await evalJs(`window.__DTA_READY__ === true ? 'ready' : (window.__DTA_ERROR__ || 'not-ready')`));
process.exit(0);
