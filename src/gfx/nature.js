import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GltfView } from './modelview.js';
import { makeRng } from '../world/props.js';

// ================= THÁC NƯỚC =================
// Vách thác dựng bằng plane + shader sóng chảy, kèm sương mù và hồ dưới chân.
const FALL_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FALL_FRAG = `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    // dải nước chảy: các vệt dọc trôi nhanh xuống
    float t = uTime;
    vec2 uv = vUv;
    float streak = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float speed = 0.55 + fi * 0.35;
      float scale = 14.0 + fi * 9.0;
      vec2 p = vec2(uv.x * scale + fi * 7.3, uv.y * 3.0 - t * speed);
      p.x += sin(p.y * 0.8 + fi) * 0.12;
      streak += smoothstep(0.62, 1.0, hash(floor(p))) * (1.0 / (fi + 1.0));
    }
    streak = clamp(streak, 0.0, 1.0);
    // rìa trên mờ dần (nước tuột từ vách)
    float edge = smoothstep(0.0, 0.18, uv.y) * smoothstep(1.02, 0.86, uv.y);
    vec3 col = mix(uColorA, uColorB, streak);
    float alpha = (0.32 + streak * 0.6) * edge;
    gl_FragColor = vec4(col, alpha);
  }
`;

export function waterfallMesh({ width = 8, height = 14, colorA = 0xbfe8ff, colorB = 0xffffff } = {}) {
  const group = new THREE.Group();
  const uni = {
    uTime: { value: 0 },
    uColorA: { value: new THREE.Color(colorA) },
    uColorB: { value: new THREE.Color(colorB) }
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: FALL_VERT, fragmentShader: FALL_FRAG, uniforms: uni,
    transparent: true, depthWrite: false, side: THREE.DoubleSide
  });
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(width, height, 1, 1), mat);
  fall.position.y = height / 2;
  group.add(fall);

  // lớp nước thứ hai hơi lệch cho cảm giác dày
  const uni2 = { ...uni, uTime: uni.uTime };
  const mat2 = mat.clone();
  mat2.uniforms = { uTime: uni.uTime, uColorA: uni.uColorA, uColorB: uni.uColorB };
  const fall2 = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.72, height * 0.96, 1, 1), mat2);
  fall2.position.set(width * 0.06, height * 0.52, 0.35);
  group.add(fall2);

  // vách đá hai bên
  const cliffMat = new THREE.MeshLambertMaterial({ color: 0x6a6458 });
  const cliffGeo = new THREE.BoxGeometry(width * 0.55, height * 1.15, width * 0.6);
  const c1 = new THREE.Mesh(cliffGeo, cliffMat);
  c1.position.set(-width * 0.78, height * 0.45, 0);
  c1.castShadow = true;
  group.add(c1);
  const c2 = new THREE.Mesh(cliffGeo, cliffMat);
  c2.position.set(width * 0.78, height * 0.45, 0);
  c2.castShadow = true;
  group.add(c2);

  // vũng nước dưới chân (phản chiếu giả bằng màu trong suốt)
  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(width * 1.15, 28),
    new THREE.MeshPhongMaterial({ color: 0x4a9fd8, transparent: true, opacity: 0.7, shininess: 120, specular: 0xbfe8ff })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.12;
  group.add(pool);

  // sương mù văng (hạt trắng bay quanh chân thác)
  const mistGeo = new THREE.BufferGeometry();
  const n = 60;
  const mpos = new Float32Array(n * 3);
  const rng = makeRng(width * 977 + 13);
  for (let i = 0; i < n; i++) {
    mpos[i * 3] = (rng() - 0.5) * width * 2.2;
    mpos[i * 3 + 1] = rng() * 3.5 + 0.3;
    mpos[i * 3 + 2] = (rng() - 0.5) * width;
  }
  mistGeo.setAttribute('position', new THREE.BufferAttribute(mpos, 3));
  const mist = new THREE.Points(mistGeo, new THREE.PointsMaterial({
    color: 0xffffff, size: 1.4, transparent: true, opacity: 0.16,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  group.add(mist);

  group.userData.tick = (dt) => {
    uni.uTime.value += dt;
    mist.rotation.y += dt * 0.12;
    mist.position.y = Math.sin(uni.uTime.value * 0.7) * 0.3;
  };
  return group;
}

// ================= CHIM BAY =================
const BIRD_FILES = ['Parrot', 'Flamingo', 'Stork', 'Fox'];
let _birdGlbs = null;

export async function loadBirdModels() {
  if (_birdGlbs) return _birdGlbs;
  const loader = new GLTFLoader();
  const out = {};
  await Promise.all(BIRD_FILES.map(name => new Promise(res => {
    loader.load(`models/animals/${name}.glb`, g => { out[name] = g.scene; res(); }, undefined, () => res());
  })));
  _birdGlbs = out;
  return out;
}

// Đàn chim bay vòng quanh điểm cho trước (dùng model GLB nếu có, fallback hình tam giác cách điệu)
export function birdFlock(center, { radius = 22, height = 16, count = 7, speed = 0.35, scale = 0.5, glb = null, color = 0xffffff } = {}) {
  const group = new THREE.Group();
  group.position.copy(center);
  const birds = [];
  const rng = makeRng(count * 7717 + 3);

  for (let i = 0; i < count; i++) {
    let mesh;
    if (glb) {
      mesh = glb.clone(true);
      // đảm bảo animation bay nếu model có
      const g2 = glb.userData && glb.userData.animations;
      mesh.traverse(o => { if (o.isMesh) { o.castShadow = false; if (o.material && color !== 0xffffff) { o.material = o.material.clone(); o.material.color.lerp(new THREE.Color(color), 0.35); } } });
      mesh.scale.setScalar(scale * 0.04);
    } else {
      // fallback: chim cách điệu 2 cánh tam giác
      const g = new THREE.BufferGeometry();
      const wing = 1.1;
      g.setAttribute('position', new THREE.Float32BufferAttribute([
        -wing, 0.35, 0, 0, 0, 0.35, 0, -0.15, -0.25,
        wing, 0.35, 0, 0, -0.15, -0.25, 0, 0, 0.35
      ], 3));
      g.computeVertexNormals();
      mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }));
      mesh.scale.setScalar(scale);
    }
    group.add(mesh);
    birds.push({
      mesh,
      phase: rng() * Math.PI * 2,
      r: radius * (0.7 + rng() * 0.6),
      h: height * (0.85 + rng() * 0.35),
      sp: speed * (0.85 + rng() * 0.35),
      dir: rng() > 0.5 ? 1 : -1
    });
  }

  const t0 = Math.random() * 10;
  group.userData.tick = (dt, time) => {
    const t = t0 + time;
    for (const b of birds) {
      const a = t * b.sp * b.dir + b.phase;
      const x = Math.cos(a) * b.r;
      const z = Math.sin(a) * b.r;
      const y = b.h + Math.sin(t * 1.3 + b.phase) * 1.6;
      const nx = Math.cos(a + 0.08 * b.dir) * b.r;
      const nz = Math.sin(a + 0.08 * b.dir) * b.r;
      b.mesh.position.set(x, y, z);
      b.mesh.lookAt(nx, y, nz);
      if (!glb) b.mesh.rotation.z = Math.sin(t * 9 + b.phase) * 0.55; // vỗ cánh fallback
    }
  };
  return group;
}

// ================= BƯỚM BƯỚM =================
export function butterflySwarm(center, { count = 10, range = 14, color = 0xffd0e8 } = {}) {
  const group = new THREE.Group();
  group.position.copy(center);
  const rng = makeRng(count * 313 + 7);
  const bflies = [];
  const colors = [color, 0xfff0a0, 0xa0e8ff, 0xffb0b0];
  for (let i = 0; i < count; i++) {
    const g = new THREE.Group();
    const c = colors[i % colors.length];
    const wm = new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
    const wg = new THREE.PlaneGeometry(0.28, 0.2);
    const wl = new THREE.Mesh(wg, wm); wl.position.x = -0.14;
    const wr = new THREE.Mesh(wg, wm); wr.position.x = 0.14;
    g.add(wl, wr);
    g.scale.setScalar(0.7 + rng() * 0.5);
    group.add(g);
    bflies.push({
      g, wl, wr,
      cx: (rng() - 0.5) * range, cz: (rng() - 0.5) * range,
      r: 2 + rng() * 5, sp: 0.6 + rng() * 0.8,
      ph: rng() * Math.PI * 2, h: 1 + rng() * 2.5
    });
  }
  group.userData.tick = (dt, time) => {
    for (const b of bflies) {
      const a = time * b.sp + b.ph;
      b.g.position.set(
        b.cx + Math.cos(a) * b.r,
        b.h + Math.sin(time * 1.7 + b.ph) * 0.7,
        b.cz + Math.sin(a * 1.3) * b.r
      );
      b.g.rotation.y = -a + Math.PI / 2;
      const flap = Math.sin(time * 14 + b.ph) * 1.1;
      b.wl.rotation.y = flap; b.wr.rotation.y = -flap;
    }
  };
  return group;
}

// ================= THÚ NUÔI (mèo/gà/chó/vịt) =================
// Project chưa có GLB cho các con này → dựng thấp đa giác từ primitive, phong cách đồng bộ game.
function farmAnimal(kind) {
  const g = new THREE.Group();
  g.name = 'farm-' + kind;
  const mat = c => new THREE.MeshLambertMaterial({ color: c });
  const box = (w, h, d, c, x, y, z, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z); m.rotation.x = rx; m.rotation.z = rz; g.add(m); return m;
  };
  const sph = (r, c, x, y, z, sy = 1) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat(c));
    m.position.set(x, y, z); m.scale.y = sy; g.add(m); return m;
  };
  const legs = (c, y, h, xs, zs, w = 0.1) => {
    for (const x of xs) for (const z of zs) box(w, h, w, c, x, y, z);
  };
  if (kind === 'cat') { // mèo tam thể cam
    box(0.5, 0.34, 0.85, 0xd98a4a, 0, 0.45, 0);
    sph(0.22, 0xd98a4a, 0, 0.72, 0.48);
    sph(0.1, 0xf0e0c8, 0, 0.55, 0.42); // ngực trắng
    box(0.09, 0.2, 0.06, 0xd98a4a, -0.12, 0.92, 0.48, 0, 0.25);
    box(0.09, 0.2, 0.06, 0xd98a4a, 0.12, 0.92, 0.48, 0, -0.25); // tai
    box(0.07, 0.07, 0.55, 0xd98a4a, 0, 0.6, -0.6, -0.6); // đuôi
    legs(0xd98a4a, 0.16, 0.32, [-0.17, 0.17], [-0.28, 0.28]);
  } else if (kind === 'dog') { // chó nâu
    box(0.55, 0.45, 1.0, 0x8a5a3a, 0, 0.55, 0);
    box(0.4, 0.4, 0.45, 0x8a5a3a, 0, 0.85, 0.55);
    box(0.18, 0.15, 0.25, 0x6a4028, 0, 0.75, 0.85); // mõm
    box(0.12, 0.28, 0.08, 0x6a4028, -0.22, 0.85, 0.5, 0, 0.35);
    box(0.12, 0.28, 0.08, 0x6a4028, 0.22, 0.85, 0.5, 0, -0.35); // tai cụp
    box(0.08, 0.08, 0.45, 0x8a5a3a, 0, 0.85, -0.65, -0.7); // đuôi vểnh
    legs(0x8a5a3a, 0.2, 0.4, [-0.2, 0.2], [-0.35, 0.35], 0.12);
  } else if (kind === 'chicken') { // gà trắng
    sph(0.3, 0xf0ead8, 0, 0.45, 0, 0.85);
    sph(0.16, 0xf0ead8, 0, 0.82, 0.22);
    box(0.06, 0.12, 0.16, 0xc0392b, 0, 0.98, 0.22); // mào
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 4), mat(0xe0a030));
    beak.position.set(0, 0.82, 0.42); beak.rotation.x = Math.PI / 2; g.add(beak);
    box(0.05, 0.32, 0.14, 0xd8d0b8, 0, 0.68, -0.32, 0.5); // đuôi xòe
    legs(0xe0a030, 0.1, 0.2, [-0.1, 0.1], [0], 0.05);
  } else { // vịt (vịt trời đầu xanh)
    sph(0.32, 0x6a5a4a, 0, 0.42, 0, 0.8);
    sph(0.17, 0x2a6a3a, 0, 0.78, 0.26);
    box(0.14, 0.06, 0.22, 0xe0a030, 0, 0.76, 0.46); // mỏ dẹt
    box(0.16, 0.1, 0.25, 0x3a3028, 0, 0.55, -0.38, -0.4); // đuôi
    box(0.06, 0.18, 0.4, 0x8a7a68, -0.3, 0.45, 0);
    box(0.06, 0.18, 0.4, 0x8a7a68, 0.3, 0.45, 0); // cánh
  }
  return g;
}

// ================= QUẢN LÝ NATURE =================
// ================= CÁNH HOA & ĐÀN CÁO =================
// Cánh hoa hồng bay lượn rồi rơi vòng lại quanh đảo — hiệu ứng tu tiên kinh điển
function petalSwarm(island, { count = 130, range = 70 } = {}) {
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(0.22, 0.15);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffc0dc, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const inst = new THREE.InstancedMesh(geo, mat, count);
  const seeds = [];
  for (let i = 0; i < count; i++) {
    seeds.push({
      a: Math.random() * Math.PI * 2, r: 4 + Math.random() * range,
      y0: Math.random() * 12, sp: 0.15 + Math.random() * 0.3,
      ph: Math.random() * Math.PI * 2, fall: 0.3 + Math.random() * 0.5
    });
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  const S = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3();
  group.userData.tick = (dt, time) => {
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const a = s.a + time * s.sp * 0.4;
      const x = Math.cos(a) * s.r, z = Math.sin(a) * s.r;
      P.set(x, island.heightAt(x, z) + 0.8 + ((s.y0 + time * s.fall) % 11), z);
      E.set(time * 1.3 + s.ph, a, time * 0.9);
      Q.setFromEuler(E);
      M.compose(P, Q, S);
      inst.setMatrixAt(i, M);
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  group.add(inst);
  return group;
}

// Đàn cáo (Fox.glb) đi dạo vòng quanh khu trung tâm, bám đúng cao độ mặt đất
function foxPack(island, { glb, count = 3, range = 30 } = {}) {
  const group = new THREE.Group();
  const foxes = [];
  for (let i = 0; i < count; i++) {
    let holder, view = null;
    if (glb) {
      view = new GltfView(glb, { height: 0.85 });
      view.play('walk');
      holder = view.group;
    } else {
      holder = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.0, 5), new THREE.MeshLambertMaterial({ color: 0xc9743a }));
      body.rotation.x = Math.PI / 2;
      body.position.y = 0.4;
      holder.add(body);
    }
    group.add(holder);
    foxes.push({ holder, view, r: 8 + Math.random() * (range - 8), ph: Math.random() * Math.PI * 2, sp: 0.22 + Math.random() * 0.16, px: null, pz: null });
  }
  group.userData.tick = (dt, time) => {
    for (const f of foxes) {
      const a = f.ph + time * f.sp;
      const x = Math.cos(a) * f.r, z = Math.sin(a) * f.r;
      if (f.px !== null) f.holder.rotation.y = Math.atan2(x - f.px, z - f.pz);
      f.px = x; f.pz = z;
      f.holder.position.set(x, island.heightAt(x, z), z);
      f.view?.update(dt);
    }
  };
  return group;
}

// Đàn thú nuôi (mèo/gà/chó/vịt) dạo quanh trung tâm đảo, bám đúng cao độ mặt đất
function farmPack(island, { count = 6, range = 30 } = {}) {
  const group = new THREE.Group();
  const kinds = ['cat', 'dog', 'chicken', 'duck'];
  const animals = [];
  for (let i = 0; i < count; i++) {
    const holder = farmAnimal(kinds[i % kinds.length]);
    group.add(holder);
    animals.push({ holder, r: 6 + Math.random() * (range - 6), ph: Math.random() * Math.PI * 2, sp: 0.12 + Math.random() * 0.12, px: null, pz: null });
  }
  group.userData.tick = (dt, time) => {
    for (const f of animals) {
      const a = f.ph + time * f.sp;
      const x = Math.cos(a) * f.r, z = Math.sin(a) * f.r;
      if (f.px !== null) f.holder.rotation.y = Math.atan2(x - f.px, z - f.pz);
      f.px = x; f.pz = z;
      f.holder.position.set(x, island.heightAt(x, z), z);
    }
  };
  return group;
}

export class NatureSystem {
  constructor() {
    this.groups = [];
    this.time = 0;
    this.ready = false;
  }

  async init(world) {
    const glbs = await loadBirdModels();
    const picks = ['Parrot', 'Flamingo', 'Stork'].map(n => glbs[n]).filter(Boolean);
    // GltfView cần nguyên object gltf (scene + animations) — nạp riêng Fox, lỗi thì bỏ qua
    const foxGlb = await new Promise(res =>
      new GLTFLoader().load('models/animals/Fox.glb', g => res(g), undefined, () => res(null))
    );
    const defs = world.islands;
    for (const [key, island] of defs) {
      const def = island.def;
      // thác nước — quét góc, chọn chỗ vách dốc nhất (chênh cao vành trong/ngoài)
      const wRng = makeRng(def.seed * 51 + 3);
      const cand = [];
      for (let k = 0; k < 24; k++) {
        const a = wRng() * Math.PI * 2;
        const drop = island.heightAt(Math.cos(a) * def.radius * 0.72, Math.sin(a) * def.radius * 0.72)
          - island.heightAt(Math.cos(a) * def.radius * 0.9, Math.sin(a) * def.radius * 0.9);
        cand.push({ a, drop });
      }
      cand.sort((p, q) => q.drop - p.drop);
      const angles = [cand[0].a];
      const alt = cand.find(c => Math.abs(c.a - cand[0].a) > 1.2 && Math.abs(c.a - cand[0].a) < Math.PI * 2 - 1.2);
      if (alt && def.radius >= 800) angles.push(alt.a); // đảo lớn có thêm thác thứ hai
      const isHot = def.key === 'hoadiem';
      const isIce = def.key === 'bangphach';
      const wScale = Math.min(2.2, def.radius / 140);
      for (const wa of angles) {
        const wx = Math.cos(wa) * def.radius * 0.82;
        const wz = Math.sin(wa) * def.radius * 0.82;
        const foot = Math.max(
          island.heightAt(Math.cos(wa) * def.radius * 0.92, Math.sin(wa) * def.radius * 0.92),
          def.water?.y ?? 0
        );
        const wf = waterfallMesh({
          width: (7 + wRng() * 4) * wScale, height: (10 + wRng() * 8) * wScale,
          colorA: isHot ? 0xffb070 : isIce ? 0xcfeaff : 0xbfe8ff,
          colorB: isHot ? 0xfff0c0 : 0xffffff
        });
        wf.position.set(wx, foot, wz);
        wf.lookAt(0, foot, 0);
        island.group.add(wf);
        this.groups.push({ obj: wf, island: key });
      }

      // đàn chim — dùng GLB ngẫu nhiên
      const glb = picks.length ? picks[Math.floor(wRng() * picks.length)] : null;
      const flock = birdFlock(new THREE.Vector3(0, 0, 0), {
        radius: def.radius * 0.4, height: 20 + wRng() * 10,
        count: 6 + Math.floor(wRng() * 5), speed: 0.3 + wRng() * 0.2,
        scale: 3.2, glb, color: def.key === 'mavuc' ? 0x8a6aa8 : 0xffffff
      });
      flock.position.set(0, island.heightAt(0, 0), 0);
      island.group.add(flock);
      this.groups.push({ obj: flock, island: key, flock: true });

      // bươm bướm quanh khu trung tâm (đảo bình thường)
      if (!isHot) {
        const bf = butterflySwarm(new THREE.Vector3(0, 0, 0), {
          count: 8, range: Math.min(60, def.radius * 0.12), color: def.key === 'mavuc' ? 0xc08aff : 0xffd0e8
        });
        bf.position.set(0, island.heightAt(0, 0) + 1, 0);
        island.group.add(bf);
        this.groups.push({ obj: bf, island: key });
      }

      // cánh hoa bay lượn rơi vòng lại — chất tu tiên
      if (!isHot) {
        const petals = petalSwarm(island, { count: 130, range: Math.min(85, def.radius * 0.15) });
        island.group.add(petals);
        this.groups.push({ obj: petals, island: key });
      }

      // đàn cáo rừng đi dạo quanh trung tâm đảo
      if (foxGlb && !isHot && def.key !== 'mavuc') {
        const pack = foxPack(island, { glb: foxGlb, count: 3, range: Math.min(46, def.radius * 0.09) });
        island.group.add(pack);
        this.groups.push({ obj: pack, island: key });
      }

      // thú nuôi (mèo/gà/chó/vịt) dạo khắp mọi đảo, trừ đảo nóng
      if (!isHot) {
        const farm = farmPack(island, { count: 4 + Math.floor(wRng() * 4), range: Math.min(60, def.radius * 0.12) });
        island.group.add(farm);
        this.groups.push({ obj: farm, island: key });
      }
    }
    // chim GLB đậu trên đỉnh đảo bay (mỗi hòn thứ 4 một con)
    if (picks.length) {
      let pi = 0;
      for (const spot of world.islets) {
        if (!spot.islandKey || pi++ % 4 !== 0) continue;
        const island = defs.get(spot.islandKey);
        const glb = picks[Math.floor(Math.random() * picks.length)];
        if (!island || !glb) continue;
        const bird = glb.clone(true);
        const box = new THREE.Box3().setFromObject(bird);
        const size = new THREE.Vector3();
        box.getSize(size);
        bird.scale.setScalar(0.9 / Math.max(0.05, size.y));
        bird.position.set(spot.x, spot.y, spot.z);
        bird.rotation.y = Math.random() * Math.PI * 2;
        island.group.add(bird);
      }
    }
    this.ready = true;
  }

  update(dt, currentKey) {
    if (!this.ready) return;
    this.time += dt;
    for (const g of this.groups) {
      if (g.island !== currentKey) continue;
      g.obj.userData.tick?.(dt, this.time);
    }
  }
}

export const nature = new NatureSystem();
