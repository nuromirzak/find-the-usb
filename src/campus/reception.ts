import type { Surface, Zone } from './kit'

const pi = Math.PI
const teal = 0x1a726f
const yellow = 0xf3c407
const gray = 0x49494a
const brass = 0xb89556

function orchid(s: Zone) {
  s.cyl('white', 0, 0.072, 0, 0.052, 0.144, 0.082)
  s.cyl(0x2e221a, 0, 0.145, 0, 0.073, 0.01)
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4
    s.oval(0x3c632e, Math.sin(a) * 0.074, 0.177, Math.cos(a) * 0.074, 0.068, 0.029, 0.177, a, -0.3)
  }
  for (const u of [-1, 1]) {
    const f = s.local(0, 0, 0, u === -1 ? 1.67 : -0.25)
    f.pipe(0x4d5a30, 0, 0.1, 0, 0.062, 0.39, 0.013, 0.004)
    f.pipe(0x4d5a30, 0.062, 0.39, 0.013, 0.164, 0.44, 0, 0.004)
    for (let i = 0; i < 4; i++) {
      const p = f.local(0.046 + i * 0.036, 0.37 + i * 0.023, i % 2 === 0 ? 0.025 : -0.012, 0.36 + i * 0.65)
      for (let j = 0; j < 5; j++) {
        const a = j * 1.257
        p.oval(0xfff8ef, 0.022 * Math.sin(a), 0.021 * Math.cos(a), 0, 0.036, 0.06, 0.025, 0, 0.15, -a)
      }
      p.oval(0xe39a2c, 0, 0, 0.015, 0.018, 0.023, 0.034)
    }
  }
}
function register(s: Zone, index: number) {
  s.shade(0, 0, 0.45, 0.34, 0.009, 0.44)
  s.soft(gray, 0, 0.014, 0, 0.28, 0.027, 0.2)
  s.box('steel', 0, 0.092, 0, 0.108, 0.173, 0.049, 0, -0.14)
  const screen = s.local(0, 0.28, 0, 0.14 - index * 0.23)
  screen.soft(0x303034, 0, 0, 0, 0.581, 0.351, 0.038, 0, -0.09)
  screen.box(0x52676e, 0, 0.01, -0.022, 0.542, 0.301, 0.006, 0, -0.09)
  screen.oval('steel', 0, 0.054, 0.022, 0.042, 0.042, 0.015)
  screen.text('SP   /   0' + (index + 1), 0, -0.084, 0.032, 0.146, 0.035, 0xd4d4d1)
  screen.text('WELCOME', 0, 0.042, -0.031, 0.37, 0.069, 0xf8e8bc, null, pi)
  screen.text('GOOD TO SEE YOU', 0, -0.017, -0.03, 0.27, 0.023, 0xffe9c3, null, pi)
  const detail = s.detail(9)
  detail.pipe('ink', 0.02, 0.155, -0.05, 0.035, 0.012, -0.15, 0.006)
  detail.box('ink', 0, 0.016, -0.265, 0.388, 0.029, 0.14, 0, 0.04)
  for (let i = -5; i <= 5; i++)
    for (let j = 0; j < 4; j++)
      detail.box(0x676a6d, i * 0.031 + 0.005 * j, 0.034, -0.21 - j * 0.03, 0.026, 0.006, 0.021)
  detail.oval('white', 0.292, 0.027, -0.25, 0.069, 0.049, 0.11)
}
function counter(s: Zone) {
  // A continuous stone plinth and an overhanging L of timber. The short
  // return carries the green edge that is especially visible from the door.
  s.shade(0, 0, 7.1, 2.4, 0.009, 0.84)
  s.wall('stone', 0, 0, 4.87, 0.91, 0.604)
  s.box('light', 0, 0.596, 0.451, 4.79, 0.063, 0.026)
  s.box('walnut', 0, 0.89, 0.015, 5.16, 0.538, 1.088)
  s.box(0x212e2d, 0, 1.173, 0, 5.22, 0.041, 1.12)
  s.box('white', -0.97, 1.202, 0.011, 3.24, 0.019, 1.09)
  s.block(0, 0, 5.16, 1.09, 1.2)
  for (let i = -2; i <= 2; i++) s.glow(i, 0.53, 0.59, 1.38, 0xffefa8, 0.23)
  const side = s.local(-2.36, 0, -1.22)
  side.wall('stone', 0, 0, 0.72, 1.83, 0.59)
  side.box(teal, -0.065, 0.875, 0, 0.86, 0.64, 2.2)
  side.block(-0.065, 0, 0.86, 2.2, 1.211)
  side.box('light', -0.501, 0.905, 0, 0.016, 0.023, 2.09)
  side.box('white', -0.063, 1.2, 0, 0.89, 0.022, 2.2)
  side.box('light', -0.506, 0.615, -0.82, 0.018, 0.031, 0.994, 0, 1.08)
  side.box('walnut', 0.064, 0.76, 0.936, 0.746, 0.777, 0.89)
  side.box('walnut', -0.015, 0.797, 0.926, 0.76, 0.598, 0.98, 0, 0, -0.3)
  side.box(0x202d2c, -0.504, 0.86, 0.035, 0.009, 0.25, 0.59)
  side.text('GUESTS', -0.515, 0.86, 0.035, 0.46, 0.106, 0xe4fcf3, null, -pi / 2)
  s.box('metal', 0.36, 0.79, -0.654, 3.55, 0.073, 0.76)
  s.block(0.36, -0.74, 3.55, 0.54, 0.8)
  for (let i = 0; i < 2; i++) {
    const x = 0.07 + i * 1.48
    register(s.local(x, 1.193, 0.013), i)
    const seat = s.local(x, 0.005, -1.45, 0.26 - i * 0.46)
    seat.soft(0x292c31, 0, 0.47, 0, 0.51, 0.116, 0.56)
    seat.soft(gray, 0, 0.753, -0.238, 0.51, 0.516, 0.1, 0, -0.16)
    seat.cyl('steel', 0, 0.25, 0, 0.042, 0.44)
    seat.shade(0, 0, 1.05, 0.9, 0.012)
    seat.block(0, 0, 0.55, 0.63, 1)
    for (let j = 0; j < 5; j++) {
      const foot = seat.local(0, 0, 0, j * 1.257)
      foot.pipe('steel', 0, 0.15, 0, 0, 0.075, 0.315, 0.019)
      foot.cyl('ink', 0, 0.045, 0.306, 0.039, 0.045, 0.039, 0, pi / 2)
    }
  }
  for (const x of [-2.1, -1.11]) orchid(s.local(x, 1.21, -0.08, pi * 0.67))
  const pay = s.local(0.76, 1.198, 0.14, -0.25)
  pay.soft('ink', 0, 0.063, 0, 0.129, 0.105, 0.195)
  pay.box(0x50667d, 0, 0.123, 0, 0.102, 0.095, 0.14, 0, 0.31)
  pay.text('TAP', 0, 0.123, 0.079, 0.081, 0.032, 0xffdf86)
  s.text('SmArt.Point', 0.36, 0.89, 0.566, 1.4, 0.27, 0xefdaa1)
  side.site('album', -0.174, 1.212, -0.526, -pi / 2)
  side.loose('mug', 0.042, 1.212, 0.205, -0.18)
  s.site('case', -1.59, 1.213, 0.29)
}
function ceilingLights(s: Zone) {
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 6; j++) {
      if ((i + j * 3) % 7 === 0) continue
      const x = (i - 4.5) * 1.14,
        z = 23 + j * 1.28
      const y = 2.84 + s.rand() * 0.66
      const h = 0.63 + s.rand() * 0.92
      s.cyl('metal', x, 5.054, z, 0.123, 0.076)
      s.pipe(0x554e44, x, y + h, z, x, 5.066, z, 0.008)
      s.cyl('light', x, y + h / 2, z, 0.021, h)
      s.cyl('steel', x, y + h + 0.026, z, 0.023, 0.052)
      s.cyl('white', x, y - 0.012, z, 0.023, 0.025)
      for (let k = 0; k < 3; k++) s.glow(x, y + (h * (k + 0.5)) / 3, z, 0.86, 0xffd17b, 0.15)
    }
  for (let z = 22; z < 32; z += 2.55) {
    s.pipe(0xafa28a, -5.92, 4.94, z, 5.92, 4.94, z, 0.022)
  }
  const sign = s.local(3.87, 3.06, 28.63, -0.36)
  sign.box('light', 0, 0, 0, 2.2, 0.462, 0.053)
  sign.text('R e c e p t i o n', 0, 0, 0.029, 1.83, 0.28, 0x212222)
  sign.text('Reception', 0, 0, -0.03, 1.6, 0.28, 0x212222, null, pi)
  for (const d of [-1, 1]) sign.pipe('metal', d * 0.79, 0.22, 0, d * 0.79, 2.04, 0, 0.008)
}
function column(s: Zone) {
  s.wall(yellow, 0, 0, 1.76, 1.61, 5.1)
  s.box('ink', 0, 0.06, 0, 1.79, 0.11, 1.64)
  s.shade(0, 0, 3.2, 3.05, 0.019, 0.86)
  for (let j = 0; j < 7; j++) {
    const face =
      j < 4
        ? s.local(-0.887, 1.8 + j * 0.38, j % 2 === 0 ? 0.38 : -0.16, -pi / 2)
        : s.local(j * 0.24 - 1.38, 2.12 + (j - 4) * 0.36, 0.812)
    const a = j * 1.1
    face.hex('light', 0, 0, 0.035, 0.184, 0.057, 0, pi / 2, a)
    face.prism(0xeee7cf, -0.032, -0.032, 0.11, 0.24, 0.22, 0.077, a * 0.26, 0.35, a)
    face.prism('white', 0.029, 0.047, 0.096, 0.211, 0.168, 0.092, -a * 0.23, -0.3, a + pi)
    face.glow(0, 0, 0.165, 1.06, 0xffde68, 0.67)
  }
  const front = s.local(-0.79, 0, -1.44)
  front.cyl('metal', 0, 0.33, 0, 0.22, 0.66)
  front.cyl('ink', 0, 0.666, 0, 0.207, 0.018)
  front.block(0, 0, 0.46, 0.46, 0.69)
}
// The stair landing has a suspended, white faceted figure. Assemble it like
// a small plaster maquette, with a folded collar and individual hands.
function sculpture(s: Zone) {
  const plaster: Surface = 0xf0ebdd
  const folds = 0xb1aba2
  const edge = 0xe0dcce
  s.wall('stone', 0, 0, 2.15, 0.95, 0.839)
  s.box('white', 0, 0.84, 0, 2.18, 0.03, 0.98)
  s.shade(0, 0, 3.52, 1.93, 0.018, 0.72)
  s.shade(0, 0.02, 1.63, 0.85, 0.86, 0.64)
  const p = s.local(0, 0.88, 0)
  for (const sign of [-1, 1]) {
    p.oval(edge, 0.244 * sign, 0.104, -0.051, 0.563, 0.185, 0.395, sign * 0.24)
    p.oval(plaster, 0.158 * sign, 0.118, 0.138, 0.684, 0.128, 0.161, sign * -0.32, 0, 0.112 * sign)
    p.oval(edge, -0.198 * sign, 0.157, 0.23, 0.242, 0.084, 0.105, -0.53 * sign)
    p.oval(plaster, 0.421 * sign, 0.148, 0.044, 0.228, 0.193, 0.251)
  }
  p.cyl(edge, 0, 0.35, 0, 0.158, 0.336, 0.238)
  p.oval(plaster, 0, 0.53, 0, 0.555, 0.408, 0.315)
  p.cyl(plaster, 0, 0.758, 0, 0.071, 0.173, 0.077)
  p.oval(plaster, 0, 0.945, 0, 0.225, 0.3, 0.228)
  p.oval(0xe1ddd3, 0, 1.042, -0.019, 0.247, 0.156, 0.268)
  p.oval(edge, 0, 0.926, 0.122, 0.038, 0.073, 0.042)
  p.oval(folds, 0, 0.879, 0.101, 0.058, 0.008, 0.013)
  for (const sign of [-1, 1]) {
    p.oval(folds, 0.05 * sign, 0.954, 0.104, 0.054, 0.01, 0.015, 0, 0, 0.08 * sign)
    p.oval(plaster, 0.119 * sign, 0.943, 0, 0.031, 0.074, 0.05)
    p.oval(edge, 0.224 * sign, 0.613, 0, 0.194, 0.196, 0.188)
    p.pipe(plaster, 0.245 * sign, 0.601, 0, 0.337 * sign, 0.378, 0.043, 0.061)
    p.oval(edge, 0.337 * sign, 0.378, 0.043, 0.126, 0.131, 0.126)
    p.pipe(plaster, 0.338 * sign, 0.383, 0.043, 0.644 * sign, 0.302, 0.107, 0.042)
    p.oval(plaster, 0.42 * sign, 0.369, 0.057, 0.204, 0.109, 0.119, 0, 0, -0.23 * sign)
    p.oval(plaster, 0.707 * sign, 0.302, 0.133, 0.17, 0.046, 0.084, -0.19 * sign)
    for (let i = 0; i < 4; i++) {
      const x = sign * (0.796 + i * 0.012)
      p.pipe(plaster, sign * 0.748, 0.307, 0.105 + i * 0.018, x, 0.321 + i * 0.011, 0.094 + i * 0.023, 0.01)
    }
    p.pipe(edge, 0.682 * sign, 0.319, 0.176, 0.72 * sign, 0.378, 0.157, 0.015)
    p.pipe(edge, 0.72 * sign, 0.378, 0.157, 0.762 * sign, 0.368, 0.136, 0.012)
    p.beam(edge, 0.205 * sign, 0.682, 0.073, 0, 0.514, 0.164, 0.064, 0.029)
    p.beam(plaster, 0.201 * sign, 0.645, 0.12, -0.115 * sign, 0.365, 0.18, 0.034, 0.018)
  }
}
function portals(s: Zone) {
  // A row of polished posts visually frames the landing, with free lanes
  // aligned to the stairs. There are no access checks in the fictional game.
  for (const [i, x] of [-5.31, -3.38, -1.22, -0.03, 2.48, 3.38, 5.31].entries()) {
    const gate = s.local(x, 0, 22.31)
    gate.cyl('steel', 0, 0.54, 0, 0.101, 1.08)
    gate.cyl('ink', 0, 1.09, 0, 0.103, 0.047)
    gate.cyl('steel', 0, 0.053, 0, 0.124, 0.106)
    gate.box('metal', 0, 0.967, 0.092, 0.13, 0.13, 0.066)
    gate.text('›', 0, 0.97, 0.128, 0.089, 0.096, 0x9cfcbe)
    gate.block(0, 0, 0.231, 0.27, 1.12)
    gate.shade(0, 0, 0.6, 0.7, 0.018, 0.71)
    if (i % 2) {
      gate.box('steel', 0, 1.231, 0, 0.057, 0.29, 0.049)
      gate.soft('ink', 0, 1.396, 0, 0.133, 0.228, 0.041, 0, -0.16)
      gate.box('ice', 0, 1.403, 0.023, 0.111, 0.155, 0.012, 0, -0.16)
    }
  }
  sculpture(s.local(1.21, 0, 22.17))
}

function waiting(s: Zone) {
  const seat = s.local(-7.2, 0, 29, pi / 2)
  seat.floor('tile', 0, 0, 5.9, 2.86, 0.013)
  for (const dir of [-1, 1]) {
    const lounge = seat.local(1.53 * dir, 0, -0.33, -0.18 * dir)
    for (const dx of [-1, 1])
      for (const dz of [-1, 1]) lounge.cyl('ink', dx * 0.49, 0.171, dz * 0.301, 0.033, 0.33)
    lounge.soft(0xa34125, 0, 0.423, 0, 1.31, 0.26, 0.95)
    lounge.soft(0x9b321e, 0, 0.733, -0.371, 1.33, 0.72, 0.225, 0, -0.127)
    for (const dx of [-1, 1]) lounge.soft(0xa03f27, dx * 0.591, 0.579, 0.024, 0.154, 0.35, 0.899)
    lounge.shade(0, 0, 2.3, 1.56, 0.019, 0.71)
    lounge.block(0, 0, 1.36, 1.027, 1.12)
  }
  seat.cyl('ink', 0, 0.258, 0.153, 0.068, 0.46)
  seat.cyl(brass, 0, 0.056, 0.153, 0.348, 0.08)
  seat.cyl('oak', 0, 0.531, 0.153, 0.606, 0.095)
  seat.shade(0, 0.153, 1.86, 1.51, 0.018, 0.58)
  seat.block(0, 0.153, 1.19, 1.19, 0.579)
  seat.loose('paper', 0.291, 0.581, -0.059)
  seat.site('tote', 0, 0.583, 0.32, 0.2)
  const kiosk = s.local(-5.79, 0, 24.81, 0.631)
  kiosk.wall('ply', 0, 0, 1.89, 0.69, 0.97)
  kiosk.box('white', 0, 0.983, 0, 1.97, 0.051, 0.739)
  kiosk.box('metal', -0.43, 1.42, 0, 0.691, 0.74, 0.17, 0, -0.295)
  kiosk.box(0x244754, -0.43, 1.42, 0.087, 0.661, 0.699, 0.02, 0, -0.295)
  kiosk.text('DIRECTORY', -0.43, 1.56, 0.066, 0.489, 0.092, 0xffe6a8, null, 0, -0.295)
  kiosk.device('directory', -0.43, 1.42, 0.098, 0.72, 0.76, 0.262)
  kiosk.text('VIEW FLOOR PLAN', -0.43, 1.39, 0.122, 0.498, 0.079, 0xd1eaf5, null, 0, -0.295)
  kiosk.site('folder', 0.477, 1.009, 0.058)
  const mail = s.local(7.33, 0, 32.11, -1.2)
  mail.wall(0x345455, 0, 0, 2.3, 0.743, 0.917)
  mail.box('ply', 0, 0.93, 0, 2.36, 0.062, 0.76)
  for (let i = -1; i <= 1; i++) {
    for (let j = 0; j < 4; j++) {
      mail.box(0x345d62, 0.74 * i, 0.163 + j * 0.2, 0.391, 0.72, 0.181, 0.03)
      mail.box('steel', 0.74 * i, 0.173 + j * 0.2, 0.416, 0.149, 0.023, 0.026)
    }
  }
  mail.text('MAIL   /   01', 0, 1.162, -0.285, 1, 0.29, 0xffefd3, 0x223333)
  mail.box('metal', 0, 1.141, -0.303, 1.04, 0.37, 0.022)
  mail.block(0, 0, 2.36, 0.76, 0.044, 0.917)
  mail.site('carton', -0.19, 0.962, 0.123, 0.056)
  mail.site('drawer', 0.692, 0.963, 0.04)
  mail.plant(-0.844, 0.963, 0.02, 0.706)
}
export function reception(zone: Zone) {
  const s = zone.local(0, 0, -zone.drawing.area.z)
  counter(s.local(4.39, 0, 28.37))
  column(s.local(7.14, 0, 26.09))
  portals(s)
  ceilingLights(s)
  waiting(s)
  const sign = s.local(-5.24, 0, 31.59, 0.235)
  sign.wall('white', 0, 0, 0.47, 0.47, 5.12)
  sign.box('metal', 0, 0.076, 0, 0.5, 0.131, 0.5)
  const places = [
    'A-Studio   ↑',
    'Roast Café   ↗',
    'Smart Offices   ↑',
    'Van Yard   →',
    'Impact Hub   ←',
    'The Patio   ↖',
  ]
  places.forEach((label, i) => {
    sign.box('metal', -0.331, 3.08 - i * 0.242, 0, 1.279, 0.211, 0.061)
    sign.text(label, -0.42, 3.08 - i * 0.242, 0.037, 0.96, 0.182, 0x262627, 0xebe7d8)
    sign.box(
      [yellow, teal, gray, 0xd75d26, 0xbb411d, 0x469a61][i],
      0.177,
      3.08 - i * 0.242,
      0.037,
      0.16,
      0.21,
      0.011,
    )
  })
  s.floor('tile', 0, 36.33, 5.5, 1.81, 0.009)
  s.plant(7.92, 0, 29.26, 1.72, 0x38332d)
  s.block(7.92, 29.26, 0.56, 0.56, 1)
}
