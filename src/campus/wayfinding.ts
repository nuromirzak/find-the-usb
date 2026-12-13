import { blueprint, type Drawing, type Floor, type Zone } from './kit.ts'
import { areas, halfDepth, halfWidth, plot } from './layout.ts'

const pi = Math.PI
const half = pi * 0.5
const both = [-1, 1]
const cream = 0xfffcf2
const gold = 0xffda82
const west = 0x106b73
const east = 0xad4826
const enamel = 0x20282f
const directions = { N: 0, NE: 1, E: 2, SE: 3, S: 4, SW: 5, W: 6, NW: 7 }

type Direction = keyof typeof directions
type Heading = 'N' | 'S' | 'E' | 'W'
type Route = [direction: Direction, id: string]
type Pair = [Route, Route]

// Compass bearings stay in world coordinates. Each side of a hanging sign
// projects them into the visitor's frame, including the opposite approach.
function turn(from: Heading, toward: Direction) {
  return (directions[toward] - directions[from]) * pi * 0.25
}

function arrow(s: Zone, angle: number, tint: number, radius = 0.114) {
  const x = radius * Math.sin(angle)
  const y = radius * Math.cos(angle)
  const width = radius * 0.298
  s.beam(tint, -x, -y, 0, x, y, 0, width)
  for (const side of both) {
    const dx = x * 0.25 + side * y * 0.728
    const dy = y * 0.25 - side * x * 0.728
    s.beam(tint, x * 1.057, y * 1.057, 0, dx, dy, 0, width)
  }
}

function destination(id: string, level: Floor) {
  if (id === 'main' || id === 'east' || id === 'west') {
    const name = id === 'east' ? 'East' : id === 'west' ? 'West' : 'Main'
    return name + ' stair   ·   ' + (level ? '01' : '02')
  }
  return areas.get(id)!.name
}

function face(s: Zone, isWest: boolean, heading: Heading, routes: Pair) {
  const level = s.drawing.area.level
  s.box(isWest ? west : east, -1.101, 0, 0, 0.541, 0.631, 0.01)
  s.text(level ? '02' : '01', -1.102, 0.071, 0.01, 0.457, 0.332, cream)
  s.text(isWest ? 'WEST' : 'EAST', -1.103, -0.158, 0.01, 0.462, 0.142, cream, null, 0, 0, 'mono')
  s.box(0x556069, 0.279, 0, 0.002, 1.956, 0.011, 0.005)
  for (const [i, [direction, id]] of routes.entries()) {
    const angle = turn(heading, direction)
    const side = Math.sin(angle) > 0.01 ? 1 : -1
    const y = i === 0 ? 0.162 : -0.16
    const text = destination(id, level)
    const tone = id === 'main' || id === 'east' || id === 'west' ? gold : cream
    arrow(s.local(0.288 + side * 0.89, y, 0.012), angle, tone === cream ? 0x96d5cc : 0xffbd44)
    s.text(text, 0.29 - side * 0.151, y, 0.01, 1.732, 0.259, tone)
  }
}

function blade(s: Zone, x: number, z: number, approach: 'N' | 'E', front: Pair, rear: Pair) {
  const y = Math.abs(x) === 32 ? 3.547 : 3.057
  const board = s.local(x, y, z, approach === 'N' ? 0 : -half)
  board.box('metal', 0, 0, 0, 2.849, 0.734, 0.121)
  board.box(enamel, 0, 0, 0, 2.81, 0.697, 0.144)
  board.box('light', 0, -0.368, 0, 2.388, 0.012, 0.047)
  for (const side of both) {
    const px = 1.129 * side
    board.box('metal', px, (5.12 - y + 0.342) * 0.5, 0, 0.019, 5.12 - y - 0.342, 0.019)
    board.detail(18).cyl('steel', px, 0.379, 0, 0.031, 0.044)
  }
  face(board.local(0, 0, 0.075), x < 0, approach, front)
  face(board.local(0, 0, -0.075, pi), x < 0, approach === 'N' ? 'S' : 'W', rear)
}

// The columns on the south cross aisle would mask a suspended sign from
// one approach. Two short brackets keep a face on either side of the post.
function post(s: Zone, x: number, front: Pair, rear: Pair) {
  const frame = s.local(x, 3.091, Math.abs(x) < 10 ? 7.184 : 8, -half)
  frame.box('metal', Math.abs(x) < 10 ? 0.357 : 0, 0, 0, 1.704, 0.182, 0.902)
  for (const side of both) {
    const board = frame.local(0, 0, side * 0.462, side > 0 ? 0 : pi)
    board.box('metal', 0, 0, 0, 2.849, 0.734, 0.121)
    board.box(enamel, 0, 0, 0, 2.81, 0.697, 0.144)
    board.box('light', 0, -0.368, 0, 2.388, 0.012, 0.047)
    face(board.local(0, 0, 0.075), x < 0, side > 0 ? 'E' : 'W', side > 0 ? front : rear)
  }
}

function streetLevel(s: Zone) {
  // Walk north along either side of the main stairs, or back to reception.
  blade(
    s,
    -7.489,
    11.537,
    'N',
    [
      ['NW', 'hub'],
      ['W', 'canteen'],
    ],
    [
      ['S', 'reception'],
      ['SW', 'american'],
    ],
  )
  blade(
    s,
    7.478,
    11.537,
    'N',
    [
      ['NE', 'grounds'],
      ['E', 'motor'],
    ],
    [
      ['S', 'reception'],
      ['SE', 'blackbox'],
    ],
  )
  blade(
    s,
    -7.927,
    -10.283,
    'N',
    [
      ['W', 'workshop'],
      ['E', 'pavilion'],
    ],
    [
      ['W', 'hub'],
      ['E', 'plaza'],
    ],
  )
  blade(
    s,
    7.927,
    -10.283,
    'N',
    [
      ['W', 'pavilion'],
      ['E', 'freedom'],
    ],
    [
      ['E', 'grounds'],
      ['W', 'plaza'],
    ],
  )

  // The two long cross aisles are broken by the side stairwells. The signs
  // above each actual stair entrance remain visible along the north approach.
  post(
    s,
    -34.05,
    [
      ['N', 'west'],
      ['NE', 'hub'],
    ],
    [
      ['N', 'west'],
      ['SW', 'canteen'],
    ],
  )
  post(
    s,
    -9.15,
    [
      ['NE', 'plaza'],
      ['SE', 'reception'],
    ],
    [
      ['W', 'west'],
      ['W', 'canteen'],
    ],
  )
  post(
    s,
    9.15,
    [
      ['E', 'east'],
      ['E', 'motor'],
    ],
    [
      ['NW', 'plaza'],
      ['SW', 'reception'],
    ],
  )
  post(
    s,
    34.05,
    [
      ['N', 'east'],
      ['SE', 'motor'],
    ],
    [
      ['N', 'east'],
      ['NW', 'grounds'],
    ],
  )

  blade(
    s,
    -32,
    -12.342,
    'E',
    [
      ['NE', 'workshop'],
      ['E', 'pavilion'],
    ],
    [
      ['NW', 'family'],
      ['SW', 'lounge'],
    ],
  )
  blade(
    s,
    -12.211,
    -12.342,
    'E',
    [
      ['NE', 'pavilion'],
      ['SE', 'plaza'],
    ],
    [
      ['NW', 'workshop'],
      ['W', 'family'],
    ],
  )
  blade(
    s,
    12.211,
    -12.342,
    'E',
    [
      ['NE', 'freedom'],
      ['E', 'arena'],
    ],
    [
      ['NW', 'pavilion'],
      ['SW', 'plaza'],
    ],
  )
  blade(
    s,
    32,
    -12.342,
    'E',
    [
      ['NE', 'arena'],
      ['SE', 'play'],
    ],
    [
      ['NW', 'freedom'],
      ['SW', 'grounds'],
    ],
  )
}

function upperLevel(s: Zone) {
  blade(
    s,
    -7.324,
    26.693,
    'N',
    [
      ['N', 'main'],
      ['NW', 'tropical'],
    ],
    [
      ['SE', 'demo'],
      ['SW', 'tropical'],
    ],
  )
  blade(
    s,
    7.324,
    26.693,
    'N',
    [
      ['N', 'main'],
      ['N', 'press'],
    ],
    [
      ['SW', 'demo'],
      ['SE', 'gym'],
    ],
  )
  blade(
    s,
    -7.489,
    11.537,
    'N',
    [
      ['E', 'main'],
      ['NW', 'vinyl'],
    ],
    [
      ['S', 'demo'],
      ['SW', 'tropical'],
    ],
  )
  blade(
    s,
    7.478,
    11.537,
    'N',
    [
      ['W', 'main'],
      ['NE', 'press'],
    ],
    [
      ['S', 'demo'],
      ['SE', 'gym'],
    ],
  )
  blade(
    s,
    -7.927,
    -10.283,
    'N',
    [
      ['W', 'library'],
      ['E', 'commons'],
    ],
    [
      ['S', 'landing'],
      ['W', 'vinyl'],
    ],
  )
  blade(
    s,
    7.927,
    -10.283,
    'N',
    [
      ['N', 'commons'],
      ['E', 'annex'],
    ],
    [
      ['S', 'landing'],
      ['E', 'press'],
    ],
  )

  post(
    s,
    -34.05,
    [
      ['NE', 'vinyl'],
      ['SE', 'tropical'],
    ],
    [
      ['NW', 'capsule'],
      ['SW', 'suites'],
    ],
  )
  post(
    s,
    -9.15,
    [
      ['E', 'main'],
      ['SE', 'demo'],
    ],
    [
      ['W', 'capsule'],
      ['W', 'suites'],
    ],
  )
  post(
    s,
    9.15,
    [
      ['NE', 'press'],
      ['E', 'kitchen'],
    ],
    [
      ['W', 'main'],
      ['SW', 'demo'],
    ],
  )
  post(
    s,
    34.05,
    [
      ['NE', 'gallery'],
      ['SE', 'kitchen'],
    ],
    [
      ['NW', 'press'],
      ['SW', 'gym'],
    ],
  )

  blade(
    s,
    -32,
    -12.342,
    'E',
    [
      ['S', 'west'],
      ['NE', 'library'],
    ],
    [
      ['S', 'west'],
      ['NW', 'archive'],
    ],
  )
  blade(
    s,
    -12.211,
    -12.342,
    'E',
    [
      ['NE', 'commons'],
      ['SE', 'landing'],
    ],
    [
      ['W', 'west'],
      ['NW', 'library'],
    ],
  )
  blade(
    s,
    12.211,
    -12.342,
    'E',
    [
      ['E', 'east'],
      ['E', 'annex'],
    ],
    [
      ['NW', 'commons'],
      ['SW', 'landing'],
    ],
  )
  blade(
    s,
    32,
    -12.342,
    'E',
    [
      ['S', 'east'],
      ['NE', 'annex'],
    ],
    [
      ['S', 'east'],
      ['NW', 'commons'],
    ],
  )
}

export function wayfinding(): Drawing[] {
  return ([0, 1] as const).map((level) => {
    const hall = plot('wayfinding' + level, 'Galleries', level, -halfWidth, halfWidth, -halfDepth, halfDepth)
    return blueprint(hall, (s) => {
      if (level) {
        upperLevel(s)
        track(s.local(25.817, 0, 10.062, pi))
      } else {
        streetLevel(s)
        workshopGraphics(s.local(-20, 0, 10.061, pi))
      }
      for (const side of both) {
        sideStair(s, side)
        if (level) galleryGarden(s.local(5.2 * side, 0, 14.5, side * half))
        else galleryWall(s.local(5.391 * side, 0, 14.5, side * half), side)
      }
    })
  })
}

// The short side flights can be reached only from their low end on 01 and
// their high end on 02. A painted stripe guides a visitor coming from behind
// around the nearest clear flank to the actual entrance.
type Point = [number, number]

function painted(s: Zone, tint: number, a: Point, b: Point, w = 0.055, y = 0.017) {
  s.beam(tint, a[0], y, a[1], b[0], y, b[1], w, 0.003)
}

function floorChevron(s: Zone, tint: number, r = 0.16) {
  for (const side of both) painted(s, tint, [side * r, 0], [0, -r], 0.058, 0.02)
}

function elbow(s: Zone, a: Point, b: Point, c: Point, tint: number) {
  let from = a
  for (let i = 1; i <= 9; i++) {
    const t = i / 9,
      u = 1 - t
    const to: Point = [
      u * u * a[0] + 2 * u * t * b[0] + t * t * c[0],
      u * u * a[1] + 2 * u * t * b[1] + t * t * c[1],
    ]
    painted(s, tint, from, to)
    from = to
  }
}

function pathToEntry(s: Zone, side: number) {
  const lower = s.drawing.area.level === 0
  const stripe = side > 0 ? 0xec793e : 0xffbb2c
  const firstZ = lower ? -11.088 : 2.052
  const lastZ = lower ? 2.316 : -11.253
  const lane = lower ? (side > 0 ? -1.928 : -2.146) : side * 2.166
  const dz = lower ? 1 : -1,
    dx = Math.sign(lane)
  const radius = 0.612
  painted(s, stripe, [0, firstZ], [lane - dx * radius, firstZ])
  elbow(s, [lane - dx * radius, firstZ], [lane, firstZ], [lane, firstZ + dz * radius], stripe)
  painted(s, stripe, [lane, firstZ + dz * radius], [lane, lastZ - dz * radius])
  elbow(s, [lane, lastZ - dz * radius], [lane, lastZ], [lane - dx * radius, lastZ], stripe)
  elbow(s, [lane - dx * radius, lastZ], [0, lastZ], [0, lastZ - dz * 0.745], stripe)
  s.cyl(stripe, 0, 0.017, firstZ, 0.117, 0.004)
  for (const z of [-8.49, -4.39, -0.118]) {
    floorChevron(s.local(lane, 0, z, dz > 0 ? pi : 0), stripe)
  }
  floorChevron(s.local(0, 0, lastZ - dz * 0.721, dz > 0 ? -0.226 : pi - dx * 0.205), stripe)
}

function stairGlyph(s: Zone, tint: number) {
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.189,
      y = (i - 2) * 0.171
    s.box(tint, x, y, 0, 0.198, 0.064, 0.012)
    s.box(tint, x + 0.092, y + 0.086, 0, 0.064, 0.209, 0.012)
  }
}

function stairScreen(s: Zone, side: number) {
  // Thin cladding against the closed riser, facing the north corridor.
  const tone = side > 0 ? east : west
  s.box('metal', 0, 2.127, 0, 2.403, 3.036, 0.024)
  s.box(tone, 0, 2.383, 0.019, 2.342, 2.445, 0.024)
  s.box('ink', 0, 0.173, 0.003, 2.603, 0.291, 0.012)
  s.box('light', 0, 3.635, 0.031, 2.084, 0.017, 0.021)
  s.text(side > 0 ? 'East stair' : 'West stair', 0, 3.225, 0.034, 1.835, 0.359, cream)
  s.text('02', 0.424, 2.285, 0.034, 0.981, 0.787, cream)
  stairGlyph(s.local(-0.499, 2.196, 0.035), cream)
  arrow(s.local(-0.59, 2.463, 0.04), pi * 0.25, 0xffd772, 0.249)
  s.text('UPPER LEVEL', 0, 1.547, 0.034, 1.802, 0.195, gold, null, 0, 0, 'mono')
  s.text('Entrance', -0.162, 0.887, 0.019, 1.593, 0.289, cream)
  arrow(s.local(0.808, 0.887, 0.025), half, 0xffd772, 0.133)
  for (const side of both) s.box('steel', side * 1.189, 2.11, 0.008, 0.018, 2.945, 0.014)
}

function sideStair(s: Zone, side: number) {
  const stair = s.local(32 * side, 0, 0)
  pathToEntry(stair, side)
  if (s.drawing.area.level === 0) {
    threshold(
      stair.local(0, 0, 5.311, pi),
      side < 0 ? 'american' : 'motor',
      side < 0 ? 'canteen' : 'blackbox',
    )
    stairScreen(stair.local(0, 0, -10.034, pi), side)
    return
  }
  threshold(stair.local(0, 0, -13.373), side < 0 ? 'archive' : 'commons', side < 0 ? 'library' : 'annex')
  // The opaque strip is narrower than the glass balustrade.
  const strip = stair.local(0, 0.856, 1.052)
  strip.box(enamel, 0, 0, 0, 2.438, 0.371, 0.035)
  strip.text(
    side > 0 ? 'East stair   ·   01' : 'West stair   ·   01',
    -side * 0.145,
    0,
    0.021,
    1.911,
    0.249,
    gold,
  )
  arrow(strip.local(side * 0.983, 0, 0.029), side * half, 0xffc254, 0.104)
}

// Original paired relief prints along the main staircase. A standing seam
// around the edge hides the joints in the back of the stair cladding.
function sunset(s: Zone, city: boolean) {
  const colors = city
    ? [0x674475, 0x995b80, 0xd97e71, 0xf2945b, 0xfdb45f]
    : [0x18374c, 0x1d5365, 0x277274, 0x55988c, 0x95c49c]
  s.box(enamel, 0, 1.287, 0, 9.833, 2.655, 0.026)
  for (const [i, tint] of colors.entries()) {
    s.box(tint, 0, 2.303 - 0.512 * i, 0.014, 9.742, 0.515, 0.019)
  }
  const x = city ? -1.107 : 1.339
  s.cyl(city ? 0xffda74 : 0xfff3c7, x, 1.76, 0.028, 0.621, 0.007, 0.621, half)
  for (let j = 0; j < 4; j++) {
    const y = 1.587 - j * 0.067
    s.box(colors[2], x, y, 0.033, 1.416, 0.024, 0.006)
  }
  for (let i = 0; i < 6; i++) {
    const x = i * 1.452 - 3.63
    const h = 0.73 + s.rand() * 0.843
    s.prism(city ? 0x804260 : 0x23474d, x, h * 0.5, 0.038 + (i % 2) * 0.004, 2.446, h, 0.004)
  }
}

function cityPrint(s: Zone) {
  sunset(s, true)
  const ink = 0x332c4a
  for (let i = 0; i < 23; i++) {
    const x = (i - 11) * 0.414
    const h = 0.396 + s.rand() * 0.483
    s.box(0x583653, x, h / 2, 0.044, 0.459, h, 0.003)
    if (i % 3 === 2) s.box(0x583653, x, h, 0.044, 0.074, 0.229, 0.003)
  }
  for (let i = 0; i < 16; i++) {
    const x = (i - 7.5) * 0.6
    const h = 0.216 + s.rand() * 0.381
    s.box(ink, x, h / 2, 0.053, 0.604, h, 0.01)
    s.box(ink, x - 0.04, h + 0.102, 0.053, 0.29, 0.206, 0.01)
    for (let j = 0; j < 3; j++) {
      if (s.rand() > 0.57) continue
      s.detail(18).box(0xffcf86, x + (j - 1) * 0.173, h - 0.107, 0.061, 0.073, 0.092, 0.004)
    }
  }
  // A pair of stepped office towers at dusk.
  for (const side of both) {
    const tower = s.local(1.738 + side * 0.414, 0, 0.061)
    tower.box(ink, 0, 0.973, 0, 0.651, 1.945, 0.009)
    tower.box(ink, 0.047 * side, 1.968, 0, 0.454, 0.183, 0.009)
    tower.box(ink, 0.07 * side, 2.113, 0, 0.16, 0.192, 0.009)
    tower.box(0xeea357, -side * 0.262, 1.194, 0.008, 0.025, 1.412, 0.005)
    for (let i = 0; i < 8; i++) {
      const y = 0.712 + 0.151 * i
      tower.box(i % 3 === 2 ? 0xd58f66 : 0x915a66, 0, y, 0.008, 0.397, 0.043, 0.003)
    }
  }
  s.box(ink, 0, 0.139, 0.071, 9.711, 0.274, 0.014)
  for (let i = 0; i < 4; i++) {
    const bird = s.local(-3.201 + 0.365 * i, 1.732 + 0.183 * Math.sin(i * 1.633), 0.064)
    for (const side of both) bird.beam(ink, 0, 0, 0, side * 0.112, 0.057, 0, 0.021)
  }
}

function grovePrint(s: Zone) {
  sunset(s, false)
  for (let i = 0; i < 30; i++) {
    const x = (i - 14.5) * 0.322
    const h = 0.314 + 0.722 * s.rand()
    s.prism(0x154349, x, h * 0.5, 0.048, 0.396, h, 0.005)
  }
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * 0.551
    const h = 0.512 + 0.165 * Math.abs(x - 1.097) + 0.73 * s.rand()
    const shade = i % 2 === 0 ? 0x092a32 : 0x123a3a
    const tree = s.local(x, 0, 0.053 + 0.006 * (i % 2))
    tree.box(shade, 0, 0.237, 0, 0.092, 0.467, 0.005)
    for (let j = 0; j < 3; j++) {
      const tip = h * (0.683 + 0.157 * j)
      tree.prism(shade, 0, tip - h * 0.247, 0, 0.842 - 0.147 * j, h * 0.505, 0.005)
    }
  }
  s.box(0x092a32, 0, 0.141, 0.072, 9.731, 0.276, 0.008)
  const dots = s.detail(16)
  for (let j = 0; j < 34; j++) {
    const x = 9.59 * (s.rand() - 0.5),
      y = 0.306 + 2.159 * s.rand()
    const w = 0.013 + s.rand() * 0.012
    dots.box(cream, x, y, 0.079, w, w, 0.002)
  }
}

function galleryWall(s: Zone, side: number) {
  s.box(0xe9e5d7, 0, 1.917, 0.034, 12.922, 3.828, 0.057)
  s.box('metal', 0, 0.086, 0.074, 12.923, 0.169, 0.037)
  s.box('ink', 0, 3.856, 0.062, 12.918, 0.052, 0.076)
  const work = s.local(0, 0.763, 0.079)
  if (side === 1) cityPrint(work)
  else grovePrint(work)
  s.text(
    side === 1 ? '01   /   City at dusk' : '01   /   The foothills',
    0,
    0.494,
    0.069,
    2.777,
    0.168,
    0x28383d,
    null,
    0,
    0,
    'mono',
  )
  for (const end of both) {
    const bay = s.local(5.703 * end, 0, 0.074)
    for (let i = -4; i <= 4; i++) {
      bay.box('oak', i * 0.139, 1.966, 0.04, 0.076, 3.671, 0.048)
    }
    if (end === -side) {
      bay.box(enamel, 0, 1.711, 0.081, 1.114, 1.019, 0.026)
      bay.text('Main stair', 0, 1.827, 0.101, 1.023, 0.215, cream)
      bay.text('02', -0.114 * end, 1.536, 0.103, 0.454, 0.311, gold)
      arrow(bay.local(end * 0.244, 1.536, 0.106), end * half, 0xffc254)
    }
  }
  for (let i = -2; i <= 2; i++) {
    const bar = s.local(i * 2.277, 3.508, 0.102)
    bar.box('ink', 0, 0.046, 0, 1.311, 0.113, 0.093)
    bar.box('light', 0, -0.014, 0.01, 1.226, 0.022, 0.067)
  }
}

// Glowing grow lights and trailing leaves on the outside of the upper stair
// shelves. Their positions match the existing open bays in the stair guard.
function galleryGarden(s: Zone) {
  const foliage = s.detail(16)
  for (const [i, j] of [
    [-2, 1],
    [3, 1],
    [-5, 2],
    [0, 2],
    [5, 2],
    [-3, 3],
    [2, 3],
  ]) {
    const trough = s.local(i * 1.16, 0.08 + j * 1.02, 0)
    trough.box(0x263033, 0, 0.458, 0.133, 1.098, 0.829, 0.023)
    trough.box('ink', 0, 0.072, 0.117, 1.084, 0.148, 0.154)
    trough.box(0x5c7342, 0, 0.154, 0.165, 0.984, 0.037, 0.119)
    trough.box('bulb', 0, 0.875, 0.147, 0.935, 0.021, 0.028)
    const vine = foliage.local(i * 1.16, 0.08 + j * 1.02, 0.23)
    const colors = [0x6a9b3a, 0x385f2f, 0x528c45]
    for (let k = -3; k <= 3; k++) {
      const x = k * 0.138
      const height = 0.152 + s.rand() * 0.31
      vine.oval(
        colors[(k + 3) % 3],
        x,
        0.119 + height * 0.45,
        0,
        0.142,
        height,
        0.077,
        0,
        -0.087,
        (s.rand() - 0.5) * 1.05,
      )
    }
    const x = 0.166 * Math.sin(i + 1)
    for (let k = 0; k < 7; k++) {
      vine.oval(
        colors[k % 3],
        x + (k % 2) * 0.095,
        0.114 - 0.067 * k,
        0.016,
        0.098,
        0.151,
        0.044,
        0,
        0,
        k % 2 ? 0.475 : -0.475,
      )
    }
  }
}

// Floor decals at the stair exits leave the view of the next doorway open.
function threshold(s: Zone, left: string, right: string) {
  s.floor(enamel, 0, 0, 3.109, 0.659, 0.013)
  for (const end of both) {
    const label = areas.get(end < 0 ? left : right)!.name
    s.text(label, end * 0.601, 0.022, 0, 1.068, 0.395, cream, null, 0, -half)
    const tip = s.local(end * 1.272, 0, 0, -end * half)
    floorChevron(tip, 0xffc748, 0.157)
    painted(tip, 0xffc748, [0, 0.021], [0, -0.177], 0.057, 0.023)
  }
  s.floor(0x838a82, 0, 0, 0.016, 0.467, 0.019)
}

// On the two long blank stretches of corridor, colours and motifs match
// the room behind the wall. Nothing projects into the walking clearance.
function track(s: Zone) {
  const inks = [0x187a72, 0x559992, 0x16435b, 0xf4aa39]
  s.box(0x425a5a, 0, 0.085, 0, 7.776, 0.127, 0.028)
  for (let i = 0; i < 4; i++) {
    const tint = inks[i]
    const r = 0.472 + 0.178 * i
    const y = 1.774
    const x = -1.693
    const right = 3.826
    s.box(tint, (x + right) / 2, y - r, 0.026, right - x, 0.119, 0.016)
    s.box(tint, (x + 1.865) / 2, y + r, 0.026, 1.865 - x, 0.119, 0.016)
    for (let j = 0; j < 20; j++) {
      const a = ((j + 0.5) * pi) / 20
      s.box(
        tint,
        x - r * Math.sin(a),
        y + r * Math.cos(a),
        0.026,
        0.012 + (pi * r) / 20,
        0.119,
        0.016,
        0,
        0,
        a,
      )
    }
  }
  const jade = 0x164746
  s.text('Studio   /   Cardio', -0.631, 1.744, 0.039, 2.989, 0.386, jade)
  arrow(s.local(1.391, 1.744, 0.05), half, jade, 0.231)
  for (let i = 0; i < 4; i++) {
    s.box(inks[i], 2.064 + 0.157 * i, 2.554, 0.016, 0.084, 0.588, 0.016)
  }
}

function workshopGraphics(s: Zone) {
  const navy = 0x183756
  const red = 0xb34137
  s.box(navy, 0, 0.097, 0.027, 19.613, 0.162, 0.054)
  s.box(navy, 0, 1.631, 0.027, 19.601, 0.061, 0.046)
  s.box(red, 0, 1.512, 0.017, 19.603, 0.027, 0.036)
  for (let i = -3; i <= 3; i++) {
    const x = i * 2.577
    const bay = s.local(x, 0, 0.067)
    const tint = i % 2 ? navy : red
    if (i === 0) {
      bay.box(navy, 0, 1.861, 0, 2.733, 1.193, 0.043)
      bay.text('American Space', 0, 2.089, 0.027, 2.564, 0.301, cream)
      bay.text('East entrance', 0.145, 1.671, 0.027, 1.809, 0.211, gold)
      arrow(bay.local(-0.941, 1.671, 0.041), -half, 0xffd06e, 0.149)
    } else if (Math.abs(i) === 1) {
      const icon = bay.local(0, 2.039, 0)
      const p = (i: number): Point => [0.602 * Math.sin((i * pi) / 3), 0.602 * Math.cos((i * pi) / 3)]
      for (let k = 0; k < 6; k++) {
        const [u, v] = p(k)
        const [a, b] = p(k + 1)
        icon.beam(navy, u, v, 0, a, b, 0, 0.057)
        if (k % 2) icon.beam(navy, u, v, 0, 0, 0, 0, 0.057)
      }
    } else if (Math.abs(i) === 2) {
      const ruler = bay.local(0, 2.113, 0)
      ruler.box(red, 0, 0, 0, 1.38, 0.466, 0.042, 0, 0, 0.426 * i)
      for (let j = 0; j < 12; j++) {
        const px = (j - 5.5) * 0.108
        const len = j % 2 ? 0.059 : 0.159
        const py = 0.216 - len * 0.5
        const t = i * 0.426
        ruler.box(
          cream,
          px * Math.cos(t) - py * Math.sin(t),
          py * Math.cos(t) + px * Math.sin(t),
          0.026,
          0.031,
          len,
          0.006,
          0,
          0,
          t,
        )
      }
    } else {
      // Interlocking gears on an enamel strip.
      const color = i > 0 ? 0x365f72 : tint
      for (const [u, v, r, n] of [
        [-0.29, 2.103, 0.51, 16],
        [0.419, 1.742, 0.267, 9],
      ]) {
        const gear = bay.local(u, v, 0.006)
        gear.cyl(color, 0, 0, 0, r, 0.038, r, half)
        for (let j = 0; j < n; j++) {
          const a = (j * 2 * pi) / n
          gear.box(color, r * Math.cos(a), r * Math.sin(a), 0, 0.127, 0.089, 0.028, 0, 0, a)
        }
        gear.cyl(cream, 0, 0, 0.022, r * 0.723, 0.01, r * 0.723, half)
        gear.cyl(color, 0, 0, 0.03, r * 0.211, 0.009, r * 0.211, half)
        for (let j = 0; j < 5; j++) {
          const a = (j * 2 * pi) / 5
          gear.beam(
            color,
            0,
            0,
            0.029,
            r * 0.777 * Math.cos(a),
            r * 0.777 * Math.sin(a),
            0.029,
            0.017,
            r * 0.071,
          )
        }
      }
    }
  }
}
