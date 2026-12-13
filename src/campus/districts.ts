import { rise, type Surface, type Zone } from './kit.ts'

const pi = Math.PI
const yellow = 0xf2bf21
const red = 0xb23429
const blue = 0x214685
const cyan = 0x237f91
const steel = 0xbdbfbd
export const start = { x: 0, y: rise, z: 34.92, yaw: 0, pitch: -0.538 }
export const laptop = { x: 0, y: rise + 0.88, z: 33.77 }
export const tv = { x: 0, y: rise + 1.71, z: 29.235 }

function taskSeat(s: Zone, cloth: Surface = 0x272c33) {
  s.shade(0, 0, 1.12, 1.12, 0.019, 0.82)
  s.block(0, 0, 0.574, 0.56, 1.035)
  s.cyl('ink', 0, 0.279, 0, 0.037, 0.342)
  s.cyl('steel', 0, 0.33, 0, 0.036, 0.211)
  s.soft(0x16171a, 0, 0.416, 0, 0.474, 0.076, 0.462)
  s.soft(cloth, 0, 0.479, 0, 0.513, 0.108, 0.488)
  s.soft(cloth, 0, 0.813, -0.222, 0.473, 0.576, 0.085, 0, -0.136)
  const fine = s.detail(12)
  for (let i = 0; i < 5; i++) {
    const edge = fine.local(0, 0, 0, 0.22 + i * 1.257)
    edge.beam('metal', 0, 0.152, 0, 0, 0.087, 0.29, 0.043, 0.031)
    edge.cyl('ink', 0, 0.069, 0.293, 0.021, 0.058)
    edge.cyl(0x18191d, 0, 0.044, 0.313, 0.04, 0.044, 0.04, 0, pi / 2)
    edge.cyl(0x525255, 0, 0.044, 0.313, 0.017, 0.047, 0.017, 0, pi / 2)
  }
  for (const dx of [-1, 1]) {
    fine.beam('ink', dx * 0.196, 0.442, -0.114, dx * 0.267, 0.677, -0.114, 0.036, 0.046)
    fine.soft('ink', dx * 0.267, 0.674, -0.018, 0.059, 0.029, 0.251)
    fine.pipe('metal', dx * 0.142, 0.384, -0.13, dx * 0.18, 0.68, -0.279, 0.019)
    fine.pipe('metal', dx * 0.18, 0.68, -0.279, dx * 0.148, 1.052, -0.295, 0.012)
  }
  for (let j = 0; j < 7; j++)
    fine.box(0x393d44, 0, 0.586 + j * 0.072, -0.179 - j * 0.009, 0.406, 0.003, 0.012, 0, -0.136)
}
function table(s: Zone, w: number, d: number, top: Surface = 'oak', h = 0.755) {
  s.shade(0, 0, w * 1.4, d * 1.3, 0.018, 0.59)
  s.box(top, 0, h - 0.035, 0, w, 0.07, d)
  s.box(0x313336, 0, h - 0.099, 0, w - 0.155, 0.079, d - 0.155)
  s.block(0, 0, w, d, h)
  for (const dx of [-1, 1])
    for (const dz of [-1, 1]) {
      const x = dx * (w / 2 - 0.162),
        z = dz * (d / 2 - 0.142)
      s.box('metal', x, h * 0.48, z, 0.076, h * 0.92, 0.076)
      s.box('ink', x, 0.023, z, 0.092, 0.046, 0.092)
      s.shade(x, z, 0.54, 0.51, 0.018, 0.76)
    }
}

function glassDoor(s: Zone, label: string, width: number, direction: number) {
  for (const dir of [-1, 1]) {
    s.wall(yellow, dir * (width * 0.5 + 0.073), 0, 0.146, 0.177, 2.56)
    s.box(0xffdf69, dir * (width * 0.5 + 0.105), 1.24, 0.092, 0.011, 2.5, 0.004)
  }
  s.wall(yellow, 0, 0, width, 0.177, 0.258, 2.32)
  s.local(0, 2.548, 0).glaze(0, 0, width, 0.849, 0)
  s.slider(0, -0.157, width, 2.306, direction, yellow)
  s.box(yellow, 0, 2.554, -0.103, width, 0.234, 0.031)
  s.text(label, 0, 2.552, -0.122, width - 0.087, 0.156, 0x252b2c, null, pi)
  s.text(label, 0, 2.449, 0.094, width - 0.07, 0.175, 0x252b2c)
}
function hangingStrip(s: Zone, w: number, height = 2.7) {
  s.box('metal', 0, height, 0, w, 0.102, 0.12)
  s.box('light', 0, height - 0.06, 0, w - 0.082, 0.018, 0.108)
  for (const d of [-1, 1]) s.pipe('ink', d * w * 0.39, height, 0, d * w * 0.39, 4.28, 0, 0.007)
}

function demoTable(s: Zone) {
  table(s, 1.47, 3.65, 'oak')
  for (const sign of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      const x = sign * (1.14 + 0.066 * Math.abs(i))
      taskSeat(s.local(x, 0, 0.997 * i, ((sign < 0 ? 1 : -1) * pi) / 2 + s.rand() * 0.34 - 0.17))
    }
  }
  const top = s.local(0, 0.755, 0)
  for (const z of [0.34, -0.94]) {
    top.box(0x292c31, 0, 0.008, z, 0.166, 0.017, 0.341)
    for (let k = 0; k < 3; k++) {
      top.box('metal', 0, 0.02, z - 0.1 + 0.1 * k, 0.113, 0.017, 0.064)
      top.box('ink', 0, 0.031, z - 0.1 + 0.1 * k, 0.057, 0.006, 0.022)
    }
  }
  top.loose('paper', -0.48, 0, 1.48)
  top.loose('mug', 0.46, 0, 0.992, 0.51)
  top.loose('cube', -0.237, 0, -0.61, 0.16)
  const trinkets = top.detail(8)
  for (const [x, z] of [
    [0.43, -1.2],
    [-0.47, 0.05],
    [0.38, 0.54],
  ]) {
    const c = trinkets.local(x, 0.003, z, s.rand())
    c.cyl('white', 0, 0.058, 0, 0.033, 0.116, 0.046)
    c.cyl(0xb5875c, 0, 0.061, 0, 0.037, 0.067, 0.045)
    c.cyl('ink', 0, 0.122, 0, 0.048, 0.013)
    c.cyl(0x282726, 0, 0.134, 0, 0.043, 0.012)
    c.shade(0, 0, 0.212, 0.186, 0.001, 0.85)
  }
  for (const [x, z, a] of [
    [-0.382, -1.151, -0.14],
    [0.432, -0.372, 1.366],
    [-0.442, 0.89, 0.27],
  ]) {
    const paper = trinkets.local(x, 0.001, z, a)
    paper.box(0xf4f0e8, 0, 0.003, 0, 0.224, 0.006, 0.314)
    paper.text('DEMO  /  V16', 0, 0.0067, -0.103, 0.183, 0.035, 0x1d3748, null, 0, -pi / 2)
    for (let i = 0; i < 9; i++)
      paper.box(0x8298a1, -0.011, 0.0066, -0.052 + i * 0.018, 0.125 + (i % 3) * 0.016, 0.001, 0.002)
    paper.cyl(0x39446d, 0.096, 0.012, 0.089, 0.005, 0.166, 0.005, pi / 2, 0, -0.07)
  }
  for (let j = 0; j < 3; j++) {
    const note = trinkets.local(0.368 + 0.069 * j, 0.001 + j * 0.002, 1.313 + j * 0.064, 0.21 - j * 0.137)
    note.box([0xd5eef2, 0xffc76a, 0xffdf4b][j], 0, 0.001, 0, 0.175, 0.002, 0.151)
    note.text(
      ['FINAL', 'FINAL 2', 'USE THIS ONE'][j],
      0,
      0.0025,
      -0.026,
      0.162,
      0.033,
      0x202638,
      null,
      0,
      -pi / 2,
      'italic',
    )
  }
  for (const dx of [-0.536, 0.536]) hangingStrip(s.local(dx, 0, 0, pi / 2), 3.27, 2.852)
}
export function demo(s: Zone) {
  // A blue meeting room, yellow door surrounds and a glass wall keep the
  // small-scale destination legible from the much larger second floor.
  const width = 7.56
  s.floor({ base: 'carpet', tint: 0x799fe8 }, 0, 0, width, 6.97, 0.012)
  s.wall('white', 0, -3.435, width, 0.129, 3.38)
  s.box('ink', 0, 0.066, -3.359, width, 0.131, 0.024)
  s.glaze(0, 3.47, width, 3.38)
  s.text('DEMO ROOM     /     03', 0, 1.623, -3.505, 3.5, 0.58, 0x132d45, null, pi)
  s.text('02     PRESENTATIONS', 0, 1.18, -3.505, 2.5, 0.25, 0x886634, null, pi)
  for (const dir of [-1, 1]) {
    const side = s.local(3.76 * dir, 0, 0, (dir * pi) / 2)
    const midpoint = -2.303 * dir
    const gap = 0.888
    const left = midpoint - gap,
      right = midpoint + gap
    side.glaze((-3.45 + left) / 2, 0, 3.45 + left, 3.38)
    side.glaze((3.45 + right) / 2, 0, 3.45 - right, 3.38)
    glassDoor(side.local(midpoint, 0, 0), 'DEMO ROOM    /    03', 1.63, dir)
    side.box('ink', 0, 3.336, 0, 6.96, 0.1, 0.12)
    const sign = side.local(midpoint + dir * 1.308, 0, 0.09)
    sign.box('metal', 0, 1.61, 0, 0.61, 0.71, 0.071)
    sign.text('03', 0, 1.71, 0.039, 0.49, 0.386, 0xfbd458)
    sign.text('RESERVED', 0, 1.398, 0.039, 0.472, 0.129, 0xe8e8e8)
    side.local(-dir * 3.198, 0, 0.66).plant(0, 0, 0, 1.75, 'metal')
    side.block(-dir * 3.198, 0.66, 0.52, 0.52, 1.18)
  }
  const ceiling = s.local(0, 3.41, 0)
  ceiling.box(0xd0d1ce, 0, 0, 0, 7.64, 0.097, 7.012)
  for (let i = -6; i <= 6; i++) ceiling.box(steel, i * 0.595, -0.054, 0, 0.012, 0.012, 6.97)
  for (let j = -5; j <= 5; j++) ceiling.box(steel, 0, -0.055, j * 0.601, 7.51, 0.012, 0.012)
  for (const x of [-2.4, 2.4])
    for (const z of [-2.1, 0.3, 2.1]) ceiling.box('light', x, -0.066, z, 0.54, 0.018, 0.55)
  demoTable(s)
  s.plant(-2.958, 0.016, -2.703, 2.1, 'white')
  s.block(-2.96, -2.7, 0.69, 0.69, 1.72)
  const board = s.local(2.556, 0, -3.322)
  board.box(red, 0, 1.69, 0, 1.817, 1.148, 0.042)
  board.text('DEMO DAY', 0, 1.932, 0.024, 1.31, 0.254, 0xffedd7)
  board.text('One pitch. Seventeen finals.', 0, 1.62, 0.025, 1.643, 0.148, 0xf7d3b7, null, 0, 0, 'italic')
  board.text('CHECK THE HAND-OFF   ↗', 0, 1.352, 0.025, 1.431, 0.115, 0xffe19e)
  for (const x of [-0.86, 0.86])
    for (const y of [1.173, 2.192]) board.cyl('steel', x, y, 0.033, 0.026, 0.024, 0.026, pi / 2)
  const cart = s.local(3.2, 0, -0.867, -pi / 2)
  cart.wall(0x222d35, 0, 0, 1.9, 0.66, 0.818)
  cart.box('oak', 0, 0.835, 0, 1.95, 0.046, 0.7)
  for (let i = -1; i <= 1; i++) cart.box(0xeeeeea, i * 0.612, 0.441, 0.335, 0.594, 0.719, 0.025)
  cart.box(0xffdb8e, 0, 1.04, 0, 0.81, 0.358, 0.432)
  cart.text('ADAPTERS', 0, 1.101, 0.218, 0.659, 0.106, 0x503f2c)
  cart.text('ASK ME TO BORROW', 0, 0.976, 0.218, 0.663, 0.066, 0x503f2c)
  for (let i = 0; i < 13; i++)
    cart.cyl(
      'ink',
      0.256 * Math.sin(i * 2.68),
      1.228,
      0.08 * Math.cos(i),
      0.05,
      0.02,
      0.05,
      0.18 * i,
      0.22 * i,
    )
}
function printer(s: Zone) {
  s.wall(0xd8dad8, 0, 0, 1.201, 0.921, 0.986)
  s.box(0x343638, 0, 0.141, 0, 1.22, 0.21, 0.935)
  for (let i = 0; i < 3; i++) {
    s.box(0xbabebf, 0, 0.291 + i * 0.224, 0.468, 1.17, 0.206, 0.029)
    s.box(0x272c32, 0, 0.34 + i * 0.224, 0.49, 0.32, 0.052, 0.03)
  }
  s.box('metal', 0, 0.991, 0, 1.206, 0.161, 0.948)
  s.box('white', 0, 1.137, 0, 1.16, 0.12, 0.87)
  s.box(0x333437, 0.101, 1.221, 0, 0.85, 0.093, 0.691)
  s.box(0xdadfe4, -0.241, 1.29, 0.114, 0.441, 0.095, 0.653)
  s.box('ink', 0.44, 1.149, 0.553, 0.379, 0.24, 0.075, 0, -0.43)
  s.box(0x204560, 0.44, 1.169, 0.6, 0.33, 0.187, 0.016, 0, -0.43)
  s.text('READY', 0.448, 1.184, 0.611, 0.246, 0.088, 0xbdfbd8, null, 0, -0.43)
  s.block(0, 0, 1.21, 0.963, 1.35)
  for (let i = 0; i < 9; i++) s.box(0x676b6d, -0.39 + i * 0.026, 0.902, 0.471, 0.011, 0.056, 0.03)
}
function plotter(s: Zone) {
  s.box(0xc7c9c9, 0, 1.12, 0, 2.5, 0.371, 0.607)
  s.box('ink', 0, 1.25, 0.01, 2.24, 0.21, 0.59)
  s.box('metal', 0, 1.078, 0.32, 2.219, 0.115, 0.089)
  for (const side of [-1, 1]) {
    s.box(0x393a39, side * 1.03, 0.51, 0, 0.081, 0.948, 0.122)
    s.box('metal', side * 1.03, 0.098, 0, 0.094, 0.112, 1.097)
    s.box('metal', side * 1.196, 1.206, 0.011, 0.19, 0.405, 0.702)
  }
  s.cyl('white', 0, 0.312, 0.24, 0.097, 1.949, 0.097, 0, pi / 2)
  s.box(0xf4f2ec, 0, 0.704, 0.391, 1.84, 0.758, 0.018, 0, 0.086)
  for (let i = 0; i < 8; i++)
    s.box([blue, red, yellow, cyan][i % 4], -0.743 + i * 0.21, 0.654, 0.4, 0.139, 0.535, 0.008, 0, 0.086)
  s.text('PROOF   /   23', 0, 0.968, 0.432, 0.77, 0.079, 0x272930)
  s.block(0, 0, 2.53, 1.08, 1.43)
  s.shade(0, 0.073, 3.32, 1.82, 0.016, 0.76)
}
function rolls(s: Zone) {
  s.box('walnut', 0, 0.246, 0, 0.829, 0.466, 0.534)
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 5; i++) {
      const h = 1.08 + 0.47 * s.rand()
      const x = (i - 2) * 0.15,
        z = (j - 1) * 0.145
      s.cyl(i === 0 ? 0xd9bd8e : 'white', x, h * 0.5, z, 0.068, h)
      s.cyl(0x816c59, x, h + 0.002, z, 0.049, 0.009)
      s.cyl(0x443424, x, h + 0.007, z, 0.035, 0.009)
    }
  s.block(0, 0, 0.83, 0.54, 1.55)
  s.shade(0, 0, 1.56, 0.94)
}
export function press(s: Zone) {
  s.floor('tile', 0, 0, 19.96, 16.97, 0.009)
  s.wall('ply', 0, -8.284, 19.93, 0.16, 3.83)
  s.glaze(-9.895, -3.45, 9.64, 3.83, pi / 2)
  s.glaze(9.895, -0.01, 16.49, 3.83, pi / 2)
  s.glaze(-7.05, 8.36, 5.698, 3.83)
  s.glaze(6.753, 8.36, 6.29, 3.83)
  s.text('PRINT WORKS', 0, 3.019, -8.18, 9.81, 1.094, 0x22292d)
  s.text('A0   /   PHOTO   /   BINDING   /   DIGITAL PRESS', 0, 2.201, -8.176, 7.94, 0.32, 0x252c35)
  s.text('PRINT WORKS    ·    LEVEL 02', 0, 2.33, -8.377, 9.2, 0.611, 0x26313b, null, pi)
  for (let i = 0; i < 5; i++) {
    const x = -7.6 + i * 3.795
    if (i === 2) {
      s.wall('white', 0, -7.291, 2.678, 0.806, 0.847)
      rolls(s.local(-1.018, 0, -6.265))
      rolls(s.local(0.011, 0, -6.311))
      rolls(s.local(1.038, 0, -6.291))
    } else plotter(s.local(x, 0, -7.152))
  }
  for (const dir of [-1, 1]) {
    const work = s.local(dir * 6.68, 0, -1.39, (-dir * pi) / 2)
    table(work, 5.677, 1.46, 'ply', 0.92)
    work.box('ink', 0, 0.927, 0, 3.424, 0.021, 1.23)
    for (let j = 0; j < 18; j++) work.box(0x566163, -1.51 + j * 0.177, 0.939, 0, 0.006, 0.003, 1.177)
    for (let i = 0; i < 4; i++)
      work.box(
        [0x52a0ab, red, 0xefd44a, 'ink'][i] as Surface,
        -0.573 + i * 0.36,
        0.947,
        0.061,
        0.331,
        0.013,
        0.479,
      )
    for (const dx of [-1, 1]) taskSeat(work.local(dx * 1.74, 0, -1.188))
    work.site(dir > 0 ? 'album' : 'carton', -2.328, 0.921, -0.182, -pi / 2)
    work.site(dir > 0 ? 'tote' : 'folder', 2.332, 0.921, 0.318)
    work.box('metal', 0, 2.694, 0, 5.68, 0.163, 0.159)
    hangingStrip(work, 5.71, 2.574)
    rolls(s.local(dir * 8.661, 0, 6.7))
    printer(s.local(2.61 * dir, 0, -2.777, -dir * 0.123))
    s.box(0x1b3439, dir * 6.953, 2.4, 8.378, 3.24, 0.83, 0.091)
    s.text('PRINT WORKS', dir * 6.953, 2.4, 8.43, 2.836, 0.393, 0xf2d567)
  }
  const main = s.local(0, 0, 2.97)
  main.wall('ply', 0, 0, 7.411, 0.931, 0.989)
  main.box('white', 0, 0.991, 0, 7.523, 0.087, 0.984)
  main.box(0x203238, 0, 0.589, 0.479, 7.325, 0.717, 0.057)
  for (let j = 0; j < 4; j++)
    main.box([cyan, red, yellow, 0x15171b][j], -3.29 + 0.191 * j, 0.601, 0.513, 0.17, 0.686, 0.012)
  main.text('PICKUP     /     DISPATCH LOG', 0, 0.591, 0.516, 4.423, 0.333, 0xf0f2e9)
  main.block(0, 0, 7.523, 0.984, 0.047, 0.988)
  main.loose('parcel', -1.46, 1.035, 0.07, -0.09)
  main.loose('paper', 1.32, 1.035, 0.213)
  main.loose('mug', 2.11, 1.035, 0.107)
  main.site('case', 2.9, 1.036, 0.05)
  main.site('drawer', -2.85, 1.036, 0.12)
  main.evidence('page', 0, 1.038, 0.201)
  main.box('ink', 0, 2.854, 0, 3.633, 0.411, 0.102)
  main.text('JOB HISTORY    ↓', 0, 2.856, 0.056, 2.55, 0.276, 0xffdf67)
  for (const dx of [-1.55, 1.55]) main.pipe('metal', dx, 3, 0, dx, 4.42, 0, 0.014)
  s.plant(-8.91, 0.01, 4.835, 1.924, 'white')
  s.block(-8.91, 4.835, 0.592, 0.592, 1.24)
}
