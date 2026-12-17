import assert from 'node:assert/strict';
import * as THREE from 'three';
import { World } from '../src/world/world.js';

const world = new World();
world.build(new THREE.Scene());

assert.equal(world.islands.size, 8, 'all eight existing cultivation islands are built');

for (const [key, island] of world.islands) {
  assert.deepEqual(
    island.group.position.toArray(),
    island.def.center.toArray(),
    `${key} terrain and local scenery are placed at the island world position`
  );
  assert.ok(island.group.children[0].material.color.isColor, `${key} terrain has a valid material color`);
  assert.ok(island.group.children[1].material.color.isColor, `${key} cliff has a valid material color`);
}

world.setVisibility('tantu');
assert.equal(world.islands.get('tantu').group.visible, true, 'current island is visible');
assert.equal(world.islands.get('thanhvan').group.visible, true, 'neighbor island is visible');

console.log('WORLD SMOKE PASS');
