import * as THREE from 'three';
import { SKILLS } from '../combat/skills.js';
import { ITEMS, itemIcon, itemName } from '../systems/items.js';
import { QUESTS, questProgress } from '../systems/quests.js';
import { REALMS, xpNeed, realmLabel, canBreakthrough, breakthroughPill } from '../systems/cultivation.js';
import { ISLANDS, ISLAND_INDEX } from '../world/world.js';
import { input } from '../core/input.js';
import { isTouchDevice } from '../core/device.js';
import { setVolume, sfx } from '../core/audio.js';
import { DAILY_TASKS, CHECKIN_REWARDS, ACHIEVEMENTS, libraryRows, checkinInfo, claimDaily, claimCheckin } from '../systems/progress.js';
import { RECIPES, canCraft, craft } from '../systems/crafting.js';
import { accountInfo, changePassword } from '../systems/account.js';
import { renderInteractiveMap } from './mapPanel.js';
import { PET_SPECIES } from '../entities/pet.js';
import { getTimePhase, weatherIcon, weather } from '../world/weather.js';

const $ = sel => document.querySelector(sel);
const isTouch = isTouchDevice;

export class HUD {
  constructor() {
    this.root = null;
    this.openPanelName = null;
    this.shopNpc = null;
    this.selectedItem = null;
    this.centerTab = 'daily';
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
        <button class="hbtn" data-panel="center" title="Trung tâm tu sĩ">🏯</button>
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
          <button class="tbtn" data-t="map">Bản đồ</button>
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
        else if (name === 'map') this.togglePanel('map');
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
    const tp = getTimePhase(game.engine.dayTime);
    const wName = weather.currentWeather || 'Nắng';
    // đồng hồ trong game: dayTime 0 = 6:00 (bình minh), 0.25 = 12:00, 0.5 = 18:00
    const dayClock = (game.engine.dayTime * 24 + 6) % 24;
    const hh = String(Math.floor(dayClock)).padStart(2, '0');
    const mm = String(Math.floor((dayClock % 1) * 60)).padStart(2, '0');
    $('#minimap-island').textContent = `${def.icon} ${def.name} · ${tp.icon}${tp.name} · 🕐 ${hh}:${mm} · ${weatherIcon(wName)}${wName}`;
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
    if (!active.length) {
      const realm = g.player ? g.player.state.realm : 0;
      const locked = ISLANDS.filter(i => i.req > realm).slice(0, 3);
      const unlock = locked.map(i =>
        `<div class="qo">🔒 ${i.icon} ${i.name} (Lv ${i.lvRange}) — cần cảnh giới <b style="color:#ffd24a">${REALMS[i.req].name}</b></div>`).join('');
      return `<div class="q"><div class="qn">MỞ KHÓA ĐẢO MỚI</div>
        ${unlock || '<div class="qo">Đã mở hết 8 đảo — thong thả ngao du!</div>'}
        <div class="qo">→ Tu luyện: hạ yêu thú lấy linh nghiệm · tọa thiền (X) · dùng đan đột phá cảnh giới</div>
        <div class="qo">→ Nói chuyện với NPC (E) để nhận nhiệm vụ thưởng thêm</div></div>`;
    }
    return active.map(q => {
      const prog = questProgress(g.quests, q.id);
      const objs = q.objectives.map((o, i) =>
        `<div class="qo ${prog[i] >= o.count ? 'done' : ''}">• ${o.text} (${Math.min(prog[i], o.count)}/${o.count})</div>`).join('');
      return `<div class="q"><div class="qn">${q.type === 'main' ? '【Chính】' : '【Phụ】'}${q.name}</div>${objs}</div>`;
    }).join('');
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
      const w = ITEMS[p.equipment.weapon], a = ITEMS[p.equipment.armor], tr = ITEMS[p.equipment.treasure];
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
            <div class="stat-line"><span>Pháp bảo [R]</span><span>${tr ? tr.icon + ' ' + tr.name : 'Chưa có'}</span></div>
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
      renderInteractiveMap(P, g, () => this.closePanel());
      return;
    } else if (name === 'center') {
      P.innerHTML = `<h3>TRUNG TÂM TU SĨ</h3>${closeBtn}
        <div class="ctabs">
          ${['daily', 'checkin', 'achv', 'lib', 'journal', 'craft', 'pet'].map(t =>
      `<span class="ctab ${this.centerTab === t ? 'sel' : ''}" data-tab="${t}">${{ daily: 'Hằng ngày', checkin: 'Điểm danh', achv: 'Thành tựu', lib: 'Thư viện', journal: 'Nhật ký', craft: 'Chế tạo', pet: 'Linh thú' }[t]}</span>`).join('')}
        </div>
        <div id="center-body"></div>`;
      P.querySelectorAll('.ctab').forEach(el => el.addEventListener('click', () => {
        this.centerTab = el.dataset.tab;
        this.refreshPanels();
      }));
      this._centerBody(g, p, P.querySelector('#center-body'));
    } else if (name === 'settings') {
      const acc = accountInfo();
      P.innerHTML = `<h3>CÀI ĐẶT</h3>${closeBtn}
        ${acc ? `<div style="text-align:center;color:#9b8d6f;font-size:13px;margin-bottom:10px">Tài khoản: <b style="color:#c9bb9c">${acc.user}</b> · tạo ngày ${new Date(acc.created).toLocaleDateString('vi-VN')} · bản chơi đơn offline</div>` : ''}
        <div class="set-row"><span>Âm lượng</span><input type="range" id="set-vol" min="0" max="100" value="${g.volume * 100}"></div>
        <div class="set-row"><span>Chất lượng đồ họa</span>
          <button class="btn small" id="set-q">${g.engine.quality === 'high' ? 'Cao' : 'Thấp'}</button></div>
        <div class="set-row"><span>Quang hiệu (bloom)</span>
          <button class="btn small" id="set-bloom">${g.engine.bloomPref ? 'Bật' : 'Tắt'}</button></div>
        <div class="set-row"><span>Hướng dẫn Tân Thủ</span><button class="btn small" id="set-tut">Xem lại [H]</button></div>
        <div class="set-row"><span>Lưu game</span><button class="btn small" id="set-save">Lưu ngay</button></div>
        <div class="set-row"><span>Về màn hình chính</span><button class="btn small" id="set-menu">Thoát</button></div>
        ${acc ? `<div class="set-row" style="gap:6px;flex-wrap:wrap">
          <span>Đổi mật khẩu</span>
          <input id="pw-old" type="password" placeholder="Mật khẩu cũ" style="background:#0d0f13;border:1px solid #3a3428;color:#e8dcc0;padding:4px 8px;width:110px">
          <input id="pw-new" type="password" placeholder="Mật khẩu mới" style="background:#0d0f13;border:1px solid #3a3428;color:#e8dcc0;padding:4px 8px;width:110px">
          <button class="btn small" id="pw-ok">Đổi</button>
        </div>` : ''}
        <div style="margin-top:14px;font-size:13px;line-height:2;color:#c9bb9c">
          <b style="color:var(--gold)">Điều khiển:</b><br>
          WASD di chuyển · Chuột xoay camera · Space nhảy · Shift chạy<br>
          Chuột trái tấn công · 1-8 kỹ năng · R dùng Pháp Bảo · Q né / xuống khi bay · E tương tác<br>
          F ngự kiếm bay (Trúc Cơ+) · T tọa thiền · I túi · C nhân vật · J nhiệm vụ · M bản đồ · H hướng dẫn · ESC cài đặt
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
      P.querySelector('#set-bloom').addEventListener('click', e => {
        g.engine.setBloom(!g.engine.bloomPref);
        e.target.textContent = g.engine.bloomPref ? 'Bật' : 'Tắt';
      });
      P.querySelector('#set-tut')?.addEventListener('click', () => { this.closePanel(); g.tutorial?.show(true); });
      P.querySelector('#pw-ok')?.addEventListener('click', () => {
        const r = changePassword(P.querySelector('#pw-old').value, P.querySelector('#pw-new').value);
        this.toast(r.ok ? 'Đã đổi mật khẩu thành công' : r.err, r.ok ? 'gold' : '');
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

  _centerBody(g, p, body) {
    const acc = accountInfo();
    const head = `<div style="text-align:center;color:#9b8d6f;font-size:12px;margin-bottom:10px">Bản offline · giờ thiết bị · ${acc ? 'Tài khoản: ' + acc.user : 'Khách (không đăng nhập)'}</div>`;
    const t = this.centerTab;
    if (t === 'daily') {
      const d = g.daily;
      body.innerHTML = head + DAILY_TASKS.map(task => {
        const c = Math.min(d.counts[task.id] || 0, task.goal);
        const done = c >= task.goal;
        const claimed = d.claimed[task.id];
        return `<div class="shop-row">
          <span class="info"><b>${task.text}</b><div class="d">Thưởng ${task.gold} linh thạch, ${task.xp} linh nghiệm</div></span>
          <span style="color:${done ? '#5ad06a' : '#c9bb9c'};white-space:nowrap">${c}/${task.goal}</span>
          ${claimed ? '<span style="color:#9b8d6f">Đã nhận</span>' :
          done ? `<button class="btn small primary" data-claim-daily="${task.id}">Nhận</button>` : '<span style="color:#6b5f47">…</span>'}
        </div>`;
      }).join('');
      body.querySelectorAll('[data-claim-daily]').forEach(b => b.addEventListener('click', () => {
        if (claimDaily(g, b.dataset.claimDaily)) { sfx('coin'); this.toast('Đã nhận thưởng hằng ngày', 'gold'); this.refreshPanels(); }
      }));
    } else if (t === 'checkin') {
      const info = checkinInfo(g);
      body.innerHTML = head + `<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-bottom:12px">
        ${CHECKIN_REWARDS.map((r, i) => {
        const got = g.checkin.streak > i || (info.claimedToday && g.checkin.streak === i + 1);
        return `<div style="border:1px solid ${g.checkin.streak === i + 1 && info.claimedToday ? 'var(--gold)' : '#3a3428'};border-radius:8px;padding:8px 4px;text-align:center;font-size:12px;opacity:${got ? 1 : g.checkin.streak === i ? 1 : 0.55}">
            <div style="color:#9b8d6f">Ngày ${i + 1}</div>
            <div>${got ? '✓' : r.gold + '💰'}</div>
            <div style="font-size:11px">${r.item ? itemIcon(r.item) : ''}</div>
          </div>`;
      }).join('')}
      </div>
      <div style="text-align:center">
        ${info.claimedToday ? '<span style="color:#9b8d6f">Hôm nay đã điểm danh — quay lại ngày mai.</span>' :
        `<button class="btn primary" id="ci-btn">ĐIỂM DANH NGÀY ${g.checkin.streak % 7 + 1}</button>`}
        <div style="font-size:12px;color:#6b5f47;margin-top:8px">Chuỗi hiện tại: ${g.checkin.streak} ngày. Đứt ngày thì về ngày 1. Nhận lại sau khi tải trang bị chặn (theo ngày thiết bị).</div>
      </div>`;
      body.querySelector('#ci-btn')?.addEventListener('click', () => {
        const r = claimCheckin(g);
        if (r) { sfx('coin'); this.toast(`Điểm danh ngày ${r.day}: +${r.gold} linh thạch`, 'gold'); this.refreshPanels(); }
      });
    } else if (t === 'achv') {
      const s = g.stats;
      body.innerHTML = head + ACHIEVEMENTS.map(a => {
        const ok = s.achv.includes(a.id);
        return `<div class="shop-row" style="opacity:${ok ? 1 : 0.65}">
          <span class="ic">${a.icon}</span>
          <span class="info"><b>${a.name}</b><div class="d">${a.desc}${a.reward.gold ? ' · thưởng ' + a.reward.gold + ' linh thạch' : ''}${a.reward.item ? ' · ' + itemName(a.reward.item) : ''}</div></span>
          <span style="color:${ok ? '#5ad06a' : '#6b5f47'}">${ok ? '✓ Đã đạt' : 'Chưa'}</span>
        </div>`;
      }).join('');
    } else if (t === 'lib') {
      const rows = libraryRows(g);
      body.innerHTML = head + (rows.length ? rows.map(r => `
        <div class="shop-row" style="opacity:${r.seen ? 1 : 0.45}">
          <span class="ic">${r.boss ? '👑' : '🐗'}</span>
          <span class="info"><b>${r.seen ? r.name : '???'}</b><div class="d">Lv ${r.lv}${r.boss ? ' · Thủ lĩnh' : ''}</div></span>
          <span style="color:#c9bb9c">${r.seen ? 'Diệt ' + r.killed : 'Chưa gặp'}</span>
        </div>`).join('') : '<div style="text-align:center;color:#9b8d6f">Đang nạp dữ liệu yêu thú…</div>');
    } else if (t === 'journal') {
      const j = g.stats.journal;
      body.innerHTML = head + (j.length ? j.map(e =>
        `<div style="border-bottom:1px solid #2a2620;padding:6px 0;font-size:13px">
          <span style="color:#6b5f47;font-size:11px">${new Date(e.t).toLocaleString('vi-VN')}</span><br>${e.text}
        </div>`).join('') : '<div style="text-align:center;color:#9b8d6f">Chưa có gì trong nhật ký.</div>');
    } else if (t === 'craft') {
      const cats = [...new Set(RECIPES.map(r => r.cat))];
      body.innerHTML = head + cats.map(cat => `
        <div style="color:var(--gold);margin:10px 0 6px;letter-spacing:2px">${cat.toUpperCase()}</div>
        ${RECIPES.filter(r => r.cat === cat).map(r => {
        const cost = Object.entries(r.cost).map(([id, n]) =>
          `${itemName(id)} ×${n} (có ${p.inventory[id] || 0})`).join(', ');
        const ok = canCraft(g, r);
        return `<div class="shop-row">
            <span class="ic">${itemIcon(r.out)}</span>
            <span class="info"><b>${itemName(r.out)} ×${r.n}</b><div class="d">Cần: ${cost} · ${r.gold} linh thạch</div></span>
            <button class="btn small ${ok ? 'primary' : ''}" data-craft="${r.id}" ${ok ? '' : 'disabled style="opacity:.4"'}>Luyện</button>
          </div>`;
      }).join('')}`).join('');
      body.querySelectorAll('[data-craft]').forEach(b => b.addEventListener('click', () => {
        if (craft(g, b.dataset.craft)) { sfx('coin'); this.refreshPanels(); }
      }));
    } else if (t === 'pet') {
      if (!g.pet?.ok) {
        body.innerHTML = head + `<div style="text-align:center;color:#9b8d6f;padding:20px">Chưa triệu hồi linh thú.<br>Hãy dùng vật phẩm <b>Linh Thú Cảo</b> (từ Điểm Danh ngày 7 hoặc Cửa Hàng/Túi) để triệu hồi.</div>`;
        return;
      }
      const sp = PET_SPECIES[g.pet.species];
      const bn = g.pet.bonus();
      body.innerHTML = head + `
        <div style="padding:10px;border:1px solid #3a3122;border-radius:4px;margin-bottom:10px">
          <div style="font-size:16px;color:var(--gold)">${sp.icon} ${sp.name} · Cấp ${g.pet.level}</div>
          <div style="font-size:12px;color:#c9bb9c;margin:4px 0">${sp.desc}</div>
          <div style="font-size:12px;color:#8ee8b8">Kinh nghiệm: ${g.pet.xp}/${g.pet.xpNeed()} · Cộng chủ nhân: +${bn.hp} HP, +${bn.mp} MP, +${bn.atk} Công</div>
          <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn small primary" id="pet-feed">Cho ăn Linh Thảo (có ${p.inventory.linh_thao || 0})</button>
          </div>
        </div>
        <div style="font-size:12px;color:#9b8d6f;margin-bottom:6px">Đổi hình thái Linh Thú đồng hành:</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${Object.entries(PET_SPECIES).map(([k, v]) => `
            <button class="btn small ${g.pet.species === k ? 'primary' : ''}" data-pet-sp="${k}">${v.icon} ${v.name}</button>`).join('')}
        </div>`;
      body.querySelector('#pet-feed')?.addEventListener('click', () => { g.pet.feed('linh_thao'); this.refreshPanels(); });
      body.querySelectorAll('[data-pet-sp]').forEach((b) => b.addEventListener('click', () => {
        g.pet.setSpecies(b.dataset.petSp);
        this.refreshPanels();
      }));
    }
  }

  _itemDetailHtml(p) {
    const id = this.selectedItem;
    if (!id || !ITEMS[id] || !(p.inventory[id] > 0)) return '<span style="color:#9b8d6f">Chọn một vật phẩm để xem chi tiết.</span>';
    const it = ITEMS[id];
    return `<b>${itemIcon(id)} ${it.name}</b> ×${p.inventory[id]}<br>${it.desc || ''}
      <div class="acts">
        ${it.use ? '<button class="btn small" data-act="use">Dùng</button>' : ''}
        ${it.type === 'weapon' || it.type === 'armor' || it.type === 'treasure' ? '<button class="btn small" data-act="equip">Trang bị</button>' : ''}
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
