import * as THREE from 'three';

// Danh mục asset GLB & PBR cho Thế Giới 2 (đặt tại public/models/world2/ khi bổ sung asset ngoài).
// Ghi rõ trạng thái thực tế để không giả định có sẵn asset chưa cung cấp.
export const WORLD2_ASSET_REGISTRY = [
  { key: 'sect_gate', path: 'models/world2/arch/sect_gate.glb', zone: 'thanhvan2', trisBudget: 12000, status: 'missing_external_asset' },
  { key: 'palace_hall', path: 'models/world2/arch/palace_hall.glb', zone: 'thiencung2', trisBudget: 18000, status: 'missing_external_asset' },
  { key: 'stone_bridge', path: 'models/world2/arch/stone_bridge.glb', zone: 'thanhvan2', trisBudget: 5000, status: 'missing_external_asset' },
  { key: 'wooden_dock', path: 'models/world2/arch/wooden_dock.glb', zone: 'tantu2', trisBudget: 3500, status: 'missing_external_asset' },
  { key: 'ancient_ruin', path: 'models/world2/arch/ancient_ruin.glb', zone: 'bicanh2', trisBudget: 9000, status: 'missing_external_asset' },
  { key: 'forge_fortress', path: 'models/world2/arch/forge_fortress.glb', zone: 'hoadiem2', trisBudget: 14000, status: 'missing_external_asset' },
  { key: 'underwater_palace', path: 'models/world2/arch/underwater_palace.glb', zone: 'longcung2', trisBudget: 16000, status: 'missing_external_asset' },
  { key: 'bamboo_cluster', path: 'models/world2/nature/bamboo_cluster.glb', zone: 'tantu2', trisBudget: 1800, status: 'missing_external_asset' },
  { key: 'pine_snow', path: 'models/world2/nature/pine_snow.glb', zone: 'bangphach2', trisBudget: 2400, status: 'missing_external_asset' },
  { key: 'dead_tree', path: 'models/world2/nature/dead_tree.glb', zone: 'mavuc2', trisBudget: 2000, status: 'missing_external_asset' },
  { key: 'giant_sword', path: 'models/world2/props/giant_sword.glb', zone: 'kiemtien2', trisBudget: 3200, status: 'missing_external_asset' },
  { key: 'portal_gate', path: 'models/world2/props/portal_gate.glb', zone: 'all', trisBudget: 4000, status: 'missing_external_asset' }
];

export const PBR_MATERIALS = {
  weatheredStone: () => new THREE.MeshStandardMaterial({ color: 0x6e6a60, roughness: 0.92, metalness: 0.05 }),
  oldWood: () => new THREE.MeshStandardMaterial({ color: 0x5c432d, roughness: 0.88, metalness: 0.04 }),
  mossTile: () => new THREE.MeshStandardMaterial({ color: 0x3b4d44, roughness: 0.78, metalness: 0.12 }),
  bronze: () => new THREE.MeshStandardMaterial({ color: 0x8a6d3b, roughness: 0.42, metalness: 0.75 }),
  iceCrystal: () => new THREE.MeshStandardMaterial({ color: 0x9ed4ee, roughness: 0.18, metalness: 0.15, transparent: true, opacity: 0.82 })
};

export function makeZonePortal(colorHex = 0x2ec4b6) {
  const g = new THREE.Group();
  const stone = PBR_MATERIALS.weatheredStone();
  const bronze = PBR_MATERIALS.bronze();
  const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 4.6, 8), stone);
  pL.position.set(-1.9, 2.3, 0);
  const pR = pL.clone();
  pR.position.x = 1.9;
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.16, 8, 24, Math.PI), bronze);
  arch.position.y = 4.4;
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(1.65, 24),
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.48, side: THREE.DoubleSide })
  );
  disc.position.y = 2.4;
  g.add(pL, pR, arch, disc);
  g.userData.disc = disc;
  return g;
}

export function makeZoneLandmark(zoneType) {
  const g = new THREE.Group();
  const stone = PBR_MATERIALS.weatheredStone();
  const wood = PBR_MATERIALS.oldWood();
  const tile = PBR_MATERIALS.mossTile();
  const bronze = PBR_MATERIALS.bronze();

  if (zoneType === 'canyon_swords') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.6, 9.5, 0.18), bronze);
    blade.position.y = 4.2;
    blade.rotation.z = 0.18;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 0.45), stone);
    guard.position.y = 6.2;
    guard.rotation.z = 0.18;
    g.add(blade, guard);
    return { mesh: g, radius: 1.6, topY: 9 };
  }

  if (zoneType === 'glacial_valley') {
    for (let i = 0; i < 3; i++) {
      const cry = new THREE.Mesh(new THREE.OctahedronGeometry(1.4 - i * 0.25), PBR_MATERIALS.iceCrystal());
      cry.position.set((i - 1) * 1.1, 1.8 + i * 0.3, 0);
      cry.scale.y = 2.2;
      g.add(cry);
    }
    return { mesh: g, radius: 2.2, topY: 5 };
  }

  // Default: Kiến trúc đình/điện cổ (bệ đá + cột gỗ + mái ngói)
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.8, 7.2), stone);
  base.position.y = 0.4;
  base.receiveShadow = true;
  g.add(base);
  for (const [cx, cz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 3.8, 8), wood);
    col.position.set(cx, 2.7, cz);
    col.castShadow = true;
    g.add(col);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.4, 4), tile);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 5.6;
  roof.castShadow = true;
  g.add(roof);
  return { mesh: g, radius: 3.8, topY: 6.5 };
}

export function makeNatureCluster(zoneType, seed = 1) {
  const g = new THREE.Group();
  const stone = PBR_MATERIALS.weatheredStone();
  if (zoneType === 'corrupted_badlands' || zoneType === 'volcano_crater') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 3.2, 6), PBR_MATERIALS.oldWood());
    trunk.position.y = 1.6;
    trunk.rotation.z = ((seed % 5) - 2) * 0.08;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 0), stone);
    rock.position.set(0.8, 0.45, 0.4);
    g.add(trunk, rock);
    return { mesh: g, radius: 0.9 };
  }
  const leafColor = zoneType === 'glacial_valley' ? 0xc2dce8 : zoneType === 'coastal_valley' ? 0x45783a : 0x2f5a38;
  const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.85 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 2.6, 7), PBR_MATERIALS.oldWood());
  trunk.position.y = 1.3;
  trunk.castShadow = true;
  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.4, 7), leafMat);
  crown.position.y = 3.4;
  crown.castShadow = true;
  g.add(trunk, crown);
  return { mesh: g, radius: 0.8 };
}
