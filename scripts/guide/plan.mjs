import {
  halfDepth,
  halfWidth,
  pavement,
  stairs,
  mainStairs,
  dividerX,
  plots,
  columnX,
  columnZ,
  columnName,
} from '../../src/campus/layout.ts'
import { stops } from '../../src/campus/shuttle.ts'
import { projectorSpot } from '../../src/game/projector-layout.ts'
import { start } from '../../src/campus/districts.ts'
import { rise } from '../../src/campus/kit.ts'
import { sorters } from '../../src/game/transfer.ts'
import { table } from '../../src/game/billiards.ts'
import { spot as tennis } from '../../src/game/table-tennis.ts'
import {
  ink,
  gold,
  white,
  wall,
  mark,
  slate,
  furniture,
  furnitureEdge,
  group,
  dot,
  rect,
  stroke,
  text,
  path,
  edge,
  n,
  dispatch,
  shuttle,
  device,
  door,
  stairArrow,
} from './symbols.mjs'

// The same transformation on both pages lets the reader compare routes by
// holding the sheets together. Positive world Z points south.
export const perMetre = ((72 / 25.4) * 1000) / 600
const cx = 334,
  cy = 305.4
const X = (x) => n(cx + x * perMetre)
const Y = (z) => n(cy + z * perMetre)
const angle = (yaw) => (-yaw * 180) / Math.PI

function trace(b, minWidth = 0) {
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw)
  const points = corners.map(([i, j]) => {
    const x = (i * Math.max(minWidth, b.w)) / 2
    const z = (j * Math.max(minWidth, b.d)) / 2
    return X(b.x + x * c + z * s) + ' ' + Y(b.z + z * c - x * s)
  })
  return 'M' + points.join('L') + 'Z'
}
function wash(accent, strength) {
  const rgb = [16, 8, 0].map((shift) => Math.round(255 - (255 - ((accent >> shift) & 255)) * strength))
  return 'rgb(' + rgb.join(',') + ')'
}
function tint(area) {
  return rect(
    X(area.x - area.w / 2),
    Y(area.z - area.d / 2),
    area.w * perMetre,
    area.d * perMetre,
    wash(area.accent, 0.216),
    1.2,
  )
}

function van(p) {
  const paint = wash(p.mat, 0.87)
  const canopy = Array.from({ length: 13 }, (_, i) =>
    rect(-0.87 + 0.261 * i, 1.01, 0.265, 1.1, i % 2 ? white : paint),
  ).join('')
  return group(
    X(p.x),
    Y(p.z),
    rect(-2.58, -1.02, 5.13, 2.04, '#fff6dc', 0.135, edge(slate, 0.088)) +
      rect(-2.51, -0.89, 1.49, 1.78, paint, 0.11) +
      rect(-2.32, -0.86, 0.48, 1.72, slate, 0.099) +
      stroke('M-.92 -.9V.9M2.17 -.87V.87', furnitureEdge, 0.1) +
      rect(0.2, -0.48, 1.04, 0.96, furniture, 0.11) +
      canopy +
      stroke('M-.87 2.12H2.52', slate, 0.079),
    `rotate(${n(angle(p.yaw))}) scale(${perMetre})`,
  )
}

function landmarks({ area, parts }) {
  // Pick up a few material cues directly from the models. Both vans are
  // drawn with identical roof details, irrespective of the current case.
  if (area.id === 'motor')
    return parts
      .filter((p) => p.shape === 'soft' && p.w > 5 && p.d > 2 && typeof p.mat === 'number')
      .map(van)
      .join('')
  if (area.id === 'commons')
    return parts
      .filter((p) => p.rz < -0.45 && p.rz > -0.5 && p.d > 2 && typeof p.mat === 'number')
      .map((p) => {
        const half = p.w * Math.cos(p.rz)
        return rect(
          X(p.x - 1.5 * half),
          Y(p.z - p.d / 2),
          perMetre * 2 * half,
          perMetre * p.d,
          wash(p.mat, 0.49),
        )
      })
      .join('')
  if (area.id === 'capsule')
    return parts
      .filter((p) => p.w > 2 && p.w < 2.12 && p.h > 2.6 && p.d < 0.05 && typeof p.mat === 'number')
      .map((p) =>
        group(
          X(p.x),
          Y(p.z),
          rect(-p.w * perMetre * 0.5, 0, p.w * perMetre, 2.24 * perMetre, wash(p.mat, 0.45)),
          `rotate(${n(angle(p.yaw))})`,
        ),
      )
      .join('')
  return ''
}

function sitePlan(buildings, level) {
  const paths = { walls: '', furniture: '', structure: '', decks: '' }
  let round = '',
    doors = '',
    plants = ''
  for (const drawing of buildings) {
    const frame = drawing.area.id.startsWith('structure')
    // Match round tabletops, stools and planters back to their collision
    // footprints. Skip small details above the plan's cutting plane.
    const cylinders = drawing.parts.filter(
      (p) => p.shape === 'cyl' && p.w >= 0.33 && p.y < level * rise + 1.25 && !p.rx && !p.rz,
    )
    for (const p of cylinders) {
      // Low soil discs distinguish the potted foliage from circular tables.
      if (p.mat !== 0x35291f || p.y > level * rise + 0.67 || p.w < 0.365) continue
      plants += group(
        X(p.x),
        Y(p.z),
        dot(0, 0, p.w * 3.87, '#94ad75', edge('#617e5a', 0.28)) +
          stroke('M0 -1.3V1.3M-1.2 -.8L1.2 .8M-1.2 .8L1.2 -.8', '#546f4b', 0.33),
        `rotate(${n(angle(p.yaw))})`,
      )
    }
    for (const b of drawing.blocks) {
      if (drawing.decks.includes(b)) {
        paths.decks += trace(b)
        continue
      }
      if (b.h < 0.21 || b.y > rise * level + 1.27 || Math.max(b.w, b.d) < 0.29) continue
      if (frame) {
        paths.structure += trace(b, 0.274)
        continue
      }
      if (Math.min(b.w, b.d) < 0.4 && b.h >= 1.58) {
        paths.walls += trace(b, 0.194)
        continue
      }
      const circular =
        Math.abs(b.w - b.d) < 0.055 &&
        cylinders.some(
          (p) => Math.abs(p.x - b.x) < 0.07 && Math.abs(p.z - b.z) < 0.07 && Math.abs(p.w - b.w) < 0.15,
        )
      if (circular) round += dot(X(b.x), Y(b.z), b.w * perMetre * 0.5, furniture, edge(furnitureEdge, 0.27))
      else paths.furniture += trace(b, 0.14)
    }
    for (const b of drawing.doors) doors += door(X(b.x), Y(b.z), perMetre * b.w, angle(b.yaw))
  }
  const accents = buildings
    .filter((d) => d.area.id !== 'motor')
    .map(landmarks)
    .join('')
  const vehicles = buildings
    .filter((d) => d.area.id === 'motor')
    .map(landmarks)
    .join('')
  return (
    accents +
    path(paths.decks, '#f7e9c8', edge('#b99066', 0.43)) +
    path(paths.furniture, furniture, edge(furnitureEdge, 0.27)) +
    round +
    plants +
    vehicles +
    path(paths.walls, wall, edge(wall, 0.16)) +
    path(paths.structure, ink, edge(ink, 0.21)) +
    doors
  )
}

function stairSymbol(stair, level) {
  const main = stair === mainStairs
  const down = Boolean(level)
  const top = Y(stair.top),
    height = Y(stair.foot) - top
  const width = stair.w * perMetre
  const name = main ? 'Main stair' : stair.x < 0 ? 'West stair' : 'East stair'
  let drawing = rect(-width / 2, 0, width, height, ink)
  if (main) {
    const [west, walk, tier, east, far] = dividerX.map((x) => x * perMetre)
    drawing += rect(west, 0, walk - west, height, mark) + rect(east, 0, far - east, height, mark)
    drawing += rect(tier, 0, east - tier, height, '#835537')
    for (const offset of [walk, tier, east]) drawing += stroke(`M${offset} 0v${height}`, '#ebe5d3', 0.8)
  }
  const count = main ? 15 : 14
  for (let i = 1; i < count; i++) {
    drawing += stroke(
      `M${n(-width / 2 + 0.8)} ${n((height * i) / count)}h${n(width - 1.6)}`,
      white,
      0.48,
      'stroke-opacity=".58"',
    )
  }
  if (main) {
    const [west, walk, tier, east, far] = dividerX
    drawing += stairArrow((perMetre * (walk + tier)) / 2, height / 2, down, 9)
    drawing += stairArrow((perMetre * (west + walk)) / 2, height / 2, false, 7.7, mark)
    drawing += stairArrow((perMetre * (east + far)) / 2, height / 2, true, 7.7, mark)
  } else drawing += stairArrow(0, height / 2, down, 10.7)
  const approach = down ? (main ? -5.6 : -8.47) : height + 10.8
  const offset = !down && stair.x > 0 ? -10.94 : 0
  const label = text(offset, approach, name, 8.2, 850, ink, 'middle', 'class="map-label"')
  return group(X(stair.x), top, drawing + label)
}

function caption(area) {
  // The smaller central rooms need distinct offsets to preserve the main
  // circulation lane, touchscreen icons and the openings either side.
  const placement = {
    plaza: { z: -4.56, lines: ['Central', 'Square'] },
    grounds: { z: -0.55 },
    play: { z: -8.04 },
    reception: { z: 29.87 },
    pavilion: { size: 10.35 },
    landing: { z: -2.08 },
    vinyl: { z: 1.18 },
    annex: { x: 41.72, size: 10.12 },
    american: { size: 10.4 },
    blackbox: { z: 22.32 },
    capsule: { z: -3.25 },
    freedom: { x: 19.4, z: -24.3 },
    gym: { x: 21.93, z: 21.96, size: 9.28 },
    studio: { z: 24.17, size: 9.27 },
    demo: { z: 31.31, size: 8.6, lines: ['Demo', 'Room'] },
    commons: { z: -25.38, size: 11.65 },
  }
  const { x = area.x, z = area.z, size = 10.95, lines = [area.name] } = placement[area.id] || {}
  const labels = lines
    .map((name, i) => {
      const delta = (i - (lines.length - 1) / 2) * size * 1.025
      return text(X(x), Y(z) + delta + size * 0.344, name, size, 850, ink, 'middle', 'class="map-label"')
    })
    .join('')
  return `<g data-room="${area.id}">${labels}</g>`
}

function plant(x, z, yaw, seed, corner = false) {
  const r = corner ? 8.2 : 7.4 + 0.7 * Math.sin(seed * 13)
  const leaves = seed % 3 === 0 ? '#93b790' : seed % 3 === 1 ? '#a5c288' : '#b6c885'
  const bench = corner
    ? ''
    : rect(-13.9, -4.4, 27.8, 8.8, '#d1b997', 1.34, edge('#af9e7d', 0.55)) +
      stroke('M-13 0H13M-13 -2.3H13M-13 2.3H13', '#a68d68', 0.39)
  let branches = ''
  for (let i = 0; i < 7; i++) {
    branches += group(
      0,
      0,
      stroke('M0 0L0 -5.7M0 -2L1.83 -4M0 -3L-1.52 -4.9', '#6b8962', 0.43),
      `rotate(${(i * 360) / 7 + seed * 19})`,
    )
  }
  return group(
    X(x),
    Y(z),
    bench +
      dot(0.68, 1, r, '#cad7c5') +
      dot(0, 0, r, leaves, edge('#839f7a', 0.45)) +
      branches +
      dot(0, 0, 1.1, '#607e5d'),
    `rotate(${n(angle(yaw))})`,
  )
}

function cityWalk(drawings) {
  const w = halfWidth + pavement,
    d = halfDepth + pavement
  let pavementLayer = rect(
    X(-w),
    Y(-d),
    perMetre * w * 2,
    perMetre * d * 2,
    '#efefe5',
    4.2,
    edge('#a0ad9e', 0.72),
  )
  const lineX = halfWidth + 3.39,
    lineZ = halfDepth + 3.39
  pavementLayer += rect(
    X(-lineX),
    Y(-lineZ),
    perMetre * lineX * 2,
    perMetre * lineZ * 2,
    'none',
    8.3,
    'stroke="#86a090" stroke-width=".78" stroke-dasharray="3.6 3.6"',
  )
  const landscape = drawings
    .filter((drawing) => drawing.area.id === 'outdoor-street')
    .flatMap((d) => d.blocks)
  // The bench gardens have a broad plinth and a separate raised central
  // trunk. Taking only the plinth avoids drawing the same tree twice.
  const gardens = landscape.filter((b) => b.w > 5.8 && b.w < 6.1 && b.d > 2 && b.d < 2.3)
  const corners = landscape.filter((b) => b.w > 1.67 && b.w < 1.78 && b.d > 1.67 && b.d < 1.78)
  for (const [i, b] of gardens.entries()) pavementLayer += plant(b.x, b.z, b.yaw, i)
  for (const [i, b] of corners.entries()) pavementLayer += plant(b.x, b.z, b.yaw, i, true)
  pavementLayer += text(
    cx,
    Y(-halfDepth - 5.7) + 2.9,
    'CITY WALK',
    8,
    850,
    '#375e4f',
    'middle',
    'letter-spacing=".29"',
  )
  return pavementLayer
}

// The dot sits on the actual glass. Set the badge into the nearest gap
// between trees so the column grid and entry arrow remain legible.
function boardMarker({ key, x, z }) {
  const [dx, dy, accent] = {
    North: [37.8, -24.1, '#43d6b4'],
    East: [24.5, -27.6, '#ffc252'],
    South: [14.5, 25.6, '#ff8165'],
    West: [-24.5, 27.6, '#9eb7ff'],
  }[key]
  const connector = 'M0 0L' + dx + ' ' + dy
  const badge = group(
    dx,
    dy,
    rect(-15.35, -12.85, 30.7, 25.7, ink, 2.66, edge(white, 1.08)) +
      rect(-11.75, 9.37, 23.5, 1.7, accent, 0.7) +
      shuttle(0, -6.36, false) +
      text(0, 6.76, key, 8.42, 815, white, 'middle'),
  )
  return group(
    X(x),
    Y(z),
    stroke(connector, white, 2.95) +
      stroke(connector, ink, 1.2) +
      dot(0, 0, 2.94, ink, edge(white, 0.72)) +
      dot(0, 0, 1.57, accent) +
      badge,
  )
}

function southEntry() {
  return group(
    cx,
    Y(halfDepth),
    rect(-10.2, 1.6, 20.4, 3, gold, 0.7) +
      stroke('M0 5V17Q0 21 4 21H15M-3.9 9.6L0 5.5L3.9 9.6', ink, 1.65) +
      text(17.6, 31.4, 'ENTRANCE', 8.55, 900, ink, 'middle', 'letter-spacing=".21"'),
  )
}
function wings() {
  const icons = [
    group(
      0,
      0,
      stroke('M-13 0H-2M-8.3 -4L-13 0L-8.3 4', '#106b73', 1.45) +
        text(5, 3.2, 'WEST', 9.15, 870, '#106b73', 'start', 'letter-spacing="1.12"'),
    ),
    group(
      0,
      0,
      stroke('M13 0H2M8.3 -4L13 0L8.3 4', '#ad4826', 1.45) +
        text(-5, 3.2, 'EAST', 9.15, 870, '#ad4826', 'end', 'letter-spacing="1.12"'),
    ),
  ]
  return group(
    0,
    96,
    group(X(-halfWidth) + 13, 0, icons[0]) +
      group(X(halfWidth) - 13, 0, icons[1]) +
      stroke('M126 0H303M365 0H542', '#b3c3c4', 0.7) +
      text(cx, 3.2, 'NORTH', 9.15, 870, ink, 'middle', 'letter-spacing="1.12"'),
  )
}
export function startMarker() {
  return dot(0, 0, 5.67, white, edge('#164b67', 0.7)) + path('M0 -4L3.35 3.2L0 1.55L-3.35 3.2Z', '#0079c2')
}
function startingPoint() {
  return group(
    X(start.x),
    Y(start.z),
    stroke('M-2 5Q-7 17 -2 27M-7.2 10L-1.9 4L.4 12', '#146693', 1.24) +
      startMarker() +
      group(
        0,
        44.9,
        text(0, 0, 'Start here', 17.48, 700, '#065a88', 'middle', 'font-family="Caveat"'),
        'rotate(-4)',
      ),
  )
}

// The column grid follows the physical pillars instead of assuming regular
// spacing. The missing south-east reception pillar does not suppress a row.
function axes() {
  let symbols = ''
  for (const sign of [1, -1]) {
    for (const [i, x] of columnX.entries()) {
      symbols += group(
        X(x),
        Y(halfDepth * sign),
        stroke(`M0 ${2 * sign}v${2.7 * sign}`, '#708486', 0.71) +
          text(0, 9.6 * sign + 2.68, columnName(i, 0)[0], 8.06, 820, slate, 'middle'),
      )
    }
    for (const [i, z] of columnZ.entries()) {
      symbols += group(
        X(halfWidth * sign),
        Y(z),
        stroke(`M${2 * sign} 0h${2.7 * sign}`, '#708486', 0.71) +
          text(9.61 * sign, 2.8, columnName(0, i).slice(1), 8.06, 820, slate, 'middle'),
      )
    }
  }
  return symbols
}

export function stairLinks(level) {
  return stairs
    .map(({ x, w, top, foot }) => {
      const name = x === 0 ? 'Main stair' : x < 0 ? 'West stair' : 'East stair'
      const width = Math.max(perMetre * w, 18)
      const label = name + ' to the ' + (level ? 'ground' : 'upper') + ' floor'
      return `<a class="stair" href="#level-${2 - level}" aria-label="${label}" title="${label}" style="left:${X(x) - width / 2}pt;top:${Y(top)}pt;width:${width}pt;height:${Y(foot) - Y(top)}pt"></a>`
    })
    .join('')
}

export function floorPlan(drawings, level) {
  const thisFloor = drawings.filter((d) => d.area.level === level)
  const inside = thisFloor.filter((d) => d.area.id !== 'stairs' && !d.area.id.startsWith('outdoor'))
  const areas = plots.filter((p) => p.level === level)
  const desks = sorters.filter((s) => s.level === level)
  const devices = inside.flatMap((d) => d.devices).filter((d) => d.kind !== 'sorter')
  const symbols = [...new Set(devices.map((d) => d.kind))]
  // The projection controls live in the game layer, outside the blueprints.
  if (!level) devices.push(projectorSpot)
  const games =
    level === 0 ? device(X(table.x), Y(table.z), 'pool') + device(X(tennis.x), Y(tennis.z), 'tennis') : ''
  const svg = [
    level === 0 ? cityWalk(thisFloor) : wings(),
    rect(X(-halfWidth), Y(-halfDepth), halfWidth * 2 * perMetre, halfDepth * 2 * perMetre, white),
    ...areas.map(tint),
    sitePlan(inside, level),
    axes(),
    ...stairs.map((stair) => stairSymbol(stair, level)),
    ...areas.map(caption),
    ...desks.map((desk) => dispatch(X(desk.x), Y(desk.z), desk)),
    ...devices.map((d) => device(X(d.x), Y(d.z), d.kind)),
    games,
    level === 0 ? southEntry() + stops.map(boardMarker).join('') : startingPoint(),
  ].join('')
  return { svg, desks, symbols, areas, devices }
}
