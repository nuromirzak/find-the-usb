import type { Zone, Surface } from './kit.ts'
import {
  potted,
  cup,
  bottles,
  reading,
  light,
  chair,
  round,
  bistro,
  trestle,
  cabinet,
} from './hospitality.ts'

const PI = Math.PI
const east = PI / 2
const west = -east
const both = [-1, 1]
const paprika = 0xca3825
const lemon = 0xf2c21e
const honey = 0xf59633
const ivory = 0xfbf2dc
const ink = 0x1d2025
const sage = 0x64aa9e
const forest = 0x215051
const rose = 0xd47877

function ring(
  s: Zone,
  mat: Surface,
  x: number,
  y: number,
  z: number,
  r: number,
  thickness: number,
  steps = 24,
) {
  for (let i = 0; i < steps; i++) {
    const a = (2 * PI * i) / steps,
      b = (2 * PI * (i + 1)) / steps
    s.beam(
      mat,
      x + r * Math.sin(a),
      y + r * Math.cos(a),
      z,
      x + r * Math.sin(b),
      y + r * Math.cos(b),
      z,
      thickness,
    )
  }
}

function fruit(s: Zone, x: number, y: number, z: number) {
  const b = s.local(x, y, z)
  b.shade(0, 0, 0.587, 0.578, 0.002)
  // A fallen mug meets the rim and the crown of fruit, even from the side.
  b.block(0, 0, 0.364, 0.223, 0.172)
  b.block(0, 0, 0.223, 0.364, 0.172)
  b.block(0, 0, 0.171, 0.171, 0.112, 0.172)
  b.cyl('ply', 0, 0.063, 0, 0.123, 0.125, 0.208)
  b.cyl('walnut', 0, 0.126, 0, 0.191, 0.004)
  // Space two rings independently so that stems and skins remain distinct.
  for (let i = 0; i < 8; i++) {
    const a = i < 5 ? (i * PI * 2) / 5 : PI / 5 + ((i - 5) * PI * 2) / 3,
      r = i < 5 ? 0.125 : 0.078
    const t = b.local(r * Math.sin(a), i < 5 ? 0.153 : i === 5 ? 0.254 : 0.27, r * Math.cos(a), a)
    t.block(0, 0, 0.089, 0.089, 0.105, -0.053)
    t.oval([0xab2e1a, honey, 0x9cae34][i % 3], 0, 0, 0, 0.13, 0.131, 0.127)
    t.box('walnut', 0, 0.065, 0, 0.009, 0.043, 0.008, 0, 0.29)
    t.oval(0x5f8136, 0.023, 0.071, 0, 0.054, 0.015, 0.026, 0, 0, 0.263)
  }
}

function tray(s: Zone, x: number, y: number, z: number) {
  const t = s.local(x, y, z, 0.164)
  t.block(0, 0, 0.5, 0.345, 0.027)
  t.block(-0.064, 0, 0.239, 0.232, 0.075, 0.027)
  t.block(0.185, 0.064, 0.084, 0.084, 0.1, 0.027)
  t.box('walnut', 0, 0.013, 0, 0.508, 0.026, 0.349)
  t.cyl(ivory, -0.064, 0.043, 0, 0.112, 0.041, 0.141)
  t.cyl(0xe6d0ac, -0.064, 0.064, 0, 0.109, 0.005)
  t.oval(honey, -0.062, 0.082, 0.029, 0.169, 0.064, 0.091, 0.154)
  for (let i = 0; i < 3; i++)
    t.oval(i === 2 ? paprika : 0x669e34, -0.115 + i * 0.046, 0.077, -0.044, 0.055, 0.038, 0.055)
  t.box('steel', 0.108, 0.035, 0, 0.013, 0.011, 0.213)
  t.oval('steel', 0.11, 0.039, -0.082, 0.048, 0.012, 0.069)
  cup(t, 0.185, 0.026, 0.064, forest)
}

// The yellow-and-ivory serving trailer, tiled wall and string-backed seating
// share one reference photograph. The pitch and connections are reconstructed.
function mobileStand(s: Zone) {
  s.block(0, 0, 4.896, 2.29, 2.598)
  s.shade(0, 0, 6.41, 3.682, 0.018, 0.84)
  s.box('metal', 0, 0.332, 0, 4.619, 0.263, 1.863)
  s.soft(lemon, 0, 0.737, 0, 4.884, 0.871, 2.34)
  s.soft(ivory, 0, 1.765, -0.085, 4.889, 1.492, 2.166)
  s.soft(ivory, 0, 2.348, 0, 4.833, 0.49, 2.321)
  for (const sign of both) {
    const wheel = s.local(-0.592, 0, sign * 1.129)
    wheel.cyl('ink', 0, 0.365, 0, 0.357, 0.263, 0.357, east)
    wheel.cyl('steel', 0, 0.365, sign * 0.142, 0.248, 0.043, 0.248, east)
    wheel.cyl('metal', 0, 0.365, sign * 0.168, 0.158, 0.019, 0.158, east)
    wheel.oval('steel', 0, 0.365, sign * 0.19, 0.154, 0.154, 0.072)
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 10,
        b = a + PI / 10
      wheel.beam(
        'steel',
        0.413 * Math.cos(a),
        0.365 + 0.413 * Math.sin(a),
        sign * 0.064,
        0.413 * Math.cos(b),
        0.365 + 0.413 * Math.sin(b),
        sign * 0.064,
        0.214,
        0.041,
      )
    }
    s.box('brass', 0, 1.095, sign * 1.16, 4.647, 0.026, 0.033)
    s.box('steel', 0, 0.351, sign * 1.13, 4.689, 0.062, 0.054)
    for (const end of both) {
      s.beam('metal', 1.98 * sign, 0.393, 0.945 * end, 2.07 * sign, 0.039, 1.04 * end, 0.073)
      s.box('metal', 2.07 * sign, 0.034, 1.04 * end, 0.163, 0.047, 0.161)
    }
  }
  // Rounded corner caps and a folded-up striped serving window.
  for (const x of [-1.965, 1.895]) s.soft(ivory, x, 1.669, 1.026, 0.922, 1.135, 0.248)
  s.box('ink', -0.036, 1.643, 1.023, 3.169, 1.153, 0.114)
  s.box(0x382e25, -0.036, 1.636, 1.108, 2.965, 1.002, 0.081)
  s.box('oak', -0.036, 1.517, 1.233, 2.938, 0.041, 0.222)
  const n = s.detail(16)
  for (let row = 0; row < 2; row++) {
    const y = 1.172 + row * 0.367
    for (let i = 0; i < 8; i++) {
      const x = -1.295 + i * 0.353
      const h = 0.214 + 0.065 * n.rand()
      n.box([ivory, 0x885532, 0xb45239][(i + row) % 3], x, y + h * 0.5, 1.215, 0.217, h, 0.104)
      n.box(0xffce77, x, y + h * 0.61, 1.269, 0.16, 0.08, 0.006)
    }
  }
  s.box('light', 0, 2.108, 1.144, 2.944, 0.042, 0.044)
  s.box(ivory, 0, 2.195, 1.654, 3.234, 0.08, 1.16, 0, 0.129)
  s.box(lemon, 0, 2.114, 2.22, 3.223, 0.072, 0.089)
  for (const x of [-1.49, 1.49]) s.pipe('metal', x, 1.482, 1.155, x, 2.098, 2.069, 0.016)
  s.box('steel', 0, 0.989, 1.481, 3.389, 0.096, 0.784)
  s.box('ply', 0, 1.049, 1.481, 3.415, 0.042, 0.798)
  s.block(0, 1.492, 3.384, 0.785, 0.147, 0.927)
  s.site('drawer', 0.706, 1.07, 1.618)
  tray(n, -0.706, 1.07, 1.634)
  bottles(n, -1.472, 1.07, 1.435, 3)
  // Clear vapor vent and chunky roof letters. Back side carries an order board.
  s.cyl('steel', -1.683, 2.674, 0, 0.153, 0.215)
  for (let i = 0; i < 4; i++) n.cyl('metal', -1.683, 2.609 + i * 0.044, 0, 0.166, 0.018)
  s.box('steel', 0.2, 2.628, 0.265, 2.952, 0.101, 0.151)
  s.box(ivory, 0.2, 2.92, 0.265, 2.64, 0.574, 0.092)
  for (const d of both) s.text('ZEST', 0.2, 2.924, 0.323 * d, 2.497, 0.545, ink, null, d > 0 ? 0 : PI)
  s.box('metal', 0.07, 1.715, -1.173, 2.292, 0.823, 0.076)
  s.text('CANTEEN', 0.07, 1.853, -1.221, 2.064, 0.284, ivory, null, PI)
  s.text('OPEN   /   07   TO   22', 0.07, 1.526, -1.221, 1.947, 0.114, lemon, null, PI, 0, 'mono')
  for (const side of both) {
    const end = s.local(2.439 * side, 0, 0, east * side)
    end.box('steel', 0, 1.62, 0, 1.354, 0.648, 0.023)
    end.box(ivory, 0, 1.62, 0.017, 1.29, 0.591, 0.024)
    end.box('metal', 0.509, 1.61, 0.041, 0.04, 0.153, 0.035)
    for (const x of [-0.758, 0, 0.758]) end.cyl(honey, x, 2.032, 0.019, 0.048, 0.043, 0.048, east)
    for (const x of [-0.846, 0.846]) end.cyl(paprika, x, 0.616, 0.014, 0.07, 0.049, 0.07, east)
  }
}

function squareFacade(s: Zone, columns: number, rows: number) {
  const size = 0.563,
    w = size * columns,
    h = size * rows
  s.wall(0xa9967a, 0, 0, w, 0.163, h)
  const colours = [0xdf3828, lemon, 0x8abba9, 0x64b3cc, 0x113e89, 0xf3721c]
  const sand = [0xd1c1a3, 0xd9c7a8, 0xe0ccb0, 0xd5c09c, 0xd1bd9e]
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const mat =
        s.rand() < 0.218
          ? colours[Math.floor(s.rand() * colours.length)]
          : sand[(i * 3 + j * 2) % sand.length]
      s.box(mat, size * (i - (columns - 1) * 0.5), size * (j + 0.5), 0.089, size - 0.012, size - 0.012, 0.042)
    }
}

function paintedColumn(s: Zone) {
  s.wall(0x4ac0ab, 0, 0, 0.673, 0.673, 3.542)
  s.box(0x1d78b3, 0, 0.608, 0, 0.68, 1.207, 0.68)
  for (const side of [0, east, PI, west]) {
    const q = s.local(0, 0, 0, side)
    q.prism(0x1d78b3, 0, 1.377, 0.341, 0.676, 0.387, 0.008)
    q.prism(0x32a4c1, 0, 0.986, 0.344, 0.676, 0.387, 0.006, 0, 0, PI)
  }
  s.box(0xdddcd3, 0, 2.831, 0.351, 0.184, 0.281, 0.057)
  s.box('light', 0, 2.831, 0.386, 0.146, 0.201, 0.016)
}

function ropeSeat(s: Zone, mat: number) {
  s.block(0, 0, 0.508, 0.532, 0.955)
  s.shade(0, 0, 0.822, 0.743)
  s.box(mat, 0, 0.487, 0, 0.511, 0.056, 0.49)
  s.box('metal', 0, 0.433, 0, 0.519, 0.052, 0.496)
  for (const side of both) {
    for (const k of both)
      s.beam('metal', side * 0.236, 0.013, k * 0.216, side * 0.208, 0.43, k * 0.195, 0.027)
    s.box('metal', 0, 0.191, side * 0.212, 0.443, 0.021, 0.025)
    s.beam(mat, side * 0.244, 0.941, -0.288, side * 0.245, 0.667, 0.246, 0.037)
    for (let i = 0; i < 6; i++) {
      const z = i * 0.087 - 0.218
      s.detail(16).beam(mat, side * 0.244, 0.49, z, side * 0.246, 0.797 - 0.54 * z, z, 0.02)
    }
  }
  s.box(mat, 0, 0.928, -0.268, 0.523, 0.035, 0.039)
  for (let i = 0; i < 9; i++) {
    const x = 0.058 * (i - 4)
    s.detail(16).beam(mat, x, 0.493, -0.23, x * 1.046, 0.918, -0.263, 0.024)
  }
}

function ropedTable(s: Zone, mat: number) {
  round(s, 'oak', 0.659, 0.777)
  for (let i = 0; i < 3; i++) {
    const q = s.local(0, 0, 0, (i * 2 * PI) / 3 + 0.17)
    ropeSeat(q.local(0, 0, -0.915, s.rand() * 0.183), mat)
  }
  const n = s.detail(13)
  n.plant(0, 0.777, 0.021, 0.407, 'stone')
  cup(n, -0.325, 0.777, -0.143, ivory, true)
}

function grille(s: Zone) {
  const r = 0.247,
    h = r * Math.sqrt(3)
  s.block(0, 0, 2.296, 0.055, 3.355)
  for (const side of both) s.box('metal', side * 1.142, 1.674, 0, 0.043, 3.348, 0.043)
  s.box('metal', 0, 3.333, 0, 2.315, 0.048, 0.047)
  for (let i = -3; i <= 3; i++)
    for (let j = 0; j < 7; j++) {
      const x = i * r * 1.5,
        y = h * (j + 0.73 + 0.5 * (i % 2 === 0 ? 1 : 0))
      const mesh = s.detail(21)
      mesh.beam('metal', x - r * 0.5, y - h * 0.5, 0, x + r * 0.5, y - h * 0.5, 0, 0.022)
      for (const side of both)
        mesh.beam('metal', x + side * r * 0.5, y - h * 0.5, 0, x + side * r, y, 0, 0.022)
      if (j === 6) mesh.beam('metal', x - r * 0.5, y + h * 0.5, 0, x + r * 0.5, y + h * 0.5, 0, 0.022)
    }
}

function bike(s: Zone, paint: number) {
  s.block(0, 0, 1.785, 0.422, 1.12)
  s.shade(0, 0, 2.438, 0.547)
  s.box('metal', -0.596, 0.044, 0, 0.507, 0.044, 0.445)
  for (const k of both) s.beam('steel', -0.771, 0.069, k * 0.181, -0.529, 0.341, k * 0.081, 0.035)
  const n = s.detail(14)
  for (const x of [-0.535, 0.535]) {
    ring(s, 'ink', x, 0.342, 0, 0.326, 0.046, 16)
    for (let i = 0; i < 5; i++) {
      const a = (i * PI) / 5,
        dx = 0.312 * Math.sin(a),
        dy = 0.312 * Math.cos(a)
      n.beam('steel', x - dx, 0.341 - dy, 0, x + dx, 0.341 + dy, 0, 0.009)
    }
    n.cyl('steel', x, 0.341, 0, 0.047, 0.131, 0.047, east)
  }
  for (const [x, y, u, v] of [
    [-0.535, 0.34, -0.094, 0.285],
    [-0.535, 0.34, -0.217, 0.754],
    [-0.094, 0.285, -0.217, 0.809],
    [-0.211, 0.71, 0.32, 0.796],
    [-0.094, 0.285, 0.357, 0.684],
    [0.535, 0.341, 0.248, 1.024],
  ])
    s.beam(paint, x, y, 0, u, v, 0, 0.036)
  s.oval('ink', -0.227, 0.834, 0, 0.296, 0.107, 0.177)
  s.pipe('metal', 0.248, 1.019, -0.27, 0.248, 1.019, 0.27, 0.021)
  n.cyl('steel', -0.094, 0.292, 0, 0.105, 0.034, 0.105, east)
  for (const d of both) n.box('ink', -0.094, 0.291 + 0.115 * d, d * 0.118, 0.097, 0.039, 0.136)
}

function dishes(s: Zone, x: number, y: number, z: number, count: number, radius: number) {
  const top = y + count * 0.026
  s.block(x, z, radius * 1.54, radius * 1.54, top - y, y)
  s.shade(x, z, radius * 3, radius * 3, y + 0.002, 0.55)
  for (let i = 0; i < count; i++) {
    const base = y + 0.026 * i
    s.cyl(0xd5cbbc, x, base + 0.003, z, radius * 0.61, 0.006)
    s.cyl(ivory, x, base + 0.016, z, radius * 0.68, 0.022, radius)
    s.cyl(0xece6d8, x, base + 0.027, z, radius, 0.004)
  }
  s.cyl(0x537873, x, top + 0.003, z, radius * 0.926, 0.002)
  s.cyl(ivory, x, top + 0.004, z, radius * 0.901, 0.002)
}

function soupCounter(s: Zone) {
  cabinet(s, 7.346, 0.942, 0xa94329, 'steel', 1.128)
  s.site('tote', 2.897, 0.942, 0.274)
  // Raised steel wells hold the food and support the ladles at the far lip.
  s.block(-1.192, -0.031, 4.29, 0.646, 0.09, 0.942)
  s.block(-1.176, 0.355, 4.708, 0.058, 0.452, 1.162)
  s.block(-1.176, 0.116, 4.83, 0.467, 0.071, 1.594)
  for (let i = 0; i < 5; i++) {
    const x = i * 0.876 - 2.944
    s.box('metal', x, 0.946, -0.031, 0.793, 0.021, 0.666)
    s.box('steel', x, 0.961, -0.031, 0.763, 0.039, 0.637)
    s.box([0xad592e, 0x8c8b32, 0xe9c48e, 0xb96a2c, 0x69803a][i], x, 0.99, -0.031, 0.709, 0.021, 0.567)
    const n = s.detail(13)
    for (const side of both) {
      n.box('steel', x + side * 0.367, 1, -0.031, 0.029, 0.055, 0.626)
      n.box('steel', x, 1, -0.031 + side * 0.298, 0.718, 0.055, 0.03)
    }
    const garnish: [number, number][] = [[0.195, -0.142]]
    for (let j = 0; j < 21; j++) {
      const a = s.rand(),
        b = s.rand(),
        angle = s.rand() * PI
      // Try a few offsets without changing the scene's seed when pieces touch.
      for (let attempt = 0; attempt < 8; attempt++) {
        const dx = (((a + attempt * 0.382) % 1) - 0.5) * 0.598
        const dz = (((b + attempt * 0.237) % 1) - 0.5) * 0.457 - 0.031
        if (garnish.some(([u, v], k) => Math.hypot(dx - u, dz - v) < (k ? 0.074 : 0.101))) continue
        garnish.push([dx, dz])
        if ((i + j) % 3 === 0) n.box(0xe38332, x + dx, 1.006, dz, 0.042, 0.036, 0.055, angle, 0.15)
        else n.oval(j % 2 ? 0xeabb88 : 0x93a84a, x + dx, 1.001, dz, 0.067, 0.047, 0.05, angle)
        break
      }
    }
    n.pipe('steel', x + 0.198, 1.01, -0.139, x + 0.154, 1.075, -0.478, 0.014)
    n.pipe('walnut', x + 0.169, 1.053, -0.363, x + 0.154, 1.075, -0.478, 0.023)
    n.oval('steel', x + 0.195, 1.014, -0.142, 0.095, 0.023, 0.11)
  }
  for (const x of [-3.516, 1.168]) s.box('metal', x, 1.289, 0.383, 0.052, 0.69, 0.054)
  s.box('glass', -1.176, 1.394, 0.356, 4.708, 0.464, 0.017, 0, -0.146)
  s.box('steel', -1.176, 1.629, 0.116, 4.83, 0.071, 0.467)
  s.box('light', -1.176, 1.588, 0.269, 4.531, 0.023, 0.052)
  dishes(s, 1.772, 0.942, 0.031, 7, 0.177)
}

export function canteen(s: Zone) {
  s.floor({ base: 'carpet', tint: 0xb6acb9 }, 0, 0, 20.724, 23.744)
  // Broken circles and patches of rust in the coloured courtyard floor.
  for (const [x, z, r, colour] of [
    [-4.552, 2.126, 4.682, 0x914743],
    [3.294, 0.052, 4.043, 0x994948],
    [1.967, 7.142, 2.885, 0x61798a],
    [5.197, 4.577, 1.753, 0x89403e],
  ]) {
    s.cyl(colour, x, 0.009 + 0.0008 * r, z, r, 0.007)
  }
  squareFacade(s.local(0, 0, -10.912), 33, 7)
  squareFacade(s.local(-9.216, 0, -7.507, east), 12, 7)
  s.box('ply', 0, 3.617, -7.85, 18.564, 0.288, 6.238)
  for (let i = 0; i < 33; i++) {
    const x = (i - 16) * 0.563
    s.box(
      [0xd6c2a5, lemon, 0xe24229, 0xd5c1ab, 0xd5c1ab, 0x448db7][i % 6],
      x,
      3.65,
      -4.727,
      0.554,
      0.563,
      0.055,
    )
    if (i % 4 === 0) s.box('light', x, 3.465, -7.852, 0.125, 0.036, 4.72)
  }
  for (const x of [-5.616, 5.616]) paintedColumn(s.local(x, 0, -5.19))
  for (const x of [-8.17, -6.431, -4.698, 5.953, 7.64]) {
    s.box('metal', x, 1.73, -10.751, 0.938, 2.978, 0.074)
    s.box(0x205660, x, 1.732, -10.707, 0.853, 2.849, 0.031)
    s.box('steel', x, 1.919, -10.673, 0.908, 0.063, 0.039)
  }
  s.box('metal', 1.226, 2.49, -10.683, 6.544, 1.282, 0.121)
  s.text('CANTEEN', 1.226, 2.684, -10.61, 5.049, 0.549, ivory)
  s.text(
    'SALADS     /     SOUP     /     PLATES',
    1.226,
    2.158,
    -10.61,
    4.748,
    0.219,
    lemon,
    null,
    0,
    0,
    'mono',
  )
  s.text('CANTEEN', 0, 2.199, -11.018, 6.878, 0.673, ink, null, PI)
  soupCounter(s.local(1.321, 0, -7.284))
  for (let i = 0; i < 3; i++) bike(s.local(-7.723 + i * 1.628, 0, -8.732, -0.838), [lemon, paprika, ivory][i])
  mobileStand(s.local(-5.952, 0, -0.261, 0.43))
  grille(s.local(-8.763, 0, 2.983, 0.329))
  grille(s.local(8.832, 0, -1.467, west))
  ropedTable(s.local(-0.224, 0, 0.034, 0.169), lemon)
  ropedTable(s.local(5.493, 0, 1.896, -0.683), paprika)
  const swing = s.local(-4.797, 0, 7.031, 0.431)
  ropedTable(swing, honey)
  swing.site('tin', 0.147, 0.777, 0.371, 0.292)
  const rail = s.local(6.923, 0, -3.339)
  trestle(rail, 3.24, 0.885, 'oak')
  rail.site('folder', 0.511, 0.885, 0.229)
  fruit(rail.detail(12), -0.84, 0.886, -0.027)
  const picnic = s.local(2.916, 0, 8.546)
  trestle(picnic, 5.697, 0.787, 'ply')
  picnic.site('radio', 1.369, 0.787, 0.19, 0.078)
  picnic.loose('mug', -2.421, 0.787, -0.134)
  rail.loose('mug', -1.342, 0.885, 0.123)
  rail.loose('paper', 0.944, 0.885, -0.129)
  picnic.site('case', -0.771, 0.787, 0.204)
  for (const side of both)
    for (const x of [-2.146, -0.731, 0.731, 2.146]) {
      if (side > 0 && x > -1 && x < 0) continue
      chair(picnic.local(x, 0, side * 0.805, side === 1 ? PI + 0.089 : 0.083), side > 0 ? 0x91354c : lemon)
    }
  tray(picnic.detail(12), 1.949, 0.787, -0.184)
  potted(s, -8.807, 8.146, 2.628, 0x393a38)
  potted(s, 8.158, -9.071, 2.171)
  potted(s, 7.951, 7.827, 2.367)
  potted(s, -3.173, 4.498, 1.381, 'metal')
  const post = s.local(8.973, 0, 3.294, -0.415)
  post.wall('ink', 0, 0, 1.207, 0.712, 3.786)
  for (const [i, label] of ['Tea', 'then', 'ideas'].entries())
    post.text(label, 0, 2.637 - 0.591 * i, 0.375, 1.052, 0.5, ivory, null, 0, 0, 'italic')
}

// ---- Red Lounge. Asymmetric luminous blocks and two red shelf frames. ----
const vermilion = 0xc52717
const coal = 0x171918

function marquee(s: Zone) {
  const span = 0.378
  for (const dir of both) {
    const w = s.local(dir * 1.567, 0, 0)
    for (let i = 0; i < 4; i++) {
      const x1 = (i - 2) * span,
        x2 = x1 + span,
        y1 = i % 2 ? 1.722 : 2.927,
        y2 = i % 2 ? 2.927 : 1.722
      w.beam('brass', x1, y1, 0, x2, y2, 0, 0.156, 0.169)
      if (dir === 1) w.beam('light', x1, y1, 0.051, x2, y2, 0.051, 0.141, 0.122)
      else
        for (let j = 0; j < 4; j++) {
          const t = (j + 0.5) / 4
          const x = x1 + t * (x2 - x1),
            y = y1 + t * (y2 - y1)
          w.cyl('bulb', x, y, 0.114, 0.062, 0.081, 0.062, east)
          w.glow(x, y, 0.181, 0.332, 0xffad3a, 0.373)
        }
    }
  }
  ring(s, vermilion, 0, 2.281, 0.036, 0.468, 0.141)
  ring(s, { base: 'bulb', tint: 0xff713a }, 0, 2.281, 0.107, 0.467, 0.049)
  for (const dir of both) s.glow(0.433 * dir, 2.316, 0.15, 0.788, 0xfb380a, 0.264)
}

function displayBlocks(s: Zone, dir: number) {
  // The joints, bright glass recesses and dark holes have a fixed silhouette.
  const columns = [8, 8, 9, 7, 6, 7, 6, 5, 4, 4]
  const size = 0.396
  for (let i = 0; i < columns.length; i++) {
    const top = columns[i]
    const px = i * size * dir
    for (let j = 0; j < top; j++) {
      const p = s.local(px, (j + 0.5) * size, 0)
      const light = (i * 7 + j * 3 + i * j) % 10 < 3
      if ((i * 3 + j * 7) % 13 === 3) continue
      const z = 0.055 + s.rand() * 0.067
      p.box({ base: 'stone', tint: 0xd4b496 }, 0, 0, z * 0.5, size - 0.009, size - 0.009, z)
      if (light) {
        p.box(dir === 1 ? 0xb0c8b2 : 0xd8d7c5, 0, 0, z, 0.346, 0.339, 0.019)
        p.box('bulb', 0, 0, z + 0.01, 0.244, 0.237, 0.014)
        p.oval('light', 0, 0, z + 0.025, 0.089, 0.092, 0.071)
        if (j % 2 === 0) p.glow(0, 0, z + 0.084, 0.69, 0xffcb7c, 0.277)
      }
    }
  }
}

function redFrame(s: Zone) {
  s.block(0, 0, 2.861, 0.509, 3.851)
  for (const y of [0.062, 3.838]) {
    for (const z of [-0.282, 0.282]) s.box(vermilion, 0, y, z, 2.904, 0.041, 0.042)
    for (let i = -4; i <= 4; i++) s.box(vermilion, i * 0.358, y, 0, 0.025, 0.032, 0.581)
  }
  for (const k of both) {
    for (const z of [-0.282, 0.282]) s.box(vermilion, 1.428 * k, 1.952, z, 0.049, 3.831, 0.049)
  }
  for (let i = -3; i <= 3; i++) s.box(vermilion, i * 0.358, 1.949, -0.267, 0.023, 3.774, 0.023)
  const n = s.detail(16)
  for (const [x, y, w] of [
    [-0.738, 0.691, 1.399],
    [0.522, 1.394, 1.737],
    [-0.886, 1.944, 1.076],
    [-0.545, 2.712, 1.771],
    [0.531, 3.254, 1.758],
  ]) {
    s.box('oak', x, y, 0, w, 0.048, 0.55)
    if (y === 1.394) {
      for (let i = 0; i < 4; i++) {
        const h = 0.209 + 0.117 * n.rand()
        n.box(
          [ink, ivory, paprika, forest][i],
          x + 0.225 + i * 0.077,
          y + 0.024 + h * 0.5,
          0,
          0.074,
          h,
          0.215,
        )
      }
    }
    if (y === 1.944 || y === 2.712) {
      n.cyl('brass', x, y + 0.104, 0.031, 0.088, 0.163, 0.121)
      n.cyl('metal', x, y + 0.192, 0.031, 0.118, 0.015)
    }
  }
}

function clubChair(s: Zone, colour: Surface) {
  s.block(0, 0, 0.806, 0.797, 1.071)
  s.shade(0, 0, 1.308, 1.251, 0.019, 0.526)
  for (const d of both) {
    for (const k of both) s.beam('walnut', 0.328 * d, 0.016, 0.335 * k, 0.229 * d, 0.417, 0.167 * k, 0.049)
    s.oval(colour, d * 0.321, 0.567, -0.014, 0.205, 0.396, 0.736, 0, -0.431)
  }
  s.oval(colour, 0, 0.448, 0, 0.826, 0.283, 0.848)
  s.oval(colour, 0, 0.795, -0.269, 0.819, 0.917, 0.219, 0, -0.297)
  s.oval('leather', 0, 0.544, 0.029, 0.667, 0.154, 0.636)
}

function lampCanopy(s: Zone) {
  for (let i = -6; i <= 6; i++) s.box('oak', i * 0.863, 3.745, 0, 0.046, 0.358, 5.239)
  for (let j = -3; j <= 3; j++) s.box('oak', 0, 3.745, j * 0.861, 10.411, 0.357, 0.048)
  for (let i = -6; i < 6; i++)
    for (let j = -3; j < 3; j++) {
      const cell = s.local((i + 0.5) * 0.863, 0, (j + 0.5) * 0.861)
      if ((i * 2 + j + 8) % 4 === 0) {
        cell.box('ply', 0, 3.918, 0, 0.866, 0.031, 0.861)
        cell.cyl('brass', 0, 3.839, 0, 0.045, 0.122)
        cell.oval('bulb', 0, 3.741, 0, 0.127, 0.156, 0.127)
        cell.glow(0, 3.672, 0, 0.691, 0xffb969, 0.21)
      }
      if ((i * 5 + j * 3 + 51) % 11 === 0) {
        const n = cell.detail(20)
        n.cyl('walnut', 0, 3.784, 0.226, 0.126, 0.221, 0.18)
        n.box('walnut', 0, 3.663, 0.297, 0.256, 0.046, 0.23)
        for (let k = 0; k < 3; k++) {
          const x = (k - 1) * 0.117
          const reach = 0.449 + n.rand() * 0.694
          n.beam(0x5b6633, x, 3.77, 0.334, x, 3.712 - reach, 0.144, 0.018)
          for (let m = 0; m < 7; m++) {
            const t = m / 7
            n.box(
              m % 2 ? 0x57733c : 0x345a2d,
              x + (m % 2 ? 0.036 : -0.036),
              3.739 - reach * t,
              0.336 - 0.184 * t,
              0.124,
              0.084,
              0.048,
              0.327,
              0.153,
              m % 2 ? 0.52 : -0.653,
            )
          }
        }
      }
    }
}

function loungeSeat(s: Zone, colour: number) {
  s.wall('walnut', 0, 0, 3.325, 0.836, 0.379)
  s.soft(colour, 0, 0.796, -0.338, 3.362, 0.876, 0.218, 0, -0.118)
  for (const d of both) {
    s.soft(colour, d * 0.775, 0.461, 0.035, 1.519, 0.177, 0.775)
    s.soft(colour, d * 1.607, 0.578, 0.003, 0.216, 0.524, 0.894)
  }
}

export function lounge(s: Zone) {
  s.floor({ base: 'carpet', tint: 0xb49974 }, 0, 0, 19.255, 16.035)
  for (let i = -17; i <= 17; i++) {
    const stripe = i % 4 === 0 ? 0x9c5339 : i % 3 === 0 ? 0x7a6558 : 0x504d4d
    s.box(stripe, i * 0.534, 0.012, 0, i % 4 === 0 ? 0.055 : 0.024, 0.004, 15.974)
  }
  s.wall(coal, 0, -7.748, 18.54, 0.189, 4.082)
  s.box(coal, 0, 4.052, -3.815, 18.54, 0.092, 7.91)
  s.text('RED   LOUNGE', 0, 2.186, -7.85, 6.528, 0.537, ivory, null, PI)
  for (const dir of both) {
    const wall = s.local(dir * 9.09, 0, -4.338, -dir * east)
    wall.wall(coal, 0, 0, 6.892, 0.194, 4.058)
    wall.box('walnut', 0, 0.186, 0.1, 6.91, 0.224, 0.062)
    displayBlocks(s.local(dir * 8.753, 0, -7.618), -dir)
    displayBlocks(wall.local(dir * 2.648, 0, 0.102), -dir)
    redFrame(s.local(dir * 3.448, 0, -5.733, -dir * 1.214))
    light(s, dir * 6.531, 2.252, -4.448, vermilion, 0.422, 4.011)
    clubChair(s.local(dir * 7.911, 0, -3.765, -dir * 0.973), { base: 'carpet', tint: 0xc5a695 })
    clubChair(s.local(dir * 5.177, 0, -3.794, dir * 0.814), 'leather')
    round(s.local(dir * 6.573, 0, -3.174), 'walnut', 0.554, 0.578)
    const shelf = s.local(dir * 6.688, 0, -6.676)
    cabinet(shelf, 2.856, 0.817, 'walnut', 'oak')
    shelf.site(dir < 0 ? 'drawer' : 'tote', -0.14, 0.817, 0.14)
    shelf.plant(0.943, 0.817, -0.017, 0.631, 'brass')
    cup(s.detail(13), dir * 6.515, 0.578, -3.078, ivory, true)
    potted(s, dir * 8.573, -1.457, 1.717, 0x392e2a)
  }
  marquee(s.local(0, 0, -7.511))
  loungeSeat(s.local(0, 0, -6.842), vermilion)
  for (const dir of both) clubChair(s.local(dir * 2.028, 0, -4.776, -dir * 1.567), 0xc78038)
  round(s.local(0, 0, -5.019), 'walnut', 0.731, 0.487)
  reading(s.detail(13), 0.251, 0.487, -4.833)
  s.site('album', -0.293, 0.487, -5.029, -0.218)
  lampCanopy(s.local(0, 0, 3.457))
  // Opposing banks of upholstered bleachers leave the upper shelf accessible.
  const platform = s.local(-1.474, 0, 3.736)
  platform.wall('ply', 0, 0, 6.79, 2.419, 0.408)
  platform.wall('ply', 0, 0, 6.765, 1.176, 0.791)
  for (const z of [-0.956, 0.956])
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 1.278
      platform.soft([vermilion, forest, honey, 0x773831, forest][i], x, 0.465, z, 0.918, 0.114, 0.492)
    }
  for (const x of [-2.637, 2.657]) {
    platform.block(x, 0, 1.265, 0.924, 0.533, 0.786)
    platform.box('ply', x, 1.027, 0, 1.265, 0.487, 0.924)
    platform.box('metal', x, 1.273, 0, 1.185, 0.079, 0.846)
    for (let i = 0; i < 3; i++) platform.plant(x + (i - 1) * 0.346, 1.292, 0, 0.658, 'ply')
  }
  platform.box(ivory, 0, 0.825, 0.918, 1.144, 0.068, 1.223)
  platform.beam('steel', 0, 0.473, 0.553, 0, 0.798, 1.313, 0.046)
  platform.block(0, 1.052, 1.144, 0.959, 0.086, 0.777)
  platform.site('case', 0, 0.859, 1.269)
  const high = s.local(6.865, 0, 3.637, west)
  trestle(high, 5.617, 0.912, 'walnut')
  high.site('radio', -1.358, 0.912, -0.218, PI)
  high.loose('mug', 1.761, 0.912, 0.153)
  high.loose('paper', 0.183, 0.912, -0.218)
  high.site('folder', -0.186, 0.912, 0.216)
  light(high, -1.694, 2.547, 0, vermilion, 0.368)
  light(high, 1.694, 2.547, 0, vermilion, 0.368)
  for (const x of [-2.148, -0.852, 0.823, 2.028]) {
    chair(high.local(x, 0, -0.849), 0xa56434)
    if (x > 1 || x < -1) chair(high.local(x, 0, 0.866, PI), 0x773831)
  }
  reading(high.detail(14), 1.147, 0.912, 0.065)
  bistro(s.local(-7.252, 0, 3.814, 0.268), 0xc28558, 3, 'walnut')
}

// ---- Kitchen. Three coloured pitched dining niches and a long work island. ----
function pitchedBooths(s: Zone) {
  const spacing = 2.863
  const colours = [0x304272, 0xcc321b, 0x17294a]
  s.wall(ivory, 0, -1.991, spacing * 4, 0.166, 3.623)
  s.box(ivory, 0, 3.265, -0.941, spacing * 4, 0.723, 2.027)
  s.text('KITCHEN', 0, 2.314, -2.086, 4.491, 0.593, ink, null, PI)
  for (const side of both) {
    s.wall(ivory, side * 1.751 * spacing, -0.955, spacing * 0.506, 2.051, 2.919)
    s.prism(ivory, side * 0.5 * spacing, 2.565, -0.943, spacing, 0.688, 2.031, 0, 0, PI)
    s.prism(ivory, side * 1.5 * spacing, 2.565, 0.068, spacing, 0.688, 0.035, 0, 0, PI)
  }
  for (let i = 0; i < 3; i++) {
    const b = s.local((i - 1) * spacing, 0, 0)
    const tint = colours[i]
    b.box(tint, 0, 1.124, -1.872, 2.792, 2.241, 0.084)
    b.prism(tint, 0, 2.561, -1.872, 2.792, 0.688, 0.082)
    for (const side of both) {
      b.wall(tint, side * 1.368, -0.91, 0.063, 1.911, 2.229)
      b.box(tint, side * 0.689, 2.528, -0.91, 1.554, 0.061, 1.908, 0, 0, -side * 0.449)
      b.box(ivory, side * 0.711, 2.563, 0.058, 1.624, 0.105, 0.056, 0, 0, -side * 0.449)
      b.wall('ply', side * 1.027, -0.903, 0.611, 1.792, 0.415)
      b.soft(tint, side * 1.021, 0.489, -0.883, 0.615, 0.173, 1.792)
      b.soft(tint, side * 1.259, 0.772, -0.877, 0.141, 0.904, 1.738, 0, 0, -side * 0.075)
      const n = b.detail(14)
      for (let j = 0; j < 8; j++)
        for (let k = 0; k < 3; k++)
          n.oval(
            0x262527,
            side * (1.187 - 0.013 * k),
            0.653 + 0.206 * k,
            -0.191 - 0.201 * j,
            0.026,
            0.028,
            0.027,
          )
      b.box(ivory, side * 1.414, 1.103, 0.052, 0.128, 2.284, 0.068)
    }
    b.block(0, -0.802, 1.067, 1.405, 0.762)
    b.box('metal', 0, 0.039, -0.916, 0.547, 0.072, 0.664)
    b.box('metal', 0, 0.392, -0.924, 0.117, 0.718, 0.117)
    b.box('white', 0, 0.728, -0.802, 1.072, 0.068, 1.401)
    light(b, 0, 1.548, -1.169, i === 1 ? 'white' : 'metal', 0.148, 2.824)
    if (i === 1) b.site('case', 0, 0.762, -0.343)
    else tray(b.detail(14), 0.096, 0.762, -0.581)
    b.box('white', 0, 1.083, -1.811, 0.345, 0.14, 0.031)
    for (const k of both) b.cyl('metal', 0.082 * k, 1.083, -1.791, 0.049, 0.017, 0.049, east)
  }
  for (let i = 0; i < 7; i++) {
    const z = 1.151 + (i % 2) * 1.223
    const y = 3.532 + 0.161 * Math.sin(i)
    s.cyl([0x8c3475, 0xe04f19, 0xeaba21, 0x625598][i % 4], i * 1.42 - 4.26, y, z, 0.886, 0.132)
    if (i % 2 === 0) {
      s.cyl('metal', i * 1.42 - 4.26, y - 0.156, z, 0.319, 0.259)
      s.cyl('light', i * 1.42 - 4.26, y - 0.294, z, 0.292, 0.025)
    }
  }
}

function sink(s: Zone) {
  s.box('steel', 0, 0.009, 0, 1.337, 0.023, 0.686)
  s.box('metal', -0.187, 0.023, 0, 0.832, 0.014, 0.563)
  s.box(0x53565a, -0.187, 0.032, 0, 0.789, 0.005, 0.526)
  s.cyl('steel', -0.241, 0.038, 0, 0.073, 0.007)
  s.cyl('ink', -0.241, 0.043, 0, 0.042, 0.005)
  for (let i = 0; i < 8; i++) s.box(0x777e85, 0.431, 0.023, -0.224 + i * 0.064, 0.352, 0.021, 0.019)
  s.cyl('steel', -0.22, 0.206, -0.309, 0.031, 0.379)
  s.pipe('steel', -0.22, 0.395, -0.309, -0.22, 0.419, -0.251, 0.032)
  s.pipe('steel', -0.22, 0.419, -0.251, -0.22, 0.421, -0.048, 0.032)
  s.pipe('steel', -0.22, 0.421, -0.048, -0.22, 0.354, -0.023, 0.031)
  s.cyl('metal', -0.22, 0.337, -0.022, 0.031, 0.05)
  s.box('steel', -0.129, 0.149, -0.308, 0.164, 0.021, 0.048)
  const soap = s.local(-0.541, 0.023, -0.298)
  soap.cyl(0x397e76, 0, 0.084, 0, 0.062, 0.171, 0.051)
  soap.cyl('metal', 0, 0.184, 0, 0.024, 0.061)
  soap.box('metal', 0, 0.223, 0.036, 0.024, 0.024, 0.123)
  soap.box(ivory, 0, 0.095, 0.057, 0.063, 0.086, 0.004)
}

function microwave(s: Zone, screen: string) {
  s.block(0, 0.015, 0.812, 0.581, 0.461)
  s.box('ink', 0, 0.006, 0, 0.69, 0.042, 0.375)
  s.soft('steel', 0, 0.242, 0, 0.822, 0.443, 0.564)
  s.box(0x151b1f, -0.08, 0.239, 0.286, 0.618, 0.386, 0.019)
  s.box(0x384147, -0.078, 0.241, 0.296, 0.492, 0.273, 0.015)
  const n = s.detail(7)
  n.box(0x1e2527, -0.078, 0.241, 0.304, 0.45, 0.233, 0.005)
  n.box(0x555b5e, -0.078, 0.144, 0.308, 0.36, 0.014, 0.005)
  for (let i = 0; i < 9; i++) n.box(ink, 0.33 - i * 0.029, 0.465, -0.14, 0.015, 0.003, 0.126)
  for (let i = 0; i < 13; i++) n.box(0x333a3e, -0.078, 0.15 + i * 0.015, 0.312, 0.436, 0.004, 0.005)
  s.box('steel', 0.188, 0.244, 0.311, 0.027, 0.287, 0.033)
  s.box('ink', 0.311, 0.349, 0.286, 0.142, 0.073, 0.011)
  s.text(screen, 0.311, 0.352, 0.298, 0.132, 0.052, 0x75e6c4, null, 0, 0, 'mono')
  for (let i = 0; i < 2; i++) s.cyl('metal', 0.311, 0.118 + 0.12 * i, 0.305, 0.045, 0.039, 0.045, east)
}

function cooler(s: Zone) {
  s.wall('metal', 0, 0, 1.376, 1.013, 2.38)
  s.shade(0, 0, 2.262, 1.77)
  for (const side of both) {
    s.soft('steel', 0.337 * side, 1.166, 0.511, 0.652, 2.151, 0.147)
    s.box('metal', 0.102 * side, 1.367, 0.606, 0.029, 0.722, 0.056)
    for (const y of [1.023, 1.707]) s.box('metal', 0.102 * side, y, 0.573, 0.031, 0.051, 0.058)
    s.box('ink', 0.342 * side, 0.739, 0.584, 0.633, 0.023, 0.024)
  }
  const n = s.detail(14)
  for (let i = 0; i < 12; i++) n.box('ink', i * 0.096 - 0.53, 2.291, 0.512, 0.059, 0.088, 0.039)
  const magnets = [rose, ivory, lemon, sage]
  for (let i = 0; i < 4; i++) {
    const x = i % 2 === 0 ? -0.369 : 0.369
    const y = 1.263 + i * 0.222
    n.box(magnets[i], x, y, 0.594, 0.182, 0.211, 0.008, 0, 0, 0.114 - 0.25 * s.rand())
    n.cyl(paprika, x + 0.011, y + 0.087, 0.608, 0.018, 0.023, 0.018, east)
    n.box(ink, x, y + 0.019, 0.6, 0.133, 0.009, 0.004)
    n.box(ink, x - 0.017, y - 0.027, 0.6, 0.085, 0.009, 0.004)
  }
}

function backKitchen(s: Zone) {
  s.wall(0xbfc7c4, 0, -0.916, 13.516, 0.244, 3.518)
  s.text('KITCHEN', 0, 2.167, -1.051, 5.086, 0.744, forest, null, PI)
  s.text('LEVEL   02', 0, 1.492, -1.051, 2.453, 0.238, forest, null, PI, 0, 'mono')
  for (const side of both) cooler(s.local(side * 5.803, 0, -0.197))
  cabinet(s, 9.729, 0.894, 'walnut', 'stone', 1.466)
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.878
    s.box('walnut', x, 2.335, -0.464, 0.857, 1.149, 0.587)
    s.box('brass', x, 1.859, -0.141, 0.326, 0.029, 0.072)
  }
  s.box('light', 0, 1.741, -0.302, 9.484, 0.037, 0.094)
  s.box('oak', 0, 2.946, -0.437, 9.785, 0.069, 0.736)
  s.detail(16).plant(-4.293, 0.894, 0.257, 0.663, ivory)
  microwave(s.local(3.571, 0.894, 0.043), '12:03')
  microwave(s.local(2.571, 0.894, 0.043), '12:03')
  sink(s.local(-1.022, 0.894, 0.236))
  const n = s.detail(13)
  bottles(n, -3.485, 0.894, -0.149, 8)
  dishes(n, 0.468, 0.894, 0.093, 6, 0.149)
  s.site('tote', 1.408, 0.894, 0.476)
}

function island(s: Zone) {
  cabinet(s, 9.593, 0.961, forest, 'ply', 1.853)
  s.box('stone', 0, 0.951, 0, 9.742, 0.066, 1.917)
  s.box('brass', 0, 0.87, 0.941, 9.524, 0.034, 0.049)
  s.box('bulb', 0, 0.173, 0.921, 9.341, 0.021, 0.031)
  sink(s.local(-1.782, 0.984, 0.416))
  s.block(0, 0, 9.742, 1.917, 0.023, 0.961)
  s.site('tin', -1.018, 0.984, -0.678, PI)
  s.loose('mug', -0.623, 0.984, 0.622, 0.12)
  s.loose('mug', 4.512, 0.984, 0.578, 0.2)
  s.site('drawer', 2.296, 0.984, 0.721)
  const n = s.detail(14)
  fruit(n, 3.713, 0.984, 0.328)
  n.plant(-4.314, 0.984, -0.372, 0.832, ivory)
  for (let i = 0; i < 3; i++) {
    const tray = n.local(-3.416 + i * 0.223, 0.984, 0.43)
    tray.cyl(ivory, 0, 0.123, 0, 0.091, 0.248)
    tray.cyl('walnut', 0, 0.263, 0, 0.096, 0.034)
    tray.cyl('brass', 0, 0.286, 0, 0.026, 0.035)
  }
  n.box('oak', 0.396, 0.999, 0.266, 1.063, 0.03, 0.678)
  n.box('oak', 0.992, 0.999, 0.266, 0.18, 0.03, 0.17)
  n.cyl(0x754323, 0.92, 1.017, 0.266, 0.024, 0.005)
  for (let i = 0; i < 3; i++) n.oval(i ? 0xca482c : honey, 0.342 + i * 0.14, 1.081, 0.242, 0.134, 0.145, 0.13)
  for (let i = 0; i < 6; i++) cup(n, 1.303 + i * 0.273, 0.984, -0.67, ivory)
  // Rack of suspended copper pans under the herb shelf.
  s.box('metal', 0, 2.827, 0, 9.517, 0.078, 1.576)
  s.box('oak', 0, 2.888, 0, 9.442, 0.068, 1.501)
  for (const side of both) {
    for (const edge of both)
      s.beam('metal', side * 4.366, 2.799, edge * 0.696, side * 4.366, 4.114, edge * 0.696, 0.048)
    s.box('light', 0, 2.781, 0.608 * side, 9.145, 0.021, 0.103)
    s.box('brass', 0, 2.732, 0.131 * side, 8.892, 0.033, 0.033)
  }
  for (let i = 0; i < 5; i++) {
    const x = i * 0.522 - 1.068
    const pan = s.local(x, 2.329, -0.146, 0.14 + i * 0.182)
    pan.box('brass', 0, 0.249, 0, 0.045, 0.348, 0.04)
    pan.cyl(0xad6038, 0, 0, 0, 0.188, 0.086, 0.208, east)
    pan.cyl('metal', 0, 0, 0.049, 0.172, 0.015, 0.172, east)
    pan.cyl(0xce7745, 0, 0, -0.046, 0.12, 0.011, 0.12, east)
  }
  for (const x of [-4, -2.883, -1.783, 1.812, 2.977, 4.026]) s.plant(x, 2.923, 0.173, 0.661, 'walnut')
}

export function kitchen(s: Zone) {
  s.floor('stone', -0.054, -0.072, 20.726, 23.526)
  backKitchen(s.local(-1.738, 0, -9.861))
  pitchedBooths(s.local(7.576, 0, -0.492, west))
  island(s.local(-1.769, 0, -2.665))
  for (let i = 0; i < 4; i++) {
    const x = -5.477 + 1.436 * i
    const stool = s.local(x, 0, -1.138)
    stool.shade(0, 0, 0.948, 0.901)
    stool.block(0, 0, 0.421, 0.429, 0.664)
    stool.cyl('metal', 0, 0.037, 0, 0.227, 0.051)
    stool.cyl('metal', 0, 0.334, 0, 0.043, 0.606)
    stool.cyl('walnut', 0, 0.639, 0, 0.217, 0.068)
    stool.box('steel', 0, 0.239, -0.087, 0.354, 0.024, 0.069)
  }
  const communal = s.local(-2.747, 0, 6.816)
  trestle(communal, 6.174, 0.784, ivory)
  communal.site('radio', -2.767, 0.784, 0.057, -PI / 2)
  communal.loose('mug', 0.947, 0.784, -0.109)
  communal.site('folder', 0.018, 0.784, 0.222)
  for (let i = 0; i < 5; i++) {
    const x = i * 1.186 - 2.372
    for (const k of both) {
      if (i === 2 && k > 0) continue
      chair(communal.local(x, 0, k * 0.827, k > 0 ? PI + 0.023 : 0.076), 0x5c3730)
    }
    if (i % 2 === 0) light(communal, x, 2.347, 0, 'metal', 0.292)
  }
  tray(communal.detail(12), -1.561, 0.784, -0.217)
  fruit(communal.detail(12), 2.305, 0.784, 0.044)
  bistro(s.local(4.447, 0, 8.262, 0.419), 0x6c3930, 4, 'white')
  bistro(s.local(-7.835, 0, 2.419, -0.228), 0x64322a, 3, 'white')
  bistro(s.local(3.624, 0, 2.189, 0.172), 0x64322a, 3, 'white')
  potted(s, 7.571, -8.797, 2.331, 'steel')
  potted(s, 8.834, 8.911, 1.971, 'steel')
  potted(s, -8.274, 9.407, 2.036, 'stone')
}

// ---- Playhouse. A play mat, timber tents, a railway and a craft table. ----
const powder = 0x70a4bf
const coral = 0xe37c57
const plum = 0x99658b
const toys = [coral, sage, lemon, powder, plum, ivory]

function foamCube(s: Zone, x: number, y: number, z: number, size: number, colour: number, letter: string) {
  const b = s.local(x, y, z, 0.232 * s.rand() - 0.116)
  b.soft(colour, 0, size * 0.5, 0, size, size, size)
  for (const yaw of [0, east, PI, west]) {
    const face = b.local(0, 0, 0, yaw)
    face.text(letter, 0, size * 0.5, size * 0.502, size * 0.693, size * 0.742, ivory)
  }
}

function buntings(s: Zone) {
  const span = 16.664
  const h = (x: number) => 3.162 + 0.822 * (x / (span * 0.5)) ** 2
  for (const side of both) {
    s.cyl('oak', side * span * 0.5, 2, 0, 0.054, 4)
    s.cyl('walnut', side * span * 0.5, 0.08, 0, 0.242, 0.16)
    s.block(side * span * 0.5, 0, 0.276, 0.273, 4.026)
  }
  for (let i = 0; i < 28; i++) {
    const x = span * (i / 28 - 0.5),
      x2 = x + span / 28
    const y = (h(x) + h(x2)) * 0.5
    s.beam('walnut', x, h(x), 0, x2, h(x2), 0, 0.019)
    s.prism(
      toys[i % 6],
      (x + x2) * 0.5,
      y - 0.172,
      0,
      0.376,
      0.377,
      0.024,
      0.086 * s.rand(),
      0,
      PI + (h(x2) - h(x)) / 0.61,
    )
  }
}

function tent(s: Zone, width: number, height: number, stripe: number, search: boolean) {
  const half = width * 0.5
  const angle = Math.atan2(height, half)
  const length = Math.hypot(half, height)
  const zBack = -1.772
  s.prism(ivory, 0, height * 0.5, zBack, width, height, 0.072)
  s.block(0, zBack, width, 0.059, height)
  s.box('oak', 0, height, 0, 0.093, 0.093, 3.893)
  s.floor({ base: 'carpet', tint: 0x8c7881 }, 0, 0, width - 0.117, 3.566, 0.014)
  for (const d of both) {
    for (let j = 0; j < 8; j++) {
      s.box(
        j % 2 ? stripe : ivory,
        d * half * 0.5,
        height * 0.5,
        (j - 3.5) * 0.439,
        length,
        0.058,
        0.439,
        0,
        0,
        -d * angle,
      )
    }
    for (const z of [-1.766, 1.766])
      s.beam('oak', d * half, 0.015, z, -d * half * 0.075, height * 1.075, z, 0.108)
    s.box('oak', half * d, 0.093, 0, 0.098, 0.186, 3.661)
    // Six stepped slices closely follow the sloping walls at head height.
    // The opening stays tall enough for a full-height approach to the tote.
    for (let i = 0; i < 6; i++) {
      const y = (height * i) / 6
      s.block(d * half * (1 - (i + 0.5) / 6), 0, half / 6 + 0.018, 3.61, height / 6 + 0.009, y)
    }
    s.shade(d * half, 0, 0.543, 4.456)
    const pillow = s.local(d * 0.663, 0.089, -0.432, d * 0.259)
    pillow.soft(d === 1 ? lemon : powder, 0, 0.046, 0, 0.425, 0.248, 0.543)
    pillow.soft(d === 1 ? sage : coral, 0, 0.303, -0.081, 0.461, 0.254, 0.541, 0, -0.068, d * 0.01)
    s.block(d * 0.679, -0.438, 0.429, 0.716, 0.476)
  }
  light(s, 0, height - 0.486, -0.239, 'brass', 0.163, height)
  const sky = s.detail(14)
  sky.cyl(honey, -0.188, 1.891, zBack + 0.042, 0.172, 0.018, 0.172, east)
  sky.cyl(ivory, -0.121, 1.944, zBack + 0.055, 0.151, 0.016, 0.151, east)
  for (const [x, y] of [
    [0.204, 1.855],
    [0.461, 1.495],
    [-0.511, 1.324],
    [0, 2.243],
    [0.167, 1.556],
    [-0.242, 1.571],
  ]) {
    sky.box(powder, x, y, zBack + 0.041, 0.031, 0.124, 0.012)
    sky.box(powder, x, y, zBack + 0.041, 0.121, 0.033, 0.013)
  }
  for (let i = 0; i < 7; i++) {
    const k = i - 3,
      x = k * half * 0.23,
      y = height * (1 - 0.23 * Math.abs(k))
    s.oval('bulb', x, y, 1.823, 0.106, 0.112, 0.093)
    if (i % 2 === 1) s.glow(x, y, 1.884, 0.425, 0xffb258, 0.193)
  }
  if (search) {
    const c = s.local(0, 0, -1.251)
    cabinet(c, 0.931, 0.724, 'ply', 'oak', 0.627)
    c.site('tote', 0, 0.724, 0.068)
  } else {
    round(s.local(0, 0, -1.091), 'ply', 0.411, 0.441)
    reading(s.detail(11), 0.017, 0.441, -1.025)
  }
}

function carriage(s: Zone, mat: Surface, engine: boolean) {
  s.box('oak', 0, 0.096, 0, 0.409, 0.088, 0.234)
  for (const side of both)
    for (const end of both) {
      s.cyl('walnut', end * 0.123, 0.075, side * 0.128, 0.065, 0.043, 0.065, east)
      s.cyl('brass', end * 0.123, 0.075, side * 0.154, 0.024, 0.019, 0.024, east)
    }
  if (engine) {
    s.cyl(paprika, 0.067, 0.228, 0, 0.093, 0.267, 0.093, 0, east)
    s.box(forest, -0.11, 0.261, 0, 0.169, 0.257, 0.208)
    for (const side of both) s.box(ivory, -0.107, 0.309, side * 0.106, 0.113, 0.107, 0.006)
    s.box('walnut', -0.118, 0.396, 0, 0.221, 0.031, 0.265)
    s.cyl('walnut', 0.125, 0.345, 0, 0.028, 0.102, 0.048)
    s.cyl('brass', 0.129, 0.396, 0, 0.045, 0.014)
    s.cyl(lemon, 0.211, 0.239, 0, 0.042, 0.026, 0.042, 0, east)
  } else {
    s.box(mat, 0, 0.211, 0, 0.345, 0.155, 0.213)
    s.box('ply', 0, 0.302, 0, 0.382, 0.039, 0.242)
    for (const side of both)
      for (let i = 0; i < 3; i++) s.box(ivory, (i - 1) * 0.099, 0.241, side * 0.111, 0.061, 0.062, 0.006)
  }
}

function trainSet(s: Zone) {
  cabinet(s, 5.438, 0.762, 'ply', 'oak', 2.717)
  s.site('case', 2.198, 0.762, 1.039)
  const rail = s.local(-0.414, 0.762, 0.014)
  rail.box(0x8ead87, 0, 0.009, 0, 4.25, 0.018, 2.32)
  // The coach axes follow the ellipse tangent, not the radial angle.
  const rx = 1.827,
    rz = 0.892
  for (let i = 0; i < 40; i++) {
    const a = (i * PI) / 20,
      b = a + PI / 20
    const x = rx * Math.sin(a),
      z = rz * Math.cos(a)
    const yaw = Math.atan2(rz * Math.sin(a), rx * Math.cos(a))
    rail.box('walnut', x, 0.034, z, 0.066, 0.029, 0.31, yaw)
    for (const delta of [-0.084, 0.084]) {
      rail.beam(
        'oak',
        (rx + delta) * Math.sin(a),
        0.063,
        (rz + delta) * Math.cos(a),
        (rx + delta) * Math.sin(b),
        0.063,
        (rz + delta) * Math.cos(b),
        0.029,
      )
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = (2 - i) * 0.283
    const yaw = Math.atan2(rz * Math.sin(a), rx * Math.cos(a))
    carriage(rail.local(rx * Math.sin(a), 0.071, rz * Math.cos(a), yaw), toys[i], i === 0)
  }
  for (let i = 0; i < 3; i++) {
    const p = rail.local((i - 1) * 0.464, 0.017, -0.026, i * 0.178 - 0.174)
    p.box(ivory, 0, 0.128, 0, 0.326, 0.257, 0.344)
    p.prism([paprika, powder, sage][i], 0, 0.352, 0, 0.411, 0.199, 0.434)
    p.box('walnut', 0, 0.086, 0.174, 0.103, 0.169, 0.011)
    for (const x of [-0.107, 0.107]) p.box(lemon, x, 0.183, 0.176, 0.058, 0.065, 0.014)
  }
  for (const side of both)
    for (let i = -1; i <= 1; i++) {
      const tree = rail.local((1.082 + 0.068 * i) * side, 0.016, i * 0.324)
      tree.cyl('walnut', 0, 0.09, 0, 0.029, 0.18)
      tree.cyl(i === 1 ? forest : sage, 0, 0.312, 0, 0.142, 0.422, 0.014)
    }
  for (const x of [1.967, 2.229, 2.497]) {
    const p = s.local(x, 0.762, -0.32, 0.192)
    p.box('ply', 0, 0.111, 0, 0.217, 0.219, 0.217)
    p.prism(coral, 0, 0.288, 0, 0.237, 0.14, 0.232)
  }
}

function beadRack(s: Zone) {
  s.block(0, 0, 1.994, 0.664, 1.722)
  s.box('oak', 0, 0.204, 0, 1.898, 0.131, 0.153)
  s.box('oak', 0, 1.648, 0, 1.898, 0.141, 0.15)
  for (const d of both) {
    s.box('ply', d * 0.907, 0.87, 0, 0.147, 1.681, 0.174)
    s.box('walnut', d * 0.907, 0.07, 0, 0.157, 0.114, 0.716)
  }
  for (let j = 0; j < 6; j++) {
    const y = 0.401 + 0.209 * j
    s.pipe('steel', -0.85, y, 0, 0.85, y, 0, 0.016)
    for (let k = 0; k < 8; k++) {
      const x = (k < j + 1 ? -0.762 : 0.762 - 7 * 0.134) + k * 0.134
      s.oval(toys[j], x, y, 0, 0.124, 0.171, 0.169)
    }
  }
}

function cubbies(s: Zone) {
  const span = 0.671
  s.block(0, 0, 8 * span, 0.624, 0.991)
  s.shade(0, 0, 6.071, 1.192)
  s.box('ply', 0, 0.482, -0.286, 8 * span, 0.944, 0.059)
  for (const y of [0.047, 0.477, 0.947]) s.box('oak', 0, y, 0, 8 * span, 0.069, 0.618)
  for (let i = 0; i <= 8; i++) s.box('ply', (i - 4) * span, 0.489, 0, 0.061, 0.92, 0.562)
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 8; i++) {
      const q = s.local((i - 3.5) * span, j === 0 ? 0.081 : 0.527, 0)
      if ((j + i) % 3 === 1) {
        for (let k = 0; k < 5; k++) {
          const b = q.local(-0.225 + k * 0.084, 0, 0)
          const h = 0.235 + 0.13 * b.rand()
          b.box(toys[(k + i) % 6], 0, h * 0.5, 0.05, 0.077, h, 0.337)
          b.box('brass', 0, h * 0.711, 0.223, 0.068, 0.016, 0.009)
        }
      } else {
        q.box(toys[(j * 2 + i) % 5], 0, 0.17, 0.027, 0.523, 0.322, 0.475)
        q.box('ink', 0, 0.231, 0.266, 0.16, 0.042, 0.012)
      }
    }
  s.site('carton', 1.238, 0.982, 0.066, -0.125)
  s.loose('cube', -1.166, 0.986, -0.016, 0.21)
  s.site('drawer', -0.371, 0.982, 0.089)
  for (const d of both) {
    const y = 0.983
    s.cyl('ply', d * 1.974, y + 0.019, 0, 0.219, 0.042)
    s.cyl('walnut', d * 1.974, y + 0.347, 0, 0.025, 0.677)
    for (let i = 0; i < 5; i++)
      s.cyl(toys[(i + 2 + d) % 6], d * 1.974, y + 0.095 + i * 0.115, 0, 0.216 - 0.027 * i, 0.097)
  }
}

function craftTable(s: Zone) {
  trestle(s, 4.736, 0.742, 'ply')
  s.site('album', 0.317, 0.742, -0.191, PI + 0.041)
  s.loose('paper', -0.137, 0.742, 0.212, -0.048)
  s.site('folder', 0.608, 0.742, 0.225)
  for (const side of both)
    for (let i = 0; i < 4; i++) {
      if (i === 2 && side > 0) continue
      const stool = s.local((i - 1.5) * 1.146, 0, side * 0.899)
      stool.block(0, 0, 0.443, 0.453, 0.416)
      stool.shade(0, 0, 0.89, 0.88)
      stool.cyl('ply', 0, 0.234, 0, 0.166, 0.401, 0.143)
      stool.cyl(toys[i], 0, 0.417, 0, 0.224, 0.072)
    }
  const n = s.detail(12)
  for (const x of [-1.703, -0.514, 1.659]) {
    const p = n.local(x, 0.744, 0, 0.327 * n.rand())
    p.box('white', 0, 0.002, 0.02, 0.393, 0.005, 0.316)
    p.box(sage, 0, 0.007, 0.023, 0.127, 0.002, 0.103)
    p.prism(coral, 0, 0.009, -0.05, 0.173, 0.066, 0.004, 0, west)
    p.cyl(lemon, 0.123, 0.011, -0.081, 0.025, 0.003)
    p.cyl('oak', -0.306, 0.072, -0.043, 0.072, 0.145, 0.078)
    for (let i = 0; i < 6; i++) {
      const pencil = p.local(-0.306, 0.021, -0.043, (i * PI) / 3)
      pencil.cyl(toys[i], 0, 0.122, 0.038, 0.007, 0.228, 0.007, 0.192)
      pencil.cyl('ply', 0, 0.247, 0.061, 0.008, 0.026, 0.001, 0.192)
    }
  }
}

function rainbow(s: Zone) {
  for (let k = 0; k < 5; k++) {
    const r = 1.393 - 0.2 * k
    for (let i = 0; i < 18; i++) {
      const a = (i * PI) / 18,
        b = a + PI / 18
      s.beam(
        toys[k],
        r * Math.cos(a),
        r * Math.sin(a),
        0.034,
        r * Math.cos(b),
        r * Math.sin(b),
        0.034,
        0.138,
        0.201,
      )
    }
  }
}

function blackboard(s: Zone) {
  s.block(0, 0, 1.447, 0.694, 1.716)
  s.shade(0, 0, 2.263, 1.294)
  for (const k of both) {
    s.beam('oak', k * 0.664, 0.019, -0.351, k * 0.664, 1.734, 0.036, 0.066)
    s.beam('oak', k * 0.664, 0.019, 0.348, k * 0.664, 1.734, 0.036, 0.066)
  }
  s.box('oak', 0, 1.11, 0.103, 1.461, 1.132, 0.106)
  s.box(0x24473d, 0, 1.11, 0.163, 1.321, 0.986, 0.028)
  s.box('ply', 0, 0.583, 0.222, 1.442, 0.068, 0.217)
  const n = s.detail(14)
  for (let i = 0; i < 4; i++) n.box(toys[i], -0.427 + i * 0.137, 0.627, 0.254, 0.098, 0.026, 0.026, i * 0.05)
  ring(n, lemon, 0.417, 1.425, 0.182, 0.088, 0.012, 12)
  for (let i = 0; i < 8; i++) {
    const a = i * 0.25 * PI,
      x = Math.cos(a),
      y = Math.sin(a)
    n.beam(
      ivory,
      0.417 + 0.117 * x,
      1.425 + 0.117 * y,
      0.183,
      0.417 + 0.164 * x,
      1.425 + 0.164 * y,
      0.183,
      0.011,
    )
  }
  const ridge = [
    [-0.597, 0.934],
    [-0.412, 1.331],
    [-0.343, 1.24],
    [-0.291, 1.269],
    [-0.177, 1.122],
    [0.021, 1.49],
    [0.163, 1.189],
    [0.184, 1.229],
    [0.41, 0.948],
    [0.583, 1.08],
  ]
  for (let i = 1; i < ridge.length; i++)
    n.beam(ivory, ridge[i - 1][0], ridge[i - 1][1], 0.182, ridge[i][0], ridge[i][1], 0.182, 0.017)
  n.text('Almaty', 0.063, 0.804, 0.188, 0.756, 0.216, ivory, null, 0, 0, 'italic')
}

function rocket(s: Zone) {
  s.block(0, 0, 0.759, 0.683, 1.348)
  s.shade(0, 0, 1.252, 1.029, 0.021)
  s.cyl('ply', 0, 0.586, 0, 0.236, 0.853)
  s.cyl(coral, 0, 1.195, 0, 0.239, 0.394, 0.034)
  s.cyl(powder, 0, 0.927, 0, 0.242, 0.086)
  s.cyl('walnut', 0, 0.7, 0.225, 0.128, 0.042, 0.128, east)
  s.cyl(forest, 0, 0.7, 0.255, 0.096, 0.023, 0.096, east)
  s.oval(ivory, -0.037, 0.735, 0.265, 0.051, 0.042, 0.012)
  for (const k of [-1, 0, 1]) {
    const fin = s.local(0, 0, 0, (k * 2 * PI) / 3 + PI)
    fin.soft(coral, 0, 0.291, 0.269, 0.1, 0.582, 0.203, 0, -0.341)
  }
}

export function family(s: Zone) {
  s.floor({ base: 'carpet', tint: 0x93bacc }, 0, 0, 19.619, 19.347)
  s.wall(0xe8dfca, 0, -9.42, 18.95, 0.174, 3.955)
  s.text('PLAYHOUSE', 0, 2.178, -9.523, 6.62, 0.712, forest, null, PI)
  s.text('PLAYHOUSE', 4.374, 2.821, -9.309, 5.819, 0.671, forest)
  s.box('ply', 0, 0.251, -9.315, 18.859, 0.477, 0.089)
  rainbow(s.local(4.37, 0.836, -9.298))
  for (const k of [-1, 1]) {
    s.oval('white', 4.364 + k * 1.48, 0.893, -9.142, 1.261, 0.472, 0.116)
    s.oval('white', 4.496 + k * 1.52, 1.12, -9.141, 0.627, 0.463, 0.139)
  }
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 5; j++) {
      const x = (i - 3) * 1.218 - 0.832,
        z = (j - 2) * 1.218 + 2.798
      const tint = [0x79a8ba, 0x789895, 0xdab672, 0xd19880, 0xe9d8b4][(i * 3 + j * 2) % 5]
      s.box(tint, x, 0.009, z, 1.211, 0.011, 1.211)
      if (i !== 6) s.cyl(tint, x + 0.593, 0.0146, z, 0.121, 0.002)
      if (j !== 4) s.cyl(tint, x, 0.0146, z + 0.595, 0.121, 0.002)
    }
  s.block(-0.832, 2.798, 8.519, 6.083, 0.014)
  s.loose('ball', -1.189, 0.015, 1.37)
  s.loose('cube', 1.744, 0.015, 4.018, -0.082)
  buntings(s.local(0, 0, -2.426))
  tent(s.local(-5.558, 0, -5.966, 0.116), 3.894, 2.951, 0xb76649, true)
  tent(s.local(-0.392, 0, -6.321, -0.132), 3.329, 2.697, 0x519892, false)
  trainSet(s.local(5.952, 0, -5.623, -0.116))
  cubbies(s.local(-8.974, 0, 2.289, east))
  beadRack(s.local(7.517, 0, -0.595, -0.788))
  craftTable(s.local(5.786, 0, 5.512, -0.294))
  for (const x of [-1.694, 0, 1.698]) light(s, 5.782 + x, 2.383, 5.479 + 0.294 * x, honey, 0.266)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3 - i; j++) {
      const x = -3.983 + j * 0.629 + i * 0.317,
        z = 2.083 + 0.124 * j
      foamCube(s, x, 0.015 + 0.62 * i, z, 0.62, toys[(j + 2 * i) % 5], ['ABC', 'DE', 'F'][i][j])
    }
  }
  s.block(-3.362, 2.208, 1.941, 0.906, 1.876, 0, -0.203)
  blackboard(s.local(-6.655, 0, 4.924, east + 0.461))
  rocket(s.local(0.193, 0, 4.776, -0.392))
  const play = s.local(0.652, 0, 2.195, 0.197)
  play.wall(powder, 0, 0, 2.212, 1.264, 0.323)
  for (const k of both) {
    play.soft(k > 0 ? sage : lemon, k * 0.727, 0.528, 0.026, 0.673, 0.412, 1.215)
    play.block(k * 0.727, 0.026, 0.673, 1.215, 0.735)
  }
  play.soft(0x78afbf, 0, 0.375, 0, 0.725, 0.103, 1.205)
  for (const x of [-6.696, -2.628, 0.399]) {
    const puff = s.local(x, 0, 7.661)
    puff.oval(x < -4 ? lemon : x < 0 ? coral : sage, 0, 0.304, 0, 1.227, 0.652, 1.197)
    puff.block(0, 0, 1.015, 1.011, 0.628)
    puff.shade(0, 0, 1.838, 1.921)
  }
  round(s.local(-4.653, 0, 7.315), 'ply', 0.507, 0.493)
  reading(s.detail(14), -4.573, 0.493, 7.322)
}
