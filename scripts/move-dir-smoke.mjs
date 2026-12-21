// Smoke test hướng di chuyển: phím D/joystick-phải phải trùng phải màn hình,
// joystick base hiện đúng tâm ngón tay. Chạy: node scripts/move-dir-smoke.mjs
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import WebSocket from 'ws';

const PORT = 5197;
const URL = `http://localhost:${PORT}`;
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const vite = spawn('npx', ['vite', '--port', String(PORT)], { cwd: 'D:/TheGioiGames', stdio: 'ignore', shell: true });
for (let i = 0; i < 60; i++) { try { if ((await fetch(URL)).ok) break; } catch {} await sleep(500); }
const bproc = spawn(EDGE, ['--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  '--no-first-run', '--window-size=900,1600', '--remote-debugging-port=9338', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'mv-probe-'))}`, 'about:blank'], { stdio: 'ignore' });
let list;
for (let i = 0; i < 50; i++) { try { list = await fetch('http://127.0.0.1:9338/json/list').then(r => r.json()); break; } catch { await sleep(300); } }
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
  for (let i = 0; i < 60; i++) { if (await evalJS(`!!document.querySelector('#menu-new')`)) break; await sleep(500); }
  await evalJS(`document.querySelector('#menu-new').click()`);
  for (let i = 0; i < 60; i++) { if (await evalJS(`!!document.querySelector('#lg-guest')`)) break; await sleep(500); }
  await evalJS(`document.querySelector('#lg-guest').click()`);
  for (let i = 0; i < 20; i++) { if (await evalJS(`!!document.querySelector('[data-server]')`)) break; await sleep(300); }
  await evalJS(`document.querySelector('[data-server]:not([disabled])').click()`);
  for (let i = 0; i < 40; i++) { if (await evalJS(`!!document.querySelector('#creation-confirm')`)) break; await sleep(500); }
  await evalJS(`const i=document.querySelector('#creation-name'); i.value="MvProbe"; i.dispatchEvent(new Event('input',{bubbles:true}));`);
  await evalJS(`document.querySelector('#creation-confirm').click()`);
  for (let i = 0; i < 80; i++) { if (await evalJS(`window.__dbg?.game?.state === 'playing'`)) break; await sleep(500); }
  await sleep(3000);

  const out = JSON.parse(await evalJS(`(() => {
    const { game, input } = window.__dbg;
    const cam = game.engine.camera;
    const e = cam.matrixWorld.elements; // cột 1 = trục X camera = phải màn hình
    const right = { x: e[0], z: e[2] };
    const s = { camYaw: +game.cameraYaw.toFixed(3) };
    input.holds.add('right');
    let mv = game.player.moveInput();
    s.dotD = +(mv.x * right.x + mv.z * right.z).toFixed(3); // >0 = đúng phải màn hình
    input.holds.delete('right');
    input.holds.add('left');
    mv = game.player.moveInput();
    s.dotA = +(mv.x * right.x + mv.z * right.z).toFixed(3);
    input.holds.delete('left');
    input.touchMoveX = 1; // đẩy joystick sang phải
    mv = game.player.moveInput();
    input.touchMoveX = 0;
    s.dotJoy = +(mv.x * right.x + mv.z * right.z).toFixed(3);
    input.touchMoveY = 1; // đẩy joystick lên trên
    mv = game.player.moveInput();
    input.touchMoveY = 0;
    const fwd = { x: -Math.sin(game.cameraYaw), z: -Math.cos(game.cameraYaw) };
    s.dotJoyFwd = +(mv.x * fwd.x + mv.z * fwd.z).toFixed(3);
    // vị trí joystick base nếu chạm giữa zone (ép chế độ touch để zone hiển thị)
    document.body.classList.add('touch');
    const zone = document.querySelector('#joy-zone'), zr = zone.getBoundingClientRect();
    const base = document.querySelector('#joy-base');
    const px = zr.left + zr.width / 2, py = zr.top + zr.height / 2;
    zone.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 7, clientX: px, clientY: py, bubbles: true }));
    const br = base.getBoundingClientRect();
    s.baseCenterVsTouch = {
      dx: +((br.left + br.width / 2) - px).toFixed(1),
      dy: +((br.top + br.height / 2) - py).toFixed(1)
    };
    document.querySelector('#joy-zone').dispatchEvent(new PointerEvent('pointerup', { pointerId: 7, clientX: px, clientY: py, bubbles: true }));
    s.zone = { left: +zr.left.toFixed(0), top: +zr.top.toFixed(0), w: +zr.width.toFixed(0), h: +zr.height.toFixed(0) };
    s.touch = document.body.classList.contains('touch');
    return JSON.stringify(s);
  })()`));
  assert.ok(out.dotD > 0, 'phím D phải đi sang phải màn hình');
  assert.ok(out.dotA < 0, 'phím A phải đi sang trái màn hình');
  assert.ok(out.dotJoy > 0, 'joystick sang phải phải đi sang phải màn hình');
  assert.ok(out.dotJoyFwd > 0, 'joystick đẩy lên phải đi tới trước');
  assert.ok(Math.abs(out.baseCenterVsTouch.dx) < 2 && Math.abs(out.baseCenterVsTouch.dy) < 2, 'joystick base hiện đúng tâm điểm chạm');
  console.log('MOVE-DIR SMOKE PASS: hướng di chuyển + vị trí joystick đúng');
} finally {
  try { bproc.kill(); } catch {}
  try { spawn('taskkill', ['/pid', String(vite.pid), '/T', '/F'], { stdio: 'ignore', shell: true }); } catch {}
  try { ws.close(); } catch {}
}
