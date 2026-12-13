import { officeKit as office } from './cowork.ts'
import type { Surface, Zone } from './kit.ts'
import { desktop, panel, type Board } from './screens.ts'

const pi = Math.PI
const half = pi * 0.5
const both = [-1, 1]
const snow = 0xf3eee4
const cloud = 0xe8e3dd
const marigold = 0xf5bd22
const coral = 0xe06c5a
const ultramarine = 0x304da6
const lagoon = 0x1296b5
const rose = 0xc5357d
const petrol = 0x255463
const night = 0x202631
const shell = 0xb4bbb9
const editorial = [ultramarine, marigold, rose, petrol, coral, snow]
const polished: Surface = { base: 'leather', tint: 0xd3d3cc }

type Point = [x: number, z: number]

// Catmull-Rom tangents keep the path marks continuous at every bay, while
// the shallow strips stay part of the same static batches as the floor.
function pathStripe(s: Zone, points: Point[], color: number, y: number) {
  let [x, z] = points[0]
  const sample = (a: number, b: number, c: number, d: number, t: number) =>
    b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
  for (let i = 1; i < points.length; i++) {
    const a = points[Math.max(0, i - 2)]
    const b = points[i - 1]
    const c = points[i]
    const d = points[Math.min(i + 1, points.length - 1)]
    for (let j = 1; j <= 8; j++) {
      const nx = sample(a[0], b[0], c[0], d[0], j / 8)
      const nz = sample(a[1], b[1], c[1], d[1], j / 8)
      const dx = nx - x,
        dz = nz - z
      s.box(
        color,
        (nx + x) / 2,
        y,
        (nz + z) / 2,
        Math.hypot(dx, dz) + 0.012,
        0.003,
        0.071,
        -Math.atan2(dz, dx),
      )
      x = nx
      z = nz
    }
    if (i % 2 === 0 && i + 1 < points.length) {
      s.cyl(color, x, y + 0.002, z, 0.21, 0.003)
      s.cyl(color === coral ? 0x91453f : 0xae7c17, x, y + 0.004, z, 0.092, 0.003)
    }
  }
}

function ledArc(s: Zone, radius: number, y: number, count: number, mat: Surface = 'light') {
  const side = 2 * radius * Math.tan(pi / 26) + 0.01
  for (let n = 0; n < count; n++) {
    const theta = (2 * pi * n) / 26
    s.box(mat, radius * Math.sin(theta), y, radius * Math.cos(theta), side, 0.027, 0.031, theta)
  }
}

function baffle(s: Zone, color: number, lit = false) {
  const r = 0.774 + s.rand() * 0.223
  const y = 3.561 + s.rand() * 0.197
  for (const side of both)
    s.detail(18).box('metal', side * r * 0.62, (y + 5.108) * 0.5, 0, 0.011, 5.108 - y, 0.011)
  s.cyl(color, 0, y, 0, r, 0.088)
  if (lit) {
    ledArc(s, r + 0.129, y, 14)
    for (const angle of [0.23, 1.51, 2.924])
      s.detail(17).box(
        'steel',
        (r + 0.064) * Math.sin(angle),
        y,
        (r + 0.064) * Math.cos(angle),
        0.015,
        0.018,
        0.158,
        angle,
      )
  }
}

function band(s: Zone, width: number, tint: number) {
  s.box('ink', 0, 0.051, 0, width, 0.089, 0.041)
  s.box(tint, 0, 0.316, 0, width, 0.446, 0.03)
  for (let i = 0; i < 28; i++) {
    const t = (i + 1) / 29
    const fade = t * t * (3 - 2 * t)
    let color = 0
    for (const shift of [0, 8, 16]) {
      const channel = (tint >> shift) & 255
      const end = (snow >> shift) & 255
      color += Math.round(channel + (end - channel) * fade) << shift
    }
    s.box(color, 0, 0.54975 + i * 0.0215, 0, width, 0.0215, 0.03)
  }
}

function cupSeat(s: Zone, tint: number) {
  s.block(0, -0.018, 0.521, 0.493, 0.819)
  s.shade(0, 0, 0.944, 0.97, 0.025)
  s.cyl('steel', 0, 0.29, 0, 0.039, 0.31)
  s.oval(tint, 0, 0.441, 0, 0.54, 0.137, 0.519)
  for (let i = -7; i <= 7; i++) {
    const angle = i * 0.261
    const height = 0.383 - 0.212 * (i / 7) ** 2
    const x = -Math.sin(angle) * 0.249,
      z = -Math.cos(angle) * 0.249
    s.box(tint, x, 0.439 + height * 0.442, z, 0.078, height, 0.047, angle, -0.115)
    s.detail(9).box(
      tint,
      x * 1.077,
      0.446 + height * 0.921,
      z * 1.077,
      0.091,
      0.066,
      0.049,
      angle,
      -0.114,
      i * 0.104,
    )
  }
  for (let i = 0; i < 5; i++) {
    const foot = s.local(0, 0, 0, (i * 2 * pi) / 5)
    foot.beam('steel', 0, 0.158, 0, 0, 0.086, 0.271, 0.032, 0.031)
    foot.detail(13).cyl(night, 0, 0.054, 0.271, 0.036, 0.043, 0.036, 0, half)
  }
}

function cornerGlass(s: Zone, side: number, rim: Surface) {
  const r = 0.334
  for (let i = 0; i < 8; i++) {
    const yaw = (side * half * (i + 0.5)) / 8
    const pane = s.local(r * Math.sin(yaw), 0, r * Math.cos(yaw), yaw)
    const w = 2 * r * Math.tan(half / 16)
    pane.wall('glass', 0, 0, w + 0.002, 0.025, 2.713)
    pane.box('ink', 0, 0.055, 0, w + 0.014, 0.09, 0.069)
    pane.box('ink', 0, 2.7, 0, w + 0.014, 0.073, 0.072)
    pane.box(rim, 0, 2.855, 0, w + 0.026, 0.239, 0.095)
  }
}

function drapes(s: Zone, count: number) {
  const fabric = [0xb1a99f, 0xa19b92, 0x918a84, 0x9a948e, 0xb0a79d]
  for (let i = 0; i < count; i++) {
    const left = i % 2 === 0
    s.box(fabric[i % 5], 0.062 * i, 1.394, 0, 0.113, 2.607, 0.025, left ? 0.94 : -0.94)
  }
}

function recordMural(s: Zone, blue: boolean) {
  // The sleeve print uses arcs, dots and one record silhouette.
  const ink = blue ? 0x5b3344 : 0x194d52
  const red = blue ? 0xa14a45 : 0x579681
  const x = blue ? -0.393 : 0.31
  const y = 1.255
  const near = s.detail(19)
  for (let i = 0; i < 4; i++) {
    const r = 0.581 + i * 0.143
    for (let j = 0; j < 16; j++) {
      const a = ((j + 0.5) * pi) / 16
      near.box(
        i === 3 ? ink : red,
        x + r * Math.cos(a),
        y + r * Math.sin(a),
        0.002,
        0.023,
        2 * r * Math.tan(pi / 32) + 0.004,
        0.008,
        0,
        0,
        a,
      )
    }
  }
  s.cyl(red, x, y, 0.004, 0.441, 0.011, 0.441, half)
  s.cyl(snow, x, y, 0.012, 0.129, 0.011, 0.129, half)
  s.cyl(ink, x, y, 0.024, 0.039, 0.009, 0.039, half)
  const arm = blue ? 1 : -1
  for (let j = 0; j < 5; j++) {
    s.box(ink, arm * (0.642 + j * 0.124), y - 0.148, 0.003, 0.074, 0.427 + Math.cos(j * 1.495) * 0.324, 0.013)
  }
  for (let j = -3; j <= 3; j++) {
    near.cyl(ink, j * 0.113 + x, y - 0.602, 0.004, 0.024, 0.01, 0.024, half)
  }
  s.box(ink, 0, 0.055, 0.004, 3.04, 0.092, 0.013)
}

function meetingPod(s: Zone, blue: boolean) {
  const name = blue ? 'Bon Jovi' : 'Genesis'
  const tint = blue ? 0x00a7c4 : 0x22ae6e
  const shellColor = blue ? 0xfac735 : 0xd5d9d4
  const seat = blue ? 0x55aeb8 : 0x6f9834
  const side = blue ? 1 : -1
  const cornerX = 1.416 * side
  const cornerZ = 1.166
  const doorWidth = 1.114
  const paneEnd = -(1.66 - doorWidth) * side
  const center = (paneEnd + cornerX) * 0.5
  const paneWidth = Math.abs(cornerX - paneEnd)
  const edge = 1.75 * side
  s.floor('tile', 0, 0, 3.421, 2.894, 0.019)
  s.wall(snow, 0, -1.491, 3.495, 0.085, 2.972)
  s.wall(snow, -edge, 0, 0.099, 3.066, 2.972)
  band(s.local(0, 0, -1.439), 3.396, tint)
  band(s.local(-edge + 0.058 * side, 0, 0, side * half), 2.901, tint)
  s.wall('glass', center, 1.5, paneWidth, 0.027, 2.71)
  s.wall('glass', edge, (cornerZ - 1.48) * 0.5, 0.027, cornerZ + 1.48, 2.71)
  cornerGlass(s.local(cornerX, 0, cornerZ), side, shellColor)
  s.box('ink', paneEnd, 1.351, 1.5, 0.068, 2.703, 0.088)
  s.box('ink', -edge + side * 0.087, 1.351, 1.5, 0.073, 2.702, 0.089)
  s.box('ink', -side * 1.089, 2.381, 1.5, doorWidth, 0.079, 0.089)
  s.box('glass', -side * 1.089, 2.551, 1.5, doorWidth, 0.264, 0.029)
  s.box('ink', center, 0.055, 1.5, paneWidth, 0.09, 0.074)
  s.box('ink', edge, 0.055, -0.169, 0.075, 0.09, 2.671)
  s.box('ink', -side * 0.147, 2.698, 1.5, 3.141, 0.077, 0.073)
  s.box('ink', edge, 2.698, -0.169, 0.075, 0.078, 2.673)
  s.box(shellColor, -side * 0.146, 2.855, 1.5, 3.183, 0.238, 0.096)
  s.box(shellColor, edge, 2.855, -0.169, 0.091, 0.238, 2.671)
  s.box(shellColor, -edge - side * 0.052, 1.486, 0, 0.03, 2.977, 3.06)
  recordMural(s.local(-edge - side * 0.071, 0, 0, -side * half), blue)
  s.box(shellColor, 0, 1.486, -1.545, 3.518, 2.977, 0.033)
  s.soft(snow, 0, 2.842, -0.012, 3.474, 0.232, 2.986)
  s.box('ink', 0, 2.486, 1.563, 1.011, 0.22, 0.04)
  s.text(name, 0, 2.486, 1.585, 0.948, 0.162, 0xffffed)
  s.box('ice', 0, 2.705, 0, 1.159, 0.055, 0.56)
  const near = s.detail(12)
  for (const end of both) {
    near.box(0x69787c, 1.123 * end, 2.708, 0, 0.353, 0.043, 0.356)
    for (let i = 0; i < 7; i++) near.box(shell, 1.123 * end, 2.678, -0.144 + i * 0.048, 0.341, 0.021, 0.021)
  }
  // The sheer curtain is parked at the rounded corner, leaving the opening free.
  drapes(s.local(edge * 0.928, 0, 0.97, half), blue ? 27 : 17)
  drapes(s.local(side * 0.913, 0, 1.371, blue ? 0 : pi), 9)
  s.box('metal', 0, 1.633, -1.383, 1.676, 0.937, 0.044)
  s.box(blue ? 0x039bad : 0xb7c3c4, 0, 1.633, -1.354, 1.641, 0.9, 0.025)
  s.box('ink', -edge + side * 0.101, 1.62, -0.25, 0.087, 0.731, 1.21)
  s.box(0x142331, -edge + side * 0.153, 1.62, -0.25, 0.018, 0.697, 1.178)
  s.box(snow, -edge + side * 0.105, 0.284, 0.391, 0.043, 0.103, 0.101)
  s.box('metal', paneEnd + side * 0.097, 1.131, 1.536, 0.041, 0.337, 0.051)
  s.text('5 SEATS', paneEnd + side * 0.281, 1.621, 1.517, 0.37, 0.122, night, snow, 0, 0, 'mono')
  s.cyl('metal', -1.446 * side, 0.173, 0.587, 0.101, 0.289, 0.139)
  const table = s.local(0, 0, -0.231)
  table.shade(0, 0, 2.156, 1.932)
  table.block(0, 0, 1.248, 1.071, 0.756)
  table.box(snow, 0, 0.73, 0, 1.248, 0.052, 1.071)
  table.cyl('metal', 0, 0.37, 0, 0.192, 0.685, 0.112)
  table.cyl('metal', 0, 0.041, 0, 0.366, 0.049)
  for (const end of both) {
    cupSeat(s.local(end * 0.924, 0, -0.126, -end * half), seat)
    cupSeat(s.local(end * 0.369, 0, -1.039, 0), seat)
  }
  cupSeat(s.local(side * 0.835, 0, 0.526, pi + side * 0.603), seat)
  table.site(blue ? 'case' : 'folder', 0, 0.756, 0.276)
  table.plant(0.253 * side, 0.756, -0.244, 0.296, 0x38454b)
  near.cyl('metal', 0.014, 0.815, -0.385, 0.036, 0.111)
  for (let i = 0; i < 4; i++)
    near.pipe(editorial[i], 0.011, 0.804, -0.386, (i - 1.5) * 0.025, 0.918 + s.rand() * 0.033, -0.379, 0.005)
}

function disc(s: Zone, label: number, size: number) {
  s.cyl(0x1a1c21, 0, 0, 0, size, 0.034, size, half)
  s.cyl(0x2f3237, 0, 0, 0.018, size * 0.947, 0.009, size * 0.947, half)
  s.cyl(0x1c1f28, 0, 0, 0.023, size * 0.919, 0.009, size * 0.919, half)
  s.cyl(label, 0, 0, 0.03, size * 0.327, 0.011, size * 0.327, half)
  s.detail(10).cyl('ink', 0, 0, 0.04, size * 0.033, 0.007, size * 0.033, half)
}

function turntable(s: Zone, label: number) {
  s.box(0x394048, 0, 0.047, 0, 0.504, 0.094, 0.456)
  s.box('metal', 0, 0.095, 0, 0.486, 0.012, 0.443)
  s.cyl('steel', -0.027, 0.114, -0.004, 0.182, 0.036)
  s.cyl('ink', -0.027, 0.137, -0.004, 0.163, 0.018)
  s.cyl(label, -0.027, 0.149, -0.004, 0.055, 0.009)
  s.cyl('steel', -0.027, 0.166, -0.004, 0.006, 0.027)
  s.cyl('steel', 0.18, 0.148, -0.138, 0.033, 0.099)
  s.pipe('steel', 0.18, 0.191, -0.138, 0.11, 0.181, 0.086, 0.008)
  s.pipe('steel', 0.11, 0.181, 0.086, 0.065, 0.159, 0.099, 0.008)
  s.box(0x292e33, 0.067, 0.165, 0.096, 0.045, 0.023, 0.026, 0.44)
  s.detail(12).box({ base: 'light', tint: 0x79e39a }, -0.199, 0.106, 0.184, 0.046, 0.011, 0.034)
}

function mixer(s: Zone) {
  s.box('ink', 0, 0.073, 0, 0.432, 0.146, 0.465)
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.079
    s.box(0x58606d, x, 0.149, 0.09, 0.008, 0.006, 0.166)
    s.box(i === 4 ? coral : snow, x, 0.163, 0.023 + s.rand() * 0.126, 0.039, 0.032, 0.016)
    for (let j = 0; j < 3; j++)
      s.detail(9).cyl(j === 0 ? 0x64b39c : 0x38454b, x, 0.161, -0.061 - j * 0.057, 0.017, 0.035)
  }
}

function speaker(s: Zone) {
  s.box('ink', 0, 0.366, 0, 0.421, 0.732, 0.394)
  s.box(0x40434c, 0, 0.37, 0.196, 0.379, 0.687, 0.015)
  for (const y of [0.237, 0.561]) {
    const r = y < 0.4 ? 0.164 : 0.092
    s.cyl(0x16191f, 0, y, 0.21, r, 0.033, r, half)
    s.cyl(0x313639, 0, y, 0.232, r * 0.731, 0.035, r * 0.618, half)
    s.oval('metal', 0, y, 0.242, 0.092, 0.087, 0.044)
  }
}

function broadcast(s: Zone) {
  s.wall(0x20303e, 0, 0, 7.491, 0.181, 3.672)
  s.box('metal', 0, 0.101, 0.103, 7.493, 0.137, 0.048)
  for (let i = -4; i <= 4; i++) {
    for (let j = 0; j < 3; j++) {
      if (j === 1 && Math.abs(i) <= 1) continue
      disc(s.local(i * 0.768, 1.458 + j * 0.72, 0.118), editorial[(i + 6 + 2 * j) % 6], 0.32)
    }
  }
  office.galleryLabel(s.local(0, 2.167, 0.183), 'VINYL CLUB', 'WEEKDAY LISTENING', 2.267, 0xffcf5c)
  const booth = s.local(0, 0, 2.013)
  office.storage(booth, 3.657, 'walnut', 1.019)
  for (const side of both) {
    turntable(booth.local(side * 0.623, 1.019, 0), side > 0 ? coral : marigold)
    speaker(booth.local(side * 1.478, 1.019, 0, -side * 0.154))
    booth.pipe('ink', side * 0.653, 1.083, -0.204, side * 0.906, 0.114, -0.33, 0.013)
  }
  booth.device('turntable', 0, 1.117, 0, 1.86, 0.236, 0.522)
  mixer(booth.local(0, 1.019, 0))
  office.storage(s.local(2.291, 0, 0.396), 2.363, 'ink', 0.886)
  s.site('drawer', 2.712, 0.886, 0.401)
  s.plant(1.557, 0.886, 0.412, 0.456, 0xb85e3e)
  s.detail(14).box('bulb', 0, 3.521, 0.146, 6.761, 0.032, 0.047)
}

function albumRack(s: Zone, hasPhotos = false) {
  const w = 1.621
  s.block(0, 0, w, 0.59, hasPhotos ? 0.99 : 1.153)
  s.shade(0, 0, w * 1.741, 1.273)
  s.box('ply', 0, 0.543, 0, w, 0.894, 0.59)
  s.box('metal', 0, 0.073, 0, w - 0.092, 0.119, 0.49)
  if (hasPhotos) {
    // Leave two LP bins covered with a single top for the concert scrapbook.
    s.box(0x39465b, 0.398, 1.009, 0, 0.796, 0.038, 0.587)
    s.block(0.398, 0, 0.796, 0.587, 0.038, 0.99)
    s.box(night, 0.398, 0.835, 0.298, 0.713, 0.158, 0.023)
    s.text('LIVE SESSIONS', 0.398, 0.835, 0.311, 0.651, 0.072, snow, null, 0, 0, 'mono')
    s.site('album', 0.393, 1.028, 0.045)
    s.block(-0.399, 0, 0.785, 0.587, 0.246, 0.989)
  }
  for (let column = 0; column < (hasPhotos ? 2 : 4); column++) {
    const x = (column - 1.5) * 0.394
    s.box('oak', x, 0.918, 0, 0.377, 0.263, 0.591)
    for (let i = 0; i < 9; i++) {
      const c = editorial[(i + column) % editorial.length]
      s.box(c, x, 1.058, -0.231 + 0.051 * i, 0.347, 0.353, 0.019, 0, -0.096)
    }
    const cover = s.detail(14)
    cover.cyl(0x243041, x, 1.119, 0.188, 0.073, 0.017, 0.073, half)
    cover.box(snow, x, 1.198, 0.176, 0.227, 0.012, 0.014)
  }
}

function listeningStation(s: Zone) {
  // A low walnut hi-fi unit with a slatted door and a stack of cassettes.
  const w = 1.651,
    top = 0.566
  s.block(0, 0, w, 0.612, top)
  s.shade(0, 0, 2.731, 1.207)
  s.box('walnut', 0, 0.364, 0, w, 0.404, 0.612)
  s.box(night, 0, 0.357, 0.311, 1.598, 0.331, 0.021)
  s.box('steel', -0.285, 0.366, 0.329, 0.954, 0.033, 0.028)
  for (const side of both) {
    for (const end of both) {
      s.pipe('walnut', 0.654 * side, 0.184, 0.188 * end, 0.722 * side, 0.017, 0.246 * end, 0.034)
      s.cyl('brass', 0.722 * side, 0.032, 0.246 * end, 0.036, 0.048)
    }
  }
  const near = s.detail(14)
  for (let i = 0; i < 15; i++) near.box('walnut', 0.235 + i * 0.039, 0.357, 0.339, 0.022, 0.314, 0.026)
  for (let i = 0; i < 3; i++) {
    const stack = near.local(-0.516, top + i * 0.028, 0.043, i * 0.148)
    stack.box([night, snow, coral][i], 0, 0.014, 0, 0.164, 0.028, 0.109)
    stack.box(0xd7cfc6, 0, 0.016, 0.056, 0.123, 0.013, 0.003)
    for (const side of both) stack.cyl(night, side * 0.029, 0.029, 0, 0.013, 0.004)
  }
  headset(near.local(0.518, top, -0.032, -0.133))
  s.site('radio', -0.024, top, 0.059)
}

// The entry wall is visible across the stair landing. Its two edges lead
// around to the music rooms and the record booth respectively.
function vinylEntrance(s: Zone) {
  const sleeve = s.local(-1.412, 1.852, 0.017)
  sleeve.box(marigold, 0, 0, 0, 2.094, 2.094, 0.029, 0, 0, -0.119)
  sleeve.box(snow, 0.147, 0.045, 0.018, 2.047, 2.047, 0.016, 0, 0, 0.163)
  disc(sleeve.local(0.116, 0.047, 0.054), marigold, 0.928)
  const arm = sleeve.local(0.864, 0.844, 0.123)
  arm.cyl('steel', 0, 0, 0, 0.123, 0.058, 0.123, half)
  arm.beam(night, 0, 0, 0, -0.167, -0.88, 0, 0.054, 0.049)
  arm.beam(night, -0.167, -0.88, 0, -0.279, -1.042, 0, 0.052, 0.05)
  arm.box(coral, -0.283, -1.035, 0.012, 0.101, 0.178, 0.061, 0, 0, -0.594)
  s.text('VINYL', 1.27, 2.132, 0.024, 2.683, 0.902, night)
  s.text('C L U B', 1.284, 1.474, 0.024, 2.642, 0.541, snow)
  s.box(night, 1.279, 1.041, 0.022, 2.437, 0.037, 0.024)
  for (const side of both) {
    s.box(night, side * 1.351, 0.417, 0.022, 2.622, 0.371, 0.04)
    s.text(side < 0 ? '←   Meeting pods' : 'Turntables   →', side * 1.351, 0.417, 0.047, 2.408, 0.239, snow)
    s.box('light', side * 1.578, 3.221, 0.031, 2.877, 0.025, 0.04)
  }
}

// A transparent corner shelters the listening sofas. The panels wrap the
// same way as the smaller glazed meeting booths on this side of the landing.
function listeningCove(s: Zone) {
  const radius = 0.528
  const height = 2.781
  const segments = 5
  const delta = half / segments
  for (let i = 0; i < segments; i++) {
    const a = delta * (i + 0.5)
    const r = radius * Math.cos(delta / 2)
    const panel = s.local(-r * Math.cos(a), 0, r * Math.sin(a), a - half)
    const w = 2 * radius * Math.sin(delta / 2)
    panel.wall('glass', 0, 0, w + 0.001, 0.023, height)
    panel.box('ink', 0, 0.062, 0, w + 0.004, 0.091, 0.079)
    panel.box('ink', 0, height - 0.039, 0, w + 0.004, 0.082, 0.081)
  }
  const margin = s.local(-radius, 0, -1.091, -half)
  margin.glaze(0, 0, 2.18, height)
  const print = margin.local(-0.501, 1.606, 0.042)
  print.box(0x244655, 0, 0, 0, 0.93, 0.222, 0.017)
  print.text('LISTENING', 0, 0, 0.011, 0.847, 0.097, snow, null, 0, 0, 'mono')
  const run = s.local(1.557, 0, radius)
  run.glaze(0, 0, 3.115, height)
  for (let i = 0; i < 25; i++) {
    const x = (i - 12) * 0.119
    const h = 0.077 + 0.668 * Math.cos(i * 0.648) ** 2 * Math.sin(i * 0.258) ** 2
    run.box(i % 5 === 0 ? coral : petrol, x, 1.531, 0.016, 0.05, h, 0.009)
  }
  for (const [x, z] of [
    [-radius, -2.18],
    [3.111, radius],
  ]) {
    s.box('metal', x, 3.917, z, 0.031, 2.372, 0.03)
  }
}

function clubApproach(s: Zone) {
  // Local origin at the axis of the west stair. The stripe always goes
  // around the closed rail and keeps its painted stair approach clear.
  pathStripe(
    s,
    [
      [0, 3.561],
      [1.387, 3.366],
      [2.263, 2.711],
      [2.633, 1.566],
      [2.831, 0.236],
      [3.923, -0.256],
      [4.931, -0.69],
      [5.196, -1.956],
      [5.193, -3.71],
      [5.651, -4.994],
      [7.325, -5.442],
    ],
    marigold,
    0.013,
  )
  pathStripe(
    s,
    [
      [0.228, 5.858],
      [0.298, 4.931],
      [1.064, 3.929],
      [2.263, 2.711],
    ],
    coral,
    0.016,
  )
  listeningCove(s.local(4.086, 0, 4.709))
  baffle(s.local(2.302, 0, 3.912, 0.127), marigold, true)
}

export function vinyl(s: Zone) {
  s.floor(polished, 0, 0, 19.965, 16.952)
  pathStripe(
    s,
    [
      [-1.582, 8.244],
      [-1.399, 5.217],
      [0.342, 3.781],
      [0.821, 1.083],
      [-0.834, -2.291],
      [-4.675, -2.942],
      [-5.311, -5.799],
      [-4.965, -8.216],
    ],
    marigold,
    0.013,
  )
  pathStripe(
    s,
    [
      [0.97, 8.229],
      [1.586, 5.89],
      [0.173, 3.414],
      [-0.757, 1.021],
      [0.32, -1.808],
      [4.368, -2.903],
      [5.079, -5.68],
      [5.819, -8.172],
    ],
    coral,
    0.016,
  )
  meetingPod(s.local(-4.252, 0, 0.422, 0.167), true)
  meetingPod(s.local(4.186, 0, 0.016, -0.244), false)
  broadcast(s.local(-0.028, 0, -7.581))
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 4; j++) {
      const n = i * 4 + j
      if ((i === 2 && j === 0) || (i === 3 && j === 1)) continue
      const light = s.local(-7.629 + i * 3.765, 0, -5.381 + 3.718 * j, 1.711 * n)
      baffle(light, [snow, ultramarine, 0xe98925, 0xd6467c, 0xffca32][n % 5], n % 2 === 0)
    }
  }
  s.wall(0xdc8094, 8.912, 0.416, 0.145, 6.097, 3.299)
  vinylEntrance(s.local(8.992, 0, 0.416, half))
  const wall = s.local(8.819, 0, 0.46, -half)
  for (let i = -18; i <= 18; i++) {
    const h = 0.219 + 1.639 * Math.pow(Math.sin(i * 0.46), 2) * (1 - Math.abs(i) / 23)
    wall.box(
      [0x121c30, 0xfdf0d8, 0x224b5b][Math.abs(i) % 3],
      i * 0.155,
      1.588,
      0,
      h * 0.035 + 0.055,
      h,
      0.012,
    )
  }
  wall.text('N E W   W A V E', 0, 2.681, 0.027, 3.928, 0.323, 0x141a2f)
  listeningStation(s.local(8.485, 0, -1.289, -half))
  office.podSofa(s.local(8.118, 0, 1.137, -half), 2.456, 0x33495a)
  office.podSofa(s.local(7.976, 0, 5.925, -half), 2.481, 0x33495a)
  office.pedestalTable(s.local(6.655, 0, 5.427), 'white', 0.466)
  s.site('tote', 6.655, 0.746, 5.483)
  office.bucketSeat(s.local(5.736, 0, 5.185, 1.016), 0x1a8999)
  albumRack(s.local(7.716, 0, -4.664, -0.147))
  albumRack(s.local(-7.921, 0, -5.12, 0.314), true)
  office.fig(s, 7.951, -6.352, 1.941, 0x515861)
  const low = s.local(-6.137, 0, 5.447)
  office.podSofa(low.local(-1.483, 0, 0, half), 2.442, 0x30597f)
  office.podSofa(low.local(0.017, 0, 1.554, pi), 2.028, 0x30597f)
  office.pedestalTable(low, 'oak', 0.571, 0.489)
  office.magazine(low.local(0.117, 0.489, 0.023, -0.407), rose, 'B SIDE')
  office.bucketSeat(low.local(1.352, 0, -0.208, -1.381), 0xc4694c)
  office.fig(s, -8.744, 4.287, 1.692, 'metal')
  clubApproach(s.local(-12, 0, 2.5))
}

function boothReturn(s: Zone) {
  s.glaze(0, 0, 2.402, 2.563)
  s.box('ink', 0, 1.308, 0.032, 0.043, 2.51, 0.048)
  const stripe = s.local(-0.505, 1.459, 0.024)
  stripe.box(0xd6dacf, 0, 0, 0, 0.846, 0.177, 0.009)
  stripe.text('Phone Booth', 0, 0, 0.007, 0.774, 0.117, 0x474e53)
  for (let i = 0; i < 5; i++) s.detail(12).box(0xbcc5b7, 0.208 + 0.184 * i, 1.453, 0.018, 0.122, 0.021, 0.006)
}

// Shallow drop-in desk on the end of the white seating alcove. The opening
// has one clipped upper corner, like the orange desk visible at the SP3 fork.
function dropIn(s: Zone) {
  const tint = 0xd54e21
  s.block(0, 0.158, 2.407, 0.323, 2.992)
  s.box(tint, 0, 1.267, 0.018, 2.252, 2.511, 0.031)
  s.box(0xf8f4eb, -1.133, 1.39, 0.159, 0.181, 2.771, 0.336)
  s.box(0xf8f4eb, 1.131, 1.39, 0.159, 0.178, 2.771, 0.336)
  s.box(tint, -0.241, 2.473, 0.172, 1.615, 0.073, 0.309)
  s.box(snow, 0, 2.76, 0.154, 2.443, 0.578, 0.344)
  // Rotate a right isosceles prism so its apex lands on the frame corner.
  s.prism(snow, 0.927, 2.354, 0.181, 0.672, 0.336, 0.31, 0, 0, -pi / 4)
  s.box(tint, 0.795, 2.223, 0.164, 0.673, 0.036, 0.306, 0, 0, -pi / 4)
  s.box('light', -0.172, 2.427, 0.27, 1.118, 0.023, 0.046)
  s.box(0x383639, 0, 0.083, 0.069, 2.116, 0.136, 0.108)
  s.box('white', 0, 0.421, 0.039, 0.851, 0.086, 0.019)
  s.box('white', 0.572, 0.958, 0.041, 0.369, 0.106, 0.025)
  for (const x of [0.467, 0.572, 0.678])
    s.detail(12).cyl(0x777979, x, 0.955, 0.057, 0.032, 0.012, 0.032, half)
  s.box('ply', 0, 0.763, 0.339, 1.86, 0.059, 0.591)
  s.box(snow, 0, 0.798, 0.339, 1.867, 0.013, 0.598)
  s.block(0, 0.341, 1.864, 0.594, 0.805)
  for (const side of both) {
    s.pipe('steel', side * 0.753, 0.227, 0.068, side * 0.753, 0.73, 0.551, 0.019)
    s.box('metal', side * 0.753, 0.72, 0.294, 0.069, 0.034, 0.511)
  }
  office.notebook(s.detail(14).local(-0.169, 0.805, 0.357, 0.117), petrol, 'notes')
  office.cup(s.detail(11).local(0.536, 0.805, 0.323), petrol)
  office.bucketSeat(s.local(-0.294, 0, 0.934, pi + 0.234), 0x52737e)
}

function planterWall(s: Zone) {
  s.block(0, 0.116, 1.962, 0.225, 1.965, 0.581)
  s.box(0x253f43, 0, 1.568, 0.026, 1.965, 1.974, 0.033)
  for (const sign of both) {
    s.box('metal', sign * 0.943, 1.566, 0.132, 0.044, 1.966, 0.231)
  }
  for (let i = 0; i < 4; i++) s.box('ply', 0, 0.611 + i * 0.637, 0.131, 1.941, 0.037, 0.247)
  s.box('ply', 0.129, 1.252, 0.119, 0.039, 1.277, 0.194)
  s.box('ply', -0.371, 2.203, 0.119, 0.039, 0.616, 0.194)
  for (const [x, y] of [
    [-0.447, 0.632],
    [0.541, 1.269],
    [-0.683, 1.909],
    [0.255, 1.909],
  ]) {
    s.plant(x, y, 0.157, 0.499, 0xe2dccc)
  }
  const near = s.detail(14)
  for (let i = 0; i < 5; i++) {
    const h = 0.148 + 0.18 * Math.sin(i * 0.964) ** 2
    near.box(
      [snow, coral, petrol, cloud, marigold][i],
      -0.779 + 0.101 * i,
      1.269 + h * 0.5,
      0.131,
      0.096,
      h,
      0.191,
    )
    near.box(snow, -0.779 + 0.101 * i, 1.334, 0.227, 0.062, 0.017, 0.004)
  }
  for (let i = 0; i < 3; i++) {
    near.box([0x8d694d, 0x9e8974, 0x936948][i], 0.544, 0.704 + i * 0.134, 0.146, 0.451, 0.121, 0.202)
    near.box(snow, 0.544, 0.703 + i * 0.134, 0.249, 0.122, 0.047, 0.006)
  }
}

function junction(s: Zone) {
  // The corridor around the stair is four metres wide here. Continue the
  // polished floor across the join, leaving the stair's own stripe visible.
  s.floor(polished, 12.5, 6.183, 4.116, 4.562, 0.008)
  dropIn(s.local(8.735, 0, 5.54, half))
  callPod(s.local(5.348, 0, 1.867, pi), 7, 0x905847)
  const accent = s.local(5.348, 0, 3.112)
  for (const side of both) {
    accent.box(0x243340, side * 0.938, 1.622, 0, 0.032, 1.643, 0.039)
  }
  accent.box(0x243340, 0, 0.813, 0, 1.888, 0.032, 0.039)
  accent.text('ON CALL', 0, 2.294, 0.022, 1.298, 0.188, 0x2a4749, null, 0, 0, 'mono')
  const canopy = s.local(4.231, 0, -0.055)
  canopy.box(0x282b31, 0, 4.138, 0, 12.397, 0.153, 8.068)
  for (const z of [-3.099, -0.882, 1.174, 3.084]) {
    canopy.box(0x414447, 0, 3.986, z, 12.381, 0.243, 0.576)
    for (let i = -2; i <= 2; i++) canopy.detail(17).box(0x303237, 2.391 * i, 3.988, z, 0.054, 0.263, 0.591)
  }
  const entry = s.local(12.51, 0, 5.927)
  entry.box(0x282b31, 0, 4.122, 0, 6.167, 0.196, 4.636)
  for (const x of [-2.081, 0, 2.081]) {
    entry.box(0x404143, x, 4.003, 0, 0.637, 0.164, 4.589)
    const vent = entry.detail(16).local(x, 3.916, 1.477)
    vent.box(0x484b4f, 0, 0, 0, 0.623, 0.024, 0.563)
    for (let i = 0; i < 4; i++) {
      vent.box(
        i % 2 === 0 ? 0x252626 : 0x43494b,
        0,
        -0.014 - 0.009 * i,
        0,
        0.539 - i * 0.087,
        0.021,
        0.479 - i * 0.087,
      )
    }
  }
  baffle(s.local(9.183, 0, 6.166, 0.874), 0x2957aa)
  baffle(s.local(11.787, 0, 5.991, 2.114), snow, true)
  planterWall(s.local(4.231, 0, 1.878, -half))
}

function callPod(s: Zone, id: number, color: number) {
  const side = id % 2 === 0 ? 1 : -1
  const chair = -side
  s.floor('tile', 0, 0, 2.143, 2.404, 0.018)
  s.wall('white', 0, -1.169, 2.208, 0.106, 3.082)
  s.box(color, 0, 1.411, -1.106, 2.091, 2.624, 0.036)
  for (let i = 0; i < 7; i++) {
    s.box(color, 0, 0.278 + i * 0.373, -1.057, 1.982, 0.357, 0.064)
  }
  for (const edge of both) {
    const glazed = (id === 6 && edge === 1) || (id === 7 && edge === -1)
    if (glazed) boothReturn(s.local(1.073 * edge, 0, 0, edge * half))
    else s.wall(cloud, 1.073 * edge, 0, 0.086, 2.449, 3.093)
    s.box('metal', edge * 1.019, 1.338, 1.198, 0.066, 2.656, 0.079)
    s.box('metal', edge * 1.023, 0.085, -0.023, 0.042, 0.131, 2.333)
    s.box(0xaaa698, edge * 1.109, 0.02, 0, 0.036, 0.036, 2.376)
  }
  s.box('white', 0, 2.832, 0, 2.209, 0.487, 2.459)
  s.box('metal', 0, 2.596, 1.198, 2.121, 0.051, 0.099)
  s.box('ice', 0, 2.564, -0.209, 0.763, 0.052, 0.386)
  s.box('metal', 0, 2.544, 0.574, 0.341, 0.057, 0.341)
  const near = s.detail(15)
  for (let i = 0; i < 6; i++) near.box(0x989ea1, 0, 2.511, 0.439 + 0.053 * i, 0.302, 0.018, 0.027)
  s.wall('glass', chair * 0.547, 1.196, 0.902, 0.029, 2.561)
  s.box('ink', chair * 0.104, 1.286, 1.196, 0.049, 2.571, 0.069)
  s.box('ink', chair * 0.547, 0.061, 1.196, 0.933, 0.079, 0.076)
  s.box('metal', chair * 0.198, 1.054, 1.252, 0.035, 0.366, 0.056)
  s.text('Phone Booth', chair * 0.557, 1.459, 1.214, 0.782, 0.127, 0x53616a, 0xd4d7ce)
  s.text('0' + id, 0, 2.845, 1.233, 0.594, 0.229, 0x33373e, null, 0, 0, 'mono')
  s.cyl(color, chair * 0.867, 2.83, 1.242, 0.086, 0.019, 0.086, half)
  const desk = s.local(0, 0, -0.737)
  desk.box('ply', 0, 0.904, 0, 2.002, 0.051, 0.549)
  desk.block(0, 0, 2.011, 0.562, 0.93)
  desk.box('metal', 0, 0.828, -0.227, 1.993, 0.101, 0.058)
  office.phone(desk.local(-side * 0.556, 0.93, -0.04, side * 0.146))
  desk.box('white', side * 0.635, 1.104, -0.268, 0.274, 0.134, 0.021)
  for (const x of [-0.069, 0.069])
    near.cyl(0x726c69, side * 0.635 + x, 1.104, -0.991, 0.043, 0.014, 0.043, half)
  if (id === 2 || id === 5) desk.site(id === 2 ? 'case' : 'folder', side * 0.225, 0.93, 0.018)
  else if (id === 1) {
    desk.site('tin', -0.485, 0.93, 0.063)
    desk.box(snow, 0.017, 0.934, 0.059, 0.245, 0.008, 0.146, -0.066)
    desk.oval(0xba352f, 0.011, 1.002, 0.055, 0.139, 0.131, 0.134)
    const fruit = desk.detail(9)
    fruit.pipe('walnut', 0.011, 1.063, 0.055, 0.022, 1.098, 0.046, 0.004)
    fruit.oval(0x61883b, 0.045, 1.085, 0.044, 0.067, 0.012, 0.031, 0.047, 0, 0.274)
  } else if (id === 6) office.papers(near.local(0.029, 0.93, -0.721, -0.121), marigold)
  else office.cup(near.local(0, 0.93, -0.752), snow)
  // Offset the stool into the fixed-glass half. The clear half is the door.
  s.cyl('metal', chair * 0.577, 0.273, 0.226, 0.038, 0.513)
  s.cyl('steel', chair * 0.577, 0.056, 0.226, 0.23, 0.071, 0.189)
  s.cyl(color, chair * 0.577, 0.536, 0.226, 0.235, 0.095)
  s.block(chair * 0.577, 0.226, 0.467, 0.467, 0.581)
  s.shade(chair * 0.577, 0.226, 0.821, 0.821, 0.023)
  const board = s.local(0, 0, -1.229, pi)
  for (let i = -6; i <= 6; i++) {
    const h = 0.191 + 0.969 * Math.sin(i * 0.55 + id) ** 2
    board.box(color, i * 0.148, 1.639, 0, 0.046, h, 0.013)
  }
}

function roofNiche(s: Zone, color: number, site = false) {
  const w = 2.804
  s.floor('tile', 0, -0.1, w, 2.17, 0.016)
  s.wall(color, 0, -1.173, w, 0.119, 2.879)
  const rise = 0.611
  const slope = -Math.atan(rise / w)
  for (const side of both) {
    s.wall(snow, (side * w) / 2, 0, 0.114, 2.463, 3.069)
    const h = 2.343 - (side * rise) / 2
    s.box(color, side * (w / 2 - 0.08), h / 2, 0, 0.074, h, 2.398)
  }
  s.box(color, 0, 2.326, 0, Math.hypot(w - 0.138, rise), 0.111, 2.439, 0, 0, slope)
  s.box('light', 0, 2.245, -0.164, 1.07, 0.031, 0.082, 0, 0, slope)
  s.box('white', 0, 2.948, 0, w + 0.105, 0.296, 2.46)
  s.box('white', 0, 2.545, 1.151, Math.hypot(w - 0.146, rise), 0.452, 0.163, 0, 0, slope)
  s.box('white', 0, 2.702, 1.137, w - 0.091, 0.58, 0.141)
  s.box('white', 0, 2.562, -1.169, w - 0.111, 1.031, 0.141)
  office.podSofa(s.local(0, 0, -0.693), 2.371, color)
  office.pedestalTable(s.local(0, 0, 0.28), 'white', 0.512)
  if (site) s.site('tote', 0, 0.746, 0.299)
  else {
    office.bucketSeat(s.local(0.327, 0, 1.106, pi + 0.291), 0x61798c)
    office.notebook(s.detail(13).local(-0.119, 0.746, 0.194, 0.268), coral, 'inbox')
  }
}

function rotary(s: Zone, color: number) {
  s.shade(0, 0, 0.58, 0.477, 0.002)
  s.soft(color, 0, 0.056, 0, 0.314, 0.112, 0.242)
  s.soft(color, 0, 0.121, -0.079, 0.287, 0.092, 0.108)
  s.cyl('ink', 0, 0.121, 0.021, 0.093, 0.022)
  s.cyl('steel', 0, 0.134, 0.021, 0.079, 0.009)
  s.cyl(snow, 0, 0.14, 0.021, 0.032, 0.011)
  for (let i = 0; i < 10; i++) {
    const a = 0.103 + (i * pi) / 5
    s.detail(9).cyl('ink', 0.061 * Math.cos(a), 0.139, 0.021 + 0.061 * Math.sin(a), 0.013, 0.004)
  }
  s.soft(color, 0, 0.226, -0.08, 0.337, 0.052, 0.069)
  for (const side of both) {
    s.cyl(color, side * 0.148, 0.194, -0.08, 0.054, 0.084, 0.039)
    s.cyl('ink', side * 0.148, 0.15, -0.08, 0.051, 0.011)
  }
  const near = s.detail(9)
  for (let i = 0; i < 18; i++) {
    const x = 0.175 + i * 0.013
    const y = Math.max(0.011, 0.169 - i * 0.026)
    near.pipe(
      night,
      x,
      y,
      -0.085 + i * 0.009,
      x + 0.013,
      Math.max(0.01, y - 0.025),
      -0.042 + i * 0.009,
      0.006,
    )
  }
}

function exchange(s: Zone) {
  office.storage(s, 4.744, 'oak', 0.951)
  s.wall(petrol, 0, -0.404, 4.864, 0.123, 2.325)
  for (let i = 0; i < 3; i++) {
    rotary(s.local((i - 1) * 0.919 - 0.441, 0.951, 0.02, 0.034 * i), [0xd0322c, 0xcfa52c, 0x282a32][i])
  }
  s.site('drawer', 1.655, 0.951, 0.012)
  s.text('YOUR CALL', 0, 1.906, -0.332, 3.761, 0.463, 0xffda7d)
  s.text('is very important to us', 0, 1.557, -0.332, 3.751, 0.243, 0xfff5dd, null, 0, 0, 'italic')
  const back = s.local(0, 0, -0.483, pi)
  office.podSofa(back.local(0, 0, 0.478), 2.785, 0x336786)
  office.galleryLabel(back.local(0, 1.628, 0.035), 'PHONE PODS', 'PRIVATE CALLS', 2.84, 0xaae2cf)
}

function lineMonitor(s: Zone) {
  // Listen to the booth test line from the service side.
  const top = 1.109
  office.pinLegs(s, 1.867, 0.548, 'ply', top)
  s.box(petrol, 0, 1.631, -0.289, 1.872, 1.092, 0.049)
  s.text('LINE CHECK', -0.297, 1.913, -0.256, 1.042, 0.134, 0xd2e5d9, null, 0, 0, 'mono')
  const near = s.detail(14)
  for (let i = 0; i < 6; i++) {
    const led = i === 1 || i === 4 ? 0x4ddec1 : 0x656869
    const x = -0.719 + i * 0.172
    near.cyl('metal', x, 1.641, -0.253, 0.041, 0.031, 0.041, half)
    near.cyl({ base: 'light', tint: led }, x, 1.641, -0.233, 0.026, 0.011, 0.026, half)
    near.text('0' + (i + 1), x, 1.527, -0.259, 0.082, 0.074, snow, null, 0, 0, 'mono')
  }
  const patch = near.local(0.549, top, -0.091)
  patch.box(night, 0, 0.194, 0, 0.491, 0.388, 0.319)
  patch.box(0x80847b, 0, 0.193, 0.167, 0.459, 0.351, 0.023)
  for (let i = 0; i < 2; i++) {
    const x = i * 0.209 - 0.104
    patch.box(0xffdf8a, x, 0.281, 0.182, 0.174, 0.097, 0.013)
    patch.box(night, x + 0.012, 0.274, 0.192, 0.004, 0.077, 0.004, 0, 0, i === 0 ? 0.396 : -0.212)
    patch.cyl(night, x, 0.089, 0.189, 0.064, 0.038, 0.064, half)
    patch.cyl('steel', x, 0.089, 0.208, 0.041, 0.025, 0.041, half)
  }
  s.site('radio', -0.173, top, 0.023)
  office.papers(near.local(-0.667, top, 0.017, 0.116), coral)
}

export function capsule(s: Zone) {
  s.floor(polished, 0, 0, 20.974, 16.97)
  const colors = [0x376279, 0xd95039, 0x5d7437, 0x384a9d, 0xac425e, 0x906535]
  for (const side of both) {
    for (let i = 0; i < 3; i++) {
      const n = side === 1 ? 3 + i : i
      callPod(s.local(side * 5.906 + 2.208 * (i - 1), 0, -5.354), n + 1, colors[n])
    }
    roofNiche(s.local(side * 7.27, 0, 5.542, pi), side < 0 ? 0xdd4b1e : 0x134a8c, side > 0)
    office.fig(s, side * 4.664, 3.996, 1.871, 'steel')
    office.fig(s, side * 1.684, -5.404, 1.893, 0x5a6554)
  }
  exchange(s.local(0, 0, 4.833, pi))
  lineMonitor(s.local(7.813, 0, -6.913, pi))
  pathStripe(
    s,
    [
      [-10.204, 0.74],
      [-7.763, 0.599],
      [-4.462, -0.317],
      [-1.319, -2.704],
      [-0.94, -4.748],
      [0, -8.283],
    ],
    marigold,
    0.013,
  )
  pathStripe(
    s,
    [
      [-9.913, -1.605],
      [-6.581, -1.089],
      [-3.502, -1.61],
      [0.132, -0.912],
      [3.398, 1.739],
      [3.492, 4.041],
      [3.186, 8.219],
    ],
    coral,
    0.016,
  )
  pathStripe(
    s,
    [
      [2.718, -3.875],
      [4.613, -2.079],
      [7.11, -0.607],
      [8.286, 1.423],
      [9.016, 2.529],
      [9.489, 3.433],
      [9.753, 4.119],
      [10.376, 5.216],
      [11.132, 5.921],
      [12.5, 6.061],
    ],
    marigold,
    0.013,
  )
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 3; j++) {
      const x = -8.642 + 3.454 * i
      const z = -3.225 + 3.193 * j + 0.183 * Math.sin(i)
      const shade = [snow, ultramarine, marigold, 0xe39e28][(i + 2 * j) % 4]
      baffle(s.local(x, 0, z, 0.911 * (i + j)), shade, (i + j) % 2 === 0)
    }
  }
  junction(s)
  const sign = s.local(9.258, 2.749, 0.342, half)
  office.galleryLabel(sign, 'PHONE PODS', 'PRIVATE CALLS', 2.693, 0xffca67)
  const back = sign.local(0, 0, -0.052, pi)
  back.text('VINYL CLUB   →', 0, 0.068, 0, 2.413, 0.267, 0xffca67)
  back.text('AROUND THE STAIR', 0, -0.163, 0, 2.298, 0.103, cloud, null, 0, 0, 'mono')
  for (const side of both) sign.box('metal', side * 1.135, 1.331, 0, 0.012, 2.052, 0.012)
}

// Quiet Wing. Designed around the muted fabrics, numbered desk dividers,
// lockers and coloured ceiling fins visible in the newer work areas.
function boxWall(s: Zone, index: number) {
  const w = 3.772
  const binColors = [0x809fa4, 0xe6e7dc, 0x838283, 0xb2b8b5, 0xd1c3ae, 0x5d6875]
  if (index === 0) {
    // Keep one bay open at standing height. Its deck still blocks walking,
    // while the gap between uprights admits a ray to the organiser inside.
    s.block(0, 0, w, 0.637, 0.765)
    s.block(0, -0.299, w, 0.042, 2.617)
    s.block(0, 0, w, 0.628, 1.315, 1.311)
    for (let i = 0; i < 5; i++) {
      if (i !== 3) s.block(((i - 2) * w) / 5, 0, w / 5, 0.61, 0.546, 0.765)
    }
  } else s.block(0, 0, w, 0.637, 2.617)
  s.shade(0, 0, 5.212, 1.122)
  s.box(0x485359, 0, 1.314, -0.299, w, 2.61, 0.038)
  for (let i = 0; i <= 5; i++) {
    const x = ((i - 2.5) * w) / 5
    s.box('metal', x, 1.334, 0, 0.043, 2.673, 0.606)
  }
  for (let j = 0; j <= 4; j++) {
    const h = 0.161 + j * 0.604
    s.box(0x8b9396, 0, h - 0.029, 0, w, 0.058, 0.628)
    if (j === 4) break
    for (let i = 0; i < 5; i++) {
      const x = ((i - 2) * w) / 5
      if (index === 0 && j === 1 && i === 3) {
        s.site('case', x, h, 0.137)
        continue
      }
      const n = (i * 4 + j * 7 + index * 9) % binColors.length
      const bucket = s.local(x, h, -0.019 + s.rand() * 0.059)
      const color = binColors[n]
      bucket.box(color, 0, 0.223, 0, 0.652, 0.446, 0.496)
      bucket.box(color, 0, 0.462, 0, 0.682, 0.075, 0.529)
      bucket.box(0x22292e, 0, 0.424, 0.251, 0.156, 0.053, 0.011)
      const near = bucket.detail(13)
      near.box(snow, 0, 0.241, 0.251, 0.238, 0.107, 0.009)
      near.box(0x887a63, 0, 0.256, 0.257, 0.179, 0.013, 0.004)
      near.box(0xafa698, 0, 0.222, 0.257, 0.122, 0.012, 0.004)
      if ((i + j) % 3 === 0) near.box(editorial[n], -0.197, 0.109, 0.251, 0.064, 0.059, 0.008)
    }
  }
  s.box('ink', 0, 2.745, 0, w, 0.302, 0.579)
  s.text(
    ['A   /   PROOFS', 'B   /   BACK ISSUES', 'C   /   ORIGINALS'][index],
    0,
    2.745,
    0.294,
    2.598,
    0.182,
    0xe5dcc2,
    null,
    0,
    0,
    'mono',
  )
}

function cart(s: Zone) {
  s.block(0, 0, 1.164, 0.621, 0.839)
  s.shade(0, 0, 1.972, 1.184)
  for (const side of both) {
    for (const face of both) {
      s.box('metal', side * 0.511, 0.533, face * 0.269, 0.036, 0.914, 0.042)
      s.cyl('ink', side * 0.511, 0.089, face * 0.269, 0.076, 0.05, 0.076, half)
      s.cyl('steel', side * 0.511, 0.089, face * 0.301, 0.025, 0.013, 0.025, half)
    }
    s.box('metal', side * 0.511, 0.977, 0, 0.04, 0.045, 0.569)
    s.block(side * 0.511, 0, 0.043, 0.569, 0.166, 0.839)
  }
  s.box(0x4f7068, 0, 0.227, 0, 1.046, 0.052, 0.591)
  s.box(0x4f7068, 0, 0.813, 0, 1.046, 0.052, 0.591)
  for (let i = 0; i < 6; i++) {
    const c = editorial[i]
    s.box(c, -0.343 + i * 0.136, 0.423, 0, 0.112, 0.344, 0.317)
    s.detail(12).box(snow, -0.343 + i * 0.136, 0.426, 0.163, 0.068, 0.208, 0.009)
  }
  s.site('folder', 0, 0.839, 0.022)
}

function finLight(s: Zone, color: number) {
  for (const side of both) {
    s.box('metal', side * 0.876, 3.648, 0, 0.013, 0.931, 0.013)
    s.box(color, side * 0.562, 3.502, 0, 0.992, 0.298, 0.035)
    s.box('ink', side * 0.553, 3.276, 0, 1.024, 0.072, 0.061)
    s.box('ice', side * 0.553, 3.23, 0, 1.006, 0.029, 0.044)
  }
}

function deskLamp(s: Zone, color: number) {
  s.shade(0, 0, 0.341, 0.352, 0.002)
  s.cyl(color, 0, 0.015, 0, 0.095, 0.031, 0.081)
  s.pipe('metal', 0, 0.019, 0, -0.113, 0.308, 0.013, 0.013)
  s.pipe('metal', -0.113, 0.308, 0.013, 0.137, 0.454, 0.026, 0.013)
  s.cyl(color, 0.16, 0.404, 0.026, 0.106, 0.117, 0.044, 0, 0.452)
  s.cyl('light', 0.189, 0.347, 0.026, 0.089, 0.009, 0.089, 0, 0.452)
}

function framedLandscape(s: Zone, color: number) {
  s.box(0x82614d, 0, 0.108, 0, 0.225, 0.216, 0.019)
  s.box(snow, 0, 0.108, 0.011, 0.206, 0.194, 0.009)
  s.box(0xaecdcf, 0, 0.112, 0.018, 0.174, 0.149, 0.004)
  s.cyl(marigold, 0.044, 0.144, 0.021, 0.022, 0.005, 0.022, half)
  s.prism(color, -0.024, 0.096, 0.023, 0.127, 0.116, 0.006)
  s.prism(0x536d78, 0.038, 0.078, 0.029, 0.096, 0.078, 0.004)
  s.prism(snow, -0.024, 0.138, 0.028, 0.035, 0.031, 0.004)
  s.beam(0x514338, 0, 0.137, -0.011, 0, 0, -0.088, 0.019)
}

function headset(s: Zone) {
  s.box('metal', 0, 0.018, 0, 0.22, 0.036, 0.168)
  s.cyl('steel', 0, 0.18, 0, 0.013, 0.331)
  for (let i = -6; i <= 6; i++) {
    const a = (i * pi) / 12
    s.box(night, 0.122 * Math.sin(a), 0.239 + 0.122 * Math.cos(a), 0, 0.042, 0.019, 0.038, 0, 0, -a)
  }
  for (const side of both) {
    s.pipe('steel', side * 0.121, 0.242, 0, side * 0.117, 0.166, 0, 0.011)
    s.cyl(0x191f23, side * 0.117, 0.148, 0, 0.077, 0.059, 0.077, 0, half)
    s.cyl(0x84766d, side * 0.148, 0.148, 0, 0.055, 0.015, 0.055, 0, half)
  }
}

function screenContent(s: Zone, mode: number) {
  s.box(0x141d2b, 0, 0, 0, 0.589, 0.337, 0.029)
  const index = mode - 85
  const page = mode === 3 ? 'proofs' : desktop[index - Math.floor(index / 4)]
  panel(s, page, 0x152a40, 0, 0, 0.016, 0.563, 0.311, 0.007)
  const near = s.detail(10)
  near.box('light', 0.274, -0.161, 0.016, 0.009, 0.003, 0.004)
  // Retain the old per-desk random stream for chairs and storage.
  const vents = [0, 9, 8, 0][mode % 4]
  for (let i = 0; i < vents; i++) {
    near.box(s.rand() < 0.34 ? 0x333c45 : 0x0b1118, -0.12 + i * 0.03, 0.13, -0.015, 0.021, 0.005, 0.002)
  }
  near.box('steel', 0, -0.015, -0.019, 0.122, 0.122, 0.009)
  near.box('metal', 0, -0.015, -0.025, 0.092, 0.092, 0.009)
}

const reminders: Partial<Record<number, [Board, number, number]>> = {
  85: ['blink', 0xffdd68, -0.063],
  87: ['walk', 0xb6d88e, 0.071],
  90: ['tune', 0xffcd99, 0.087],
  91: ['leaf', 0xbde7ce, -0.085],
  93: ['stretch', 0xb5d6ee, 0.032],
  94: ['tea', 0xffdd68, -0.128],
}

function terminal(s: Zone, mode: number) {
  s.box('steel', 0, 0.013, -0.176, 0.245, 0.026, 0.2)
  s.box('metal', 0, 0.126, -0.206, 0.069, 0.238, 0.038)
  screenContent(s.local(0, 0.318, -0.173), mode)
  const near = s.detail(10)
  near.box(0x282b31, 0, 0.011, 0.14, 0.363, 0.022, 0.132, 0.037)
  for (let i = 0; i < 5; i++) near.box(0x4b525b, 0, 0.023, 0.091 + i * 0.024, 0.33, 0.004, 0.005, 0.037)
  near.oval('ink', 0.279, 0.015, 0.166, 0.066, 0.048, 0.128, -0.142)
  const note = reminders[mode]
  if (note) {
    const [page, color, angle] = note
    panel(near, page, color, -0.255, 0.155, -0.149, 0.068, 0.071, 0.004, 0, angle)
  }
  near.pipe(night, 0.057, 0.226, -0.196, 0.066, 0, -0.321, 0.005)
}

function reservedPair(s: Zone, code: number) {
  const colors = [0x597e94, 0x709792, 0x625c84, 0x95927e]
  const w = 2.258,
    d = 1.543,
    top = 0.761
  s.block(0, 0, w, d, top)
  s.shade(0, 0, 3.702, 2.791, 0.02, 0.411)
  s.box(snow, 0, 0.742, 0, w, 0.038, d)
  s.box(0xb8bbbe, 0, 0.982, 0, 2.149, 0.436, 0.042)
  for (const side of both) {
    const work = s.local(0, 0, 0, side < 0 ? pi : 0)
    const n = code + Number(side > 0)
    for (const end of both)
      work.beam('oak', end * 1.056, 0.013, 0.714, end * 1.011, 0.728, 0.574, 0.072, 0.063)
    work.box('ply', 1.021, 0.673, 0, 0.081, 0.168, 1.179)
    work.box('ink', -0.687, 1.138, 0.036, 0.402, 0.141, 0.016)
    work.text(String(n), -0.963, 1.133, 0.032, 0.128, 0.136, night, snow)
    work.text('RESERVED', -0.687, 1.129, 0.047, 0.319, 0.069, cloud, null, 0, 0, 'mono')
    const fabric = colors[n % 4]
    office.taskChair(
      work.local(-0.094, 0, 1.042 + s.rand() * 0.118, pi + s.rand() * 0.251 - 0.122),
      fabric,
      night,
    )
    const desk = work.local(0, top, 0.406)
    if (n % 4 === 0)
      office.notebook(desk.local(-0.087, 0, 0.017, 0.153), lagoon, desktop[(n + 1) % desktop.length])
    else terminal(desk.local(-0.083, 0, 0), n)
    const near = desk.detail(13)
    if (n % 3 === 0) deskLamp(near.local(-0.804, 0, -0.123, 0.124), editorial[n % 6])
    else if (n % 3 === 1) headset(near.local(-0.682, 0, -0.003, 0.422))
    else framedLandscape(near.local(-0.754, 0, -0.141, 0.295), fabric)
    if (n % 5 === 0) desk.plant(0.685, 0, -0.129, 0.415, 0xb9723f)
    else if (n % 5 === 1) office.magazine(near.local(0.691, 0, 0.089, 0.147), petrol, 'SOURCE')
    else if (n % 5 === 2) office.papers(near.local(0.621, 0, 0.076, -0.188), coral)
    else office.cup(near.local(0.61, 0, 0.071), editorial[n % 6])
  }
  finLight(s, colors[code % 4])
}

function lockersBank(s: Zone) {
  const colors = [0xe9e4dc, 0xe8e2da, 0x759c9b, 0xbfbeb6, 0x393d49]
  s.wall(0x4d4c4c, 0, 0, 2.981, 0.527, 2.243)
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 4; j++) {
      const x = (i - 2.5) * 0.492,
        y = 0.346 + j * 0.539
      const tint = colors[(i + j * 3 + (i % 2) * j) % colors.length]
      s.box(tint, x, y, 0.289, 0.486, 0.531, 0.052)
      s.detail(15).box(0x4a4945, x + 0.147, y + 0.157, 0.327, 0.112, 0.03, 0.023)
    }
  }
}

function mailScale(s: Zone) {
  // The mail cart has a raised readout, a floating platen and two bundled catalogues.
  const width = 1.663
  office.wheels(s, width, 0.719)
  s.box(0x434c56, 0, 0.207, 0, width, 0.167, 0.719)
  s.block(0, 0, width, 0.719, 0.291)
  s.box(night, -0.342, 0.344, 0, 0.693, 0.107, 0.583)
  s.box('steel', -0.342, 0.415, 0, 0.784, 0.039, 0.651)
  s.block(-0.342, 0, 0.784, 0.651, 0.1435, 0.291)
  s.site('carton', -0.342, 0.4345, 0.048)
  const near = s.detail(12)
  for (let i = 0; i < 2; i++) {
    const bundle = s.local(0.418, 0.291 + 0.119 * i, 0.019, i === 1 ? 0.128 : -0.076)
    bundle.box(i === 0 ? 0xb88347 : 0xd8b47e, 0, 0.056, 0, 0.478, 0.112, 0.422)
    bundle.box(0xcaa471, 0, 0.113, 0, 0.483, 0.017, 0.429)
    for (const x of [-0.147, 0.147]) bundle.box(petrol, x, 0.062, 0, 0.031, 0.126, 0.431)
    bundle.box(snow, 0, 0.126, 0, 0.158, 0.004, 0.109)
  }
  s.box('metal', 0.134, 0.674, -0.243, 0.062, 0.813, 0.065)
  s.box(petrol, 0.134, 1.132, -0.244, 0.541, 0.219, 0.146)
  near.text('kg  1.42', 0.134, 1.131, -0.169, 0.463, 0.112, 0xd3e1b0, 0x232c27, 0, 0, 'mono')
  for (const side of both) {
    s.pipe('metal', 0.804, 0.266, side * 0.298, 0.814, 0.841, side * 0.298, 0.024)
  }
  s.pipe('metal', 0.814, 0.841, -0.319, 0.814, 0.841, 0.319, 0.027)
  near.text('POST', 0.202, 0.213, 0.361, 0.269, 0.09, snow, null, 0, 0, 'mono')
}

export function archive(s: Zone) {
  s.floor({ base: 'leather', tint: 0xc4c6cb }, 0, 0, 20.978, 19.955, 0.009)
  const tiles = [0x8ba5af, 0x9098a0, 0xd9bd69, 0xdcd8ce]
  for (let i = -4; i <= 4; i++) {
    for (let j = -4; j <= 4; j++) {
      if ((i + j) % 3 === 0) continue
      const tint = tiles[Math.floor(s.rand() * tiles.length)]
      s.floor(tint, i * 1.326, j * 1.299, 1.317, 1.287, 0.013)
    }
  }
  for (let i = 0; i < 3; i++) {
    boxWall(s.local(-6.723 + i * 3.856, 0, -8.88), i)
    for (const side of both) {
      const bay = s.local(-5.107 + i * 5.113, 0, side * 2.695)
      reservedPair(bay, 85 + i * 2 + (side > 0 ? 6 : 0))
      finLight(bay.local(0.095, 0, 1.724), side < 0 ? 0x697586 : 0x534675)
    }
  }
  cart(s.local(2.183, 0, -5.847, -0.084))
  lockersBank(s.local(5.128, 0, -8.878))
  lockersBank(s.local(8.153, 0, -8.878))
  mailScale(s.local(6.386, 0, -6.943, 0.17))
  office.fig(s, -9.271, -7.637, 1.983, 'steel')
  office.fig(s, 8.572, -6.896, 1.731, cloud)
  const shelves = s.local(9.519, 0, 0.624, -half)
  shelves.wall(0x727d91, 0, 0, 6.101, 0.161, 2.283)
  office.storage(shelves.local(0, 0, 0.389), 5.901, 'white')
  shelves.site('drawer', 0.862, 0.825, 0.396)
  shelves.plant(-1.081, 0.825, 0.358, 0.81, 0x947157)
  shelves.plant(2.319, 0.825, 0.358, 0.707, 0x485765)
  office.galleryLabel(
    shelves.local(-0.401, 1.665, 0.121),
    'QUIET WING',
    'PLEASE USE HEADPHONES',
    2.864,
    0xafd8df,
  )
  for (const side of both) {
    const lounge = s.local(side * 5.127, 0, 7.592)
    lounge.glaze(0, 0.961, 4.826, 1.774)
    office.podSofa(lounge.local(0, 0, 0.324, pi), 2.647, 0x506371)
    office.pedestalTable(lounge.local(0, 0, -0.728), 'oak', 0.471)
    if (side < 0) lounge.site('tote', 0, 0.746, -0.769, pi)
    else office.magazine(lounge.local(0.052, 0.746, -0.711, -0.514), 0x516b7d, 'MUTE')
    office.fig(lounge, side * 1.967, 0.22, 1.482, 'metal')
  }
  const banner = s.local(0, 2.938, 8.417)
  office.galleryLabel(banner, 'QUIET WING', 'RESIDENT DESKS', 3.028, 0xe6c05a)
  for (const side of both) banner.box('metal', 1.241 * side, 0.737, 0, 0.013, 0.843, 0.013)
  // A window counter with deep stools faces the mountain skyline.
  const bar = s.local(-9.752, 0, -0.418, half)
  office.pinLegs(bar, 8.697, 0.784, 'oak', 0.993)
  for (const x of [-1.542, 1.542]) bar.box(0xf1eddf, x, 0.498, 0, 0.045, 0.943, 0.682)
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 1.715
    bar.block(x, 0.706, 0.467, 0.467, 0.777)
    bar.shade(x, 0.706, 0.879, 0.882)
    bar.cyl('metal', x, 0.041, 0.706, 0.239, 0.051)
    bar.cyl('steel', x, 0.378, 0.706, 0.032, 0.671)
    bar.cyl(i % 2 ? 0x5d737f : 0xb2ad93, x, 0.716, 0.706, 0.221, 0.104)
  }
  bar.site('tin', 2.619, 0.993, 0.073)
  const flask = bar.detail(12).local(3.127, 0.993, -0.091)
  flask.cyl(0x456783, 0, 0.135, 0, 0.046, 0.27)
  flask.cyl('steel', 0, 0.277, 0, 0.042, 0.019)
  flask.cyl(night, 0, 0.303, 0, 0.044, 0.034)
  office.cup(bar.local(1.886, 0.993, 0.072), 0x8a8657)
  office.papers(bar.local(1.535, 0.993, 0.014, -0.186), marigold)
  office.notebook(bar.local(-1.673, 0.993, 0.077, 0.14), 0x6582bf, 'poster')
}

// Design Studio is an original interpretation. Both sides contain the same
// shell chair at different stages, from colour trials to the product photo.
function photoSweep(s: Zone) {
  const width = 6.15
  const r = 0.952
  const y = 0.022
  s.wall(0x25282d, 0, -0.148, width + 0.942, 0.194, 3.952)
  s.box(snow, 0, 2.186, 0, width, 2.468, 0.042)
  s.block(0, 0.436, width, 0.871, 0.914)
  s.floor(snow, 0, 3.687, width, 5.473, y)
  // A tangent chain instead of a sharp floor-to-wall corner.
  const slices = 25
  for (let i = 0; i < slices; i++) {
    const a = ((i + 0.5) * half) / slices
    const h = y + r - r * Math.cos(a)
    const z = r - r * Math.sin(a)
    s.box(
      snow,
      0,
      h - 0.009 * Math.cos(a),
      z - 0.009 * Math.sin(a),
      width,
      0.018,
      (half * r) / slices + 0.001,
      0,
      a,
    )
  }
  for (const side of both) {
    s.box('metal', side * 3.237, 3.503, 0.124, 0.083, 0.818, 0.541)
    s.box('metal', side * 3.213, 1.726, 0.116, 0.097, 3.441, 0.084)
    s.box(night, side * 3.137, 3.246, 0.296, 0.189, 0.107, 0.23)
  }
  for (let i = 0; i < 3; i++) {
    const tint = [snow, 0xcf773d, 0x61a8af][i]
    s.cyl('steel', 0, 3.319 + i * 0.22, 0.179, 0.037, 6.684, 0.037, 0, half)
    s.cyl(tint, 0, 3.319 + i * 0.22, 0.179, 0.091, 6.107, 0.091, 0, half)
  }
  const near = s.detail(14)
  for (const x of [-1.992, 0, 1.992]) {
    s.box('ink', x, 3.859, 2.892, 0.092, 0.179, 4.266)
    for (const z of [1.517, 3.346]) {
      s.cyl('metal', x, 3.509, z, 0.157, 0.394, 0.086, 0.371)
      s.cyl('light', x, 3.324, z - 0.071, 0.145, 0.021, 0.145, 0.371)
      near.pipe('steel', x, 3.851, z, x, 3.648, z, 0.024)
    }
  }
  for (const z of [0.804, 4.876]) s.box('metal', 0, 3.973, z, 6.039, 0.083, 0.111)
  // Folded blackout curtain at the western edge.
  s.block(-3.642, 2.756, 0.239, 5.49, 3.423)
  for (let i = 0; i < 34; i++) {
    s.box(
      i % 2 ? 0x242630 : 0x30333b,
      -3.639,
      1.741,
      0.084 + i * 0.162,
      0.028,
      3.391,
      0.217,
      i % 2 ? 0.717 : -0.717,
    )
  }
  s.box('metal', -3.649, 3.512, 2.766, 0.101, 0.112, 5.571)
  for (const side of both) {
    for (const end of both) {
      const x = side * 1.117,
        z = 3.357 + end * 0.922
      near.box(0x626c73, x, 0.024, z, 0.232, 0.003, 0.031)
      near.box(0x626c73, x + side * 0.102, 0.024, z - end * 0.104, 0.032, 0.003, 0.213)
    }
  }
}

function lightStand(s: Zone, height: number, footprint: number) {
  s.block(0, 0, footprint * 1.481, footprint * 1.481, height)
  s.shade(0, 0, footprint * 3.276, footprint * 3.282, 0.024, 0.55)
  for (let i = 0; i < 3; i++) {
    const leg = s.local(0, 0, 0, (i * pi * 2) / 3)
    leg.pipe('metal', 0, height * 0.353, 0, 0, 0.043, footprint, 0.022)
    leg.pipe('steel', 0, height * 0.149, 0, 0, height * 0.128, footprint * 0.705, 0.012)
    leg.cyl('ink', 0, 0.049, footprint, 0.041, 0.062)
  }
  s.cyl('metal', 0, height * 0.427, 0, 0.025, height * 0.612)
  s.cyl('steel', 0, height * 0.826, 0, 0.017, height * 0.337)
  s.cyl('ink', 0, height * 0.687, 0, 0.044, 0.112)
  s.cyl('metal', 0, height, 0, 0.063, 0.07)
  s.detail(12).box('ink', 0.028, height * 0.683, 0.029, 0.111, 0.033, 0.039)
}

function octabox(s: Zone, height: number) {
  lightStand(s, height, 0.456)
  s.box('ink', 0, height + 0.162, 0, 0.263, 0.233, 0.486, 0, 0.241)
  const y = height + 0.071
  const angle = half + 0.243
  s.cyl(0x222630, 0, y, 0.369, 0.159, 0.421, 0.546, angle)
  s.cyl('ink', 0, y - 0.059, 0.589, 0.559, 0.085, 0.557, angle)
  s.cyl('ice', 0, y - 0.07, 0.635, 0.518, 0.021, 0.518, angle)
  s.box(night, 0, height + 0.208, -0.241, 0.184, 0.145, 0.039, 0, 0.241)
  const near = s.detail(15)
  near.box({ base: 'light', tint: 0x72bebb }, 0, height + 0.196, -0.265, 0.127, 0.052, 0.022, 0, 0.241)
  near.pipe(0x282c32, 0, height + 0.106, -0.146, 0, height - 0.912, -0.051, 0.011)
  near.pipe(0x282c32, 0, height - 0.912, -0.051, -0.209, 0.038, -0.232, 0.012)
  near.pipe(0x282c32, -0.209, 0.038, -0.232, -0.798, 0.035, -0.682, 0.011)
  near.box(0x63625f, -0.409, 0.047, -0.382, 0.218, 0.012, 0.052, 0.832)
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4
    const x = Math.cos(a),
      dy = Math.sin(a)
    near.beam(
      0x4a4d54,
      x * 0.134,
      y + 0.161 * dy + 0.046,
      0.162 + dy * 0.039,
      x * 0.544,
      y - 0.052 + 0.53 * dy,
      0.579 + dy * 0.129,
      0.018,
      0.012,
    )
  }
}

function cameraRig(s: Zone) {
  const h = 1.386
  s.block(0, 0, 0.898, 0.907, h + 0.247)
  s.shade(0, 0, 1.602, 1.672)
  s.cyl('metal', 0, 1.269, 0, 0.051, 0.269)
  s.cyl('ink', 0, 1.205, 0, 0.094, 0.125)
  for (let i = 0; i < 3; i++) {
    const leg = s.local(0, 0, 0, (pi * i * 2) / 3)
    leg.pipe('metal', 0, 1.243, 0.083, 0, 0.424, 0.434, 0.034)
    leg.pipe('steel', 0, 0.427, 0.433, 0, 0.047, 0.588, 0.024)
    leg.cyl(night, 0, 0.455, 0.422, 0.052, 0.087, 0.049, -0.416)
    leg.cyl(night, 0, 0.053, 0.588, 0.054, 0.069, 0.033)
  }
  const head = s.local(0, h, 0)
  head.box('metal', 0, 0.013, 0, 0.237, 0.049, 0.132)
  head.pipe('metal', -0.096, -0.043, 0, -0.257, 0.022, -0.316, 0.015)
  head.pipe('ink', -0.257, 0.022, -0.316, -0.324, 0.049, -0.445, 0.026)
  head.soft(0x24272a, 0, 0.118, 0, 0.269, 0.162, 0.149)
  head.soft('ink', -0.106, 0.115, 0.044, 0.089, 0.157, 0.148)
  head.box('metal', 0, 0.209, -0.011, 0.102, 0.054, 0.084)
  head.box(night, 0, 0.201, -0.072, 0.058, 0.038, 0.066)
  head.cyl('metal', 0.013, 0.12, 0.129, 0.075, 0.136, 0.084, half)
  head.cyl('ink', 0.013, 0.12, 0.248, 0.082, 0.135, 0.085, half)
  head.cyl(0x15415e, 0.013, 0.12, 0.319, 0.067, 0.011, 0.067, half)
  const near = head.detail(11)
  near.cyl(0xd0322b, 0.013, 0.12, 0.276, 0.084, 0.009, 0.084, half)
  near.cyl('steel', -0.112, 0.198, 0.066, 0.027, 0.014)
  near.cyl(0x50555d, 0.097, 0.209, 0.017, 0.029, 0.024)
  near.box(0x4e606b, 0.026, 0.115, -0.081, 0.166, 0.113, 0.009)
  near.box({ base: 'light', tint: 0xc1c6cb }, 0.026, 0.116, -0.088, 0.148, 0.096, 0.006)
  near.box(coral, 0.023, 0.117, -0.092, 0.039, 0.036, 0.002, 0, 0, 0.116)
  near.box('ink', 0.034, 0.093, -0.093, 0.005, 0.017, 0.002, 0, 0, -0.098)
  near.box('ink', 0.008, 0.093, -0.093, 0.005, 0.017, 0.002, 0, 0, 0.098)
  for (let i = 0; i < 3; i++) near.cyl(0x7c7e81, -0.09, 0.139 - i * 0.028, -0.079, 0.009, 0.01, 0.009, half)
}

function transitCase(s: Zone, w: number, d: number, h: number, code: string) {
  s.box(night, 0, h / 2, 0, w, h, d)
  for (const side of both) {
    const x = side * (w / 2 - 0.012),
      z = (side * d) / 2
    for (const y of [0.023, h - 0.027, h - 0.173]) {
      s.box('steel', 0, y, z, w, 0.024, 0.015)
      s.box('steel', x, y, 0, 0.027, 0.024, d + 0.012)
    }
    for (const end of both) s.box('steel', x, h / 2, (end * d) / 2, 0.031, h, 0.026)
    s.box('steel', side * w * 0.283, h - 0.173, d / 2 + 0.011, 0.099, 0.091, 0.017)
    s.box('metal', side * w * 0.283, h - 0.173, d / 2 + 0.022, 0.071, 0.06, 0.011)
  }
  s.text(code, 0, h - 0.185, d / 2 + 0.018, w * 0.34, 0.086, cloud, 0x333941, 0, 0, 'mono')
}

function heroSeat(s: Zone) {
  s.cyl('white', 0, 0.142, 0, 0.964, 0.236)
  s.block(0, 0, 1.71, 1.71, 0.266)
  s.shade(0, 0, 2.634, 2.623, 0.025, 0.38)
  const seat = s.local(0, 0.261, 0, 0.479)
  seat.block(0, 0, 0.753, 0.721, 1.042)
  seat.shade(0, 0, 1.308, 1.139, 0.006, 0.514)
  for (const side of both) {
    for (const face of both)
      seat.pipe('oak', side * 0.317, 0.018, face * 0.297, side * 0.232, 0.379, face * 0.201, 0.024)
    seat.beam('metal', side * 0.232, 0.382, 0.201, -side * 0.233, 0.321, -0.201, 0.023)
  }
  const red = 0xdc5536
  seat.soft(red, 0, 0.443, 0, 0.694, 0.181, 0.641)
  seat.soft(0xed7753, 0, 0.516, 0.028, 0.62, 0.107, 0.591)
  // Curved shell of parallel vertical staves with a slightly flared lip.
  for (let i = -11; i <= 11; i++) {
    const theta = i * 0.193
    const h = 0.647 - 0.39 * (i / 11) ** 2
    const x = -Math.sin(theta) * 0.334,
      z = -Math.cos(theta) * 0.308
    seat.box(red, x, 0.432 + h / 2, z, 0.079, h, 0.069, theta, -0.191)
    seat.box(
      red,
      x * (1 + h * 0.299),
      0.43 + h,
      z * (1 + h * 0.312),
      0.087,
      0.052,
      0.071,
      theta,
      -0.199,
      0.074 * i,
    )
  }
}

const chips = [0x862f23, 0xc74726, 0xe27452, 0xe48572, 0xf29278, 0xf5b99c, 0xfce1ca]
function chipFan(s: Zone) {
  for (let i = 0; i < 8; i++) {
    const fan = s.local(0, 0.0055 * i, 0, 0.727 - 0.205 * i)
    fan.box(snow, 0, 0.003, -0.136, 0.075, 0.005, 0.321)
    for (let j = 0; j < 6; j++) {
      const tint = chips[(i + j) % chips.length]
      fan.box(tint, 0, 0.006, -0.267 + 0.042 * j, 0.066, 0.001, 0.038)
    }
  }
  s.cyl('brass', 0, 0.047, 0, 0.011, 0.008)
}

function swatches(s: Zone) {
  const boards: Surface[][] = [
    [
      'oak',
      'ply',
      'walnut',
      { base: 'oak', tint: 0x8a7364 },
      { base: 'ply', tint: 0xd7bb84 },
      { base: 'walnut', tint: 0x7f9d99 },
    ],
    ['stone', 'tile', 'brick', 'steel', 'brass', 'metal'],
    [
      'carpet',
      'leather',
      { base: 'leather', tint: 0xeba591 },
      { base: 'leather', tint: 0xda4024 },
      { base: 'leather', tint: 0x506673 },
      { base: 'leather', tint: 0xb1bd93 },
    ],
  ]
  s.wall(0xe7e6de, 0, -0.106, 8.845, 0.169, 3.591)
  for (let bay = 0; bay < 3; bay++) {
    const panel = s.local((bay - 1) * 2.744, 0, 0)
    panel.box(0x344149, 0, 2.12, 0, 2.52, 2.205, 0.097)
    panel.text(
      ['01   WOOD', '02   HARD FINISHES', '03   FABRICS'][bay],
      0,
      2.93,
      0.052,
      2.119,
      0.214,
      0xeadac4,
      null,
      0,
      0,
      'mono',
    )
    panel.box('metal', 0, 3.391, 0.192, 2.661, 0.113, 0.527)
    panel.box('light', 0, 3.331, 0.326, 2.555, 0.018, 0.113)
    for (let i = 0; i < 6; i++) {
      const x = ((i % 3) - 1) * 0.742
      const y = i < 3 ? 2.312 : 1.56
      panel.box(boards[bay][i], x, y, 0.12, 0.616, 0.615, 0.134)
      for (const side of both)
        panel.detail(12).cyl('steel', x + side * 0.223, y + 0.228, 0.192, 0.018, 0.012, 0.018, half)
    }
    office.storage(panel.local(0, 0, 0.416), 2.632, 'ply', 0.891)
    if (bay === 0) {
      chipFan(panel.detail(12).local(0.318, 0.891, 0.546))
      for (const side of both)
        panel.box(
          side > 0 ? 'walnut' : 'oak',
          -0.554,
          side > 0 ? 0.948 : 0.911,
          0.371,
          0.319,
          0.038,
          0.262,
          side * 0.211,
        )
    } else if (bay === 1) {
      for (let i = 0; i < 3; i++)
        panel.oval(
          ['metal', 'brass', 'steel'][i] as Surface,
          (i - 1) * 0.352,
          1.013,
          0.443,
          0.236,
          0.242,
          0.242,
        )
    } else {
      panel.site('drawer', 0.326, 0.891, 0.478)
      panel.plant(-0.61, 0.891, 0.381, 0.582, 0x916f53)
    }
  }
}

function draftingBoard(s: Zone) {
  const pitch = 0.333
  const y = 0.207
  s.box('ply', 0, y, 0, 1.132, 0.033, 0.818, 0, pitch)
  for (const side of both) s.box('metal', 0.437 * side, 0.146, -0.246, 0.046, 0.272, 0.035)
  s.box(0x236384, 0, y + 0.018, 0, 0.921, 0.007, 0.678, 0, pitch)
  const drawing = s.detail(10)
  const point = (x: number, z: number): [number, number, number] => [
    x,
    y + 0.026 - Math.sin(pitch) * z,
    Math.cos(pitch) * z,
  ]
  function stroke(x: number, z: number, x2: number, z2: number, width = 0.006) {
    drawing.beam(cloud, ...point(x, z), ...point(x2, z2), width)
  }
  // Front and side elevations drawn on the tilted board.
  for (let i = 0; i < 2; i++) {
    const x = i * 0.404 - 0.216
    stroke(x - 0.142, 0.182, x + 0.145, 0.182, 0.004)
    for (const side of both) {
      stroke(x + side * 0.103, 0.182, x + side * 0.071, 0.021, 0.011)
      stroke(x + side * 0.097, 0.021, x + side * 0.126, i === 1 && side < 0 ? -0.221 : -0.12)
    }
    stroke(x - 0.097, 0.021, x + 0.097, 0.021)
    if (i === 0) {
      stroke(x - 0.126, -0.12, x - 0.084, -0.217)
      stroke(x - 0.084, -0.217, x + 0.084, -0.217)
      stroke(x + 0.084, -0.217, x + 0.126, -0.12)
    } else stroke(x - 0.126, -0.221, x + 0.126, -0.12)
  }
  for (let i = 0; i < 4; i++) stroke(-0.068, 0.223 + i * 0.023, 0.426, 0.223 + i * 0.023, 0.003)
  s.box('steel', 0.481, y + 0.031, 0, 0.044, 0.028, 0.781, 0, pitch)
  s.box('metal', 0.006, y - 0.096, 0.382, 1.102, 0.043, 0.046, 0, pitch)
}

function sampleTable(s: Zone) {
  const top = 0.844
  const w = 5.311
  s.block(0, 0, w, 1.415, top)
  s.shade(0, 0, 7.482, 2.916, 0.019, 0.489)
  s.box('oak', 0, top - 0.036, 0, w, 0.072, 1.415)
  for (const side of both) {
    const x = side * 2.292
    for (const face of both) s.beam('metal', x, 0.022, face * 0.624, x, 0.783, face * 0.296, 0.058, 0.066)
    s.box('metal', x, 0.329, 0, 0.064, 0.06, 0.997)
    s.box('metal', x, 0.737, 0, 0.069, 0.072, 1.262)
  }
  s.box('metal', 0, 0.327, -0.398, 4.613, 0.067, 0.061)
  draftingBoard(s.local(-0.851, top, 0.185, -0.048))
  deskLamp(s.local(-1.761, top, 0.153, -0.193), 0x22272d)
  office.papers(s.local(0.188, top, 0.329, -0.292), marigold)
  office.taskChair(s.local(-0.706, 0, 1.211, pi - 0.322), 0x777872, night)
  s.site('folder', 1.691, top, 0.413)
  const near = s.detail(12)
  chipFan(near.local(0.992, top, -0.096, 1.719))
  for (let i = 0; i < 3; i++) {
    const offset = i * 0.136
    near.cyl(0xe4c49b, 1.807, top + 0.062, -0.487 + offset, 0.062, 1.143, 0.062, 0, half)
    near.cyl(0xab835e, 1.808, top + 0.062, -0.487 + offset, 0.051, 1.147, 0.051, 0, half)
  }
  s.box('glass', -0.752, top + 0.022, -0.329, 1.116, 0.034, 0.076)
}

function photoProofs(s: Zone) {
  // Three contact prints repeat the silhouette on the cyclorama.
  const top = 1.051
  office.storage(s, 2.391, 'walnut', top)
  s.wall(0x21323d, 0, -0.344, 2.406, 0.099, 2.166)
  const photos = s.detail(15)
  for (let i = 0; i < 3; i++) {
    const photo = photos.local((i - 1) * 0.704, 1.591, -0.274)
    const color = [coral, 0x28667f, marigold][i]
    photo.box(snow, 0, 0, 0, 0.647, 0.796, 0.033)
    photo.box(0xe0dace, 0, 0.047, 0.019, 0.588, 0.614, 0.018)
    photo.oval(0xb6b5ac, -0.01, -0.162, 0.032, 0.354, 0.065, 0.009)
    for (const side of both)
      photo.box(night, side * 0.077, -0.063, 0.039, 0.01, 0.182, 0.007, 0, 0, side * 0.203)
    photo.soft(color, (i - 1) * 0.041, 0.118, 0.041, 0.216, 0.221, 0.016)
    photo.soft(color, 0, 0.025, 0.044, 0.266, 0.048, 0.02)
    photo.box(0x858477, 0, 0.389, 0.027, 0.067, 0.041, 0.029)
    photo.text('STUDY 0' + (i + 1), 0, -0.322, 0.021, 0.329, 0.041, night, null, 0, 0, 'mono')
  }
  s.site('album', 0.577, top, 0.042)
  const lightbox = photos.local(-0.486, top, 0.017)
  lightbox.box('metal', 0, 0.032, 0, 0.856, 0.064, 0.441)
  lightbox.box('light', 0, 0.067, 0, 0.815, 0.011, 0.396)
  for (let i = 0; i < 3; i++) {
    const strip = lightbox.local(0, 0.075 + i * 0.003, (i - 1) * 0.103, i === 0 ? -0.082 : 0.039)
    strip.box(0x37292c, 0, 0, 0, 0.649, 0.003, 0.082)
    for (let j = 0; j < 6; j++) {
      const x = (j - 2.5) * 0.101
      strip.box([0x89554c, 0x493738, 0x634247][(i + j) % 3], x, 0.003, 0, 0.085, 0.003, 0.06)
      strip.box(0xd09c89, x, 0.005, 0, 0.041, 0.003, 0.026)
    }
  }
}

function spareDiffusers(s: Zone) {
  // The narrow space between the drape and the perimeter holds the spare light modifiers.
  s.shade(0, 0, 1.693, 1.221)
  s.block(0, 0, 0.769, 0.626, 0.508)
  transitCase(s, 0.764, 0.624, 0.508, 'DIFFUSERS')
  s.site('carton', -0.023, 0.508, 0.062)
  const stand = s.local(0.035, 0, -0.871, -0.111)
  transitCase(stand, 0.689, 0.633, 0.722, 'SOFTBOX')
  stand.shade(0, 0, 1.182, 1.036)
  stand.block(0, 0, 0.695, 0.636, 0.722)
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.187
    stand.cyl(i === 0 ? night : 0xd7d7d3, x, 0.814, 0, 0.09, 0.467, 0.09, half)
    stand.cyl('metal', x, 0.814, 0.231, 0.062, 0.036, 0.062, half)
    stand.cyl('ink', x, 0.814, 0.249, 0.035, 0.016, 0.035, half)
  }
}

export function gallery(s: Zone) {
  s.floor('stone', 0, 0, 20.915, 16.896, 0.009)
  photoSweep(s.local(-5.348, 0, -7.26))
  spareDiffusers(s.local(-9.543, 0, -5.831))
  photoProofs(s.local(9.634, 0, -3.625, -half))
  heroSeat(s.local(-5.348, 0, -3.932))
  octabox(s.local(-8.029, 0, -2.509, 2.075), 2.007)
  octabox(s.local(-2.811, 0, -2.055, -2.219), 1.909)
  cameraRig(s.local(-5.288, 0, 1.529, pi))
  const equipment = s.local(-2.793, 0, 2.829, -0.233)
  equipment.block(0, 0, 1.051, 0.649, 0.871)
  equipment.shade(0, 0, 1.712, 1.212)
  transitCase(equipment, 1.051, 0.641, 0.472, 'AUDIO')
  transitCase(equipment.local(0, 0.472, 0), 0.861, 0.596, 0.399, 'LENSES')
  equipment.site('case', 0, 0.871, 0.045)
  const side = s.local(-8.798, 0, 2.206, half)
  office.pinLegs(side, 2.736, 0.726, 'walnut')
  terminal(side.local(-0.312, 0.75, 0), 3)
  office.taskChair(side.local(-0.44, 0, 0.706, 2.522), 0x4a5a64, night)
  office.cup(side.local(0.614, 0.75, 0.105), marigold)
  const motto = s.local(-5.414, 3.141, 4.915)
  office.galleryLabel(motto, 'DESIGN STUDIO', 'PHOTOGRAPHY   /   MATERIALS', 3.626, 0xefaf87)
  for (const edge of both) motto.box('metal', edge * 1.472, 0.621, 0, 0.012, 0.637, 0.012)
  swatches(s.local(4.812, 0, -7.439))
  sampleTable(s.local(4.798, 0, -1.896))
  // The stools and upholstery samples mirror the object being photographed.
  const wall = s.local(5.319, 0, 4.249)
  wall.wall(0x314c54, 0, 0, 7.987, 0.189, 2.691)
  wall.text('COLOUR TRIALS', 0, 2.235, 0.102, 4.975, 0.294, 0xebe5d7)
  wall.text('SHELL  /  03', 0, 1.872, 0.102, 2.15, 0.142, 0xb0c9c6, null, 0, 0, 'mono')
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 1.229
    wall.box(editorial[i], x, 1.377, 0.125, 0.994, 0.483, 0.062)
    office.bucketSeat(wall.local(x, 0, 0.749, -0.084), editorial[i])
  }
  const reverse = wall.local(0, 0, -0.149, pi)
  office.storage(reverse.local(0, 0, 0.301), 6.915, 'white')
  reverse.site('tote', -2.38, 0.825, 0.355)
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 0.528
    const h = 0.317 + 0.728 * s.rand()
    const mat: Surface = ['walnut', 'steel', 'ply', 'oak'][i % 4] as Surface
    reverse.box(mat, x, 1.271 + h / 2, 0.011, 0.433, h, 0.071)
    reverse.box('steel', x, 1.159, 0.022, 0.248, 0.033, 0.04)
  }
  for (let i = 0; i < 5; i++) {
    const x = 1.485 + i * 0.238
    reverse.cyl(editorial[i], x, 1.022, 0.337, 0.086, 0.381)
    reverse.cyl('steel', x, 1.221, 0.337, 0.092, 0.028)
  }
  office.fig(s, 9.525, 3.49, 1.592, cloud)
  office.fig(s, 1.07, 5.225, 1.628, 0xd4c8b6)
  office.fig(s, -8.479, 6.422, 2.14, 0x363b42)
  const wait = s.local(-5.306, 0, 6.251)
  office.podSofa(wait.local(-0.725, 0, 0.073, pi), 2.518, 0x486472)
  office.pedestalTable(wait.local(1.141, 0, -0.093), 'walnut', 0.434, 0.633)
  office.magazine(wait.local(1.13, 0.633, -0.123, 0.177), 0xc05a34, 'FORM')
  for (const z of [-4.616, 0.166, 4.135]) finLight(s.local(4.92, 0, z), 0x9c7762)
}
