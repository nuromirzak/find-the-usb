import type { Zone, Surface } from './kit.ts'
import { table } from '../game/billiards.ts'
import { spot } from '../game/table-tennis.ts'

const pi = Math.PI
const green = 0x123e33,
  cream = 0xfbf1d5,
  mustard = 0xf2b344,
  red = 0xcd5129
const felt: Surface = { base: 'carpet', tint: 0x4fd38d }
const cloth: Surface = { base: 'leather', tint: 0x428975 }
const sides = [-1, 1]
function pendant(s: Zone, x: number, z: number, h = 2.34) {
  s.cyl('ink', x, (4.75 + h) / 2, z, 0.009, 4.75 - h)
  s.cyl('brass', x, h + 0.223, z, 0.055, 0.174)
  s.cyl(0x154436, x, h + 0.083, z, 0.226, 0.167, 0.101)
  s.cyl('brass', x, h - 0.008, z, 0.23, 0.021)
  s.cyl('light', x, h - 0.021, z, 0.219, 0.013)
  s.glow(x, h - 0.032, z, 1.17, 0xffda90, 0.19)
}
function pool(s: Zone) {
  const { y, halfX: a, halfZ: b } = table
  s.block(0, 0, 2 * a + 0.3, 2 * b + 0.3, y)
  s.shade(0, 0, 4.3, 2.36, 0.021, 0.83)
  s.box('walnut', 0, y - 0.136, 0, 2 * a + 0.241, 0.265, 2 * b + 0.241)
  s.box('brass', 0, y - 0.224, 0, 2 * a + 0.247, 0.01, 2 * b + 0.247)
  s.box('ink', 0, y - 0.268, 0, 2 * a + 0.252, 0.033, 2 * b + 0.252)
  s.box(felt, 0, y - 0.009, 0, a * 2 + 0.18, 0.018, b * 2 + 0.18)
  for (const dir of sides) {
    const side = s.local(0, y, 0, dir < 0 ? 0 : pi)
    side.box('walnut', 0, 0.008, b + 0.099, a * 2 + 0.263, 0.092, 0.104)
    side.box('walnut', a + 0.099, 0.008, 0, 0.104, 0.092, b * 2 + 0.263)
    side.box(0x0e6b48, a + 0.026, 0.016, 0, 0.052, 0.036, b * 2 - 0.164)
    side.box('brass', 0, 0.055, b + 0.146, a * 2 + 0.28, 0.004, 0.006)
    side.box('brass', a + 0.146, 0.055, 0, 0.006, 0.004, b * 2 + 0.28)
    side.text('ALMA   /   BILLIARDS', 0, -0.117, b + 0.123, 0.741, 0.065, 0xf0c083)
    side.cyl(0x17151a, 0, 0.028, b + 0.014, 0.072, 0.058)
    side.cyl('brass', 0, 0.052, b + 0.09, 0.079, 0.008)
    side.cyl(0x161616, 0, 0.057, b + 0.042, 0.073, 0.008)
    for (const sign of sides) {
      const rail = side.local(sign * a * 0.5, 0, b)
      rail.box(0x0e714d, 0, 0.016, 0.026, a - 0.152, 0.036, 0.052)
      rail.cyl(0x131512, sign * (a * 0.5 + 0.003), 0.028, 0.003, 0.076, 0.058)
      rail.cyl('brass', sign * (a * 0.5 + 0.066), 0.052, 0.064, 0.085, 0.008)
      rail.cyl(0x161616, sign * (a * 0.5 + 0.033), 0.057, 0.033, 0.074, 0.008)
      for (const i of [-1, 0, 1]) rail.box('white', i * a * 0.25, 0.055, 0.096, 0.014, 0.003, 0.014, pi / 4)
      const leg = s.local(dir * (a - 0.162), 0, sign * (b - 0.155))
      leg.shade(0, 0, 0.66, 0.66, 0.021, 0.78)
      leg.cyl('ink', 0, 0.051, 0, 0.094, 0.082)
      leg.cyl('walnut', 0, 0.293, 0, 0.069, 0.457, 0.115)
      for (const h of [0.116, 0.199, 0.42]) leg.cyl('brass', 0, h, 0, 0.086 + h * 0.093, 0.027)
      leg.oval('walnut', 0, 0.312, 0, 0.266, 0.239, 0.266)
    }
    for (const z of [-1, 0, 1]) side.box('white', a + 0.096, 0.055, z * b * 0.5, 0.014, 0.003, 0.014, pi / 4)
  }
  const fine = s.detail(8)
  fine.cyl('white', a / 2, y + 0.001, 0, 0.009, 0.0016)
  fine.cyl('white', -a / 2, y + 0.001, 0, 0.009, 0.0016)
  fine.box(0x1d5048, -a / 2, y + 0.0006, 0, 0.003, 0.001, b * 2)
  for (const [x, z] of [
    [-0.96, 0.73],
    [1.32, -0.18],
  ]) {
    fine.box(0xd2d1bc, x, y + 0.069, z, 0.028, 0.028, 0.028, 0.31)
    fine.box(0x597eaa, x, y + 0.084, z, 0.027, 0.003, 0.027, 0.31)
    fine.cyl(0x325e77, x, y + 0.086, z, 0.007, 0.002)
  }
  for (const i of [-1, 0, 1]) pendant(s, i * 0.81, 0)
  s.box('brass', 0, 2.692, 0, 1.71, 0.037, 0.04)
}
function tennis(s: Zone, trainer: boolean) {
  s.block(0, 0, 2.74, 1.534, 0.774)
  s.shade(0, 0, 3.99, 2.12, 0.02, 0.61)
  s.box('ink', 0, 0.699, 0, 2.735, 0.092, 1.52)
  s.box(0x265787, 0, 0.749, 0, 2.74, 0.022, 1.525)
  s.box(cream, 0, 0.761, 0, 2.72, 0.002, trainer ? 0.008 : 0.005)
  for (const dir of sides) {
    s.box(cream, dir * 1.36, 0.761, 0, 0.019, 0.002, 1.525)
    s.box(cream, 0, 0.761, dir * 0.752, 2.72, 0.002, 0.02)
    s.box('ink', 0, 0.794, dir * 0.808, 0.022, 0.246, 0.022)
    s.box('steel', 0, 0.695, dir * 0.783, 0.032, 0.043, 0.117)
    s.text(
      trainer ? 'TRAINER  •  01' : 'POINT  •  16',
      trainer ? -dir * 0.605 : 0,
      0.695,
      0.764 * dir,
      0.399,
      0.061,
      0xf4d653,
      null,
      dir < 0 ? pi : 0,
    )
    for (const d of sides) {
      s.box('metal', dir * 0.883, 0.39, d * 0.61, 0.05, 0.571, 0.05)
      s.box('metal', dir * 0.883, 0.113, d * 0.54, 0.061, 0.061, 0.315)
      s.cyl('ink', dir * 0.883, 0.058, d * 0.64, 0.053, 0.039, 0.053, 0, pi / 2)
      s.beam('metal', dir * 0.883, 0.12, d * 0.61, dir * 0.19, 0.684, d * 0.61, 0.035)
    }
    s.box('metal', dir * 0.883, 0.113, 0, 0.083, 0.076, 1.268)
    // Table 01 has moving bats supplied by the training game.
    if (trainer) continue
    const bat = s.local(dir * 1.049, 0.773, dir * 0.31, dir * 1.93)
    bat.soft('ply', 0, 0.008, 0.098, 0.035, 0.024, 0.16)
    bat.oval('ply', 0, 0.005, 0, 0.163, 0.017, 0.183)
    bat.oval(dir > 0 ? red : 0x181823, 0, 0.013, 0, 0.162, 0.015, 0.182)
    bat.box(0x323839, 0, 0.021, 0.117, 0.014, 0.002, 0.108)
  }
  s.box('white', 0, 0.915, 0, 0.006, 0.013, 1.616)
  const near = s.detail(10)
  for (let i = -34; i <= 34; i++) near.box('metal', 0, 0.833, i * 0.023, 0.004, 0.148, 0.005)
  for (let i = 0; i < 7; i++) near.box('metal', 0, 0.768 + i * 0.021, 0, 0.005, 0.005, 1.613)
  if (!trainer) s.oval(0xffc15b, 0.988, 0.783, 0.54, 0.041, 0.041, 0.041)
}
function foosball(s: Zone) {
  s.shade(0, 0, 2.21, 1.58, 0.019, 0.82)
  s.block(0, 0, 1.41, 1.084, 0.936)
  s.box('oak', 0, 0.692, 0, 1.405, 0.142, 0.782)
  s.box(0x328859, 0, 0.771, 0, 1.37, 0.017, 0.73)
  s.box(cream, 0, 0.781, 0, 0.005, 0.001, 0.74)
  s.oval(0xffe999, 0.17, 0.801, 0.21, 0.039, 0.039, 0.039)
  for (const sign of sides) {
    s.box('walnut', 0, 0.837, 0.372 * sign, 1.407, 0.183, 0.048)
    s.box('white', 0.676 * sign, 0.844, 0, 0.055, 0.172, 0.763)
    s.box('ink', 0.645 * sign, 0.829, 0, 0.009, 0.103, 0.235)
    s.pipe('brass', 0.675 * sign, 0.976, -0.19, 0.675 * sign, 0.976, 0.19, 0.007)
    for (let i = 0; i < 9; i++)
      s.cyl(
        i < 3 ? red : green,
        0.675 * sign,
        0.976,
        i < 3 ? -0.159 + i * 0.027 : 0.15 - (i - 3) * 0.027,
        0.019,
        0.022,
        0.019,
        pi / 2,
      )
    for (const dz of sides)
      s.box('metal', 0.503 * sign, 0.33, 0.281 * dz, 0.069, 0.646, 0.069, 0, dz * -0.135, sign * 0.123)
  }
  const line = s.detail(12)
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.151,
      side = [-1, -1, 1, -1, 1, -1, 1, 1][i],
      n = [1, 2, 3, 5, 5, 3, 2, 1][i]
    s.cyl('steel', x, 0.859, 0, 0.01, 1.038, 0.01, pi / 2)
    s.cyl('ink', x, 0.859, side * 0.519, 0.024, 0.167, 0.024, pi / 2)
    for (let j = 0; j < n; j++) {
      const z = ((j - (n - 1) / 2) * 0.559) / n
      line.box(side < 0 ? red : 0x2187bd, x, 0.859, z, 0.034, 0.089, 0.039)
      line.oval(0x27241e, x, 0.918, z, 0.041, 0.042, 0.041)
      line.box('ink', x, 0.807, z, 0.027, 0.043, 0.028)
    }
  }
}
function couch(s: Zone) {
  s.shade(0, 0, 3.922, 1.68, 0.021, 0.79)
  s.block(0, 0, 2.836, 0.891, 0.891)
  s.box('ink', 0, 0.141, 0, 2.69, 0.242, 0.749)
  s.soft(cloth, 0, 0.392, 0, 2.861, 0.383, 0.922)
  for (const side of sides) {
    s.soft(cloth, side * 1.345, 0.556, 0, 0.202, 0.324, 0.92)
    s.soft(0xd9a538, side * 1.007, 0.708, -0.098, 0.434, 0.444, 0.123, side * 0.33, -0.314, -side * 0.346)
  }
  for (let i = -1; i <= 1; i++) {
    s.soft(cloth, i * 0.829, 0.712, -0.334, 0.829, 0.542, 0.22, 0, -0.103)
    s.soft(cloth, i * 0.825, 0.5, 0.129, 0.82, 0.191, 0.708)
  }
}
function rack(s: Zone) {
  s.wall('walnut', 0, 0, 1.563, 0.641, 0.857)
  s.block(0, 0, 1.614, 0.71, 0.055, 0.856)
  s.box('ply', 0, 0.883, 0, 1.614, 0.056, 0.71)
  for (const x of [-0.502, 0, 0.502]) {
    s.box('ink', x, 0.541, 0.323, 0.481, 0.442, 0.011)
    for (let i = 0; i < 3; i++)
      s.soft([0xa38562, 0xb26c38, 0x3d6664][i], x, 0.384 + i * 0.129, 0.358, 0.382, 0.125, 0.096)
    s.box('metal', x, 0.175, 0.331, 0.486, 0.171, 0.027)
    s.box('brass', x, 0.175, 0.351, 0.144, 0.015, 0.02)
  }
}
export function play(s: Zone) {
  s.floor('oak', 0, 0, 20.94, 16.94, 0.009)
  s.floor({ base: 'carpet', tint: 0x4b9677 }, -4.22, 0, 11.41, 15.66, 0.014)
  s.wall('brick', -0.05, -8.341, 20.84, 0.161, 3.91)
  s.wall(green, -4.22, -8.19, 10.731, 0.147, 3.91)
  s.text('GAMES ROOM', 0, 2.024, -8.433, 7.19, 0.925, 0xfed96f, null, pi)
  s.text('GAMES ROOM', -4.091, 2.441, -8.108, 7.088, 0.84, cream)
  s.text('EAST LEAGUE     /     AFTER HOURS', -4.091, 1.787, -8.107, 5.332, 0.203, mustard)
  for (const side of sides) {
    const x = -4.1 + side * 4.41
    s.cyl(cream, x, 2.338, -8.093, 0.49, 0.016, 0.49, pi / 2)
    s.cyl(green, x, 2.338, -8.074, 0.47, 0.015, 0.47, pi / 2)
    s.text(side > 0 ? '01' : 'SP', x, 2.338, -8.061, 0.671, 0.428, mustard)
  }
  const poolAt = s.local(table.x - s.drawing.area.x, 0, table.z - s.drawing.area.z)
  pool(poolAt)
  const cabinet = s.local(-4.45, 0, -7.434)
  rack(cabinet)
  cabinet.site('case', -0.185, 0.912, 0.048)
  cabinet.loose('mug', 0.52, 0.912, 0.012)
  for (const dx of [-6.522, -2.334]) {
    s.box('walnut', dx, 0.29, -7.984, 1.18, 0.092, 0.241)
    s.box('walnut', dx, 1.61, -7.993, 1.17, 0.092, 0.231)
    for (let i = 0; i < 7; i++) {
      const x = dx + (i - 3) * 0.131
      s.cyl('ply', x, 1.043, -7.926, 0.018, 1.417, 0.006)
      s.cyl(i % 2 ? green : red, x, 0.529, -7.926, 0.02, 0.383, 0.018)
      s.cyl('ice', x, 1.751, -7.926, 0.006, 0.012)
    }
  }
  s.glaze(-10.209, -4.69, 7.301, 3.75, pi / 2)
  s.glaze(-10.209, 6.26, 4.01, 3.75, pi / 2)
  s.glaze(10.276, 0, 16.62, 3.75, pi / 2)
  s.glaze(-7.446, 8.322, 5.561, 3.75)
  s.glaze(5.407, 8.322, 9.711, 3.75)
  for (const [x, z, yaw] of [
    [-7.53, 8.39, 0],
    [-10.28, -3.943, -pi / 2],
  ]) {
    const sign = s.local(x, 2.431, z, yaw)
    sign.box(green, 0, 0, 0, 3.494, 0.779, 0.075)
    sign.text('GAMES ROOM', 0, 0, 0.043, 3.114, 0.392, cream)
  }
  couch(s.local(-8.931, 0, -4.424, pi / 2))
  couch(s.local(-7.583, 0, 7.037, pi))
  const low = s.local(-7.482, 0, 5.679, pi)
  low.wall('walnut', 0, 0, 1.71, 0.798, 0.383)
  low.box('oak', 0, 0.403, 0, 1.758, 0.84 * 0.048, 0.836)
  low.block(0, 0, 1.745, 0.832, 0.042, 0.383)
  low.site('folder', 0.351, 0.425, 0.111, 0.12)
  low.loose('cube', -0.424, 0.425, 0.091, -0.17)
  foosball(s.local(-2.075, 0, 4.341))
  foosball(s.local(-5.254, 0, 3.149, -0.152))
  const trainerZ = spot.z - s.drawing.area.z
  for (const z of [-3.715, trainerZ]) {
    s.floor({ base: 'carpet', tint: 0x4988c8 }, 5.917, z, 7.463, 5.657, 0.014)
    tennis(s.local(spot.x - s.drawing.area.x, 0, z), z === trainerZ)
    s.box('metal', 5.92, 2.809, z, 3.123, 0.133, 0.23)
    s.box('ice', 5.92, 2.731, z, 3.051, 0.03, 0.188)
    for (const k of sides) s.cyl('ink', 5.92 + k * 1.423, 3.749, z, 0.013, 1.827)
    for (const k of sides) s.box(cream, 5.92, 0.015, z + 2.572 * k, 7, 0.002, 0.037)
  }
  const scores = s.local(5.941, 0, -8.173)
  scores.box('ink', 0, 2.182, 0, 3.941, 1.903, 0.106)
  scores.text('TABLE   02    /    SET   03', 0, 2.813, 0.056, 2.634, 0.239, 0xb9cae0)
  for (const k of sides) {
    scores.box(k > 0 ? 0x12588e : red, k * 0.9, 2.019, 0.057, 1.711, 1.181, 0.02)
    scores.text(k > 0 ? '09' : '10', k * 0.9, 2.019, 0.074, 1.244, 0.944, cream, null, 0, 0, 'mono')
    s.plant(k < 0 ? -9.27 : 9.15, 0.014, -7.09, 2.109, 'metal')
    s.block(k < 0 ? -9.27 : 9.15, -7.09, 0.628, 0.628, 1.43)
  }
  const other = s.local(5.941, 0, -7.501)
  rack(other)
  other.site('drawer', 0.124, 0.912, 0.072)
  const bench = s.local(5.901, 0, 7.381, pi)
  bench.wall('ply', 0, 0, 5.408, 0.698, 0.514)
  for (let i = -4; i <= 4; i++) bench.box('oak', i * 0.596, 0.546, 0, 0.589, 0.067, 0.716)
  bench.block(0, 0, 5.408, 0.704, 0.066, 0.514)
  bench.site('radio', -2.034, 0.58, -0.012, 0.034)
  bench.site('tote', 1.894, 0.58, 0.063, -0.136)
  bench.loose('ball', -0.599, 0.58, 0.044)
  bench.loose('mug', -1.291, 0.58, 0.044)
  const book = s.local(0.237, 0, -3.355, -pi / 2)
  book.wall('walnut', 0, 0, 3.613, 0.683, 1.156)
  book.box('ply', 0, 1.161, 0, 3.694, 0.066, 0.786)
  book.block(0, 0, 3.694, 0.786, 0.042, 1.152)
  book.site('tin', -0.526, 1.194, 0.131, -0.086)
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.101
    book.box('brass', x, 1.206, 0.013, 0.222, 0.024, 0.164)
    book.cyl('brass', x, 1.31, 0, 0.033, 0.193)
    book.cyl('brass', x, 1.481, 0, 0.061, 0.203, 0.139)
    book.cyl(0x55401d, x, 1.584, 0, 0.126, 0.006)
    for (const d of sides) book.oval('brass', x + 0.116 * d, 1.491, 0, 0.086, 0.148, 0.018)
    book.text(String(i + 2), x, 1.19, 0.399, 0.071, 0.051, 0x291c14)
  }
  for (const [x, z] of [
    [-7.461, 5.682],
    [-2.075, 4.34],
    [-5.254, 3.149],
    [0.162, -3.353],
  ])
    pendant(s, x, z, 2.39)
  s.plant(9.172, 0.014, 7.144, 1.75, 'white')
  s.block(9.172, 7.144, 0.519, 0.519, 1.19)
}
