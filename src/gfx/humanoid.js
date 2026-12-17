import * as THREE from 'three';

export function buildHumanoid(opts = {}) {
  const gender = opts.gender || 'nam';
  const robeColor = new THREE.Color(opts.robeColor || '#26466d');
  const skinColor = new THREE.Color(opts.skinColor || '#e7c3a1');
  const hairColor = new THREE.Color(opts.hairColor || '#1b1815');
  const weaponType = opts.weapon || 'sword';
  const scale = opts.scale || 1;

  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const robeMat = new THREE.MeshStandardMaterial({ color: robeColor, roughness: 0.72, metalness: 0.12 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd8b04a, roughness: 0.4, metalness: 0.65 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.78 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1a1510, roughness: 0.85 });

  // Root/Hips
  const hips = new THREE.Group();
  hips.position.y = 0.92;
  group.add(hips);

  // Torso
  const torso = new THREE.Group();
  hips.add(torso);
  const torsoGeo = new THREE.CylinderGeometry(gender === 'nu' ? 0.21 : 0.25, gender === 'nu' ? 0.18 : 0.21, 0.58, 10);
  const torsoMesh = new THREE.Mesh(torsoGeo, robeMat);
  torsoMesh.position.y = 0.29;
  torsoMesh.castShadow = true;
  torso.add(torsoMesh);

  // Gold belt
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 10), trimMat);
  belt.position.y = 0.05;
  torso.add(belt);

  // Robe skirt
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.34, 0.5, 10, 1, true), robeMat);
  skirt.material = robeMat.clone();
  skirt.material.side = THREE.DoubleSide;
  skirt.position.y = -0.22;
  hips.add(skirt);

  // Head
  const head = new THREE.Group();
  head.position.y = 0.64;
  torso.add(head);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), skinMat);
  headMesh.position.y = 0.14;
  headMesh.castShadow = true;
  head.add(headMesh);

  // Hair styles
  const hairStyle = opts.hair ?? 0;
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.195, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hairCap.position.y = 0.15;
  head.add(hairCap);

  if (hairStyle === 0 || hairStyle === 2) {
    // Topknot + crown
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), hairMat);
    bun.position.set(0, 0.35, -0.02);
    head.add(bun);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.015, 6, 12), trimMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 0.32, -0.02);
    head.add(crown);
  }
  if (hairStyle >= 1) {
    // Long flowing back hair
    const backHair = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.52, 8), hairMat);
    backHair.position.set(0, -0.05, -0.15);
    backHair.rotation.x = 0.25;
    head.add(backHair);
  }

  // Arms
  const armL = new THREE.Group();
  armL.position.set(-0.29, 0.52, 0);
  torso.add(armL);
  const armLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.52, 8), robeMat);
  armLMesh.position.y = -0.24;
  armLMesh.castShadow = true;
  armL.add(armLMesh);

  const armR = new THREE.Group();
  armR.position.set(0.29, 0.52, 0);
  torso.add(armR);
  const armRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.52, 8), robeMat);
  armRMesh.position.y = -0.24;
  armRMesh.castShadow = true;
  armR.add(armRMesh);

  // Weapon in right hand
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0, -0.48, 0.06);
  armR.add(weaponGroup);
  if (weaponType !== 'none') {
    const bladeMat = new THREE.MeshStandardMaterial({
      color: weaponType === 'staff' ? 0x62d2b4 : 0xdde8f5,
      emissive: weaponType === 'staff' ? 0x1e5c4e : 0x224466,
      metalness: 0.8,
      roughness: 0.2
    });
    if (weaponType === 'staff') {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 8), trimMat);
      pole.rotation.x = Math.PI / 2;
      pole.position.z = 0.3;
      weaponGroup.add(pole);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), bladeMat);
      orb.position.z = 1.05;
      weaponGroup.add(orb);
    } else if (weaponType === 'fan') {
      const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.04, 0.02, 8, 1, false, -0.9, 1.8), trimMat);
      fan.rotation.x = Math.PI / 2;
      fan.position.z = 0.24;
      weaponGroup.add(fan);
    } else {
      // Immortal Sword
      const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.04), trimMat);
      weaponGroup.add(hilt);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.018, 1.05), bladeMat);
      blade.position.z = 0.54;
      weaponGroup.add(blade);
    }
  }

  // Legs
  const legL = new THREE.Group();
  legL.position.set(-0.11, 0, 0);
  hips.add(legL);
  const legLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.88, 8), bootMat);
  legLMesh.position.y = -0.44;
  legL.add(legLMesh);

  const legR = new THREE.Group();
  legR.position.set(0.11, 0, 0);
  hips.add(legR);
  const legRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.88, 8), bootMat);
  legRMesh.position.y = -0.44;
  legR.add(legRMesh);

  // Procedural animation controller (AnimView)
  let currentAnim = 'idle';
  let animTime = 0;

  const view = {
    play(name) {
      if (currentAnim !== name) {
        currentAnim = name;
        animTime = 0;
      }
    },
    update(dt) {
      animTime += dt;
      // Reset
      hips.position.y = 0.92;
      torso.rotation.set(0, 0, 0);
      armL.rotation.set(0, 0, 0.12);
      armR.rotation.set(0, 0, -0.12);
      legL.rotation.set(0, 0, 0);
      legR.rotation.set(0, 0, 0);

      if (currentAnim === 'idle') {
        hips.position.y = 0.92 + Math.sin(animTime * 2.2) * 0.02;
        armL.rotation.x = Math.sin(animTime * 1.8) * 0.05;
        armR.rotation.x = -Math.sin(animTime * 1.8) * 0.05;
      } else if (currentAnim === 'walk' || currentAnim === 'run') {
        const spd = currentAnim === 'run' ? 11 : 7;
        const amp = currentAnim === 'run' ? 0.65 : 0.4;
        const s = Math.sin(animTime * spd);
        hips.position.y = 0.92 + Math.abs(Math.cos(animTime * spd)) * 0.06;
        torso.rotation.x = currentAnim === 'run' ? 0.18 : 0.06;
        legL.rotation.x = s * amp;
        legR.rotation.x = -s * amp;
        armL.rotation.x = -s * amp * 0.8;
        armR.rotation.x = s * amp * 0.6;
      } else if (currentAnim === 'attack') {
        const p = Math.min(1, animTime / 0.32);
        torso.rotation.y = Math.sin(p * Math.PI) * 0.65;
        armR.rotation.x = -1.6 + p * 2.2;
        armR.rotation.z = -0.35;
      } else if (currentAnim === 'skill') {
        const p = Math.min(1, animTime / 0.5);
        armL.rotation.x = -1.4 * Math.sin(p * Math.PI);
        armR.rotation.x = -1.4 * Math.sin(p * Math.PI);
        hips.position.y = 0.92 + Math.sin(p * Math.PI) * 0.25;
      } else if (currentAnim === 'fly' || currentAnim === 'mount') {
        hips.position.y = 0.98 + Math.sin(animTime * 3) * 0.05;
        torso.rotation.x = 0.12;
        armL.rotation.z = 0.38;
        armR.rotation.z = -0.38;
        legL.rotation.x = -0.25;
        legR.rotation.x = 0.2;
      } else if (currentAnim === 'meditate') {
        hips.position.y = 0.45 + Math.sin(animTime * 2) * 0.03;
        legL.rotation.x = -1.35;
        legR.rotation.x = -1.35;
        legL.rotation.z = 0.4;
        legR.rotation.z = -0.4;
        armL.rotation.x = -0.7;
        armR.rotation.x = -0.7;
      }
    }
  };

  return { group, bones: { hips, torso, head, armL, armR, legL, legR }, view };
}
