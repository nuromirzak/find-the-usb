import type { Zone, Surface } from './kit'
import { bookPile, cabinet, loungeChair, potted, strip, trestle } from './events.ts'

const turn = Math.PI
const right = turn / 2
const graphite = 0x28292d
const black = 0x161719
const rubber = 0x343438
const racing = 0xb3cb43
const jade = 0x166754
const warm = 0xeae6d9
const teal = 0x2a6f78
const red = 0xd45437

// Cardio equipment points towards the glass, with the controls facing +Z
// in each machine's own coordinate frame.
function treadmill(s: Zone, standby: boolean) {
  const detail = s.detail(12)
  s.block(0, 0, 0.944, 2.158, 0.281)
  s.block(0, -0.799, 0.91, 0.21, 1.319, 0.266)
  s.shade(0, 0, 1.631, 3.376, 0.022, 0.732)
  s.box(graphite, 0, 0.162, 0, 0.872, 0.171, 2.128)
  s.box(black, 0, 0.246, 0.054, 0.645, 0.032, 1.886)
  s.soft(rubber, 0, 0.303, -0.865, 0.87, 0.223, 0.393, 0, -0.135)
  for (let i = 0; i < 14; i++) detail.box(0x1e2022, 0, 0.263, -0.616 + 0.116 * i, 0.617, 0.003, 0.006)
  for (const side of [-1, 1]) {
    s.box(0x909188, 0.391 * side, 0.238, 0.106, 0.134, 0.073, 1.793)
    s.box(0xd5c536, 0.39 * side, 0.281, 0.964, 0.088, 0.013, 0.025)
    s.cyl(black, 0.387 * side, 0.174, 1.008, 0.103, 0.156, 0.103, 0, right)
    for (const z of [-0.829, 0.888]) s.box(black, 0.348 * side, 0.064, z, 0.157, 0.11, 0.257)
    s.beam(graphite, 0.388 * side, 0.26, -0.617, 0.388 * side, 1.171, -0.786, 0.097, 0.094)
    s.pipe(rubber, 0.393 * side, 1.122, -0.766, 0.392 * side, 1.063, -0.022, 0.039)
    s.pipe('steel', 0.391 * side, 1.118, -0.696, 0.391 * side, 1.101, -0.484, 0.04)
    s.pipe(graphite, 0.391 * side, 1.063, -0.022, 0.391 * side, 1.008, 0.116, 0.041)
  }
  s.soft(graphite, 0, 1.121, -0.608, 0.887, 0.114, 0.37)
  s.soft(rubber, 0, 1.351, -0.667, 0.752, 0.44, 0.119, 0, -0.28)
  if (standby) s.device('treadmill', 0, 1.372, -0.586, 0.739, 0.438, 0.211)
  // Screen centre in local coordinates (0, 1.37, -.599), 0.426 × 0.203 m.
  s.box(0x112430, 0, 1.37, -0.599, 0.426, 0.203, 0.009, 0, -0.28)
  s.text(
    standby ? 'READY' : '00:00',
    0,
    1.372,
    -0.591,
    0.336,
    0.124,
    standby ? 0x94eba4 : 0x96cdd3,
    null,
    0,
    -0.28,
    'mono',
  )
  for (const side of [-1, 1]) {
    for (let i = -1; i <= 1; i++)
      detail.box(
        i === 0 ? 0x7a8689 : 0x999995,
        0.284 * side,
        1.365 + i * 0.062,
        -0.593 - i * 0.018,
        0.082,
        0.039,
        0.012,
        0,
        -0.28,
      )
    s.cyl(black, 0.344 * side, 1.184, -0.531, 0.071, 0.013)
    s.cyl(side < 0 ? 0xa2bb4c : 0xdb502b, side * 0.081, 1.188, -0.48, 0.045, 0.017)
  }
  detail.box('steel', 0, 1.226, -0.554, 0.288, 0.013, 0.011, 0, -0.28)
}

function trainerBase(s: Zone) {
  s.shade(0, 0, 1.31, 2.295, 0.023, 0.696)
  for (const z of [-0.617, 0.599]) {
    s.box(graphite, 0, 0.076, z, 0.724, 0.098, 0.161)
    for (const side of [-1, 1]) s.box(black, 0.333 * side, 0.073, z, 0.133, 0.118, 0.185)
  }
  s.box(rubber, 0, 0.144, 0, 0.156, 0.137, 1.31)
  s.cyl(graphite, 0, 0.433, -0.201, 0.338, 0.274, 0.338, 0, right)
  for (const side of [-1, 1]) {
    s.cyl(0x424548, 0.141 * side, 0.433, -0.201, 0.274, 0.02, 0.274, 0, right)
    s.cyl(black, 0.162 * side, 0.433, -0.201, 0.189, 0.042, 0.189, 0, right)
    s.cyl('steel', 0.19 * side, 0.433, -0.201, 0.055, 0.081, 0.055, 0, right)
  }
}

function readout(s: Zone) {
  s.soft(graphite, 0, 0, 0, 0.401, 0.321, 0.072, 0, -0.49)
  s.box(0x18242b, 0, 0.047, 0.023, 0.255, 0.129, 0.018, 0, -0.49)
  for (let i = 0; i < 4; i++)
    s.box(i === 3 ? 0xeb8038 : 0x95bdbb, i * 0.063 - 0.094, -0.066, 0.081, 0.041, 0.023, 0.013, 0, -0.49)
}

function bike(s: Zone) {
  trainerBase(s)
  s.block(0, 0, 0.716, 1.467, 1.167)
  s.beam(graphite, 0, 0.184, 0.171, 0, 0.737, 0.365, 0.136)
  s.pipe('steel', 0, 0.699, 0.351, 0, 0.94, 0.419, 0.045)
  s.oval(black, 0, 0.953, 0.407, 0.329, 0.105, 0.328)
  s.oval(graphite, 0, 0.959, 0.262, 0.143, 0.102, 0.286)
  s.beam(graphite, 0, 0.501, -0.361, 0, 1.147, -0.558, 0.112)
  for (const side of [-1, 1]) {
    s.pipe(graphite, 0, 1.129, -0.538, 0.263 * side, 1.152, -0.428, 0.031)
    s.pipe(black, 0.263 * side, 1.152, -0.428, 0.278 * side, 1.378, -0.576, 0.029)
    s.pipe(
      'steel',
      side * 0.218,
      0.433,
      -0.201,
      side * 0.218,
      0.433 + 0.11 * side,
      -0.201 + 0.132 * side,
      0.023,
    )
    s.box(black, side * 0.283, 0.433 + 0.11 * side, -0.201 + 0.132 * side, 0.172, 0.046, 0.124)
  }
  readout(s.local(0, 1.264, -0.563))
}

function elliptical(s: Zone) {
  trainerBase(s)
  s.block(0, 0, 0.839, 1.916, 1.511)
  s.beam(graphite, 0, 0.448, -0.381, 0, 1.31, -0.621, 0.154)
  readout(s.local(0, 1.408, -0.562))
  for (const side of [-1, 1]) {
    const h = 0.44 + 0.135 * side
    s.pipe('steel', 0.207 * side, 0.433, -0.201, 0.207 * side, h, -0.142, 0.027)
    s.beam(rubber, side * 0.213, h, -0.142, 0.213 * side, 0.313, 0.786, 0.067, 0.083)
    s.soft(black, side * 0.213, 0.395 + 0.072 * side, 0.312, 0.174, 0.066, 0.464, 0, 0.172 * side)
    const grip = [
      [-0.648, 1.933],
      [-0.752, 1.761],
      [-0.798, 1.466],
      [-0.991, 1.229],
      [-0.908, 1.092],
      [0.287, 1.019],
      [0.416, 0.892],
      [0.416, 0.456 + 0.064 * side],
    ]
    for (let j = 0; j < grip.length - 1; j++) {
      const [z, y] = grip[j],
        [nextZ, nextY] = grip[j + 1]
      s.pipe(j === 1 ? 'steel' : graphite, 0.312 * side, y, z, 0.312 * side, nextY, nextZ, 0.039)
      if (j > 0) s.oval(graphite, 0.312 * side, y, z, 0.077, 0.077, 0.077)
    }
    s.pipe(graphite, 0.312 * side, 0.456 + 0.064 * side, 0.416, 0.213 * side, 0.311, 0.793, 0.035)
    s.pipe('metal', 0, 1.167, -0.598, 0.312 * side, 1.119, -0.582, 0.041)
  }
  s.box(graphite, 0, 1.171, -0.421, 0.303, 0.083, 0.394)
  s.cyl(black, 0, 1.216, -0.336, 0.086, 0.014)
}

function paddedBench(s: Zone) {
  s.block(0, 0, 0.639, 1.669, 0.877)
  s.shade(0, 0, 1.061, 2.367, 0.023, 0.592)
  for (const z of [-0.633, 0.615]) {
    s.box(black, 0, 0.067, z, 0.621, 0.103, 0.12)
    s.box(graphite, 0, 0.24, z, 0.107, 0.315, 0.099)
  }
  s.box('metal', 0, 0.343, 0, 0.094, 0.114, 1.426)
  s.soft(black, 0, 0.454, 0.479, 0.412, 0.104, 0.54)
  s.soft(black, 0, 0.679, -0.258, 0.445, 0.112, 1.069, 0, 0.49)
  s.beam('steel', 0, 0.355, -0.61, 0, 0.771, -0.524, 0.048)
}

function weightRack(s: Zone) {
  s.block(0, 0, 3.875, 0.674, 0.781)
  s.shade(0, 0, 4.351, 1.231)
  for (const x of [-1.736, 0, 1.736]) {
    s.box('metal', x, 0.056, 0, 0.111, 0.074, 0.597)
    s.beam('metal', x, 0.067, 0.181, x, 0.673, -0.187, 0.058)
  }
  for (let row = 0; row < 2; row++) {
    const z = 0.11 - row * 0.281,
      h = 0.278 + row * 0.329
    for (const side of [-1, 1]) s.box('steel', 0, h, z + side * 0.127, 3.817, 0.06, 0.067)
    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 0.376,
        r = 0.137 - row * 0.029 - i * 0.003
      s.cyl('steel', x, h + r, z, 0.029, 0.353, 0.029, right)
      for (const side of [-1, 1]) s.hex(black, x, h + r, z + side * 0.136, r, 0.095, 0, right)
    }
  }
}

function exerciseCeiling(s: Zone, w: number, d: number, tone: number) {
  s.box(tone, 0, 3.376, 0, w, 0.107, d)
  const n = Math.ceil(w / 0.701),
    m = Math.ceil(d / 0.687)
  for (let i = 1; i < n; i++) s.box(0x78966c, (i / n - 0.5) * w, 3.319, 0, 0.016, 0.017, d)
  for (let j = 1; j < m; j++) s.box(0x78966c, 0, 3.319, (j / m - 0.5) * d, w, 0.017, 0.016)
  const rows = Math.round(d / 1.463)
  for (let j = 0; j < rows; j++) strip(s, 0, 3.232, d * ((j + 0.5) / rows - 0.5), w - 1.086)
}

function coachesDesk(s: Zone) {
  trestle(s, 1.834, 0.716, 0.869, teal, graphite)
  s.box('metal', 0, 0.212, 0, 1.662, 0.042, 0.592)
  for (let i = -3; i <= 3; i++) {
    const x = 0.208 * i
    s.cyl(i % 2 ? teal : racing, x, 0.331, 0.043, 0.094, 0.419, 0.094, right)
    s.cyl(black, x, 0.331, 0.258, 0.027, 0.017, 0.027, right)
  }
  s.site('radio', 0.173, 0.871, 0.069, -0.041)
  s.loose('cone', -0.594, 0.87, 0.141)
  const whistle = s.detail(10).local(-0.296, 0.87, -0.086)
  whistle.cyl('steel', 0, 0.027, 0, 0.029, 0.037, 0.029, 0, right)
  whistle.box('steel', 0, 0.041, 0.042, 0.035, 0.023, 0.073)
  whistle.pipe(red, 0, 0.022, -0.044, -0.159, 0.003, -0.102, 0.006)
  whistle.pipe(red, -0.159, 0.003, -0.102, -0.376, 0.003, -0.069, 0.006)
  whistle.pipe(red, -0.376, 0.003, -0.069, -0.348, 0.003, 0.026, 0.006)
  whistle.pipe(red, -0.348, 0.003, 0.026, 0, 0.019, -0.024, 0.006)
}

function raceKit(s: Zone) {
  s.site('tin', -0.954, 0.474, 0.052, 0.024)
  s.loose('ball', -0.402, 0.474, 0.084)
  // A race bib left beside a finisher's medal.
  const bib = s.local(0.211, 0.474, -0.011, -0.106)
  bib.box(warm, 0, 0.005, 0, 0.358, 0.01, 0.236)
  bib.box(jade, 0, 0.011, -0.086, 0.357, 0.005, 0.061)
  bib.text('ALMATY     10K', 0, 0.015, -0.087, 0.302, 0.038, warm, null, 0, -right, 'mono')
  bib.text('1378', 0, 0.012, 0.031, 0.24, 0.103, black, null, 0, -right, 'mono')
  const coin = s.detail(10).local(-1.411, 0.474, 0.064, 0.169)
  coin.cyl('brass', 0, 0.01, 0.047, 0.064, 0.018)
  coin.cyl(0xe7c865, 0, 0.021, 0.047, 0.052, 0.006)
  for (const sign of [-1, 1]) coin.beam(teal, 0, 0.008, -0.009, 0.057 * sign, 0.008, -0.286, 0.026, 0.009)
  coin.box(teal, 0, 0.008, -0.286, 0.138, 0.009, 0.026)
}

function cardioRooms(s: Zone) {
  // The two adjoining rooms reproduce the lime and pale blue colours and the
  // long glazed partition of the historical fitness rooms next to the stairs.
  s.floor(0xb4c975, -6.145, -0.728, 7.316, 10.966)
  s.floor(0x829eb2, -6.145, -8.985, 7.316, 5.519)
  s.glaze(-9.792, -3.516, 16.563, 3.392, right)
  s.glaze(-6.989, -6.221, 5.604, 3.392)
  s.wall('white', -2.497, -1.018, 0.126, 8.475, 3.394)
  s.wall('white', -2.497, -9.522, 0.126, 4.527, 3.394)
  s.box('white', -2.497, 2.97, -6.257, 0.13, 0.849, 2.04)
  s.box('white', -6.14, 3.309, -6.207, 7.303, 0.19, 0.125)
  s.box('white', -9.792, 3.297, -3.516, 0.172, 0.231, 16.563)
  s.box(0x82a23f, -2.57, 0.066, -1.018, 0.021, 0.096, 8.474)
  s.glaze(-7.747, 4.751, 4.127, 3.392)
  s.wall('white', -3.035, 4.752, 1.188, 0.153, 3.396)
  s.box('white', -4.657, 2.981, 4.752, 2.057, 0.832, 0.153)
  s.text('Cardio', -4.656, 2.967, 4.834, 1.741, 0.412, jade)
  exerciseCeiling(s.local(-6.145, 0, -0.728), 7.316, 10.966, 0x385221)
  exerciseCeiling(s.local(-6.145, 0, -8.985), 7.316, 5.519, 0x252d38)
  for (const z of [3.433, 1.667]) elliptical(s.local(-8.08, 0, z, right))
  for (const z of [0.03, -1.59]) bike(s.local(-8.08, 0, z, right))
  for (const z of [-3.2, -4.937]) treadmill(s.local(-8.08, 0, z, right), z === -3.2)
  for (const z of [-4.917, -3.18, -1.574, 0.046, 1.682, 3.434]) {
    s.box(0x46473e, -6.326, 0.027, z, 0.133, 0.036, 0.114)
    s.box(0x282820, -6.31, 0.055, z, 0.044, 0.035, 0.062)
  }
  paddedBench(s.local(-8.372, 0, -9.009, 0.131))
  paddedBench(s.local(-6.847, 0, -8.832, -0.206))
  weightRack(s.local(-4.845, 0, -11.199))
  coachesDesk(s.local(-3.091, 0, -9.127, -right))
  const intake = s.local(-2.987, 0, 1.207, -right)
  cabinet(intake, 2.778, 0.895, 0xeeeae2, 'ply')
  intake.site('case', 0.704, 0.897, 0.077)
  waterBottles(intake.local(-0.726, 0.898, 0))
  s.text('CARDIO', -2.405, 2.209, -1.128, 3.047, 0.607, jade, null, right)
  for (let i = 0; i < 6; i++)
    s.box(i % 2 ? racing : jade, -2.406, 1.635, -2.219 + i * 0.435, 0.036, 0.104, 0.356)
}

function waterBottles(s: Zone) {
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 0.161
    s.cyl(j % 2 ? 0x70a3a6 : 0x2a7f85, x, 0.133, 0, 0.057, 0.266)
    s.cyl(0xc3e1d9, x, 0.285, 0, 0.057, 0.038, 0.033)
    s.cyl(black, x, 0.321, 0, 0.042, 0.032)
    s.cyl(warm, x, 0.137, 0, 0.058, 0.066)
  }
}

function rolledTowels(s: Zone) {
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 3 - j; i++) {
      const x = 0.166 * (i + j * 0.5 - 1),
        h = 0.084 + j * 0.142
      s.cyl('white', x, h, 0, 0.082, 0.314, 0.082, right)
      s.cyl(0xbfc8c1, x, h, 0.161, 0.053, 0.008, 0.053, right)
      s.cyl('white', x, h, 0.167, 0.034, 0.006, 0.034, right)
    }
  }
}

function lockerBank(s: Zone) {
  s.wall(0x31494c, 0, 0, 4.482, 0.631, 2.152)
  s.box('oak', 0, 2.176, 0, 4.543, 0.061, 0.664)
  const small = s.detail(12)
  for (let i = -4; i <= 4; i++) {
    const x = 0.489 * i
    for (let row = 0; row < 2; row++) {
      const door = s.local(x, 0.584 + row * 1.034, 0.341)
      door.box((i + row) % 3 ? 0xe2ddd3 : 0xd2ccc0, 0, 0, 0, 0.47, 1.011, 0.049)
      door.box(teal, 0, 0.323, 0.028, 0.119, 0.081, 0.012)
      door.box('metal', -0.154, -0.003, 0.043, 0.042, 0.176, 0.044)
      small.cyl('steel', x - 0.153, 0.584 + row * 1.034, 0.423, 0.024, 0.025, 0.024, right)
      for (let j = 0; j < 3; j++)
        small.box(0x807f78, x, 0.173 + row * 1.034 + 0.043 * j, 0.367, 0.219, 0.016, 0.005)
    }
  }
}

function lockerRoom(s: Zone, north: boolean) {
  s.floor({ base: 'tile', tint: 0xacc0c0 }, 5.887, 0, 7.828, 5.313)
  s.wall(0x294851, 1.982, -1.781, 0.157, 1.748, 3.398)
  s.wall(0x294851, 1.982, 1.781, 0.157, 1.748, 3.398)
  s.box(0x294851, 1.982, 2.973, 0, 0.157, 0.851, 1.831)
  s.text(north ? 'Lockers   01' : 'Lockers   02', 1.898, 2.972, 0, 1.684, 0.282, warm, null, -right)
  s.box('white', 5.893, 3.436, 0, 7.816, 0.107, 5.29)
  lockerBank(s.local(9.393, 0, 0, -right))
  const bench = s.local(6.792, 0, 0, right)
  bench.shade(0, 0, 4.646, 1.273)
  bench.block(0, 0, 3.283, 0.596, 0.471)
  for (const side of [-1, 1]) {
    bench.box('metal', side * 1.379, 0.223, 0, 0.113, 0.42, 0.462)
    bench.box('metal', side * 1.379, 0.047, 0, 0.184, 0.076, 0.538)
  }
  for (let j = -2; j <= 2; j++) bench.box('oak', 0, 0.441, 0.113 * j, 3.275, 0.062, 0.105)
  rolledTowels(bench.local(0.864, 0.473, 0))
  if (north) raceKit(bench)
  const linen = s.local(4.097, 0, 2.217, turn)
  cabinet(linen, 3.205, 0.908, 'oak', 'white')
  linen.box(0x78a6ad, 0, 1.697, -0.308, 3.089, 1.342, 0.064)
  for (const x of [-1.54, 1.54]) linen.box('ice', x, 1.697, -0.259, 0.035, 1.298, 0.023)
  if (north) waterBottles(linen.local(0.772, 0.91, 0.02))
  else linen.site('tote', 0.717, 0.911, 0.068)
  rolledTowels(linen.local(-0.971, 0.91, 0.084))
  for (let j = 0; j < 7; j++) {
    const x = 3.432 + j * 0.718
    s.cyl('oak', x, 1.687, -2.489, 0.049, 0.137, 0.049, right)
    s.cyl(teal, x, 1.687, -2.405, 0.074, 0.038, 0.074, right)
  }
  for (const x of [4.135, 7.281]) strip(s, x, 3.294, 0, 4.134, right)
}

function yoga(s: Zone) {
  s.floor('ply', 5.904, -6.512, 7.821, 10.615)
  s.glaze(1.992, -7.76, 8.108, 3.591, right)
  s.wall('white', 5.9, -1.244, 7.831, 0.171, 3.596)
  s.wall(0x324448, 5.9, -11.622, 7.827, 0.18, 3.62)
  s.box(0x273933, 5.9, 3.628, -6.451, 7.828, 0.083, 10.565)
  for (let i = 0; i < 19; i++) s.box('oak', 2.214 + 0.41 * i, 3.531, -6.456, 0.158, 0.157, 10.438)
  for (const z of [-3.973, -6.627, -9.307]) strip(s, 5.929, 3.383, z, 6.99)
  // Mats are flat, traversable floor coverings.
  const tones = [teal, 0x4a7f66, 0xb5634d, 0x273f56, 0x667163, 0x7f6678]
  for (let j = 0; j < 6; j++) {
    const pad = s.local(4.659 + (j % 2) * 2.979, 0, -4.344 - Math.floor(j / 2) * 2.687, -right)
    pad.floor(tones[j], 0, 0, 0.822, 1.984, 0.026)
    pad.box(warm, 0, 0.029, 0.816, 0.723, 0.005, 0.012)
    pad.cyl(tones[j], 0, 0.122, -0.952, 0.096, 0.822, 0.096, 0, right)
    pad.box(0x9f754c, -0.319, 0.08, -0.598, 0.157, 0.112, 0.264)
  }
  for (let i = 0; i < 3; i++) {
    const z = -10.627 + i * 0.891
    s.oval(i % 2 ? 0x689886 : 0xce7453, 2.691, 0.402, z, 0.783, 0.783, 0.783)
    s.shade(2.691, z, 1.172, 1.172)
    s.block(2.691, z, 0.701, 0.701, 0.768)
  }
  const supply = s.local(6.916, 0, -1.737, turn)
  cabinet(supply, 4.458, 0.922, teal, 'oak')
  supply.site('folder', 1.26, 0.925, 0.111)
  rolledTowels(supply.local(-1.364, 0.924, 0.046))
  rolledTowels(supply.local(-0.765, 0.924, 0))
  waterBottles(supply.local(0, 0.924, 0.021))
  s.text('Studio', 5.888, 2.379, -1.148, 2.777, 0.611, teal)
  s.text('STRETCH    /    BALANCE', 5.888, 1.836, -1.148, 3.559, 0.19, teal, null, 0, 0, 'mono')
  const time = s.local(9.583, 0, -6.663, -right)
  time.box(0x172b2e, 0, 2.116, 0, 1.654, 0.776, 0.117)
  time.box(0x122227, 0, 2.115, 0.061, 1.454, 0.56, 0.014)
  time.device('timer', 0, 2.118, 0.08, 1.65, 0.776, 0.123)
  time.text('10:00', 0, 2.119, 0.074, 1.279, 0.449, 0xe4d08b, null, 0, 0, 'mono')
  for (let i = 0; i < 21; i++) s.box('oak', 2.273 + 0.362 * i, 1.718, -11.481, 0.107, 3.346, 0.124)
}

function fitnessFront(s: Zone) {
  s.wall('white', -6.02, -11.831, 7.779, 0.167, 3.693)
  s.wall('white', 5.792, -11.831, 8.226, 0.167, 3.693)
  s.wall('white', 9.779, 0, 0.177, 23.722, 3.71)
  s.wall('white', 5.921, 11.822, 7.881, 0.156, 3.512)
  s.wall('white', 5.909, 6.491, 7.858, 0.174, 3.512)
  s.wall('white', 5.909, 1.107, 7.858, 0.177, 3.512)
  s.glaze(-5.738, 11.831, 8.113, 3.562)
  s.glaze(-9.795, 10.238, 3.198, 3.562, right)
  const north = s.local(-0.223, 0, -11.813, turn)
  // The main stairs are on the left. Keep west and south entrances aligned
  // with the common passage and the changing-room entrances.
  const west = s.local(-9.78, 0, 6.697, -right)
  const south = s.local(0.124, 0, 11.809)
  for (const entry of [west, south, north]) {
    for (const x of [-1.852, 1.852]) entry.wall(jade, x, 0, 0.196, 0.251, 3.605)
    entry.box(jade, 0, 3.052, 0, 3.699, 1.106, 0.234)
    entry.text('Fitness', 0, 3.077, 0.123, 2.697, 0.592)
    entry.box('ice', 0, 2.485, 0, 3.423, 0.025, 0.124)
  }
  const desk = s.local(-6.068, 0, 8.907, turn)
  desk.block(0, 0, 4.228, 1.106, 0.986)
  desk.box(jade, 0, 0.496, 0, 4.228, 0.919, 1.073)
  desk.box('ply', 0, 0.964, 0, 4.311, 0.052, 1.124)
  for (let j = -18; j <= 18; j++) desk.box('oak', j * 0.111, 0.522, 0.552, 0.051, 0.785, 0.059)
  desk.box(jade, 0, 0.557, 0.594, 1.964, 0.549, 0.023)
  desk.text('Fitness', 0, 0.557, 0.612, 1.647, 0.393)
  desk.site('drawer', 1.355, 0.992, 0.261)
  desk.box('metal', -0.402, 1.052, 0, 0.349, 0.041, 0.217)
  desk.box('metal', -0.402, 1.244, 0, 0.049, 0.347, 0.049)
  desk.box('ink', -0.402, 1.401, 0, 0.757, 0.457, 0.041)
  waterBottles(desk.local(-1.511, 0.993, 0.101))
  potted(s, -9.037, 11.055, 1.823)
  potted(s, -2.543, 10.894, 1.694)
  potted(s, -2.376, 8.571, 1.646)
  const seats = s.local(-0.277, 0, -10.338)
  for (const x of [-1.674, 1.674]) loungeChair(seats.local(x, 0, 0, -Math.sign(x) * right), 0x527663)
  strip(seats, 0, 3.236, 0, 3.624)
}

function refreshment(s: Zone) {
  const bar = s.local(6.528, 0, 0.65, turn)
  bar.box(jade, 0, 1.951, -0.326, 5.853, 1.571, 0.044)
  bar.text('Refill', 0, 2.281, -0.292, 1.813, 0.521, warm)
  bar.text('W A T E R     /     T O W E L S', 0, 1.76, -0.292, 2.372, 0.16, warm, null, 0, 0, 'mono')
  for (const side of [-1, 1]) {
    cabinet(bar.local(side * 1.45, 0, 0), 2.86, 0.927, 'ply', 'white')
    waterBottles(bar.local(0.418 * side, 0.928, 0))
    rolledTowels(bar.local(1.201 * side, 0.928, 0))
    const cooler = bar.local(2.194 * side, 0.933, 0.014)
    cooler.box(0x364149, 0, 0.381, 0, 0.623, 0.758, 0.531)
    cooler.box('steel', 0, 0.598, 0.283, 0.617, 0.316, 0.049)
    cooler.box('steel', 0, 0.06, 0.305, 0.592, 0.078, 0.21)
    cooler.box('metal', 0, 0.22, 0.273, 0.548, 0.048, 0.041)
    cooler.cyl(0x63a9c4, 0, 0.998, 0, 0.186, 0.455)
    cooler.cyl(0x156878, 0, 0.783, 0, 0.213, 0.058)
    cooler.cyl(0x156878, 0, 1.218, 0, 0.176, 0.051)
    for (const sign of [-1, 1]) {
      cooler.box(sign === 1 ? red : teal, 0.114 * sign, 0.493, 0.305, 0.156, 0.068, 0.082)
      cooler.cyl('steel', 0.114 * sign, 0.415, 0.317, 0.026, 0.093)
    }
    bar.block(2.194 * side, 0, 0.623, 0.531, 1.29, 0.921)
  }
  strip(bar, 0, 3.352, 0, 5.795)
  potted(s, 2.572, 0.456, 1.614)
}

export function gym(s: Zone) {
  fitnessFront(s)
  cardioRooms(s)
  yoga(s)
  refreshment(s)
  lockerRoom(s.local(0, 0, 3.8), true)
  lockerRoom(s.local(0, 0, 9.156), false)
}

// Project Lab. The architectural studies are deliberately different scales
// so visitors can compare the four silhouettes at eye level.
const balsa = 0xead8ab
const paper = 0xf1eee0
const cyan = 0x166785
const grass = 0x8ea376
const gilding: Surface = { base: 'brass', tint: 0xf0b34b }

function sapling(s: Zone, x: number, z: number, h: number, y = 0) {
  const tree = s.detail(16)
  tree.cyl(0x6c563b, x, y + h * 0.187, z, 0.013, h * 0.374)
  tree.cyl(0x385947, x, y + 0.56 * h, z, h * 0.22, h * 0.582, 0.006)
  tree.cyl(0x557754, x, y + 0.767 * h, z, h * 0.162, h * 0.478, 0.005)
}

function boulevard(s: Zone) {
  s.box(0x798384, 0, 0.011, 0.937, 2.876, 0.019, 0.32)
  s.box(0xdcc9a4, 0, 0.023, 0.719, 2.877, 0.024, 0.112)
  const near = s.detail(13)
  for (let j = -7; j <= 7; j++) near.box(paper, 0.184 * j, 0.023, 0.941, 0.087, 0.005, 0.009)
  for (let j = -3; j <= 3; j++) near.box(paper, 0.096 + 0.044 * j, 0.024, 0.937, 0.02, 0.006, 0.297)
  for (let i = 0; i < 4; i++) {
    const car = near.local([-1.149, -0.601, 0.594, 1.229][i], 0.023, i % 2 ? 0.846 : 1.008)
    car.box([teal, red, paper, graphite][i], 0, 0.021, 0, 0.135, 0.042, 0.062)
    car.box(0x657782, 0, 0.049, 0, 0.078, 0.026, 0.058)
  }
  for (const side of [-1, 1])
    for (let j = 0; j < 4; j++) sapling(s, side * (0.546 + 0.275 * j), 0.537, 0.207 + s.rand() * 0.143)
}

function hotel(s: Zone) {
  boulevard(s)
  const body = s.local(-0.106, 0.01, -0.199, -0.151)
  body.box('ply', 0, 0.049, 0, 1.973, 0.112, 1.114)
  body.box(0x83613f, 0, 0.118, 0, 1.919, 0.037, 1.051)
  body.box(0x465761, 0, 0.19, 0, 1.734, 0.119, 0.923)
  body.box(balsa, 0, 0.26, 0, 1.846, 0.043, 0.997)
  body.box(0x9a7045, 0.065, 0.218, 0.609, 0.734, 0.039, 0.326)
  for (const x of [-0.256, 0.398]) {
    body.box(paper, x, 0.158, 0.741, 0.024, 0.107, 0.024)
  }
  const tower = body.local(0, 0.282, -0.037)
  // A slightly bowed facade, deep baffles and a row of pointed golden fins.
  tower.box(0x544b40, 0, 0.688, 0, 1.176, 1.376, 0.403)
  for (const side of [-1, 1]) {
    tower.box(0xe6cf9e, side * 0.561, 0.703, 0, 0.154, 1.407, 0.537)
    const end = tower.detail(11)
    for (let i = 0; i < 19; i++) {
      const h = 0.058 + i * 0.069
      end.box(0x735e48, side * 0.568, h, 0.273, 0.06, 0.032, 0.014)
      end.box(0x81654a, side * 0.637, h, 0.046, 0.012, 0.032, 0.152)
    }
  }
  for (let j = -5; j <= 5; j++) {
    const dx = j * 0.086
    const z = 0.278 - dx * dx * 0.431
    const bay = tower.local(dx, 0, z, dx * 0.66)
    bay.box(0x655741, 0, 0.682, 0, 0.093, 1.364, 0.122)
    bay.box(0xead1a3, -0.039, 0.678, 0.061, 0.013, 1.354, 0.102)
    for (let i = 0; i < 19; i++) bay.detail(13).box(balsa, 0, 0.064 + i * 0.069, 0.08, 0.093, 0.012, 0.051)
  }
  const rear = tower.detail(16)
  for (let i = 0; i < 19; i++) rear.box(balsa, 0, 0.063 + 0.069 * i, -0.227, 1.013, 0.013, 0.071)
  for (let i = -6; i <= 6; i++) rear.box(paper, 0.079 * i, 0.676, -0.264, 0.016, 1.338, 0.019)
  tower.box(balsa, 0, 1.369, 0.045, 1.309, 0.079, 0.666)
  tower.box(0x493f33, 0, 1.47, 0.041, 1.242, 0.128, 0.612)
  for (let i = -6; i <= 6; i++) {
    const x = 0.099 * i
    const z = 0.344 - x * x * 0.217
    tower.box(gilding, x, 1.47, z, 0.022, 0.132, 0.128)
    tower.box(gilding, x, 1.583, 0.038, 0.094, 0.119, z * 2)
    tower.prism(gilding, x, 1.724, 0.038, 0.097, 0.182, 2 * z)
    tower.detail(12).box(0xa16e32, x, 1.653, z + 0.044, 0.012, 0.188, 0.026)
  }
  for (const side of [-1, 1])
    for (let j = 0; j < 4; j++) sapling(s, 1.286 * side, -0.868 + j * 0.31, 0.209 + 0.195 * s.rand())
}

function towers(s: Zone) {
  boulevard(s)
  const landmark = s.local(0, 0, -0.112, -0.069)
  landmark.box(0xd2b078, 0, 0.214, -0.124, 2.386, 0.412, 1.248)
  landmark.box(0x567e7e, 0, 0.226, 0.51, 2.238, 0.313, 0.051)
  landmark.box(balsa, 0, 0.413, 0.043, 2.488, 0.061, 1.067)
  for (let j = -8; j <= 8; j++) landmark.box(0xe8cc96, 0.128 * j, 0.222, 0.539, 0.019, 0.329, 0.027)
  for (let j = 0; j < 3; j++) landmark.box(balsa, 0, 0.112 + j * 0.128, 0.543, 2.432, 0.031, 0.029)
  for (const sign of [-1, 1]) {
    const side = landmark.local(1.192 * sign, 0, -0.152, sign * right)
    for (let j = -3; j <= 3; j++) side.box(0x438686, j * 0.166, 0.237, 0.01, 0.132, 0.147, 0.013)
    side.box(paper, 0, 0.334, 0.025, 1.23, 0.035, 0.07)
    side.box(0x448686, 0.181, 0.087, 0.024, 0.183, 0.176, 0.036)
  }
  for (let j = -7; j <= 7; j++) landmark.box(0x548789, 0.147 * j, 0.23, -0.761, 0.117, 0.204, 0.022)
  landmark.box(paper, 0, 0.347, -0.784, 2.388, 0.036, 0.114)
  // The podium's glazed barrel vault is built from narrow tangential panels.
  for (let j = -8; j <= 8; j++) {
    const a = j * 0.103
    const x = 0.831 * Math.sin(a),
      h = 0.771 - 0.831 * (1 - Math.cos(a))
    landmark.box(0x519ba5, x, h, 0.029, 0.087, 0.021, 0.994, 0, 0, -a)
    landmark.box(0xd5be8a, x, h, 0.549, 0.094, 0.047, 0.074, 0, 0, -a)
    landmark.box(0x497880, x, (h + 0.42) * 0.5, 0.5, 0.088, h - 0.407, 0.039)
  }
  for (const side of [-1, 1]) {
    const high = landmark.local(0.816 * side, 0.419, -0.218, 0.073 * side)
    high.box(0x195563, 0, 0.781, 0, 0.562, 1.562, 0.574)
    for (const direction of [-1, 1]) {
      const wall = high.local(0, 0, 0, direction < 0 ? right : 0)
      for (const facing of [-1, 1]) {
        const face = wall.local(0, 0, 0, facing < 0 ? turn : 0)
        face.box(0x386e79, 0, 0.767, 0.282, 0.531, 1.534, 0.026)
        for (let i = 0; i < 18; i++)
          face.detail(16).box(0x70adab, 0, 0.044 + i * 0.083, 0.298, 0.474, 0.049, 0.014)
        for (let i = -2; i <= 2; i++) face.box(0x286169, i * 0.112, 0.768, 0.31, 0.019, 1.537, 0.026)
        face.box(0x164857, 0, 1.57, 0.299, 0.634, 0.084, 0.017)
      }
    }
    high.box(0x163943, 0, 1.601, 0, 0.629, 0.044, 0.625)
    high.box(0x357875, 0, 1.647, 0, 0.444, 0.054, 0.407)
  }
}

function dome(s: Zone, r: number) {
  const gold = 0xd9a336
  s.cyl(0xf6dc99, 0, r * 0.585, 0, r * 0.917, r * 1.17)
  for (let j = 0; j < 8; j++) {
    const arch = s.local(0, 0, 0, j * right * 0.5)
    arch.box(0x465760, 0, 0.59 * r, 0.909 * r, r * 0.27, r * 0.785, 0.016)
    arch.cyl(0x405869, 0, 0.981 * r, 0.909 * r, r * 0.136, 0.017, r * 0.136, right)
  }
  const profile = [0.89, 1.017, 0.945, 0.724, 0.375, 0.174]
  for (let j = 0; j < 5; j++)
    s.cyl(
      [teal, red, gold, jade, gold][j],
      0,
      (1.265 + j * 0.273) * r,
      0,
      profile[j] * r,
      0.279 * r,
      profile[j + 1] * r,
    )
  s.cyl(gilding, 0, 2.613 * r, 0, 0.232 * r, 0.148 * r)
  s.oval(gilding, 0, 2.874 * r, 0, 0.268 * r, 0.477 * r, 0.268 * r)
  s.box(gilding, 0, 3.246 * r, 0, 0.017, 0.537 * r, 0.017)
  s.box(gilding, 0, 3.339 * r, 0, 0.298 * r, 0.016, 0.016)
}

function cathedral(s: Zone) {
  s.box(grass, 0, 0.015, 0, 2.91, 0.03, 2.338)
  s.box(0xd7c19b, 0, 0.032, 0.786, 0.824, 0.028, 0.756)
  const church = s.local(0, 0.034, -0.139, -0.083)
  church.box('stone', 0, 0.066, 0, 1.946, 0.134, 1.125)
  church.box(0xebbb4d, 0, 0.465, 0, 1.724, 0.714, 1.009)
  for (const z of [-1, 1]) {
    const front = church.local(0, 0, 0, z > 0 ? 0 : turn)
    for (const y of [0.144, 0.423, 0.79]) {
      front.box(paper, 0, y, 0.536, 1.911, 0.049, 0.084)
      front.box(0x799b90, 0, y + 0.027, 0.554, 1.916, 0.022, 0.06)
    }
    for (const x of [-0.724, -0.403, 0, 0.403, 0.724]) {
      front.box(paper, x, 0.471, 0.523, 0.169, 0.615, 0.069)
      front.box(0x3b5963, x, 0.588, 0.559, 0.107, 0.22, 0.028)
      front.cyl(0x3b5963, x, 0.699, 0.559, 0.054, 0.024, 0.054, right)
      front.box(0x3b5963, x, 0.283, 0.559, 0.107, 0.176, 0.028)
      front.box(paper, x, 0.593, 0.579, 0.012, 0.256, 0.013)
      front.box(paper, x, 0.59, 0.579, 0.121, 0.012, 0.013)
    }
    for (let j = 0; j < 4; j++)
      front.box('stone', 0, 0.029 + j * 0.035, 0.92 - j * 0.052, 0.635, 0.043, 0.156)
    front.box(0xf0c470, 0, 0.346, 0.636, 0.441, 0.421, 0.292)
    front.box(0x674329, 0, 0.263, 0.787, 0.214, 0.262, 0.022)
    front.prism(0x375f53, 0, 0.644, 0.647, 0.567, 0.226, 0.357)
    front.prism(paper, 0, 0.633, 0.838, 0.515, 0.189, 0.026)
    front.prism(teal, 0, 0.626, 0.855, 0.376, 0.117, 0.015)
    for (const x of [-0.183, 0.183]) front.box(paper, x, 0.344, 0.809, 0.032, 0.403, 0.048)
  }
  for (const sign of [-1, 1]) {
    const side = church.local(0.862 * sign, 0, 0, right * sign)
    for (const y of [0.142, 0.424, 0.796]) side.box(paper, 0, y, 0.017, 1.073, 0.048, 0.051)
    for (const x of [-0.342, 0, 0.342]) {
      side.box(paper, x, 0.481, 0.028, 0.16, 0.657, 0.041)
      side.box(0x405869, x, 0.58, 0.059, 0.093, 0.224, 0.031)
      side.cyl(0x405869, x, 0.691, 0.059, 0.047, 0.031, 0.047, right)
      side.box(0x405869, x, 0.297, 0.057, 0.096, 0.178, 0.019)
      side.box(paper, x, 0.595, 0.082, 0.011, 0.258, 0.011)
    }
    side.prism(0xf2d181, 0, 0.917, 0.01, 1.097, 0.203, 0.049)
  }
  church.prism(0x5b897b, 0, 0.928, 0, 1.17, 0.266, 1.819, right)
  for (const side of [-1, 1])
    for (const sign of [-1, 1]) {
      const tower = church.local(0.593 * side, 0, 0.337 * sign)
      tower.box(0xe7bf69, 0, 0.851, 0, 0.399, 0.233, 0.381)
      tower.box(paper, 0, 0.99, 0, 0.418, 0.061, 0.396)
      tower.prism(0x3f6c71, 0, 1.099, 0, 0.447, 0.19, 0.438)
      dome(tower.local(0, 1.114, 0), 0.159)
    }
  church.hex(0xfbc868, 0, 1.061, 0, 0.384, 0.249)
  dome(church.local(0, 1.194, 0), 0.294)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      sapling(s, side * (1.108 + s.rand() * 0.207), -0.911 + i * 0.366, 0.389 + 0.359 * s.rand(), 0.034)
    sapling(s, 0.741 * side, 0.939, 0.371, 0.034)
  }
}

function hillside(s: Zone) {
  s.box(0x758852, 0, 0.019, 0, 2.916, 0.036, 2.331)
  const tree = s.detail(14)
  for (let i = 0; i < 6; i++) {
    const tone = [0x91a15e, 0xb0b970, 0xb0b77e][i % 3]
    s.cyl(
      tone,
      0.174 + i * 0.041,
      0.06 + 0.053 * i,
      -0.096 - i * 0.039,
      0.991 - i * 0.119,
      0.06,
      0.988 - i * 0.119,
    )
    s.hex(
      tone,
      -0.595 + i * 0.024,
      0.063 + 0.053 * i,
      -0.413 + i * 0.026,
      0.673 - i * 0.109,
      0.047,
      0.268 * i,
    )
    if (i < 5) s.hex(tone, 0.591, 0.061 + 0.053 * i, 0.35, 0.714 - i * 0.139, 0.046, 0.185 * i)
  }
  for (let i = 0; i < 12; i++)
    sapling(tree, -1.285 + i * 0.217, 0.956 - 0.113 * s.rand(), 0.16 + 0.17 * s.rand(), 0.036)
  const mast = s.local(0.461, 0.354, -0.299)
  mast.cyl('stone', 0, 0.121, 0, 0.151, 0.242, 0.103)
  mast.cyl('stone', 0, 0.678, 0, 0.106, 0.946, 0.058)
  mast.cyl('steel', 0, 1.437, 0, 0.057, 0.614, 0.046)
  for (const y of [1.112, 1.651]) {
    const r = y > 1.3 ? 0.123 : 0.173
    mast.cyl(0x40525a, 0, y, 0, r, 0.156)
    for (const dy of [-0.084, 0, 0.084]) mast.cyl('white', 0, y + dy, 0, r + 0.012, 0.025)
    mast.cyl(red, 0, y + 0.091, 0, r - 0.024, 0.032)
  }
  for (let i = 0; i < 9; i++)
    mast.cyl(i % 2 ? 'white' : red, 0, 1.781 + i * 0.089, 0, 0.034 - i * 0.003, 0.092)
  mast.oval({ base: 'light', tint: 0xf04224 }, 0, 2.584, 0, 0.04, 0.046, 0.04)
  for (const x of [-1.19, 0.908]) {
    const h = x < 0 ? 0.479 : 0.937
    s.cyl('metal', x, h * 0.5, 0.395, 0.027, h)
    s.box('metal', x, h, 0.395, 0.029, 0.022, 0.362)
  }
  for (const side of [-1, 1]) {
    const z = 0.395 + 0.121 * side
    s.pipe('metal', -1.19, 0.478, z, 0.908, 0.937, z, 0.009)
    const cabin = s.local(side * 0.536, 0.739 + side * 0.117, z)
    cabin.box('metal', 0, -0.034, 0, 0.019, 0.084, 0.018)
    cabin.box(side > 0 ? red : teal, 0, -0.143, 0, 0.181, 0.137, 0.112)
    cabin.box(0xa4d3df, 0, -0.124, 0, 0.19, 0.064, 0.119)
  }
}

function display(s: Zone, model: (zone: Zone) => void, title: string, number: string) {
  s.shade(0, 0, 4.341, 3.684, 0.023, 0.691)
  s.box('ink', 0, 0.098, 0, 2.593, 0.168, 1.919)
  s.box('oak', 0, 0.411, 0, 2.867, 0.546, 2.186)
  s.box('light', 0, 0.698, 0, 2.902, 0.027, 2.219)
  s.box(paper, 0, 0.764, 0, 3.093, 0.116, 2.526)
  s.box('ply', 0, 0.836, 0, 2.941, 0.043, 2.368)
  s.block(0, 0, 3.069, 2.486, 0.858)
  s.block(0, 0, 1.963, 1.19, 1.35, 0.857)
  for (const side of [-1, 1]) {
    const legend = s.local(0, 0, 0, side === 1 ? 0 : turn)
    legend.box(0x194455, 0, 0.464, 1.102, 2.146, 0.379, 0.038)
    legend.text(title, 0.162, 0.469, 1.128, 1.591, 0.177, paper)
    legend.text(number, -0.842, 0.469, 1.128, 0.274, 0.208, 0xffbb77, null, 0, 0, 'mono')
  }
  model(s.local(0, 0.858, 0))
  for (const side of [-1, 1]) {
    s.box('metal', 0, 3.899, 0.884 * side, 3.31, 0.068, 0.08)
    for (const x of [-1.202, 1.202]) {
      s.box('metal', x, 4.006, 0.884 * side, 0.021, 0.211, 0.023)
      s.cyl('metal', x, 3.779, 0.884 * side, 0.078, 0.242, 0.078, -0.345 * side)
      s.cyl('light', x, 3.662, 0.924 * side, 0.075, 0.014, 0.075, -0.345 * side)
    }
  }
}

function plans(s: Zone) {
  const sheet = s.detail(12)
  sheet.box(0xeae6d4, 0, 0.011, 0, 0.948, 0.017, 0.653)
  for (let j = 0; j < 2; j++) {
    sheet.box(cyan, -0.066, 0.021, 0.246 * j - 0.142, 0.683, 0.003, 0.004)
    sheet.box(cyan, -0.354 + 0.629 * j, 0.021, 0, 0.005, 0.003, 0.489)
    sheet.box(cyan, -0.049, 0.021, 0.482 * j - 0.241, 0.645, 0.003, 0.006)
    sheet.box(cyan, 0.381, 0.021, 0.123 * j - 0.224, 0.095, 0.004, 0.086)
  }
  sheet.box(cyan, -0.041, 0.021, 0.042, 0.007, 0.003, 0.388)
  sheet.box(cyan, 0.118, 0.021, -0.087, 0.006, 0.003, 0.296)
  for (let j = -2; j <= 2; j++) sheet.box(cyan, -0.256, 0.022, 0.151 + 0.016 * j, 0.092, 0.003, 0.006)
  sheet.box(0xcca849, 0.125, 0.03, 0.27, 0.337, 0.014, 0.018, -0.234)
}

function drawingRoll(s: Zone, h: number) {
  s.cyl(paper, 0, h * 0.5, 0, 0.062, h)
  s.cyl(0x7d705d, 0, h + 0.003, 0, 0.036, 0.009)
  s.cyl(cyan, 0, h * 0.275, 0, 0.065, 0.061)
}

function rollBin(s: Zone) {
  s.cyl('steel', 0, 0.343, 0, 0.247, 0.66, 0.276)
  s.cyl('ink', 0, 0.678, 0, 0.262, 0.019)
  s.shade(0, 0, 0.865, 0.853)
  s.block(0, 0, 0.512, 0.516, 1.19)
  for (let i = 0; i < 7; i++)
    drawingRoll(
      s.local(0.164 * Math.cos(i * 0.94), 0.635, 0.164 * Math.sin(i * 0.94)),
      0.173 + s.rand() * 0.744,
    )
}

function elevation(s: Zone) {
  // Elevation and dimension lines for the hotel study.
  s.box(0x1d5b76, 0, 0, 0, 2.136, 1.429, 0.046)
  const draft = s.detail(14)
  for (const side of [-1, 1]) {
    draft.box(paper, 0.417 * side, -0.04, 0.026, 0.007, 1.061, 0.005)
    draft.box(paper, 0.736 * side, -0.016, 0.026, 0.006, 1.127, 0.005)
    for (const y of [-0.544, 0.508]) draft.box(paper, 0.634 * side, y, 0.026, 0.412, 0.007, 0.005)
  }
  for (let j = -8; j <= 8; j++) draft.box(0xadceda, 0, j * 0.056 - 0.045, 0.026, 0.845, 0.008, 0.004)
  for (let j = -5; j <= 5; j++) {
    draft.box(paper, j * 0.067, -0.057, 0.027, 0.009, 0.848, 0.009)
    draft.prism(paper, j * 0.067, 0.461, 0.027, 0.064, 0.086, 0.006)
  }
  draft.box(paper, 0, -0.52, 0.027, 1.173, 0.054, 0.005)
  s.text('01', -0.895, 0.546, 0.029, 0.162, 0.122, paper, null, 0, 0, 'mono')
}

function materialsWall(s: Zone) {
  const board = s.local(-9.669, 0, 0.452, right)
  board.box('ply', 0, 1.836, 0, 8.933, 3.609, 0.079)
  elevation(board.local(2.971, 2.086, 0.068))
  elevation(board.local(0.231, 2.086, 0.068))
  const samples = [0x8b4c29, 0xc3b9a8, 0x917760, 0xe6d0a8, 0x955644, 0x3d5b61]
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4; i++) {
      board.box(samples[(i + 2 * j) % 6], i * 0.534 - 3.826, 1.621 + j * 0.474, 0.093, 0.474, 0.419, 0.103)
    }
  const bench = board.local(0, 0, 0.608)
  trestle(bench, 7.995, 0.934, 0.861, 'white', 'oak')
  bench.site('case', 2.668, 0.864, 0.127)
  plans(bench.local(0.641, 0.863, 0.028, -0.112))
  plans(bench.local(-1.341, 0.863, 0.029, 0.148))
  for (let j = 0; j < 5; j++)
    bench.cyl(j % 2 ? paper : balsa, -2.92 + 0.134 * j, 0.912, 0.042, 0.049, 0.745, 0.049, right)
  bookPile(bench.local(1.531, 0.868, 0))
  rollBin(s.local(-8.583, 0, 5.279))
  potted(s, -8.939, 7.961, 1.747)
}

function architectScreen(s: Zone) {
  s.device('architect', 0, 1.328, 0.063, 1.246, 0.744, 0.103)
  s.box('metal', 0, 0.832, 0, 0.506, 0.037, 0.291)
  s.box('metal', 0, 1.018, 0, 0.076, 0.389, 0.056)
  s.box('ink', 0, 1.328, 0, 1.251, 0.748, 0.082)
  s.box(0x17465c, 0, 1.328, 0.047, 1.183, 0.686, 0.012)
  s.text('ALMATY', 0, 1.419, 0.057, 0.925, 0.238, 0xbad9d5)
  s.text('MODEL    /    04', 0, 1.164, 0.057, 0.902, 0.113, 0xf6c787, null, 0, 0, 'mono')
  s.box(0x434a4c, 0, 0.835, 0.359, 0.53, 0.037, 0.174)
  for (let j = 0; j < 4; j++) s.box(0x959a97, 0, 0.855, 0.315 + 0.031 * j, 0.457, 0.006, 0.019)
}

function draftBox(s: Zone) {
  s.site('tin', -0.117, 0.891, 0.183, 0.031)
  s.loose('paper', -0.423, 0.89, 0.119)
  const swatches = s.local(0.643, 0.89, 0.111, 0.131)
  const materials: Surface[] = ['oak', 'walnut', 'ply', teal, red]
  for (let j = 0; j < 5; j++) {
    const step = swatches.local(0.096 * j - 0.182, 0, 0, 0.089 * j)
    step.box(materials[j], 0, 0.016, 0, 0.093, 0.032, 0.331)
    step.box(paper, 0, 0.034, 0.112, 0.069, 0.006, 0.068)
    step.text('0' + (j + 1), 0, 0.038, 0.114, 0.053, 0.042, graphite, null, 0, -right, 'mono')
  }
  for (const i of [-1, 0, 1]) {
    const pencil = s.local(0.264, 0.898, 0.019 + i * 0.039, 0.009 * i)
    pencil.box(i === 1 ? teal : 0xed9f42, 0, 0, 0, 0.186, 0.016, 0.016)
    pencil.box(graphite, -0.097, 0, 0, 0.016, 0.011, 0.011)
  }
}

function cityPrints(s: Zone) {
  s.shade(0, 0, 2.742, 1.423)
  s.block(0, 0, 1.934, 0.883, 0.931)
  s.box('walnut', 0, 0.898, 0, 1.934, 0.066, 0.883)
  for (const side of [-1, 1]) {
    const x = 0.747 * side
    for (const end of [-1, 1]) {
      s.beam('oak', x, 0.026, end * 0.381, x, 0.861, end * 0.091, 0.072)
      s.cyl('brass', x + 0.041 * side, 0.276, end * 0.296, 0.024, 0.027, 0.024, 0, right)
    }
    s.box('oak', x, 0.277, 0, 0.068, 0.073, 0.644)
  }
  s.box('walnut', 0, 0.276, 0, 1.429, 0.091, 0.067)
  s.site('album', 0.253, 0.933, 0.114, 0.047)
  s.loose('mug', 0.763, 0.932, 0.067, 0.316)
  const card = s.local(-0.476, 0.933, 0.034, -0.19)
  card.box('ply', 0, 0.016, 0, 0.643, 0.032, 0.512)
  const ink = card.detail(13)
  ink.box(paper, 0, 0.034, 0, 0.616, 0.006, 0.484)
  ink.box(teal, 0, 0.038, -0.038, 0.561, 0.004, 0.351)
  ink.cyl(0xf4b747, -0.168, 0.042, -0.124, 0.055, 0.006)
  for (const x of [-0.169, 0.146]) {
    ink.prism(0x81977a, x, 0.042, 0.051, 0.205, 0.167, 0.003, 0, -right)
    ink.prism(paper, x, 0.045, -0.007, 0.061, 0.051, 0.004, 0, -right)
  }
  ink.box(balsa, 0, 0.044, 0.028, 0.137, 0.007, 0.209)
  for (let j = -3; j <= 3; j++) {
    ink.box(cyan, 0.019 * j, 0.051, 0.023, 0.009, 0.005, 0.167)
    ink.prism(0xed9f42, 0.019 * j, 0.052, -0.093, 0.018, 0.045, 0.004, 0, -right)
  }
  ink.box(0xed9f42, 0, 0.05, 0.123, 0.187, 0.003, 0.026)
  ink.text('QAZAQSTAN   /   1977', 0, 0.041, 0.182, 0.482, 0.063, cyan, null, 0, -right, 'mono')
}

function studioOffice(s: Zone, digital: boolean) {
  s.floor('carpet', 0, 0, 9.644, 4.846, 0.014)
  s.box('white', 0, 3.552, 0, 9.724, 0.106, 4.913)
  for (const side of [-1, 1]) {
    s.glaze(2.991 * side, 2.392, 3.723, 3.519)
    strip(s, 2.25 * side, 3.389, 0, 3.53)
  }
  s.box(teal, 0, 3.046, 2.39, 2.234, 0.954, 0.147)
  s.text(digital ? 'Visualisation' : 'Drafting', 0, 3.044, 2.472, 1.976, 0.315)
  const desk = s.local(0, 0, -1.421)
  trestle(desk, 5.162, 1.169, 0.814, 'ply', 'metal')
  if (digital) {
    architectScreen(desk)
    plans(desk.local(-1.586, 0.816, 0.006, 0.079))
    desk.site('drawer', 1.804, 0.817, 0.232)
    s.text('Project Lab', 0, 2.329, -2.304, 3.127, 0.52, cyan)
  } else {
    elevation(desk.local(0, 2.232, -0.856))
    plans(desk.local(0.327, 0.818, 0.007, -0.166))
    desk.site('folder', -1.351, 0.819, 0.184)
    for (let j = 0; j < 3; j++) desk.cyl(paper, 1.332 + j * 0.136, 0.871, 0, 0.054, 0.971, 0.054, right)
  }
  bookPile(desk.local(-2.224, 0.818, -0.117))
  loungeChair(s.local(digital ? -1.161 : 1.196, 0, -0.371, turn - 0.199), 0x3c6872)
  const shelf = s.local(4.438, 0, 0, -right)
  cabinet(shelf, 3.442, 0.846, 'ply', 'white')
  shelf.box(0x415152, 0, 1.592, -0.286, 3.301, 1.507, 0.063)
  for (let row = 0; row < 3; row++) {
    const y = 0.886 + row * 0.486
    shelf.box('ply', 0, y, -0.035, 3.359, 0.042, 0.496)
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 0.637
      shelf.box(j % 2 ? balsa : 0xd6d7cb, x, y + 0.206, -0.021, 0.578, 0.36, 0.431)
      shelf.box(paper, x, y + 0.237, 0.199, 0.229, 0.089, 0.013)
      shelf.box('metal', x, y + 0.218, 0.208, 0.107, 0.015, 0.005)
    }
  }
  const table = s.local(-3.956, 0, 0.063, right)
  trestle(table, 2.075, 0.978, 0.889, 'ply', 'metal')
  if (digital) plans(table.local(0.213, 0.891, 0.037))
  else draftBox(table)
  for (let j = 0; j < 3; j++) table.cyl(paper, -0.602 - j * 0.117, 0.944, 0, 0.052, 0.796, 0.052, right)
  table.pipe('steel', 0.84, 0.889, -0.422, 0.67, 1.377, -0.303, 0.026)
  table.pipe('steel', 0.67, 1.377, -0.303, 0.289, 1.548, -0.077, 0.021)
  table.cyl(teal, 0.257, 1.508, -0.041, 0.135, 0.149, 0.064, 0.021, -0.405)
  table.cyl('light', 0.229, 1.437, -0.039, 0.114, 0.009, 0.114, 0.021, -0.405)
  rollBin(s.local(-3.92, 0, -1.671))
  potted(s, -4.143, 1.517, 1.687)
  for (const z of [-0.544, 0.547]) {
    const board = s.local(-4.763, 0, z, right)
    board.box(0xf4f0de, 0, 1.655, 0, 0.937, 1.298, 0.045)
    for (let j = -2; j <= 2; j++)
      board.box(j % 2 ? 0x80abb2 : 0x5295a8, 0.138 * j, 1.653, 0.032, 0.081, 0.38 + s.rand() * 0.584, 0.014)
  }
}

function labFront(s: Zone, w: number) {
  const pane = (w - 4.685) / 2
  for (const side of [-1, 1]) {
    s.glaze(side * (2.343 + 0.5 * pane), 0, pane, 3.779)
    s.wall(teal, side * 2.331, 0, 0.171, 0.257, 3.788)
    const yaw = side < 0 ? turn : 0
    s.text('Project Lab', 0, 3.321, 0.129 * side, 3.719, 0.512, paper, null, yaw)
    s.text('ALMATY IN MINIATURE', 0, 2.912, 0.129 * side, 3.174, 0.204, 0xffc293, null, yaw, 0, 'mono')
  }
  s.box(0x1c4a5b, 0, 3.234, 0, 4.691, 1.11, 0.239)
  s.box('light', 0, 2.674, 0, 4.428, 0.021, 0.142)
}

function galleryShell(s: Zone) {
  s.floor({ base: 'stone', tint: 0xc7beb0 }, 0, 0, 19.777, 19.775)
  s.wall(0xe4e3dc, 0, -9.87, 19.782, 0.186, 3.69)
  s.wall('white', -9.863, 0, 0.177, 19.799, 3.788)
  s.wall('white', 9.842, -7.443, 0.182, 4.932, 3.734)
  s.wall('white', 0, -7.443, 0.12, 4.878, 3.514)
  labFront(s.local(0, 0, 9.846), 19.717)
  labFront(s.local(9.841, 0, 2.427, right), 14.841)
  for (const x of [-4.15, 4.15])
    for (const z of [-0.731, 4.592]) {
      s.box(0x203941, x, 4.093, z, 3.651, 0.079, 2.348)
      s.floor(0xa4a79a, x, z, 3.677, 3.125, 0.016)
    }
}

export function workshop(s: Zone) {
  galleryShell(s)
  studioOffice(s.local(-4.919, 0, -7.453), false)
  studioOffice(s.local(4.919, 0, -7.453), true)
  materialsWall(s)
  display(s.local(-4.15, 0, 4.592), hotel, 'Hotel Kazakhstan', '01')
  display(s.local(4.15, 0, 4.592), towers, 'Almaty Towers', '02')
  display(s.local(-4.15, 0, -0.731), cathedral, 'Ascension Cathedral', '03')
  display(s.local(4.15, 0, -0.731), hillside, 'Kok Tobe', '04')
  const reg = s.local(-5.118, 0, 8.899, turn)
  cabinet(reg, 3.937, 0.969, 0x1e4d5d, 'oak')
  reg.site('tote', -1.211, 0.971, 0.087)
  bookPile(reg.local(0.134, 0.97, 0.09))
  bookPile(reg.local(0.547, 0.97, 0.022))
  reg.plant(1.391, 0.971, 0, 0.867)
  for (const x of [3.971, 7.215]) {
    loungeChair(s.local(x - 0.578, 0, 8.392, turn - 0.734), 0x5f7788)
    loungeChair(s.local(x + 0.578, 0, 8.392, turn + 0.734), 0xc27751)
  }
  potted(s, 8.882, 8.92, 1.781)
  cityPrints(s.local(8.462, 0, 6.117, -right))
}
