import { portal } from './entrance.ts'
import { blueprint, rise, type Drawing, type Floor, type Surface, type Zone } from './kit.ts'
import {
  halfWidth as W,
  halfDepth as D,
  stairs,
  plot,
  dividerX,
  columnX,
  columnZ,
  columnName,
} from './layout.ts'

const pi = Math.PI
const red = 0xb63920
const iron = 0x50504c
function facade(side: Zone, width: number, steps: number, door = false) {
  function base(x: number, span: number) {
    side.block(x, 0, span, 0.16, rise)
    side.box('ink', x, 0.18, 0, span, 0.36, 0.24)
    side.box('metal', x, 0.41, 0, span, 0.09, 0.25)
  }
  if (door) {
    const gap = 1.186
    const section = width * 0.5 - gap
    for (const sign of [-1, 1]) base(sign * (gap + 0.5 * section), section)
    portal(side)
  } else base(0, width)
  side.box(0x787874, 0, 4.46, 0, width, 1.3, 0.28)
  side.box('metal', 0, 3.8, 0, width, 0.12, 0.25)
  const span = width / steps
  for (let i = 0; i < steps; i++) {
    const x = (i - (steps - 1) * 0.5) * span
    const bay = side.local(x, 0, 0)
    const entrance = door && Math.abs(x) < 3
    if (entrance) continue
    const opaque = i % 9 === 0 || i % 9 === 1
    bay.box('metal', -span * 0.5, 2.1, 0, 0.11, 3.55, 0.22)
    if (opaque) {
      bay.box(i % 2 === 0 ? 'stone' : 'white', 0, 2.1, 0, span - 0.07, 3.6, 0.195)
      bay.box('ink', 0, 0.25, 0.13, span, 0.19, 0.03)
      continue
    }
    bay.box('glass', 0, 2.05, 0, span - 0.06, 3.54, 0.025)
    bay.box('metal', 0, 2.75, 0, span, 0.06, 0.14)
    {
      const detail = bay.detail(14)
      detail.box(iron, 0, 3.62, 0.15, span - 0.09, 0.1, 0.16)
      const drop = 0.1 + Math.pow(side.rand(), 3) * 1.7
      detail.box(0xc2bdab, 0, 3.57 - drop * 0.5, 0.108, span - 0.13, drop, 0.016)
      detail.box(0x787874, 0, 3.57 - drop, 0.11, span - 0.12, 0.022, 0.022)
      if (i % 2 === 1) {
        detail.box(0xbdc1c2, 0, 0.21, 0.205, span * 0.75, 0.25, 0.14)
        for (let j = -5; j <= 5; j++) detail.box(0x676867, j * span * 0.063, 0.21, 0.281, 0.015, 0.21, 0.009)
      }
    }
  }
}

function ceiling(s: Zone, x0: number, x1: number, z0: number, z1: number, level: Floor) {
  const w = x1 - x0,
    d = z1 - z0
  const c = s.local((x0 + x1) / 2, 0, (z0 + z1) / 2)
  c.box(level === 1 ? 0x646869 : 0x74736c, 0, 5.17, 0, w, 0.16, d)
  const xSegments = Math.max(1, Math.ceil(w / 7.5)),
    zSegments = Math.max(1, Math.ceil(d / 6.5))
  const fine = c.detail(18)
  for (let i = 0; i < xSegments; i++) {
    const x = ((i + 0.5) / xSegments - 0.5) * w
    const left = x - (w / xSegments) * 0.34
    c.box(iron, left, 4.85, 0, 0.13, 0.48, d)
    c.box(0x6e6e68, left, 4.61, 0, 0.27, 0.055, d)
    c.pipe(0x928e81, x, 4.78, -d * 0.5, x, 4.78, d * 0.5, 0.19)
    c.pipe(red, x + 0.4, 4.77, -d * 0.5, x + 0.4, 4.77, d * 0.5, 0.055)
    for (let j = 0; j < zSegments; j++) {
      const z = ((j + 0.5) / zSegments - 0.5) * d
      for (const dz of [-1.3, 1.3]) {
        fine.cyl(iron, x, 4.78, z + dz, 0.203, 0.045, 0.203, pi / 2)
        fine.box('metal', x, 4.56, z + dz, 0.54, 0.028, 0.04)
        for (const dx of [-0.23, 0.23]) fine.box('metal', x + dx, 4.83, z + dz, 0.018, 0.49, 0.018)
      }
      const wx = x + c.drawing.area.x + (x0 + x1) / 2,
        wz = z + c.drawing.area.z + (z0 + z1) / 2
      if (
        (level === 0 && ((Math.abs(wx) < 10 && wz > 20) || (wx >= 10 && wx <= 30 && wz >= 10 && wz <= 27))) ||
        (level === 1 && Math.abs(wx) < 6 && wz > 20)
      )
        continue
      const fixture = c.local(x + 0.95, 0, z, i % 2 === 1 ? 0 : pi / 2)
      const tint = (i + j + level) % 5 === 0 ? 'ice' : 'light'
      fixture.box('ink', 0, 4.34, 0, 3.1, 0.13, 0.13)
      fixture.box(tint, 0, 4.269, 0, 3, 0.023, 0.11)
      const f = fixture.detail(20)
      for (const dir of [-1, 1]) f.pipe('metal', dir * 1.29, 4.36, 0, dir * 1.29, 5.1, 0, 0.008)
    }
  }
  for (let j = 0; j < zSegments; j++) {
    const z = ((j + 0.5) / zSegments - 0.5) * d
    c.pipe(red, -w / 2, 4.43, z - 1.35, w / 2, 4.43, z - 1.35, 0.045)
    c.box(0x414344, 0, 4.41, z + 1.67, w, 0.115, 0.34)
    fine.box(0x656760, 0, 4.38, z + 1.45, w, 0.028, 0.03)
    for (let x = -w / 2 + 1; x < w / 2; x += 3.5) {
      fine.pipe(0x656760, x, 4.37, z + 1.46, x, 4.37, z + 1.89, 0.022)
      fine.pipe(0x656760, x, 4.37, z + 1.51, x, 5.1, z + 1.51, 0.012)
      fine.pipe(0x656760, x, 4.37, z + 1.84, x, 5.1, z + 1.84, 0.012)
      fine.cyl(0xb6ad92, x, 4.37, z - 1.35, 0.035, 0.09)
    }
  }
}

function slab(s: Zone, top: Floor) {
  const exterior: Surface = top ? 'carpet' : 'stone'
  function patch(x0: number, x1: number, z0: number, z1: number) {
    const x = (x1 + x0) * 0.5,
      z = (z1 + z0) * 0.5,
      w = x1 - x0,
      d = z1 - z0
    if (top) {
      ceiling(s, x0, x1, z0, z1, 0)
      s.box(0xe4dfd2, x, 5.294, z, w, 0.172, d)
      s.box(exterior, x, rise - 0.019, z, w, 0.038, d)
    } else {
      s.box(exterior, x, -0.09, z, w, 0.18, d)
    }
  }
  if (!top) {
    patch(-W, W, -D, D)
    return
  }
  // Keep the gaps in both upper finishes and the lower service ceiling.
  const [center, west, east] = stairs
  patch(-W, W, -D, west.top)
  patch(-W, west.x - west.w * 0.5, west.top, west.foot)
  patch(west.x + west.w * 0.5, east.x - east.w * 0.5, west.top, west.foot)
  patch(east.x + east.w * 0.5, W, west.top, west.foot)
  patch(-W, W, west.foot, center.top)
  patch(-W, -center.w * 0.5, center.top, center.foot)
  patch(center.w * 0.5, W, center.top, center.foot)
  patch(-W, W, center.foot, D)
}

export function building(): Drawing[] {
  const pieces: Drawing[] = []
  for (const level of [0, 1] as const) {
    pieces.push(
      blueprint(plot('structure' + level, 'Architecture', level, -W, W, -D, D), (s) => {
        facade(s.local(0, 0, -D), W * 2, 48)
        facade(s.local(0, 0, D, pi), W * 2, 48, !level)
        facade(s.local(-W, 0, 0, pi / 2), D * 2, 32)
        facade(s.local(W, 0, 0, -pi / 2), D * 2, 32)
        if (!level) {
          slab(s, 0)
          slab(s, 1)
        } else ceiling(s, -W, W, -D, D, 1)
        for (const [i, x] of columnX.entries()) {
          for (const [j, z] of columnZ.entries()) {
            if (!level && x === 9.15 && z === 34.93) continue
            const post = s.local(x, 0, z)
            const base: Surface = x > 0 && z === 8 ? 0xedbd1b : level && x < 0 ? 'ply' : 'stone'
            post.wall(base, 0, 0, 0.69, 0.69, 5.13)
            post.box('metal', 0, 0.09, 0, 0.73, 0.16, 0.73)
            post.box('ink', 0, 4.95, 0, 0.85, 0.28, 0.85)
            post.shade(0, 0, 2.2, 2.2, 0.027, 0.54)
            for (let face = 0; face < 4; face++) {
              const marker = post.local(0, 0, 0, face * pi * 0.5).detail(21)
              marker.box(0x22282c, 0, 2.117, 0.352, 0.497, 0.291, 0.021)
              marker.box(level ? 0x5daab2 : 0xf2ba3e, -0.201, 2.117, 0.365, 0.046, 0.237, 0.006)
              marker.text(
                '0' + (level + 1) + ' / ' + columnName(i, j),
                0.036,
                2.119,
                0.365,
                0.358,
                0.141,
                0xfff3da,
                null,
                0,
                0,
                'mono',
              )
            }
          }
        }
      }),
    )
  }
  pieces.push(blueprint(plot('stairs', 'Main stairs', 0, -W, W, -D, D), circulation))
  return pieces
}

function handrail(s: Zone, x: number, foot: number, top: number, tint: Surface, glass = false) {
  const len = foot - top
  const slope = Math.atan(rise / len)
  const edge = 1.04
  s.pipe(tint, x, edge, foot, x, edge + rise, top, 0.044)
  s.pipe(tint, x, edge, foot, x, edge, foot + 0.45, 0.044)
  s.pipe(tint, x, edge + rise, top, x, edge + rise, top - 0.44, 0.044)
  s.block(x, (foot + top) * 0.5, 0.095, len + 0.4, rise + 1.18)
  if (glass) {
    s.box('glass', x, rise / 2 + 0.52, (foot + top) * 0.5, 0.046, 1.02, Math.hypot(len, rise), 0, slope)
    s.beam('steel', x, 0.21, foot, x, 0.21 + rise, top, 0.11, 0.23)
  } else {
    s.pipe(tint, x, edge * 0.66, foot, x, edge * 0.66 + rise, top, 0.028)
    for (let i = 0; i <= 14; i++) {
      const t = i / 14,
        z = foot - t * len,
        y = t * rise
      s.pipe(tint, x, Math.max(0.02, y - 0.12), z, x, y + edge, z, 0.028)
      s.cyl('steel', x, y + 0.07, z, 0.067, 0.06)
    }
  }
}
function tread(
  s: Zone,
  x: number,
  w: number,
  foot: number,
  top: number,
  count: number,
  material: Surface,
  edge: Surface,
  tiers = false,
) {
  const run = (foot - top) / count
  const step = rise / count
  for (let i = 0; i < count; i++) {
    const z = foot - (i + 0.5) * run
    const y = (i + 1) * step
    s.box(material, x, y / 2, z, w, y, run + 0.001)
    s.box(edge, x, y - 0.018, z + run * 0.5, w, 0.036, 0.045)
    if (tiers) {
      for (let j = 0; j < 3; j++) {
        if ((i * 2 + j) % 5 === 1) continue
        const color = [0x35343a, 0xe65d26, 0x506d72, 0xe4b642, 0x33353b][(i * 7 + j * 3) % 5]
        s.soft(color, x + (j - 1) * 1.19, y + 0.027, z, 0.82, 0.065, 0.48, s.rand() * 0.08 - 0.04)
      }
    } else if (i % 3 === 0)
      s.box('light', x - w * 0.38, y - step * 0.6, z + run * 0.5 + 0.003, 0.18, 0.026, 0.012)
  }
}
function circulation(s: Zone) {
  const [center, ...sides] = stairs
  for (const { x, w, top, foot } of sides) {
    const t = s.local(x, 0, 0)
    tread(t, 0, w, foot, top, 30, 'walnut', 'steel')
    t.block(0, top + 0.02, w, 0.09, rise - 0.02)
    for (const dir of [-1, 1]) {
      handrail(t, dir * (w * 0.5 - 0.14), foot, top, 0xde5a2a)
      t.wall('white', dir * w * 0.5, (foot + top) * 0.5, 0.1, foot - top, rise)
      t.glaze(dir * w * 0.5, (foot + top) * 0.5, foot - top, 1.13, pi / 2)
      t.local(0, rise, 0).glaze(dir * w * 0.5, (foot + top) * 0.5, foot - top, 1.13, pi / 2)
      t.box('ply', dir * (w * 0.5 + 0.05), 2.25, (foot + top) * 0.5, 0.04, 4.47, foot - top)
      t.text(
        dir < 0 ? '02   /   CO-WORKING    ↗' : '↖    02   /   CO-WORKING',
        dir * (w * 0.5 + 0.075),
        2.1,
        (foot + top) * 0.5,
        5,
        0.52,
        0x202834,
        null,
        (dir * pi) / 2,
      )
    }
    t.wall('glass', 0, foot, w, 0.057, 1.23, rise)
    t.box('metal', 0, rise + 1.22, foot, w, 0.06, 0.097)
    t.box('ink', 0, 3.19, foot + 0.01, w, 0.51, 0.17)
    t.text(
      x < 0 ? '↑    WEST STAIR    02' : '↑    EAST STAIR    02',
      0,
      3.19,
      foot + 0.11,
      w - 0.19,
      0.28,
      0xfff1b4,
    )
    t.box('ink', 0, rise + 2.98, top, w, 0.45, 0.13)
    t.text(
      x < 0 ? 'WEST    ↓    01' : 'EAST    ↓    01',
      0,
      rise + 2.98,
      top - 0.08,
      w - 0.24,
      0.27,
      0xffe0a1,
      null,
      pi,
    )
    for (const dx of [-1, 1]) {
      t.box('metal', dx, 4.13, foot, 0.025, 1.8, 0.025)
      t.box('metal', dx, rise + 4, top, 0.028, 2, 0.028)
    }
  }
  const { foot, top, w } = center
  const [, walk, tier, r, far] = dividerX
  tread(s, (walk + tier) * 0.5, tier - walk, foot, top, 30, 'walnut', 0x30241d)
  tread(s, (tier + r) * 0.5, r - tier, foot, top, 15, 'ply', 'oak', true)
  s.block(0, top + 0.045, w, 0.1, rise - 0.005)
  s.box(0xe8e4d9, 0, rise - 0.16, top, w, 0.29, 0.12)
  for (const x of [walk, tier, r]) handrail(s, x, foot, top, red)
  for (const side of [-1, 1]) {
    const x = side * (far + r) * 0.5
    const width = far - r
    // Filled skirt behind the moving escalator steps.
    s.beam('metal', x, -0.37, foot, x, rise - 0.37, top, width - 0.04, 0.5)
    for (const dir of [-1, 1]) {
      const dx = x + dir * (width / 2 - 0.15)
      handrail(s, dx, foot, top, 'ink', true)
      s.beam('steel', dx, 0.11, foot, dx, rise + 0.11, top, 0.23, 0.17)
      s.box('steel', dx, 0.45, foot + 0.41, 0.12, 0.9, 0.55)
      s.cyl('ink', dx, 0.77, foot + 0.42, 0.26, 0.11, 0.26, 0, pi / 2)
      s.box('ink', dx, rise + 0.48, top - 0.36, 0.12, 0.85, 0.65)
      s.cyl('ink', dx, rise + 0.8, top - 0.35, 0.24, 0.11, 0.24, 0, pi / 2)
      s.block(dx, foot + 0.33, 0.135, 0.57, 1.09)
      s.block(dx, top - 0.32, 0.14, 0.62, 1.1, rise)
    }
    for (const [y, z] of [
      [0, foot + 0.48],
      [rise, top - 0.48],
    ]) {
      s.box('steel', x, y + 0.016, z, width - 0.17, 0.027, 0.94)
      for (let i = -9; i <= 9; i++) s.box(iron, x + i * 0.072, y + 0.031, z, 0.012, 0.004, 0.79)
    }
    const upper = s.local(0, rise, 0)
    const sx = side * w * 0.5
    s.wall('white', sx, 14.5, 0.17, 13, rise)
    for (const level of [0, 1]) {
      const f = level ? upper : s
      const grid = f.local(sx - side * 0.1, 0, 14.5, (side * pi) / 2)
      for (let i = -5; i <= 5; i++) {
        for (let j = 0; j < 4; j++) {
          const x = i * 1.16,
            y = 0.51 + j * 1.02
          if (j === 0 || f.rand() < 0.46) grid.box('ply', x, y, 0, 1.14, 1, 0.08)
          else grid.box(0x41403c, x, y, 0.025, 1.14, 1, 0.08)
          if (j > 0 && (i + 13 * j) % 5 === 1) {
            grid.box('ink', x, y - 0.43, 0, 1.09, 0.12, 0.43)
            grid.plant(x, y - 0.42, -0.05, 0.77, 0xbba787)
          }
        }
        grid.box('ink', i * 1.16 - 0.58, 2.08, 0, 0.058, 4.16, 0.17)
      }
      for (let i = 0; i <= 4; i++) grid.box('ink', 0, i * 1.02, 0, 13, 0.056, 0.17)
      grid.block(0, 0, 13, 0.19, 4.12)
    }
  }
  s.box('white', 0, rise - 0.2, foot, w, 0.42, 0.1)
  s.block(0, foot, w, 0.12, 1.24, rise)
  s.box('ink', 0, rise + 2.81, top - 1.05, 7, 0.54, 0.15)
  s.text('SmArt.Point    /    02', 0, rise + 2.8, top - 0.955, 5.9, 0.46, 0xfff2d8)
  for (const dx of [-3.1, 3.1])
    s.pipe('metal', dx, rise + 3.02, top - 1.05, dx, rise + 5.1, top - 1.05, 0.012)
}
