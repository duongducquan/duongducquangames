import * as THREE from 'three';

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

    addEventListener('resize', () => this.resize());
    return this;
  }

  resize() {
    if (!this.renderer) return;
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
  }

  // Bầu trời gradient vẽ bằng canvas — không cần texture ngoài.
  setSky(top, bottom, fogColor, fogDensity) {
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
    if (fogColor !== undefined) {
      this.scene.fog.color.set(fogColor);
      if (fogDensity !== undefined) this.scene.fog.density = fogDensity;
    }
  }

  setShadowFocus(pos) {
    this.sun.position.set(pos.x + 120, pos.y + 200, pos.z + 80);
    this.sun.target.position.copy(pos);
  }

  setQuality(q) {
    this.quality = q;
    this.renderer.setPixelRatio(q === 'high' ? Math.min(devicePixelRatio, 1.5) : 1);
    this.renderer.shadowMap.enabled = q === 'high';
    this.sun.castShadow = q === 'high';
    this.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  }

  onTick(cb) { this.ticks.push(cb); }

  start() {
    if (this.running) return;
    this.running = true;
    const clock = new THREE.Clock();
    const loop = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      for (const cb of this.ticks) cb(dt);
      this.renderer.render(this.scene, this.camera);
    };
    this.renderer.setAnimationLoop(loop);
  }

  stop() { this.renderer.setAnimationLoop(null); this.running = false; }
}

export const engine = new Engine();
