import { ISLANDS } from '../world/world.js';
import { REALMS } from '../systems/cultivation.js';

// Bản đồ tương tác: hỗ trợ Zoom, Kéo thả, Lọc đối tượng, Ghim vị trí yêu thích & Dịch chuyển giữa 8 đảo.
export function renderInteractiveMap(container, game, onClose) {
  let zoom = 1.2;
  let panX = 0;
  let panY = 0;
  let dragging = false;
  let lastX = 0, lastY = 0;
  let showNpcs = true;
  let showEnemies = true;
  let showPins = true;
  game.pins = game.pins || [];

  const curIsl = game.world.currentIsland();
  const islDef = curIsl?.def;

  container.innerHTML = `
    <span class="close-x" id="map-close">✕</span>
    <h3>BẢN ĐỒ THẾ GIỚI TU TIÊN 6D · 8 ĐẢO</h3>
    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:10px;font-size:12px">
      <button class="btn small" id="mp-zin">🔍+</button>
      <button class="btn small" id="mp-zout">🔍-</button>
      <button class="btn small" id="mp-reset">Trung tâm</button>
      <label style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="mp-npc" checked> NPC</label>
      <label style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="mp-en" checked> Yêu thú/Boss</label>
      <label style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="mp-pin" checked> Ghim</label>
      <button class="btn small" id="mp-clear-pins">Xóa ghim</button>
    </div>
    <div style="display:flex;flex-direction:column;align-items:center;gap:8px">
      <canvas id="imap-canvas" width="560" height="300" style="border:1px solid #3a3122;border-radius:4px;background:#0d1117;cursor:grab;max-width:100%"></canvas>
      <div style="font-size:11px;color:#9b8d6f">Kéo chuột để di chuyển · Cuộn để thu phóng · Nhấp đúp lên bản đồ đảo để ghim vị trí yêu thích</div>
    </div>
    <div style="margin-top:12px;font-size:12px;color:var(--gold);letter-spacing:1px">DỊCH CHUYỂN NHANH GIỮA 8 ĐẢO (${islDef?.name || ''})</div>
    <div id="worldmap" style="margin-top:8px">
      ${ISLANDS.map((isl) => {
        const locked = game.player.state.realm < isl.req;
        const here = isl.key === game.world.currentKey;
        const visited = game.stats.islands.includes(isl.key);
        return `
          <button type="button" class="isle-card ${here ? 'here' : ''} ${locked ? 'locked' : ''}" data-isle="${isl.key}" aria-label="${locked ? `Chưa mở ${isl.name}` : here ? `${isl.name}, đang ở đây` : `Dịch chuyển tới ${isl.name}`}" style="width:138px;padding:8px">
            <div class="ic" style="font-size:22px">${isl.icon}</div>
            <div class="nm" style="font-size:12px">${isl.name}</div>
            <div class="lv">Lv ${isl.lvRange} · ${locked ? `Cần ${REALMS[isl.req].name}` : here ? 'Đang ở đây' : visited ? 'Đã khám phá · Dịch chuyển' : 'Chạm để dịch chuyển'}</div>
          </button>`;
      }).join('')}
    </div>`;

  const cv = container.querySelector('#imap-canvas');
  const ctx = cv.getContext('2d');

  const draw = () => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.save();
    ctx.translate(cv.width / 2 + panX, cv.height / 2 + panY);
    ctx.scale(zoom, zoom);

    const r = (islDef?.radius || 140) * 0.9;
    // Island boundary
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(46, 86, 62, 0.35)';
    ctx.fill();
    ctx.strokeStyle = '#8a7433';
    ctx.lineWidth = 2 / zoom;
    ctx.stroke();

    const cx = islDef?.center?.x || 0;
    const cz = islDef?.center?.z || 0;

    // Portals
    for (const pt of game.world.portals || []) {
      if (pt.islandKey !== game.world.currentKey) continue;
      const px = pt.pos.x - cx, pz = pt.pos.z - cz;
      ctx.fillStyle = '#2ec4b6';
      ctx.beginPath(); ctx.arc(px, pz, 5 / zoom, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#aee';
      ctx.font = `${10 / zoom}px serif`;
      ctx.fillText('🌀', px - 5 / zoom, pz - 7 / zoom);
    }

    // NPCs
    if (showNpcs) {
      for (const n of game.npcs) {
        if (n.islandKey !== game.world.currentKey) continue;
        const nx = n.pos.x - cx, nz = n.pos.z - cz;
        ctx.fillStyle = '#ffd24a';
        ctx.beginPath(); ctx.arc(nx, nz, 4 / zoom, 0, Math.PI * 2); ctx.fill();
        ctx.font = `${9 / zoom}px serif`;
        ctx.fillText(n.def.name, nx + 6 / zoom, nz + 3 / zoom);
      }
    }

    // Enemies & Bosses
    if (showEnemies) {
      for (const e of game.enemies) {
        if (e.dead || e.islandKey !== game.world.currentKey) continue;
        const ex = e.pos.x - cx, ez = e.pos.z - cz;
        ctx.fillStyle = e.boss ? '#ff3b30' : '#d96b5a';
        ctx.beginPath(); ctx.arc(ex, ez, (e.boss ? 6 : 2.5) / zoom, 0, Math.PI * 2); ctx.fill();
        if (e.boss) {
          ctx.font = `bold ${10 / zoom}px serif`;
          ctx.fillText(`👑 ${e.name}`, ex + 7 / zoom, ez + 3 / zoom);
        }
      }
    }

    // Custom Pins
    if (showPins) {
      for (const pin of game.pins) {
        if (pin.island !== game.world.currentKey) continue;
        ctx.fillStyle = '#ff9f1c';
        ctx.beginPath(); ctx.arc(pin.x, pin.z, 4.5 / zoom, 0, Math.PI * 2); ctx.fill();
        ctx.font = `${10 / zoom}px serif`;
        ctx.fillText('📍', pin.x - 4 / zoom, pin.z - 6 / zoom);
      }
    }

    // Player
    const plx = game.player.pos.x - cx, plz = game.player.pos.z - cz;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(plx, plz, 5 / zoom, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d8b04a';
    ctx.lineWidth = 2 / zoom;
    ctx.stroke();

    ctx.restore();
  };

  draw();

  cv.addEventListener('mousedown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; cv.style.cursor = 'grabbing'; });
  window.addEventListener('mouseup', () => { dragging = false; cv.style.cursor = 'grab'; });
  cv.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    panX += e.clientX - lastX;
    panY += e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    draw();
  });
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom = Math.max(0.5, Math.min(3.5, zoom - Math.sign(e.deltaY) * 0.15));
    draw();
  });
  cv.addEventListener('dblclick', (e) => {
    const rect = cv.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (cv.width / rect.width);
    const sy = (e.clientY - rect.top) * (cv.height / rect.height);
    const wx = (sx - cv.width / 2 - panX) / zoom;
    const wy = (sy - cv.height / 2 - panY) / zoom;
    game.pins.push({ island: game.world.currentKey, x: wx, z: wy });
    game.hud?.toast('📍 Đã ghim vị trí trên bản đồ!');
    draw();
  });

  container.querySelector('#mp-zin').onclick = () => { zoom = Math.min(3.5, zoom + 0.25); draw(); };
  container.querySelector('#mp-zout').onclick = () => { zoom = Math.max(0.5, zoom - 0.25); draw(); };
  container.querySelector('#mp-reset').onclick = () => { zoom = 1.2; panX = 0; panY = 0; draw(); };
  container.querySelector('#mp-npc').onchange = (e) => { showNpcs = e.target.checked; draw(); };
  container.querySelector('#mp-en').onchange = (e) => { showEnemies = e.target.checked; draw(); };
  container.querySelector('#mp-pin').onchange = (e) => { showPins = e.target.checked; draw(); };
  container.querySelector('#mp-clear-pins').onclick = () => {
    game.pins = game.pins.filter((p) => p.island !== game.world.currentKey);
    draw();
  };
  container.querySelector('#map-close').onclick = onClose;

  container.querySelectorAll('[data-isle]').forEach((el) => {
    el.onclick = () => {
      const key = el.dataset.isle;
      const isl = ISLANDS.find((x) => x.key === key);
      if (!isl) return;
      if (game.player.state.realm < isl.req) {
        game.hud.toast(`Cần đạt cảnh giới ${REALMS[isl.req].name} để tới ${isl.name}!`);
        return;
      }
      onClose();
      game.teleportIsland(key);
    };
  });
}
