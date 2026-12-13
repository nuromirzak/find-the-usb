import { blueprint, type Drawing, type Surface, type Zone } from './kit.ts'
import { halfDepth, halfWidth, plot } from './layout.ts'

const right = Math.PI / 2
// The opaque bays in shell.ts have centres on half pitches. Bay 27 on the
// long walls and bay 18 on the short walls leave the glazed lobby clear.
const across = (3.5 * 2 * halfWidth) / 48
const along = (2.5 * 2 * halfDepth) / 32
const frontX = halfWidth + 0.186
const frontZ = halfDepth + 0.186

// These are points on the glass, not the centre of the mounting bracket.
export const stops = [
  { key: 'North', x: across, y: 1.45, z: -frontZ, yaw: Math.PI },
  { key: 'East', x: frontX, y: 1.45, z: along, yaw: right },
  { key: 'South', x: -across, y: 1.45, z: frontZ, yaw: 0 },
  { key: 'West', x: -frontX, y: 1.45, z: -along, yaw: -right },
] as const
type Stop = (typeof stops)[number]
const ink = 0x122533
const enamel = 0x233d4b
const white = 0xfff8ea
const silver = 0xcadce0

const stopsStyle = {
  North: { accent: 0x43d6b4, ridge: 0x297968 },
  East: { accent: 0xffc252, ridge: 0xad612d },
  South: { accent: 0xff8165, ridge: 0xb64445 },
  West: { accent: 0x9eb7ff, ridge: 0x5066a1 },
}
const lum = (tint: number): Surface => ({ base: 'light', tint })

// The back plate meets the 195 mm wall skin at local -88.5 mm.
// The rain lip reaches +27 mm, leaving the pavement unobstructed.
function frame(s: Zone, accent: number) {
  s.box('metal', 0, 0.36, -0.074, 1.578, 2.295, 0.029)
  s.box(enamel, 0, 0.36, -0.055, 1.566, 2.28, 0.019)
  s.box(ink, 0, 1.508, -0.031, 1.632, 0.059, 0.116)
  s.box('steel', 0, 1.537, -0.031, 1.628, 0.013, 0.116)
  s.box('light', 0, 1.473, 0.008, 1.475, 0.013, 0.021)
  for (const side of [-1, 1]) {
    s.box(ink, side * 0.768, 0.343, -0.039, 0.041, 2.246, 0.049)
    s.box(lum(accent), side * 0.772, 0.366, -0.014, 0.014, 2.183, 0.008)
    s.box(accent, side * 0.786, 0.366, -0.039, 0.011, 2.183, 0.037)
  }
  s.box('metal', 0, -0.751, -0.043, 1.47, 0.051, 0.028)
  s.box(ink, 0, -0.598, -0.043, 1.413, 0.188, 0.028)
  s.text('ALMATY', -0.437, -0.6, -0.025, 0.388, 0.093, silver, null, 0, 0, 'mono')
  const near = s.detail(10)
  for (let j = -5; j <= 5; j++)
    near.box(0x07121a, 0.031 * j, -0.596, -0.028, 0.012, 0.078, 0.006, 0, 0, -0.32)
  for (const x of [-0.663, 0.663]) {
    near.cyl('steel', x, -0.599, -0.027, 0.013, 0.008, 0.013, right)
    near.box(ink, x, -0.599, -0.022, 0.018, 0.003, 0.002, 0, 0, x)
  }
  near.box('metal', 0.437, -0.604, -0.028, 0.242, 0.027, 0.009)
  near.box(lum(accent), 0.437, -0.604, -0.02, 0.217, 0.008, 0.009)
}

// A small enamel illustration identifies the stop even with the timer
// closed. The ridge and sun change colour as one walks around the block.
function mountain(s: Zone, stop: Stop) {
  const { accent, ridge } = stopsStyle[stop.key]
  const flipped = stop.key === 'South' || stop.key === 'West' ? -1 : 1
  s.box(accent, 0, 1.221, -0.043, 1.496, 0.524, 0.011)
  s.cyl(lum(0xffdf9a), 0.419 * flipped, 1.272, -0.035, 0.137, 0.008, 0.137, right)
  for (const [i, [x, w, h]] of [
    [-0.439, 0.618, 0.257],
    [0.292, 0.912, 0.284],
    [-0.142, 0.902, 0.416],
  ].entries()) {
    const z = -0.028 + i * 0.006
    s.prism(i === 2 ? ink : ridge, x * flipped, 0.967 + h * 0.5, z, w, h, 0.005)
    if (i === 0) continue
    const f = i === 1 ? 0.21 : 0.255
    s.prism(white, x * flipped, 0.967 + h * (1 - f * 0.5), z + 0.003, w * f, h * f, 0.003)
  }
  s.prism(enamel, 0.36 * flipped, 1.069, -0.009, 0.727, 0.22, 0.006)
  s.box('metal', 0, 0.957, -0.023, 1.494, 0.029, 0.043)
}

function shuttleIcon(s: Zone) {
  // Front view with route blind, split windscreen, mirrors and headlamps.
  s.soft(ink, 0, 0, 0, 0.25, 0.244, 0.014)
  s.soft(white, 0, 0.008, 0.008, 0.232, 0.238, 0.012)
  s.box(ink, 0, 0.092, 0.016, 0.121, 0.016, 0.004)
  s.box(ink, 0, 0.017, 0.016, 0.199, 0.1, 0.004)
  s.box(white, 0, 0.017, 0.02, 0.009, 0.104, 0.004)
  s.box(ink, 0, -0.085, 0.017, 0.077, 0.018, 0.005)
  for (const d of [-1, 1]) {
    s.box(ink, d * 0.079, -0.126, 0.004, 0.037, 0.038, 0.01)
    s.box(white, d * 0.134, 0.014, 0.007, 0.022, 0.059, 0.009)
    s.box(white, d * 0.12, 0.037, 0.007, 0.038, 0.008, 0.009)
    s.cyl(ink, d * 0.077, -0.072, 0.016, 0.019, 0.006, 0.019, right)
  }
}

// North stays up as on the paper and in-game maps. Station markers are
// derived from world positions. Only the current stop has a double ring.
function streetPlan(s: Zone, stop: Stop) {
  const width = 0.35,
    height = (width * halfDepth) / halfWidth
  const border = lum(0x789197)
  for (const d of [-1, 1]) {
    s.box(border, 0, (d * height) / 2, 0, width, 0.009, 0.003)
    s.box(border, (d * width) / 2, 0, 0, 0.009, height + 0.009, 0.003)
  }
  s.text('CITY WALK', 0, 0.005, 0.004, 0.256, 0.059, silver, null, 0, 0, 'mono')
  for (const node of stops) {
    const x = (width * node.x) / (2 * frontX)
    const y = (-height * node.z) / (2 * frontZ)
    if (node === stop) {
      s.cyl(lum(stopsStyle[node.key].accent), x, y, 0.004, 0.041, 0.004, 0.041, right)
      s.cyl(ink, x, y, 0.007, 0.031, 0.004, 0.031, right)
      s.cyl('light', x, y, 0.011, 0.017, 0.004, 0.017, right)
    } else {
      s.cyl('ice', x, y, 0.004, 0.018, 0.004, 0.018, right)
    }
  }
}

function information(s: Zone, stop: Stop) {
  const { accent } = stopsStyle[stop.key]
  s.soft('metal', 0, 0, -0.045, 1.414, 0.938, 0.042)
  s.soft(0x081116, 0, 0, -0.029, 1.384, 0.906, 0.035)
  s.box(0x112734, 0, 0, -0.006, 1.256, 0.773, 0.011)
  s.box(0x193544, 0.334, 0.048, -0.002, 0.469, 0.412, 0.004)
  s.box(lum(accent), -0.562, 0.261, 0.003, 0.021, 0.065, 0.005)
  s.text('COURIER', -0.346, 0.261, 0.003, 0.339, 0.091, accent, null, 0, 0, 'mono')
  s.text(stop.key, -0.269, 0.04, 0.003, 0.635, 0.281, white)
  s.box(0x375561, 0, -0.171, 0.002, 1.132, 0.007, 0.005)
  s.box(lum(accent), -0.289, -0.171, 0.005, 0.553, 0.007, 0.005)
  streetPlan(s.local(0.335, 0.06, 0.003), stop)
  for (const y of [-0.235, -0.261, -0.287]) {
    s.box(lum(accent), -0.553, y, 0.002, 0.013, 0.013, 0.005)
    s.box(lum(accent), -0.501, y, 0.002, 0.061, 0.011, 0.005)
  }
  s.text('Timetable', -0.207, -0.264, 0.003, 0.426, 0.111, white)
  for (let i = 0; i < 4; i++) {
    const h = 0.018 + 0.017 * i
    s.box(lum(accent), 0.46 + 0.029 * i, -0.294 + h / 2, 0.003, 0.018, h, 0.005)
  }
}

function kiosk(s: Zone, stop: Stop) {
  const { accent } = stopsStyle[stop.key]
  frame(s, accent)
  mountain(s, stop)
  s.box(ink, 0, 0.716, -0.039, 1.491, 0.442, 0.017)
  shuttleIcon(s.local(-0.493, 0.721, -0.026))
  s.text('SHUTTLE', 0.174, 0.708, -0.026, 0.953, 0.258, white)
  s.box('steel', 0, 0.493, -0.036, 1.448, 0.027, 0.048)
  information(s, stop)
  s.glow(0, 1.462, 0.024, 1.33, accent, 0.105)
}

export function shuttlePanels(): Drawing[] {
  const area = plot(
    'outdoor-shuttles',
    'Courier shuttles',
    0,
    -frontX - 0.04,
    frontX + 0.04,
    -frontZ - 0.04,
    frontZ + 0.04,
  )
  const street = blueprint(area, (s) => {
    for (const stop of stops) kiosk(s.local(stop.x, stop.y, stop.z, stop.yaw), stop)
  })
  return [street]
}
