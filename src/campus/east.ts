import type { Surface, Zone } from './kit'
import { bookPile, cabinet, loungeChair, pedestal, potted, strip, trestle } from './events.ts'

const turn = Math.PI
const right = turn / 2
const blue = 0x1d566e
const clay = 0xbf583e
const cream = 0xf0ead8
const slate = 0x263440
const lemon = 0xebbc37

// Freedom's three screens repeat the same title slide at different sizes.
function summit(s: Zone, w: number) {
  s.box(0xe6ebe6, 0, 0, 0, w, w * 0.56, 0.021)
  s.cyl(0xffaa57, w * 0.15, w * 0.04, 0.014, w * 0.115, 0.006, w * 0.115, right)
  for (let i = 0; i < 7; i++) {
    const height = w * (0.15 + 0.044 * (i % 3) + 0.095 * Math.sin(i * 0.46))
    s.prism(
      [0x84b4b9, 0x3d8292, 0x456976][i % 3],
      w * (i - 3) * 0.121,
      height / 2 - w * 0.28,
      0.019 + i * 0.002,
      w * 0.272,
      height,
      0.003,
    )
  }
  s.text('ALATAU', -w * 0.229, 0.149 * w, 0.017, 0.427 * w, 0.079 * w, slate)
  s.text(
    'CITY TALKS     /     04',
    -w * 0.213,
    0.082 * w,
    0.017,
    0.39 * w,
    0.04 * w,
    blue,
    null,
    0,
    0,
    'mono',
  )
}

function forumStage(s: Zone) {
  // Backplane and two brick piers. Low carpeted platform with bevelled corners.
  s.wall(0x578d42, 0, -5.92, 14.23, 0.16, 4)
  s.box('white', 0, 1.94, -5.798, 5.28, 3.83, 0.086)
  s.box('carpet', 0, 0.187, -4.76, 5.91, 0.374, 2.13)
  s.box('carpet', 0, 0.191, -3.492, 5.1, 0.366, 0.407)
  for (const side of [-1, 1]) {
    s.prism('carpet', 2.754 * side, 0.187, -3.59, 0.574, 0.286, 0.374, side * turn * 0.75, -right)
    s.wall('brick', side * 6.588, -5.693, 0.791, 0.564, 4)
    s.box('ink', side * 2.784, 1.405, -5.695, 0.137, 2.441, 0.124)
    s.box('ink', side * 4.42, 2.051, -5.743, 1.496, 0.884, 0.159)
    summit(s.local(side * 4.42, 2.051, -5.645), 1.426)
    loungeChair(s.local(5.388 * side, 0, -5.067, -0.446 * side), 0x344652)
    loungeChair(s.local(4.189 * side, 0, -5.042, 0.345 * side), 0x708da0)
    pedestal(s.local(side * 4.792, 0, -4.274), 0.385, 0.703, 'white')
  }
  s.block(0, -4.563, 5.89, 2.552, 0.374)
  summit(s.local(0, 2.084, -5.707), 4.543)
}

function audienceRow(s: Zone) {
  s.block(0, 0, 3.99, 0.568, 0.943)
  s.shade(0, 0, 5.89, 1.042, 0.022, 0.71)
  const detail = s.detail(13)
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.582
    s.box(0x777778, x, 0.455, 0, 0.475, 0.064, 0.451)
    s.box(0x181b1e, x, 0.709, 0.211, 0.494, 0.446, 0.044, 0, 0.14)
    for (const side of [-1, 1]) {
      const leg = x + side * 0.209
      detail.beam('steel', leg, 0.013, -0.257, leg, 0.462, -0.169, 0.019)
      detail.beam('steel', leg, 0.013, 0.28, leg, 0.643, 0.212, 0.02)
      detail.box(0x373c43, x, 0.693 + side * 0.051, 0.237 + side * 0.007, 0.345, 0.016, 0.009, 0, 0.14)
    }
    detail.box('metal', x, 0.429, 0, 0.452, 0.036, 0.363)
    detail.box(0x373c43, x, 0.693, 0.237, 0.345, 0.016, 0.009, 0, 0.14)
  }
}

// A field of suspended baffles forms open hexagonal light cells.
function baffles(s: Zone) {
  s.box(0x19191b, 0, 4.038, 0, 14.25, 0.091, 12)
  for (let i = -3; i <= 3; i++) {
    s.box('metal', 2.113 * i, 3.918, 0, 0.137, 0.209, 11.96)
    s.pipe('metal', -7, 3.811, i * 1.69, 7, 3.811, i * 1.69, 0.047)
  }
  for (let row = -2; row <= 2; row++) {
    const stagger = Math.abs(row) % 2
    for (let col = 0; col < 5 - stagger; col++) {
      const cell = s.local(
        (col - 2 + stagger * 0.5) * 2.632,
        3.365 + 0.083 * Math.cos(row * 2.71 + col * 1.52),
        row * 2.121,
      )
      for (let j = 0; j < 6; j++) {
        const side = cell.local(0, 0, 0, (j * turn) / 3)
        side.box(0xeeeae3, 0, 0, 1.014, 1.084, 0.289, 0.105)
        side.box('ice', 0, -0.159, 1.014, 1.034, 0.036, 0.069)
        if (j % 2 === 0) side.box('metal', 0, 0.378, 1.014, 0.014, 0.582, 0.014)
      }
    }
  }
}

function lineMural(s: Zone) {
  const pen = s.detail(19)
  for (let i = -1; i <= 1; i++) {
    const center = i * 2.535
    const point = (j: number, r: number) => [
      center + r * Math.sin((j * turn) / 8),
      1.993 + r * Math.cos((j * turn) / 8),
    ]
    for (let j = 0; j < 16; j++) {
      const [x, y] = point(j, 0.574)
      const [u, v] = point(j + 1, j % 2 ? 1.626 : 1.414)
      const [a, b] = point(j + 4, 0.574)
      const [p, q] = point(j - 2, 1.18)
      pen.beam(0x485448, x, y, 0, u, v, 0, 0.018, 0.019)
      pen.beam(0x354a4a, x, y, 0, a, b, 0, 0.015)
      pen.beam(0x385f58, x, y, 0, p, q, 0, 0.018)
    }
  }
}

function forumHall(s: Zone) {
  s.floor({ base: 'stone', tint: 0xf4efe5 }, 0, 0, 14.25, 12)
  baffles(s)
  forumStage(s)
  s.box('white', 0, 3.383, 5.91, 3.588, 1.234, 0.18)
  for (const side of [-1, 1]) {
    const x = side * 7.04
    s.wall('white', x, -1.846, 0.168, 8.006, 4)
    s.wall('white', x, 5.424, 0.17, 1.14, 4)
    s.box('white', x, 3.309, 3.502, 0.171, 1.382, 2.701)
    s.box('ink', x, 2.6, 3.501, 0.207, 0.071, 2.695)
    s.glaze(side * 5.319, 5.911, 3.376, 4)
    s.wall('brick', side * 2.711, 5.91, 1.864, 0.18, 4)

    s.box('metal', side * 1.757, 1.379, 5.911, 0.112, 2.758, 0.211)
    for (let row = 0; row < 5; row++) audienceRow(s.local(side * 2.822, 0, -1.833 + row * 1.022))
    potted(s, side * 6.39, 5.206)
    const desk = s.local(side * 6.436, 0, -0.577, -side * right)
    trestle(desk, 2.345, 0.862, 0.787, 0xebe8df, 'steel')
    desk.site(side > 0 ? 'case' : 'folder', -0.568, 0.79, 0.116)
    if (side > 0) {
      desk.box('ink', 0.558, 0.812, 0.022, 0.523, 0.045, 0.326)
      desk.box('ink', 0.558, 0.991, -0.154, 0.528, 0.34, 0.025, 0, -0.115)
      desk.box(0x22394e, 0.558, 0.99, -0.135, 0.5, 0.309, 0.011, 0, -0.115)
      for (let i = 0; i < 13; i++)
        desk.box(
          i % 4 ? 0x6baca4 : lemon,
          0.355 + i * 0.034,
          0.887 + Math.sin(i * 0.7) * 0.06,
          -0.098,
          0.021,
          0.134 + Math.sin(i * 0.7) * 0.108,
          0.004,
        )
    } else {
      bookPile(desk.local(0.566, 0.793, 0))
      desk.cyl('steel', 0.203, 0.904, 0.065, 0.056, 0.228)
      desk.cyl('metal', 0.203, 1.029, 0.065, 0.046, 0.024)
    }
  }
  lineMural(s.local(-6.947, 0, -1.846, right))
  s.text('Freedom', 0, 3.329, 6.013, 2.879, 0.52, 0x345d48)
  s.text('70 SEATS', 0, 2.963, 6.013, 1.255, 0.163, blue, null, 0, 0, 'mono')
}

function waveGlass(s: Zone) {
  s.glaze(0, 0, 10.6, 3.714)
  for (let j = 0; j < 69; j++) {
    const x = (j - 34) * 0.152
    const y = 1.229 + 0.243 * Math.cos(x * 1.123) + 0.073 * Math.sin(x * 2.479)
    s.box(blue, x, y * 0.5, 0.034, 0.151, y, 0.012)
    s.box(0x6b9aad, x, y + 0.156, 0.034, 0.151, 0.274, 0.012)
    s.box(0xe8eeee, x, y + 0.611, 0.033, 0.151, 0.573, 0.011)
  }
  s.text('FREEDOM', 0, 1.88, 0.062, 2.537, 0.275, slate)
}

function foyerSet(s: Zone) {
  loungeChair(s.local(-1, 0, 0.296, 1.458), 0x3a7589)
  loungeChair(s.local(1, 0, 0.174, -1.431), 0x414a59)
  loungeChair(s.local(0.181, 0, -0.948, -0.242), 0x7d9ba9)
  pedestal(s, 0.504, 0.51, 'white')
  bookPile(s.local(0.085, 0.512, -0.04))
}

// Portraits clipped to last year's speakers' board.
function reunion(s: Zone) {
  trestle(s, 1.616, 0.714, 0.715, 'oak', blue)
  s.site('album', -0.294, 0.717, 0.083, -0.058)
  s.loose('mug', 0.576, 0.716, 0.147, -0.19)
  const frame = s.local(0.361, 0.715, -0.165, -0.116)
  frame.box('walnut', 0, 0.185, 0, 0.64, 0.37, 0.04)
  frame.box(blue, 0, 0.185, 0.024, 0.614, 0.342, 0.013)
  frame.text('CITY TALKS  03', 0, 0.318, 0.033, 0.412, 0.048, cream, null, 0, 0, 'mono')
  for (const i of [-1, 0, 1]) {
    const card = frame.local(0.191 * i, 0.169, 0.033)
    card.box(cream, 0, 0, 0, 0.16, 0.176, 0.007)
    card.box([0xa8c1b7, lemon, 0xa2bccf][i + 1], 0, 0.011, 0.006, 0.141, 0.125, 0.006)
    card.cyl([0x8c573a, 0xf1c88b, 0xe2ad76][i + 1], 0, 0.026, 0.012, 0.037, 0.009, 0.037, right)
    card.prism([slate, blue, clay][i + 1], 0, -0.023, 0.012, 0.127, 0.062, 0.007)
    card.box('oak', 0, 0.099, 0.012, 0.027, 0.043, 0.013, 0, 0, i * 0.143)
  }
}

function registration(s: Zone) {
  trestle(s, 2.044, 0.813, 0.934, cream, slate)
  s.box(blue, 0, 0.509, 0.382, 1.956, 0.826, 0.017)
  s.box(lemon, 0, 0.128, 0.395, 1.951, 0.044, 0.009)
  s.text('SPEAKERS', 0, 0.598, 0.399, 1.619, 0.247, cream)
  s.site('carton', 0.514, 0.936, 0.099, 0.04)
  s.loose('cube', 0.036, 0.935, 0.179, 0.16)
  const badges = s.detail(10)
  for (let j = 0; j < 3; j++) {
    const tag = badges.local(-0.817 + j * 0.273, 0.936, 0.134, 0.07 * j - 0.144)
    tag.box('white', 0, 0.004, 0, 0.146, 0.008, 0.182)
    tag.box(j === 0 ? clay : blue, 0, 0.011, -0.041, 0.144, 0.006, 0.068)
    for (const side of [-1, 1])
      tag.beam(j === 0 ? clay : blue, 0, 0.011, -0.102, 0.094 * side, 0.007, -0.387, 0.023, 0.008)
    tag.box('steel', 0, 0.012, -0.091, 0.036, 0.012, 0.048)
    tag.text(['Dana', 'Azat', 'Alina'][j], 0, 0.011, 0.037, 0.116, 0.037, slate, null, 0, -right, 'italic')
    tag.box(j === 0 ? clay : blue, 0, 0.009, -0.387, 0.197, 0.009, 0.022)
  }
}

export function freedom(s: Zone) {
  forumHall(s.local(-2.45, 0, -2.75))
  waveGlass(s.local(9.83, 0, -4.228, -right))
  s.glaze(7.272, -9.529, 5.096, 3.714)
  s.glaze(7.277, 1.07, 5.104, 3.714)
  s.wall('brick', 9.798, 1.067, 0.38, 0.381, 3.713)
  // An east-side breakout lounge. Keep openings on both sides of the hall.
  s.floor('carpet', 7.226, -4.176, 5.112, 10.694)
  for (const z of [-6.346, -2.057]) {
    foyerSet(s.local(7.397, 0, z, -1.22))
    strip(s, 7.426, 3.176, z, 3.56)
    for (const x of [5.888, 8.962]) s.box('metal', x, 3.67, z, 0.016, 0.968, 0.016)
  }
  const welcome = s.local(7.11, 0, 1.552)
  cabinet(welcome, 3.465, 0.929, 0x386374, 'oak')
  welcome.site('drawer', 1.027, 0.931, 0.089)
  bookPile(welcome.local(-0.82, 0.93, -0.06))
  welcome.plant(-1.439, 0.932, 0.044, 0.7)
  // Give the lounge a visible frontage from the main concourse.
  s.glaze(-7.175, 9.829, 5.115, 3.77)
  s.glaze(6.063, 9.829, 7.425, 3.77)
  s.wall('brick', 2.552, 9.809, 0.518, 0.368, 3.77)
  s.wall('brick', -4.728, 9.809, 0.518, 0.368, 3.77)
  s.box(blue, -1.09, 3.322, 9.813, 6.809, 0.891, 0.324)
  s.text('Freedom', -1.09, 3.336, 9.985, 4.225, 0.624)
  for (const x of [-6.772, 4.863, 8.196]) {
    s.floor({ base: 'carpet', tint: 0x97b9cd }, x, 7.182, 3.199, 3.502)
    foyerSet(s.local(x, 0, 7.201, turn))
  }
  const buffet = s.local(-7.019, 0, 3.925)
  cabinet(buffet, 3.865, 0.92, 'ply', 'white')
  buffet.site('tote', -1.146, 0.923, 0.08, -0.054)
  for (let i = 0; i < 7; i++) {
    const x = 0.15 + i * 0.231
    buffet.cyl(0x6293a5, x, 1.064, -0.065, 0.052, 0.287)
    buffet.cyl(0x6293a5, x, 1.235, -0.065, 0.046, 0.054, 0.023)
    buffet.cyl('steel', x, 1.274, -0.065, 0.023, 0.027)
  }
  potted(s, -9.219, 8.752, 1.865)
  potted(s, 2.299, 8.913, 1.729)
  potted(s, 9.404, 4.688, 1.986)
  reunion(s.local(6.137, 0, -8.91, 0.026))
  registration(s.local(0.726, 0, 3.876))
}

// The roof is a light box below the next floor. The central path frames the trees
// from the plaza without a screen or a change of floor height at the threshold.
function lanternRoof(s: Zone) {
  const frame = 0x2c4d45
  for (let i = -4; i <= 4; i++) {
    const z = i * 2.411
    s.box(frame, 0, 3.922, z, 13.64, 0.153, 0.115)
    if (i % 2 === 0) {
      for (const side of [-1, 1]) {
        s.wall(frame, 6.712 * side, z, 0.169, 0.184, 3.974)
        s.beam(frame, 6.712 * side, 3.124, z, 5.904 * side, 3.911, z, 0.102)
      }
    }
  }
  for (let i = -4; i <= 4; i++) s.box(frame, i * 1.678, 4.014, 0, 0.064, 0.112, 19.373)
  const shades = [0x70b1dd, 0x7ec3e2, 0x7fb8ce, 0x72bad3, 0x9ac6d6]
  for (let x = -4; x < 4; x++)
    for (let z = -4; z < 4; z++) {
      const shade = shades[Math.floor(2.5 + 2.25 * Math.sin(z * 0.622 + x * 0.947))]
      s.box({ base: 'ice', tint: shade }, (x + 0.5) * 1.678, 4.089, (z + 0.5) * 2.411, 1.68, 0.035, 2.412)
    }
  for (const z of [-9.644, 0, 9.644]) {
    let last = 3.637
    for (let i = 1; i <= 18; i++) {
      const t = i / 18
      const x = 13.424 * (t - 0.5)
      const y = 3.637 - 0.632 * 4 * t * (1 - t)
      s.pipe('metal', x - 13.424 / 18, last, z, x, y, z, 0.011)
      last = y
      if (i === 18) continue
      s.cyl('metal', x, y - 0.077, z, 0.027, 0.156)
      s.oval({ base: 'bulb', tint: 0xffb04f }, x, y - 0.202, z, 0.096, 0.139, 0.096)
      if (i % 3 === 0) s.glow(x, y - 0.191, z, 0.48, 0xffac48, 0.32)
    }
  }
  for (const side of [-1, 1]) {
    const herb = s.local(6.477 * side, 0, side * 4.442, -side * right)
    herb.wall('oak', 0, 0, 6.459, 0.452, 0.488)
    herb.box(0x35251f, 0, 0.482, 0, 6.386, 0.031, 0.403)
    for (let j = -2; j <= 2; j++) herb.plant(1.307 * j, 0.322, 0, 0.757 + s.rand() * 0.519, clay)
    for (let i = -3; i <= 3; i++) herb.box('walnut', 0, 0.281 + i * 0.057, 0.228, 6.446, 0.012, 0.015)
    herb.block(0, 0, 6.41, 0.45, 0.965)
  }
  s.box(frame, 0, 3.442, 9.636, 4.068, 0.741, 0.158)
  s.text('The Patio', 0, 3.448, 9.719, 2.938, 0.481, cream, null, 0, 0, 'italic')
  s.text('The Patio', 0, 3.448, 9.553, 2.938, 0.481, cream, null, turn, 0, 'italic')
}

const oliveLeaves = [0x628249, 0x4d6137, 0x697c46, 0x889857, 0x365735, 0x527549]
function oliveTree(s: Zone) {
  const wood = 0x6f4e34
  s.shade(0, 0, 3.177, 3.284, 0.023, 0.717)
  s.cyl(0x9a442f, 0, 0.269, 0, 0.599, 0.501, 0.746)
  s.cyl(clay, 0, 0.509, 0, 0.773, 0.109, 0.822)
  s.cyl(0x312b1c, 0, 0.563, 0, 0.734, 0.021)
  s.block(0, 0, 2.062, 2.062, 0.619)
  s.block(0, 0, 0.484, 0.512, 1.92)
  for (let i = 0; i < 24; i++) {
    const seat = s.local(0, 0, 0, (i * turn) / 12)
    seat.box('oak', 0, 0.493, 1.003, 0.207, 0.068, 0.435)
    if (i % 4 === 0) seat.box(0x58392e, 0, 0.241, 1.002, 0.084, 0.465, 0.237)
  }
  s.pipe(wood, 0, 0.533, 0, 0.126, 1.062, -0.071, 0.147)
  s.pipe(wood, 0.126, 1.042, -0.071, -0.079, 1.829, 0.025, 0.111)
  s.pipe(wood, -0.079, 1.814, 0.025, 0.162, 2.811, 0.139, 0.069)

  for (let i = 0; i < 8; i++) {
    const branch = s.local(0, 0, 0, i * 2.397 + 0.338 * s.rand())
    const reach = 0.837 + 0.303 * s.rand() - (i === 7 ? 0.624 : 0)
    const h = 2.201 + i * 0.141 + 0.146 * s.rand()
    branch.pipe(wood, 0, 1.513 + i * 0.092, 0, 0.07, h - 0.404, reach * 0.681, 0.062)
    branch.pipe(wood, 0.07, h - 0.404, reach * 0.681, 0, h, reach, 0.043)
    for (const offset of [-1, 0, 1]) {
      const x = offset * 0.428,
        y = h + (offset === 0 ? 0.105 : -0.099),
        z = reach - 0.037 + offset * 0.062
      branch.pipe(wood, 0.024, h - 0.137, reach * 0.891, x, y, z, 0.029)
      branch.oval(
        oliveLeaves[(i + offset + 2) % 6],
        x,
        y,
        z,
        0.885,
        0.496,
        0.692,
        offset * 0.57,
        -0.416,
        offset * 0.6,
      )
      const tuft = branch.detail(14).local(x, y, z)
      for (let j = 0; j < 7; j++) {
        const twig = tuft.local(0, 0, 0, j * 2.399)
        const color = oliveLeaves[(i + j) % 6]
        const lift = s.rand() * 0.422 - 0.211
        twig.prism(color, 0, lift, 0.31, 0.242, 0.459, 0.085, 0, 1.167 - lift * 2, s.rand() * 0.83)
        if (j === 2 && offset === 0) twig.cyl(0x373d24, 0.025, -0.222, 0.183, 0.038, 0.088, 0.043)
      }
    }
  }
}

function gardenChair(s: Zone, tone: number) {
  s.shade(0, 0, 0.946, 0.919, 0.023, 0.61)
  s.block(0, -0.017, 0.519, 0.549, 0.914)
  for (const side of [-1, 1]) {
    s.beam(tone, 0.225 * side, 0.024, -0.219, 0.225 * side, 0.492, 0.187, 0.027)
    s.beam(tone, 0.225 * side, 0.024, 0.242, 0.225 * side, 0.505, -0.165, 0.027)
    s.beam(tone, 0.225 * side, 0.457, -0.139, 0.225 * side, 0.911, -0.281, 0.028)
  }
  for (let i = -1; i <= 1; i++) {
    s.box(tone, 0, 0.478, 0.132 * i, 0.476, 0.035, 0.115)
    s.box(tone, 0, 0.78 + i * 0.083, -0.236 - i * 0.025, 0.481, 0.067, 0.027, 0, -0.297)
  }
}

function bistro(s: Zone, tone: number) {
  pedestal(s, 0.582, 0.767, cream, 0x374b42)
  s.cyl(tone, 0, 0.724, 0, 0.59, 0.031)
  s.plant(0.035, 0.768, 0, 0.392, clay)
  for (let j = 0; j < 4; j++) {
    const seat = s.local(0, 0, 0, j * right + 0.176)
    gardenChair(seat.local(0, 0, 0.914 + 0.134 * s.rand(), turn + 0.137 * s.rand()), tone)
  }
  bookPile(s.local(0.245, 0.769, -0.18))
}

function lemonStand(s: Zone) {
  const green = 0x365842
  s.wall('ply', 0, -0.611, 4.559, 0.136, 2.574)
  s.box(green, 0, 1.678, -0.504, 3.575, 1.247, 0.068)
  s.text('LEMONADE', 0, 1.864, -0.462, 2.756, 0.35, cream)
  s.text('MINT     /     LEMON     /     BASIL', 0, 1.482, -0.462, 2.777, 0.126, 0xf1d985, null, 0, 0, 'mono')
  for (const side of [-1, 1]) s.box('oak', 2.217 * side, 1.495, -0.482, 0.105, 2.973, 0.102)
  for (let j = -8; j <= 8; j++) {
    const mat = j % 2 ? 0xeeb445 : cream
    s.box(mat, j * 0.292, 2.745, 0.086, 0.291, 0.036, 1.422, 0, 0.339)
    s.box(mat, j * 0.292, 2.394, 0.753, 0.291, 0.244, 0.033)
    s.prism(mat, j * 0.292, 2.209, 0.753, 0.291, 0.129, 0.033, 0, 0, turn)
  }
  cabinet(s, 4.378, 0.964, green, 'oak')
  s.site('case', 1.276, 0.967, 0.06)
  const crate = s.local(-1.129, 0.964, 0, 0.11)
  crate.box('oak', 0, 0.056, 0, 1.254, 0.11, 0.421)
  for (let j = 0; j < 12; j++) {
    crate.oval(
      j % 4 ? lemon : 0x88a753,
      ((j % 6) - 2.5) * 0.178,
      0.144,
      Math.floor(j / 6) * 0.182 - 0.09,
      0.179,
      0.126,
      0.139,
      j,
    )
  }
  for (const side of [-1, 1]) crate.box('ply', 0, 0.139, 0.197 * side, 1.255, 0.068, 0.021)
  for (let i = 0; i < 3; i++) {
    const x = -0.22 + i * 0.252
    s.cyl(0xadcac5, x, 1.096, 0, 0.077, 0.263)
    s.cyl(i === 1 ? 0xd5e48b : 0xf5d358, x, 1.098, 0, 0.079, 0.208)
    s.cyl('ply', x, 1.241, 0, 0.084, 0.029)
  }
}

function citrusBar(s: Zone) {
  const mint = 0x5a8472
  s.block(0, 0, 1.716, 0.772, 0.986)
  s.shade(0, 0, 2.336, 1.438)
  s.box(mint, 0, 0.501, 0, 1.651, 0.903, 0.661)
  for (let i = -8; i <= 8; i++) s.box('oak', 0.096 * i, 0.488, 0.341, 0.064, 0.843, 0.024)
  s.box('oak', 0, 0.957, 0, 1.716, 0.058, 0.772)
  s.box(mint, 0, 0.554, 0.37, 0.925, 0.287, 0.04)
  s.text('Basil FM', 0, 0.555, 0.396, 0.743, 0.17, cream, null, 0, 0, 'italic')
  s.site('radio', -0.343, 0.988, 0.11, 0.06)
  s.loose('mug', 0.231, 0.987, 0.188, -0.2)
  const drinks = s.local(0.467, 0.986, -0.12, 0.067)
  drinks.box(cream, 0, 0.019, 0, 0.583, 0.038, 0.326)
  for (const x of [-0.176, 0, 0.176]) {
    drinks.cyl(x > 0 ? lemon : 0xa9c44e, x, 0.157, 0, 0.067, 0.241)
    drinks.cyl(cream, x, 0.282, 0, 0.073, 0.009)
    drinks.pipe(clay, x, 0.283, 0, x + 0.042, 0.392, 0, 0.008)
    drinks.cyl(lemon, x - 0.048, 0.289, 0.034, 0.048, 0.012, 0.048, right)
    drinks.cyl(0xfff4a4, x - 0.048, 0.289, 0.042, 0.039, 0.007, 0.039, right)
  }
}

function picnicHamper(s: Zone) {
  s.block(0, 0, 1.552, 0.803, 0.719)
  s.shade(0, 0, 2.276, 1.485)
  s.box('oak', 0, 0.353, 0, 1.49, 0.681, 0.741)
  const wicker = s.detail(11)
  for (let j = 0; j < 15; j++)
    wicker.box(j % 2 ? 0xbe8d55 : 0xdbae6c, 0, 0.044 + j * 0.042, 0.37, 1.486, 0.036, 0.024)
  for (const side of [-1, 1]) {
    s.box('walnut', side * 0.539, 0.331, 0.392, 0.094, 0.657, 0.023)
    s.box('brass', side * 0.539, 0.492, 0.409, 0.126, 0.157, 0.013)
    s.box('walnut', side * 0.539, 0.493, 0.419, 0.073, 0.109, 0.01)
  }
  s.pipe('walnut', -0.193, 0.526, 0.41, 0.193, 0.526, 0.41, 0.026)
  s.box(cream, 0, 0.686, 0, 1.552, 0.066, 0.803)
  s.box(cream, -0.387, 0.517, 0.406, 0.482, 0.377, 0.018)
  for (let j = -2; j <= 2; j++) {
    s.box(0xc85b53, -0.387 + j * 0.096, 0.525, 0.417, 0.041, 0.381, 0.012)
    s.box(0xc85b53, -0.387 + j * 0.096, 0.719, 0.007, 0.041, 0.003, 0.807)
  }
  for (let i = 0; i < 4; i++) s.box(0xd98972, -0.387, 0.354 + i * 0.099, 0.424, 0.48, 0.036, 0.006)
  s.site('tin', 0.258, 0.721, 0.092, -0.046)
  s.loose('paper', -0.234, 0.722, 0.199)
  const loaf = s.local(-0.391, 0.72, -0.052, -0.123)
  loaf.oval(0xd59347, 0, 0.068, 0, 0.421, 0.155, 0.192)
  for (let j = -1; j <= 1; j++) loaf.oval(0xf4cd8b, 0.078 * j, 0.14, 0, 0.047, 0.016, 0.093, 0.281)
}

export function pavilion(s: Zone) {
  s.floor('oak', 0, 0, 13.628, 19.488)
  s.floor({ base: 'stone', tint: 0xe1ddc9 }, 0, 0, 3.31, 19.481, 0.015)
  for (let i = -6; i <= 6; i++) s.box(0x797665, 0, 0.017, i * 1.47, 3.289, 0.003, 0.014)
  lanternRoof(s)
  lemonStand(s.local(0, 0, -8.856))
  for (const side of [-1, 1]) {
    for (const row of [-1, 1]) oliveTree(s.local(3.291 * side, 0, 3.462 * row, s.rand() * turn))
    for (const row of [-1, 0, 1])
      bistro(s.local(3.634 * side, 0, 6.497 * row, 0.24 * s.rand()), row === 0 ? clay : 0x345e4c)
    const station = s.local(5.823 * side, 0, 0, -side * right)
    trestle(station, 3.085, 0.782, 0.929, 'oak', 0x335144)
    station.site(side === 1 ? 'drawer' : 'folder', 0.871, 0.931, 0.073)
    for (let j = 0; j < 3; j++)
      station.plant(-1.113 + j * 0.452, 0.93, 0.057, 0.722 - j * 0.15, j === 1 ? cream : clay)
  }
  const greeter = s.local(-3.903, 0, 8.843)
  cabinet(greeter, 2.687, 0.955, 'ply', 'walnut')
  greeter.site('tote', 0.627, 0.957, 0.061)
  bookPile(greeter.local(-0.731, 0.956, -0.026))
  potted(s, 5.934, -8.721, 1.94)
  potted(s, -5.922, 8.932, 1.641)
  citrusBar(s.local(-5.019, 0, -8.912, 0.206))
  picnicHamper(s.local(5.07, 0, 8.912, turn + 0.149))
}

// Four original works on low plinths. Each is a complete object viewed either
// from the window walk or from the passage behind SmArt.Space.
function orbit(s: Zone) {
  s.cyl('metal', 0, 0.068, 0, 0.463, 0.136, 0.326)
  s.cyl('brass', 0, 0.19, 0, 0.166, 0.151, 0.082)
  for (let i = 0; i < 3; i++) {
    const gimbal = s.local(0, 1.16, 0, i * 0.914 - 0.318)
    const r = 0.943 - i * 0.123
    for (let k = 0; k < 36; k++) {
      const a = (k * turn) / 18,
        b = ((k + 1) * turn) / 18
      gimbal.pipe(
        i === 1 ? 'steel' : 'brass',
        r * Math.sin(a),
        r * Math.cos(a),
        0,
        r * Math.sin(b),
        r * Math.cos(b),
        0,
        0.042,
      )
    }
    if (i > 0) gimbal.cyl('metal', 0, 0, 0, 0.042, 2 * r + 0.261)
    for (const side of [-1, 1]) gimbal.oval('brass', side * r, 0, 0, 0.167, 0.153, 0.158)
  }
  s.oval(0xda3c31, 0, 1.16, 0, 0.872, 0.872, 0.872)
  s.oval('brass', -0.56, 1.59, 0.255, 0.237, 0.237, 0.237)
}

function twist(s: Zone) {
  // Parallel slats around an ellipse trace a half-twist. The last pair of
  // endpoints meets the first in reverse order, closing the Möbius surface.
  const tones = [0x962c20, 0xc13519, 0xd94814, 0xe35714, 0xed7024, 0xf98729, 0xf69f49]
  const stand = s.local(0, 1.087, 0, -0.295)
  const point = (a: number, side: number): [number, number, number] => {
    const t = 0.427 * side
    const lift = t * Math.cos(0.5 * a)
    return [
      (0.701 + lift) * Math.cos(a),
      (0.771 + lift) * Math.sin(a),
      0.209 * Math.sin(2 * a) + t * Math.sin(0.5 * a),
    ]
  }
  for (let i = 0; i < 62; i++) {
    const a = (2 * turn * i) / 62,
      b = (2 * turn * (i + 1)) / 62
    const tone = tones[Math.floor((1 + Math.sin(a - 0.638)) * 3.479)]
    stand.beam(tone, ...point(a, -1), ...point(a, 1), 0.047, 0.047)
    for (const t of [-0.713, 0.713]) stand.pipe('brass', ...point(a, t), ...point(b, t), 0.012)
  }
  const [x, y, z] = point(turn * 1.5, 1)
  stand.cyl('brass', x, (y - 1.087) * 0.5, z, 0.054, y + 1.087 + 0.038)
}

function peaks(s: Zone) {
  const ice = [0x245984, 0x2b79a4, 0x318dbe, 0x46a8c1, 0x78cccc, 0xb9e6e8, 0xe2f5ef]
  for (let i = -5; i <= 5; i++)
    for (let j = -5; j <= 5; j++) {
      const x = i * 0.159,
        z = j * 0.159
      const ridge = Math.max(
        0,
        1.92 - 0.239 * Math.hypot(i - 1, j + 1),
        1.469 - 0.259 * Math.hypot(i + 3, j - 2),
      )
      const h = 0.047 + Math.round((0.064 + s.rand() * 0.134 + ridge) * 9) / 9
      const tone = ice[Math.max(0, Math.min(6, Math.floor(3.55 * (h - 0.16))))]
      s.box(tone, x, h / 2, z, 0.147, h, 0.147)
      s.box(i % 4 ? 'steel' : { base: 'ice', tint: 0x99d0ef }, x, h + 0.009, z, 0.148, 0.018, 0.148)
    }
}

function crane(s: Zone) {
  s.cyl(0x386e77, 0, 0.044, 0, 0.916, 0.088, 0.888)
  for (const side of [-1, 1]) {
    s.pipe('brass', side * 0.142, 0.068, 0.126 * side, side * 0.094, 0.477, 0.093 * side, 0.02)
    s.pipe('brass', side * 0.094, 0.477, 0.093 * side, side * 0.073, 0.929, 0.049 * side, 0.023)
  }
  s.prism(cream, 0, 1.063, 0, 0.846, 0.367, 0.208, 0, 0, turn)
  for (const side of [-1, 1]) {
    const angle = 0.827 * side
    s.prism(
      side < 0 ? cream : 0xfaf7f0,
      -0.069,
      1.123 + 0.462 * Math.cos(angle),
      0.109 * side + 0.462 * Math.sin(angle),
      0.763,
      0.948,
      0.074,
      0,
      angle,
    )
    s.prism(
      side < 0 ? 0xebbc89 : 0xcd6743,
      -0.069,
      1.114 + 0.417 * Math.cos(angle),
      0.165 * side + 0.417 * Math.sin(angle),
      0.299,
      0.881,
      0.035,
      0,
      angle,
    )
  }
  s.prism(cream, -0.513, 1.283, 0, 0.236, 0.791, 0.097, 0, 0, 0.975)
  s.prism(cream, 0.408, 1.413, 0, 0.193, 0.917, 0.091, 0, 0, -0.385)
  s.prism(0x823522, 0.714, 1.785, 0, 0.09, 0.31, 0.051, 0, 0, -1.947)
  s.oval(clay, 0.576, 1.808, 0, 0.132, 0.103, 0.102)
  for (let i = 0; i < 9; i++) {
    const x = -0.706 + 0.121 * i,
      z = -0.47 - 0.08 * Math.sin(i)
    const h = 0.319 + 0.273 * Math.cos(i * 0.811) + 0.246
    s.pipe('brass', x, 0.064, z, x + 0.035, h, z, 0.011)
    s.cyl(0xa77229, x + 0.035, h, z, 0.026, 0.174)
  }
}

function railLight(s: Zone) {
  s.box('metal', 0, 3.962, 0, 0.034, 0.295, 0.064)
  s.cyl('ink', 0, 3.682, 0.046, 0.105, 0.286, 0.098, -0.51)
  s.cyl('light', 0, 3.546, 0.122, 0.091, 0.012, 0.091, -0.51)
}

function catalogue(s: Zone) {
  s.block(0, 0, 1.635, 0.677, 0.858)
  s.shade(0, 0, 2.132, 1.062, 0.023, 0.581)
  for (const side of [-1, 1]) {
    for (const sign of [-1, 1]) {
      s.cyl('metal', side * 0.746, 0.088, sign * 0.271, 0.072, 0.062, 0.072, 0, right)
      s.box('steel', side * 0.761, 0.488, sign * 0.284, 0.024, 0.708, 0.024)
    }
    s.box('metal', 0.76 * side, 0.724, 0, 0.042, 0.179, 0.562)
  }
  for (const y of [0.192, 0.51, 0.832]) s.box('ply', 0, y, 0, 1.625, 0.052, 0.654)
  for (let j = 0; j < 7; j++) {
    const cover = [clay, slate, lemon, blue][j % 4]
    const px = j * 0.207 - 0.626
    s.box(cover, px, 0.341, 0, 0.162, 0.242, 0.462)
    s.box(cream, px, 0.39, 0.233, 0.129, 0.06, 0.009)
    s.box('ink', px, 0.389, 0.24, 0.071, 0.012, 0.007)
  }
  for (const x of [-0.417, -0.097, 0.29]) bookPile(s.local(x, 0.537, 0.05))
  bookPile(s.local(0.403, 0.861, 0.02))
}

function pigments(s: Zone) {
  s.block(0, 0, 1.493, 0.714, 0.912)
  s.shade(0, 0, 2.044, 1.361)
  for (const side of [-1, 1]) {
    const x = side * 0.603
    for (const end of [-1, 1])
      s.beam('oak', x + 0.027 * end, 0.014, -0.322 * end, x + 0.027 * end, 0.871, 0.287 * end, 0.056)
    s.cyl('brass', x + 0.065 * side, 0.468, 0, 0.046, 0.029, 0.046, 0, right)
  }
  s.box('walnut', 0, 0.259, 0, 1.27, 0.069, 0.052)
  s.box('ply', 0, 0.886, 0, 1.493, 0.052, 0.714)
  s.site('album', -0.34, 0.914, 0.067, -0.055)
  s.loose('cube', 0.585, 0.913, 0.151, 0.214)
  const chart = s.local(0.183, 0.913, 0.019, -0.165)
  chart.box(cream, 0, 0.009, 0, 0.394, 0.018, 0.485)
  chart.text('Ile Alatau', 0, 0.021, -0.167, 0.269, 0.054, blue, null, 0, -right, 'italic')
  const tones = [0x476689, 0x72abb6, 0x6e956a, 0xd69a38, 0xac3235, 0x563b47]
  for (const [i, tone] of tones.entries()) {
    chart.box(tone, ((i % 2) - 0.5) * 0.157, 0.021, Math.floor(i / 2) * 0.101 - 0.052, 0.139, 0.008, 0.083)
  }
}

function transitCrate(s: Zone) {
  s.block(0, 0, 1.643, 0.861, 0.862)
  s.shade(0, 0, 2.313, 1.446)
  s.box('ply', 0, 0.477, 0, 1.613, 0.704, 0.795)
  for (const side of [-1, 1]) {
    s.box('walnut', side * 0.554, 0.071, 0, 0.16, 0.123, 0.817)
    s.box('oak', side * 0.749, 0.464, 0.409, 0.126, 0.69, 0.042)
  }
  s.box('oak', 0, 0.832, 0, 1.643, 0.06, 0.861)
  s.beam('oak', -0.689, 0.177, 0.408, 0.689, 0.737, 0.408, 0.085, 0.043)
  const label = s.local(-0.391, 0.591, 0.437)
  label.box(clay, 0, 0, 0, 0.473, 0.194, 0.017)
  label.text('FRAGILE', 0, 0, 0.011, 0.408, 0.079, cream, null, 0, 0, 'mono')
  for (const x of [0.449, 0.557]) {
    s.prism(slate, x, 0.363, 0.405, 0.091, 0.101, 0.012)
    s.box(slate, x, 0.259, 0.405, 0.051, 0.117, 0.013)
  }
  s.site('carton', 0.306, 0.864, 0.126, 0.04)
  s.loose('parcel', -0.497, 0.863, 0.093, -0.11)
  for (const y of [0.884, 0.929]) {
    s.cyl(lemon, -0.118, y, -0.207, 0.081, 0.043)
    s.cyl('ply', -0.118, y + 0.021, -0.207, 0.058, 0.004)
  }
}

export function expo(s: Zone) {
  s.floor({ base: 'stone', tint: 0xf1e9d8 }, 0, 0, 19.944, 5.97)
  const works = [orbit, twist, peaks, crane]
  const names = ['Orbit', 'Half Turn', 'Ile Alatau', 'Migration']
  const materials = [
    'brass, steel, lacquer',
    'anodised aluminium',
    'pigment, resin, steel',
    'paper, copper, oak',
  ]
  const kinds = ['case', 'drawer', 'folder', 'tote'] as const
  for (let i = 0; i < 4; i++) {
    const side = i % 2 ? 1 : -1
    const x = (i - 1.5) * 4.925
    const plinth = s.local(x, 0, side * 0.302)
    plinth.shade(0, 0, 3.105, 3.165, 0.018, 0.736)
    plinth.box('ink', 0, 0.067, 0, 1.874, 0.117, 1.845)
    plinth.box({ base: 'light', tint: 0xffc58a }, 0, 0.134, 0, 1.929, 0.024, 1.905)
    plinth.box(i === 3 ? slate : 'white', 0, 0.394, 0, 2.047, 0.508, 2.028)
    plinth.block(0, 0, 2.051, 2.028, 0.65)
    plinth.block(0, 0, 1.539, 1.487, 1.515, 0.647)
    works[i](plinth.local(0, 0.648, 0, i === 2 ? 0.076 : -0.248))
    for (const direction of [-1, 1]) {
      const label = plinth.local(0, 0, 0, direction > 0 ? 0 : turn)
      label.box(0x2e3031, 0, 0.383, 1.022, 1.141, 0.317, 0.019)
      label.text(names[i], 0, 0.433, 1.035, 1.025, 0.136, cream)
      label.text(materials[i], 0, 0.311, 1.035, 1.017, 0.074, 0xebbe88, null, 0, 0, 'mono')
      railLight(s.local(x + direction * 0.647, 0, 1.714 * direction, direction > 0 ? turn : 0))
    }
    const cart = s.local(x + side * 1.153, 0, -side * 2.375, side > 0 ? 0 : turn)
    catalogue(cart)
    cart.site(kinds[i], -0.307, 0.861, 0.072)
  }
  for (const sign of [-1, 1]) {
    s.box('metal', 0, 4.064, sign * 1.714, 19.56, 0.095, 0.084)
    s.box('metal', sign * 9.615, 4.074, 0, 0.102, 0.089, 4.786)
    const banner = s.local(sign * 9.618, 0, 0, sign * right)
    banner.box(clay, 0, 3.303, 0, 3.743, 1.125, 0.076)
    for (const side of [-1, 1]) {
      banner.box('metal', side * 1.639, 3.954, 0, 0.023, 0.229, 0.023)
      const yaw = side === 1 ? 0 : turn
      banner.text('EXPO', 0, 3.437, 0.044 * side, 2.236, 0.632, cream, null, yaw)
      banner.text(
        'SCULPTURE    /    01–04',
        0,
        2.969,
        0.044 * side,
        2.601,
        0.149,
        cream,
        null,
        yaw,
        0,
        'mono',
      )
    }
  }
  pigments(s.local(-4.864, 0, -2.214, 0.054))
  transitCrate(s.local(4.912, 0, 2.201, turn))
}

const workshopRed = 0xb22c2b
const workshopBlue = 0x24466a
const graphite = 0x35383c
const filament = [0xf07825, 0x289c71, 0xf8c733, 0x315ba4, 0xe54d4b, 0x66bbc0]

function workshopWindow(s: Zone, width: number) {
  const gap = 4.41,
    pane = (width - gap) / 2
  for (const side of [-1, 1]) {
    const x = side * (gap / 2 + pane / 2)
    s.glaze(x, 0, pane, 3.97)
    s.wall('white', x, 0, pane, 0.174, 0.376)
    s.wall(workshopRed, (side * gap) / 2, 0, 0.251, 0.27, 3.98)
    s.box(workshopBlue, x, 3.63, 0, pane, 0.702, 0.175)
    s.box(workshopRed, x, 0.384, 0, pane, 0.05, 0.176)
    const yaw = side === 1 ? 0 : turn
    s.text('American Space', 0, 3.332, side * 0.112, 3.966, 0.456, 0xffffff, null, yaw)
    s.text('M A K E R S P A C E', 0, 2.93, side * 0.112, 2.895, 0.18, 0xb7dce1, null, yaw, 0, 'mono')
  }
  s.box(workshopBlue, 0, 3.302, 0, gap, 1.346, 0.213)
  s.box('ice', 0, 2.619, 0, gap, 0.025, 0.105)
}

function workshopShell(s: Zone) {
  s.floor('stone', 0, 0, 19.788, 23.776)
  workshopWindow(s.local(9.805, 0, 0, right), 23.826)
  workshopWindow(s.local(0, 0, 11.855), 19.61)
  s.wall('white', -9.82, 0, 0.219, 23.931, 3.97)
  s.wall('white', 0, -11.82, 19.792, 0.201, 3.97)
  s.box('metal', 0, 3.994, 0, 19.823, 0.084, 23.979)
  // Charcoal sound absorbers above the white wall and red pegboards.
  for (let i = 0; i < 10; i++) {
    const mat = i % 2 ? 0x40444a : 0x44474d
    s.box(mat, (i - 4.5) * 1.953, 3.195, -11.68, 1.947, 1.521, 0.093)
    s.box(mat, -9.673, 3.195, (i - 4.5) * 2.341, 0.097, 1.521, 2.334)
  }
  for (let i = 0; i < 7; i++) {
    const z = (i - 3) * 3.213
    s.box(0x222427, 0, 3.794, z, 19.446, 0.249, 0.194)
    for (const x of [-7.33, -3.62, 0, 3.62, 7.33]) {
      if (i >= 4 && Math.abs(x) === 3.62) continue
      strip(s, x, 3.55, z, 2.969)
      for (const dx of [-1.316, 1.316]) s.box('steel', x + dx, 3.631, z, 0.017, 0.171, 0.017)
    }
  }
  s.text('American Space', 0, 3.145, -11.565, 6.688, 0.819)
}

// Corner-on cubes in chalk. The unequal projections keep the edges legible.
function chalkCube(s: Zone, r: number) {
  for (let side = -1; side <= 1; side += 2) {
    const dx = side * 0.359 * r,
      dy = side * 0.213 * r
    for (const sign of [-1, 1]) {
      s.box(cream, dx, dy + r * 0.714 * sign, 0, 1.464 * r, 0.014, 0.008)
      s.box(cream, dx + r * 0.731 * sign, dy, 0, 0.014, 1.428 * r, 0.008)
      s.beam(
        cream,
        r * (0.731 * sign - 0.359),
        r * (0.714 * side - 0.213),
        0,
        r * (0.731 * sign + 0.359),
        r * (0.714 * side + 0.213),
        0,
        0.014,
      )
    }
  }
}

function teachingWall(s: Zone) {
  s.box(0x303738, 0, 1.419, 0, 12.773, 2.007, 0.086)
  s.box('steel', 0, 0.424, 0.069, 12.777, 0.03, 0.112)
  for (const side of [-1, 1]) {
    chalkCube(s.local(3.043 * side, 1.547, 0.054), 0.648)
    for (let i = 0; i < 4; i++) {
      const cy = 1.935 - i * 0.284
      for (let j = 0; j < 3; j++)
        s.box(
          i % 3 === 0 ? 0xe0b974 : 0xd6e0de,
          side * 5.019 + (j - 1) * 0.557,
          cy,
          0.046,
          0.327 + s.rand() * 0.212,
          0.015,
          0.004,
          0,
          0,
          (s.rand() - 0.5) * 0.08,
        )
    }
    s.text(
      side === 1 ? 'SCALE   1 / 12' : 'X      Y      Z',
      side * 4.991,
      0.773,
      0.049,
      1.422,
      0.179,
      cream,
      null,
      0,
      0,
      'mono',
    )
  }
  s.box('ink', 0, 1.431, 0.106, 3.016, 1.767, 0.127)
  s.box(0x18314b, 0, 1.431, 0.178, 2.922, 1.668, 0.027)
  s.text('3D PRINTING', -0.59, 1.56, 0.197, 1.363, 0.241)
  s.text('DESIGN    /    06', -0.655, 1.25, 0.197, 1.216, 0.134, 0x9ecfc5, null, 0, 0, 'mono')
  for (let i = 0; i < 30; i++) {
    const radius = 0.571 + 0.243 * Math.sin(0.162 * i + 0.878)
    s.box(i % 4 ? 0x8ad7bf : 0xc3e7e0, 0.76, 0.847 + i * 0.04, 0.195, radius, 0.016, 0.006)
  }
  for (const x of [-7.941, 7.941]) {
    const c = s.local(x, 0, 0.362)
    cabinet(c, 2.836, 0.843, 'white', 'ply')
    c.box(workshopBlue, 0, 1.631, -0.295, 2.814, 1.567, 0.079)
    for (let j = 0; j < 3; j++) {
      const y = 0.859 + 0.506 * j
      c.box('ply', 0, y, -0.087, 2.817, 0.058, 0.471)
      for (let col = 0; col < 5; col++) {
        const bx = (col - 2) * 0.493
        c.box(filament[(j * 2 + col) % 6], bx, y + 0.191, -0.024, 0.434, 0.322, 0.349)
        c.box('white', bx, y + 0.211, 0.158, 0.228, 0.112, 0.011)
        c.box('ink', bx, y + 0.233, 0.169, 0.141, 0.022, 0.008)
      }
    }
  }
}

function spool(s: Zone, color: number) {
  s.cyl(color, 0, 0.071, 0, 0.131, 0.102)
  for (const y of [0.016, 0.129]) s.cyl('ink', 0, y, 0, 0.151, 0.019)
  s.cyl(0x7f7970, 0, 0.141, 0, 0.044, 0.008)
  s.cyl('metal', 0, 0.146, 0, 0.026, 0.006)
}

function vase(s: Zone, tone: number, scale = 1) {
  const profile = [0.12, 0.151, 0.186, 0.183, 0.172, 0.159, 0.132, 0.097, 0.081, 0.082, 0.092, 0.099]
  for (let i = 0; i < profile.length; i++) {
    s.hex(tone, 0, (0.021 + i * 0.04) * scale, 0, profile[i] * scale, 0.041 * scale, i * 0.094)
  }
  s.hex(0x29484e, 0, 0.482 * scale, 0, 0.076 * scale, 0.007, 1.034)
}

// A non-interactive sculptural model resting in an open-frame 3D printer.
function printer(s: Zone, tone: number) {
  s.box('ink', 0, 0.082, 0, 1.127, 0.164, 0.919)
  s.box('steel', 0, 0.176, 0, 0.971, 0.037, 0.865)
  s.box(0x353d45, 0, 0.222, 0, 0.839, 0.056, 0.698)
  s.box('ice', 0, 0.251, 0, 0.789, 0.015, 0.646)
  vase(s.local(0, 0.26, 0), tone)
  for (const side of [-1, 1]) {
    for (const z of [-0.419, 0.419]) {
      s.box('metal', side * 0.524, 0.641, z, 0.069, 0.979, 0.068)
      s.box('steel', side * 0.524, 0.646, z + 0.037, 0.021, 0.931, 0.01)
    }
    s.box('ink', side * 0.524, 1.138, 0, 0.072, 0.067, 0.912)
    s.box('ink', 0, 1.138, side * 0.418, 1.024, 0.067, 0.067)
    s.pipe('steel', side * 0.461, 0.18, -0.369, side * 0.461, 1.127, -0.369, 0.017)
    s.pipe('steel', -0.477, 0.864, 0.059 * side, 0.477, 0.864, 0.059 * side, 0.018)
  }
  s.box('metal', 0, 0.86, 0, 0.204, 0.166, 0.171)
  s.cyl('brass', 0, 0.763, 0, 0.014, 0.047, 0.032)
  s.cyl('ink', 0, 0.855, 0.089, 0.061, 0.015, 0.061, right)
  s.cyl(tone, 0, 0.855, 0.099, 0.034, 0.009, 0.034, right)
  s.box('ice', 0, 1.094, -0.372, 0.888, 0.026, 0.036)
  s.box('metal', -0.249, 1.32, -0.314, 0.034, 0.379, 0.035)
  s.cyl(tone, -0.224, 1.401, -0.199, 0.207, 0.152, 0.207, right)
  for (const z of [-0.282, -0.123]) s.cyl('ink', -0.224, 1.401, z, 0.229, 0.023, 0.229, right)
  s.cyl('steel', -0.224, 1.401, -0.109, 0.047, 0.024, 0.047, right)
  const curve = [
    [-0.074, 1.535, -0.191],
    [0.104, 1.548, -0.145],
    [0.21, 1.38, -0.079],
    [0.199, 1.188, 0],
    [0, 0.939, 0],
  ]
  for (let i = 1; i < curve.length; i++) {
    const [x, y, z] = curve[i - 1],
      [u, v, w] = curve[i]
    s.pipe('white', x, y, z, u, v, w, 0.014)
  }
  s.box(0x1c7c9c, -0.19, 0.079, 0.462, 0.459, 0.112, 0.012)
  for (let i = 0; i < 3; i++) s.box(cream, -0.29 + i * 0.062, 0.081, 0.466, 0.048, 0.013, 0.007)
  s.cyl('steel', 0.164, 0.081, 0.467, 0.042, 0.039, 0.042, right)
}

function printBench(s: Zone) {
  trestle(s, 7.521, 1.146, 0.869, 'white', 'metal')
  s.box(workshopRed, 0, 1.572, -0.551, 7.476, 1.542, 0.069)
  for (const x of [-2.794, 2.794]) {
    printer(s.local(x, 0.87, 0), x < 0 ? 0x249e8a : 0xea7437)
    s.block(x, 0, 1.138, 0.918, 1.578, 0.869)
  }
  for (const h of [1.451, 1.97]) {
    s.box('ply', 0, h, -0.347, 3.617, 0.041, 0.393)
    for (let i = -4; i <= 4; i++)
      spool(s.local(i * 0.376, h + 0.021, -0.293), filament[(i + (h > 1.7 ? 4 : 7)) % 6])
  }
  for (let i = 0; i < 4; i++) spool(s.local(i * 0.319 - 0.199, 0.87, 0.109), filament[i])
  s.site('case', -1.271, 0.871, 0.231)
}

function labStool(s: Zone, tone: Surface) {
  s.shade(0, 0, 0.858, 0.79, 0.024, 0.582)
  s.block(0, 0, 0.459, 0.459, 0.49)
  s.cyl('metal', 0, 0.249, 0, 0.046, 0.392)
  s.cyl(tone, 0, 0.465, 0, 0.244, 0.07)
  s.cyl('steel', 0, 0.187, 0, 0.157, 0.021)
  s.cyl('metal', 0, 0.038, 0, 0.233, 0.048, 0.152)
}

function mat(s: Zone) {
  s.box(0x3b9783, 0, 0.005, 0, 1.283, 0.01, 0.884)
  const grid = s.detail(9)
  for (let i = -5; i <= 5; i++) grid.box(0x81bd9f, 0.115 * i, 0.012, 0, 0.003, 0.003, 0.765)
  for (let j = -3; j <= 3; j++) grid.box(0x81bd9f, 0, 0.012, 0.115 * j, 1.17, 0.003, 0.003)
}

function penCup(s: Zone) {
  s.cyl('steel', 0, 0.08, 0, 0.072, 0.16, 0.073)
  for (let i = 0; i < 6; i++)
    s.cyl(
      filament[i],
      0.044 * Math.cos(i),
      0.169,
      0.051 * Math.sin(i),
      0.011,
      0.214,
      0.011,
      0.119 * Math.sin(i),
      0.21 * Math.cos(i),
    )
}

function lessonDesk(s: Zone, lesson: number) {
  trestle(s, 3.643, 1.526, 0.797, 'white', 'steel')
  for (const sign of [-1, 1]) {
    mat(s.local(0.803 * sign, 0.798, 0))
    if (lesson !== 0 || sign === -1)
      labStool(s.local(sign * 0.954, 0, 1.059), sign < 0 ? graphite : workshopBlue)
    labStool(s.local(sign * 0.852, 0, -0.964), graphite)
  }
  penCup(s.local(-1.61, 0.798, -0.303))
  bookPile(s.local(-1.043, 0.816, 0.124))
  if (lesson === 0) {
    s.site('folder', 0.956, 0.815, 0.399)
    for (let i = 0; i < 3; i++)
      s.box(filament[i], 0.459, 0.821, 0.258 + i * 0.07, 0.236, 0.012, 0.017, -0.071)
  } else if (lesson === 1) {
    for (let i = 0; i < 3; i++)
      vase(s.local(0.451 + i * 0.354, 0.815, 0.027), filament[i + 1], 0.694 + i * 0.197)
  } else {
    spool(s.local(0.477, 0.815, 0.081), filament[lesson])
    const print = s.local(0.937, 0.815, 0.065, 0.207)
    for (let i = 0; i < 9; i++)
      print.box(lesson === 2 ? 0xee7224 : 0x4a86cb, 0, 0.02 + 0.04 * i, 0, 0.274, 0.039, 0.274, i * 0.123)
  }
}

function supplies(s: Zone) {
  for (const x of [-2.837, 0, 2.837]) cabinet(s.local(x, 0, 0), 2.787, 0.931, 0xe8e7e5, 'ply')
  s.site('drawer', 2.771, 0.934, 0.072)
  s.box(workshopRed, 0, 1.769, -0.321, 8.392, 1.358, 0.059)
  const pegs = s.detail(10)
  for (let i = -19; i <= 19; i++)
    for (let j = -3; j <= 3; j++)
      pegs.box(0x81251f, i * 0.213, 1.763 + j * 0.179, -0.287, 0.026, 0.026, 0.012)
  for (const x of [-2.703, 2.701]) {
    for (const y of [1.471, 1.977]) {
      s.box('steel', x, y, -0.161, 2.336, 0.037, 0.286)
      for (let j = -2; j <= 2; j++) {
        const bx = x + j * 0.432
        s.box(filament[(j + (x < 0 ? 2 : 4)) % 6], bx, y + 0.136, -0.149, 0.391, 0.253, 0.274)
        s.box('white', bx, y + 0.168, -0.006, 0.184, 0.065, 0.018)
      }
    }
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.366
    s.cyl('steel', x, 1.953, -0.231, 0.03, 0.157, 0.03, right)
    s.cyl(filament[(i + 3) % 6], x, 1.894, -0.203, 0.144, 0.117, 0.144, right)
    s.cyl(0xe9d8bd, x, 1.894, -0.142, 0.066, 0.009, 0.066, right)
    s.cyl(workshopRed, x, 1.894, -0.134, 0.051, 0.011, 0.051, right)
  }
  for (const x of [-3.761, -1.814, 1.573]) bookPile(s.local(x, 0.932, 0))
  for (const x of [-2.391, -0.634, -0.342, -0.052]) penCup(s.local(x, 0.933, 0.083))
}

function chessman(s: Zone, tone: number, kind: string) {
  s.cyl(tone, 0, 0.021, 0, 0.098, 0.042, 0.087)
  s.cyl(tone, 0, 0.091, 0, 0.079, 0.119, 0.044)
  s.cyl(tone, 0, 0.156, 0, 0.07, 0.027, 0.068)
  if (kind === 'p') {
    s.oval(tone, 0, 0.205, 0, 0.118, 0.118, 0.118)
    return
  }
  s.cyl(tone, 0, 0.194, 0, 0.05, 0.079, 0.076)
  if (kind === 'r') {
    s.cyl(tone, 0, 0.239, 0, 0.085, 0.035)
    for (let j = 0; j < 4; j++) s.local(0, 0, 0, j * right).box(tone, 0.057, 0.271, 0, 0.042, 0.045, 0.058)
  } else if (kind === 'n') {
    s.prism(tone, 0, 0.294, 0, 0.134, 0.175, 0.068, right, 0, -0.331)
    s.box(tone, 0, 0.313, 0.068, 0.075, 0.059, 0.113, 0, 0.418)
  } else if (kind === 'q') {
    s.cyl(tone, 0, 0.265, 0, 0.034, 0.104, 0.097)
    s.oval(tone, 0, 0.336, 0, 0.073, 0.078, 0.073)
  } else {
    s.cyl(tone, 0, 0.273, 0, 0.043, 0.086, 0.077)
    s.box(tone, 0, 0.365, 0, 0.029, 0.122, 0.038)
    s.box(tone, 0, 0.379, 0, 0.091, 0.024, 0.038)
  }
}

function chessTable(s: Zone) {
  trestle(s, 3.609, 2.301, 0.736, 'ply', 'metal')
  s.box('walnut', 0, 0.764, 0, 2.222, 0.054, 2.222)
  const game = [
    'r..q..k.',
    'p.p..p.p',
    '..n.p.p.',
    '.p......',
    '...P.P..',
    '..P...N.',
    'P....PPP',
    '...Q..KR',
  ]
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 8; i++) {
      const piece = game[j][i]
      const x = (i - 3.5) * 0.264,
        z = (j - 3.5) * 0.264
      s.box((i + j) % 2 ? 0x2f4f5e : cream, x, 0.798, z, 0.264, 0.017, 0.264)
      if (piece !== '.') {
        const upper = piece.toUpperCase() === piece
        chessman(s.local(x, 0.809, z, upper ? turn : 0), upper ? 0x245bd2 : 0xed721e, piece.toLowerCase())
      }
    }
  for (const sign of [-1, 1]) {
    loungeChair(s.local(0, 0, 1.793 * sign, sign === 1 ? turn : 0), 0x2e4665)
    bookPile(s.local(1.457 * sign, 0.741, -0.621 * sign))
  }
  const clock = s.local(1.433, 0.739, 0, -right)
  clock.box(workshopRed, 0, 0.131, 0, 0.503, 0.262, 0.151)
  for (const sign of [-1, 1]) {
    clock.box(cream, sign * 0.121, 0.139, 0.083, 0.218, 0.134, 0.009)
    clock.text(
      sign < 0 ? '05:27' : '03:14',
      sign * 0.121,
      0.132,
      0.092,
      0.197,
      0.083,
      slate,
      null,
      0,
      0,
      'mono',
    )
    clock.cyl('metal', sign * 0.141, 0.282, 0, 0.059, 0.052)
  }
}

function robotics(s: Zone) {
  const arm = 0xf58a21
  trestle(s, 4.245, 2.16, 0.824, 'white', 'metal')
  s.block(-0.055, 0, 2.627, 1.024, 1.844, 0.824)
  s.site('tote', 1.46, 0.826, 0.689)
  const rig = s.local(-0.793, 0.824, 0, -0.189)
  rig.cyl('metal', 0, 0.082, 0, 0.381, 0.164, 0.354)
  rig.cyl(arm, 0, 0.293, 0, 0.292, 0.309, 0.194)
  rig.box(arm, 0, 0.466, 0, 0.335, 0.238, 0.392)
  const points = [
    [0, 0.491],
    [-0.294, 1.446],
    [0.746, 1.697],
    [1.353, 1.33],
    [1.386, 0.876],
  ]
  for (const [i, [x, y]] of points.entries()) {
    const r = 0.188 - i * 0.026
    if (i > 0) {
      const [px, py] = points[i - 1]
      rig.beam(i === 4 ? 'steel' : arm, px, py, 0, x, y, 0, r * 1.805, r * 1.578)
      rig.pipe('metal', px, py, -0.14, x, y, -0.14, 0.026)
    }
    rig.cyl(arm, x, y, 0, r, r * 2.393, r, right)
    for (const sign of [-1, 1]) {
      rig.cyl('metal', x, y, sign * r * 1.237, r * 0.811, 0.041, r * 0.811, right)
      rig.cyl('steel', x, y, sign * r * 1.354, r * 0.417, 0.041, r * 0.417, right)
    }
  }
  rig.box('metal', 1.386, 0.758, 0, 0.348, 0.106, 0.128)
  for (const sign of [-1, 1]) rig.box('steel', 1.386 + sign * 0.131, 0.603, 0, 0.049, 0.251, 0.124)
  rig.box(0x2c9995, 1.386, 0.566, 0, 0.214, 0.214, 0.214)
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 3 - j; k++) {
      s.box(
        filament[(j + k) % 6],
        0.537 + 0.217 * k + 0.104 * j,
        0.932 + 0.216 * j,
        -0.557,
        0.211,
        0.211,
        0.211,
      )
    }
  }
  s.box('ink', -1.512, 0.914, 0.723, 0.598, 0.174, 0.427, 0, 0.097)
  s.box(0x486f82, -1.512, 1.007, 0.713, 0.504, 0.021, 0.32, 0, 0.097)
  for (let j = 0; j < 5; j++)
    s.box(j === 0 ? lemon : 0x88becc, -1.676 + j * 0.083, 1.028, 0.671, 0.061, 0.016, 0.062, 0, 0.097)
}

// Suspended geometric mobiles identify the two demonstration tables.
function wireMobile(s: Zone, tone: number) {
  const r = 0.741
  s.pipe('steel', 0, 0.72, 0, 0, 1.035, 0, 0.009)
  for (let i = 0; i < 6; i++) {
    const edge = s.local(0, 0, 0, (i * turn) / 3)
    edge.pipe(tone, 0, 0, r, r * 0.866, 0, r * 0.5, 0.021)
    edge.pipe(tone, 0, 0, r, 0, 0.72, 0, 0.022)
    edge.pipe(tone, 0, 0, r, 0, -0.72, 0, 0.022)
    edge.oval(tone, 0, 0, r, 0.087, 0.087, 0.087)
  }
}

function soundLab(s: Zone) {
  trestle(s, 2.282, 0.804, 0.704, 'ply', workshopRed)
  s.site('radio', -0.419, 0.706, 0.097, -0.072)
  s.loose('cube', 0.088, 0.705, 0.203, -0.116)
  const amp = s.local(0.616, 0.705, -0.088, -0.087)
  amp.box(graphite, 0, 0.143, 0, 0.572, 0.286, 0.326)
  amp.box(0x1d4043, -0.076, 0.15, 0.163, 0.362, 0.157, 0.011)
  const face = amp.detail(11)
  for (let i = 0; i < 14; i++) {
    const y = (j: number) => 0.151 + 0.048 * Math.sin(j * 0.859)
    face.beam(
      { base: 'light', tint: 0x75cca8 },
      -0.231 + 0.022 * i,
      y(i),
      0.17,
      -0.209 + 0.022 * i,
      y(i + 1),
      0.17,
      0.009,
      0.006,
    )
  }
  for (const y of [0.082, 0.202]) {
    amp.cyl('steel', 0.193, y, 0.183, 0.044, 0.044, 0.044, right)
    amp.box(cream, 0.194, y + 0.021, 0.207, 0.006, 0.034, 0.005)
  }
  amp.pipe(workshopRed, 0.191, 0.013, 0.184, 0.159, 0.013, 0.357, 0.009)
  amp.pipe(workshopRed, 0.159, 0.013, 0.357, -0.225, 0.013, 0.362, 0.009)
  amp.pipe(workshopRed, -0.225, 0.013, 0.362, -0.231, 0.071, 0.182, 0.009)
}

function pieces(s: Zone) {
  trestle(s, 1.986, 0.865, 0.894, 'white', workshopBlue)
  s.box(workshopBlue, 0, 0.526, 0.399, 1.683, 0.341, 0.019)
  s.text('CHESS CLUB', 0, 0.529, 0.414, 1.315, 0.155, cream)
  s.site('carton', 0.454, 0.896, 0.103, -0.038)
  s.loose('parcel', -0.678, 0.895, 0.104, 0.09)
  const sample = s.local(-0.123, 0.895, -0.059)
  sample.box('walnut', 0, 0.021, 0, 0.433, 0.042, 0.427)
  for (const side of [-1, 1]) {
    sample.box('ply', side * 0.101, 0.044, side * 0.101, 0.202, 0.006, 0.202)
    const piece = sample.local(side * 0.101, 0.048, side * 0.101)
    const tone = side === 1 ? workshopRed : workshopBlue
    piece.cyl(tone, 0, 0.018, 0, 0.085, 0.036, 0.079)
    piece.cyl(tone, 0, 0.094, 0, 0.069, 0.127, 0.026)
    piece.cyl(tone, 0, 0.169, 0, 0.055, 0.022)
    piece.oval(tone, 0, 0.222, 0, 0.115, 0.115, 0.115)
  }
}

export function american(s: Zone) {
  workshopShell(s)
  teachingWall(s.local(0, 0, -11.634))
  printBench(s.local(-9.121, 0, -6.618, right))
  supplies(s.local(-9.323, 0, 6.263, right))
  const mural = s.local(-9.699, 0, -0.144, right)
  mural.box(workshopBlue, 0, 1.461, 0, 4.148, 1.964, 0.05)
  for (let j = 0; j < 6; j++) mural.box(workshopRed, (j - 2.5) * 0.699, 0.352, 0.019, 0.464, 0.219, 0.045)
  mural.text('MAKE', 0, 1.685, 0.034, 3.534, 1.116)
  mural.text('A L M A T Y', 0, 0.881, 0.034, 2.813, 0.261, lemon)
  for (let row = 0; row < 2; row++) {
    for (const side of [-1, 1]) {
      lessonDesk(s.local(side * 3.427, 0, -3.527 - row * 4.452), row * 2 + (side < 0 ? 1 : 0))
    }
  }
  for (const side of [-1, 1]) {
    const x = 3.906 * side
    s.floor('carpet', x, 5.94, 5.481, 6.094, 0.012)
    wireMobile(s.local(x, 2.944, 7.311, 0.35), side > 0 ? 0xffa02b : 0x31aac3)
    const reading = s.local(8.116, 0, side * 7.633, -right)
    loungeChair(reading.local(-1.217, 0, 0, 0.911), 0x485f77)
    loungeChair(reading.local(1.217, 0, 0, -0.941), 0xb53529)
    pedestal(reading, 0.524, 0.569, 'ply')
    bookPile(reading.local(0.114, 0.572, -0.046))
    potted(s, 8.879, 10.773 * side, 1.823)
    potted(s, 8.993, 3.712 * side, 1.573)
  }
  chessTable(s.local(-3.911, 0, 5.962, -0.124))
  robotics(s.local(3.891, 0, 5.963, 0.16))
  soundLab(s.local(-9.049, 0, -0.144, right))
  pieces(s.local(-4.217, 0, 10.893, turn))
}
