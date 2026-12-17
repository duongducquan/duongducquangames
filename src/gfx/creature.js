import * as THREE from 'three';

// Dựng silhouette & hoạt ảnh riêng cho từng nhóm Quái & Boss khi chưa có GLB chuyên biệt.
// Giao diện đồng nhất với AnimView / GltfView: { group, play(name), update(dt) }.
export function buildCreature(kind = 'wolf', opts = {}) {
  const scale = opts.scale || 1;
  const color = new THREE.Color(opts.color || 0x8a4a3a);
  const eyeColor = opts.eyeColor || 0xffaa22;

  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.15 });
  const accentMat = new THREE.MeshStandardMaterial({ color: eyeColor, emissive: eyeColor, emissiveIntensity: 0.6 });
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xd8b04a, metalness: 0.55, roughness: 0.35 });

  const body = new THREE.Group();
  group.add(body);

  let anim = 'idle';
  let t = 0;

  if (kind === 'dragon') {
    // Băng Giao Long / Xà Phu Vương: thân uốn lượn + cánh + sừng rồng
    const segs = [];
    for (let i = 0; i < 6; i++) {
      const r = 0.34 - i * 0.04;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), bodyMat);
      seg.position.set(0, 1.35 + Math.sin(i * 0.6) * 0.25, 0.7 - i * 0.48);
      seg.castShadow = true;
      body.add(seg);
      segs.push(seg);
    }
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 6), hornMat);
    hornL.position.set(-0.2, 1.75, 0.75);
    hornL.rotation.z = 0.35;
    const hornR = hornL.clone();
    hornR.position.x = 0.2;
    hornR.rotation.z = -0.35;
    body.add(hornL, hornR);

    const wingGeo = new THREE.BoxGeometry(1.4, 0.04, 0.65);
    const wingL = new THREE.Mesh(wingGeo, accentMat);
    wingL.position.set(-0.85, 1.45, 0.15);
    const wingR = new THREE.Mesh(wingGeo, accentMat);
    wingR.position.set(0.85, 1.45, 0.15);
    body.add(wingL, wingR);

    body.userData = { segs, wingL, wingR };
  } else if (kind === 'qilin') {
    // Hỏa Kỳ Lân: thân thú lớn, bờm lửa & sừng vàng
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 1.35), bodyMat);
    torso.position.y = 0.95;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.55), bodyMat);
    head.position.set(0, 1.35, 0.78);
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.5, 6), hornMat);
    horn.position.set(0, 1.72, 0.88);
    horn.rotation.x = 0.3;
    const mane = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.75, 7), accentMat);
    mane.position.set(0, 1.35, 0.42);
    mane.rotation.x = -0.7;
    body.add(torso, head, horn, mane);

    const legs = [];
    for (const [lx, lz] of [[-0.28, 0.48], [0.28, 0.48], [-0.28, -0.48], [0.28, -0.48]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.7, 7), bodyMat);
      leg.position.set(lx, 0.35, lz);
      body.add(leg);
      legs.push(leg);
    }
    body.userData = { legs };
  } else if (kind === 'demon_lord' || kind === 'heaven_general') {
    // Ma Quân / Thiên Tướng: dáng cao lớn + giáp vai + vòng hào quang sau lưng
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.28, 1.15, 8), bodyMat);
    torso.position.y = 1.25;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), bodyMat);
    head.position.y = 2.02;
    const pauldronL = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 6), hornMat);
    pauldronL.position.set(-0.48, 1.75, 0);
    pauldronL.rotation.z = 0.6;
    const pauldronR = pauldronL.clone();
    pauldronR.position.x = 0.48;
    pauldronR.rotation.z = -0.6;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.045, 6, 20), accentMat);
    halo.position.set(0, 1.85, -0.35);
    body.add(torso, head, pauldronL, pauldronR, halo);
    body.userData = { halo };
  } else {
    // Quái thú 4 chân (Hoang Lang, Hỏa Hầu, Băng Sư...)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.95), bodyMat);
    torso.position.y = 0.62;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.4), bodyMat);
    head.position.set(0, 0.85, 0.58);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), accentMat);
    eyeL.position.set(-0.1, 0.9, 0.78);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.1;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.55, 6), bodyMat);
    tail.position.set(0, 0.72, -0.62);
    tail.rotation.x = -0.9;
    body.add(torso, head, eyeL, eyeR, tail);
    const legs = [];
    for (const [lx, lz] of [[-0.18, 0.34], [0.18, 0.34], [-0.18, -0.34], [0.18, -0.34]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.45, 6), bodyMat);
      leg.position.set(lx, 0.22, lz);
      body.add(leg);
      legs.push(leg);
    }
    body.userData = { legs };
  }

  return {
    group,
    play(name) {
      if (anim !== name) { anim = name; t = 0; }
    },
    update(dt) {
      t += dt;
      if (anim === 'die') {
        group.rotation.z = Math.min(Math.PI / 2, group.rotation.z + dt * 4);
        return;
      }
      group.rotation.z = 0;
      const ud = body.userData;
      if (ud.segs) {
        ud.segs.forEach((s, i) => { s.position.x = Math.sin(t * 4 + i * 0.7) * 0.18; });
        ud.wingL.rotation.z = Math.sin(t * 6) * 0.35;
        ud.wingR.rotation.z = -Math.sin(t * 6) * 0.35;
      }
      if (ud.halo) ud.halo.rotation.z += dt * 1.4;
      if (ud.legs) {
        const spd = anim === 'run' ? 12 : 3;
        const amp = anim === 'run' ? 0.45 : 0.05;
        ud.legs.forEach((lg, i) => {
          lg.rotation.x = Math.sin(t * spd + (i % 2 === 0 ? 0 : Math.PI)) * amp;
        });
      }
      if (anim === 'attack1' || anim === 'skill') {
        body.position.z = Math.sin(Math.min(1, t / 0.35) * Math.PI) * 0.35;
      } else {
        body.position.z = 0;
        body.position.y = Math.sin(t * 2.5) * 0.03;
      }
    }
  };
}
