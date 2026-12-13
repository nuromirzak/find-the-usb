export const deck = { x: -20.028, y: 6.419, z: -8.068 }

// Match the visible mats, timber paths and travel lanes in campus/.
export function floorAt(x: number, y: number, z: number, area: string, stairs: boolean) {
  if (stairs) return Math.abs(x) > 3.38 && Math.abs(x) < 5.22 ? 'metal' : 'wood'
  if (['grounds', 'motor', 'blackbox', 'press'].includes(area)) return 'tile'
  if (['canteen', 'lounge', 'hub', 'family'].includes(area)) return 'carpet'
  if (area === 'pavilion') return Math.abs(x) < 1.65 ? 'stone' : 'wood'
  if (area === 'commons') return z < -24.7 ? 'carpet' : 'wood'
  if (area === 'library') return Math.abs(x + 20) < 6.95 && Math.abs(z + 25) < 5.05 ? 'carpet' : 'wood'
  if (['kitchen', 'suites', 'annex', 'capsule', 'vinyl'].includes(area)) return 'stone'
  return y > 5.4 ? 'carpet' : 'stone'
}

function emitter(name: string, x: number, y: number, z: number, level: number, interval: number) {
  return { name, position: { x, y, z }, level, interval, remaining: 0 }
}

export function emitters() {
  return [
    emitter('typing', 4.46, 1.21, 28.37, 0.77, 9),
    emitter('typing', -26, 0.8, -8.113, 0.73, 10),
    emitter('typing', -20, 0.8, -8.113, 0.67, 13),
    emitter('typing', 12.5, 6.22, -28.64, 0.74, 8),
    emitter('typing', 24.34, 6.22, -22.25, 0.61, 14),
    emitter('typing', 40, 6.22, -21, 0.6, 12),
    emitter('typing', -45, 6.22, 24, 0.64, 11),
    emitter('chair', 4.6, 5.5, -22, 0.26, 23),
    emitter('chair', -17, 0.12, -2, 0.28, 26),
    emitter('page', -23.1, 6.2, -29.45, 0.33, 22),
    emitter('steam', 16.283, 1.25, -5.27, 0.76, 15),
    emitter('coffee', -50.45, 1.09, 21.74, 0.49, 19),
    emitter('steam', 45, 1, 15.34, 0.59, 16),
    emitter('kettle', 42.762, 6.53, 12.139, 0.73, 18),
    emitter('kettle', -28.723, 6.52, 23.94, 0.52, 21),
    emitter('print', 22.61, 6.55, -5.277, 0.84, 13),
  ]
}
