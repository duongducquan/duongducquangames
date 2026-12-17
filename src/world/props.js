import * as THREE from 'three';

export function makeTree(color = 0x2d6a3e) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.28, 2.4, 7),
    new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.9 })
  );
  trunk.position.y = 1.2;
  trunk.castShadow = true;
  g.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.4 - i * 0.3, 1.8, 7), leafMat);
    cone.position.y = 2.5 + i * 1.05;
    cone.castShadow = true;
    g.add(cone);
  }
  return g;
}

export function makeRock(color = 0x5c584f, scale = 1) {
  const mesh = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.1 * scale, 0),
    new THREE.MeshStandardMaterial({ color, roughness: 0.88 })
  );
  mesh.scale.set(1.2, 0.85, 1);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function makePagoda(accent = 0xd8b04a) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(6.5, 0.7, 6.5),
    new THREE.MeshStandardMaterial({ color: 0x4a4339, roughness: 0.85 })
  );
  base.position.y = 0.35;
  base.receiveShadow = true;
  g.add(base);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 3.6, 4.8),
    new THREE.MeshStandardMaterial({ color: 0x6b2c26, roughness: 0.75 })
  );
  body.position.y = 2.5;
  body.castShadow = true;
  g.add(body);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(4.8, 2.2, 4),
    new THREE.MeshStandardMaterial({ color: accent, roughness: 0.45, metalness: 0.4 })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 5.3;
  roof.castShadow = true;
  g.add(roof);
  return g;
}

export function makePortal(color = 0x2ec4b6) {
  const g = new THREE.Group();
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x3b352c, roughness: 0.7 });
  const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 4.2, 8), pillarMat);
  p1.position.set(-1.6, 2.1, 0);
  const p2 = p1.clone();
  p2.position.x = 1.6;
  g.add(p1, p2);

  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(1.7, 0.14, 8, 24, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xd8b04a, metalness: 0.6, roughness: 0.3 })
  );
  arch.position.y = 4.0;
  g.add(arch);

  const veil = new THREE.Mesh(
    new THREE.CircleGeometry(1.5, 20),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  veil.position.y = 2.3;
  g.add(veil);
  g.userData.veil = veil;
  return g;
}

export function makeHerb(color = 0x52e09b) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.07, 0.6, 6),
    new THREE.MeshStandardMaterial({ color: 0x339955 })
  );
  stem.position.y = 0.3;
  g.add(stem);
  const flower = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45 })
  );
  flower.position.y = 0.68;
  g.add(flower);
  return g;
}
