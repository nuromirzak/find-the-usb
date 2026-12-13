import type { Surface, Zone } from './kit'
import { stageAt, picture, lens, stand, monitor } from '../game/projector-layout.ts'

const halfTurn = Math.PI
const quarter = Math.PI / 2
const paper = 0xf6f2e6
const amber: Surface = { base: 'bulb', tint: 0xffaf46 }
const vermilion: Surface = { base: 'light', tint: 0xff5933 }
const curtain = 0x21212d

// All furnishing helpers have their working face on local +Z.
export function trestle(s: Zone, w: number, d: number, top: number, mat: Surface, legs: Surface) {
  s.shade(0, 0, w * 1.45, d * 1.72)
  s.box(mat, 0, top - 0.026, 0, w, 0.052, d)
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      s.beam(
        legs,
        x * (w / 2 - 0.055),
        0.015,
        z * (d / 2 - 0.054),
        x * (w / 2 - 0.122),
        top - 0.048,
        z * (d / 2 - 0.105),
        0.045,
      )
    }
    s.box(legs, x * (w / 2 - 0.122), top - 0.088, 0, 0.042, 0.08, d - 0.16)
  }
  s.box(legs, 0, top - 0.087, 0, w - 0.236, 0.067, 0.054)
  s.block(0, 0, w, d, top)
}

export function pedestal(s: Zone, r: number, h: number, top: Surface, stem: Surface = 'metal') {
  s.cyl(top, 0, h - 0.025, 0, r, 0.05)
  s.cyl(stem, 0, h * 0.48, 0, 0.046, h - 0.052)
  s.cyl(stem, 0, 0.032, 0, r * 0.62, 0.032)
  s.shade(0, 0, r * 2.6, r * 2.6)
  s.block(0, 0, r * 1.8, r * 1.8, h)
}

export function cabinet(s: Zone, w: number, h: number, body: Surface, lid: Surface) {
  s.shade(0, 0, w * 1.47, 1.22)
  s.box('ink', 0, 0.065, 0, w - 0.15, 0.1, 0.53)
  s.box(body, 0, h * 0.5 + 0.03, 0, w, h - 0.14, 0.68)
  s.box(lid, 0, h - 0.023, 0, w + 0.05, 0.046, 0.71)
  for (const side of [-1, 1]) {
    s.box(body, side * w * 0.246, h * 0.5 + 0.035, 0.347, w * 0.482, h - 0.19, 0.023)
    s.box('steel', side * 0.052, h * 0.7, 0.372, 0.02, 0.132, 0.035)
  }
  s.block(0, 0, w, 0.69, h)
}

export function potted(s: Zone, x: number, z: number, h = 1.52) {
  s.plant(x, 0, z, h)
  s.block(x, z, 0.28 * h, 0.28 * h, h * 0.56)
}

export function strip(s: Zone, x: number, y: number, z: number, length: number, yaw = 0) {
  s.box('metal', x, y, z, length, 0.086, 0.084, yaw)
  s.box('ice', x, y - 0.045, z, length - 0.04, 0.012, 0.061, yaw)
}

function sockets(s: Zone, x: number, y: number, z: number) {
  const near = s.detail(10)
  near.box('white', x, y, z, 0.132, 0.084, 0.012)
  for (const dx of [-0.03, 0.03]) near.cyl('metal', x + dx, y, z + 0.008, 0.022, 0.004, 0.022, quarter)
}

function swivel(s: Zone, fabric: Surface) {
  s.shade(0, 0, 0.94, 0.89, 0.018, 0.7)
  s.soft('white', 0, 0.42, 0, 0.51, 0.065, 0.5)
  s.soft(fabric, 0, 0.463, 0, 0.48, 0.067, 0.466)
  s.soft('white', 0, 0.709, -0.239, 0.522, 0.395, 0.065, 0, -0.143)
  s.soft(fabric, 0, 0.721, -0.206, 0.49, 0.355, 0.059, 0, -0.143)
  s.cyl('metal', 0, 0.25, 0, 0.042, 0.305)
  const near = s.detail(10)
  for (let i = 0; i < 5; i++) {
    const foot = near.local(0, 0, 0, (i * 2 * Math.PI) / 5)
    foot.beam('white', 0, 0.147, 0, 0, 0.084, 0.297, 0.045, 0.029)
    foot.cyl('ink', 0, 0.052, 0.298, 0.039, 0.048, 0.039, 0, quarter)
  }
  for (const side of [-1, 1]) {
    near.beam('white', side * 0.238, 0.414, -0.15, side * 0.274, 0.65, -0.085, 0.028)
    near.box('white', side * 0.274, 0.65, -0.022, 0.046, 0.025, 0.256)
  }
  s.block(0, 0, 0.545, 0.544, 0.91)
}

function studioTable(s: Zone, color: number) {
  trestle(s, 1.75, 0.84, 0.75, 'white', 'white')
  for (const sign of [-1, 1]) {
    for (const x of [-0.41, 0.41]) {
      const turn = sign === 1 ? halfTurn : 0
      swivel(s.local(x, 0, sign * (0.79 + s.rand() * 0.08), turn + s.rand() * 0.2 - 0.1), color)
    }
  }
  s.box(0xd5d2c9, 0, 0.753, 0, 0.38, 0.006, 0.097)
  s.box(0x717578, 0, 0.758, 0, 0.36, 0.005, 0.022)
}

// The atrium view looks through the long glazed face toward the neon wall.
// A half turn lets us work from left to right as seen across the stairwell.
export function studio(zone: Zone) {
  const s = zone.local(0, 0, 0, halfTurn)
  const teal = 0x074459
  const height = 3.72
  s.floor({ base: 'carpet', tint: 0xbeb8b8 }, 0, 0, 9.93, 5.92)
  const tiles = ['..y...gg..', '....yy....', '....y..g..', '..g....y..', 'y.g.......', 'y........y']
  tiles.forEach((row, k) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '.') continue
      s.floor(row[i] === 'y' ? 0xf2c419 : 0x999996, i - 0.5 * row.length + 0.5, k - 2.5, 0.985, 0.965, 0.014)
    }
  })
  s.wall(teal, 0, -2.935, 9.97, 0.13, height)
  s.box('white', 0, 0.062, -2.86, 9.85, 0.095, 0.021)
  s.box('white', 0, 3.8, 0, 10, 0.17, 6)
  s.wall('glass', 0, 2.917, 8.73, 0.025, 3.36)
  s.wall('white', 0, 2.916, 9.99, 0.16, 0.37, 3.35)
  for (const side of [-1, 1]) {
    s.wall('white', 4.69 * side, 2.916, 0.62, 0.16, 3.36)
    s.box(0xb84a25, 4.38 * side, 1.66, 2.902, 0.04, 3.38, 0.185)
    for (const y of [0.04, 3.336]) s.box(0xb84a25, 0, y, 2.916 + side * 0.067, 8.78, 0.045, 0.045)
    const end = s.local(side * 4.935, 0, 0, side * quarter)
    end.wall('glass', side * 1.13, 0, 3.48, 0.022, height)
    end.wall(teal, side * -2.655, 0, 0.399, 0.105, height)
    end.wall('white', side * -1.535, 0, 1.85, 0.1, 1.08, 2.64)
    for (let i = 0; i <= 5; i++) {
      end.box(teal, side * (-0.58 + i * 0.682), 1.86, 0, side > 0 ? 0.255 : 0.055, height, 0.121)
    }
    end.box('metal', -side * 1.534, 2.64, 0, 1.86, 0.075, 0.112)
    end.text('A-Studio', -side * 1.534, 3.11, 0.058, 1.39, 0.364, 0x27343d)
  }
  for (let i = -3; i <= 3; i++) s.box(0x91a5a4, i * 1.091, 1.7, 2.924, 0.006, 3.26, 0.016)

  // A hard backing and a smaller glowing tube keep the letters legible in daylight.
  const tube = (x1: number, y1: number, x2: number, y2: number) => {
    s.pipe(0x9d3721, x1, y1, -2.822, x2, y2, -2.822, 0.035)
    s.pipe(vermilion, x1, y1, -2.791, x2, y2, -2.791, 0.018)
    for (const t of [0.18, 0.5, 0.82])
      s.glow(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, -2.745, 0.821, 0xff501e, 0.039)
  }
  tube(-2.86, 2.91, -2.29, 2.09)
  tube(-1.72, 2.91, -2.29, 2.09)
  tube(-2.29, 2.09, -2.29, 1.18)
  for (const y of [1.18, 2.042, 2.91]) tube(-1.28, y, -0.23, y)
  tube(0.21, 1.18, 0.75, 2.91)
  tube(0.82, 2.91, 1.37, 1.18)
  for (const x of [1.83, 2.88]) tube(x, 1.18, x, 2.91)
  tube(1.83, 2.04, 2.88, 2.04)

  // Alternating curved acoustic fins over the two desks.
  s.box(0x162e40, 0, 3.691, 0, 9, 0.045, 4.86)
  for (let row = 0; row < 15; row++) {
    const shape = (i: number) => (row - 7) * 0.301 + 0.17 * Math.sin(i * 1.07 + row * 0.18)
    for (let i = 0; i < 14; i++) {
      const x = -4.34 + i * 0.62
      s.beam(
        [0xcf8426, 0x39505c, 0x213e60][row % 3],
        x,
        3.57,
        shape(i),
        x + 0.62,
        3.57,
        shape(i + 1),
        0.028,
        0.21,
      )
    }
  }
  for (const z of [-1.685, 1.685]) for (const x of [-2.3, 0.0, 2.3]) strip(s, x, 3.38, z, 1.52)
  const colors = [0xd65520, 0xe0aa1e, 0x313c68, 0xe2c222, 0x743751]
  for (let row = 0; row < 2; row++) {
    const base = 0.41 * row
    const z = -1.772 - row * 0.73
    const start = -0.83 + row * 0.22
    const width = 4.84 - start
    s.box('ply', start + width / 2, base + 0.205, z, width, 0.41, 0.725)
    if (row) s.box('ply', start + width / 2, 0.205, z, width, 0.41, 0.725)
    for (let i = 0; i < 7; i++) {
      const x = start + (i + 0.56) * 0.753
      s.soft(colors[(i + row * 3) % 5], x, base + 0.452, z, 0.647, 0.081, 0.548, (s.rand() - 0.5) * 0.082)
      if (i % 3 === 0) sockets(s, x, base + 0.256, z + 0.369)
    }
  }
  s.block(2.01, -2.14, 5.675, 1.44, 0.9)
  s.wall('ply', 4.237, -0.74, 1.26, 1.335, 0.41)
  s.wall('ply', 4.54, -0.74, 0.655, 1.335, 0.41, 0.41)
  s.box('ply', 4.643, 1.016, -1.47, 0.419, 0.396, 2.719)
  for (const z of [-1.06, -0.424]) {
    for (const row of [0, 1])
      s.soft(colors[2 + row], 3.93 + row * 0.557, 0.453 + 0.411 * row, z, 0.468, 0.08, 0.54)
  }
  for (let i = 0; i < 6; i++) s.plant(4.632, 1.212, -2.583 + i * 0.44, 0.37 + s.rand() * 0.13, 0xe3dfcf)
  studioTable(s.local(-1.618, 0, 0.392), 0x8aad69)
  studioTable(s.local(1.13, 0, 0.39), 0xf5c01f)

  const tv = s.local(-3.82, 0, -1.7, 0.34)
  tv.block(0, 0, 1.55, 0.55, 2.09)
  tv.box('metal', 0, 0.81, 0, 0.074, 1.41, 0.07)
  tv.box('metal', 0, 0.124, 0, 1.02, 0.063, 0.076)
  for (const side of [-1, 1]) {
    tv.box('metal', 0.469 * side, 0.109, 0, 0.054, 0.055, 0.705)
    for (const z of [-0.31, 0.31]) tv.cyl('ink', side * 0.47, 0.061, z, 0.049, 0.05, 0.049, 0, quarter)
  }
  // Cable case behind the display on wheels.
  const cables = s.local(-4.31, 0, -2.51)
  cables.wall('ink', 0, 0, 0.831, 0.434, 0.439)
  cables.box('metal', 0, 0.415, 0, 0.849, 0.034, 0.447)
  cables.box('steel', 0, 0.27, 0.229, 0.204, 0.04, 0.03)
  tv.shade(0, 0, 1.66, 1.35)
  tv.soft(0x171924, 0, 1.599, 0, 1.676, 0.968, 0.069)
  tv.box(0x121c26, 0, 1.6, 0.037, 1.619, 0.907, 0.016)
  tv.text('No input', 0, 1.59, 0.048, 0.58, 0.13, 0x9cbbca, null, 0, 0, 'normal')
  tv.box('ink', 0, 0.763, 0.112, 0.442, 0.038, 0.303)
  tv.soft('metal', 0.058, 0.826, 0.111, 0.214, 0.086, 0.126)
  for (let i = 0; i < 2; i++) {
    const x = -2.627 + 0.656 * i
    s.cyl(i ? 0x5fa4bd : 0xeaa60e, x, 0.238, -2.36, 0.27, 0.441, i ? 0.206 : 0.267)
    s.shade(x, -2.36, 0.92, 0.93)
    s.block(x, -2.36, 0.489, 0.479, 0.473)
  }
}

function speaker(s: Zone, base: number, width: number) {
  s.box(0x14141a, 0, base + width, 0, width, width * 2, width * 0.85)
  s.box(0x30323b, 0, base + width, width * 0.429, width * 0.92, width * 1.91, 0.02)
  const near = s.detail(16)
  for (const height of [0.66, 1.49]) {
    const r = width * (height > 1 ? 0.235 : 0.371)
    near.cyl('ink', 0, base + width * height, width * 0.45, r, 0.02, r, quarter)
    near.cyl(0x14161b, 0, base + width * height, width * 0.45 + 0.012, r * 0.65, 0.012, r * 0.65, quarter)
    near.cyl('metal', 0, base + width * height, width * 0.45 + 0.022, r * 0.31, 0.013, r * 0.31, quarter)
  }
  near.box(0xbbac92, 0, base + 0.084, width * 0.47, 0.07, 0.038, 0.009)
}

function mixingDesk(s: Zone) {
  trestle(s, 2.78, 0.836, 0.83, 0x242832, 'metal')
  const f = s.detail(14)
  s.box(0x3f434c, 0.45, 0.91, 0, 1.26, 0.12, 0.57, 0, 0.092)
  for (const x of [-0.156, 1.055]) s.box('oak', x, 0.923, 0, 0.036, 0.155, 0.58, 0, 0.092)
  for (let i = 0; i < 16; i++) {
    const x = -0.084 + 0.07 * i
    f.box(0x101218, x, 0.976, 0.091, 0.012, 0.02, 0.25)
    f.box(i % 6 === 0 ? 0xbb4137 : 0xedede3, x, 0.99, 0.02 + s.rand() * 0.167, 0.048, 0.025, 0.039)
    f.box(i % 3 === 0 ? 0xf2a55c : 0x6c86aa, x, 1.012, -0.108, 0.034, 0.045, 0.035)
    f.box({ base: 'light', tint: i % 2 ? 0x3fad6d : 0x64c2dc }, x, 1.002, -0.204, 0.033, 0.017, 0.047)
  }
  s.site('case', -0.945, 0.831, 0.165)
}

// Narrow folds of fabric turn in and out of the light along a dark backing.
function drape(s: Zone, w: number, h: number) {
  const folds = Math.ceil(w / 0.146)
  const pitch = w / folds
  s.box(0x181921, 0, h / 2, -0.043, w, h, 0.056)
  s.box('metal', 0, h - 0.06, 0.044, w, 0.117, 0.137)
  for (let i = 0; i < folds; i++) {
    s.box(
      i % 2 ? 0x2c2934 : curtain,
      (i + 0.5) * pitch - w / 2,
      h / 2 + 0.021,
      0.048,
      pitch * 1.318,
      h - 0.107,
      0.044,
      i % 2 ? 0.722 : -0.722,
    )
  }
}

function marquee(s: Zone, radius: number, width: number) {
  const n = radius < 1 ? 36 : 56
  const step = (2 * Math.PI) / n
  const edge = 2 * radius * Math.tan(step / 2)
  for (let i = 0; i < n; i++) {
    const theta = i * step
    const x = Math.cos(theta) * radius,
      y = Math.sin(theta) * radius
    const angle = theta + quarter
    s.box('brass', x, y, 0, edge * 1.05, width * 2.32, 0.071, 0, 0, angle)
    s.box(amber, x, y, 0.042, edge * 1.05, width, 0.024, 0, 0, angle)
    if (i % 2 === 0) s.glow(x, y, 0.107, width * 27, 0xff9a3a, 0.074)
  }
}

function audience(s: Zone, x: number, z: number, chairs: number) {
  const pitch = 0.657
  const w = chairs * pitch
  s.shade(x, z, w * 1.3, 0.99, 0.018, 0.74)
  s.block(x, z, w - 0.063, 0.598, 0.907)
  const near = s.detail(13)
  for (let seat = 0; seat < chairs; seat++) {
    const cx = x + (seat + 0.5) * pitch - w / 2
    s.box(0x2c2b35, cx, 0.456, z, 0.549, 0.097, 0.48)
    s.box(0x292934, cx, 0.698, z + 0.238, 0.529, 0.456, 0.106, 0, 0.13)
    near.box(0x343641, cx, 0.908, z + 0.257, 0.46, 0.063, 0.114, 0, 0.13)
    for (const dx of [-0.239, 0.239]) {
      near.beam('metal', cx + dx, 0.037, z - 0.265, cx + dx, 0.455, z - 0.174, 0.027)
      near.beam('metal', cx + dx, 0.03, z + 0.237, cx + dx, 0.71, z + 0.234, 0.027)
      near.box('metal', cx + dx, 0.036, z, 0.034, 0.035, 0.518)
    }
  }
  for (let i = 0; i <= chairs; i++) {
    const ax = x + i * pitch - w / 2
    near.box('metal', ax, 0.553, z + 0.052, 0.03, 0.252, 0.033)
    s.box(0x1a1b24, ax, 0.663, z, 0.069, 0.055, 0.36)
  }
}

function stage(s: Zone) {
  s.wall(0x26262f, 0, 0, 8.64, 2.827, 0.293)
  s.box({ base: 'tile', tint: 0x68697c }, 0, 0.301, 0, 8.65, 0.022, 2.84)
  s.box(0x535463, 0, 0.308, 1.429, 8.69, 0.025, 0.025)
  for (const side of [-1, 1]) {
    const stack = s.local(side * 3.939, 0, 0.955, side * -0.152)
    speaker(stack, 0.314, 0.498)
    stack.box('metal', 0, 1.636, 0, 0.062, 0.934, 0.062)
    speaker(stack, 2.089, 0.41)
    s.wall(0x41414a, side * 3.068, 1.691, 1.295, 0.529, 0.162)
    s.box(0x848289, side * 3.068, 0.17, 1.937, 1.288, 0.015, 0.03)
    for (const dx of [-0.57, 0.57]) s.box(amber, side * 3.068 + dx, 0.11, 1.958, 0.052, 0.019, 0.011)
  }
  s.box(0x11121b, 0, 2.028, -1.234, 6.488, 3.385, 0.117)
  s.box(0x102135, 0, picture.y, -1.158, 6.333, 3.25, 0.038)
  s.box('metal', 0, 3.707, -1.152, 6.55, 0.056, 0.133)
  s.box('ink', 0, 0.371, -1.137, 6.488, 0.043, 0.067)
  for (const side of [-1, 1]) {
    s.box('metal', side * 3.208, 2.025, -1.153, 0.059, 3.357, 0.093)
    s.box(amber, side * 3.208, 0.443, -1.098, 0.024, 0.033, 0.019)
  }
  // Microphone and a small, wheeled lectern.
  s.cyl('ink', -0.718, 0.338, 1.028, 0.169, 0.041)
  s.pipe('steel', -0.718, 0.36, 1.028, -0.718, 1.678, 1.028, 0.011)
  s.pipe('metal', -0.718, 1.655, 0.95, -0.718, 1.74, 1.107, 0.028)
  s.oval('ink', -0.718, 1.662, 0.941, 0.069, 0.07, 0.075)
  s.box(0x3a4051, 1.656, 0.915, 0.672, 0.578, 1.162, 0.377)
  s.box('walnut', 1.656, 1.52, 0.649, 0.74, 0.069, 0.561, 0, -0.102)
  s.box('metal', 1.656, 0.343, 0.672, 0.771, 0.048, 0.561)
  s.text('01', 1.656, 1.207, 0.864, 0.283, 0.246, 0xffcf81, null, 0, 0, 'mono')
}

// Ceiling mount, cooling grille, signal and power leads, zoom and focus rings.
// The pupil is kept on the axis used by the light shaft.
function projectionBooth(s: Zone) {
  const body = s.local(lens.x, lens.y, lens.z)
  body.soft(0x363944, -0.126, 0, 0.334, 0.691, 0.238, 0.447)
  body.box(0x1d1e28, -0.126, -0.053, 0.335, 0.699, 0.044, 0.454)
  body.box('metal', -0.126, 0.131, 0.338, 0.307, 0.027, 0.228)
  body.cyl('metal', -0.126, 0.374, 0.338, 0.033, 0.462)
  body.cyl('ink', -0.126, 0.563, 0.338, 0.115, 0.029)
  body.cyl('ink', 0, 0, 0.069, 0.106, 0.125, 0.106, quarter)
  body.cyl(0x183956, 0, 0, 0.005, 0.082, 0.006, 0.082, quarter)
  for (const z of [0.016, 0.043, 0.083]) body.cyl('steel', 0, 0, z, 0.109, 0.009, 0.109, quarter)
  const fine = body.detail(9)
  for (let k = 0; k < 14; k++) {
    fine.box(0x12141c, -0.446 + 0.021 * k, 0, 0.106, 0.012, 0.163, 0.014)
    fine.box(0x12141c, 0.219, 0.018, 0.161 + 0.025 * k, 0.016, 0.128, 0.011)
  }
  for (const x of [-0.197, -0.083]) {
    fine.box('ink', x, 0.045, 0.574, 0.051, 0.049, 0.064)
    fine.pipe('ink', x, 0.045, 0.602, x, 0.046, 0.67, 0.011)
    fine.pipe('ink', x, 0.046, 0.67, -0.089, 0.387, 0.409, 0.011)
    fine.pipe('ink', -0.089, 0.387, 0.409, -0.089, 0.583, 0.402, 0.012)
  }
  fine.text('CINEMA', -0.32, 0.015, 0.559, 0.208, 0.041, 0xb6c3db, null, 0, 0, 'mono')
  fine.box(amber, 0.147, 0.044, 0.56, 0.041, 0.012, 0.009)
}

function playbackDesk(s: Zone) {
  const deck = s.local(stand.x, stand.top, stand.z)
  deck.soft(0x151821, 0, 0.026, 0, 0.572, 0.051, 0.452)
  deck.box('metal', 0, 0.066, -0.092, 0.451, 0.048, 0.062)
  s.soft('ink', monitor.x, monitor.y, monitor.z, 0.594, 0.322, 0.049, 0, monitor.tilt)
  const f = deck.detail(8)
  f.box(0x2f323b, 0, 0.052, 0.118, 0.549, 0.009, 0.193)
  for (const x of [-0.247, 0.247]) {
    f.cyl('steel', x, 0.057, 0.198, 0.006, 0.003)
    f.cyl('steel', x, 0.057, 0.04, 0.006, 0.003)
    f.pipe('steel', x, 0.04, -0.138, x, 0.086, -0.072, 0.023)
  }
  f.soft(0xd9923c, -0.181, 0.065, 0.114, 0.122, 0.024, 0.105)
  f.prism(0x41271b, -0.177, 0.078, 0.114, 0.047, 0.039, 0.003, -quarter, -quarter)
  f.soft(0x777e8c, -0.056, 0.065, 0.114, 0.093, 0.024, 0.105)
  f.box('ink', -0.056, 0.078, 0.114, 0.034, 0.003, 0.034)
  f.cyl('ink', 0.163, 0.068, 0.114, 0.074, 0.023)
  f.cyl('steel', 0.163, 0.087, 0.114, 0.064, 0.019)
  f.cyl('metal', 0.163, 0.098, 0.114, 0.053, 0.004)
  f.cyl('ink', 0.192, 0.101, 0.128, 0.016, 0.004)
  for (let i = 0; i < 7; i++)
    f.box(i < 5 ? 0x169775 : 0x87573e, 0.039, 0.058, 0.163 - i * 0.015, 0.044, 0.004, 0.006)
  f.text('SmArt.Space', 0, 0.027, 0.227, 0.208, 0.026, 0xf5e7ca)
}

// A short piece of leader trails from a take-up spool on the other table.
function filmReel(s: Zone) {
  const reel = s.local(-0.058, 0, -0.032, -0.277)
  reel.cyl(0x939292, 0, 0.007, 0, 0.231, 0.014)
  reel.cyl(0x31262a, 0, 0.046, 0, 0.199, 0.064)
  reel.cyl('steel', 0, 0.083, 0, 0.231, 0.012)
  reel.cyl('metal', 0, 0.089, 0, 0.053, 0.009)
  reel.cyl('brass', 0, 0.094, 0, 0.027, 0.008)
  reel.cyl('ink', 0, 0.099, 0, 0.014, 0.002)
  const fine = reel.detail(7)
  for (let i = 0; i < 7; i++) {
    const angle = (i * halfTurn * 2) / 7
    const wheel = fine.local(0, 0.09, 0, angle)
    wheel.cyl(0x2a2025, 0, 0, 0.137, 0.051, 0.002)
    wheel.cyl(0x1d191e, 0, 0.001, 0.133, 0.043, 0.002)
    wheel.cyl('steel', 0, 0.002, 0.068, 0.005, 0.005)
  }
  const leader = fine.local(0.202, 0.034, 0.049)
  leader.box(0x742f23, 0, 0, 0.07, 0.004, 0.058, 0.221)
  for (let i = 0; i < 12; i++) {
    const z = -0.026 + i * 0.017
    leader.box(0x301c23, 0.002, 0, z, 0.003, 0.037, 0.015)
    for (const y of [-0.023, 0.023]) leader.box(0xf5d6a8, 0.002, y, z, 0.003, 0.004, 0.007)
  }
  leader.box(amber, 0, 0, 0.19, 0.003, 0.058, 0.022)
}

function darkHallEntry(s: Zone) {
  // The lobby is on the west side of the actual building.
  s.wall('ply', -4.597, 9.88, 7.55, 0.227, 4.07)
  s.wall('ply', 7.63, 9.88, 1.493, 0.227, 4.07)
  s.wall('ply', 3.028, 9.88, 7.718, 0.227, 1.14, 2.93)
  s.glaze(0.412, 9.881, 2.463, 2.93)
  s.glaze(5.686, 9.881, 2.416, 2.93)
  for (const x of [1.641, 4.47]) {
    s.box('metal', x, 1.462, 9.894, 0.095, 2.924, 0.126)
    s.box('steel', x, 1.132, 9.977, 0.04, 0.648, 0.031)
    s.box(amber, x, 0.074, 9.966, 0.068, 0.062, 0.025)
  }
  s.text(s.drawing.area.name, 1.866, 3.489, 9.996, 4.661, 0.819, 0x282024, null, 0, 0, 'italic')
  s.box(amber, 1.892, 3.054, 9.996, 4.22, 0.029, 0.008)
  s.text('LIVE', 5.69, 3.493, 9.998, 1.035, 0.323, 0xf9d383, 0x2c272c, 0, 0, 'mono')
  s.box(0x252631, -4.591, 2.022, 9.745, 7.521, 4.047, 0.04)
  s.box(0x252631, 3.03, 3.483, 9.745, 7.728, 1.101, 0.04)
  for (const x of [-6.94, -4.88, -2.82]) {
    s.box(0x211e2c, x, 1.914, 9.996, 1.451, 2.061, 0.008)
    s.text('STAGE', x, 2.453, 10, 1.243, 0.282, 0xf9e4c6)
    for (let i = 0; i < 7; i++) {
      s.box(
        [0xf5b866, 0xe2784e, 0xb45855][i % 3],
        x + (i - 3) * 0.162,
        1.724,
        10,
        0.069,
        0.339 + 0.63 * Math.abs(Math.cos(i * 0.758 + x)),
        0.011,
      )
    }
  }
}

function roadCase(s: Zone) {
  s.shade(0, 0, 2.14, 1.285)
  s.block(0, 0, 1.348, 0.796, 0.781)
  s.box(0x253148, 0, 0.435, 0, 1.327, 0.653, 0.762)
  for (const side of [-1, 1]) {
    for (const sign of [-1, 1]) {
      s.cyl('metal', 0.574 * side, 0.084, 0.311 * sign, 0.074, 0.066, 0.074, 0, quarter)
      s.box('steel', 0.638 * side, 0.449, 0.372 * sign, 0.055, 0.665, 0.049)
      s.box(0x959899, 0.627 * side, 0.745, 0.359 * sign, 0.103, 0.073, 0.114)
    }
    s.box('steel', side * 0.451, 0.518, 0.395, 0.102, 0.151, 0.019)
    s.box('ink', side * 0.451, 0.528, 0.409, 0.069, 0.056, 0.017)
  }
  for (const y of [0.153, 0.523, 0.756]) s.box('steel', 0, y, 0, 1.339, 0.039, 0.781)
  s.box(0x24252e, 0, 0.767, 0, 1.319, 0.028, 0.736)
  s.box(0xf2dfb3, 0, 0.387, 0.388, 0.664, 0.128, 0.017, 0, 0, 0.044)
  s.text('Side B  /  2018', 0, 0.393, 0.401, 0.585, 0.092, 0x272732, null, 0, 0, 'italic')
  s.site('radio', 0.135, 0.783, 0.087, -0.075)
  s.loose('paper', -0.391, 0.782, 0.181)
  // Two old reels still have the coloured leaders on them.
  for (const y of [0.807, 0.844]) {
    s.cyl(0xbebcb1, -0.39, y, -0.116, 0.132, 0.036)
    s.cyl(0x3e3832, -0.39, y + 0.019, -0.116, 0.098, 0.006)
    s.cyl(0x9a9ca3, -0.39, y + 0.024, -0.116, 0.034, 0.008)
  }
  s.box(0xd98151, -0.284, 0.872, -0.135, 0.09, 0.004, 0.016, -0.213)
}

function cableCrate(s: Zone) {
  s.shade(0, 0, 2.384, 1.374)
  s.block(0, 0, 1.786, 0.839, 0.876)
  s.box('ply', 0, 0.429, 0, 1.758, 0.706, 0.732)
  for (const x of [-0.701, 0.701]) {
    s.box('walnut', x, 0.06, 0, 0.156, 0.095, 0.812)
    s.box('oak', x, 0.451, 0.387, 0.089, 0.713, 0.067)
  }
  for (let j = 0; j < 3; j++) s.box('oak', 0, 0.14 + j * 0.311, 0.373, 1.771, 0.088, 0.033)
  s.box('oak', 0, 0.827, 0, 1.798, 0.098, 0.839)
  s.box(0x2e3638, 0.153, 0.447, 0.417, 0.789, 0.242, 0.016)
  s.text('SPARE CABLES', 0.153, 0.449, 0.429, 0.754, 0.116, 0xe4bd80, null, 0, 0, 'mono')
  s.site('carton', 0.384, 0.878, 0.091, 0.048)
  s.loose('parcel', -0.514, 0.877, 0.059, -0.143)
}

export function blackbox(zone: Zone) {
  // Face the stage toward the west portal. The front lounge and the operator
  // desk are separated by a fabric partition, with a passage behind the seats.
  const s = zone.local(0, 0, 0, -quarter)
  const darkBrick: Surface = { base: 'brick', tint: 0x465169 }
  s.floor({ base: 'tile', tint: 0x62606d }, 0, 0, 16.988, 19.993)
  s.box(0x1e202a, 0, 4.063, 0, 16.92, 0.105, 19.95)
  darkHallEntry(s)
  s.wall(darkBrick, -8.424, 0, 0.145, 19.992, 4.072)
  s.wall(darkBrick, 8.424, 0, 0.145, 19.992, 4.072)
  s.wall(darkBrick, 1.336, -9.907, 14.023, 0.183, 4.07)
  s.glaze(-8.233, -9.932, 0.22, 4.08)
  s.wall(0x323443, -6.906, -9.938, 2.537, 0.111, 1.31, 2.759)
  for (const x of [-5.675, -8.131]) s.box('metal', x, 1.392, -9.911, 0.088, 2.782, 0.169)
  s.text(s.drawing.area.name, -6.931, 3.385, -9.996, 2.354, 0.427, 0xf9d397, null, halfTurn)
  // Staggered ceiling baffles leave dark strips between warm and cool lights.
  for (let row = 0; row < 9; row++) {
    const z = -8.845 + row * 2.194
    for (let i = 0; i < 7; i++) {
      const x = -7.118 + i * 2.372
      const y = 3.884 - ((row + i) % 3) * 0.046
      s.box((i + row) % 2 ? 0x2c3039 : 0x20222e, x, y, z, 2.231, 0.163, 2.036)
      s.cyl(row < 6 ? 'ice' : 'light', x, y - 0.085, z, 0.084, 0.018)
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const z = -8.172 + i * 3.12
      drape(s.local(8.292 * side, 0, z, -side * quarter), 2.34, 3.793)
    }
    for (let i = 0; i < 7; i++) s.box(amber, side * 8.142, 0.117, -6.88 + i * 2.345, 0.03, 0.038, 0.234)
  }
  drape(s.local(-3.531, 0, -9.579), 3.925, 3.703)
  drape(s.local(6.814, 0, -9.578), 3.044, 3.703)
  stage(s.local(stageAt.x, 0, stageAt.z))
  projectionBooth(s)
  for (let row = 0; row < 8; row++) {
    const z = -4.677 + row * 1.037 + (row >= 5 ? 0.434 : 0)
    audience(s, -4.911, z, 5)
    audience(s, -0.127, z, 6)
    audience(s, 4.802, z, 5)
    for (const x of [1.516, 3.489]) {
      const tag = s.detail(8).local(x, 0.764, z + 0.286)
      tag.box('brass', 0, 0, 0, 0.138, 0.076, 0.018, 0, 0.13)
      tag.text('ABCDEFGH'[row], 0, 0, 0.011, 0.078, 0.071, 0x1b1720, null, 0, 0.13)
    }
  }
  s.wall(curtain, -4.677, 4.46, 7.299, 0.168, 3.87)
  s.text('SILENCE ON SET', -4.713, 2.493, 4.372, 2.04, 0.201, 0xbcafa0, null, halfTurn, 0, 'mono')
  for (let i = 0; i < 21; i++) {
    const x = -6.451 + i * 0.174
    const length = 0.102 + 0.426 * Math.cos(i * 0.61) ** 2 + 0.162 * Math.sin(i * 2) ** 2
    s.box(0x655f69, x, 1.891, 4.352, 0.054, length, 0.039)
  }
  drape(s.local(-4.68, 0, 4.558), 7.241, 3.827)
  s.wall(curtain, -0.996, 6.357, 0.151, 3.823, 3.85)
  drape(s.local(-0.925, 0, 6.36, quarter), 3.767, 3.815)
  marquee(s.local(-0.717, 1.642, 6.388, quarter), 1.524, 0.032)
  for (const z of [stand.z, 7.501]) pedestal(s.local(stand.x, 0, z), 0.424, stand.top, 'walnut')
  playbackDesk(s)
  filmReel(s.local(stand.x, stand.top, 7.501, 0.526))
  const foyerTable = s.local(1.529, 0, 6.496, quarter)
  pedestal(foyerTable, 0.483, 1.056, 'oak')
  foyerTable.site('folder', 0, 1.058, 0)
  const audio = s.local(-4.699, 0, 5.335)
  mixingDesk(audio)
  s.text('S O U N D', -4.51, 2.313, 4.704, 2.24, 0.311, 0xe0c198)
  for (const x of [-7.67, -1.672]) {
    const speakerDesk = s.local(x, 0, 5.362)
    speakerDesk.block(0, 0, 0.735, 0.752, 1.534)
    speaker(speakerDesk, 0, 0.746)
    speakerDesk.shade(0, 0, 1.352, 1.184)
  }
  const storage = s.local(7.753, 0, 4.05, -quarter)
  cabinet(storage, 1.606, 0.896, 0x333641, 'walnut')
  storage.site('drawer', 0, 0.897, 0.131)
  const rear = s.local(-3.522, 0, -8.559)
  trestle(rear, 2.567, 0.779, 0.795, 'walnut', 'ink')
  rear.site('tote', -0.608, 0.796, 0.127)
  rear.box(0x33373c, 0.486, 0.866, 0.027, 0.646, 0.137, 0.519)
  rear.box('metal', 0.478, 0.942, 0.04, 0.56, 0.022, 0.418)
  rear.text('BACKLINE', 0.472, 0.871, 0.296, 0.534, 0.089, 0xe5e7d1, null, 0, 0, 'mono')
  const bar = s.local(7.753, 0, 6.685, -quarter)
  cabinet(bar, 3.337, 0.986, 0x282937, 'oak')
  for (const dx of [-0.605, 0, 0.605]) {
    bar.cyl('steel', dx, 1.173, -0.081, 0.087, 0.362, 0.077)
    bar.cyl('ink', dx, 1.37, -0.081, 0.086, 0.037)
    bar.cyl('white', dx + 0.182, 1.049, 0.072, 0.038, 0.128, 0.054)
  }
  s.text('THANK YOU FOR WHISPERING', 8.331, 2.298, 6.652, 2.797, 0.207, 0xffdb9c, null, -quarter, 0, 'mono')
  strip(s, 6.694, 3.489, 6.705, 2.798, quarter)
  potted(s, 6.837, 8.803, 1.39)
  roadCase(s.local(7.327, 0, -7.732, -0.148))
  cableCrate(s.local(-5.278, 0, 9.064, halfTurn))
}

function skyPanels(s: Zone) {
  // The long light bars are tangent to a loose honeycomb of acoustic clouds.
  for (let row = 0; row < 7; row++) {
    const z = -8.126 + row * 2.644
    const count = row % 2 === 0 ? 7 : 6
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) * 0.5) * 2.89
      const y = 3.558 + s.rand() * 0.306
      const panel = s.local(x, y, z, Math.PI / 6)
      panel.hex('white', 0, 0, 0, 1.027, 0.092)
      panel.box('metal', 0, (4.109 - y) / 2, 0, 0.02, 4.109 - y, 0.02)
      const t = (((i + row * 2) % 6) * Math.PI) / 3
      strip(panel, Math.sin(t) * 1.124, -0.094, Math.cos(t) * 1.124, 1.094, t)
    }
  }
}

function tiers(s: Zone, places: number, pitch: number) {
  const w = places * pitch
  const stone: Surface = { base: 'ply', tint: 0xece1d4 }
  s.block(0, 0, w, 2.454, 1.74)
  s.shade(0, 0.813, w * 1.266, 2.694, 0.016, 0.33)
  const hues = [0x404149, 0x48bdc3, 0xfeb417, 0xea8814, 0x52535c, 0x1099a4]
  for (let row = 0; row < 3; row++) {
    const z = 0.816 * (1 - row)
    const h = 0.42 * (row + 1)
    s.box(stone, 0, h / 2, z, w, h, 0.816)
    s.box(0x807b70, 0, h - 0.05, z + 0.411, w, 0.041, 0.012)
    for (let i = 0; i < places; i++) {
      const x = (i + 0.5 - places / 2) * pitch
      const tone = hues[(i * 5 + row * 4 + (i % 3 === 2 ? 2 : 0)) % hues.length]
      const seat = s.local(x, h, z)
      const cushion = (x: number, y: number, depth: number, height: number, d: number, tilt: number) => {
        if (row === 0) seat.soft(tone, x, y, depth, pitch - 0.016, height, d, 0, tilt)
        else seat.box(tone, x, y, depth, pitch - 0.016, height, d, 0, tilt)
      }
      cushion(0, 0.037, 0.029, 0.075, 0.663, 0)
      cushion(0, 0.261, -0.317, 0.424, 0.134, -0.105)
      if (i % 3 === 0) sockets(s, x, h - 0.243, z + 0.413)
    }
  }
  for (const edge of [-1, 1]) {
    const x = (w / 2 + 0.357) * edge
    s.block(x, 0, 0.714, 2.45, 1.26)
    for (let i = 0; i < 9; i++) {
      const h = (i + 1) * 0.14
      const z = 1.088 - 0.272 * i
      s.box(stone, x, h / 2, z, 0.716, h, 0.272)
      s.box('steel', x, h + 0.003, z + 0.126, 0.716, 0.01, 0.022)
    }
  }
}

function shellChairs(s: Zone) {
  // Sixty movable chairs and another sixty seats along the stepped edges.
  const near = s.detail(15)
  for (let row = 0; row < 6; row++) {
    const z = -4.785 + row * 1.02
    s.block(0, z, 6.086, 0.551, 0.885)
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 0.625
      const chair = s.local(x, 0, z, (s.rand() - 0.5) * 0.066)
      chair.shade(0, 0, 0.82, 0.91, 0.017, 0.511)
      chair.box(paper, 0, 0.469, -0.015, 0.463, 0.055, 0.431)
      if (row === 0 || row === 5 || i === 0 || i === 9) {
        chair.soft(paper, 0, 0.653, 0.205, 0.463, 0.431, 0.059, 0, 0.159)
      } else {
        chair.box(paper, 0, 0.653, 0.205, 0.455, 0.428, 0.038, 0, 0.159)
      }
      near.box(0xd8d2c7, x, 0.427, z, 0.351, 0.038, 0.289)
      for (const side of [-1, 1])
        for (const leg of [-1, 1]) {
          near.beam(
            0x956844,
            x + side * 0.204,
            0.015,
            z + leg * 0.205,
            x + side * 0.133,
            0.444,
            z + leg * 0.121,
            0.035,
            0.035,
          )
        }
    }
  }
}

function slides(s: Zone) {
  s.wall(0x5c6066, 0, 0, 9.987, 2.691, 0.174)
  s.box({ base: 'carpet', tint: 0xc4bbb7 }, 0, 0.184, 0, 10, 0.025, 2.7)
  s.box('steel', 0, 0.172, 1.35, 10, 0.036, 0.023)
  for (const side of [-1, 1]) {
    speaker(s.local(4.677 * side, 0, 1.024, -side * 0.244), 0.198, 0.48)
    speaker(s.local(6.625 * side, 0, -1.129, -side * 0.31), 2.879, 0.279)
  }
  s.box('ink', 0, 2.099, -1.023, 6.731, 3.497, 0.073)
  s.box(0xbdd5de, 0, 2.094, -0.978, 6.58, 3.322, 0.036)
  s.cyl('metal', 0, 3.824, -1.018, 0.073, 6.897, 0.073, 0, quarter)
  // A local mountain motif instead of a copied screen or third-party logo.
  s.prism(0x316579, -0.243, 2.512, -0.952, 1.612, 1.119, 0.014)
  s.prism(0xc2d4d2, -0.243, 2.905, -0.936, 0.494, 0.344, 0.014)
  s.prism(0x4c9298, 0.533, 2.351, -0.923, 1.264, 0.797, 0.014)
  s.cyl(0xe4a431, 0.587, 2.871, -0.942, 0.181, 0.016, 0.181, quarter)
  s.text('ALMATY', 0, 1.613, -0.934, 3.708, 0.429, 0x254a5a)
  s.text('Ideas worth staying awake for', 0, 1.155, -0.933, 4.18, 0.243, 0x365875, null, 0, 0, 'normal')
  const projector = s.local(0, 0, 6.61, halfTurn)
  projector.box('white', 0, 3.18, 0, 0.568, 0.19, 0.416)
  projector.box('metal', 0, 3.741, 0, 0.042, 0.741, 0.042)
  projector.cyl('ink', -0.132, 3.181, 0.217, 0.084, 0.088, 0.084, quarter)
  projector.cyl('ice', -0.132, 3.181, 0.262, 0.069, 0.008, 0.069, quarter)
  projector.glow(-0.132, 3.181, 0.294, 0.83, 0xbaddff, 0.382)
  for (let i = 0; i < 12; i++) projector.box('metal', 0.286, 3.198, (i - 5.5) * 0.021, 0.012, 0.057, 0.008)
}

function flipchart(s: Zone) {
  s.shade(0, 0, 1.19, 0.994)
  s.block(0, 0, 0.837, 0.581, 1.841)
  s.box(0xd3ccbd, 0, 1.352, 0, 0.845, 1.119, 0.062, 0, -0.049)
  s.box(paper, 0, 1.355, 0.034, 0.795, 1.041, 0.029, 0, -0.049)
  for (const side of [-1, 1]) {
    s.pipe('metal', side * 0.385, 0.017, 0.302, side * 0.284, 1.733, 0, 0.016)
    s.pipe('metal', side * 0.385, 0.017, -0.302, side * 0.284, 1.733, 0, 0.016)
  }
  s.box(0x343941, 0, 1.865, 0.034, 0.804, 0.057, 0.071)
  s.box('steel', 0, 0.789, 0.087, 0.833, 0.033, 0.147)
  s.text('QUESTIONS?', 0, 1.696, 0.058, 0.649, 0.12, 0x344b61, null, 0, -0.049)
  for (let i = 0; i < 4; i++) {
    const x = i % 2 === 0 ? -0.124 : 0.124
    s.box(
      i % 3 ? 0xf4ca51 : 0xe88e7c,
      x,
      1.459 - Math.floor(i / 2) * 0.23,
      0.062,
      0.183,
      0.172,
      0.007,
      0,
      -0.049,
      0.12 * (s.rand() - 0.5),
    )
  }
  s.pipe(0x49759a, -0.249, 0.832, 0.089, -0.056, 0.832, 0.089, 0.012)
}

function arenaShell(s: Zone) {
  s.floor('stone', 0, 0, 20.984, 19.98)
  s.wall('white', 0, -9.905, 20.984, 0.187, 4.094)
  s.wall('white', 10.402, 0, 0.182, 19.806, 4.094)
  s.wall('white', -10.402, 2.671, 0.184, 14.458, 4.094)
  s.wall('white', -10.402, -8.528, 0.184, 2.705, 4.094)
  s.wall('white', -10.402, -5.864, 0.184, 2.627, 1.377, 2.717)
  const west = s.local(-10.398, 0, -5.863, -quarter)
  west.text('Amphitheatre', 0, 3.288, 0.094, 2.7, 0.43, 0x1d2830)
  for (const side of [-1, 1]) {
    west.box('metal', side * 1.302, 1.381, 0, 0.071, 2.762, 0.192)
    s.glaze(side * 7.524, 9.89, 1.691, 3.243)
    s.wall('white', side * 9.419, 9.907, 2.111, 0.168, 3.278)
    s.box('metal', side * 5.421, 2.83, 9.861, 2.557, 0.075, 0.144)
    s.box('glass', side * 5.421, 3.064, 9.887, 2.544, 0.389, 0.023)
    potted(s, side * 7.614, 8.768, 1.721)
    const p = s.local(side * 4.918, 0, 2.53)
    p.wall('white', 0, 0, 0.687, 0.732, 4.081)
    p.box('steel', 0, 0.106, 0, 0.714, 0.19, 0.745)
    p.shade(0, 0, 1.668, 1.838)
  }
  s.glaze(0, 9.89, 8.36, 3.242)
  s.wall('white', 0, 9.902, 20.987, 0.186, 0.841, 3.246)
  s.text('Amphitheatre', 0, 3.646, 9.998, 5.785, 0.6, 0x24353b)
  s.text('Conference hall', 0, 2.041, 9.925, 2.752, 0.293, 0x314a51, 0xf5f0e2)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      s.box(i % 2 ? 0x27a5b5 : 0xf2a617, side * (3.665 + i * 0.977), 3.645, 9.994, 0.771, 0.236, 0.012)
    }
  }
}

function festivalAlbum(s: Zone) {
  s.site('album', 0, 1.036, 0.046, 0.059)
  const photo = s.local(-0.031, 1.037, -0.26, -0.142)
  photo.box('ply', 0, 0.104, 0, 0.296, 0.208, 0.019, 0, -0.117)
  photo.box(paper, 0, 0.105, 0.012, 0.272, 0.193, 0.009, 0, -0.117)
  photo.box(0x63828b, 0, 0.124, 0.025, 0.247, 0.126, 0.009, 0, -0.117)
  photo.cyl(0xf8c269, 0.069, 0.164, 0.028, 0.019, 0.012, 0.019, quarter)
  for (const x of [-0.069, 0.024]) photo.prism(0xf7cd84, x, 0.103, 0.036, 0.111, 0.057, 0.007)
  photo.text('Spring talks', 0, 0.041, 0.036, 0.229, 0.039, 0x684626, null, 0, 0, 'italic')
  s.loose('paper', 0.301, 1.035, 0.028)
}

function breakTrolley(s: Zone) {
  s.block(0, 0, 1.791, 0.744, 0.936)
  s.shade(0, 0, 2.474, 1.261)
  for (const x of [-0.812, 0.812]) {
    for (const z of [-0.299, 0.299]) {
      s.cyl('metal', x, 0.092, z, 0.08, 0.046, 0.08, 0, quarter)
      s.box('steel', x, 0.544, z, 0.031, 0.782, 0.031)
    }
    s.box('steel', x, 0.971, 0, 0.032, 0.052, 0.628)
  }
  for (const y of [0.209, 0.571, 0.91]) s.box('ply', 0, y, 0, 1.791, 0.052, 0.744)
  for (const y of [0.255, 0.616]) {
    for (const x of [-0.519, 0, 0.519]) {
      s.box(0x4f817c, x, y + 0.091, 0, 0.463, 0.219, 0.546)
      s.box(0xf2eee0, x, y + 0.12, 0.281, 0.26, 0.071, 0.014)
      s.box('metal', x, y + 0.117, 0.294, 0.113, 0.016, 0.017)
    }
  }
  s.site('tin', -0.357, 0.938, 0.105, 0.049)
  s.loose('mug', 0.559, 0.937, 0.146, -0.44)
  s.cyl('white', 0.21, 0.949, -0.092, 0.176, 0.024)
  for (let j = 0; j < 3; j++)
    s.oval(
      j === 1 ? 0xc84024 : 0x9dba56,
      0.209 + 0.074 * Math.sin(j * 2.095),
      1.021,
      -0.093 + 0.082 * Math.cos(j * 2.095),
      0.132,
      0.134,
      0.134,
    )
}

export function arena(s: Zone) {
  arenaShell(s)
  skyPanels(s)
  slides(s.local(0, 0, -8.421))
  shellChairs(s)
  tiers(s.local(0, 0, 3.927, halfTurn), 8, 0.948)
  for (const side of [-1, 1]) tiers(s.local(side * 9.031, 0, -0.493, -side * quarter), 6, 1.014)

  const av = s.local(6.612, 0, -8.182)
  cabinet(av, 2.2, 0.867, 'ink', 0x383941)
  av.site('case', -0.444, 0.868, 0.136)
  av.cyl(0x687b76, 0.572, 0.982, 0.075, 0.081, 0.23, 0.081)
  av.cyl('ink', 0.572, 1.112, 0.075, 0.089, 0.03, 0.089)
  s.box('glass', 7.011, 1.76, -9.766, 2.684, 1.371, 0.041)
  s.text('SOUND CHECK   ✓', 6.948, 1.88, -9.719, 1.458, 0.154, 0x326472, null, 0, 0, 'italic')
  flipchart(s.local(-5.945, 0, -8.795, 0.349))
  const notes = s.local(-6.481, 0, -7.229)
  pedestal(notes, 0.638, 0.756, 'ply', 'white')
  notes.site('folder', 0, 0.757, 0.159)
  for (let i = 0; i < 3; i++) {
    notes.cyl('white', -0.268 + i * 0.193, 0.812, -0.253, 0.034, 0.111, 0.047)
    notes.cyl(0x7f5942, -0.268 + i * 0.193, 0.866, -0.253, 0.042, 0.006)
  }

  // Fabric tiles soften the long walls above the side benches.
  const tones = [0xb2bab6, 0x8ea5a2, 0x344351, 0xc2b69d, 0xe6a43f]
  for (const side of [-1, 1]) {
    for (let k = 0; k < 14; k++) {
      const x = side * 10.272
      const y = 2.341 + (k % 2) * 0.35
      const z = (k - 6.5) * 0.381 - 0.54
      s.box(tones[(k + 2) % tones.length], x, y, z, 0.101, 0.367, 0.369)
    }
    s.box(0x949493, side * 10.3, 0.055, 5.881, 0.023, 0.084, 7.848)
    s.box(0xc9c4bc, side * 8.835, 0.068, -9.798, 2.934, 0.097, 0.032)
  }
  potted(s, 8.908, -8.245, 1.697)
  // The additional depth in this plot is an open break area behind the tiers.
  s.box(0x34434c, 0, 0.674, 5.165, 7.59, 1.15, 0.055)
  s.text('The best seat is the empty one.', 0, 0.72, 5.207, 4.536, 0.319, 0xdfedeb, null, 0, 0, 'normal')
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) s.box(tones[i], side * (2.694 + i * 0.217), 0.723, 5.203, 0.14, 0.14, 0.026)
  }
  const welcome = s.local(-9.533, 0, 6.855, quarter)
  cabinet(welcome, 2.457, 0.936, 'white', 'oak')
  welcome.site('drawer', -0.511, 0.937, 0.127)
  welcome.text('Check-in', 0, 1.791, -0.751, 1.522, 0.292, 0x294256)
  welcome.plant(0.682, 0.936, -0.045, 0.481, 0x19535d)
  const bench = s.local(9.471, 0, 6.565, -quarter)
  bench.wall('ply', 0, 0, 2.889, 0.829, 0.587)
  bench.box(0x148690, 0, 0.847, -0.349, 2.891, 0.583, 0.153)
  bench.soft(0xe5ab2b, 0.458, 0.671, 0.038, 1.889, 0.154, 0.681)
  bench.site('tote', -0.918, 0.588, 0.105)
  for (const x of [-3.267, 0, 3.267]) {
    pedestal(s.local(x, 0, 7.514), 0.417, 1.034, 'white', 'ink')
  }
  festivalAlbum(s.local(-3.267, 0, 7.514))
  breakTrolley(s.local(9.575, 0, -5.839, -quarter))
}

const binding = [0x306465, 0x774334, 0x963d39, 0xb19554, 0xd5c4a2, 0x2f3f59, 0x483134, 0x846648]
const timber: Surface = { base: 'walnut', tint: 0xffedd1 }
const parchment = 0xbfae91

function volumes(s: Zone, width: number) {
  const books = s.detail(14)
  let start = -width / 2 + 0.057
  const end = width / 2 - 0.053 - s.rand() * 0.096
  if (width > 0.73 && s.rand() < 0.52) {
    for (let n = 0; n < 4; n++) {
      books.box(
        binding[Math.floor(s.rand() * binding.length)],
        start + 0.139,
        0.025 + n * 0.046,
        0.03,
        0.282,
        0.044,
        0.195,
        s.rand() * 0.08,
      )
    }
    start += 0.305
  }
  while (start + 0.087 < end) {
    const size = 0.049 + s.rand() * 0.052
    const x = start + size / 2
    const height = 0.202 + s.rand() * 0.12
    const color = binding[Math.floor(s.rand() * binding.length)]
    const depth = 0.103 + s.rand() * 0.055
    books.box(color, x, height / 2 + 0.002, depth - 0.096, size, height, 0.192)
    if (s.rand() < 0.273) books.box(parchment, x, height * 0.763, depth + 0.002, size * 0.838, 0.024, 0.005)
    start += size + 0.009
  }
}

function bookStack(s: Zone, w: number, rows: number) {
  const h = rows * 0.38 + 0.145
  s.box(timber, 0, h / 2, -0.16, w, h, 0.073)
  s.block(0, 0, w, 0.402, h)
  s.shade(0, 0, w * 1.53, 0.967)
  for (const sign of [-1, 1]) s.box(timber, (w / 2 - 0.023) * sign, h / 2, 0, 0.046, h, 0.413)
  for (let i = 0; i <= rows; i++) {
    const y = i * 0.38 + 0.116
    s.box(timber, 0, y, 0, w, 0.043, 0.412)
    if (i < rows) volumes(s.local(0, y + 0.021, 0.028), w)
  }
}

function pendant(s: Zone, x: number, y: number, z: number, ceiling: number, r: number) {
  s.pipe('metal', x, y + 0.095, z, x, ceiling, z, 0.009)
  s.cyl(0x2e292a, x, y + 0.063, z, r, r * 0.635, r * 0.35)
  s.cyl('brass', x, y + 0.144, z, r * 0.285, 0.077)
  s.cyl('bulb', x, y + 0.047 - r * 0.298, z, r * 0.91, 0.016)
  s.oval('bulb', x, y - 0.051, z, r * 0.404, 0.126, r * 0.404)
  s.glow(x, y - 0.113, z, r * 5.08, 0xf6bb64, 0.213)
}

function pennant(s: Zone, tone: number, index: number) {
  // Original mountain and astronomy emblems. The split tails sit proud of
  // the oak arch so the wall remains visible through the V-shaped cut.
  s.box(tone, 0, -0.169, 0, 1.278, 1.458, 0.022)
  s.prism(parchment, 0, -0.731, 0.015, 1.288, 0.36, 0.004)
  for (const side of [-1, 1]) {
    s.box(0xe6b869, side * 0.568, -0.137, 0.018, 0.028, 1.342, 0.011)
    s.beam(0xe6b869, 0, -0.497, 0.018, side * 0.573, -0.827, 0.018, 0.009, 0.032)
    s.beam(0xffd990, side * 0.32, -0.203, 0.021, 0, 0.037, 0.021, 0.016, 0.034)
    s.beam(0xffd990, side * 0.32, -0.203, 0.021, 0, -0.354, 0.021, 0.016, 0.034)
  }
  const tips = index + 4
  for (let i = 0; i < tips; i++) {
    s.box(0xf6cc7f, 0, 0.179, 0.022, 0.026, 0.296, 0.023, 0, 0, (i * Math.PI) / tips)
  }
  s.cyl('brass', 0, 0.181, 0.039, 0.068, 0.016, 0.068, quarter)
  s.box('brass', 0, 0.574, 0, 1.438, 0.041, 0.047)
}

function sconce(s: Zone) {
  s.cyl('brass', 0, 0, 0, 0.101, 0.112, 0.101, quarter)
  for (const side of [-1, 1]) {
    const x = 0.144 * side
    s.pipe('brass', 0, -0.05, 0.042, x, -0.102, 0.153, 0.014)
    s.pipe('brass', x, -0.102, 0.153, x, 0.036, 0.186, 0.014)
    s.cyl('brass', x, 0.044, 0.186, 0.036, 0.081, 0.058)
    s.oval('bulb', x, 0.159, 0.186, 0.081, 0.177, 0.081)
    s.glow(x, 0.181, 0.195, 0.671, 0xffb552, 0.285)
  }
}

function readingBay(s: Zone, tone: number, index: number) {
  const width = 2.224
  s.wall(timber, 0, -0.86, width, 0.074, 2.362)
  s.wall('stone', 0, -0.423, width, 0.89, 0.318)
  s.soft({ base: 'leather', tint: 0xaf4332 }, 0, 0.395, -0.408, width - 0.026, 0.154, 0.817)
  s.soft(0x922b2b, 0, 0.703, -0.727, width - 0.051, 0.526, 0.175, 0, -0.147)
  s.shade(0, 0.063, 2.574, 1.376)
  for (const side of [-1, 1]) {
    s.wall(timber, side * 1.119, 0, 0.072, 1.775, 2.27)
    s.soft(0x762c34, side * 0.99, 0.559, -0.36, 0.147, 0.222, 0.653)
  }
  // Build the coved ceiling from tangent wooden panels, then trim the lip.
  const arc = (i: number) => 2.268 - 0.385 * ((i - 6) / 6) ** 2
  const pitch = width / 12
  for (let i = 0; i < 12; i++) {
    const y = (arc(i) + arc(i + 1)) * 0.5
    const tilt = Math.atan((arc(i + 1) - arc(i)) / pitch)
    const span = pitch / Math.cos(tilt)
    const x = (i - 5.5) * pitch
    s.box(timber, x, y, 0, span + 0.008, 0.076, 1.784, 0, 0, tilt)
    s.box('oak', x, y, 0.885, span + 0.01, 0.096, 0.065, 0, 0, tilt)
    s.box(parchment, x, (2.36 + y) / 2, 0.827, pitch + 0.004, 2.36 - y, 0.048)
  }
  s.box(parchment, 0, 3.214, 0.831, 2.752, 1.734, 0.087)
  pennant(s.local(0, 3.442, 0.926), tone, index)
  pendant(s, 0, 1.931, -0.069, 2.319, 0.152)
}

function featureWall(s: Zone) {
  const colors = [0xdca335, 0x196759, 0x9b3432, 0x2c4772]
  for (let i = 0; i < 4; i++) {
    readingBay(s.local((i - 1.5) * 2.752, 0, -8.932), colors[i], i)
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.752
    bookStack(s.local(x, 0, -8.261), 0.513, 5)
    s.box(timber, x, 2.192, -8.324, 0.543, 0.344, 0.539)
    sconce(s.local(x, 2.863, -8.029))
  }
}

export function loungeChair(s: Zone, tint: number) {
  const leather: Surface = { base: 'leather', tint }
  s.shade(0, 0, 1.065, 1.172, 0.018, 0.644)
  s.block(0, 0, 0.747, 0.688, 0.832)
  s.oval(leather, 0, 0.412, 0, 0.764, 0.211, 0.709)
  s.oval(leather, 0, 0.619, -0.224, 0.764, 0.556, 0.273, 0, -0.26)
  for (const side of [-1, 1]) {
    s.oval(leather, side * 0.316, 0.551, -0.025, 0.152, 0.334, 0.589, 0, 0.264)
    for (const sign of [-1, 1])
      s.beam('metal', side * 0.275, 0.023, sign * 0.257, side * 0.173, 0.391, sign * 0.156, 0.036)
  }
}

export function bookPile(s: Zone) {
  for (let i = 0; i < 3; i++) {
    const volume = s.local(0, i * 0.046 + 0.021, 0, s.rand() * 0.546 - 0.273)
    volume.box(binding[Math.floor(s.rand() * binding.length)], 0, 0, 0, 0.222, 0.043, 0.289)
    volume.box(0xe1d1aa, 0.006, 0, 0, 0.217, 0.032, 0.282)
  }
}

function studyLamp(s: Zone) {
  s.cyl('brass', 0, 0.021, 0, 0.108, 0.04, 0.084)
  s.cyl('brass', 0, 0.196, 0, 0.017, 0.347)
  s.beam('brass', 0, 0.341, 0, 0, 0.412, 0.147, 0.024)
  s.oval(0x2f6957, 0, 0.406, 0.145, 0.341, 0.174, 0.193)
  s.box('bulb', 0, 0.349, 0.147, 0.286, 0.021, 0.135)
  s.glow(0, 0.312, 0.147, 0.543, 0xffca65, 0.219)
}

function libraryTable(s: Zone) {
  trestle(s, 3.684, 1.051, 0.822, timber, 'metal')
  s.box('brass', 0, 0.856, 0, 3.488, 0.035, 0.041)
  for (const x of [-0.968, 0.968]) {
    studyLamp(s.local(x, 0.826, -0.066))
    for (const side of [-1, 1]) {
      loungeChair(s.local(x, 0, 0.917 * side, (side > 0 ? halfTurn : 0) + s.rand() * 0.18 - 0.091), 0x4d362f)
    }
  }
  bookPile(s.local(1.469, 0.825, 0.211))
}

function constellation(s: Zone) {
  // Suspended paperbacks, some open, some shut. Sparse wires disappear first.
  const close = s.detail(10)
  for (let i = 0; i < 57; i++) {
    const x = ((i % 10) - 4.5) * 1.407 + (s.rand() - 0.5) * 0.727
    const z = (Math.floor(i / 10) - 2.5) * 2.125 + (s.rand() - 0.5) * 0.832
    const y = 3.031 + s.rand() * 0.711
    const tone = binding[i % binding.length]
    const yaw = s.rand() * Math.PI
    const a = s.rand() * 0.47 - 0.235
    close.box('metal', x, (4.022 + y) * 0.5, z, 0.004, 4.022 - y, 0.004)
    const book = s.local(x, y, z, yaw)
    if (i % 3 === 0) {
      for (const side of [-1, 1]) {
        const tilt = a + side * 0.423
        const center = side * 0.121 * Math.cos(tilt)
        const b = side * 0.121 * Math.sin(tilt)
        book.box(tone, center, b, 0, 0.249, 0.05, 0.329, 0, 0, tilt)
        book.box(parchment, center, b - 0.018, 0, 0.228, 0.027, 0.312, 0, 0, tilt)
      }
    } else {
      book.box(tone, 0, 0, 0, 0.248, 0.065, 0.349, 0, 0, a)
      book.box(parchment, 0.011, 0, 0, 0.236, 0.048, 0.341, 0, 0, a)
      const cover = book.detail(12)
      cover.box(0xd7ad73, 0.009, -0.034, 0, 0.128, 0.006, 0.127, 0, 0, a)
    }
  }
}

function libraryShell(s: Zone) {
  s.floor('oak', 0, 0, 19.998, 19.998)
  s.floor({ base: 'carpet', tint: 0xa48d8d }, 0, 0, 13.9, 10.091, 0.014)
  s.wall(timber, 0, -9.922, 19.998, 0.151, 4.109)
  s.box(0x232024, 0, 4.068, 0, 19.996, 0.079, 19.998)
  for (const side of [-1, 1]) {
    s.wall(timber, side * 9.903, -3.718, 0.177, 12.326, 4.109)
    s.glaze(side * 9.907, 7.366, 5.115, 3.493, quarter)
    s.wall(0x22564c, side * 9.911, 6.182, 0.166, 7.433, 0.628, 3.472)
    s.glaze(side * 5.996, 9.898, 7.827, 3.491)
    for (const x of [side * 2.092, side * 9.875]) s.wall(0x1f584c, x, 9.883, 0.194, 0.219, 3.487)
    s.wall(0x205247, side * 9.917, 2.466, 0.151, 0.174, 3.488)
    s.wall(0x205247, side * 9.921, 4.799, 0.15, 0.139, 3.488)
    const end = s.local(side * 9.917, 0, 3.617, side * quarter)
    end.text('Library', 0, 3.748, 0.081, 1.442, 0.325, 0xf2d69d)
  }
  s.wall(0x1e5148, 0, 9.89, 19.99, 0.205, 0.691, 3.414)
  s.box('brass', 0, 3.44, 9.996, 19.815, 0.034, 0.008)
  s.text('L I B R A R Y', 0, 3.755, 9.996, 3.881, 0.413, 0xf5dc9d)
  for (const z of [-6.81, 1.087, 6.94]) {
    for (const x of [-7.705, -2.535, 2.535, 7.705]) pendant(s, x, 3.04, z, 4.06, 0.351)
  }
  for (const side of [-1, 1]) {
    const p = s.local(side * 5.952, 0, -1.482)
    p.wall(0x205548, 0, 0, 0.733, 0.733, 4.058)
    p.box('brass', 0, 0.129, 0, 0.761, 0.069, 0.761)
    p.box('brass', 0, 3.673, 0, 0.774, 0.14, 0.774)
    p.shade(0, 0, 1.637, 1.604)
    sconce(p.local(0, 2.272, 0.369))
    s.wall(timber, side * 6.494, -1.486, 0.373, 1.996, 3.885)
    for (const dz of [-0.474, 0.474]) bookStack(p.local(side * 0.796, 0, dz, side * quarter), 0.949, 6)
  }
}

function scrapbook(s: Zone) {
  s.site('album', 0, 0.824, 0.274, -0.033)
  s.loose('paper', -0.431, 0.823, 0.296)
  s.box(0xc0a276, 0.392, 0.829, 0.237, 0.016, 0.013, 0.256, 0.313)
  s.box(0x913233, 0.417, 0.836, 0.148, 0.019, 0.013, 0.053, 0.313)
  const card = s.local(0.674, 0.825, 0.21, -0.105)
  card.box(paper, 0, 0.008, 0, 0.183, 0.008, 0.261)
  card.text('Borrowed', 0, 0.013, -0.075, 0.159, 0.037, 0x765430, null, 0, -quarter, 'italic')
  for (let i = 0; i < 5; i++) card.box(0x9a9381, 0, 0.013, -0.018 + i * 0.027, 0.138, 0.003, 0.004)
}

function listeningTable(s: Zone) {
  s.block(0, 0, 1.752, 0.765, 0.825)
  s.shade(0, 0, 2.36, 1.14)
  for (const end of [-1, 1])
    for (const side of [-1, 1]) {
      s.beam('walnut', side * 0.821, 0.024, end * 0.337, side * 0.692, 0.547, end * 0.244, 0.061)
      s.cyl('brass', side * 0.821, 0.061, end * 0.337, 0.041, 0.087, 0.035)
    }
  s.box('walnut', 0, 0.661, 0, 1.721, 0.257, 0.719)
  s.box('oak', 0, 0.801, 0, 1.752, 0.048, 0.765)
  for (let j = -13; j <= 13; j++) s.box(0x4d3223, 0.053 * j, 0.658, 0.361, 0.029, 0.161, 0.017)
  s.box('brass', 0, 0.665, 0.381, 0.427, 0.091, 0.025)
  s.text('17:45', 0, 0.666, 0.398, 0.33, 0.074, 0x442a21, null, 0, 0, 'mono')
  s.site('radio', 0.221, 0.827, 0.067, -0.095)
  s.loose('mug', -0.352, 0.826, 0.162, 0.296)
  bookPile(s.local(-0.636, 0.826, -0.131))
}

export function library(s: Zone) {
  libraryShell(s)
  featureWall(s)
  constellation(s)
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 3; i++) bookStack(s.local(sign * (6.504 + i * 1.19), 0, -9.57), 1.181, 5)
    for (let i = 0; i < 3; i++)
      bookStack(s.local(9.578 * sign, 0, -3.466 + i * 1.076, -sign * quarter), 1.079, 5)
    potted(s, sign * 8.894, -8.017, 1.812)
    potted(s, sign * 8.704, 8.867, 1.669)
    libraryTable(s.local(sign * 3.1, 0, -4.451))
    const pair = s.local(sign * 3.281, 0, 3.431)
    pedestal(pair, 0.576, 0.543, 'oak')
    bookPile(pair.local(-0.067, 0.545, 0.012))
    loungeChair(pair.local(-0.907, 0, -0.592, 0.9), 0xae4933)
    loungeChair(pair.local(0.957, 0, 0.561, -2.046), 0x107567)
    loungeChair(pair.local(0.337, 0, -1.141, -0.228), 0x1a7265)
  }

  // A runner guides the sight line toward the warm reading alcoves.
  for (const side of [-1, 1]) {
    s.floor(0xb39863, side * 1.172, 0, 0.024, 10, 0.015)
    s.floor(0x73603d, side * 1.21, 0, 0.018, 10, 0.015)
    s.floor(0xb39863, 0, side * 4.974, 2.359, 0.022, 0.016)
    for (let k = 0; k < 7; k++) {
      s.floor(
        k % 2 === 0 ? 0x94805e : 0x3e5856,
        side * 1.005,
        (k - 3) * 1.365,
        0.109,
        0.109,
        0.015,
        Math.PI / 4,
      )
    }
  }
  const reception = s.local(-4.657, 0, 7.472)
  cabinet(reception, 3.819, 0.976, timber, 'oak')
  reception.site('drawer', 0.96, 0.977, 0.108)
  reception.text('Returns', -0.56, 0.561, 0.363, 0.921, 0.203, 0xd6bb86, null, 0, 0, 'italic')
  bookPile(reception.local(-1.449, 0.979, -0.079))
  studyLamp(reception.local(-0.496, 0.979, -0.117))
  const cart = s.local(4.655, 0, 7.642)
  const brass = cart.detail(12)
  for (const side of [-1, 1]) {
    for (const dz of [-0.29, 0.29]) {
      brass.cyl('metal', side * 0.719, 0.094, dz, 0.077, 0.041, 0.077, 0, quarter)
      cart.box('brass', side * 0.719, 0.548, dz, 0.037, 0.83, 0.037)
    }
    cart.box('brass', side * 0.719, 0.966, 0, 0.031, 0.032, 0.609)
  }
  for (const y of [0.195, 0.509, 0.823]) {
    cart.box(timber, 0, y, 0, 1.459, 0.041, 0.658)
    if (y < 0.8) {
      bookPile(cart.local(0.418, y + 0.021, 0.02))
      bookPile(cart.local(-0.318, y + 0.021, 0.02))
    }
  }
  cart.block(0, 0, 1.474, 0.662, 0.843)
  cart.shade(0, 0, 2.279, 1.131)
  cart.site('tote', 0.044, 0.845, 0.062)
  const quiet = s.local(-8.926, 0, -5.884, quarter)
  trestle(quiet, 2.844, 1.16, 0.868, timber, 'metal')
  quiet.site('folder', 0.48, 0.869, 0.226)
  studyLamp(quiet.local(-0.938, 0.87, -0.188))
  loungeChair(quiet.local(-0.817, 0, 1.001, halfTurn + 0.208), 0x285944)
  quiet.text('A quiet place', 0, 2.171, -0.878, 2.982, 0.299, 0xf5d997, null, 0, 0, 'italic')
  const audio = s.local(8.914, 0, -5.831, -quarter)
  cabinet(audio, 2.651, 0.902, timber, 'oak')
  audio.site('case', -0.531, 0.903, 0.112)
  audio.text('Listening desk', 0, 1.978, -0.889, 2.262, 0.26, 0xf7d193)
  audio.box('leather', 0.604, 0.976, 0.011, 0.683, 0.143, 0.471)
  audio.cyl('ink', 0.604, 1.057, 0.011, 0.191, 0.023)
  audio.cyl(0xad4128, 0.604, 1.073, 0.011, 0.065, 0.014)
  audio.pipe('steel', 0.874, 1.098, -0.164, 0.748, 1.107, 0.082, 0.011)
  audio.box('metal', 0.74, 1.107, 0.088, 0.061, 0.032, 0.046)
  scrapbook(s.local(-3.1, 0, -4.451))
  listeningTable(s.local(9.011, 0, 0.729, -quarter))
}
