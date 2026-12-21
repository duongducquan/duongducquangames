// Smoke test multiplayer: 2 trình duyệt headless (CDP) vào chung thế giới qua relay WS.
// Chạy: node scripts/mp-smoke.mjs  (cần vite dev đang chạy ở PORT bên dưới)
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket from 'ws';

const PORT = process.env.MP_PORT || 5199;
const URL = `http://localhost:${PORT}`;
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

function launchBrowser(port) {
  const dir = mkdtempSync(join(tmpdir(), 'mp-smoke-'));
  const p = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
    '--no-first-run', '--no-default-browser-check', `--remote-debugging-port=${port}`,
    `--user-data-dir=${dir}`, 'about:blank'
  ], { stdio: 'ignore' });
  return p;
}

async function cdpConnect(port) {
  // đợi cổng debug mở
  let list;
  for (let i = 0; i < 50; i++) {
    try { list = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json()); break; }
    catch { await new Promise(r => setTimeout(r, 300)); }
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
  return { ws, call, evalJS };
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// headless render rất chậm (~1-3s/frame) nên state 15Hz chạy theo frame —
// mọi kiểm chứng phải poll, không đo điểm cố định
async function poll(b, expr, timeoutMs = 30000, what = '') {
  for (let t = 0; t < timeoutMs; t += 1000) {
    if (await b.evalJS(expr)) return true;
    await sleep(1000);
  }
  throw new Error('poll timeout: ' + (what || expr));
}

async function joinAs(browsers, name) {
  const { call, evalJS } = browsers;
  await call('Page.enable');
  await call('Page.navigate', { url: URL });
  // menu chính → nút khách
  for (let i = 0; i < 60; i++) {
    if (await evalJS(`!!document.querySelector('#menu-new')`)) break;
    await sleep(500);
  }
  assert.ok(await evalJS(`!!document.querySelector('#menu-new')`), 'menu chính hiện');
  await evalJS(`document.querySelector('#menu-new').click()`);
  for (let i = 0; i < 60; i++) {
    if (await evalJS(`!!document.querySelector('#lg-guest')`)) break;
    await sleep(500);
  }
  assert.ok(await evalJS(`!!document.querySelector('#lg-guest')`), 'màn hình đăng nhập hiện');
  await evalJS(`document.querySelector('#lg-guest').click()`);
  for (let i = 0; i < 20; i++) {
    if (await evalJS(`!!document.querySelector('[data-server]')`)) break;
    await sleep(300);
  }
  await evalJS(`document.querySelector('[data-server]:not([disabled])').click()`);
  // tạo nhân vật
  for (let i = 0; i < 40; i++) {
    if (await evalJS(`!!document.querySelector('#creation-confirm')`)) break;
    await sleep(500);
  }
  assert.ok(await evalJS(`!!document.querySelector('#creation-confirm')`), 'màn tạo nhân vật hiện');
  await evalJS(`const i=document.querySelector('#creation-name'); i.value=${JSON.stringify(name)}; i.dispatchEvent(new Event('input',{bubbles:true}));`);
  await evalJS(`document.querySelector('#creation-confirm').click()`);
  // đợi game chạy
  for (let i = 0; i < 80; i++) {
    if (await evalJS(`window.__dbg?.game?.state === 'playing'`)) return true;
    await sleep(500);
  }
  return false;
}

const read = (b) => b.evalJS(`(() => {
  const { net, game, world } = window.__dbg;
  const remotes = [...net.remotes.values()].map(r => ({
    name: r.name, island: r.island, visible: r.group.visible,
    pos: r.group.position.toArray().map(v => +v.toFixed(1)),
    hp: r.hp
  }));
  const p = game.player;
  return JSON.stringify({ id: net.id, me: p.name, myPos: p.pos.toArray().map(v => +v.toFixed(1)),
    myIsland: p.islandKey, curIsland: world.currentKey, remotes });
})()`);

const procs = [launchBrowser(9333), launchBrowser(9334)];
try {
  const A = await cdpConnect(9333);
  const B = await cdpConnect(9334);
  assert.ok(await joinAs(A, 'TesterA'), 'A vào game');
  assert.ok(await joinAs(B, 'TesterB'), 'B vào game');
  // headless render ~2-4s/frame → net.tick gửi state theo frame là quá thưa.
  // test tự lái bộ gửi 10Hz (cùng định dạng tin 's' như net.tick) để đảm bảo luồng tin.
  const driver = `setInterval(() => { const { net, game } = window.__dbg; const p = game.player;
    net.send({ t: 's', x: +p.pos.x.toFixed(2), y: +p.pos.y.toFixed(2), z: +p.pos.z.toFixed(2),
      yaw: +p.yaw.toFixed(2), sp: 0, isl: p.islandKey, name: p.name, hp: Math.round(p.hp),
      mhp: Math.round(p.maxHp), g: p.look?.gender, rc: p.look?.robeColor }); }, 100)`;
  await A.evalJS(driver);
  await B.evalJS(driver);
  await sleep(2000);

  // chờ 2 bên thấy nhau (không đo điểm cố định)
  await poll(A, `window.__dbg.net.remotes.size >= 1`, 40000, 'A thấy B');
  await poll(B, `window.__dbg.net.remotes.size >= 1`, 40000, 'B thấy A');

  const sa = JSON.parse(await read(A));
  const sb = JSON.parse(await read(B));
  console.log('A:', JSON.stringify(sa));
  console.log('B:', JSON.stringify(sb));

  assert.equal(sa.remotes.length, 1, 'A thấy 1 người chơi xa');
  assert.equal(sb.remotes.length, 1, 'B thấy 1 người chơi xa');
  assert.equal(sa.remotes[0].name, 'TesterB', 'A thấy đúng tên của B');
  assert.equal(sb.remotes[0].name, 'TesterA', 'B thấy đúng tên của A');
  assert.equal(sa.remotes[0].visible, true, 'A thấy avatar B hiện (cùng đảo)');
  const dx = sa.remotes[0].pos[0] - sb.myPos[0], dz = sa.remotes[0].pos[2] - sb.myPos[2];
  assert.ok(Math.hypot(dx, dz) < 3, `vị trí khớp giữa 2 máy (lệch ${Math.hypot(dx, dz).toFixed(1)}m)`);

  // PvP: A đánh vòng 360° trúng B → B tự trừ máu (PvP không trừ phòng thủ)
  await B.evalJS(`(() => {
    const ws = window.__dbg.net.ws;
    window.__msgs = []; window.__err = null; window.__sCount = 0;
    const old = ws.onmessage;
    ws.onmessage = (e) => { try { const m = JSON.parse(e.data); if (m.t !== 's') window.__msgs.push(m); else window.__sCount++; old(e); } catch (err) { window.__err = String(err?.stack || err).slice(0, 400); } };
  })()`);
  await A.evalJS(`window.__dbg.net.pvpArc(window.__dbg.game.player, 25, 6, 360)`);
  let hpOk = false;
  for (let t = 0; t < 40 && !hpOk; t++) {
    hpOk = await B.evalJS(`window.__dbg.game.player.hp <= 80`);
    if (!hpOk) await sleep(1000);
  }
  const hpAfter = await B.evalJS(`window.__dbg.game.player.hp`);
  console.log('HP B sau đòn 25 dmg:', hpAfter);
  console.log('B nhận (non-s):', JSON.stringify(await B.evalJS('window.__msgs')));
  console.log('B s-count:', await B.evalJS('window.__sCount'), 'err:', await B.evalJS('window.__err'),
    'iframes:', await B.evalJS('window.__dbg.game.player.iframes'));
  assert.ok(hpOk, 'PvP trúng: máu B giảm đúng (không bị trừ def)');

  console.log('MP SMOKE PASS');
} catch (e) {
  console.error('MP SMOKE FAIL:', e?.message || e);
  process.exitCode = 1;
} finally {
  procs.forEach(p => { try { p.kill(); } catch {} });
}
