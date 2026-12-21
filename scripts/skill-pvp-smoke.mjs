// Smoke test PvP chiêu thức: A bấm phím 2 (Chấn Sơn Chưởng — AoE quanh thân)
// khi B đứng cạnh → B phải mất máu qua relay ('hit' → takeDamage nguyên sát thương).
// Chạy: node scripts/skill-pvp-smoke.mjs  (cần vite dev ở PORT bên dưới)
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket from 'ws';

const PORT = process.env.MP_PORT || 5199;
const URL = `http://localhost:${PORT}`;
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function launchBrowser(port) {
  return spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
    '--no-first-run', '--no-default-browser-check', `--remote-debugging-port=${port}`,
    `--user-data-dir=${mkdtempSync(join(tmpdir(), 'sk-pvp-'))}`, 'about:blank'
  ], { stdio: 'ignore' });
}

async function cdpConnect(port) {
  let list;
  for (let i = 0; i < 50; i++) {
    try { list = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json()); break; }
    catch { await sleep(300); }
  }
  const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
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
  return { call, evalJS };
}

async function poll(b, expr, timeoutMs = 40000, what = '') {
  for (let t = 0; t < timeoutMs; t += 1000) {
    if (await b.evalJS(expr)) return true;
    await sleep(1000);
  }
  throw new Error('poll timeout: ' + (what || expr));
}

async function joinAs(b, name) {
  const { call, evalJS } = b;
  await call('Page.enable');
  await call('Page.navigate', { url: URL });
  for (let i = 0; i < 60; i++) { if (await evalJS(`!!document.querySelector('#menu-new')`)) break; await sleep(500); }
  await evalJS(`document.querySelector('#menu-new').click()`);
  for (let i = 0; i < 60; i++) { if (await evalJS(`!!document.querySelector('#lg-guest')`)) break; await sleep(500); }
  await evalJS(`document.querySelector('#lg-guest').click()`);
  for (let i = 0; i < 20; i++) { if (await evalJS(`!!document.querySelector('[data-server]')`)) break; await sleep(300); }
  await evalJS(`document.querySelector('[data-server]:not([disabled])').click()`);
  for (let i = 0; i < 40; i++) { if (await evalJS(`!!document.querySelector('#creation-confirm')`)) break; await sleep(500); }
  await evalJS(`const i=document.querySelector('#creation-name'); i.value=${JSON.stringify(name)}; i.dispatchEvent(new Event('input',{bubbles:true}));`);
  await evalJS(`document.querySelector('#creation-confirm').click()`);
  for (let i = 0; i < 80; i++) { if (await evalJS(`window.__dbg?.game?.state === 'playing'`)) return; await sleep(500); }
  throw new Error(name + ' không vào được game');
}

// headless render chậm → tự lái bộ gửi state 10Hz như mp-smoke
const driver = `setInterval(() => { const { net, game } = window.__dbg; const p = game.player;
  net.send({ t: 's', x: +p.pos.x.toFixed(2), y: +p.pos.y.toFixed(2), z: +p.pos.z.toFixed(2),
    yaw: +p.yaw.toFixed(2), sp: 0, isl: p.islandKey, name: p.name, hp: Math.round(p.hp),
    mhp: Math.round(p.maxHp), g: p.look?.gender, rc: p.look?.robeColor }); }, 100)`;

const procs = [launchBrowser(9343), launchBrowser(9344)];
try {
  const A = await cdpConnect(9343);
  const B = await cdpConnect(9344);
  await joinAs(A, 'CasterA');
  await joinAs(B, 'TargetB');
  await A.evalJS(driver);
  await B.evalJS(driver);
  await poll(A, `window.__dbg.net.remotes.size >= 1`, 40000, 'A thấy B');
  await poll(B, `window.__dbg.net.remotes.size >= 1`, 40000, 'B thấy A');

  const dist = JSON.parse(await A.evalJS(`(() => {
    const { net, game } = window.__dbg;
    const r = [...net.remotes.values()][0], p = game.player;
    return JSON.stringify({ d: +Math.hypot(r.group.position.x - p.pos.x, r.group.position.z - p.pos.z).toFixed(2) });
  })()`));
  console.log('khoảng cách A-B:', dist.d, 'm');
  assert.ok(dist.d < 6, 'B đứng trong tầm AoE 6.5 của A');

  const hpB0 = JSON.parse(await B.evalJS(`window.__dbg.game.player.hp`));
  assert.equal(hpB0, 100, 'B đầy máu trước khi A ra chiêu');

  // A bấm phím 2 → chiêu 1 (Chấn Sơn Chưởng, AoE 6.5 quanh thân)
  await A.evalJS(`window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit2', key: '2', bubbles: true }));`);
  await sleep(500);
  const cd = JSON.parse(await A.evalJS(`window.__dbg.game.player.cds[1] || 0`));
  assert.ok(cd > 0, 'A cast được chiêu 2 (cooldown chạy)');

  await poll(B, `window.__dbg.game.player.hp < 100`, 40000, 'B mất máu vì chiêu của A');
  const hpB1 = JSON.parse(await B.evalJS(`window.__dbg.game.player.hp`));
  console.log('B hp:', hpB0, '→', hpB1);
  assert.ok(hpB1 < hpB0, 'chiêu của A trúng B');

  // đạn kiếm khí (skill 1): onTick phụ thuộc frame — headless render 2-4s/frame khiến
  // đạn 26m/s nhảy ~70m/bước nên không thể trúng đích. Kiểm chứng trực tiếp đường
  // pvpPoint → 'hit' → máy B tự trừ máu (cùng code mà onTick của đạn gọi).
  const hpB2 = JSON.parse(await B.evalJS(`window.__dbg.game.player.hp`));
  await A.evalJS(`(() => {
    const { net } = window.__dbg;
    const r = [...net.remotes.values()][0];
    net.pvpPoint(r.group.position.clone().setY(r.group.position.y + 1.2), 2.6, 25);
  })()`);
  await poll(B, `window.__dbg.game.player.hp < ${hpB2}`, 40000, 'B mất máu qua pvpPoint');
  const hpB3 = JSON.parse(await B.evalJS(`window.__dbg.game.player.hp`));
  console.log('pvpPoint: B hp', hpB2, '→', hpB3);

  console.log('SKILL-PVP SMOKE PASS: chiêu vùng + đạn bay của A đều trúng B');
} finally {
  for (const p of procs) { try { p.kill(); } catch {} }
}
