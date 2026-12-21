// Smoke test chat giữa 2 người chơi + đảo Hoa Anh Đào.
// Chạy: node scripts/chat-smoke.mjs  (tự bật vite dev riêng ở PORT)
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket from 'ws';

const PORT = process.env.MP_PORT || 5197;
const URL = `http://localhost:${PORT}`;
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const vite = spawn('npx', ['vite', '--port', String(PORT)], { cwd: 'D:/TheGioiGames', stdio: 'ignore', shell: true });
for (let i = 0; i < 60; i++) { try { if ((await fetch(URL)).ok) break; } catch {} await sleep(500); }

function launchBrowser(port) {
  return spawn(EDGE, ['--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
    '--no-first-run', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'chat-smoke-'))}`, 'about:blank'], { stdio: 'ignore' });
}

async function cdpConnect(port) {
  let list;
  for (let i = 0; i < 50; i++) {
    try { list = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json()); break; }
    catch { await sleep(300); }
  }
  const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.on('open', res); ws.on('error', rej); });
  let mid = 0; const pending = new Map();
  ws.on('message', (d) => { const m = JSON.parse(d.toString()); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
  const call = (method, params = {}) => new Promise((res) => { const id = ++mid; pending.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
  const evalJS = async (expr) => {
    const r = await call('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.result?.exceptionDetails) throw new Error('page eval: ' + JSON.stringify(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text));
    return r.result?.result?.value;
  };
  return { call, evalJS };
}

async function joinAs(b, name) {
  const { call, evalJS } = b;
  await call('Page.enable');
  await call('Page.navigate', { url: URL });
  await evalJS(`window.__errs = []; addEventListener('error', e => window.__errs.push(String(e.message)));`);
  for (let i = 0; i < 90; i++) { if (await evalJS(`!!document.querySelector('#menu-new')`)) break; await sleep(500); }
  await evalJS(`document.querySelector('#menu-new').click()`);
  for (let i = 0; i < 90; i++) { if (await evalJS(`!!document.querySelector('#lg-guest')`)) break; await sleep(500); }
  await evalJS(`document.querySelector('#lg-guest').click()`);
  for (let i = 0; i < 20; i++) { if (await evalJS(`!!document.querySelector('[data-server]')`)) break; await sleep(300); }
  await evalJS(`document.querySelector('[data-server]:not([disabled])').click()`);
  for (let i = 0; i < 40; i++) { if (await evalJS(`!!document.querySelector('#creation-confirm')`)) break; await sleep(500); }
  await evalJS(`const i=document.querySelector('#creation-name'); i.value=${JSON.stringify(name)}; i.dispatchEvent(new Event('input',{bubbles:true}));`);
  await evalJS(`document.querySelector('#creation-confirm').click()`);
  for (let i = 0; i < 90; i++) { if (await evalJS(`window.__dbg?.game?.state === 'playing'`)) return; await sleep(500); }
  throw new Error(name + ' không vào được game');
}

async function poll(b, expr, timeoutMs = 30000, what = '') {
  for (let t = 0; t < timeoutMs; t += 1000) {
    if (await b.evalJS(expr)) return true;
    await sleep(1000);
  }
  throw new Error('poll timeout: ' + (what || expr));
}

const procs = [launchBrowser(9350), launchBrowser(9351)];
try {
  const A = await cdpConnect(9350);
  const B = await cdpConnect(9351);
  await joinAs(A, 'ChatA');
  await joinAs(B, 'ChatB');
  await poll(A, `window.__dbg.net.ws?.readyState === 1`, 30000, 'A nối relay');
  await poll(B, `window.__dbg.net.ws?.readyState === 1`, 30000, 'B nối relay');
  // headless throttle rAF → net.tick không gửi state; tự lái bộ gửi 10Hz như mp-smoke
  const driver = `setInterval(() => { const { net, game } = window.__dbg; const p = game.player;
    net.send({ t: 's', x: +p.pos.x.toFixed(2), y: +p.pos.y.toFixed(2), z: +p.pos.z.toFixed(2),
      yaw: +p.yaw.toFixed(2), sp: 0, isl: p.islandKey, name: p.name, hp: Math.round(p.hp),
      mhp: Math.round(p.maxHp), g: p.look?.gender, rc: p.look?.robeColor }); }, 100)`;
  await A.evalJS(driver);
  await B.evalJS(driver);

  // 1) A gõ chat qua UI thật: Enter mở ô nhập → gõ → Enter gửi
  await A.evalJS(`window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true }));`);
  assert.equal(await A.evalJS(`!document.querySelector('#chat-bar').classList.contains('hidden')`), true, 'Enter mở ô chat');
  await A.evalJS(`(() => {
    const i = document.querySelector('#chat-input');
    i.value = 'Xin chào đồng đội!';
    i.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter', bubbles: true }));
  })()`);
  await poll(B, `document.querySelector('#chat-log').textContent.includes('Xin chào đồng đội!')`, 30000, 'B nhận tin chat của A');
  const blog = await B.evalJS(`document.querySelector('#chat-log').textContent`);
  assert.ok(blog.includes('ChatA'), 'B thấy đúng tên người gửi');
  console.log('chat UI → relay → B: PASS');

  // 2) Chống chèn HTML: gửi thẻ <img> phải hiện nguyên văn
  await A.evalJS(`window.__dbg.net.sendChat('<img src=x onerror=alert(1)>');`);
  await poll(B, `document.querySelector('#chat-log').textContent.includes('<img src=x')`, 30000, 'B nhận tin XSS');
  assert.equal(await B.evalJS(`document.querySelectorAll('#chat-log img').length`), 0, 'không chèn được HTML/img');
  console.log('chống chèn HTML: PASS');

  // 3) Khung chat nằm bên phải màn hình (desktop)
  const layout = JSON.parse(await A.evalJS(`(() => {
    const log = document.querySelector('#chat-log').getBoundingClientRect();
    const barEl = document.querySelector('#chat-bar');
    barEl.classList.remove('hidden');
    const bar = barEl.getBoundingClientRect();
    barEl.classList.add('hidden');
    return JSON.stringify({ logRight: log.right, barRight: bar.right, vw: innerWidth });
  })()`));
  assert.ok(layout.logRight > layout.vw - 60 && layout.barRight > layout.vw - 60, 'khung chat nằm bên phải');
  console.log('khung chat bên phải: PASS');

  // 4) Tên bạn bè hiện trên minimap + click chấm để ghim định vị người thật
  await A.evalJS(`window.__mmClick = (mx, my) => {
    const cv = document.querySelector('#minimap');
    const r = cv.getBoundingClientRect();
    const k = r.width / 180;
    // Chrome cắt clientX/Y về số nguyên với synthetic event — lưu metrics để tính expected chính xác
    const cx = Math.round(r.left + mx * k), cy = Math.round(r.top + my * k);
    window.__lastClick = { cx, cy, left: r.left, top: r.top, w: r.width, h: r.height };
    cv.dispatchEvent(new MouseEvent('click', { clientX: cx, clientY: cy, bubbles: true }));
  }`);
  try { await poll(A, `window.__dbg.net.remotes.size >= 1`, 60000, 'A thấy B (remote)'); }
  catch (e) { console.log('A __errs:', await A.evalJS(`JSON.stringify(window.__errs)`)); throw e; }
  await poll(A, `window.__dbg.game.hud.mmDots.some(d => d.name === 'ChatB')`, 60000, 'minimap có chấm + tên ChatB');
  const dot = JSON.parse(await A.evalJS(`JSON.stringify(window.__dbg.game.hud.mmDots.find(d => d.name === 'ChatB'))`));
  await A.evalJS(`__mmClick(${dot.x}, ${dot.y})`);
  const pin = JSON.parse(await A.evalJS(`(() => {
    const { game, net } = window.__dbg;
    const t = game.hud.pinTarget();
    const id = [...net.remotes.keys()][0];
    const r = net.remotes.get(id);
    return JSON.stringify({ remote: game.hud.pin?.remote, id, tx: t?.tx, tz: t?.tz, rx: r?.group.position.x, rz: r?.group.position.z });
  })()`));
  assert.equal(pin.remote, pin.id, 'click chấm bạn bè ghim định vị');
  assert.ok(Math.abs(pin.tx - pin.rx) < 0.5 && Math.abs(pin.tz - pin.rz) < 0.5, 'đích ghim bám vị trí bạn bè');
  console.log('tên bạn trên minimap + ghim định vị: PASS');

  // 4b) Zoom bản đồ tròn: nút + lăn chuột đổi mức, render/ghim khớp tọa độ khi zoom
  const zSeq = [];
  for (let i = 0; i < 3; i++) {
    zSeq.push(await A.evalJS(`window.__dbg.game.hud.mmZoom`));
    await A.evalJS(`document.querySelector('#mm-zoom').click()`);
  }
  assert.deepEqual(zSeq, [1, 2, 3], 'nút 🔍 cycle 1x→2x→3x');
  assert.equal(await A.evalJS(`window.__dbg.game.hud.mmZoom`), 1, 'về 1x sau 3 lần bấm');
  await A.evalJS(`document.querySelector('#minimap').dispatchEvent(new WheelEvent('wheel', { deltaY: -1, bubbles: true, cancelable: true }))`);
  assert.equal(await A.evalJS(`window.__dbg.game.hud.mmZoom`), 2, 'lăn chuột lên zoom 2x');
  // render khớp công thức zoom sau khi vẽ lại
  await poll(A, `(() => {
    const { game, net } = window.__dbg;
    const h = game.hud, island = game.world.currentIsland(), zoom = h.mmZoom;
    const scale = 84 / island.def.radius * zoom, p = game.player;
    const fx = zoom > 1 ? p.pos.x : island.def.center.x, fz = zoom > 1 ? p.pos.z : island.def.center.z;
    const d = h.mmDots.find(d => d.name === 'ChatB');
    if (!d) return false;
    const r = [...net.remotes.values()][0];
    return Math.abs(d.x - (90 + (r.group.position.x - fx) * scale)) < 1
      && Math.abs(d.y - (90 + (r.group.position.z - fz) * scale)) < 1;
  })()`, 20000, 'minimap vẽ lại theo zoom');
  // ghim khi zoom: click +40px phải tâm → tọa độ phải khớp công thức inverse
  await A.evalJS(`window.__dbg.game.hud.pin = null; __mmClick(130, 90)`);
  const zpin = JSON.parse(await A.evalJS(`(() => {
    const { game } = window.__dbg;
    const island = game.world.currentIsland(), zoom = game.hud.mmZoom, p = game.player;
    const scale = 84 / island.def.radius * zoom;
    const fx = zoom > 1 ? p.pos.x : island.def.center.x, fz = zoom > 1 ? p.pos.z : island.def.center.z;
    const c = window.__lastClick;
    const mxH = (c.cx - c.left) * 180 / c.w, myH = (c.cy - c.top) * 180 / c.h;
    return JSON.stringify({ pin: game.hud.pin, ex: fx + (mxH - 90) / scale, ez: fz + (myH - 90) / scale });
  })()`));
  assert.ok(zpin.pin && Math.abs(zpin.pin.x - zpin.ex) < 0.01 && Math.abs(zpin.pin.z - zpin.ez) < 0.01, 'ghim đúng tọa độ khi zoom 2x');
  console.log('zoom bản đồ (nút + lăn + render + ghim): PASS');

  // 5) Đảo Hoa Anh Đào + rừng trúc + cổng nối
  const island = JSON.parse(await A.evalJS(`(() => {
    const { world } = window.__dbg;
    const isl = world.islands.get('hoaanhdao');
    if (!isl) return JSON.stringify({ miss: true });
    const portal = world.portals.find(p => p.islandKey === 'thientung' && p.to === 'hoaanhdao');
    return JSON.stringify({ name: isl.def.name, trees: isl.def.trees.map(t => t[0]), npcs: isl.def.npcs.length, portal: !!portal });
  })()`));
  assert.ok(!island.miss, 'đảo hoaanhdao tồn tại');
  assert.equal(island.name, 'Đảo Hoa Anh Đào');
  assert.ok(island.trees.includes('peach') && island.trees.includes('bamboo'), 'có anh đào + rừng trúc');
  assert.ok(island.portal, 'cổng Thiên Cung → Hoa Anh Đào');
  console.log('đảo Hoa Anh Đào + rừng trúc + cổng: PASS');

  console.log('CHAT+ISLAND SMOKE PASS');
} finally {
  for (const p of procs) { try { p.kill(); } catch {} }
  try { spawn('taskkill', ['/pid', String(vite.pid), '/T', '/F'], { stdio: 'ignore', shell: true }); } catch {}
}
