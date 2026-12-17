import * as THREE from 'three';

// ---------- noise có seed ----------
function hash2(x, y, seed) {
  let h = (x | 0) * 374761393 + (y | 0) * 668265263 + seed * 69069;
  h = (h ^ (h >> 13)) * 1274126177;
  h = h ^ (h >> 16);
  return ((h >>> 0) % 100000) / 100000;
}

function valueNoise(seed) {
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed);
    const c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

export function fbm(noise, x, y, oct = 4, lac = 2.1, gain = 0.5) {
  let amp = 1, freq = 1, sum = 0, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * noise(x * freq, y * freq);
    norm += amp;
    amp *= gain; freq *= lac;
  }
  return sum / norm;
}

export function makeHeightFn(def) {
  const n = valueNoise(def.seed);
  const n2 = valueNoise(def.seed + 77);
  const R = def.radius;
  return (x, z) => {
    const d = Math.sqrt(x * x + z * z);
    const mask = 1 - smoothstep(R * 0.62, R, d);
    const base = (fbm(n, x / 90, z / 90, 5) - 0.45) * def.heightScale;
    const detail = (fbm(n2, x / 22, z / 22, 3) - 0.5) * def.heightScale * 0.22;
    // đỉnh núi trung tâm (nếu def.peak)
    let peak = 0;
    if (def.peak) {
      const pd = Math.sqrt(x * x + z * z) / (def.peakR ?? R * 0.4);
      peak = Math.max(0, 1 - pd) ** 1.6 * (def.peakH ?? def.heightScale * 1.4);
    }
    const h = (base + detail + 3 + peak) * mask - (1 - mask) * 14;
    return h;
  };
}

function smoothstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// ---------- sinh đảo ----------
export function makeIsland(def) {
  const group = new THREE.Group();
  group.position.copy(def.center);
  const heightAt = makeHeightFn(def);

  // mật độ lưới theo bán kính — đảo lớn cần nhiều đỉnh hơn
  const segs = Math.min(240, Math.max(110, Math.round(def.radius / 8)));
  const size = def.radius * 2.35;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cLow = new THREE.Color(def.palette.low);
  const cMid = new THREE.Color(def.palette.mid);
  const cHigh = new THREE.Color(def.palette.high);
  const cCliff = new THREE.Color(def.palette.cliff);
  const tmp = new THREE.Color();

  const grid = new Float32Array(pos.count); // cao độ đỉnh lưới — nguồn cho surfaceAt
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const h = heightAt(x, z);
    grid[i] = h;
    pos.setY(i, h);
    // màu theo độ cao + độ dốc
    const hn = Math.min(1, Math.max(0, h / (def.heightScale * 0.9)));
    if (hn < 0.45) tmp.copy(cLow).lerp(cMid, hn / 0.45);
    else tmp.copy(cMid).lerp(cHigh, (hn - 0.45) / 0.55);
    const eps = 1.5;
    const slope = Math.abs(heightAt(x + eps, z) - h) + Math.abs(heightAt(x, z + eps) - h);
    if (slope > 1.4) tmp.lerp(cCliff, Math.min(1, (slope - 1.4) / 2));
    colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const terrain = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
  terrain.receiveShadow = true;
  group.add(terrain);

  // mặt nước (nếu có)
  let water = null;
  if (def.water !== undefined) {
    const wg = new THREE.CircleGeometry(def.radius * 1.02, 48);
    const wm = new THREE.MeshPhongMaterial({
      color: def.water.color, transparent: true, opacity: def.water.opacity ?? 0.7,
      shininess: 120, specular: 0x88ccff
    });
    water = new THREE.Mesh(wg, wm);
    water.rotation.x = -Math.PI / 2;
    water.position.y = def.water.y;
    group.add(water);
    // vũng lava phát sáng dùng emissive
    if (def.water.lava) wm.emissive = new THREE.Color(def.water.color).multiplyScalar(0.55);
  }

  // nội suy theo đúng tam giác mesh (đường chéo anti b–d) — khớp mặt hiển thị,
  // hết cảnh cây/đá/nhân vật lún hoặc nổi trên sườn dốc
  const step = size / segs, half = size / 2, w = segs + 1;
  function surfaceAt(x, z) {
    const fx = Math.min(segs - 1e-6, Math.max(0, (x + half) / step));
    const fz = Math.min(segs - 1e-6, Math.max(0, (z + half) / step));
    const ix = Math.floor(fx), iz = Math.floor(fz);
    const tx = fx - ix, tz = fz - iz;
    const ha = grid[iz * w + ix], hb = grid[(iz + 1) * w + ix];
    const hc = grid[(iz + 1) * w + ix + 1], hd = grid[iz * w + ix + 1];
    if (tx + tz <= 1) return ha + (hd - ha) * tx + (hb - ha) * tz;
    return hc + (hb - hc) * (1 - tx) + (hd - hc) * (1 - tz);
  }

  return { group, heightAt: surfaceAt, surfaceAt, def, mesh: terrain, water };
}
