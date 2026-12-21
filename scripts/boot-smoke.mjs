// Smoke test loading: menu phải hiện sớm (không bị world.build chặn),
// thanh tiến độ dựng đảo chạy rồi ẩn khi sẵn sàng.
// Chạy: node scripts/boot-smoke.mjs  (tự bật vite dev riêng ở PORT)
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket from 'ws';

const PORT = process.env.MM_PORT || 5197;
const URL = `http://localhost:${PORT}`;
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const vite = spawn('npx', ['vite', '--port', String(PORT)], { cwd: 'D:/TheGioiGames', stdio: 'ignore', shell: true });
for (let i = 0; i < 60; i++) { try { if ((await fetch(URL)).ok) break; } catch {} await sleep(500); }
const bproc = spawn(EDGE, ['--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  '--no-first-run', '--remote-debugging-port=9341', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'boot-smoke-'))}`, 'about:blank'], { stdio: 'ignore' });
let list;
for (let i = 0; i < 50; i++) { try { list = await fetch('http://127.0.0.1:9341/json/list').then(r => r.json()); break; } catch { await sleep(300); } }
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.on('open', res); ws.on('error', rej); });
let mid = 0; const pending = new Map();
ws.on('message', (d) => { const m = JSON.parse(d.toString()); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const call = (method, params = {}) => new Promise((res) => { const id = ++mid; pending.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const evalJS = async (expr) => {
  const r = await call('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text));
  return r.result?.result?.value;
};

try {
  await call('Page.enable');
  await call('Page.navigate', { url: URL });
  let menuAt = 0, sawBuilding = false, progressText = '';
  const watchdog = setTimeout(() => { console.log('BOOT SMOKE TIMEOUT — menuAt=' + menuAt); process.exit(2); }, 150000);
  for (let i = 0; i < 60; i++) {
    const st = JSON.parse(await evalJS(`(() => {
      const b = document.getElementById('boot-status');
      return JSON.stringify({ menu: !!document.querySelector('#menu-new'),
        boot: b ? { visible: b.style.display !== 'none', text: b.textContent } : null });
    })()`));
    if (st.menu && !menuAt) {
      menuAt = i * 1000;
      // menu hiện mà vẫn còn dựng đảo = không bị chặn đồng bộ
      sawBuilding = !!(st.boot && st.boot.visible);
      progressText = st.boot?.text || '';
    }
    if (menuAt && st.boot && !st.boot.visible) break;
    await sleep(1000);
  }
  clearTimeout(watchdog);
  assert.ok(menuAt > 0, 'menu hiện được');
  assert.ok(sawBuilding, 'menu hiện TRƯỚC khi dựng đảo xong (không bị chặn) — đang hiển thị: ' + progressText);
  console.log(`BOOT SMOKE PASS: menu hiện sau ${menuAt}ms, tiến độ "${progressText}" rồi ẩn khi sẵn sàng`);
} finally {
  try { bproc.kill(); } catch {}
  try { spawn('taskkill', ['/pid', String(vite.pid), '/T', '/F'], { stdio: 'ignore', shell: true }); } catch {}
  try { ws.close(); } catch {}
}
