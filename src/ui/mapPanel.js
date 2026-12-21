import { ISLANDS } from '../world/world.js';
import { REALMS } from '../systems/cultivation.js';

// Bản đồ thế giới: 8 đảo đúng tỉ lệ trên vòng tròn, zoom/kéo, lọc NPC/quái,
// ghim vị trí, dịch chuyển nhanh giữa các đảo.
export function renderInteractiveMap(container, game, onClose) {
  let zoom = 2.2;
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
    <h3>BẢN ĐỒ THẾ GIỚI TU TIÊN · 8 ĐẢO</h3>
    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:10px;font-size:12px">
      <button class="btn small" id="mp-zin">🔍+</button>
      <button class="btn small" id="mp-zout">🔍-</button>
      <button class="btn small" id="mp-reset">Toàn cảnh</button>
      <button class="btn small" id="mp-here">Về người chơi</button>
      <label style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="mp-npc" checked> NPC</label>
      <label style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="mp-en" checked> Yêu thú/Boss</label>
      <label style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="mp-pin" checked> Ghim</label>
      <button class="btn small" id="mp-clear-pins">Xóa ghim</button>
    </div>
    <div style="display:flex;flex-direction:column;align-items:center;gap:8px">
      <canvas id="imap-canvas" width="560" height="360" style="border:1px solid #3a3122;border-radius:4px;background:#0a1017;cursor:grab;max-width:100%"></canvas>
      <div style="font-size:11px;color:#9b8d6f">🟡 NPC · 🔴 yêu thú/boss · 🌀 cổng · 📍 ghim — kéo để di chuyển · cuộn để thu phóng · nhấp đúp để ghim vị trí</div>
    </div>
    <div style="margin-top:12px;font-size:12px;color:var(--gold);letter-spacing:1px">DỊCH CHUYỂN NHANH GIỮA 8 ĐẢO (${islDef?.name || ''})</div>
    <div id="worldmap" style="margin-top:8px">
      ${ISLANDS.map((isl) => {
        const locked = !game.testUnlock && game.player.state.realm < isl.req;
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
  const W = cv.width, H = cv.height;

  // giới hạn thế giới từ vị trí 8 đảo trên vòng tròn
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const isl of ISLANDS) {
    if (!isl.center) continue;
    minX = Math.min(minX, isl.center.x - isl.radius); maxX = Math.max(maxX, isl.center.x + isl.radius);
    minZ = Math.min(minZ, isl.center.z - isl.radius); maxZ = Math.max(maxZ, isl.center.z + isl.radius);
  }
  const midX = (minX + maxX) / 2, midZ = (minZ + maxZ) / 2;
  const baseScale = Math.min((W - 46) / (maxX - minX), (H - 46) / (maxZ - minZ));

  const px = wx => (wx - midX) * baseScale * zoom + W / 2 + panX;
  const pz = wz => (wz - midZ) * baseScale * zoom + H / 2 + panY;

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = 'center';

    // đường cổng nối các đảo kề nhau
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = 'rgba(46,196,182,0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < ISLANDS.length; i++) {
      const a = ISLANDS[i], b = ISLANDS[(i + 1) % ISLANDS.length];
      if (!a.center || !b.center) continue;
      ctx.beginPath();
      ctx.moveTo(px(a.center.x), pz(a.center.z));
      ctx.lineTo(px(b.center.x), pz(b.center.z));
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // các đảo
    for (const isl of ISLANDS) {
      if (!isl.center) continue;
      const locked = !game.testUnlock && game.player.state.realm < isl.req;
      const here = isl.key === game.world.currentKey;
      const cx2 = px(isl.center.x), cz2 = pz(isl.center.z);
      const r2 = Math.max(11, isl.radius * baseScale * zoom * 0.92);

      ctx.beginPath();
      ctx.arc(cx2, cz2, r2, 0, Math.PI * 2);
      ctx.fillStyle = locked ? 'rgba(66,66,78,0.5)' : here ? 'rgba(74,138,88,0.55)' : 'rgba(52,96,66,0.5)';
      ctx.fill();
      ctx.strokeStyle = here ? '#ffd24a' : locked ? '#555' : '#8a7433';
      ctx.lineWidth = here ? 2.5 : 1.5;
      ctx.stroke();

      if (locked) {
        ctx.font = `${Math.max(12, r2 * 0.55)}px serif`;
        ctx.fillText('🔒', cx2, cz2 + r2 * 0.2);
      } else {
        // công trình trên đảo
        const s = baseScale * zoom;
        ctx.fillStyle = '#c9b490';
        for (const st of isl.structures || []) {
          ctx.fillRect(cx2 + st.x * s - 1.5, cz2 + st.z * s - 1.5, 3, 3);
        }
        // hồ nước
        if (isl.water) {
          ctx.fillStyle = 'rgba(63,127,191,0.4)';
          ctx.beginPath(); ctx.arc(cx2, cz2, r2 * 0.34, 0, Math.PI * 2); ctx.fill();
        }
      }

      // tên + range lv
      ctx.fillStyle = here ? '#ffd24a' : locked ? '#777' : '#c9bb9c';
      ctx.font = `${here ? 'bold ' : ''}11px serif`;
      ctx.fillText(`${isl.icon} ${isl.name}`, cx2, cz2 + r2 + 13);
      ctx.font = '9px serif';
      ctx.fillStyle = '#9b8d6f';
      ctx.fillText(`Lv ${isl.lvRange}${locked ? ' · 🔒' : ''}`, cx2, cz2 + r2 + 24);
    }

    // cổng của đảo hiện tại (vị trí thật)
    ctx.fillStyle = '#2ec4b6';
    for (const pt of game.world.portals || []) {
      if (pt.islandKey !== game.world.currentKey) continue;
      ctx.beginPath(); ctx.arc(px(pt.pos.x), pz(pt.pos.z), 4, 0, Math.PI * 2); ctx.fill();
      ctx.font = '9px serif';
      ctx.fillText('🌀', px(pt.pos.x), pz(pt.pos.z) - 6);
    }

    // NPC
    if (showNpcs) {
      for (const n of game.npcs) {
        ctx.fillStyle = '#ffd24a';
        ctx.beginPath(); ctx.arc(px(n.pos.x), pz(n.pos.z), 3, 0, Math.PI * 2); ctx.fill();
      }
    }

    // yêu thú / boss
    if (showEnemies) {
      for (const e of game.enemies) {
        if (e.dead) continue;
        ctx.fillStyle = e.boss ? '#ff3b30' : '#d96b5a';
        ctx.beginPath(); ctx.arc(px(e.pos.x), pz(e.pos.z), e.boss ? 4.5 : 2, 0, Math.PI * 2); ctx.fill();
      }
    }

    // ghim
    if (showPins) {
      ctx.font = '11px serif';
      for (const pin of game.pins) {
        const isl = ISLANDS.find(i => i.key === pin.island);
        if (!isl || !isl.center) continue;
        ctx.fillText('📍', px(isl.center.x + pin.x) - 5, pz(isl.center.z + pin.z) - 4);
      }
    }

    // người chơi — chấm trắng + vòng nhấp nháy
    const pcx = px(game.player.pos.x), pcz = pz(game.player.pos.z);
    ctx.strokeStyle = 'rgba(255,210,74,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(pcx, pcz, 9 + Math.sin(Date.now() / 280) * 2.2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(pcx, pcz, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d8b04a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = 'bold 10px serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('Bạn', pcx, pcz - 11);
  };

  // khởi tạo nhìn vào người chơi
  const centerOn = (wx, wz, z) => {
    zoom = z;
    panX = -(wx - midX) * baseScale * zoom;
    panY = -(wz - midZ) * baseScale * zoom;
  };
  if (game.player) centerOn(game.player.pos.x, game.player.pos.z, 2.2);
  draw();
  const raf = setInterval(draw, 500);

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
    zoom = Math.max(0.8, Math.min(8, zoom - Math.sign(e.deltaY) * zoom * 0.15));
    draw();
  });
  cv.addEventListener('dblclick', (e) => {
    const rect = cv.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (W / rect.width);
    const sy = (e.clientY - rect.top) * (H / rect.height);
    if (!islDef) return;
    const wx = (sx - W / 2 - panX) / (baseScale * zoom) + midX - islDef.center.x;
    const wz = (sy - H / 2 - panY) / (baseScale * zoom) + midZ - islDef.center.z;
    game.pins.push({ island: game.world.currentKey, x: wx, z: wz });
    game.hud?.toast('📍 Đã ghim vị trí trên bản đồ!');
    draw();
  });

  container.querySelector('#mp-zin').onclick = () => { zoom = Math.min(8, zoom * 1.3); draw(); };
  container.querySelector('#mp-zout').onclick = () => { zoom = Math.max(0.8, zoom / 1.3); draw(); };
  container.querySelector('#mp-reset').onclick = () => { zoom = 1; panX = 0; panY = 0; draw(); };
  container.querySelector('#mp-here').onclick = () => { centerOn(game.player.pos.x, game.player.pos.z, 2.6); draw(); };
  container.querySelector('#mp-npc').onchange = (e) => { showNpcs = e.target.checked; draw(); };
  container.querySelector('#mp-en').onchange = (e) => { showEnemies = e.target.checked; draw(); };
  container.querySelector('#mp-pin').onchange = (e) => { showPins = e.target.checked; draw(); };
  container.querySelector('#mp-clear-pins').onclick = () => {
    game.pins = game.pins.filter((p) => p.island !== game.world.currentKey);
    draw();
  };
  container.querySelector('#map-close').onclick = () => { clearInterval(raf); onClose(); };

  container.querySelectorAll('[data-isle]').forEach((el) => {
    el.onclick = () => {
      const key = el.dataset.isle;
      const isl = ISLANDS.find((x) => x.key === key);
      if (!isl) return;
      if (!game.testUnlock && game.player.state.realm < isl.req) {
        game.hud.toast(`Cần đạt cảnh giới ${REALMS[isl.req].name} để tới ${isl.name}!`);
        return;
      }
      clearInterval(raf);
      onClose();
      game.teleportIsland(key);
    };
  });
}
