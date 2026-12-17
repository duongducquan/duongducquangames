// Input thống nhất: bàn phím/chuột + touch cùng một bảng tên hành động.

const KEYMAP = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  Space: 'jump', ShiftLeft: 'run', ShiftRight: 'run',
  KeyQ: 'dodge', KeyE: 'interact', KeyF: 'fly', KeyT: 'meditate', KeyR: 'treasure', KeyH: 'help',
  KeyI: 'bag', KeyC: 'char', KeyJ: 'quest', KeyM: 'map', Escape: 'menu',
  Digit1: 'skill0', Digit2: 'skill1', Digit3: 'skill2', Digit4: 'skill3',
  Digit5: 'skill4', Digit6: 'skill5', Digit7: 'skill6', Digit8: 'skill7'
};

class Input {
  constructor() {
    this.holds = new Set();
    this.edges = new Set();
    this.mouseDX = 0;
    this.mouseDY = 0;
    this.wheel = 0;
    this.mouseHeld = false;
    this.attackEdge = false;
    this.rmb = false;
    this.locked = false;
    this.enabled = true;
    this.onEscape = null;
    this.onLockChange = null;
    this.onLeftDown = null;

    addEventListener('keydown', e => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) return;
      if (e.code === 'Escape') { if (this.onEscape) this.onEscape(); return; }
      const name = KEYMAP[e.code];
      if (!name || !this.enabled) return;
      e.preventDefault();
      if (!this.holds.has(name)) this.edges.add(name);
      this.holds.add(name);
    });
    addEventListener('keyup', e => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const name = KEYMAP[e.code];
      if (name) this.holds.delete(name);
    });
    addEventListener('blur', () => { this.holds.clear(); this.mouseHeld = false; });

    addEventListener('mousedown', e => {
      if (!this.enabled) return;
      if (e.target?.tagName !== 'CANVAS') return;
      if (e.button === 0) {
        this.mouseHeld = true;
        if (this.onLeftDown) this.onLeftDown(e); // click-to-move: main quyết định đi hay đánh
      } else if (e.button === 2) this.rmb = true;
    });
    addEventListener('mouseup', e => {
      if (e.button === 0) this.mouseHeld = false;
      if (e.button === 2) this.rmb = false;
    });
    addEventListener('contextmenu', e => { if (e.target?.tagName === 'CANVAS') e.preventDefault(); });
    addEventListener('mousemove', e => {
      if (this.locked) {
        this.mouseDX += e.movementX || 0;
        this.mouseDY += e.movementY || 0;
      } else if (this.rmb) {
        // kéo chuột phải không cần khóa chuột: lấy delta clientX/Y
        this.mouseDX += e.clientX - (this._lx ?? e.clientX);
        this.mouseDY += e.clientY - (this._ly ?? e.clientY);
      }
      this._lx = e.clientX; this._ly = e.clientY;
    });
    addEventListener('wheel', e => { this.wheel += e.deltaY; }, { passive: true });
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement !== null;
      if (!this.locked) this.mouseHeld = false;
      if (this.onLockChange) this.onLockChange(this.locked);
    });
  }

  requestLock() {
    // click-to-move: giữ con trỏ hiển thị, không khóa chuột nữa
  }

  // --- API dùng chung ---
  down(name) { return this.enabled && (this.holds.has(name) || (name === 'attack' && this.mouseHeld)); }
  pressed(name) { return this.enabled && (this.edges.has(name) || (name === 'attack' && this.attackEdge)); }
  endFrame() { this.edges.clear(); this.attackEdge = false; this.mouseDX = 0; this.mouseDY = 0; this.wheel = 0; }

  // --- touch (hud gọi vào) ---
  touchHold(name, on) {
    if (on && !this.holds.has(name)) this.edges.add(name);
    if (on) this.holds.add(name); else this.holds.delete(name);
  }
  touchPress(name) { this.edges.add(name); this.holds.add(name); setTimeout(() => this.holds.delete(name), 120); }
}

export const input = new Input();
