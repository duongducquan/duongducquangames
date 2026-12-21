// Smoke test thú nuôi: mỗi đảo (trừ đảo nóng) phải có mèo/gà/chó/vịt đi dạo, bám mặt đất.
// Chạy: node scripts/farm-smoke.mjs  (tự bật vite dev riêng ở PORT)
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
  '--no-first-run', '--remote-debugging-port=9340', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'farm-smoke-'))}`, 'about:blank'], { stdio: 'ignore' });
let list;
for (let i = 0; i < 50; i++) { try { list = await fetch('http://127.0.0.1:9340/json/list').then(r => r.json()); break; } catch { await sleep(300); } }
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
  await evalJS(`const i=document.querySelector('#creation-name'); i.value="FarmTester"; i.dispatchEvent(new Event('input',{bubbles:true}));`);
  await evalJS(`document.querySelector('#creation-confirm').click()`);
  for (let i = 0; i < 80; i++) { if (await evalJS(`window.__dbg?.game?.state === 'playing'`)) break; await sleep(500); }
  await sleep(3000); // đợi nature.init xong

  // đợi frame đầu tick thú nuôi trên đảo hiện tại (headless render chậm)
  for (let i = 0; i < 15; i++) {
    const st = JSON.parse(await evalJS(`(() => {
      const { world } = window.__dbg;
      const island = world.islands.get(world.currentKey);
      let bad = 0, n = 0;
      island.group.traverse(o => { if (o.name && o.name.startsWith('farm-')) { n++; if (Math.abs(o.position.y - island.heightAt(o.position.x, o.position.z)) > 0.6) bad++; } });
      return JSON.stringify({ bad, n });
    })()`));
    if (st.n > 0 && st.bad === 0) break;
    await sleep(2000);
  }

  const report = JSON.parse(await evalJS(`(() => {
    const { world } = window.__dbg;
    const out = [];
    for (const [key, island] of world.islands) {
      const kinds = {};
      let badY = 0, n = 0;
      island.group.traverse(o => {
        if (!o.name || !o.name.startsWith('farm-')) return;
        n++;
        const k = o.name.slice(5);
        kinds[k] = (kinds[k] || 0) + 1;
        // bám mặt đất: y phải gần heightAt tại vị trí local
        const gh = island.heightAt(o.position.x, o.position.z);
        if (Math.abs(o.position.y - gh) > 0.6) badY++;
      });
      out.push({ key, hot: key === 'hoadiem', current: key === world.currentKey, n, kinds, badY });
    }
    return JSON.stringify(out);
  })()`));
  console.log(JSON.stringify(report, null, 1));
  let total = 0, current = 0;
  for (const r of report) {
    if (r.hot) { assert.equal(r.n, 0, 'đảo nóng không có thú nuôi'); continue; }
    assert.ok(r.n >= 4, `đảo ${r.key} có ít nhất 4 thú nuôi (có ${r.n})`);
    for (const k of ['cat', 'dog', 'chicken', 'duck']) assert.ok(r.kinds[k] > 0, `đảo ${r.key} có ${k}`);
    // chỉ đảo đang đứng mới tick mỗi frame — đảo khác chưa di chuyển là đúng thiết kế
    if (r.current) { current++; assert.equal(r.badY, 0, `đảo ${r.key}: thú nuôi bám mặt đất`); }
    total += r.n;
  }
  assert.equal(current, 1, 'có đúng 1 đảo hiện tại');
  console.log(`FARM SMOKE PASS: ${total} thú nuôi trên ${report.filter(r => !r.hot).length} đảo, đủ 4 loài, bám đất`);
} finally {
  try { bproc.kill(); } catch {}
  try { spawn('taskkill', ['/pid', String(vite.pid), '/T', '/F'], { stdio: 'ignore', shell: true }); } catch {}
  try { ws.close(); } catch {}
}
