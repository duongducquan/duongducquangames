import assert from 'node:assert/strict';
import * as THREE from 'three';

globalThis.document = {
  createElement() {
    return {
      width: 0,
      height: 0,
      getContext() {
        return {
          createRadialGradient: () => ({ addColorStop() {} }),
          fillRect() {}
        };
      }
    };
  }
};

const { VFX } = await import('../src/gfx/vfx.js');

const scene = new THREE.Scene();
const vfx = new VFX(scene);
vfx.slash(new THREE.Vector3(0, 0, 0), 0, { life: 0.01 });

assert.equal(scene.children.length, 1, 'slash effect is added to the scene');
assert.doesNotThrow(() => vfx.update(0.02), 'expired slash effect is disposed without interrupting the game loop');
assert.equal(scene.children.length, 0, 'disposed slash mesh is removed from the scene');
assert.equal(vfx.effects.length, 0, 'expired effect is removed from the active list');

vfx.slash(new THREE.Vector3(0, 0, 0), 0);
vfx.clear();
assert.equal(scene.children.length, 0, 'clear removes active effect meshes from the scene');

console.log('VFX SMOKE PASS');
