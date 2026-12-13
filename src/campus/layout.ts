import type { Area, Floor } from './kit.ts'

export const halfWidth = 57
export const halfDepth = 37.5
export const pavement = 9.53
export const pavementY = -0.032
export function outsideBuilding(x: number, z: number) {
  return Math.abs(x) > halfWidth || Math.abs(z) > halfDepth
}
export const beltSpeed = 0.83
export const mainStairs = { x: 0, w: 10.6, top: 8, foot: 21 }
export const stairs = [
  mainStairs,
  { x: -32, w: 2.62, top: -10, foot: 1 },
  { x: 32, w: 2.62, top: -10, foot: 1 },
]
export const columnX = [-54, -34.05, -9.15, 9.15, 34.05, 54]
export const columnZ = [-35.75, -14.08, 8, 34.93]
export function columnName(i: number, j: number) {
  return 'ABCDEF'[i] + (j + 1)
}
export const dividerX = [-5.22, -3.38, -1.22, 3.38, 5.22]

export function plot(
  id: string,
  name: string,
  level: Floor,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  landmark?: string,
  accent = 0xcc9a51,
): Area {
  return { id, name, level, x: (x1 + x0) * 0.5, z: (z1 + z0) * 0.5, w: x1 - x0, d: z1 - z0, landmark, accent }
}

// Locations are a reconstruction for the game. The actual room names and
// confirmed adjacencies are documented separately from inferred dimensions.
export const plots = [
  plot('reception', 'Reception', 0, -8, 8, 21, 36, 'beneath the rain of pendant lights', 0xe1b411),
  plot(
    'blackbox',
    'SmArt.Space',
    0,
    10,
    30,
    10,
    27,
    'inside the black theatre with the luminous ring',
    0x9f653f,
  ),
  plot('motor', 'Van Yard', 0, 34, 55, 10, 34, 'among the street food vans', 0xe05b25),
  plot('expo', 'Expo', 0, 10, 30, 29, 35, 'by the gallery plinths', 0xb16555),
  plot('american', 'American Space', 0, -30, -10, 10, 34, 'in the makers’ workshop', 0x396e88),
  plot('canteen', 'Canteen', 0, -55, -34, 10, 34, 'under the mosaic of coloured squares', 0x759a47),
  plot('lounge', 'Red Lounge', 0, -55, -34, -11, 6, 'among the red frames', 0xb53b2c),
  plot('hub', 'Impact Hub', 0, -30, -10, -11, 6, 'among the orange lamps and lime chairs', 0xd27a37),
  plot('plaza', 'Central Square', 0, -7, 7, -11, 6, undefined, 0xd6b36d),
  plot('grounds', 'Roast Café', 0, 10, 30, -11, 6, 'at the timber coffee portal', 0x997459),
  plot('play', 'Games Room', 0, 34, 55, -11, 6, 'where the billiard balls roll', 0x458369),
  plot('arena', 'Amphitheatre', 0, 34, 55, -35, -15, 'at the white seats and stepped benches', 0x56778f),
  plot('freedom', 'Freedom', 0, 10, 30, -35, -15, 'in the lecture hall with the green stage wall', 0x456c94),
  plot('pavilion', 'The Patio', 0, -7, 7, -35, -15, 'at the olive trees below the sun roof', 0x889653),
  plot('workshop', 'Project Lab', 0, -30, -10, -35, -15, 'among the architectural models', 0x4d8790),
  plot('family', 'Playhouse', 0, -55, -34, -35, -15, 'among the soft blocks and tents', 0xd48056),
  plot('suites', 'Mini Offices', 1, -55, -34, 10, 34, 'in the glass music offices', 0x40938e),
  plot('tropical', 'Canopy', 1, -30, -10, 10, 34, 'beneath the hanging garden', 0x669953),
  plot('studio', 'A-Studio', 1, -5, 5, 21, 27, undefined, 0xddb624),
  plot('demo', 'Demo Room', 1, -6, 6, 29, 36, undefined, 0x3063ac),
  plot('gym', 'Fitness', 1, 10, 30, 10, 34, 'at the treadmills', 0x86849f),
  plot('kitchen', 'Kitchen', 1, 34, 55, 10, 34, 'by the long kitchen island', 0x939a4d),
  plot('capsule', 'Phone Pods', 1, -55, -34, -11, 6, 'where the telephone booths line up', 0xb36490),
  plot('vinyl', 'Vinyl Club', 1, -30, -10, -11, 6, 'beneath the vinyl records', 0x408b97),
  plot('landing', 'Stair Hall', 1, -7, 7, -11, 6, undefined, 0xd6b36d),
  plot('press', 'Print Works', 1, 10, 30, -11, 6, 'at the plotters and paper rolls', 0x3f8893),
  plot('gallery', 'Design Studio', 1, 34, 55, -11, 6, 'by the swatch boards', 0x97624b),
  plot('archive', 'Quiet Wing', 1, -55, -34, -35, -15, 'beside the wall of document boxes', 0xa5947b),
  plot('library', 'Library', 1, -30, -10, -35, -15, 'under the pointed reading huts', 0x8c7c4d),
  plot('commons', 'Commons', 1, -7, 30, -35, -15, 'among the rainbow work houses', 0x399078),
  plot('annex', 'Brick Annex', 1, 34, 55, -35, -15, 'against the red brick and black frames', 0xb15f44),
]
export const areas = new Map(plots.map((a) => [a.id, a]))
export function roomAt(x: number, z: number, level: Floor) {
  return plots.find(
    (a) =>
      a.level === level && Math.abs(x - a.x) <= a.w * 0.5 + 0.12 && Math.abs(z - a.z) <= a.d * 0.5 + 0.12,
  )
}
