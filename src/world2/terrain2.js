import * as THREE from 'three';

function hash2(x, z, seed) {
  const n = Math.sin(x * 127.1 + z * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function vnoise(x, z, seed) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, seed), b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed), d = hash2(ix + 1, iz + 1, seed);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}

function fbm(x, z, seed, octaves = 4) {
  let sum = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < octaves; i++) {
    sum += (vnoise(x * freq, z * freq, seed + i * 17) * 2 - 1) * amp;
    freq *= 2.05;
    amp *= 0.5;
  }
  return sum;
}

// Hàm độ cao địa hình riêng cho từng loại địa mạo của 10 khu vực Thế Giới 2
export function zoneHeightAt(def, lx, lz) {
  const r = def.radius;
  const dist = Math.hypot(lx, lz);
  const falloff = Math.max(0, 1 - Math.pow(dist / r, 2.2));
  const baseNoise = fbm(lx * 0.018, lz * 0.018, def.seed, 4);
  const detail = fbm(lx * 0.055, lz * 0.055, def.seed + 77, 3) * 0.28;

  let h = (baseNoise + detail) * def.heightScale * 0.42 * falloff;

  // Đường mòn tự nhiên nối vùng an toàn -> trung tâm -> cổng
  const trailMask = Math.exp(-Math.pow(lx / 14, 2));

  switch (def.type) {
    case 'coastal_valley': {
      // Thung lũng ven biển: phía nam (+z) thấp xuống biển, phía bắc (-z) nâng thành sườn núi môn phái
      const slope = Math.max(-2, (-lz / r) * 14);
      const river = Math.exp(-Math.pow((lx - Math.sin(lz * 0.04) * 18) / 9, 2)) * 3.5;
      h = (h * 0.55 + slope - river) * falloff + 1.4 * falloff - 1.2;
      break;
    }
    case 'cloud_mountain': {
      // Thanh Vân Sơn: đỉnh núi cao phía bắc, bậc thềm tự nhiên dẫn lên
      const peak = Math.exp(-Math.pow(Math.hypot(lx, lz + 55) / 75, 2)) * 36;
      h += peak * falloff + 3;
      break;
    }
    case 'canyon_swords': {
      // Kiếm Tiên Cốc: hẻm núi sâu ở giữa, hai bên vách đá dựng
      const canyon = (1 - Math.exp(-Math.pow(lx / 32, 2))) * 26;
      h = h * 0.6 + canyon * falloff;
      break;
    }
    case 'volcano_crater': {
      // Hỏa Diệm Sơn: vành miệng núi lửa cao + lòng chảo dung nham ở trung tâm
      const ring = Math.exp(-Math.pow((dist - 55) / 28, 2)) * 34;
      const crater = Math.exp(-Math.pow(dist / 26, 2)) * 18;
      h = h * 0.6 + (ring - crater) * falloff;
      break;
    }
    case 'glacial_valley': {
      // Băng Phách Cảnh: hồ đóng băng phẳng ở giữa, sườn băng dốc xung quanh
      const basin = Math.exp(-Math.pow(dist / 42, 2)) * 7;
      h = Math.max(-1.2, h * 0.8 + 4 - basin);
      break;
    }
    case 'archipelago_sea': {
      // Long Cung Hải Vực: quần đảo nhỏ & rạn đá nổi trên mặt biển
      h = h * 0.75 + Math.sin(lx * 0.04) * Math.cos(lz * 0.04) * 6 - 0.5;
      break;
    }
    case 'corrupted_badlands': {
      // Ma Vực: khe nứt sâu & gò đá lởm chởm
      const crack = Math.abs(fbm(lx * 0.05, lz * 0.05, def.seed + 9, 2)) < 0.07 ? -5.5 : 0;
      h = h * 0.85 + crack + 2;
      break;
    }
    case 'celestial_summit':
    case 'floating_realm': {
      // Thiên Cung & Thượng Giới: bậc thềm đá cổ & đỉnh nổi cao
      const plateau = Math.round((h + 6) / 4.5) * 4.5 * 0.35 + h * 0.65;
      h = plateau + 4 * falloff;
      break;
    }
    case 'ancient_ruin_layers': {
      // Bí Cảnh Cổ Tiên: tầng sân trũng khảo cổ
      const terrace = Math.exp(-Math.pow(dist / 50, 2)) * 5;
      h = h * 0.5 + 3 - terrace;
      break;
    }
  }

  // Làm êm nhẹ đường mòn chính để di chuyển không bị gập ghềnh quá mức
  h = h * (1 - trailMask * 0.35) + Math.max(0.5, h) * (trailMask * 0.35);
  return h;
}

export function buildZoneTerrainLOD(def) {
  const lod = new THREE.LOD();
  const size = def.radius * 2.25;
  const levels = [
    { segs: 96, dist: 0 },
    { segs: 40, dist: 160 }
  ];

  const cLow = new THREE.Color(def.palette.low);
  const cMid = new THREE.Color(def.palette.mid);
  const cHigh = new THREE.Color(def.palette.high);
  const cCliff = new THREE.Color(def.palette.cliff);
  const tmp = new THREE.Color();

  for (const lv of levels) {
    const geo = new THREE.PlaneGeometry(size, size, lv.segs, lv.segs);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      pos.setY(i, zoneHeightAt(def, x, z));
    }
    geo.computeVertexNormals();

    const norm = geo.attributes.normal;
    const cols = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const ny = norm.getY(i); // độ dốc (1 = phẳng, < 0.72 = vách đá)
      if (ny < 0.74) {
        tmp.copy(cCliff);
      } else if (y < 2.2) {
        tmp.copy(cLow).lerp(cMid, Math.max(0, y / 2.2));
      } else if (y < 18) {
        tmp.copy(cMid).lerp(cHigh, Math.min(1, (y - 2.2) / 15.8));
      } else {
        tmp.copy(cHigh);
      }
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.04
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    lod.addLevel(mesh, lv.dist);
  }

  return lod;
}
