import { officeKit as office } from './cowork.ts'
import type { Surface, Zone } from './kit.ts'
import { mainStairs, plots } from './layout.ts'

const pi = Math.PI
const half = pi * 0.5
const both = [-1, 1]
const cream = 0xf8f6ed
const burgundy = 0x9f1464
const marigold = 0xfbc214
const amber = 0xff9e2b
const lime = 0xb4d634
const sky = 0x458fc7
const teal = 0x148d92
const navy = 0x1a2438
const graphite = 0x313239
const vermilion = 0xf65e26
const birch: Surface = { base: 'ply', tint: 0xfff9e5 }
const chartreuse: Surface = { base: 'leather', tint: lime }

// An original relief illustrating the mountain skyline on the back of the
// stair core. All decoration sits flush against its existing solid wall.
function mountainMural(s: Zone) {
  const w = 6.72
  s.box(0x193857, 0, 2.53, 0, 10.558, 5.06, 0.052)
  s.box(0x287090, 0, 2.33, 0.027, w, 3.008, 0.005)
  s.box(0x6db8be, 0, 1.84, 0.03, w, 2.09, 0.005)
  s.cyl(0xffc551, -1.775, 3.039, 0.035, 0.758, 0.005, 0.758, half)
  const detail = s.detail(17)
  for (let i = 0; i < 33; i++) {
    const x = s.rand() * 6.46 - 3.23
    const y = s.rand() * 1.057 + 3.254
    if ((x > -1 && y < 3.93) || Math.hypot(x + 1.775, y - 3.039) < 0.79) continue
    const size = 0.009 + s.rand() * 0.013
    detail.box(cream, x, y, 0.037, size, size, 0.004)
  }
  for (const [i, x] of [-2.969, -2.593, -1.798, -0.536, 1.02, 2.29].entries()) {
    s.box(0xffedd1, x, 2.748 + Math.sin(i) * 0.209, 0.04, 0.481 + 0.269 * s.rand(), 0.034, 0.004)
  }
  const peaks = [
    [-2.19, 2.667, 2.267, 0x348499],
    [1.024, 2.732, 3.69, 0x478793],
    [-0.799, 3.095, 4.481, 0x22506f],
    [2.07, 2.47, 2.536, 0x2c5980],
    [0.447, 2.583, 2.761, 0x286282],
    [-1.972, 2.318, 2.737, 0x265570],
    [1.428, 1.987, 3.429, 0x153a57],
  ]
  for (const [i, [x, y, w, tint]] of peaks.entries()) {
    const h = y - 0.555
    const z = 0.042 + i * 0.004
    s.prism(tint, x, y - h / 2, z, w, h, 0.003)
    const snow = h * (i === 2 ? 0.27 : 0.182)
    s.prism(cream, x, y - snow / 2, z + 0.002, (w * snow) / h, snow, 0.002)
    for (const side of both) {
      s.prism(
        cream,
        x + ((side * w * snow) / h) * 0.17,
        y - snow * 1.1,
        z + 0.002,
        ((w * snow) / h) * 0.292,
        snow * 0.28,
        0.002,
        0,
        0,
        pi,
      )
    }
  }
  for (const [x, w, h] of [
    [-2.821, 0.862, 0.491],
    [2.677, 1.343, 0.702],
    [-1.843, 2.477, 0.65],
    [-0.829, 2.92, 0.387],
  ]) {
    s.prism(0x164362, x, 0.794 + h / 2, 0.071, w, h, 0.003)
  }
  s.box(0x102837, 0, 0.569, 0.073, 6.726, 1.134, 0.003)
  for (let i = 0; i < 40; i++) {
    const x = (i - 19.5) * 0.165
    const h = 0.09 + Math.abs(x * 0.173) * (0.68 + 0.73 * s.rand())
    s.prism(0x102837, x, 1.102 + h / 2, 0.074 + (i % 3) * 0.002, 0.248, h, 0.002)
  }

  s.text('A L M A T Y', 1.083, 3.484, 0.082, 3.359, 0.683, cream)
  s.text('І Л Е    А Л А Т А У Ы', 1.083, 3.067, 0.082, 2.708, 0.159, 0xffd675, null, 0, 0, 'mono')
  // Two cars at different positions on a single cable.
  s.beam('ink', -3.35, 1.412, 0.082, 3.342, 2.426, 0.082, 0.016)
  for (const [x, tint] of [
    [-1.958, vermilion],
    [1.371, marigold],
  ]) {
    const car = s.local(x, 1.92 + x * 0.1515, 0.085)
    car.box('ink', 0, -0.063, 0, 0.021, 0.137, 0.014)
    car.box('ink', 0, 0, 0, 0.112, 0.036, 0.019, 0, 0, 0.151)
    car.soft(tint, 0, -0.267, 0, 0.314, 0.32, 0.039)
    car.box(navy, 0, -0.22, 0.021, 0.277, 0.144, 0.005)
    car.box(tint, -0.007, -0.22, 0.026, 0.017, 0.157, 0.005)
    car.box(cream, 0, -0.367, 0.025, 0.174, 0.014, 0.003)
  }
  for (const side of both) {
    const wing = s.local(side * 4.311, 0, 0.03)
    wing.box(graphite, 0, 2.502, 0.017, 1.85, 4.983, 0.045)
    for (let i = -6; i <= 6; i++) wing.box('walnut', i * 0.142, 2.105, 0.056, 0.083, 4.199, 0.023)
    wing.box(navy, 0, 2.211, 0.061, 1.842, 1.512, 0.058)
    wing.text('Reception', 0, 2.067, 0.102, 1.629, 0.342, cream)
    wing.text(side < 0 ? 'SmArt.Space' : 'American Space', 0, 1.743, 0.102, 1.462, 0.148, 0xffdc99)
    for (const sideY of both) {
      wing.beam('bulb', 0.396 * side, 2.614, 0.094, 0.19 * side, 2.614 + sideY * 0.19, 0.094, 0.047, 0.028)
    }
    wing.box('bulb', 0, 2.614, 0.094, 0.802, 0.044, 0.025)
    wing.box('light', side * 0.878, 2.188, 0.086, 0.023, 4.197, 0.025)
    wing.box('ink', -0.936 * side, 2.121, 0.068, 0.062, 4.212, 0.063)
    wing.glow(0.881 * side, 2.207, 0.108, 1.882, 0xffd496, 0.285)
  }
  s.box('ink', 0, 0.134, 0.072, 10.484, 0.243, 0.067)
  s.box('bulb', 0, 0.274, 0.081, 10.361, 0.028, 0.062)
  s.box('metal', 0, 4.153, 0.072, 6.842, 0.132, 0.079)
  s.box('light', 0, 4.077, 0.093, 6.72, 0.024, 0.048)
}

// The real lobby had an upright, folded steel terminal. This game's directory
// uses the live area footprints so the rooms on its map always match the walk.
function kiosk(s: Zone) {
  s.device('directory', 0, 1.251, 0.045, 1.08, 1.77, 0.067)
  s.shade(0, -0.17, 1.921, 1.066, 0.022, 0.62)
  s.block(0, -0.064, 1.21, 0.144, 2.171)
  s.block(0, -0.27, 1.21, 0.573, 0.16)
  s.soft('metal', 0, 1.191, -0.052, 1.212, 2.017, 0.106)
  s.box('metal', 0, 0.032, -0.386, 1.193, 0.053, 0.364)
  const r = 0.168
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * pi) / 16
    s.box('metal', 0, 0.227 - r * Math.sin(a), -0.22 + r * Math.cos(a), 1.194, 0.036, 0.102, 0, a)
  }
  s.box('ink', 0, 1.251, 0.004, 1.103, 1.787, 0.056)
  s.box(0x1e2949, 0, 1.251, 0.037, 1.046, 1.731, 0.015)
  s.cyl('ink', 0, 2.164, 0.012, 0.014, 0.014, 0.014, half)
  s.text('01   Central Square', 0, 1.99, 0.048, 0.901, 0.129, cream)
  const near = s.detail(9)
  near.text('C A M P U S    D I R E C T O R Y', 0, 1.879, 0.048, 0.901, 0.044, 0xffd884, null, 0, 0, 'mono')
  near.box(0x31456f, 0, 1.456, 0.048, 0.969, 0.706, 0.005)
  const scale = 0.00831
  for (const room of plots) {
    if (room.level !== 0) continue
    const x = room.x * scale,
      y = 1.456 - room.z * scale
    const w = room.w * scale,
      d = room.d * scale
    const here = room.id === 'plaza'
    near.box(here ? marigold : room.accent!, x, y, 0.054, w, d, 0.005)
    if (!here) near.text(room.name, x, y, 0.059, w * 0.917, Math.min(0.039, d * 0.61), cream)
  }
  near.cyl('ink', 0, 1.476, 0.061, 0.024, 0.004, 0.024, half)
  near.cyl(cream, 0, 1.476, 0.064, 0.012, 0.003, 0.012, half)
  near.text('●  You are here', 0, 1.035, 0.049, 0.761, 0.062, 0xffdf93)
  near.text('↑   THE PATIO', 0, 0.876, 0.048, 0.882, 0.06, cream, null, 0, 0, 'mono')
  for (const side of both) {
    const card = near.local(0.235 * side, 0.685, 0.049)
    card.box(side < 0 ? 0x448c91 : 0xc38449, 0, 0, 0, 0.439, 0.229, 0.006)
    card.text(side < 0 ? '←   Impact Hub' : 'Roast Café   →', 0, 0.018, 0.005, 0.394, 0.059, cream)
    card.text(side < 0 ? 'WORKSPACE' : 'COFFEE', 0, -0.052, 0.005, 0.361, 0.035, 0xffedc7, null, 0, 0, 'mono')
  }
  near.text('А Л М А Т Ы', 0, 0.47, 0.048, 0.431, 0.044, cream)
  near.box(0x37c587, 0.443, 0.287, 0.003, 0.043, 0.011, 0.016)
  s.glow(0, 1.6, 0.093, 0.92, 0x89b8ea, 0.108)
}

// Scattered encaustic hexagons transition to the polished slab at the edge of
// each seating group. Black and white rosettes appear among the plain tiles.
function encaustic(s: Zone) {
  const r = 0.212
  const xStep = Math.sqrt(3) * r
  const colors = [0xe7e2d5, 0xddded9, 0xbcc0bd, 0x676968, 0x343735]
  const near = s.detail(12)
  for (let j = -9; j <= 9; j++) {
    for (let i = -4; i <= 4; i++) {
      const x = (i + (j % 2) * 0.5) * xStep,
        z = j * 1.5 * r
      const edge = Math.hypot(x / 1.593, z / 2.677)
      if (edge > 1.12 || edge > 0.532 + s.rand() * 0.67) continue
      const tint = colors[Math.floor(s.rand() * colors.length)]
      s.hex(tint, x, 0.003, z, r - 0.003, 0.012)
      if (s.rand() < 0.83) continue
      near.hex(cream, x, 0.011, z, 0.138, 0.002)
      near.hex(0x44484a, x, 0.0125, z, 0.122, 0.002)
      near.hex(cream, x, 0.014, z, 0.047, 0.002)
      for (let i = 0; i < 6; i++) {
        const a = (i * pi) / 3
        near.box(
          cream,
          x + 0.079 * Math.cos(a),
          0.014,
          z + 0.079 * Math.sin(a),
          0.028,
          0.002,
          0.028,
          pi * 0.25 - a,
        )
      }
    }
  }
}

function cafeTable(s: Zone, colors: number[], light: boolean) {
  const base = light ? cream : 'metal'
  s.shade(0, 0, 1.412, 1.404, 0.019, 0.595)
  s.block(0, 0, 0.733, 0.733, 0.745)
  s.cyl(base, 0, 0.033, 0, 0.268, 0.039, 0.25)
  s.cyl(base, 0, 0.375, 0, 0.033, 0.708)
  s.cyl(base, 0, 0.68, 0, 0.124, 0.037, 0.177)
  s.cyl('oak', 0, 0.713, 0, 0.426, 0.022)
  s.cyl(birch, 0, 0.732, 0, 0.427, 0.026)
  for (const [i, tint] of colors.entries()) {
    const a = ((i + 0.036 * s.rand()) * 2 * pi) / colors.length
    const chair = s.local(Math.sin(a) * 0.751, 0, Math.cos(a) * 0.751, a + pi + 0.318 * s.rand() - 0.159)
    office.wireChair(chair, tint)
  }
}

function tallStool(s: Zone, color: number) {
  office.wireChair(s, color, 0.284)
  for (const side of both) {
    const x = 0.23 * side
    for (const end of both) {
      s.beam(color, x, 0.312, end * 0.244, x * 1.035, 0.026, end * 0.264, 0.022)
      s.cyl('ink', x * 1.035, 0.021, end * 0.264, 0.014, 0.023)
    }
    s.box(color, x, 0.293, 0, 0.019, 0.02, 0.494)
  }
  s.box(color, 0, 0.291, 0.247, 0.464, 0.027, 0.026)
}

// The counter changes height and carries its own power rail under the overhang.
function bar(s: Zone) {
  s.shade(0, 0, 5.626, 1.879, 0.021, 0.497)
  s.block(-0.505, 0, 3.825, 0.72, 1.072)
  s.block(1.899, 0, 0.99, 0.72, 0.758)
  for (const x of [-2.371, 1.357, 2.365]) {
    const h = x > 2 ? 0.758 : 1.072
    s.box(birch, x, h * 0.5, 0, 0.099, h, 0.729)
    s.box('steel', x, 0.042, 0, 0.112, 0.059, 0.738)
  }
  s.box(birch, -0.507, 1.027, 0, 3.83, 0.09, 0.726)
  s.box(birch, 1.883, 0.718, 0, 1.049, 0.08, 0.726)
  s.box(birch, -0.499, 0.582, -0.231, 3.802, 0.895, 0.062)
  s.box('ink', -0.499, 0.887, -0.172, 3.551, 0.077, 0.049)
  const near = s.detail(9)
  for (let i = 0; i < 4; i++) {
    const strip = near.local(-1.914 + i * 0.94, 0.888, -0.141)
    strip.box(graphite, 0, 0, 0, 0.177, 0.062, 0.022)
    for (const side of both) strip.cyl(cream, side * 0.045, 0, 0.017, 0.021, 0.021, 0.021, half)
  }
  for (const [i, color] of [marigold, burgundy, cream, marigold].entries()) {
    const x = -1.927 + i * 0.925
    tallStool(s.local(x, 0, 0.656 + s.rand() * 0.128, pi + 0.421 * (s.rand() - 0.5)), color)
  }
  office.wireChair(s.local(1.944, 0, 0.669, pi - 0.165), burgundy)
  office.notebook(s.local(-1.84, 1.072, -0.045, -0.158), sky)
  office.magazine(s.local(0.029, 1.072, 0.065, 0.284), teal, 'city')
  s.loose('mug', -0.867, 1.072, 0.162, 0.283)
  s.loose('paper', 1.737, 0.758, 0.047, 1.021)
  s.plant(2.244, 0.759, -0.117, 0.509, cream)
}

// A slack fabric sling on a timber spreader. Each warp follows a catenary-like
// U and the coloured strips run continuously from one side of the seat to the other.
function sling(s: Zone, exterior: number) {
  const rope = 0xffebc6
  s.block(0, 0, 1.027, 0.802, 1.742)
  s.shade(0, 0, 1.912, 1.332, 0.025, 0.682)
  s.pipe('oak', -0.615, 1.981, 0, 0.615, 1.981, 0, 0.024)
  s.cyl('steel', 0, 2.64, 0, 0.067, 0.044)
  s.cyl('steel', 0, 3.245, 0, 0.012, 1.216)
  const near = s.detail(13)
  for (const side of both) {
    const x = side * 0.542
    s.pipe(rope, x, 1.983, 0, 0, 2.617, 0, 0.012)
    near.cyl(rope, x, 1.993, 0, 0.044, 0.09)
    for (let i = 0; i < 7; i++) {
      const v = i / 6
      s.pipe(rope, x, 1.966, 0, x, 0.91 + (1 - v) * 0.437, 0.621 * v - 0.358, 0.007)
    }
  }
  const stripes = [rope, graphite, rope, exterior, graphite, exterior, rope, graphite, rope, graphite, rope]
  for (const [i, tint] of stripes.entries()) {
    const v = i / (stripes.length - 1)
    const z = 0.639 * v - 0.364
    const y = 0.345 + 0.322 * (1 - v) ** 4 + 0.067 * v * v
    const sag = 0.914 - y + 0.434 * (1 - v)
    const slices = 14
    for (let j = 0; j < slices; j++) {
      const l = (j * 2) / slices - 1,
        r = ((j + 1) * 2) / slices - 1
      s.beam(tint, 0.546 * l, y + sag * l ** 4, z, 0.546 * r, y + sag * r ** 4, z, 0.08, 0.018)
    }
  }
  s.soft(exterior, 0, 0.586, -0.24, 0.628, 0.435, 0.201, 0, -0.274, 0.087)
}

// A planted screen separates the suspended chairs from the through aisle.
function hangingGarden(s: Zone) {
  s.shade(0, -0.267, 5.462, 1.861, 0.02, 0.596)
  s.block(0, -0.422, 4.762, 0.625, 2.72)
  s.box('metal', 0, 0.116, -0.422, 4.73, 0.209, 0.601)
  s.box('stone', 0, 0.339, -0.422, 4.773, 0.312, 0.635)
  s.box(0x3d3427, 0, 0.505, -0.422, 4.643, 0.034, 0.529)
  s.box('glass', 0, 1.629, -0.739, 4.645, 2.569, 0.022)
  s.box(birch, 0, 3.193, -0.026, 4.884, 0.507, 1.642)
  for (let i = -2; i <= 2; i++) s.box('metal', i * 1.164, 1.636, -0.751, 0.047, 2.616, 0.054)
  for (const end of both) {
    s.box('metal', end * 2.347, 1.492, -0.137, 0.059, 2.943, 0.064)
    s.box('light', end * 1.167, 2.929, -0.336, 2.28, 0.033, 0.145)
    s.box('metal', end * 1.259, 3.823, -0.279, 0.023, 1.02, 0.023)
    s.box('ink', end * 1.259, 2.931, 0.51, 0.239, 0.059, 0.238)
    sling(s.local(end * 1.254, 0, 0.514, end * 0.134), end === 1 ? amber : 0xc7beaa)
  }
  for (let i = -3; i <= 3; i++) {
    const h = 1.503 + 0.737 * s.rand()
    const x = i * 0.607
    s.plant(x, 0.287, -0.412, h, 0x737870)
    if (i % 2) {
      s.box('ink', x, 2.461, -0.483, 0.437, 0.163, 0.354)
      s.plant(x, 2.373, -0.483, 0.464, graphite)
      const leaf = s.detail(13)
      for (let j = 0; j < 11; j++) {
        const y = 2.432 - j * 0.065
        leaf.oval(
          j % 2 ? 0x4d7b29 : 0x739e41,
          x + Math.sin(j * 2.74) * 0.104,
          y,
          -0.284,
          0.124,
          0.224,
          0.126,
          1.16,
          0.451,
          j % 2 ? 0.281 : -0.564,
        )
      }
    }
  }
  office.pedestalTable(s.local(0, 0, 0.813), birch, 0.331, 0.583)
  office.magazine(s.local(0.089, 0.583, 0.836, -0.104), burgundy, 'Sofa')
}

function parcelShelf(s: Zone) {
  s.shade(0, 0, 3.218, 1.337, 0.023, 0.62)
  s.block(0, 0, 2.637, 0.798, 0.832)
  s.box('metal', 0, 0.067, 0, 2.539, 0.114, 0.708)
  s.box(birch, 0, 0.469, 0, 2.63, 0.679, 0.792)
  s.box('walnut', 0, 0.801, 0, 2.641, 0.062, 0.797)
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.366
    s.box(graphite, x, 0.488, 0.396, 0.315, 0.531, 0.021)
    for (const y of [0.226, 0.478]) {
      s.box(birch, x, y, 0.413, 0.347, 0.021, 0.048)
      if (s.rand() > 0.37) s.box(0xbc9064, x, y + 0.082, 0.411, 0.264, 0.143, 0.059)
    }
  }
  s.text('DELIVERIES', 0, 0.462, -0.407, 1.751, 0.34, graphite, null, pi)
  s.loose('parcel', 0.719, 0.832, 0.047, -0.193)
  office.papers(s.local(-0.308, 0.832, -0.023, -0.178), marigold)
  s.plant(-1.101, 0.832, 0.089, 0.602, navy)
}

// Acoustic baffles over the old SP1 seating. Alternating end plates and
// circular downlights break up the rows without obscuring the wayfinding.
function baffle(s: Zone, spot: boolean) {
  s.box(cream, 0, 3.6, 0, 1.342, 0.244, 0.142)
  s.box(0xc7c7bb, 0, 3.469, 0, 1.266, 0.043, 0.116)
  s.box('ice', 0, 3.436, 0, 1.217, 0.03, 0.074)
  for (const edge of both) {
    s.box(cream, 0, 3.615, 0.085 * edge, 1.42, 0.292, 0.033)
    s.detail(22).cyl('metal', 0.475 * edge, 4.129, 0, 0.006, 0.976)
  }
  if (spot) {
    s.cyl('steel', 0, 3.538, 0.286, 0.122, 0.214, 0.184)
    s.cyl('light', 0, 3.429, 0.286, 0.112, 0.019)
    s.box(cream, 0, 3.616, 0.178, 0.138, 0.088, 0.262)
  }
}

type Notice = [left: string, forward: string, right: string]
function hangingSign(s: Zone, north: Notice, south: Notice) {
  s.box('ink', 0, 3.013, 0, 6.36, 0.624, 0.102)
  for (const side of both) {
    s.box('metal', side * 2.791, 4.168, 0, 0.026, 1.948, 0.027)
    s.box('light', side * 2.765, 2.689, 0, 0.666, 0.024, 0.056)
    const face = s.local(0, 3.013, side * 0.059, side < 0 ? pi : 0)
    const [l, c, r] = side < 0 ? south : north
    face.text('←   ' + l, -2.107, 0, 0, 1.847, 0.32, cream)
    face.text(c, 0, 0, 0, 1.964, 0.335, 0xffda88)
    face.text(r + '   →', 2.107, 0, 0, 1.85, 0.32, cream)
    for (const a of both) face.box(0x68747a, a * 1.059, 0, 0, 0.017, 0.423, 0.003)
  }
}

export function plaza(s: Zone) {
  mountainMural(s.local(0, 0, mainStairs.top - s.drawing.area.z - 0.027, pi))
  hangingSign(
    s.local(0, 0, -4.112),
    ['Impact Hub', '↑   The Patio', 'Roast Café'],
    ['Roast Café', '↖   Reception   ↗', 'Impact Hub'],
  )
  for (const side of both) {
    for (let i = 0; i < 5; i++) {
      const z = -7.03 + i * 1.115
      for (let j = 0; j < 2; j++) {
        const x = side * (3.773 + j * 2.014)
        baffle(s.local(x, 0, z, (pi / 6) * (i % 2 ? 1 : -1)), j === 1)
      }
    }
    for (let i = 0; i < 3; i++) {
      baffle(s.local(side * (0.821 + i * 1.842), 0, -0.509), true)
      baffle(s.local(side * (1.273 + i * 1.842), 0, 0.609), true)
    }
  }
  encaustic(s.local(5.241, 0, -4.962))
  encaustic(s.local(-4.936, 0, -5.012))
  const first = s.local(5.312, 0, -6.264, 0.109)
  const second = s.local(5.031, 0, -3.451, -0.31)
  cafeTable(first, [marigold, graphite, cream], true)
  cafeTable(second, [cream, marigold, burgundy], false)
  office.magazine(first.local(0.147, 0.745, 0.009, 0.168), teal, 'Alma')
  first.loose('mug', -0.165, 0.745, 0.123, 0.338)
  office.notebook(second.local(0.045, 0.745, -0.06, pi * 0.643), burgundy)
  second.loose('cube', -0.206, 0.745, 0.153, 0.187)
  bar(s.local(-5.937, 0, -4.872, half))
  office.fig(s, 6.429, -7.727, 1.875, graphite)
  office.fig(s, -4.283, -7.393, 2.143, cream)
  hangingGarden(s.local(6.136, 0, 5.049, -half))
  kiosk(s.local(-4.486, 0, 3.463))
  parcelShelf(s.local(-6.251, 0, 5.568, half))
  office.fig(s, -6.075, 2.674, 2.228, 'stone')
  office.triplex(s.local(-5.237, 0, 4.893))
}

// Upstairs, the side bays face across a broad cross aisle. The lime bench,
// stack of round seats and ribbed screens echo the SP1 work lounge.
function ottoman(s: Zone, r: number, h: number, tint: number) {
  s.shade(0, 0, r * 3.6, r * 3.6, 0.023, 0.67)
  s.block(0, 0, r * 1.75, r * 1.75, h)
  s.cyl(graphite, 0, 0.044, 0, r * 0.788, 0.058)
  s.cyl(tint, 0, h * 0.5 + 0.018, 0, r * 0.969, h - 0.078, r)
  s.cyl(tint, 0, h - 0.022, 0, r, 0.044, r * 0.958)
  s.detail(11).cyl(tint, 0, h - 0.057, 0, r + 0.005, 0.011)
}

function greenBench(s: Zone) {
  s.floor(0x94b84d, 0, 0, 5.768, 3.057, 0.008)
  s.floor(0xb4c856, 0, 0.597, 5.74, 1.783, 0.012)
  s.shade(0, -0.974, 6.223, 1.557, 0.021, 0.6)
  s.block(0, -0.917, 5.212, 0.812, 0.492)
  s.box(0x6d716f, 0, 0.081, -0.917, 4.977, 0.142, 0.619)
  s.box('stone', 0, 0.239, -0.917, 5.225, 0.281, 0.825)
  s.box('ink', 0, 0.132, -0.543, 5.13, 0.061, 0.072)
  for (let i = -2; i <= 2; i++) {
    const x = i * 1.036
    s.soft(chartreuse, x, 0.433, -0.919, 1.021, 0.118, 0.809)
    s.detail(14).soft(0x9fb92b, x, 0.428, -0.912, 1.019, 0.017, 0.81)
    if (i % 2 === 0) {
      s.box('metal', x, 0.256, -0.502, 0.186, 0.081, 0.017)
      for (const side of both)
        s.detail(11).cyl(cream, x + side * 0.043, 0.254, -0.491, 0.023, 0.019, 0.023, half)
    }
  }
  for (const side of both) {
    const x = side * 2.124
    s.soft(graphite, x, 0.718, -1.232, 0.956, 0.484, 0.181, 0, -0.147)
    s.soft(
      side === 1 ? marigold : burgundy,
      x - 0.115,
      0.662,
      -1.053,
      0.426,
      0.417,
      0.17,
      0.059,
      -0.267,
      0.189,
    )
    s.block(x, -1.274, 0.976, 0.162, 0.923)
    s.box('metal', x, 0.646, -1.332, 0.765, 0.593, 0.055)
  }
  // A single item can be lifted from the actual seating collider.
  s.loose('ball', -0.938, 0.492, -0.764)
  office.pedestalTable(s.local(-1.983, 0, 0.204), birch, 0.365, 0.607)
  office.magazine(s.local(-1.982, 0.607, 0.163, 0.284), sky, 'Идея')
  office.pedestalTable(s.local(1.243, 0, 0.067), cream, 0.43, 0.588)
  office.notebook(s.local(1.129, 0.588, -0.058, -0.231), teal)
  s.loose('mug', 1.457, 0.588, 0.201, -0.125)
  ottoman(s.local(-1.119, 0, 0.746), 0.302, 0.466, marigold)
  ottoman(s.local(0.029, 0, 0.449), 0.457, 0.384, graphite)
  ottoman(s.local(1.861, 0, 0.856), 0.322, 0.415, vermilion)
  ottoman(s.local(-0.598, 0, 1.121), 0.226, 0.318, burgundy)
}

// Horizontal cross-sections of a dented apple would hide the lights at its
// heart. Instead the sculpture uses open, folded meridians of coloured metal.
function alma(s: Zone) {
  s.shade(0, 0, 3.238, 3.156, 0.025, 0.716)
  s.block(0, 0, 1.932, 1.922, 2.783)
  s.cyl(graphite, 0, 0.088, 0, 0.928, 0.152)
  s.cyl('bulb', 0, 0.168, 0, 0.924, 0.048)
  s.cyl('stone', 0, 0.439, 0, 1.04, 0.511)
  s.cyl('brass', 0, 0.714, 0, 1.041, 0.052)
  s.cyl(navy, 0, 0.743, 0, 1.017, 0.038)
  s.cyl('metal', 0, 0.79, 0, 0.442, 0.058)
  s.cyl('bulb', 0, 1.513, 0, 0.16, 1.392, 0.099)
  s.glow(0, 1.462, 0, 1.936, 0xff8118, 0.738)
  const enamel = [0xe44324, 0xcf261f, 0xe15a21, 0xff8835, 0xd93728, 0x972421]
  const arc = (u: number) => {
    const x = 0.956 * Math.sin(u) * (1 + 0.237 * Math.cos(u))
    const y = 0.97 * Math.cos(u) - 0.291 * Math.exp(-9 * u * u) + 0.169 * Math.exp(-9 * (pi - u) ** 2)
    return { x, y }
  }
  const count = 21
  for (let i = 0; i < count; i++) {
    const rib = s.local(0, 1.683, 0, (i * 2 * pi) / count)
    const color = i % 7 === 0 ? 'brass' : enamel[i % enamel.length]
    let a = arc(0)
    for (let j = 1; j <= 19; j++) {
      const b = arc((pi * j) / 19)
      rib.beam(color, a.x, a.y, 0, b.x, b.y, 0, 0.123, 0.071)
      a = b
    }
  }
  s.pipe('brass', 0, 2.276, 0, 0.116, 2.797, 0, 0.053)
  s.pipe('brass', 0.116, 2.791, 0, 0.239, 2.916, -0.059, 0.045)
  const leaf = s.local(0.111, 2.689, 0, -0.291)
  for (let i = 0; i <= 9; i++) {
    const x = i * 0.077
    const y = 0.326 * x + 0.022
    const size = 0.187 * Math.sin((i * pi) / 10 + 0.049)
    const hue = i % 2 ? 0x39905c : 0x4a9b5f
    leaf.beam(hue, -x, y - size, 0, -x - 0.022, y + size, 0.047, 0.087, 0.053)
  }
  leaf.pipe(0x1b6645, 0.009, 0.018, 0.045, -0.717, 0.264, 0.04, 0.022)
  const plate = s.detail(14).local(0, 0.437, 1.052)
  plate.box('metal', 0, 0, 0, 0.693, 0.284, 0.031)
  plate.text('АЛМА', 0, 0.027, 0.018, 0.537, 0.156, cream)
  plate.text('BRASS   /   ENAMEL', 0, -0.075, 0.019, 0.598, 0.045, 0xffdb9c, null, 0, 0, 'mono')
  for (const end of both) {
    s.box('metal', end * 0.69, 4.165, 0, 0.021, 1.596, 0.021)
    s.cyl('ink', end * 0.639, 3.366, 0, 0.083, 0.183, 0.092, 0, -end * 0.403)
    s.cyl('light', end * 0.59, 3.257, 0, 0.075, 0.021, 0.075, 0, -end * 0.403)
  }
  s.box('ink', 0, 3.448, 0, 1.733, 0.073, 0.069)
}

// Timber slats twist above the stair exit. The varying lengths describe an
// ellipse when viewed from the middle of the crossing.
function wave(s: Zone) {
  const count = 42
  for (let i = 0; i < count; i++) {
    const unit = ((i + 0.5) * 2) / count - 1
    const x = unit * 4.078
    const halfDepth = 2.136 * Math.sqrt(1 - unit * unit)
    const y = 3.517 + Math.sin(1.171 * x) * 0.326
    const angle = 0.126 * Math.cos(1.171 * x)
    const mat = i % 6 === 2 ? 'oak' : birch
    s.box(mat, x, y, 0, 0.127, 0.308, 2 * halfDepth, 0, angle)
    if (i % 4 === 1)
      s.box('light', x, y - 0.157, -0.157 * Math.sin(angle), 0.084, 0.013, 1.946 * halfDepth, 0, angle)
    const links = s.detail(17)
    for (const side of both) {
      const z = side * halfDepth * 0.731
      const y0 = y + 0.121 - Math.tan(angle) * z
      links.box('metal', x, (y0 + 4.648) / 2, z, 0.009, 4.648 - y0, 0.009)
    }
  }
}

function printArt(s: Zone, id: number) {
  if (id === 0) {
    for (let i = -3; i <= 3; i++)
      s.box(navy, i * 0.043, 0, 0, 0.028, 0.197 + 0.108 * Math.cos(i * 1.41), 0.003)
  } else if (id === 1) {
    for (let i = -1; i <= 1; i++) {
      const size = 0.303 - 0.098 * (i + 1)
      s.box(i === 0 ? cream : navy, i * 0.042, i * 0.039, 0.004 * i, size, size, 0.003, 0, 0, i * 0.119)
    }
  } else if (id === 2) {
    s.cyl(navy, 0, 0, 0, 0.149, 0.003, 0.149, half)
    s.cyl(marigold, 0, 0, 0.004, 0.06, 0.003, 0.06, half)
  } else if (id === 3) {
    for (let i = -1; i <= 1; i++)
      s.prism(i === 0 ? vermilion : navy, i * 0.083, i === 0 ? 0 : -0.042, 0.002 * i, 0.179, 0.251, 0.003)
  } else if (id === 4) {
    for (const side of both) {
      s.box(side === 1 ? vermilion : navy, side * 0.086, 0, 0, 0.096, 0.299, 0.002, 0, 0, -0.211)
      s.cyl(side === 1 ? amber : teal, side * 0.056, side * 0.088, 0.004, 0.067, 0.003, 0.067, half)
    }
  } else {
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        s.cyl((i + j) % 2 === 0 ? navy : teal, i * 0.108, j * 0.108, 0, 0.044, 0.004, 0.044, half)
      }
  }
}

function bookStand(s: Zone) {
  const width = 4.616
  const colors = [navy, cream, burgundy, sky, vermilion, 0x356a4f, marigold, 0x868682]
  s.block(0, 0, width, 0.607, 2.682)
  s.shade(0, 0, width * 1.207, 1.712, 0.021, 0.655)
  s.box('metal', 0, 0.098, 0, width - 0.131, 0.183, 0.496)
  s.box(birch, 0, 0.356, 0, width, 0.409, 0.578)
  s.box('metal', 0, 2.64, 0, width, 0.116, 0.631)
  for (let i = -2; i <= 2; i++) {
    const bay = s.local(i * 0.912, 0, 0)
    bay.box(i % 2 ? 0x25464a : 0xb29163, 0, 1.544, -0.269, 0.893, 1.995, 0.064)
    bay.box('metal', -0.459, 1.472, 0, 0.047, 2.284, 0.61)
    bay.box('metal', -0.458, 0.374, 0.301, 0.043, 0.37, 0.024)
    bay.box('steel', 0, 0.457, 0.294, 0.124, 0.014, 0.032)
    for (let j = 0; j < 4; j++) {
      const y = 0.583 + j * 0.487
      bay.box(birch, 0, y, 0, 0.879, 0.052, 0.597)
      if ((j === 3 && i % 2 === 0) || (j === 0 && i === 1)) {
        bay.plant(0, y + 0.027, 0.019, 0.429, cream)
        continue
      }
      if ((i === 0 && j === 1) || (i === -1 && j === 2)) {
        for (const side of both) {
          const cover = bay.local(side * 0.192, y + 0.029, 0.139)
          const tone = [burgundy, teal, sky, vermilion, navy][Math.floor(s.rand() * 5)]
          cover.box(tone, 0, 0.173, 0, 0.246, 0.34, 0.037, 0, -0.188)
          cover.box(cream, -0.018, 0.208, 0.031, 0.167, 0.123, 0.005, 0.11, -0.184, 0.186)
          cover.text(side === -1 ? 'DALA' : '№ 18', 0, 0.079, 0.043, 0.182, 0.057, marigold)
        }
        continue
      }
      const shelf = bay.detail(14)
      const count = 6 + Math.floor(s.rand() * 5)
      const dir = s.rand() < 0.5 ? 1 : -1
      let x = -0.422
      for (let k = 0; k < count; k++) {
        const w = 0.037 + s.rand() * 0.037
        const h = 0.199 + s.rand() * 0.178
        const color = colors[Math.floor(s.rand() * colors.length)]
        const book = shelf.local((x + w / 2) * dir, y + 0.026, 0.027 + s.rand() * 0.066)
        book.box(color, 0, h / 2, 0, w, h, 0.259)
        if (k % 2 === 0)
          book.box(color === cream ? graphite : cream, 0, h * 0.755, 0.132, w * 0.731, 0.015, 0.007)
        x += w + 0.004
      }
      if (x < 0.214)
        shelf.box(marigold, (x + 0.073) * dir, y + 0.186, 0.092, 0.033, 0.314, 0.252, 0, 0, 0.322 * dir)
    }
    bay.box('light', 0, 2.561, 0.183, 0.791, 0.024, 0.056)
  }
  s.box('metal', width / 2 - 0.027, 1.478, 0, 0.047, 2.279, 0.609)
  s.box('metal', 0, 2.867, 0, 3.009, 0.448, 0.168)
  for (const side of both) {
    s.text(
      side === 1 ? 'Book exchange' : 'Open studio',
      0,
      2.865,
      side * 0.086,
      2.684,
      0.306,
      0xffde9b,
      null,
      side > 0 ? 0 : pi,
    )
    s.box('ink', side * 1.422, 3.846, 0, 0.021, 1.572, 0.024)
  }
  // Notice board mounted on the back of the shelves, visible from Vinyl Club.
  const rear = s.local(0, 0, -0.317, pi)
  rear.box('oak', 0, 1.571, 0, 4.61, 2.09, 0.069)
  rear.box(0x273e43, 0, 1.578, 0.039, 4.47, 1.933, 0.031)
  rear.text('Resident board', -0.942, 2.207, 0.063, 2.29, 0.262, cream)
  const titles = ['Open mic', 'Studio tour', 'Acoustic', 'Sketch club', 'Design show', 'Print lab']
  for (let i = 0; i < 6; i++) {
    const flyer = rear.local((i - 2.5) * 0.704, 1.462 + ((i % 3) - 1) * 0.073, 0.064)
    const tint = colors[(i + 3) % colors.length]
    flyer.box(tint, 0, 0, 0, 0.572, 0.857, 0.014)
    flyer.box(cream, 0, 0.126, 0.009, 0.374, 0.378, 0.003, 0, 0, 0.108 * ((i % 3) - 1))
    printArt(flyer.detail(17).local(0, 0.125, 0.018), i)
    flyer.text(titles[i], 0, -0.178, 0.012, 0.502, 0.091, tint === marigold ? navy : cream)
    flyer.box(cream, 0, -0.279, 0.012, 0.392, 0.017, 0.007)
    flyer.box(cream, 0, -0.31, 0.012, 0.329, 0.013, 0.007)
    flyer.cyl(0xd7b660, 0, 0.419, 0.016, 0.028, 0.019, 0.028, half)
  }
}

function talkBooth(s: Zone) {
  s.floor(birch, 0, 0, 3.139, 5.439, 0.011)
  s.floor(0x485d64, 0, 0, 2.792, 4.917, 0.016)
  for (const side of both) {
    const z = 1.331 * side
    const back = s.local(0, 0, z, side === 1 ? pi : 0)
    office.podSofa(back, 2.01, side < 0 ? 0x376498 : 0x915737, side < 0 ? 0x76a3b5 : 0xfb9543)
    for (const end of both) {
      back.soft(
        end === 1 ? marigold : cream,
        0.586 * end,
        0.665,
        -0.089,
        0.457,
        0.418,
        0.169,
        0,
        -0.216,
        0.229 * end,
      )
    }
    const plate = back.local(0, 0.812, -0.463, pi)
    plate.box('metal', 0, 0, 0, 1.24, 0.294, 0.055)
    plate.text('Stair Hall    /    02', 0, 0, 0.03, 1.119, 0.147, cream)
  }
  office.pinLegs(s.local(0, 0, 0), 1.649, 0.762, cream, 0.708)
  s.loose('paper', -0.589, 0.708, -0.168, 0.257)
  office.papers(s.local(-0.009, 0.709, 0.061, 0.058), teal)
  office.magazine(s.local(0.497, 0.708, 0.044, -0.204), vermilion, 'Город')
  for (const side of both) {
    const x = 1.017 * side
    s.box('metal', x, 1.968, -1.702, 0.04, 1.248, 0.04)
    s.box('metal', x, 1.968, 1.702, 0.04, 1.248, 0.04)
    s.box('metal', x, 2.59, 0, 0.054, 0.054, 3.489)
  }
  for (let i = -5; i <= 5; i++) {
    s.box(i % 2 ? cream : birch, 0, 2.663, i * 0.317, 2.163, 0.112, 0.148)
  }
  s.box('ink', 0, 2.619, 0, 0.082, 0.041, 2.885)
  s.box('light', 0, 2.589, 0, 0.047, 0.025, 2.777)
}

export function landing(s: Zone) {
  wave(s.local(0, 0, 4.795))
  hangingSign(
    s.local(0, 0, -0.394),
    ['Vinyl Club', '↑   Commons', 'Print Works'],
    ['Print Works', '↓   Reception', 'Vinyl Club'],
  )
  greenBench(s.local(-5.297, 0, 5.079, half))
  alma(s.local(5.346, 0, 5.093, -1.055))
  bookStand(s.local(-6.214, 0, -5.259, half))
  ottoman(s.local(-4.334, 0, -6.886), 0.324, 0.41, teal)
  ottoman(s.local(-4.237, 0, -3.129), 0.375, 0.43, burgundy)
  office.pedestalTable(s.local(-4.615, 0, -4.147), birch, 0.409, 0.599)
  office.magazine(s.local(-4.663, 0.599, -4.228, -0.509), navy, 'type')
  s.loose('cube', -4.426, 0.599, -4.011, 0.22)
  office.triplex(s.local(-5.619, 0, -5.324))
  office.triplex(s.local(-5.027, 0, 5.119))
  talkBooth(s.local(5.287, 0, -5.068))
  office.fig(s, 6.358, -7.308, 1.827, 'stone')
  office.fig(s, 6.298, -2.772, 2.207, graphite)
  office.fig(s, -6.121, -2.293, 1.891, 'stone')
}
