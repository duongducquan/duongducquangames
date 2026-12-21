// Smoke test ghim đường đi trên minimap: click bản đồ → pin + mũi tên chỉ đường.
// Chạy: node scripts/waypoint-smoke.mjs  (tự bật vite dev riêng ở PORT, không đụng 5173)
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
for (let i = 0; i < 60; i++) {
  try { if ((await fetch(URL)).ok) break; } catch {}
  await sleep(500);
}

const bproc = spawn(EDGE, [
  '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
  '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=9335',
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'wp-smoke-'))}`, 'about:blank'
], { stdio: 'ignore' });

let list;
for (let i = 0; i < 50; i++) {
  try { list = await fetch('http://127.0.0.1:9335/json/list').then(r => r.json()); break; }
  catch { await sleep(300); }
}
const page = list.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.on('open', res); ws.on('error', rej); });
let mid = 0;
const pending = new Map();
ws.on('message', (d) => {
  const m = JSON.parse(d.toString());
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const call = (method, params = {}) => new Promise((res) => {
  const id = ++mid;
  pending.set(id, res);
  ws.send(JSON.stringify({ id, method, params }));
});
const evalJS = async (expr) => {
  const r = await call('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error('page eval: ' + JSON.stringify(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text));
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
  await evalJS(`const i=document.querySelector('#creation-name'); i.value="WpTester"; i.dispatchEvent(new Event('input',{bubbles:true}));`);
  await evalJS(`document.querySelector('#creation-confirm').click()`);
  let ok = false;
  for (let i = 0; i < 80; i++) { if (await evalJS(`window.__dbg?.game?.state === 'playing'`)) { ok = true; break; } await sleep(500); }
  assert.ok(ok, 'vào game');

  // helper click lên minimap theo toạ độ ảnh 0..180 (tự scale theo kích thước hiển thị)
  await evalJS(`window.__mmClick = (mx, my) => {
    const cv = document.querySelector('#minimap');
    const r = cv.getBoundingClientRect();
    const k = r.width / 180;
    cv.dispatchEvent(new MouseEvent('click', { clientX: r.left + mx * k, clientY: r.top + my * k, bubbles: true }));
  }`);

  // 1) click chỗ trống → ghim vị trí, mũi tên + cột sáng bật
  await evalJS(`__mmClick(130, 90)`);
  await sleep(4000); // headless render ~2-4s/frame — đợi updateWaypoint chạy
  const s1 = JSON.parse(await evalJS(`(() => {
    const { game } = window.__dbg;
    const h = game.hud, t = h.pinTarget(), p = game.player;
    return JSON.stringify({ pin: h.pin, tx: t?.tx, tz: t?.tz,
      arrow: h.arrow?.visible, beacon: h.beacon?.visible,
      px: p.pos.x, pz: p.pos.z });
  })()`));
  assert.ok(s1.pin && s1.pin.x !== undefined, 'click chỗ trống đặt ghim vị trí');
  assert.ok(Math.abs(s1.tx - s1.pin.x) < 0.01, 'pinTarget khớp ghim');
  assert.ok(s1.arrow === true && s1.beacon === true, 'mũi tên + cột sáng hiện');
  assert.ok(Math.hypot(s1.tx - s1.px, s1.tz - s1.pz) > 3, 'ghim xa hơn 3m so với người chơi');

  // 2) click trúng tam giác chính mình → bỏ ghim
  const ownPos = JSON.parse(await evalJS(`(() => {
    const { game } = window.__dbg;
    const island = game.world.currentIsland();
    const scale = 84 / island.def.radius, p = game.player;
    return JSON.stringify({ x: 90 + (p.pos.x - island.def.center.x) * scale, y: 90 + (p.pos.z - island.def.center.z) * scale });
  })()`));
  await evalJS(`__mmClick(${ownPos.x}, ${ownPos.y})`);
  await sleep(4000); // đợi frame kế chạy updateWaypoint tắt mũi tên
  const own = JSON.parse(await evalJS(`(() => {
    const { game } = window.__dbg;
    return JSON.stringify({ pin: game.hud.pin, arrow: game.hud.arrow.visible });
  })()`));
  assert.equal(own.pin, null, 'click vào mình bỏ ghim');
  assert.equal(own.arrow, false, 'mũi tên tắt khi không ghim');

  // 3) ghim đồng đội: fake remote trên cùng đảo → click chấm xanh → ghim theo người, đích bám theo
  await evalJS(`(() => {
    const { game, net, world } = window.__dbg;
    const V = game.player.pos.constructor;
    net.remotes.set('fake1', { island: world.currentKey, name: 'GhimThử', dead: false,
      group: { position: new V(game.player.pos.x + 30, 0, game.player.pos.z + 40), visible: true },
      update() {}, setHp() {}, attack() {} });
  })()`);
  await sleep(1500); // đợi updateMinimap (4Hz) nạp mmDots
  const s3 = JSON.parse(await evalJS(`(() => {
    const { game } = window.__dbg;
    const d = game.hud.mmDots.find(d => d.name === 'GhimThử');
    if (!d) return JSON.stringify({ miss: true });
    window.__mmClick(d.x, d.y);
    return JSON.stringify({ pin: game.hud.pin, mmDots: game.hud.mmDots.length });
  })()`));
  assert.ok(!s3.miss, 'chấm đồng đội hiện trên minimap');
  assert.equal(s3.pin?.remote, 'fake1', 'click chấm xanh ghim theo người');
  // đích bám theo vị trí mới của đồng đội
  const s4 = JSON.parse(await evalJS(`(() => {
    const { game, net } = window.__dbg;
    net.remotes.get('fake1').group.position.set(game.player.pos.x - 25, 0, game.player.pos.z + 10);
    const t = game.hud.pinTarget(), p = game.player;
    return JSON.stringify({ tx: t.tx, tz: t.tz, px: p.pos.x, pz: p.pos.z });
  })()`));
  assert.ok(Math.abs(s4.tx - (s4.px - 25)) < 0.01 && Math.abs(s4.tz - (s4.pz + 10)) < 0.01, 'ghim đồng đội bám theo vị trí mới');

  console.log('WAYPOINT SMOKE PASS: ghim vị trí + ghim đồng đội + mũi tên/cột sáng đều đúng');
} finally {
  try { bproc.kill(); } catch {}
  try { spawn('taskkill', ['/pid', String(vite.pid), '/T', '/F'], { stdio: 'ignore', shell: true }); } catch {}
  try { ws.close(); } catch {}
}
