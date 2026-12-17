import assert from 'node:assert/strict';
import { isTouchDevice } from '../src/core/device.js';

assert.equal(isTouchDevice({ maxTouchPoints: 1, coarsePointer: false, touchEvent: false }), true);
assert.equal(isTouchDevice({ maxTouchPoints: 0, coarsePointer: true, touchEvent: false }), true);
assert.equal(isTouchDevice({ maxTouchPoints: 0, coarsePointer: false, touchEvent: true }), true);
assert.equal(isTouchDevice({ maxTouchPoints: 0, coarsePointer: false, touchEvent: false }), false);

console.log('DEVICE SMOKE PASS');
