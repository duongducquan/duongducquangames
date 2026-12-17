export function isTouchDevice({
  maxTouchPoints = globalThis.navigator?.maxTouchPoints ?? 0,
  coarsePointer = globalThis.matchMedia?.('(pointer: coarse)').matches ?? false,
  touchEvent = 'ontouchstart' in globalThis
} = {}) {
  return maxTouchPoints > 0 || coarsePointer || touchEvent;
}
