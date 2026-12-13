export const tau = 2 * Math.PI

export function randomStream(seed: number) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}

export function unit(v: number) {
  return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0
}
