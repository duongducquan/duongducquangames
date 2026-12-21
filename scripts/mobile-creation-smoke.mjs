// Smoke test màn tạo nhân vật trên mobile: portrait + landscape.
// Nút "BƯỚC VÀO THẾ GIỚI" phải nằm trong khung (sau khi cuộn) và chạm thật phải ăn click.
// Chạy: node scripts/mobile-creation-smoke.mjs  (tự bật vite dev riêng ở PORT)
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
  '--no-first-run', '--remote-debugging-port=9339', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'mob-smoke-'))}`, 'about:blank'], { stdio: 'ignore' });
let list;
for (let i = 0; i < 50; i++) { try { list = await fetch('http://127.0.0.1:9339/json/list').then(r => r.json()); break; } catch { await sleep(300); } }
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

async function joinToCreation() {
  await call('Page.navigate', { url: URL });
  for (let i = 0; i < 60; i++) { if (await evalJS(`!!document.querySelector('#menu-new')`)) break; await sleep(500); }
  await evalJS(`document.querySelector('#menu-new').click()`);
  for (let i = 0; i < 60; i++) { if (await evalJS(`!!document.querySelector('#lg-guest')`)) break; await sleep(500); }
  await evalJS(`document.querySelector('#lg-guest').click()`);
  for (let i = 0; i < 20; i++) { if (await evalJS(`!!document.querySelector('[data-server]')`)) break; await sleep(300); }
  await evalJS(`document.querySelector('[data-server]:not([disabled])').click()`);
  for (let i = 0; i < 40; i++) { if (await evalJS(`!!document.querySelector('#creation-confirm')`)) break; await sleep(500); }
  await sleep(1500);
}

async function tapConfirm(label) {
  // cuộn nút vào giữa khung (cuộn phần tử cuộn gần nhất: màn hình dọc hoặc cột ngang)
  const pos = JSON.parse(await evalJS(`(() => {
    const b = document.querySelector('#creation-confirm');
    b.scrollIntoView({ block: 'center' });
    const r = b.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const top = document.elementFromPoint(cx, cy);
    b.addEventListener('click', () => { window.__clicked = true; }, { once: true });
    return JSON.stringify({ x: cx, y: cy, inView: r.top >= 0 && r.bottom <= innerHeight,
      hit: !!(top && (top === b || b.contains(top))) });
  })()`));
  assert.ok(pos.inView, `${label}: nút nằm trong khung sau khi cuộn`);
  assert.ok(pos.hit, `${label}: điểm chạm trúng nút (elementFromPoint)`);
  await call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pos.x, y: pos.y }] });
  await sleep(120);
  await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(1200);
  assert.equal(await evalJS(`window.__clicked === true`), true, `${label}: chạm thật fired click`);
  // vào world thật: startGame không được kẹt await model 80MB
  let playing = false;
  for (let i = 0; i < 30; i++) {
    if (await evalJS(`window.__dbg?.game?.state === 'playing'`)) { playing = true; break; }
    await sleep(1000);
  }
  assert.ok(playing, `${label}: chạm vào thì vào được thế giới (state=playing)`);
  console.log(`${label}: PASS — chạm thật vào được thế giới`);
}

try {
  await call('Page.enable');
  await call('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

  // portrait
  await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await joinToCreation();
  await tapConfirm('PORTRAIT 390x844');

  // landscape
  await call('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 2, mobile: true });
  await joinToCreation();
  await tapConfirm('LANDSCAPE 844x390');

  console.log('MOBILE-CREATION SMOKE PASS');
} finally {
  try { bproc.kill(); } catch {}
  try { spawn('taskkill', ['/pid', String(vite.pid), '/T', '/F'], { stdio: 'ignore', shell: true }); } catch {}
  try { ws.close(); } catch {}
}
