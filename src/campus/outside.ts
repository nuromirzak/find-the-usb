import { blueprint, type Drawing, type Surface, type Zone } from './kit.ts'
import { halfDepth, halfWidth, plot, pavement, pavementY } from './layout.ts'
import { planting, poles, cornerBed } from './boulevard.ts'

const right = Math.PI / 2
const roadY = -0.18
const asphalt = 0x555963
const sandstone: Surface = { base: 'stone', tint: 0xdad0be }
const cream = 0xf2eee2
const iron = 0x353d42
const windowBlue = 0x243f52
// All four street frames point away from the facade along local +Z. The
// sidewalk starts at 0, the carriageway runs between 9.6 and 20.4 m.
function paving(s: Zone, width: number, sideStreet: boolean) {
  const finish = s.detail(18)
  const road = s.local(0, roadY - pavementY, 0)
  const ledge = sideStreet ? width : width + 19.2
  s.box(sandstone, 0, -0.087, 4.8, ledge, 0.174, 9.6)
  s.box(0x9a9689, 0, -0.059, 9.538, ledge, 0.144, 0.167)
  s.box(0x9c9e96, 0, 0.003, 0.244, width, 0.009, 0.453)
  // Cast-iron grilles repeat along the paving, clear of the dropped kerb.
  for (let x = -width / 2 + 2.518; x < width / 2; x += 8.641) {
    if (Math.abs(x) < 3.56) continue
    finish.box(iron, x, 0.008, 9.179, 0.849, 0.012, 0.398)
    for (let k = -4; k <= 4; k++) finish.box(0x727971, x + k * 0.088, 0.018, 9.179, 0.031, 0.009, 0.377)
  }
  for (let z = 1; z <= 4; z++) finish.box(0x949182, 0, 0.004, z * 1.944, ledge, 0.009, 0.02)
  const slabs = Math.round(ledge / 2.43)
  for (let i = 1; i < slabs; i++)
    finish.box(0x9b998e, (i / slabs - 0.5) * ledge, 0.006, 4.829, 0.019, 0.006, 9.349)
  s.shade(0, 0.371, width * 1.62, 1.863, 0.014, 0.74)
  const farWidth = width + (sideStreet ? 19.2 : 40.8)
  s.box(0xbdb9b0, 0, -0.071, 21.797, farWidth, 0.142, 2.794)
  s.box(0x768347, 0, -0.121, 46.031, farWidth, 0.196, 45.664)
  if (!sideStreet) {
    for (const side of [-1, 1]) {
      // Continue the footway on the far corners. Kerbs stop before the two
      // through lanes, so a car can clear the crossing in either direction.
      const continuation = s.local(side * (farWidth / 2 + 29), 0, 0)
      continuation.box(0xbdb9b0, 0, -0.071, 21.797, 58, 0.142, 2.794)
      continuation.box(0x768347, 0, -0.121, 46.031, 58, 0.196, 45.664)
      continuation.box(0xe6e1ce, 0, roadY - pavementY + 0.009, 20.045, 58, 0.014, 0.127)
      road.box(0xbcbdb9, side * (width / 2 + 47), 0.012, 15, 53, 0.017, 0.084)
      for (let j = 0; j < 9; j++)
        for (const z of [12.175, 17.825])
          road.box(0xc3c1b2, side * (width / 2 + 22.76 + j * 5.8), 0.011, z, 2.467, 0.017, 0.104)
    }
  }
  road.box(0xe6e1ce, 0, 0.009, 9.961, ledge, 0.014, 0.127)
  road.box(0xe6e1ce, 0, 0.009, 20.045, ledge, 0.014, 0.127)
  for (const side of [-1, 1]) {
    road.box(0xeee6c8, side * (ledge + 5) * 0.25, 0.01, 15 + side * 0.093, (ledge - 5) * 0.5, 0.015, 0.084)
    for (let i = 0; i < ledge / 2 - 5; i += 5.8) {
      for (const z of [12.175, 17.825]) road.box(0xc3c1b2, side * (5 + i), 0.011, z, 2.467, 0.017, 0.104)
    }
  }
  for (let j = -5; j <= 5; j++)
    road.box(j % 2 ? 0xf4f1e2 : 0xe2bc5c, 0, 0.012, 15 + j * 0.902, 4.591, 0.017, 0.434)
  for (const x of [-2.972, 2.972]) road.box(cream, x, 0.011, 15 + Math.sign(x) * 2.741, 0.286, 0.015, 4.743)
}

// The red uprights and ivory rails follow the open roadside barriers on
// the Almaty Towers frontage. Only the long runs own the four corner posts.
function curbRail(s: Zone, half: number) {
  const setback = pavement - 0.196
  const fence = s.local(0, 0, setback)
  const red = 0xa42f23
  const w = half + setback
  const bays = 2 * Math.ceil(w / 2.529)
  const posts = fence.detail(28)
  const joints = posts.detail(11)
  const corner = half === halfWidth
  fence.block(0, 0, w * 2 + 0.1, 0.123, 0.948)
  for (const h of [0.563, 0.896]) {
    fence.pipe(0xe1d9c5, -w, h, 0, w, h, 0, 0.044)
  }
  for (let j = corner ? 0 : 1; j <= (corner ? bays : bays - 1); j++) {
    const x = (j / bays - 0.5) * w * 2
    fence.box(red, x, 0.464, 0, 0.087, 0.918, 0.092)
    fence.box(iron, x, 0.051, 0, 0.137, 0.086, 0.146)
    for (const h of [0.563, 0.896]) {
      posts.hex(red, x, h, 0, 0.061, 0.216, 0, 0, right)
      joints.box(0x953124, x, h, -0.051, 0.092, 0.093, 0.025)
    }
    joints.box('steel', x, 0.092, -0.061, 0.057, 0.026, 0.012)
    joints.shade(x, -0.013, 0.498, 0.353, 0.019, 0.735)
  }
  for (const sign of [-1, 1]) {
    // Reflectors mark the shallow returns at the two intersections.
    if (!corner) continue
    const end = fence.local(sign * w, 0, 0)
    for (const h of [0.563, 0.896]) end.hex(red, 0, h, -0.036, 0.061, 0.193, 0, right)
    end.box(0xf2c15f, 0, 0.741, -0.056, 0.078, 0.125, 0.022)
  }
}

function streetlight(s: Zone, walkable = false) {
  if (walkable) s.block(0, 0, 0.259, 0.253, 5.586)
  s.cyl(iron, 0, 0.249, 0, 0.146, 0.499, 0.102)
  s.cyl(0x727a7c, 0, 2.934, 0, 0.082, 5.37, 0.056)
  for (const side of [-1, 1]) {
    s.pipe(iron, 0, 5.395, 0, side * 0.966, 6.104, 0, 0.043)
    s.pipe(iron, side * 0.965, 6.104, 0, side * 1.395, 6.184, 0, 0.038)
    s.box(iron, side * 1.586, 6.185, 0, 0.639, 0.122, 0.23)
    s.box('light', side * 1.586, 6.116, 0, 0.573, 0.023, 0.158)
  }
  s.shade(0, 0, 1.438, 1.299, 0.019, 0.579)
}

function seat(s: Zone, walkable = false) {
  if (walkable) {
    s.block(0, 0, 2.11, 0.457, 0.487)
    s.block(0, -0.251, 2.11, 0.155, 0.441, 0.459)
  }
  s.shade(0, 0, 3.166, 1.172, 0.02, 0.723)
  for (const x of [-0.793, 0.793]) {
    s.box(iron, x, 0.224, 0, 0.107, 0.439, 0.486)
    s.beam(iron, x, 0.366, -0.151, x, 0.92, -0.34, 0.041)
  }
  for (let i = 0; i < 3; i++) {
    s.box('oak', 0, 0.455, (i - 1) * 0.153, 2.093, 0.061, 0.129)
    s.box('oak', 0, 0.618 + i * 0.116, -0.206 - i * 0.039, 2.093, 0.095, 0.046, 0, -0.329)
  }
}

function crossing(s: Zone, walkable = false) {
  if (walkable) {
    s.block(0, 0, 0.112, 0.112, 2.685)
    s.block(0, 0.014, 0.893, 0.113, 0.891, 1.892)
  }
  s.cyl(0x747b7b, 0, 0.955, 0, 0.045, 1.902)
  s.box(0xced63f, 0, 2.338, 0, 0.891, 0.891, 0.058)
  s.box(0x13517e, 0, 2.338, 0.034, 0.758, 0.758, 0.019)
  s.prism(cream, 0, 2.338, 0.049, 0.687, 0.611, 0.012)
  const icon = s.detail(16)
  icon.cyl(0x293136, 0, 2.425, 0.063, 0.046, 0.016, 0.046, right)
  icon.beam(iron, 0, 2.371, 0.067, -0.023, 2.231, 0.067, 0.048)
  icon.beam(iron, -0.024, 2.227, 0.067, 0.064, 2.12, 0.067, 0.033)
  icon.beam(iron, -0.024, 2.227, 0.067, -0.106, 2.133, 0.067, 0.035)
}

// A gentle bend in the edge stones marks the two side streets. The zebra
// crossing sits outside the path of through traffic on the avenue.
function corner(s: Zone, sign: number) {
  const edge = sign * (halfWidth + 8.196)
  const road = s.local(sign * (halfWidth + 15), roadY - pavementY, 5.783)
  for (let i = -5; i <= 5; i++) road.box(i % 2 ? cream : 0xe7bb55, i * 0.897, 0.012, 0, 0.413, 0.019, 3.791)
  road.box(cream, sign * 2.642, 0.011, -2.436, 4.827, 0.021, 0.214)
  crossing(s.local(edge, 0, 4.089, Math.PI + sign * 0.76), true)
  const planter = s.local(sign * cornerBed.x, 0, cornerBed.z)
  // Four overlapping bounds approximate the circular planter without
  // catching a shoulder on an invisible square corner.
  for (let i = 0; i < 4; i++) planter.block(0, 0, 3.577, 1.432, 0.971, 0, (i * Math.PI) / 4)
  planter.block(0, 0, 1.714, 1.714, 1.803)
  planter.shade(0, 0, 6.222, 5.042, 0.013, 0.721)
  planter.cyl(0xb6aa91, 0, 0.29, 0, 1.733, 0.56, 1.894)
  planter.cyl(0x736346, 0, 0.581, 0, 1.778, 0.054)
  planter.cyl(0xc1bcae, 0, 0.552, 0, 1.944, 0.085)
  planter.cyl(0x75654f, 0, 0.605, 0, 1.762, 0.056)
  planter.cyl(iron, 0, 0.084, 0, 1.807, 0.063)
  planter.cyl(0xbb9a66, 0, 0.145, 0, 1.801, 0.041)
  const post = s.local(edge, 0, 8.157, sign * 0.621)
  post.block(0, 0, 0.154, 0.154, 2.031)
  post.block(0, 0, 2.493, 0.115, 0.631, 1.815)
  // Stop at the bottom of the two-sided sign, below the Latin lettering.
  post.cyl(iron, 0, 0.915, 0, 0.074, 1.821)
  post.cyl(0x808987, 0, 1.786, 0, 0.087, 0.056)
  post.box(0x144a6d, 0, 2.131, 0, 2.478, 0.63, 0.079)
  for (const side of [-1, 1]) {
    post.box(cream, 0, 2.419, 0.043 * side, 2.438, 0.031, 0.021)
    post.box(cream, 0, 1.847, 0.043 * side, 2.438, 0.031, 0.021)
    post.text('БАЙЗАҚОВ', 0, 2.228, 0.052 * side, 1.987, 0.215, cream, null, side > 0 ? 0 : Math.PI)
    post.text(
      'BAIZAKOV',
      0,
      1.976,
      0.052 * side,
      1.627,
      0.134,
      cream,
      null,
      side > 0 ? 0 : Math.PI,
      0,
      'mono',
    )
  }
  const far = s.local(sign * (halfWidth + 26.47), 0, 6.619)
  far.box(0xaeaa99, 0, 0.239, 0, 5.683, 0.487, 1.711)
  for (let i = -3; i <= 3; i++) {
    far.hex(i % 2 ? 0x485e3d : 0x58763c, i * 0.741, 0.903, -0.273, 0.638, 1.042, i * 0.237, 0.085)
    far.hex(i % 2 ? 0x7a903f : 0xa86532, i * 0.741, 0.861, 0.383, 0.563, 0.691, i * 0.311, 0.124)
  }
  seat(far.local(0, 0, 1.543))
}

function benchGarden(s: Zone) {
  s.block(0, 0, 5.96, 2.121, 0.519)
  s.block(0, 0, 5.569, 1.566, 0.473, 0.519)
  s.block(0, 0, 0.734, 0.721, 2.473, 0.874)
  s.shade(0, 0, 7.948, 3.295, 0.018, 0.505)
  s.box(0x908a80, 0, 0.246, 0, 5.892, 0.475, 2.061)
  s.box(0xbdb6a5, 0, 0.481, 0, 5.952, 0.057, 2.112)
  s.box(0x76674b, 0, 0.506, 0, 5.76, 0.037, 1.915)
  for (const side of [-1, 1]) {
    seat(s.local(1.416 * side, 0, -1.415, Math.PI), true)
    const fallen = s.detail(9)
    for (let j = 0; j < 11; j++) {
      const x = (0.137 + s.rand() * 3.086) * side
      fallen.prism(
        j % 2 ? 0x93502c : 0xba8436,
        x,
        0.022,
        -(1.063 + s.rand() * 1.939),
        0.059 + s.rand() * 0.096,
        0.138,
        0.009,
        s.rand() * 5.6,
        -right,
      )
    }
  }
}

// The front bumper faces +Z. Local y=0 is the tyre contact plane.
export function saloon(s: Zone, tone: number, taxi = false) {
  const glass = 0x284458,
    tyre = 0x23262b
  s.shade(0, 0, 3.18, 6.565, 0.016, 0.934)
  s.shade(0.358, -0.26, 3.795, 6.383, 0.014, 0.547)
  s.soft(tone, 0, 0.607, 0, 1.827, 0.632, 4.335)
  s.box(tyre, 0, 0.337, 0, 1.823, 0.161, 3.945)
  s.box(glass, 0, 1.142, -0.179, 1.646, 0.538, 1.971)
  for (const side of [-1, 1]) {
    s.prism(glass, 0, 1.157, side * 0.961 - 0.18, 1.283, 0.499, 1.648, right)
    s.box(tone, 0, 1.153, side * 1.276 - 0.18, 1.717, 0.79, 0.052, 0, -side * 0.924)
    s.box(0x365368, 0, 1.153, side * 1.304 - 0.18, 1.571, 0.748, 0.057, 0, -side * 0.924)
    s.box(tyre, side * 0.829, 1.151, -0.079, 0.041, 0.529, 0.106)
    s.box(tone, side * 0.877, 0.933, -0.182, 0.064, 0.054, 2.919)
    s.box(tyre, side * 0.949, 1.039, 0.805, 0.244, 0.113, 0.171)
    const trim = s.detail(14)
    trim.box(iron, side * 0.915, 0.637, -0.086, 0.009, 0.514, 0.02)
    trim.box(0x9d9d93, side * 0.917, 0.793, -0.868, 0.015, 0.035, 0.166)
    trim.box(0x9d9d93, side * 0.917, 0.793, 0.091, 0.015, 0.035, 0.166)
    trim.beam(tone, side * 0.829, 0.91, -1.679, side * 0.829, 1.427, -1.116, 0.053)
    trim.beam(tone, side * 0.829, 0.91, 1.418, side * 0.829, 1.416, 0.772, 0.048)
    s.box('light', side * 0.594, 0.728, 2.169, 0.493, 0.128, 0.039)
    s.box(0xaa2f23, side * 0.628, 0.741, -2.169, 0.49, 0.142, 0.041)
    s.box(0x919fa8, side * 0.881, 0.896, -0.138, 0.061, 0.029, 2.956)
    s.box(0x1f303a, side * 0.916, 0.389, -0.042, 0.021, 0.083, 2.283)
    trim.box(0x7c8f9d, side * 0.823, 1.304, 0.304, 0.031, 0.087, 0.637)
    trim.box(0x7c8f9d, side * 0.823, 1.304, -0.686, 0.031, 0.087, 0.913)
    trim.box(0x293136, side * 0.905, 0.648, 1.942, 0.023, 0.089, 0.246)
    for (const z of [-1.396, 1.344]) {
      s.cyl(tyre, side * 0.849, 0.325, z, 0.328, 0.228, 0.328, 0, right)
      s.cyl(0xc0c1bd, side * 0.967, 0.325, z, 0.19, 0.024, 0.19, 0, right)
      s.detail(14).cyl(0x737882, side * 0.986, 0.325, z, 0.096, 0.015, 0.096, 0, right)
    }
  }
  s.soft(tone, 0, 1.428, -0.177, 1.629, 0.116, 2.073)
  s.box(tyre, 0, 0.604, 2.171, 0.792, 0.228, 0.027)
  s.box(cream, 0, 0.59, -2.173, 0.42, 0.112, 0.026)
  s.box(0xc9c7bc, 0, 0.417, 2.151, 0.619, 0.127, 0.051)
  s.box(0x2a3338, 0, 0.393, -2.157, 1.615, 0.107, 0.045)
  if (!taxi) return
  s.box(0xf6ac18, 0, 1.585, 0.039, 0.665, 0.205, 0.224)
  for (const side of [-1, 1]) {
    s.box(0xf3aa13, side * 0.92, 0.731, -0.153, 0.026, 0.313, 2.084)
    for (let j = -2; j <= 2; j++)
      s.box(iron, side * 0.94, 0.734 + (j % 2) * 0.064, -0.217 + j * 0.127, 0.019, 0.105, 0.115)
    s.text('TAXI', 0, 1.587, 0.039 + 0.119 * side, 0.525, 0.162, iron, null, side > 0 ? 0 : Math.PI)
  }
}

export function bus(s: Zone) {
  const jade = 0x187659
  s.shade(0, 0, 5.085, 13.63, 0.018, 0.797)
  s.soft(jade, 0, 1.446, 0, 2.466, 2.169, 10.793)
  s.box(windowBlue, 0, 1.958, 0, 2.48, 1.158, 10.826)
  s.box(cream, 0, 2.657, 0, 2.451, 0.191, 10.798)
  s.box(0xa5aaab, 0, 2.89, -1.833, 1.51, 0.296, 3.731)
  s.box(0x1c3131, 0, 2.383, 5.415, 2.405, 0.364, 0.047)
  s.text('34   /   ALMATY', 0, 2.378, 5.449, 2.129, 0.299, 0xedb741)
  for (const sign of [-1, 1]) {
    s.box(cream, sign * 1.243, 1.231, 0, 0.029, 0.171, 10.445)
    for (let j = -4; j <= 4; j++) s.box(iron, sign * 1.247, 1.97, j * 1.132, 0.037, 1.158, 0.077)
    for (const z of [-3.511, 3.207]) {
      s.cyl(0x202329, sign * 1.156, 0.515, z, 0.518, 0.224, 0.518, 0, right)
      s.cyl(0xa5a8ac, sign * 1.276, 0.515, z, 0.298, 0.027, 0.298, 0, right)
    }
    s.box('light', sign * 0.936, 0.812, 5.39, 0.352, 0.135, 0.067)
    s.box(0xaa2f23, sign * 0.965, 0.789, -5.396, 0.292, 0.224, 0.058)
    s.box(0x3f9883, sign * 1.234, 0.698, 0, 0.032, 0.062, 10.368)
    s.box(0x1a2429, sign * 1.251, 2.271, 2.224, 0.042, 0.373, 1.364)
    for (let i = -4; i <= 4; i++) {
      s.box({ base: 'light', tint: 0xe1ac45 }, sign * 1.276, 2.252, 2.224 + i * 0.105, 0.036, 0.108, 0.066)
    }
    for (let i = -2; i <= 1; i++) {
      s.box(0x96b4ab, sign * 1.246, 2.377, -1.139 + i * 1.132, 0.022, 0.04, 0.998)
    }
  }
  for (const z of [0.278, 4.441]) s.box(0x223744, 1.271, 1.451, z, 0.042, 2.137, 1.112)
}

function shelter(s: Zone) {
  s.box(0x255254, 0, 2.819, 0, 5.493, 0.174, 2.092)
  s.box('light', 0, 2.724, 0.147, 4.884, 0.017, 0.11)
  s.box('glass', 0, 1.471, -0.814, 4.884, 2.541, 0.048)
  s.box(0x284540, 0, 0.401, -0.825, 4.897, 0.084, 0.089)
  for (const x of [-2.446, 0, 2.446]) s.box(0x22483f, x, 1.389, -0.83, 0.082, 2.781, 0.075)
  s.box(0x185a58, 1.953, 1.591, -0.795, 0.899, 1.423, 0.149)
  s.text('34', 1.953, 1.864, -0.882, 0.612, 0.612, cream, null, Math.PI)
  s.text('ALMATY', 1.953, 1.361, -0.881, 0.767, 0.216, cream, null, Math.PI)
  seat(s.local(-0.669, 0, -0.194))
}

// Warm stone ribbons and projecting teal stair cores take their material
// cues from the towers. The retail bays are invented for this street.
function backdrop(s: Zone, w: number, floors: number, tone: number) {
  const height = 3.146 * floors + 0.65
  const teal = floors === 5 ? 0x1f6973 : 0x406573
  const parapet = 0x8e9089
  s.box(tone, 0, height / 2, 0, w, height, 10.462)
  s.box(parapet, 0, height, 0, w + 0.331, 0.267, 10.797)
  s.box(tone, 0, height + 0.212, 0, w + 0.246, 0.243, 10.654)
  s.box(0x8d9391, 0.186 * w, height + 0.788, -0.769, w * 0.246, 1.634, 4.51)
  s.box(0x59595a, 0.186 * w, height + 1.611, -0.769, w * 0.246 + 0.326, 0.176, 4.749)
  for (const x of [-0.24, -0.14]) {
    s.box(0x677375, x * w, height + 0.996, 0.76, 1.56, 1.47, 2.217)
    s.cyl(parapet, x * w, height + 1.82, 0.76, 0.663, 0.193)
  }
  const bays = Math.floor(w / 2.254)
  const pitch = (w - 0.706) / bays
  const detail = s.detail(42)
  for (let row = 0; row < floors; row++) {
    const y = 1.638 + row * 3.146
    s.box(teal, 0, y, -5.287, w - 0.546, 2.014, 0.181)
    s.box(0x869a9c, 0, y + 0.613, -5.411, w - 0.449, 0.064, 0.091)
    s.box(parapet, 0, y - 1.024, -5.376, w - 0.377, 0.101, 0.336)
    for (const end of [-1, 1]) {
      s.box(teal, w * 0.5 * end, y, 0, 0.143, 1.937, 8.839)
      s.box(parapet, (w * 0.5 + 0.073) * end, y - 0.999, 0, 0.168, 0.122, 8.987)
    }
    for (let i = 0; i < bays; i++) {
      const x = (i - (bays - 1) * 0.5) * pitch
      const occupied = (i * 7 + row * 11 + floors * 3) % 13
      if (occupied < 3) {
        const glow: Surface = { base: 'light', tint: occupied === 1 ? 0xf1c088 : 0xb9ab8d }
        s.box(glow, x, y - 0.142, -5.391, pitch - 0.281, 1.472, 0.025)
      } else if (occupied < 8) s.box(0x364f5b, x, y + 0.172, -5.389, pitch - 0.28, 1.586, 0.023)
      detail.box(0x718386, x, y - 0.118, -5.43, 0.067, 1.527, 0.096)
      if (i === bays - 1) continue
      s.box(tone, x + 0.5 * pitch, y, -5.398, 0.257, 2.341, 0.287)
    }
  }
  for (let i = -2; i <= 2; i++)
    s.box(tone, w * 0.5 + 0.097, height * 0.5, i * 1.821, 0.177, height * 0.958, 0.329)
  const stair = s.local(w * 0.235, 0, -5.621)
  stair.box(teal, 0, 0.516 * height, 0, 2.719, 1.047 * height, 1.531)
  stair.box(0x788991, 0, height * 1.044, 0, 2.849, 0.168, 1.664)
  for (let i = 0; i <= floors * 2; i++) {
    const shade = i % 2 ? 0x99b3b4 : 0x3b6b72
    stair.box(shade, 0, i * 1.571 + 0.49, -0.767, 2.697, 0.134, 0.124)
  }
  for (const x of [-1.311, 0, 1.311])
    stair.box(0x9ba9a7, x, height * 0.522, -0.815, 0.091, height * 1.041, 0.096)
  // Shallow portico and the illuminated ground-floor shopfront.
  const shop = s.local(-0.149 * w, 0, -5.77, Math.PI)
  const span = 0.553 * w
  shop.box(0x233b42, 0, 1.394, 0.019, span, 2.759, 0.45)
  shop.box(0x3f625b, 0, 2.683, 0.604, span + 0.274, 0.458, 1.454)
  shop.box('bulb', 0, 2.461, 1.298, span + 0.226, 0.067, 0.086)
  for (let j = -2; j <= 2; j++) {
    const x = j * 0.189 * span
    shop.box(0x385967, x, 1.258, 0.261, span * 0.167, 2.336, 0.083)
    shop.box(0x9f856c, x, 1.823, 0.322, span * 0.157, 0.313, 0.054)
    if (j % 2 === 0) shop.box(tone, x, 0.274, 0.754, 0.724, 0.552, 0.696)
  }
  for (const x of [-1, 1]) shop.box(tone, x * span * 0.486, 1.219, 0.941, 0.277, 2.438, 0.362)
  shop.text(floors === 5 ? 'BOOKS' : floors === 4 ? 'NAN' : 'CAFE', 0, 2.711, 1.344, 2.661, 0.344, cream)
  s.shade(0, -5.789, w * 1.52, 6.542, 0.033, 0.832)
}

function overpass(s: Zone) {
  s.box(0x999fa5, 0, 4.253, 0, 13.471, 1.042, 240)
  for (const side of [-1, 1]) {
    s.box(0x98999b, 6.592 * side, 4.942, 0, 0.28, 0.583, 240)
    s.box(0x625d50, 6.592 * side, 5.334, 0, 0.101, 0.127, 240)
    s.box(0xcb3929, 6.612 * side, 4.392, 0, 0.283, 0.132, 240)
    s.box(0x475058, 6.602 * side, 3.921, 0, 0.314, 0.193, 240)
    for (let i = -49; i <= 49; i++) {
      s.box(0x8b4540, 6.592 * side, 5.744, i * 2.36, 0.118, 0.839, 0.101)
      s.box(0xd6d1bf, 6.592 * side, 5.827, i * 2.36, 0.137, 0.169, 0.103)
    }
    for (const y of [5.716, 6.053]) s.box(0x994033, 6.592 * side, y, 0, 0.071, 0.059, 240)
  }
  for (const z of [-115, -101, -91, -77, -63, -39, -26, -13, 0, 13, 26, 39, 63, 77, 91, 101, 115]) {
    s.box(0x8e9089, 0, 1.724, z, 1.63, 3.673, 1.709)
    s.box(0x898a87, 0, 3.418, z, 8.883, 0.874, 1.973)
    for (const side of [-1, 1]) s.beam(0x90918d, 0, 1.617, z, side * 3.463, 3.329, z, 0.949, 1.224)
    streetlight(s.local(-4.835, 4.749, z, right))
  }
}

function greenery(s: Zone, half: number, entrance: boolean) {
  for (const tree of planting(half, entrance)) {
    const bed = s.local(tree.x, 0, tree.z)
    const { h } = tree
    if (tree.z < 9) {
      benchGarden(bed)
      bed.shade(0, 0, h * 0.254, h * 0.176, 0.545, 0.905)
    }
    const spread = tree.species === 'fir' ? 0.772 : 1.058
    bed.shade(0.123 * h, -0.118 * h, h * spread, h * spread * 0.849, 0.015, 0.776, -0.4)
    bed.shade(0.017 * h, 0, h * 0.256, h * 0.236, 0.016, 0.786)
  }
  curbRail(s, half)
  if (half === halfWidth) for (const sign of [-1, 1]) corner(s, sign)
  for (const pole of poles(half, entrance)) streetlight(s.local(pole.x, 0, pole.z), true)
  for (const x of [-4.592, -2.985, 2.985, 4.592]) {
    const post = s.local(x, 0, 8.716)
    post.block(0, 0, 0.169, 0.169, 0.767)
    post.cyl(iron, 0, 0.38, 0, 0.084, 0.761, 0.077)
    post.cyl(0xe1cf94, 0, 0.649, 0, 0.084, 0.104)
    post.shade(0.045, -0.042, 0.644, 0.528, 0.021, 0.643)
  }
  crossing(s.local(-3.012, 0, 8.938, -2.461), true)
  crossing(s.local(3.117, 0, 20.993, 2.418))
}

// The red apple marks the footpath directly opposite the entrance. Its low
// plinth keeps the mountain ridge unobstructed from the meeting room above.
function apple(s: Zone) {
  s.shade(0, 0, 5.377, 4.25, 0.015, 0.713)
  s.box(0x627076, 0, 0.241, 0, 3.827, 0.481, 2.818)
  s.box(0x47565a, 0, 0.539, 0, 3.54, 0.198, 2.579)
  s.text('ALMATY', 0, 0.253, -1.419, 2.34, 0.389, cream, null, Math.PI)
  const enamel: Surface = { base: 'steel', tint: 0xcc382b }
  s.oval(enamel, 0, 1.453, 0, 1.907, 1.696, 1.853)
  for (const side of [-1, 1]) s.oval(enamel, 0.455 * side, 1.617, 0, 1.472, 1.899, 1.769, 0, 0, -0.163 * side)
  s.pipe(0x5f432b, 0, 2.227, 0, -0.194, 3.036, 0.125, 0.084)
  s.oval(0x638941, 0.492, 2.792, 0, 1.396, 0.42, 0.576, 0, 0, 0.254)
}

// Small outdoor coffee counter. Its shallow scalloped valance and two
// tones match the striped stand inside the covered patio.
function kiosk(s: Zone) {
  const jade = 0x21665b
  s.box(0x84765b, 0, 0.113, 0, 5.354, 0.221, 2.425)
  s.box(jade, 0, 0.614, 0, 4.872, 0.821, 1.827)
  s.box('oak', 0, 1.071, 0.199, 5.123, 0.118, 2.338)
  s.box(0x394341, 0, 1.751, -0.812, 4.796, 1.622, 0.169)
  s.box(0x1f4c45, 0, 2.718, 0, 5.047, 0.473, 2.07)
  for (const x of [-2.356, 2.356]) s.box('oak', x, 1.739, 0.845, 0.146, 1.557, 0.146)
  for (let i = -6; i <= 6; i++) {
    const color = i % 2 ? cream : 0xb94530
    s.box(color, i * 0.404, 2.391, 1.187, 0.404, 0.052, 1.103, 0, 0.323)
    s.box(color, i * 0.404, 2.106, 1.712, 0.405, 0.221, 0.056)
  }
  s.text('ALMA', 0, 2.755, 1.043, 2.026, 0.331, cream)
  s.box(0x8f7a66, -1.351, 1.395, 0.674, 0.924, 0.525, 0.491)
  s.box('metal', -1.35, 1.332, 0.901, 0.822, 0.227, 0.117)
  for (let j = 0; j < 5; j++) s.cyl(cream, 1.052 + j * 0.215, 1.248, 0.834, 0.078, 0.267, 0.099)
  for (let j = -1; j <= 1; j++) {
    s.box('metal', j * 1.267, 2.142, 0.357, 0.044, 0.788, 0.045)
    s.cyl('bulb', j * 1.267, 1.861, 0.357, 0.174, 0.181, 0.076)
  }
  s.shade(0, 0.526, 7.433, 5.062, 0.034, 0.811)
}

function promenade(s: Zone, full: boolean) {
  s.box(0xb6aa97, 0, -0.046, 36.58, 4.39, 0.084, 27.006)
  s.box(0xb5a892, 0, -0.036, 30.857, 42.017, 0.085, 3.94)
  if (full) {
    apple(s.local(0, 0.012, 30.542))
    kiosk(s.local(15.273, 0, 30.853, Math.PI - 0.157))
  }
  for (const side of [-1, 1]) {
    for (const x of [3.639, 12.357]) {
      const park = s.local(side * x, 0, 23.202)
      park.cyl(iron, 0, 1.375, 0, 0.074, 2.751, 0.052)
      park.cyl('bulb', 0, 2.891, 0, 0.132, 0.319, 0.194)
      park.cyl(iron, 0, 3.089, 0, 0.239, 0.105, 0.078)
      park.cyl(iron, 0, 0.228, 0, 0.151, 0.496, 0.083)
    }
    s.box(0x928577, side * 2.274, 0.017, 36.617, 0.126, 0.045, 26.924)
    s.box(0xada394, side * 11.588, 0.007, 28.889, 18.571, 0.059, 0.143)
  }
  for (const side of [-1, 1]) {
    const x = side * 7.76
    seat(s.local(x, 0, 28.282))
    seat(s.local(side * 3.812, 0, 27.512, -side * right))
    s.box(0xb5aa99, side * 8.843, 0.193, 26.516, 7.776, 0.428, 1.571)
    for (let j = -4; j <= 4; j++) {
      const leaf = s.local(side * 8.843 + j * 0.823, 0.451, 26.52, s.rand() * 0.43)
      leaf.hex(j % 2 ? 0x527039 : 0x66803e, 0, 0.132, 0, 0.683, 0.685)
      leaf.hex(j % 3 ? 0x61804a : 0x9f5b38, 0.097, 0.459, -0.021, 0.488, 0.247, 0.185, 0.162)
      for (let k = 0; k < 3; k++) {
        const sprig = leaf.local(0, 0, 0, 1.881 * k - 0.57)
        sprig.prism(k % 2 ? 0x7e923d : 0x5f772e, 0, 0.539, 0.343, 0.548, 0.572, 0.156, 0.574, 0.819)
        if (j % 2 === 0)
          sprig.hex(j % 4 ? 0xb43a28 : 0xffab53, -0.072, 0.693, 0.445, 0.125, 0.197, 0.352, 0.685, j)
      }
    }
  }
}

function bicycle(s: Zone, paint: number) {
  s.block(0, 0, 1.803, 0.338, 1.043)
  s.block(0.411, 0, 0.242, 0.582, 0.229, 0.839)
  s.shade(0, 0, 2.472, 0.723, 0.026, 0.758)
  for (const x of [-0.539, 0.539]) {
    const wheel = s.local(x, 0.346, 0)
    for (let j = 0; j < 14; j++) {
      const a = (j * Math.PI) / 7,
        b = ((j + 1) * Math.PI) / 7
      wheel.beam(
        iron,
        0.333 * Math.cos(a),
        0.333 * Math.sin(a),
        0,
        0.333 * Math.cos(b),
        0.333 * Math.sin(b),
        0,
        0.043,
        0.043,
      )
      if (j % 3 === 0) wheel.beam(0x71797a, 0, 0, 0, 0.327 * Math.cos(a), 0.327 * Math.sin(a), 0, 0.009)
    }
  }
  s.beam(iron, -0.539, 0.346, 0, -0.082, 0.328, 0, 0.042)
  s.beam(paint, -0.536, 0.346, 0, -0.215, 0.706, 0, 0.039)
  s.beam(paint, -0.077, 0.318, 0, -0.215, 0.711, 0, 0.081)
  s.beam(paint, -0.082, 0.328, 0, 0.451, 0.709, 0, 0.083)
  s.beam(paint, 0.451, 0.709, 0, 0.539, 0.344, 0, 0.061)
  s.beam(iron, 0.45, 0.71, 0, 0.392, 1.024, 0, 0.042)
  s.box(iron, 0.392, 1.024, 0, 0.058, 0.05, 0.546)
  s.beam(iron, -0.221, 0.707, 0, -0.259, 0.881, 0, 0.041)
  s.soft(iron, -0.255, 0.888, 0, 0.261, 0.066, 0.137)
  s.box(paint, 0.606, 0.863, 0, 0.271, 0.221, 0.334)
  s.cyl(iron, -0.092, 0.336, 0, 0.107, 0.048, 0.107, right)
  const detail = s.detail(11)
  detail.box(0x1a3238, 0.606, 0.977, 0, 0.229, 0.011, 0.293)
  detail.box(cream, 0.744, 0.867, 0, 0.015, 0.057, 0.158)
  detail.box(0xab412e, -0.734, 0.729, 0, 0.052, 0.066, 0.097)
  detail.beam(iron, -0.547, 0.345, 0, -0.711, 0.725, 0, 0.019)
  detail.beam(iron, -0.711, 0.725, 0, -0.294, 0.76, 0, 0.019)
  detail.beam(iron, -0.547, 0.366, 0.041, -0.102, 0.433, 0.041, 0.011)
  detail.beam(iron, -0.547, 0.324, 0.041, -0.102, 0.239, 0.041, 0.011)
  for (const side of [-1, 1]) {
    detail.cyl(iron, 0.392, 1.024, side * 0.224, 0.031, 0.14, 0.031, right)
    detail.beam('steel', -0.094, 0.334, side * 0.068, -0.094 + side * 0.148, 0.334, side * 0.068, 0.023)
    detail.box(iron, -0.094 + side * 0.148, 0.334, side * 0.134, 0.066, 0.023, 0.146)
  }
}

function docking(s: Zone) {
  s.block(0, 0, 4.113, 0.364, 0.149)
  s.box(0x295552, 0, 0.081, 0, 4.113, 0.133, 0.364)
  for (const x of [-1.751, -0.871, 0, 0.871, 1.751]) {
    s.block(x, 0, 0.179, 0.293, 0.904)
    s.box(0x1e6563, x, 0.427, 0, 0.166, 0.781, 0.281)
    s.box(0xcacfc4, x, 0.851, 0, 0.169, 0.103, 0.229)
  }
  bicycle(s.local(-1.201, 0, 0.444, -1.13), 0x099d93)
  bicycle(s.local(-0.283, 0, 0.445, -1.13), 0x18ab9a)
  bicycle(s.local(1.443, 0, 0.481, -1.13), 0x299a94)
}

function south(s: Zone) {
  paving(s, halfWidth * 2, false)
  greenery(s, halfWidth, true)
  promenade(s, true)
  docking(s.local(-18.458, 0, 5.362))
  const street = s.local(0, roadY - pavementY, 0)
  // Only the kerbside bays are occupied. The two through lanes are kept
  // clear across the entire scene for ambient traffic.
  saloon(street.local(-7.489, 0, 10.913, -right), 0xe6b634, true)
  saloon(street.local(8.544, 0, 10.957, -right), 0xf2efdf, true)
  saloon(street.local(26.78, 0, 10.949, -right), 0x475460)
  saloon(street.local(-23.713, 0, 19.064, right), 0xad594c)
  saloon(street.local(33.212, 0, 18.996, right), 0xdddcd5)
  saloon(street.local(49.675, 0, 10.962, -right), 0xa8b6bb)
  shelter(s.local(-36.748, 0, 21.719, Math.PI))
  bus(street.local(-36.909, 0, 19.003, right))
  backdrop(s.local(-42.733, 0, 35.768), 17.834, 4, 0xb8ab92)
  backdrop(s.local(38.529, 0, 36.215), 22.215, 5, 0xc3ac90)
}

function north(s: Zone) {
  paving(s, halfWidth * 2, false)
  greenery(s, halfWidth, false)
  promenade(s, false)
  docking(s.local(16.815, 0, 5.333))
  const street = s.local(0, roadY - pavementY, 0)
  saloon(street.local(-18.613, 0, 10.913, -right), 0x35514f)
  saloon(street.local(13.429, 0, 18.937, right), 0xe4e6e4)
  saloon(street.local(37.875, 0, 10.935, -right), 0xb2623a)
  saloon(street.local(-44.198, 0, 18.953, right), 0x817e76)
  for (const x of [-29, -12, 12, 29]) {
    s.box(0x8a9165, x, 0.223, 24.477, 8.41, 0.529, 1.284)
    for (let j = -3; j <= 3; j++) s.oval(0x5e763b, x + 1.12 * j, 0.611, 24.286, 1.859, 1.168, 1.19, 0.47 * j)
  }
  backdrop(s.local(-36.154, 0, 35.936), 23.215, 5, 0xbdc6c9)
  backdrop(s.local(16.971, 0, 37.153), 16.815, 3, 0xb7af96)
}

function sides(s: Zone, east: boolean) {
  paving(s, halfDepth * 2, true)
  greenery(s, halfDepth, false)
  const street = s.local(0, roadY - pavementY, 0)
  saloon(street.local(20.663, 0, 10.957, -right), 0x526975)
  saloon(street.local(-11.479, 0, 10.957, -right), 0xd0d3ce)
  if (east) {
    overpass(s.local(0, 0, 33.711, -right))
    saloon(street.local(-25.183, 0, 18.939, right), 0x654548)
    saloon(street.local(28.335, 0, 18.912, right), 0xe1dbd4)
  } else {
    shelter(s.local(11.385, 0, 21.697, Math.PI))
    saloon(street.local(-27.138, 0, 18.937, right), 0x435158)
    backdrop(s.local(-19.535, 0, 35.226), 16.781, 4, 0xbfb299)
    backdrop(s.local(23.726, 0, 35.937), 19.335, 3, 0xaca69e)
  }
}

export function outside(): Drawing[] {
  // The static street shell stays outside the walkable collision world.
  const city = blueprint(plot('outdoor-street', 'Almaty', 0, -106, 106, -106, 106), (s) => {
    s.box(asphalt, 0, roadY - 0.19, 0, 294, 0.184, 294)
    south(s.local(0, pavementY, halfDepth))
    north(s.local(0, pavementY, -halfDepth, Math.PI))
    sides(s.local(halfWidth, pavementY, 0, right), true)
    sides(s.local(-halfWidth, pavementY, 0, -right), false)
  })
  return [city]
}
