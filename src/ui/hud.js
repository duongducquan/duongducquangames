import * as THREE from 'three';
import { SKILLS } from '../combat/skills.js';
import { ITEMS, itemIcon, itemName } from '../systems/items.js';
import { QUESTS, questProgress } from '../systems/quests.js';
import { REALMS, xpNeed, realmLabel, canBreakthrough, breakthroughPill } from '../systems/cultivation.js';
import { ISLANDS, ISLAND_INDEX } from '../world/world.js';
import { input } from '../core/input.js';
import { setVolume } from '../core/audio.js';

const $ = sel => document.querySelector(sel);
const isTouch = () => matchMedia('(pointer: coarse)').matches;

export class HUD {
  constructor() {
    this.root = null;
    this.openPanelName = null;
    this.shopNpc = null;
    this.selectedItem = null;
    this.mmTimer = 0;
  }

  build(game) {
    this.game = game;
    const root = document.createElement('div');
    root.id = 'hud';
    root.innerHTML = `
      <div id="status-frame">
        <div id="status-name"><span class="nm"></span><span class="realm"></span></div>
        <div class="bar hp"><div class="fill"></div><div class="txt"></div></div>
        <div class="bar mp"><div class="fill"></div><div class="txt"></div></div>
        <div class="bar xp"><div class="fill"></div></div>
      </div>
      <div id="minimap-wrap"><canvas id="minimap" width="180" height="180"></canvas><div id="minimap-island"></div></div>
      <div id="quest-tracker"><h4>NHIỆM VỤ</h4><div class="list"></div></div>
      <div id="hud-buttons">
        <button class="hbtn" data-panel="bag" title="Túi đồ (I)">🎒</button>
        <button class="hbtn" data-panel="char" title="Nhân vật (C)">🧘</button>
        <button class="hbtn" data-panel="cult" title="Tu luyện (T)">☯️</button>
        <button class="hbtn" data-panel="quest" title="Nhiệm vụ (J)">📜</button>
        <button class="hbtn" data-panel="map" title="Bản đồ (M)">🗺️</button>
      </div>
      <div id="skillbar"></div>
      <div id="xp-label"></div>
      <div id="boss-frame" class="hidden"><div id="boss-name"></div><div class="bar"><div class="fill"></div></div></div>
      <div id="interact-prompt" class="hidden"></div>
      <div id="center-hint" class="hidden"></div>
      <div id="toasts"></div>
      <div id="dialogue-box" class="hidden"></div>
      <div id="breakthrough-flash"></div>
      <div id="touch-ui">
        <div id="joy-zone"><div id="joy-base"><div id="joy-knob"></div></div></div>
        <div id="touch-btns">
          <button class="tbtn" data-t="skill3">4</button>
          <button class="tbtn" data-t="skill2">3</button>
          <button class="tbtn big" data-t="attack">Đánh</button>
          <button class="tbtn" data-t="skill1">2</button>
          <button class="tbtn" data-t="skill0">1</button>
          <button class="tbtn" data-t="interact">E</button>
          <button class="tbtn" data-t="dodge">Né</button>
          <button class="tbtn" data-t="jump">Nhảy</button>
          <button class="tbtn" data-t="fly">Bay</button>
        </div>
      </div>
    `;
    document.body.appendChild(root);
    this.root = root;

    // skillbar
    const sb = $('#skillbar');
    sb.innerHTML = SKILLS.map((s, i) => `
      <div class="skill-slot" data-i="${i}">
        <span class="key">${i + 1}</span>
        <span class="icon">${s.icon}</span>
        <span class="mp">${s.mp}</span>
        <div class="cd"></div><div class="glow"></div>
      </div>`).join('');
    sb.querySelectorAll('.skill-slot').forEach(el => {
      el.addEventListener('click', () => {
        const i = +el.dataset.i;
        input.touchPress('skill' + i);
      });
      el.title = SKILLS[+el.dataset.i].name + ' — ' + SKILLS[+el.dataset.i].desc;
    });

    // panel container
    this.panel = document.createElement('div');
    this.panel.className = 'panel hidden';
    document.body.appendChild(this.panel);

    // screens
    this.fade = document.createElement('div');
    this.fade.id = 'loading-fade';
    document.body.appendChild(this.fade);

    this.hintTimer = 0;
    this._bindButtons(game);
    this._bindTouch(game);
    if (isTouch()) document.body.classList.add('touch');
  }

  _bindButtons(game) {
    this.root.querySelectorAll('.hbtn').forEach(b => {
      b.addEventListener('click', () => this.togglePanel(b.dataset.panel));
    });
  }

  _bindTouch(game) {
    const zone = $('#joy-zone'), base = $('#joy-base'), knob = $('#joy-knob');
    let joyId = null, cx = 0, cy = 0;
    zone.addEventListener('pointerdown', e => {
      joyId = e.pointerId;
      cx = e.clientX; cy = e.clientY;
      base.style.display = 'block';
      base.style.left = (cx - 55) + 'px';
      base.style.top = (cy - 55) + 'px';
      knob.style.left = '31px'; knob.style.top = '31px';
      zone.setPointerCapture(e.pointerId);
    });
    zone.addEventListener('pointermove', e => {
      if (e.pointerId !== joyId) return;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const len = Math.hypot(dx, dy) || 1;
      const cl = Math.min(len, 50);
      knob.style.left = (31 + dx / len * cl) + 'px';
      knob.style.top = (31 + dy / len * cl) + 'px';
      input.touchMoveX = dx / len * (cl / 50);
      input.touchMoveY = -dy / len * (cl / 50);
      input.touchRun = cl / 50 > 0.85;
    });
    const end = e => {
      if (e.pointerId !== joyId) return;
      joyId = null;
      base.style.display = 'none';
      input.touchMoveX = 0; input.touchMoveY = 0; input.touchRun = false;
    };
    zone.addEventListener('pointerup', end);
    zone.addEventListener('pointercancel', end);

    document.querySelectorAll('.tbtn').forEach(b => {
      const name = b.dataset.t;
      const press = e => {
        e.preventDefault();
        if (name === 'fly') input.touchPress('fly');
        else if (name === 'interact') input.touchPress('interact');
        else if (name === 'jump') input.touchPress('jump');
        else if (name === 'dodge') input.touchPress('dodge');
        else if (name.startsWith('skill')) input.touchPress(name);
        else if (name === 'attack') input.touchHold('attack', true);
      };
      const release = e => { e.preventDefault(); if (name === 'attack') input.touchHold('attack', false); };
      b.addEventListener('pointerdown', press);
      b.addEventListener('pointerup', release);
      b.addEventListener('pointercancel', release);
    });
  }

  destroy() {
    this.root?.remove();
    this.panel?.remove();
    this.fade?.remove();
    document.querySelectorAll('.dmg-num').forEach(e => e.remove());
  }

  // ---------- toast & float ----------
  toast(msg, cls = '') {
    const t = document.createElement('div');
    t.className = 'toast ' + cls;
    t.textContent = msg;
    $('#toasts').appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  float(pos, text, cls = '') {
    const cam = this.game.engine.camera;
    const v = pos.clone(); v.y += 2.2;
    v.project(cam);
    if (v.z > 1) return;
    const x = (v.x * 0.5 + 0.5) * innerWidth;
    const y = (-v.y * 0.5 + 0.5) * innerHeight;
    const el = document.createElement('div');
    el.className = 'dmg-num ' + cls;
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.transition = 'all 1s ease-out';
    document.body.appendChild(el);
    requestAnimationFrame(() => {
      el.style.transform = 'translateY(-60px)';
      el.style.opacity = '0';
    });
    setTimeout(() => el.remove(), 1000);
  }

  breakthroughFlash() {
    const f = $('#breakthrough-flash');
    f.classList.remove('go');
    void f.offsetWidth;
    f.classList.add('go');
  }

  // ---------- bars / skillbar ----------
  updateBars(p) {
    const st = this.root.querySelector('#status-name .nm');
    if (st) {
      st.textContent = p.name + ' · Lv' + (p.state.realm + 1) + '-' + (p.state.lv + 1);
      this.root.querySelector('#status-name .realm').textContent = realmLabel(p.state);
    }
    this._bar('.bar.hp', p.hp, p.maxHp, 'Khí huyết');
    this._bar('.bar.mp', p.mp, p.maxMp, 'Linh lực');
    const xpF = '.bar.xp .fill';
    const need = xpNeed(p.state);
    const f = this.root.querySelector(xpF);
    if (f) f.style.transform = `scaleX(${Math.min(1, p.state.xp / need)})`;
    const xl = $('#xp-label');
    if (xl) xl.textContent = `Linh nghiệm ${Math.floor(p.state.xp)} / ${need} — Linh thạch: ${p.gold}`;
    // skillbar
    const t = performance.now() / 1000;
    this.root.querySelectorAll('.skill-slot').forEach(el => {
      const i = +el.dataset.i;
      const sk = SKILLS[i];
      const locked = p.state.realm < sk.realmReq;
      const cd = Math.max(0, p.cds[i]);
      el.querySelector('.cd').style.transform = `scaleY(${cd / sk.cd})`;
      el.classList.toggle('nomana', p.mp < sk.mp || locked);
      el.classList.toggle('ready', cd <= 0 && p.mp >= sk.mp && !locked);
      el.style.opacity = locked ? 0.35 : 1;
      el.title = locked ? `${sk.name} — mở ở ${REALMS[sk.realmReq].name}` : `${sk.name} — ${sk.desc}`;
    });
  }

  _bar(sel, val, max, label) {
    const bar = this.root.querySelector(sel);
    if (!bar) return;
    bar.querySelector('.fill').style.transform = `scaleX(${Math.max(0, val / max)})`;
    bar.querySelector('.txt').textContent = `${label} ${Math.ceil(val)}/${Math.ceil(max)}`;
  }

  bossBar(name, frac = 1) {
    const f = $('#boss-frame');
    if (!name) { f.classList.add('hidden'); return; }
    f.classList.remove('hidden');
    $('#boss-name').textContent = name;
    f.querySelector('.fill').style.transform = `scaleX(${frac})`;
  }

  prompt(text) {
    const el = $('#interact-prompt');
    if (!text) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    el.innerHTML = text;
  }

  centerHint(text) {
    const el = $('#center-hint');
    if (!text) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    el.textContent = text;
  }

  // ---------- minimap ----------
  updateMinimap(game, dt) {
    this.mmTimer -= dt;
    if (this.mmTimer > 0) return;
    this.mmTimer = 0.25;
    const cv = $('#minimap');
    const ctx = cv.getContext('2d');
    const W = 180, cx = 90, cy = 90;
    const island = game.world.currentIsland();
    ctx.clearRect(0, 0, W, W);
    if (!island) return;
    const def = island.def;
    $('#minimap-island').textContent = def.icon + ' ' + def.name;
    const scale = 84 / def.radius;
    // nền đảo
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 88, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(60,80,50,0.55)';
    ctx.beginPath(); ctx.arc(cx, cy, def.radius * scale, 0, Math.PI * 2); ctx.fill();
    // công trình
    ctx.fillStyle = 'rgba(216,176,74,0.8)';
    for (const s of def.structures) {
      ctx.fillRect(cx + s.x * scale - 2, cy + s.z * scale - 2, 4, 4);
    }
    // cổng
    for (const p of game.world.portals) {
      if (p.islandKey !== game.world.currentKey) continue;
      ctx.fillStyle = '#' + new THREE.Color(p.color).getHexString();
      const x = cx + (p.pos.x - def.center.x) * scale, y = cy + (p.pos.z - def.center.z) * scale;
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    }
    // npc
    ctx.fillStyle = '#ffe9a0';
    for (const n of game.npcs) {
      const x = cx + (n.pos.x - def.center.x) * scale, y = cy + (n.pos.z - def.center.z) * scale;
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    }
    // quái
    ctx.fillStyle = '#e05a4a';
    for (const e of game.enemies) {
      if (e.dead || e.respawn > 0) continue;
      const x = cx + (e.pos.x - def.center.x) * scale, y = cy + (e.pos.z - def.center.z) * scale;
      ctx.beginPath(); ctx.arc(x, y, e.boss ? 4 : 2.4, 0, Math.PI * 2); ctx.fill();
    }
    // người chơi (tam giác hướng nhìn)
    const p = game.player;
    const px = cx + (p.pos.x - def.center.x) * scale, py = cy + (p.pos.z - def.center.z) * scale;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-p.yaw);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -6); ctx.lineTo(4.5, 5); ctx.lineTo(-4.5, 5);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  // ---------- quest tracker ----------
  refreshTracker() {
    const list = $('#quest-tracker .list');
    if (!list) return;
    const g = this.game;
    const active = g.quests.active.map(id => QUESTS[id]).filter(Boolean).slice(0, 3);
    list.innerHTML = active.map(q => {
      const prog = questProgress(g.quests, q.id);
      const objs = q.objectives.map((o, i) =>
        `<div class="qo ${prog[i] >= o.count ? 'done' : ''}">• ${o.text} (${Math.min(prog[i], o.count)}/${o.count})</div>`).join('');
      return `<div class="q"><div class="qn">${q.type === 'main' ? '【Chính】' : '【Phụ】'}${q.name}</div>${objs}</div>`;
    }).join('') || '<div class="q"><div class="qo">Chưa có nhiệm vụ — hãy nói chuyện với NPC (E).</div></div>';
  }

  // ---------- dialogue ----------
  openDialogue(npc, data) {
    const box = $('#dialogue-box');
    box.classList.remove('hidden');
    box.innerHTML = `
      <div id="dialogue-name">${npc.name} <span style="color:#9b8d6f;font-size:12px">(${npc.role === 'quest' ? 'Nhiệm vụ' : 'Giao dịch'})</span></div>
      <div id="dialogue-text">${data.text}</div>
      <div id="dialogue-opts"></div>`;
    const opts = box.querySelector('#dialogue-opts');
    for (const o of data.options) {
      const el = document.createElement('div');
      el.className = 'dlg-opt';
      el.textContent = o.label;
      el.addEventListener('click', () => this.game.dialogueAction(npc, o));
      opts.appendChild(el);
    }
    document.exitPointerLock?.();
  }

  closeDialogue() {
    $('#dialogue-box').classList.add('hidden');
  }

  // ---------- panels ----------
  togglePanel(name) {
    if (this.openPanelName === name) return this.closePanel();
    this.openPanelName = name;
    this.panel.classList.remove('hidden');
    document.exitPointerLock?.();
    this.refreshPanels();
  }

  closePanel() {
    this.openPanelName = null;
    this.panel.classList.add('hidden');
    this.shopNpc = null;
    this.selectedItem = null;
    input.requestLock();
  }

  refreshPanels() {
    const name = this.openPanelName;
    if (!name) return;
    const g = this.game, p = g.player;
    const P = this.panel;
    P.id = name === 'settings' ? 'settings-panel' : '';
    const closeBtn = '<span class="close-x" data-close>✕</span>';
    if (name === 'bag') {
      const items = Object.entries(p.inventory).filter(([, c]) => c > 0);
      P.innerHTML = `<h3>TÚI ĐỒ</h3>${closeBtn}
        <div style="text-align:center;color:var(--gold);margin-bottom:10px">Linh thạch: ${p.gold}</div>
        <div class="grid-items">
          ${items.map(([id, c]) => `<div class="item-cell ${this.selectedItem === id ? 'selected' : ''}" data-item="${id}" title="${itemName(id)}">${itemIcon(id)}<span class="cnt">${c}</span></div>`).join('') || '<div style="color:#9b8d6f">Túi trống</div>'}
        </div>
        <div id="item-detail">${this._itemDetailHtml(p)}</div>`;
    } else if (name === 'char') {
      const w = ITEMS[p.equipment.weapon], a = ITEMS[p.equipment.armor];
      P.innerHTML = `<h3>NHÂN VẬT</h3>${closeBtn}
        <div class="two-col">
          <div>
            <div class="stat-line"><span>Tên</span><span>${p.name}</span></div>
            <div class="stat-line"><span>Cảnh giới</span><span>${realmLabel(p.state)}</span></div>
            <div class="stat-line"><span>Kinh nghiệm</span><span>${Math.floor(p.state.xp)}/${xpNeed(p.state)}</span></div>
            <div class="stat-line"><span>Khi huyết</span><span>${Math.ceil(p.hp)}/${p.maxHp}</span></div>
            <div class="stat-line"><span>Linh lực</span><span>${Math.ceil(p.mp)}/${p.maxMp}</span></div>
          </div>
          <div>
            <div class="stat-line"><span>Công kích</span><span>${p.atk}</span></div>
            <div class="stat-line"><span>Phòng thủ</span><span>${p.def}</span></div>
            <div class="stat-line"><span>Tốc độ</span><span>${p.speed.toFixed(1)}</span></div>
            <div class="stat-line"><span>Vũ khí</span><span>${w ? w.name + ' +' + w.atk : 'Không'}</span></div>
            <div class="stat-line"><span>Trang bị</span><span>${a ? a.name + ' +' + a.def : 'Không'}</span></div>
          </div>
        </div>`;
    } else if (name === 'cult') {
      const has = id => (p.inventory[id] || 0) > 0;
      const st = canBreakthrough(p.state, has);
      const pill = breakthroughPill(p.state);
      P.innerHTML = `<h3>TU LUYỆN</h3>${closeBtn}
        <div style="text-align:center;margin-bottom:12px;color:#c9bb9c">
          ${realmLabel(p.state)} · Tầng ${p.state.lv + 1}/${REALMS[p.state.realm].levels} · Linh nghiệm ${Math.floor(p.state.xp)}/${xpNeed(p.state)}
        </div>
        <div style="text-align:center;margin-bottom:14px">
          <button class="btn primary" id="bt-btn" ${st === 'ok' ? '' : 'disabled style="opacity:.45"'}>ĐỘT PHÁ CẢNH GIỚI</button>
          <div style="font-size:12px;color:#9b8d6f;margin-top:6px">
            ${st === 'ok' ? 'Đủ điều kiện! Bấm đột phá ngay.' :
        st === 'level' ? 'Cần đầy tầng hiện tại.' :
          st === 'xp' ? 'Cần thêm linh nghiệm (giết quái, nhiệm vụ).' :
            st === 'pill' ? `Cần ${pill ? ITEMS[pill].name : '—'} (tìm trong rương, quái boss, cửa hàng).` : 'Đã đạt cảnh giới cao nhất!'}
          </div>
          <div style="font-size:12px;color:#6b5f47;margin-top:4px">Phím T: tọa thiền hồi khí huyết/linh lực.</div>
        </div>
        ${REALMS.map((r, i) => `
          <div class="realm-step ${i === p.state.realm ? 'cur' : i < p.state.realm ? '' : 'locked'}">
            <span>${r.name}</span><span class="lv">${i < p.state.realm ? 'Đã đạt' : i === p.state.realm ? 'Tầng ' + (p.state.lv + 1) : 'Chưa mở'}</span>
          </div>`).join('')}`;
      P.querySelector('#bt-btn')?.addEventListener('click', () => { p.breakthrough(); this.refreshPanels(); });
    } else if (name === 'quest') {
      const qs = g.quests;
      const active = qs.active.map(id => QUESTS[id]).filter(Boolean);
      const done = qs.done.map(id => QUESTS[id]).filter(Boolean);
      P.innerHTML = `<h3>NHIỆM VỤ</h3>${closeBtn}
        <div style="text-align:center;margin-bottom:10px">
          <span class="qtab sel">Đang làm (${active.length})</span>
        </div>
        ${active.map(q => {
        const prog = questProgress(qs, q.id);
        return `<div class="quest-item">
            <div class="qn">${q.type === 'main' ? '【Chính tuyến】' : '【Phụ tuyến】'}${q.name}</div>
            <div class="qd">${q.desc}</div>
            ${q.objectives.map((o, i) => `<div class="qo" style="color:${prog[i] >= o.count ? '#4a9e4a' : '#c9bb9c'}">• ${o.text} (${Math.min(prog[i], o.count)}/${o.count})</div>`).join('')}
            <div class="qr">Thưởng: ${q.rewardXp} linh nghiệm, ${q.rewardGold} linh thạch, ${Object.keys(q.rewardItems || {}).map(id => ITEMS[id]?.name).join(', ')}</div>
            <div class="qr">Trả: ${g.npcName(q.giver)} (${ISLANDS[ISLAND_INDEX[q.island]].name})</div>
          </div>`;
      }).join('') || '<div style="text-align:center;color:#9b8d6f">Chưa nhận nhiệm vụ nào.</div>'}
        ${done.length ? `<h3 style="margin-top:14px">HOÀN THÀNH (${done.length})</h3>` + done.map(q => `<div class="quest-item" style="opacity:.55"><div class="qn">✓ ${q.name}</div></div>`).join('') : ''}`;
    } else if (name === 'map') {
      const p2 = g.player;
      P.innerHTML = `<h3>BẢN ĐỒ THẾ GIỚI</h3>${closeBtn}
        <div style="text-align:center;color:#9b8d6f;font-size:13px;margin-bottom:12px">Di chuyển giữa các đảo qua Cổng Dịch Chuyển (vòng tròn sáng). Cổng khóa theo cảnh giới.</div>
        <div id="worldmap">
          ${ISLANDS.map(d => {
        const locked = p2.state.realm < d.req;
        const here = g.world.currentKey === d.key;
        return `<div class="isle-card ${here ? 'here' : ''} ${locked ? 'locked' : ''}">
              <div class="ic">${d.icon}</div>
              <div class="nm">${d.name}</div>
              <div class="lv">Lv ${d.lvRange} ${d.req > 0 ? '· cần ' + REALMS[d.req].name : ''}${here ? ' · ◆ đang ở đây' : ''}</div>
            </div>`;
      }).join('')}
        </div>`;
    } else if (name === 'settings') {
      P.innerHTML = `<h3>CÀI ĐẶT</h3>${closeBtn}
        <div class="set-row"><span>Âm lượng</span><input type="range" id="set-vol" min="0" max="100" value="${g.volume * 100}"></div>
        <div class="set-row"><span>Chất lượng đồ họa</span>
          <button class="btn small" id="set-q">${g.engine.quality === 'high' ? 'Cao' : 'Thấp'}</button></div>
        <div class="set-row"><span>Lưu game</span><button class="btn small" id="set-save">Lưu ngay</button></div>
        <div class="set-row"><span>Về màn hình chính</span><button class="btn small" id="set-menu">Thoát</button></div>
        <div style="margin-top:14px;font-size:13px;line-height:2;color:#c9bb9c">
          <b style="color:var(--gold)">Điều khiển:</b><br>
          WASD di chuyển · Chuột xoay camera · Space nhảy · Shift chạy<br>
          Chuột trái tấn công · 1-8 kỹ năng · Q né / xuống khi bay · E tương tác<br>
          F ngự kiếm bay (Trúc Cơ+) · T tọa thiền · I túi · C nhân vật · J nhiệm vụ · M bản đồ · ESC cài đặt
        </div>`;
      P.querySelector('#set-vol').addEventListener('input', e => {
        g.volume = e.target.value / 100;
        setVolume(g.volume);
      });
      P.querySelector('#set-q').addEventListener('click', e => {
        const q = g.engine.quality === 'high' ? 'low' : 'high';
        g.engine.setQuality(q);
        e.target.textContent = q === 'high' ? 'Cao' : 'Thấp';
      });
      P.querySelector('#set-save').addEventListener('click', () => { g.saveNow(); this.toast('Đã lưu game', 'gold'); });
      P.querySelector('#set-menu').addEventListener('click', () => g.backToMenu());
    }
    // gắn sự kiện chung
    P.querySelector('[data-close]')?.addEventListener('click', () => this.closePanel());
    P.querySelectorAll('.item-cell').forEach(el => {
      el.addEventListener('click', () => {
        this.selectedItem = el.dataset.item;
        this._itemAction(el.dataset.item);
        if (this.openPanelName) this.refreshPanels();
      });
    });
  }

  _itemDetailHtml(p) {
    const id = this.selectedItem;
    if (!id || !ITEMS[id] || !(p.inventory[id] > 0)) return '<span style="color:#9b8d6f">Chọn một vật phẩm để xem chi tiết.</span>';
    const it = ITEMS[id];
    return `<b>${itemIcon(id)} ${it.name}</b> ×${p.inventory[id]}<br>${it.desc || ''}
      <div class="acts">
        ${it.use ? '<button class="btn small" data-act="use">Dùng</button>' : ''}
        ${it.type === 'weapon' || it.type === 'armor' ? '<button class="btn small" data-act="equip">Trang bị</button>' : ''}
        ${this.shopNpc ? `<button class="btn small" data-act="sell">Bán ${Math.floor((it.price || 0) * 0.4)} linh thạch</button>` : ''}
      </div>`;
  }

  _itemAction(id) {
    const g = this.game, p = g.player;
    const it = ITEMS[id];
    if (!it) return;
    // hành động mặc định khi click: dùng/trang bị; bán nếu đang mở shop
    const detail = this.panel.querySelector('#item-detail');
    const actBtn = detail?.querySelector('[data-act]');
    const act = actBtn?.dataset.act;
    if (!act) return;
    g.itemAction(act, id);
  }

  openShop(npc) {
    this.shopNpc = npc;
    this.openPanelName = 'shop';
    this.panel.classList.remove('hidden');
    const g = this.game;
    const stock = g.shopStock(npc.def.id);
    this.panel.innerHTML = `<h3>TIỆM CỦA ${npc.name}</h3><span class="close-x" data-close>✕</span>
      <div style="text-align:center;color:var(--gold);margin-bottom:10px">Linh thạch của bạn: ${g.player.gold}</div>
      ${stock.map(id => {
      const it = ITEMS[id];
      return `<div class="shop-row">
          <span class="ic">${itemIcon(id)}</span>
          <span class="info"><b>${it.name}</b><div class="d">${it.desc || ''}${it.atk ? ' · ATK +' + it.atk : ''}${it.def ? ' · DEF +' + it.def : ''}</div></span>
          <span class="price">${it.price}</span>
          <button class="btn small" data-buy="${id}">Mua</button>
        </div>`;
    }).join('')}
      <div style="margin-top:12px;color:#9b8d6f;font-size:13px;text-align:center">Muốn bán đồ? Mở túi đồ (I) rồi chọn vật phẩm — nút Bán sẽ hiện khi tiệm mở.</div>`;
    this.panel.querySelector('[data-close]').addEventListener('click', () => { this.closePanel(); });
    this.panel.querySelectorAll('[data-buy]').forEach(b => {
      b.addEventListener('click', () => {
        g.buyItem(b.dataset.buy);
        this.openShop(npc); // refresh
      });
    });
    document.exitPointerLock?.();
  }

  // ---------- death / victory ----------
  deathScreen(show, onRespawn, onMenu) {
    let el = $('#death-screen');
    if (!show) { el?.remove(); return; }
    if (el) return;
    el = document.createElement('div');
    el.id = 'death-screen';
    el.className = 'screen';
    el.innerHTML = `<h1>DAO TIÊU HỒN PHỦ</h1>
      <div style="margin-bottom:24px;color:#c9bb9c">Nguyên thần trọng thương... may còn một hơi thở.</div>
      <div style="display:flex;gap:14px">
        <button class="btn primary" id="ds-respawn">Hồi sinh tại đàn tế</button>
        <button class="btn" id="ds-menu">Về màn hình chính</button>
      </div>`;
    document.body.appendChild(el);
    el.querySelector('#ds-respawn').addEventListener('click', onRespawn);
    el.querySelector('#ds-menu').addEventListener('click', onMenu);
  }

  victoryScreen(onMenu) {
    let el = $('#victory-screen');
    if (el) return;
    el = document.createElement('div');
    el.id = 'victory-screen';
    el.className = 'screen';
    el.innerHTML = `<h1>VƯỢT KIẾP PHI THĂNG</h1>
      <p>Bạn đã hạ Thiên Tướng, chứng đạo Độ Kiếp — bước qua thiên môn,<br>
      tiền đồ phía trước là biển sao vô tận. Hành trình tu tiên của bạn mới chỉ bắt đầu.</p>
      <button class="btn primary" id="vs-menu">Tiếp tục du lịch thế giới</button>`;
    document.body.appendChild(el);
    el.querySelector('#vs-menu').addEventListener('click', onMenu);
  }
}
