import * as THREE from 'three';

export const ISLAND_DEFS = [
  {
    key: 'tantu', name: 'Đảo Tân Thủ', levelRange: '1-3', reqRealm: 0, seed: 11,
    groundColor: 0x3b6e42, rockColor: 0x625a4c, skyTop: 0x1e4a7a, skyBot: 0x90c6e8, fog: 0x76a8c8,
    weatherPool: ['Nắng', 'Sương mù', 'Mưa'], sect: 'Thôn Linh Khê', secretRealm: 'Huyền Mộc Động',
    desc: 'Làng nhỏ thanh bình giữa rừng trúc, nơi các tu sĩ bước đầu cảm nhận linh khí thiên địa.'
  },
  {
    key: 'thanhvan', name: 'Thanh Vân Đảo', levelRange: '4-8', reqRealm: 0, seed: 23,
    groundColor: 0x2f6858, rockColor: 0x52616b, skyTop: 0x173a5e, skyBot: 0x82b8b2, fog: 0x6da19c,
    weatherPool: ['Sương mù', 'Nắng', 'Mưa'], sect: 'Thanh Vân Tông', secretRealm: 'Vân Vụ Cốc',
    desc: 'Tông môn sương mù quanh năm bao phủ, linh khí dồi dào thích hợp trúc cơ.'
  },
  {
    key: 'kiemtien', name: 'Kiếm Tiên Đảo', levelRange: '9-13', reqRealm: 1, seed: 37,
    groundColor: 0x4b5c49, rockColor: 0x6e737b, skyTop: 0x1d2d44, skyBot: 0x748cab, fog: 0x5f748f,
    weatherPool: ['Nắng', 'Bão', 'Sấm sét'], sect: 'Vạn Kiếm Các', secretRealm: 'Cổ Kiếm Trận',
    desc: 'Nơi kiếm khí xung thiên, tàn tích của những trận kiếm chiến thời thượng cổ.'
  },
  {
    key: 'hoadiem', name: 'Hỏa Diệm Sơn', levelRange: '14-18', reqRealm: 2, seed: 53,
    groundColor: 0x5a2d1e, rockColor: 0x2e1f1c, skyTop: 0x3b120e, skyBot: 0xc2542d, fog: 0x7d321c,
    weatherPool: ['Nắng', 'Bão', 'Sấm sét'], sect: 'Xích Diễm Điện', secretRealm: 'Dung Nham Uyên',
    desc: 'Núi lửa rực cháy với Hỏa Kỳ Lân trấn giữ hỏa mạch nghìn năm.'
  },
  {
    key: 'bangphach', name: 'Băng Phách Cung', levelRange: '19-23', reqRealm: 3, seed: 71,
    groundColor: 0x9ec4db, rockColor: 0x5c7c94, skyTop: 0x0e2a47, skyBot: 0xaad6f2, fog: 0x8dbad9,
    weatherPool: ['Tuyết', 'Sương mù', 'Bão'], sect: 'Hàn Băng Cung', secretRealm: 'Băng Tâm Hồ',
    desc: 'Thế giới băng giá vĩnh cửu, nơi Băng Giao ngủ say dưới lớp băng ngàn năm.'
  },
  {
    key: 'longcung', name: 'Đông Hải Long Cung', levelRange: '24-28', reqRealm: 4, seed: 89,
    groundColor: 0x215966, rockColor: 0x307378, skyTop: 0x092a36, skyBot: 0x3ba89e, fog: 0x2a7d7e,
    weatherPool: ['Mưa', 'Sương mù', 'Sấm sét'], sect: 'Thủy Tinh Cung', secretRealm: 'San Hô Bí Cảnh',
    desc: 'Cung điện san hô rực rỡ dưới ánh linh châu, do Xi Phu Vương cai quản.'
  },
  {
    key: 'mavuc', name: 'U Minh Ma Vực', levelRange: '29-33', reqRealm: 5, seed: 103,
    groundColor: 0x2d1e38, rockColor: 0x1c1424, skyTop: 0x140821, skyBot: 0x59266b, fog: 0x3b184a,
    weatherPool: ['Sấm sét', 'Bão', 'Sương mù'], sect: 'Huyết Ma Tông', secretRealm: 'Vạn Ma Quật',
    desc: 'Vùng đất hắc ám đầy ma khí, Ma Quân đang tụ tập lực lượng.'
  },
  {
    key: 'thiencung', name: 'Cửu Trùng Thiên Cung', levelRange: '34+', reqRealm: 6, seed: 131,
    groundColor: 0xc2b280, rockColor: 0x8a7433, skyTop: 0x241d42, skyBot: 0xf2d279, fog: 0xc7aa6b,
    weatherPool: ['Nắng', 'Sương mù', 'Sấm sét'], sect: 'Lăng Tiêu Bảo Điện', secretRealm: 'Thiên Đạo Đài',
    desc: 'Đỉnh cao tiên giới, nơi Thiên Tướng thử thách người sắp phi thăng thành tiên.'
  }
];

function hash2D(x, z, seed) {
  const n = Math.sin(x * 127.1 + z * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x, z, seed) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const a = hash2D(ix, iz, seed);
  const b = hash2D(ix + 1, iz, seed);
  const c = hash2D(ix, iz + 1, seed);
  const d = hash2D(ix + 1, iz + 1, seed);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}

export function islandHeightAt(def, x, z) {
  const dist = Math.hypot(x, z);
  const radius = 85;
  const edge = Math.max(0, 1 - Math.pow(dist / radius, 2.4));
  const n1 = smoothNoise(x * 0.035, z * 0.035, def.seed) * 9.5;
  const n2 = smoothNoise(x * 0.09, z * 0.09, def.seed + 5) * 3.2;
  // Keep center spawn plateau relatively flat
  const centerFlat = Math.min(1, Math.max(0.15, (dist - 8) / 18));
  return Math.max(-4, (n1 + n2) * edge * centerFlat + edge * 2.2 - 1.5);
}

export function makeIsland(def) {
  const group = new THREE.Group();
  const size = 180;
  const segs = 72;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = [];
  const cGround = new THREE.Color(def.groundColor);
  const cRock = new THREE.Color(def.rockColor);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = islandHeightAt(def, x, z);
    pos.setY(i, y);

    const mixT = Math.min(1, Math.max(0, (y - 3) / 8));
    tmp.copy(cGround).lerp(cRock, mixT);
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.06
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  group.add(mesh);

  // Surrounding spirit sea / cloud ring
  const seaGeo = new THREE.CircleGeometry(280, 48);
  seaGeo.rotateX(-Math.PI / 2);
  const seaMat = new THREE.MeshStandardMaterial({
    color: def.key === 'hoadiem' ? 0x992b11 : def.key === 'mavuc' ? 0x20102b : 0x1e4d6b,
    roughness: 0.35,
    metalness: 0.4,
    transparent: true,
    opacity: 0.86
  });
  const sea = new THREE.Mesh(seaGeo, seaMat);
  sea.position.y = -2.2;
  group.add(sea);

  return {
    group,
    def,
    heightAt: (x, z) => islandHeightAt(def, x, z)
  };
}
