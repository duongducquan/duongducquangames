import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const DAY_LEN = 300; // giây một chu kỳ ngày đêm
const NIGHT = { top: '#0a1028', bottom: '#1c2a4a', fog: 0x141c30 };
const DAWN = { tint: 0xe8906a };

class Engine {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.sun = null;
    this.hemi = null;
    this.ticks = [];
    this.running = false;
    this.quality = 'high';
    this.dayTime = 0.14; // 0 = bình minh, 0.25 = trưa, 0.5 = hoàng hôn, 0.75 = nửa đêm
    this.islandSky = { top: '#7fb4e0', bottom: '#e8f4ee', fog: 0xcfe3d8 };
    this.stars = null;
    this._skyT = 0;
    this.composer = null;
    this.bloomPass = null;
  }

  init(container) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(innerWidth, innerHeight);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xbfd4e0, 0.0022);

    this.camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 5000);

    this.hemi = new THREE.HemisphereLight(0xcfe8ff, 0x3a3228, 0.75);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff2d8, 1.6);
    this.sun.position.set(120, 200, 80);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.near = 10; sc.far = 700; sc.left = -110; sc.right = 110; sc.top = 110; sc.bottom = -110;
    this.sun.shadow.bias = -0.0006;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);

    // sao ban đêm — bám theo camera
    const starGeo = new THREE.BufferGeometry();
    const n = 500;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, e = Math.random() * Math.PI * 0.5;
      pos[i * 3] = Math.cos(a) * Math.cos(e) * 700;
      pos[i * 3 + 1] = Math.sin(e) * 700 + 30;
      pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 700;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
      color: 0xcfe0ff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false
    }));
    this.scene.add(this.stars);

    // trăng — sprite canvas, mọc đối diện mặt trời lúc đêm
    const moonCv = document.createElement('canvas');
    moonCv.width = moonCv.height = 64;
    const mctx = moonCv.getContext('2d');
    const mg = mctx.createRadialGradient(32, 32, 6, 32, 32, 30);
    mg.addColorStop(0, 'rgba(255,250,235,1)');
    mg.addColorStop(0.55, 'rgba(240,238,220,0.95)');
    mg.addColorStop(0.7, 'rgba(220,225,245,0.35)');
    mg.addColorStop(1, 'rgba(200,215,255,0)');
    mctx.fillStyle = mg;
    mctx.fillRect(0, 0, 64, 64);
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(moonCv), transparent: true, opacity: 0, depthWrite: false }));
    this.moon.scale.setScalar(46);
    this.scene.add(this.moon);
    this.meteors = [];
    this._meteorT = 6;

    // model GLB mặt trời / mặt trăng — đặt file models/sun.glb, models/moon.glb vào
    // public/models là tự dùng; không có thì giữ sprite canvas phía trên
    const fitModel = (g, target) => {
      const box = new THREE.Box3().setFromObject(g.scene);
      const size = new THREE.Vector3();
      box.getSize(size);
      g.scene.scale.setScalar(target / Math.max(0.001, size.y));
      g.scene.traverse(o => { if (o.material) o.material.fog = false; });
      return g.scene;
    };
    const skyLoader = new GLTFLoader();
    skyLoader.load('models/sun.glb', g => { this.sunModel = fitModel(g, 44); this.scene.add(this.sunModel); }, undefined, () => {});
    skyLoader.load('models/moon.glb', g => {
      this.moonModel = fitModel(g, 40);
      this.scene.add(this.moonModel);
      this.moon.visible = false; // có model rồi thì ẩn sprite canvas
    }, undefined, () => {});

    // hậu kỳ: bloom — MẶC ĐỊNH TẮT: UnrealBloomPass gây màn hình đen trên một số
    // GPU/driver (đã gặp trên máy này). Bật thủ công trong Cài đặt nếu máy chơi tốt.
    this.bloomPref = localStorage.getItem('bloom') === '1';
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.35, 0.5, 0.9);
    this.bloomPass.enabled = this.bloomPref && this.quality === 'high';
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.setSky(this.islandSky.top, this.islandSky.bottom, this.islandSky.fog);
    addEventListener('resize', () => this.resize());
    return this;
  }

  resize() {
    if (!this.renderer) return;
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
    this.composer.setSize(innerWidth, innerHeight);
  }

  // Bầu trời gradient vẽ bằng canvas — không cần texture ngoài.
  setSky(top, bottom, fogColor, fogDensity) {
    this.islandSky = { top, bottom, fog: fogColor ?? this.islandSky.fog };
    this._drawSky(top, bottom);
    if (fogColor !== undefined) {
      this.scene.fog.color.set(fogColor);
      if (fogDensity !== undefined) this.scene.fog.density = fogDensity;
    }
  }

  _drawSky(top, bottom) {
    const cv = document.createElement('canvas');
    cv.width = 2; cv.height = 256;
    const ctx = cv.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 2, 256);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.scene.background = tex;
  }

  setShadowFocus(pos) {
    this.sun.target.position.copy(pos);
  }

  setQuality(q) {
    this.quality = q;
    this.renderer.setPixelRatio(q === 'high' ? Math.min(devicePixelRatio, 1.5) : 1);
    this.renderer.shadowMap.enabled = q === 'high';
    if (this.sun) this.sun.castShadow = q === 'high';
    if (this.bloomPass) this.bloomPass.enabled = this.bloomPref && q === 'high';
    this.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  }

  setBloom(on) {
    this.bloomPref = on;
    localStorage.setItem('bloom', on ? '1' : '0');
    this.bloomPass.enabled = on && this.quality === 'high';
  }

  onTick(cb) { this.ticks.push(cb); }

  // Chu kỳ ngày đêm: mặt trời quay quanh điểm focus, trời chuyển màu theo độ cao mặt trời.
  updateDayNight(dt) {
    this.dayTime = (this.dayTime + dt / DAY_LEN) % 1;
    const a = this.dayTime * Math.PI * 2;
    const elev = Math.sin(a); // 0 bình minh, 1 trưa, -1 nửa đêm
    const t = this.sun.target.position;
    this.sun.position.set(t.x + Math.cos(a) * 140, t.y + Math.max(30, elev * 200), t.z + 60);

    const day = Math.max(0, Math.min(1, elev * 2.2));
    const glow = Math.max(0, 1 - Math.abs(elev) * 4); // viền cam lúc bình minh/hoàng hôn
    this.sun.intensity = 0.12 + day * 1.5;
    this.sun.color.setRGB(1, 0.85 + day * 0.1, 0.72 + day * 0.22);
    this.hemi.intensity = 0.22 + day * 0.55;

    // màu trời: đêm -> (bình minh) -> màu của đảo hiện tại
    const topN = new THREE.Color(NIGHT.top), botN = new THREE.Color(NIGHT.bottom), fogN = new THREE.Color(NIGHT.fog);
    const topD = new THREE.Color(this.islandSky.top), botD = new THREE.Color(this.islandSky.bottom), fogD = new THREE.Color(this.islandSky.fog);
    const dawnT = new THREE.Color(DAWN.tint);
    const top = topN.clone().lerp(topD, day);
    const bot = botN.clone().lerp(botD, day);
    const fog = fogN.clone().lerp(fogD, day);
    if (glow > 0) { bot.lerp(dawnT, glow * 0.45); fog.lerp(dawnT, glow * 0.25); }

    this._skyT -= dt;
    if (this._skyT <= 0) {
      this._skyT = 1;
      this._drawSky('#' + top.getHexString(), '#' + bot.getHexString());
      this.scene.fog.color.copy(fog);
    }
    this.stars.material.opacity = Math.max(0, -elev * 1.6);
    if (this.stars.material.opacity > 0) this.stars.position.copy(this.camera.position);

    // trăng mọc đối diện mặt trời
    const night = Math.max(0, -elev);
    this.moon.material.opacity = Math.min(1, night * 1.4);
    const t2 = this.sun.target.position;
    this.moon.position.set(t2.x - Math.cos(a) * 320, t2.y + Math.max(40, -elev * 240), t2.z - 70);

    // model mặt trời / trăng bám camera theo hướng tương ứng
    const sunDir = new THREE.Vector3(Math.cos(a), Math.max(0.1, elev), 0.43).normalize();
    if (this.sunModel) {
      this.sunModel.visible = elev > -0.05;
      this.sunModel.position.copy(this.camera.position).addScaledVector(sunDir, 520);
      this.sunModel.lookAt(this.camera.position);
    }
    if (this.moonModel) {
      this.moonModel.visible = elev < 0.05;
      this.moonModel.position.copy(this.camera.position).addScaledVector(new THREE.Vector3(-sunDir.x, -sunDir.y, -sunDir.z), 520);
      this.moonModel.lookAt(this.camera.position);
    }

    // sao băng ngẫu nhiên lúc đêm
    this._meteorT -= dt;
    if (night > 0.25 && this._meteorT <= 0) {
      this._meteorT = 5 + Math.random() * 12;
      const dir = new THREE.Vector3(Math.random() - 0.5, -0.4 - Math.random() * 0.3, Math.random() - 0.5).normalize();
      const start = this.camera.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 500, 180 + Math.random() * 120, (Math.random() - 0.5) * 500));
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([start.clone(), start.clone()]),
        new THREE.LineBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      line.userData = { start, dir, life: 1.2, age: 0 };
      this.scene.add(line);
      this.meteors.push(line);
    }
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i], u = m.userData;
      u.age += dt;
      const head = u.start.clone().addScaledVector(u.dir, u.age * 260);
      const tail = head.clone().addScaledVector(u.dir, 24);
      m.geometry.setFromPoints([head, tail]);
      m.material.opacity = 0.9 * Math.max(0, 1 - u.age / u.life);
      if (u.age >= u.life) {
        this.scene.remove(m);
        m.geometry.dispose();
        m.material.dispose();
        this.meteors.splice(i, 1);
      }
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    const clock = new THREE.Clock();
    const loop = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      try {
        this.updateDayNight(dt);
        for (const cb of this.ticks) cb(dt);
      } catch (err) {
        console.error('Tick error:', err?.stack || err);
      }
      if (this.bloomPass?.enabled) this.composer.render();
      else this.renderer.render(this.scene, this.camera);
    };
    this.renderer.setAnimationLoop(loop);
  }

  stop() { this.renderer.setAnimationLoop(null); this.running = false; }
}

export const engine = new Engine();
