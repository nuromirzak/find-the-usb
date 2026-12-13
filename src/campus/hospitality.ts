import type { Surface, Zone } from './kit.ts'

const PI = Math.PI
const east = PI / 2
const west = -east
const sides = [-1, 1]
const cream = 0xf5e8cd
const claret = 0x933c38
const mint = 0x48937b
const pine = 0x174443
const saffron = 0xe6a334
const mango = 0xe37636
const ivory = 0xfaf5e6
const ink = 0x202227
const coffee = 0x533328

export function potted(s: Zone, x: number, z: number, h = 1.6, pot: Surface = 'stone') {
  s.plant(x, 0.012, z, h, pot)
  const w = Math.min(0.58, h * 0.28)
  s.block(x, z, w, w, h * 0.54)
}

// Coordinates for small props are measured from the supporting surface.
export function cup(s: Zone, x: number, y: number, z: number, colour: Surface = cream, latte = false) {
  const c = s.local(x, y, z, s.rand() * PI)
  c.shade(0, 0, 0.22, 0.22, 0.002, 0.58)
  c.cyl(colour, 0, 0.056, 0, 0.037, 0.112, 0.049)
  c.cyl(ivory, 0, 0.11, 0, 0.051, 0.009)
  c.cyl(latte ? 0xb67237 : coffee, 0, 0.1155, 0, 0.045, 0.002)
  if (latte) {
    c.oval(cream, 0, 0.117, 0, 0.025, 0.003, 0.048)
    for (const side of sides) c.oval(cream, side * 0.012, 0.117, 0.007, 0.022, 0.003, 0.033, side * 0.55)
  } else c.cyl(pine, 0, 0.06, 0, 0.044, 0.044, 0.048)
}

export function bottles(s: Zone, x: number, y: number, z: number, count: number) {
  for (let i = 0; i < count; i++) {
    const mat = [0x603120, 0x97723a, 0x244d38, 0x883729][i % 4]
    const px = x + i * 0.12
    const h = 0.17 + 0.065 * s.rand()
    s.cyl(mat, px, y + h / 2, z, 0.046, h)
    s.cyl(mat, px, y + h + 0.024, z, 0.046, 0.048, 0.018)
    s.cyl(mat, px, y + h + 0.078, z, 0.018, 0.07)
    s.cyl(i % 2 ? 'brass' : 'metal', px, y + h + 0.112, z, 0.021, 0.024)
    s.cyl(i % 3 ? cream : claret, px, y + h * 0.51, z, 0.047, 0.088)
  }
}

export function reading(s: Zone, x: number, y: number, z: number) {
  const r = s.local(x, y, z, -0.15 + s.rand() * 0.31)
  r.shade(0, 0, 0.5, 0.6, 0.002, 0.32)
  r.box(cream, 0, 0.012, 0, 0.231, 0.022, 0.309)
  r.box(pine, 0, 0.025, 0, 0.234, 0.006, 0.31)
  r.text('Almaty', 0, 0.029, -0.076, 0.206, 0.069, ivory, null, 0, west, 'italic')
  r.box(saffron, 0.056, 0.029, 0.085, 0.045, 0.003, 0.047)
  r.pipe('brass', 0.14, 0.005, -0.04, 0.17, 0.005, 0.12, 0.005)
}

export function light(
  s: Zone,
  x: number,
  y: number,
  z: number,
  mat: Surface = 'ink',
  radius = 0.23,
  top = 4.1,
) {
  s.pipe('metal', x, top, z, x, y + 0.2, z, 0.009)
  s.cyl('brass', x, y + 0.235, z, 0.042, 0.115)
  s.cyl(mat, x, y + 0.109, z, radius, 0.218, 0.071)
  s.cyl('light', x, y, z, radius * 0.94, 0.011)
  s.oval('bulb', x, y - 0.017, z, 0.092, 0.09, 0.092)
}

export function chair(s: Zone, colour: Surface) {
  s.block(0, 0, 0.48, 0.49, 0.82)
  s.shade(0, 0, 0.95, 0.82)
  const n = s.detail(16)
  for (const i of sides) {
    for (const k of sides) n.beam('metal', 0.223 * i, 0.012, 0.208 * k, 0.141 * i, 0.43, 0.144 * k, 0.028)
    n.beam('metal', 0.18 * i, 0.435, -0.189, 0.174 * i, 0.766, -0.248, 0.025)
  }
  s.box(colour, 0, 0.445, 0, 0.474, 0.062, 0.444)
  s.box(colour, 0, 0.758, -0.24, 0.476, 0.238, 0.056, 0, -0.15)
  for (const side of sides)
    n.box(colour, 0.25 * side, 0.753, -0.215, 0.071, 0.233, 0.051, -side * 0.67, -0.15)
}

export function round(s: Zone, mat: Surface = 'oak', radius = 0.47, h = 0.76) {
  s.shade(0, 0, radius * 2.3, radius * 2.3, 0.018, 0.49)
  s.block(0, 0, 1.74 * radius, 1.74 * radius, h)
  s.cyl('metal', 0, 0.034, 0, radius * 0.56, 0.048, radius * 0.49)
  s.cyl('ink', 0, h * 0.5, 0, 0.049, h - 0.036)
  s.cyl('metal', 0, h - 0.058, 0, radius * 0.35, 0.046)
  s.cyl(mat, 0, h - 0.026, 0, radius, 0.052)
}

export function bistro(s: Zone, colour: Surface, count = 3, mat: Surface = 'oak') {
  round(s, mat)
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * PI) / count
    const r = 0.763 + 0.14 * s.rand()
    chair(s.local(-Math.sin(a) * r, 0, -Math.cos(a) * r, a + s.rand() * 0.25 - 0.12), colour)
  }
  const n = s.detail(11)
  if (n.rand() > 0.35) cup(n, -0.2, 0.76, 0.089, ivory, true)
  if (n.rand() > 0.5) reading(n, 0.1, 0.76, -0.085)
  else n.plant(0.04, 0.76, -0.03, 0.33, cream)
}

export function trestle(s: Zone, width: number, h = 0.79, mat: Surface = 'oak') {
  s.block(0, 0, width, 0.91, h)
  s.shade(0, 0, width * 1.4, 1.75)
  s.box(mat, 0, h - 0.035, 0, width, 0.07, 0.94)
  for (const i of sides) {
    const x = i * (width * 0.5 - 0.19)
    s.box('metal', x, 0.038, 0, 0.065, 0.062, 0.834)
    for (const k of sides) s.box('metal', x, h * 0.5, 0.383 * k, 0.065, h - 0.06, 0.063)
    s.box('metal', 0, h - 0.105, 0.316 * i, width - 0.33, 0.076, 0.056)
  }
}

export function cabinet(
  s: Zone,
  width: number,
  h: number,
  mat: Surface = 'ply',
  top: Surface = 'stone',
  depth = 0.76,
) {
  s.block(0, 0, width, depth, h)
  s.shade(0, 0, width * 1.6, depth * 1.94)
  s.box('ink', 0, (h - 0.04) * 0.5, 0, width - 0.066, h - 0.04, depth - 0.088)
  s.box(top, 0, h - 0.03, 0, width, 0.06, depth)
  const m = s.detail(21)
  const divisions = Math.ceil(width / 0.65)
  const unit = (width - 0.074) / divisions
  for (let i = 0; i < divisions; i++) {
    const x = unit * (i - (divisions - 1) * 0.5)
    m.box(mat, x, h * 0.5 + 0.015, depth * 0.5 - 0.028, unit - 0.012, h - 0.163, 0.047)
    m.box('brass', x, h - 0.136, depth * 0.5, 0.121, 0.014, 0.032)
  }
  for (const side of sides)
    s.box(mat, (width * 0.5 - 0.02) * side, h * 0.5 + 0.015, 0, 0.032, h - 0.16, depth - 0.07)
  s.box(mat, 0, h * 0.5 + 0.015, -depth * 0.5 + 0.025, width - 0.052, h - 0.16, 0.035)
}

function sandwichBoard(s: Zone, word: string, subtitle: string, accent: number) {
  s.block(0, 0, 0.68, 0.53, 1.08)
  s.shade(0, 0, 1.14, 0.83)
  for (const face of [0, PI]) {
    const a = s.local(0, 0, 0, face)
    a.box('ink', 0, 0.64, 0.131, 0.625, 0.818, 0.044, 0, -0.22)
    for (const side of sides) a.box('oak', 0.328 * side, 0.546, 0.145, 0.048, 1.096, 0.049, 0, -0.22)
    for (const y of [0.22, 1.07]) a.box('oak', 0, y, 0.131 - (y - 0.64) * 0.223, 0.69, 0.05, 0.061, 0, -0.22)
    a.text(word, 0, 0.791, 0.124, 0.55, 0.132, ivory, null, 0, -0.22)
    a.text(subtitle, 0, 0.47, 0.197, 0.49, 0.086, accent, null, 0, -0.22, 'normal')
    a.box('brass', 0, 0.616, 0.16, 0.335, 0.006, 0.005)
  }
}

// ---- Roast Café. An open timber-framed kiosk around a walk-through bar. ----

function espresso(s: Zone) {
  s.device('espresso', 0, 0.302, 0, 1.158, 0.59, 1.063)
  s.shade(0, 0, 1.56, 0.94, 0.003, 0.75)
  s.box('metal', 0, 0.048, 0, 1.12, 0.094, 0.64)
  s.soft('steel', 0, 0.286, -0.153, 1.075, 0.432, 0.282)
  s.soft(pine, 0, 0.427, 0, 1.14, 0.211, 0.638)
  s.box('steel', 0, 0.54, 0, 1.029, 0.039, 0.536)
  const n = s.detail(14)
  for (let i = 0; i < 13; i++) n.box('steel', (i - 6) * 0.075, 0.098, 0.17, 0.034, 0.009, 0.195)
  for (const x of [-0.314, 0, 0.314]) {
    n.cyl('steel', x, 0.285, 0.139, 0.07, 0.106)
    n.pipe('ink', x, 0.255, 0.178, x + 0.036, 0.255, 0.404, 0.022)
    n.cyl('steel', x, 0.225, 0.141, 0.011, 0.041)
    n.box('ink', x, 0.46, 0.323, 0.194, 0.068, 0.015)
    for (let i = -1; i <= 1; i++) n.box(i ? 'bulb' : 'ice', x + i * 0.048, 0.46, 0.332, 0.025, 0.022, 0.002)
    for (let i = 0; i < 2; i++) n.cyl(cream, x, 0.608, -0.095 + i * 0.143, 0.056, 0.099, 0.033)
  }
  for (const side of sides) {
    n.pipe('steel', 0.485 * side, 0.315, 0.139, 0.548 * side, 0.12, 0.29, 0.012)
    n.cyl('brass', 0.474 * side, 0.427, 0.338, 0.041, 0.065, 0.045, east)
  }
  const grinder = s.local(1, 0, -0.044, 0)
  grinder.block(0, 0.021, 0.269, 0.297, 0.799)
  grinder.box('metal', 0, 0.209, 0, 0.269, 0.417, 0.255)
  grinder.cyl('ink', 0, 0.455, 0, 0.113, 0.119)
  grinder.cyl(coffee, 0, 0.624, 0, 0.072, 0.283, 0.146)
  grinder.cyl('glass', 0, 0.645, 0, 0.076, 0.31, 0.155)
  grinder.cyl('metal', 0, 0.804, 0, 0.159, 0.025)
  grinder.box('steel', 0, 0.321, 0.159, 0.151, 0.102, 0.132)
  grinder.box('ink', 0, 0.035, 0.164, 0.27, 0.07, 0.145)
}

function pastry(s: Zone) {
  s.block(0, 0, 1.953, 0.676, 0.774)
  s.box('metal', 0, 0.046, 0, 1.944, 0.092, 0.666)
  s.box('glass', 0, 0.408, 0.32, 1.93, 0.638, 0.013)
  const n = s.detail(12)
  for (const side of sides) {
    s.box('glass', side * 0.951, 0.408, 0, 0.014, 0.646, 0.633)
    for (const face of sides) s.box('brass', side * 0.955, 0.418, face * 0.311, 0.023, 0.701, 0.024)
  }
  for (let i = 0; i < 2; i++) {
    const y = 0.099 + i * 0.309
    s.box('steel', 0, y, 0, 1.92, 0.018, 0.634)
    for (let j = 0; j < 3; j++) {
      const tx = (j - 1) * 0.605
      n.box('ply', tx, y + 0.022, 0, 0.549, 0.022, 0.515)
      for (let k = 0; k < 6; k++) {
        const p = n.local(tx + ((k % 3) - 1) * 0.171, y + 0.035, k < 3 ? -0.107 : 0.107, s.rand() * 0.2)
        if (!i) {
          p.cyl(0x88462c, 0, 0.044, 0, 0.055, 0.082, 0.071)
          p.oval(j === 1 ? coffee : 0xd18a44, 0, 0.091, 0, 0.155, 0.083, 0.152)
          p.cyl(j === 2 ? claret : cream, 0, 0.127, 0, 0.021, 0.015)
        } else {
          p.oval(0xc88333, 0, 0.05, 0, 0.12, 0.096, 0.18)
          for (const r of [-1, 0, 1]) p.box(0xf8d698, 0.01 * r, 0.098, 0.043 * r, 0.058, 0.005, 0.011, 0.27)
        }
      }
      n.box('ink', tx, y + 0.044, 0.277, 0.178, 0.067, 0.013, 0, -0.3)
      n.box(cream, tx, y + 0.047, 0.285, 0.109, 0.009, 0.002, 0, -0.3)
    }
    s.box('light', 0, y + 0.292, 0.28, 1.81, 0.019, 0.018)
  }
  s.box('metal', 0, 0.745, 0, 1.97, 0.04, 0.687)
  s.box('oak', 0, 0.77, 0, 2, 0.02, 0.7)
}

function cafeCounter(s: Zone) {
  // The receipt rail is left bare on its customer-facing half for the CUP clue.
  const bar = s.local(0, 0, -2.77)
  cabinet(bar, 10.9, 1, 'walnut', 'stone', 1.04)
  bar.box('oak', 0, 0.518, 0.522, 10.84, 0.822, 0.056)
  for (let i = -44; i <= 44; i++) bar.detail(16).box('walnut', i * 0.121, 0.514, 0.559, 0.039, 0.819, 0.022)
  bar.box('brass', 0, 0.921, 0.558, 10.91, 0.031, 0.046)
  bar.box('light', 0, 0.1, 0.55, 10.7, 0.014, 0.014)
  espresso(bar.local(-3.717, 1, 0))
  bottles(bar.detail(11), -5.045, 1, -0.135, 5)
  pastry(bar.local(2.49, 1, -0.014))
  bar.site('case', 4.63, 1, 0.248)
  bar.evidence('cup', 0.016, 1, 0.25)
  const n = bar.detail(12)
  n.box('ink', -0.86, 1.033, 0.022, 0.433, 0.066, 0.327)
  n.box('metal', -0.86, 1.175, 0, 0.102, 0.277, 0.09)
  n.soft('metal', -0.86, 1.32, 0.066, 0.443, 0.269, 0.036, 0, -0.22)
  n.box(0x183e41, -0.86, 1.32, 0.087, 0.42, 0.242, 0.007, 0, -0.22)
  n.text('Roast', -0.86, 1.32, 0.092, 0.27, 0.103, cream, null, 0, -0.22, 'italic')
  n.box('ink', 0.031, 1.072, -0.167, 0.31, 0.144, 0.21)
  n.cyl('white', 0.032, 1.16, -0.18, 0.056, 0.171, 0.056, 0, east)
  n.box('white', 0.031, 1.187, -0.102, 0.144, 0.006, 0.145, 0, 0.28)
  n.box('ink', 0.927, 1.096, 0.113, 0.48, 0.192, 0.316)
  for (let i = 0; i < 3; i++) {
    const px = 0.79 + i * 0.132
    const h = 0.176 + i * 0.0225
    n.cyl(cream, px, 1.192 + h / 2, 0.112, 0.048, h, 0.052)
    for (let k = 0; k < 5; k++) n.cyl(ivory, px, 1.37 + i * 0.0225 - k * 0.015, 0.112, 0.053, 0.006)
  }
  for (const [x, label] of [
    [0, 'RECEIPTS'],
    [4.45, 'PICK UP'],
  ] as const) {
    bar.box(pine, x, 0.647, 0.581, 1.33, 0.323, 0.042)
    bar.text(label, x, 0.647, 0.604, 1.08, 0.154, ivory)
  }
}

function pantry(s: Zone) {
  // Broad service aisle behind the till, with access from both ends.
  s.wall(pine, 0, -7.65, 12.93, 0.216, 3.82)
  s.box('walnut', 0, 1.874, -7.767, 12.88, 3.728, 0.035)
  s.text('ROAST  CAFÉ', 0, 2.21, -7.791, 5.2, 0.563, cream, null, PI)
  s.text('SLOW BAR   /   ALMATY', 0, 1.58, -7.791, 3.5, 0.209, cream, null, PI, 0, 'mono')
  cabinet(s.local(0, 0, -7.12), 11.96, 0.936, 'oak', 'tile')
  const n = s.detail(16)
  for (const side of sides) {
    for (const y of [1.59, 2.31]) {
      s.box('oak', 4.702 * side, y, -7.337, 2.413, 0.061, 0.388)
      s.box('bulb', 4.702 * side, y - 0.033, -7.181, 2.272, 0.017, 0.017)
      if (y < 2) n.plant(4.978 * side, y + 0.03, -7.304, 0.52, 'ply')
      for (let j = 0; j < 7; j++) {
        const x = side * (3.718 + j * 0.28)
        if (y < 2 && (j === 4 || j === 5)) continue
        const h = 0.282 + 0.113 * s.rand()
        n.box(
          [claret, cream, coffee, 'walnut'][j % 4] as Surface,
          x,
          y + 0.03 + h * 0.5,
          -7.323,
          0.21,
          h,
          0.163,
        )
        n.box(j % 4 === 1 ? pine : cream, x, y + 0.03 + h * 0.5, -7.238, 0.122, 0.149, 0.009)
        n.box('brass', x, y + 0.041 + h, -7.323, 0.21, 0.02, 0.132)
      }
    }
    s.plant(5.587 * side, 0.936, -7.017, 0.932, 0xc59065)
    bottles(n, 3.66 * side, 0.936, -7.18, 6)
  }
  for (const [i, label, lines] of [
    [-1, 'CLASSICS', ['Espresso      850', 'Flat white   1250', 'Cappuccino   1450']],
    [0, 'SLOW BAR', ['V60          1300', 'Chemex       1650', 'Cold brew    1450']],
    [1, 'BAKERY', ['Croissant     950', 'Walnut bun    800', 'Muffin        850']],
  ] as const) {
    const x = i * 2.02
    s.box('oak', x, 2.166, -7.486, 1.93, 1.211, 0.087)
    s.box('ink', x, 2.166, -7.427, 1.851, 1.144, 0.042)
    s.text(label, x, 2.486, -7.402, 1.25, 0.162, 0xf9c981)
    lines.forEach((line, j) =>
      n.text(line, x, 2.181 - 0.173 * j, -7.4, 1.511, 0.14, ivory, null, 0, 0, 'mono'),
    )
    n.box('brass', x, 2.338, -7.399, 1.42, 0.011, 0.008)
  }
  n.box('steel', -0.6, 0.941, -7.108, 1.1, 0.024, 0.573)
  n.box('ink', -0.6, 0.956, -7.108, 0.93, 0.017, 0.482)
  n.pipe('steel', -0.61, 0.944, -7.424, -0.61, 1.34, -7.424, 0.019)
  n.pipe('steel', -0.61, 1.34, -7.424, -0.61, 1.34, -7.095, 0.019)
  n.pipe('steel', -0.61, 1.34, -7.095, -0.61, 1.278, -7.095, 0.019)
}

export function grounds(s: Zone) {
  s.floor('tile', 0, -4.475, 13.32, 6.94)
  for (const side of sides) {
    s.box('ply', 0, 3.437, -4.42 + 3.19 * side, 13.51, 0.634, 0.263)
    s.box('oak', 6.633 * side, 3.437, -4.42, 0.221, 0.634, 6.284)
    s.box('light', 6.633 * side, 3.116, -4.42, 0.054, 0.016, 5.874)
    s.text('ROAST  CAFÉ', 6.762 * side, 3.421, -4.43, 4.23, 0.411, ivory, null, east * side)
    for (const z of [-7.526, -1.265]) {
      s.wall('metal', 6.589 * side, z, 0.119, 0.119, 3.739)
      s.box('brass', 6.589 * side, 0.189, z, 0.135, 0.368, 0.135)
    }
    potted(s, 6.615 * side, -0.79, 1.932, pine)
  }
  for (let i = -6; i <= 6; i++) {
    s.box('metal', i, 3.617, -4.442, 0.062, 0.111, 6.251)
    if (i % 2 === 0) light(s, i, 2.48, -2.735, 'metal', 0.208, 3.626)
  }
  s.text('ROAST  CAFÉ', 0, 3.429, -1.091, 4.712, 0.462, ivory)
  s.box('light', 0, 3.11, -1.215, 12.92, 0.023, 0.082)
  for (const x of [-3, 0, 3]) s.glow(x, 2.394, -2.718, 1.41, 0xffbd77, 0.17)
  pantry(s)
  cafeCounter(s)
  const sideboard = s.local(-8.838, 0, -2.373, east)
  cabinet(sideboard, 3.318, 0.945, 'oak', 'walnut')
  sideboard.site('drawer', -0.776, 0.945, 0.151)
  sideboard.plant(1.231, 0.945, -0.072, 0.575, ivory)
  bottles(sideboard.detail(10), 0.117, 0.945, 0, 5)
  const long = s.local(-4.87, 0, 4.587)
  trestle(long, 5.22, 1.029, 'walnut')
  long.site('tin', 1.256, 1.029, -0.172, PI + 0.06)
  long.loose('mug', -1.201, 1.029, -0.246, -0.27)
  long.site('folder', -0.56, 1.029, 0.225)
  for (const x of [-1.948, -0.66, 0.66, 1.948]) {
    for (const k of sides) {
      if (x < 0 && x > -1 && k === 1) continue
      const stool = long.local(x, 0, k * (0.763 + 0.174 * s.rand()), s.rand())
      stool.block(0, 0, 0.425, 0.425, 0.696)
      stool.shade(0, 0, 0.874, 0.874)
      stool.cyl('oak', 0, 0.665, 0, 0.193, 0.065)
      for (const a of sides) {
        for (const b of sides)
          stool.detail(16).beam('metal', a * 0.176, 0.006, b * 0.176, a * 0.104, 0.642, b * 0.104, 0.029)
        stool.box('metal', 0, 0.23, a * 0.151, 0.302, 0.03, 0.032)
      }
    }
    light(long, x, 2.35, 0, 'brass', 0.217)
  }
  cup(long.detail(12), -1.865, 1.029, 0.123, cream, true)
  reading(long.detail(12), 1.972, 1.029, -0.187)
  long.plant(0.4, 1.029, 0, 0.423, ivory)
  sandwichBoard(s.local(-5.014, 0, 0.182, 0.495), 'SLOW BAR', 'V60   /   ICE', saffron)
  // Three sociable clusters. Keep the central aisle to the bar open.
  bistro(s.local(0.681, 0, 4.823, -0.253), 0xa56939, 3)
  bistro(s.local(4.367, 0, 4.521, 0.714), pine, 3)
  bistro(s.local(8.29, 0, -4.968, -0.217), 0xa56939, 3)
  const lounge = s.local(8.744, 0, 3.275, west)
  lounge.wall('walnut', 0, -0.314, 6.473, 0.093, 1.253)
  lounge.wall(pine, -0.922, 0.013, 4.502, 0.65, 0.431)
  lounge.soft(pine, -0.922, 0.807, -0.217, 4.534, 0.765, 0.163)
  for (let i = 0; i < 5; i++) lounge.soft(0x41635b, -2.7 + i * 0.877, 0.488, 0.081, 0.856, 0.116, 0.588)
  const end = lounge.local(2.34, 0, 0.062)
  cabinet(end, 1.422, 0.779, 'walnut', 'oak')
  lounge.block(-0.922, 0.081, 4.427, 0.588, 0.117, 0.429)
  lounge.site('album', -1.83, 0.548, 0.133, -0.088)
  sideboard.loose('mug', 0.731, 0.945, 0.186, 0.36)
  end.site('tote', 0, 0.779, 0.132)
  potted(s, 8.62, 7.23, 1.72)
  potted(s, -8.57, 6.965, 1.32)
}

// ---- Van Yard. Fictional street-food court beside the orange container. ----

const persimmon = 0xe95f24
const aqua = 0x198986
const berry = 0xb4385a
const glassBlue = 0x24424d

function wheel(s: Zone, side: number) {
  // Layer from the wheel well out so that the tire sits inside the painted lip.
  s.cyl('ink', 0, 0.417, side * 0.976, 0.393, 0.084, 0.393, east)
  s.cyl(0x1c1e21, 0, 0.37, side * 1.004, 0.362, 0.261, 0.362, east)
  s.cyl(0x333538, 0, 0.37, side * 1.137, 0.315, 0.021, 0.315, east)
  s.cyl('steel', 0, 0.37, side * 1.151, 0.233, 0.025, 0.233, east)
  s.cyl('metal', 0, 0.37, side * 1.169, 0.178, 0.022, 0.178, east)
  s.oval('steel', 0, 0.37, side * 1.18, 0.217, 0.217, 0.081)
  const n = s.detail(14)
  for (let i = 0; i < 8; i++) {
    const t = i * PI * 0.25
    n.hex('steel', Math.sin(t) * 0.145, 0.37 + Math.cos(t) * 0.145, side * 1.184, 0.021, 0.019, 0, east)
  }
  for (let i = 0; i < 12; i++) {
    const t = (i * PI) / 12
    const u = ((i + 1) * PI) / 12
    const z = 1.075 * side
    n.beam(
      cream,
      0.427 * Math.cos(t),
      0.37 + 0.427 * Math.sin(t),
      z,
      0.427 * Math.cos(u),
      0.37 + 0.427 * Math.sin(u),
      z,
      0.13,
      0.047,
    )
  }
  s.shade(0, side * 0.994, 0.935, 0.684, 0.021, 0.88)
}

function cab(v: Zone, livery: number, number: string) {
  // Nose points down the negative X axis. A split windscreen is sloped back.
  v.soft(livery, -1.734, 0.918, 0, 1.788, 0.456, 2.018)
  v.soft(cream, -1.542, 2.099, 0, 1.775, 0.193, 2.084)
  v.box(cream, -0.871, 1.579, 0, 0.194, 1.025, 1.98)
  v.box(cream, -1.586, 1.57, 0, 1.476, 0.941, 1.895)
  v.box(glassBlue, -2.371, 1.565, 0, 0.065, 0.845, 1.913, 0, 0, -0.236)
  v.box('steel', -2.419, 1.565, 0, 0.041, 0.865, 0.051, 0, 0, -0.236)
  v.box(cream, -2.467, 1.129, 0, 0.157, 0.078, 1.971)
  v.box('steel', -2.602, 0.434, 0, 0.185, 0.163, 2.047)
  v.box('metal', -2.693, 0.432, 0, 0.041, 0.088, 1.91)
  v.box('ink', -2.641, 0.829, 0, 0.046, 0.399, 1.01)
  v.box(cream, -2.722, 0.445, 0, 0.023, 0.119, 0.485)
  const n = v.detail(13)
  n.text('ALM   ' + number, -2.737, 0.445, 0, 0.444, 0.105, ink, null, west, 0, 'mono')
  for (let j = 0; j < 6; j++) n.box('steel', -2.669, 0.671 + j * 0.061, 0, 0.017, 0.025, 0.923)
  n.hex('brass', -2.689, 0.826, 0, 0.096, 0.029, 0, 0, east)
  for (const side of sides) {
    v.cyl('steel', -2.613, 0.878, side * 0.753, 0.17, 0.099, 0.17, 0, east)
    v.cyl('light', -2.667, 0.878, side * 0.753, 0.127, 0.024, 0.127, 0, east)
    v.soft(saffron, -2.617, 0.628, side * 0.746, 0.069, 0.085, 0.273)
    v.box(glassBlue, -1.62, 1.556, side * 0.962, 1.174, 0.8, 0.059)
    v.box(cream, -1.988, 1.55, side * 0.992, 0.042, 0.871, 0.028)
    v.box(cream, -2.267, 1.543, side * 0.955, 0.122, 0.914, 0.109, 0, 0, -0.225)
    v.box('steel', -1.605, 1.132, side * 1.017, 1.276, 0.034, 0.026)
    v.box('metal', -1.129, 1.007, side * 1.044, 0.208, 0.044, 0.053)
    n.box(0x65828a, -1.687, 1.557, side * 0.993, 0.074, 0.722, 0.005, 0, 0, -0.31)
    n.box(0x4b656c, -1.774, 1.557, side * 0.993, 0.025, 0.722, 0.005, 0, 0, -0.31)
    n.pipe('metal', -2.435, 1.362, side * 0.15, -2.483, 1.154, side * 0.681, 0.013)
    n.pipe('ink', -2.436, 1.38, side * 0.166, -2.435, 1.393, side * 0.775, 0.019)
    n.box('metal', -0.916, 0.71, side * 1.018, 0.017, 0.641, 0.034)
    n.pipe('metal', -2.057, 1.283, side * 0.966, -2.124, 1.447, side * 1.226, 0.026)
    n.soft('ink', -2.117, 1.493, side * 1.22, 0.121, 0.246, 0.151)
    n.box('steel', -2.054, 1.512, side * 1.223, 0.009, 0.182, 0.113)
  }
  v.shade(-2.4, 0, 1.1, 2.76, 0.018, 0.6)
}

function parcel(s: Zone, x: number, y: number, z: number, w: number, h: number, d: number) {
  const p = s.local(x, y, z, s.rand() * 0.13 - 0.065)
  p.box([0xbc8b58, 0xa57848, 0xb5824b][Math.floor(s.rand() * 3)], 0, h * 0.5, 0, w, h, d)
  p.box(0xd5b27e, 0, h * 0.5, 0, 0.074, h + 0.004, d + 0.005)
  const n = p.detail(11)
  n.box(ivory, w * 0.24, h * 0.543, d * 0.5 + 0.003, w * 0.293, h * 0.288, 0.003)
  n.box(ink, w * 0.24, h * 0.57, d * 0.5 + 0.005, w * 0.202, 0.009, 0.002)
}

function vanInterior(v: Zone, dispatch: boolean) {
  const n = v.detail(12)
  v.box('walnut', 0.838, 1.014, 0.978, 3.334, 0.092, 1.437)
  v.box('steel', 0.838, 1.017, 1.688, 3.332, 0.057, 0.041)
  v.block(0.838, 1.373, 3.327, 0.657, 0.149, 0.911)
  v.box('oak', 0.837, 1.003, -0.312, 3.332, 0.112, 1.241)
  v.box('oak', 0.837, 1.681, -0.742, 3.203, 0.057, 0.455)
  v.box('bulb', 0.837, 1.641, -0.521, 3.11, 0.036, 0.031)
  for (const side of sides) {
    v.beam('steel', 0.836 + side * 1.386, 0.644, 1.011, 0.836 + side * 1.386, 0.984, 1.622, 0.049)
    v.beam('metal', 0.836 + side * 1.501, 1.656, 1.05, 0.836 + side * 1.501, 2.176, 1.821, 0.035)
  }
  if (dispatch) {
    for (let i = 0; i < 5; i++) {
      parcel(v, -0.411 + i * 0.603, 1.06, -0.322, 0.531, 0.372 + v.rand() * 0.083, 0.51)
      parcel(v, -0.397 + i * 0.603, 1.71, -0.729, 0.504, 0.287, 0.324)
    }
    parcel(v, -0.381, 1.06, 1.254, 0.486, 0.352, 0.485)
    parcel(v, -0.32, 1.415, 1.258, 0.382, 0.226, 0.352)
    n.box('ink', 1.844, 1.127, 1.212, 0.361, 0.134, 0.277)
    n.box('metal', 1.844, 1.213, 1.184, 0.362, 0.041, 0.254)
    n.box('white', 1.844, 1.239, 1.236, 0.212, 0.013, 0.164)
    n.box('white', 1.844, 1.329, 1.166, 0.212, 0.199, 0.013, 0, -0.165)
    for (let i = 0; i < 6; i++) n.box(ink, 1.844, 1.288 + 0.023 * i, 1.178 - 0.0038 * i, 0.154, 0.005, 0.003)
    v.evidence('van', 0.782, 1.06, 1.412)
  } else {
    bottles(n, -0.47, 1.713, -0.73, 9)
    bottles(n, 1.36, 1.713, -0.73, 7)
    const flavours = [0xe2af75, 0xe9768a, 0xc7d575, ivory, coffee]
    for (let i = 0; i < 5; i++) {
      const x = -0.371 + i * 0.61
      v.box('steel', x, 1.109, -0.39, 0.584, 0.1, 0.693)
      v.box(flavours[i], x, 1.165, -0.39, 0.524, 0.019, 0.634)
      for (let j = 0; j < 2; j++) n.oval(flavours[i], x, 1.18, -0.514 + j * 0.232, 0.412, 0.068, 0.212)
    }
    const cones = n.local(-0.311, 1.06, 1.39)
    cones.box('steel', 0, 0.04, 0, 0.433, 0.082, 0.213)
    for (const x of [-0.136, 0, 0.136]) {
      cones.cyl(0xcc8e3e, x, 0.218, 0, 0.019, 0.318, 0.062)
      for (let i = 0; i < 4; i++) cones.cyl(0xe9b568, x, 0.388 - 0.03 * i, 0, 0.061, 0.011)
    }
    v.site('radio', 0.517, 1.06, 1.432)
    v.loose('mug', 1.16, 1.06, 1.452)
    v.site('drawer', 1.764, 1.06, 1.401)
  }
}

function foodVan(v: Zone, dispatch: boolean) {
  const colour = dispatch ? persimmon : aqua
  const number = dispatch ? '01' : '02'
  v.block(0.014, 0, 5.342, 2.145, 2.25)
  v.shade(0, 0, 7.96, 3.64, 0.02, 0.85)
  v.box('metal', 0, 0.385, 0, 4.855, 0.265, 1.882)
  v.soft(colour, 0.011, 0.733, 0, 5.185, 0.714, 2.049)
  v.box(cream, 0.077, 1.079, 0, 4.96, 0.102, 2.067)
  cab(v, colour, number)
  for (const side of sides) for (const x of [-1.768, 1.756]) wheel(v.local(x, 0, 0), side)
  // Open service hatch, solid body and doors on the other three sides.
  v.box(cream, 0.884, 1.675, -0.983, 3.39, 1.243, 0.103)
  v.box(pine, 0.834, 1.688, -0.921, 3.208, 1.219, 0.034)
  v.box(cream, 2.522, 1.66, 0, 0.146, 1.312, 2.069)
  for (const x of [-0.775, 2.467]) v.box(cream, x, 1.674, 1, 0.123, 1.168, 0.11)
  v.soft(cream, 0.839, 2.326, 0, 3.657, 0.216, 2.167)
  v.box('light', 0.841, 2.212, 0.949, 3.29, 0.03, 0.036)
  v.box('metal', 2.616, 0.441, 0, 0.148, 0.136, 2.097)
  v.text(
    dispatch ? 'FIELD SERVICE' : 'GELATO',
    0.873,
    1.719,
    -1.04,
    2.691,
    0.371,
    dispatch ? claret : pine,
    null,
    PI,
  )
  v.text('VAN YARD    /    ' + number, 0.869, 1.325, -1.04, 2.324, 0.151, ink, null, PI, 0, 'mono')
  const n = v.detail(18)
  for (const side of sides) {
    v.box(glassBlue, 2.604, 1.725, side * 0.487, 0.029, 0.68, 0.793)
    n.box('metal', 2.611, 1.331, side * 0.034, 0.017, 1.645, 0.011)
    n.box('steel', 2.649, 1.162, side * 0.195, 0.053, 0.04, 0.225)
    n.box('metal', 2.599, 0.792, side * 0.869, 0.068, 0.395, 0.198)
    for (const [i, lens] of [ivory, 0xb52d24, saffron].entries())
      n.box(lens, 2.635, 0.679 + i * 0.119, side * 0.87, 0.027, 0.099, 0.162)
    for (const y of [0.557, 1.185, 2.089]) n.box('steel', 2.622, y, side * 0.933, 0.038, 0.085, 0.142)
  }
  // The stripes share one hinge, leaving full standing headroom at the lip.
  for (let i = 0; i < 13; i++) {
    const x = 0.839 + (i - 6) * 0.263
    const mat = i % 2 ? ivory : colour
    v.box(mat, x, 2.272, 1.616, 0.263, 0.071, 1.238, 0, 0.168)
    v.box(mat, x, 2.116, 2.218, 0.263, 0.159, 0.048)
  }
  if (dispatch) {
    v.box(colour, 0.86, 2.727, 0.918, 3.457, 0.693, 0.114)
    v.box(cream, 0.86, 2.727, 0.979, 3.304, 0.591, 0.017)
    v.text('01   DISPATCH', 0.862, 2.721, 0.993, 3.19, 0.43, ink)
    v.text('VAN   YARD', 0.861, 2.73, 0.854, 3.143, 0.371, ivory, null, PI)
    v.box(pine, 0.814, 0.788, 1.042, 1.94, 0.254, 0.031)
    v.text('MANIFEST', 0.814, 0.788, 1.063, 1.586, 0.165, ivory)
  } else {
    v.box(berry, 0.534, 2.712, 0.894, 2.393, 0.585, 0.092)
    v.text('GELATO', 0.539, 2.71, 0.945, 2.146, 0.408, ivory)
    v.cyl(0xbd7a37, 1.994, 2.754, 0.587, 0.045, 0.752, 0.3)
    v.oval(cream, 1.994, 3.188, 0.587, 0.768, 0.663, 0.768)
    v.oval(0xe97e8c, 1.888, 3.54, 0.643, 0.545, 0.47, 0.545)
    v.oval(berry, 1.813, 3.807, 0.687, 0.177, 0.182, 0.177)
  }
  vanInterior(v, dispatch)
}

function container(s: Zone) {
  const orange = 0xd85129
  s.floor('oak', 0, 0, 7.85, 3.488, 0.015)
  s.wall(orange, 0, -1.649, 7.846, 0.135, 3.38)
  s.box(orange, 0, 3.299, 0, 7.872, 0.153, 3.491)
  s.box('ply', 0, 3.202, 0, 7.534, 0.061, 3.147)
  s.box(orange, 0, 3.046, 1.651, 7.882, 0.482, 0.204)
  for (let i = -17; i <= 17; i++) {
    s.box(0xe86639, i * 0.212, 1.652, -1.73, 0.116, 3.157, 0.047)
    s.box(0xc04e29, i * 0.212, 3.075, 1.767, 0.08, 0.394, 0.045)
  }
  s.box(orange, 0, 3.069, 1.793, 4.371, 0.42, 0.029)
  s.text('VAN   YARD', 0, 3.073, 1.818, 4, 0.358, ivory)
  s.text('VAN   YARD', 0, 2.032, -1.766, 5.944, 0.668, ivory, null, PI)
  s.text('ALMATY     /     FOOD COURT', 0, 1.329, -1.766, 4.134, 0.25, ivory, null, PI, 0, 'mono')
  for (const sign of sides) {
    s.wall(orange, 3.811 * sign, 0, 0.155, 3.469, 3.317)
    for (let j = -7; j <= 7; j++) s.box(0xe86e3c, 3.91 * sign, 1.658, j * 0.204, 0.069, 3.164, 0.11)
    for (const z of [-1.642, 1.641]) {
      s.box(orange, 3.801 * sign, 1.685, z, 0.264, 3.353, 0.249)
      for (const y of [0.133, 3.263]) s.box('metal', 3.804 * sign, y, z, 0.294, 0.242, 0.285)
    }
    const d = s.detail(18)
    for (const z of [-0.969, -0.235, 0.235, 0.969]) {
      d.pipe('steel', 3.974 * sign, 0.188, z, 3.974 * sign, 3.172, z, 0.034)
      for (const y of [0.271, 1.057, 2.777]) d.box('metal', 3.966 * sign, y, z, 0.104, 0.094, 0.24)
    }
    d.box('steel', 3.998 * sign, 1.219, -0.539, 0.045, 0.047, 0.656)
    d.box('steel', 3.998 * sign, 1.219, 0.539, 0.045, 0.047, 0.656)
    light(s, sign * 1.843, 2.346, 0, ivory, 0.249, 3.192)
  }
  s.box('ply', 0, 1.603, -1.553, 7.51, 3.164, 0.078)
  const sofa = s.local(-1.457, 0, -1.004)
  sofa.wall('walnut', 0, 0, 3.767, 0.81, 0.381)
  sofa.soft(pine, 0, 0.715, -0.321, 3.783, 0.915, 0.231, 0, -0.12)
  for (const x of [-1.24, 0, 1.24]) sofa.soft(0x426c6d, x, 0.452, 0.04, 1.222, 0.158, 0.675)
  for (const x of [-1.367, 0.733])
    sofa.soft(cream, x, 0.794, -0.057, 0.535, 0.531, 0.177, 0, -0.223, x * 0.219)
  round(s.local(-1.367, 0, 0.381), cream, 0.514, 0.544)
  cup(s.detail(12), -1.512, 0.544, 0.476, ivory, true)
  const locker = s.local(2.195, 0, -0.91)
  cabinet(locker, 2.427, 0.913, 'walnut', 'oak')
  locker.site('folder', -0.335, 0.913, 0.159)
  locker.plant(0.811, 0.913, -0.032, 0.787, cream)
  s.text('Lunch break', -1.458, 2.08, -1.502, 3.814, 0.465, pine, null, 0, 0, 'italic')
  s.box('brass', -1.458, 1.796, -1.499, 2.796, 0.019, 0.015)
}

function picnic(s: Zone, search = false) {
  trestle(s, 3.43, 0.803, 'oak')
  const n = s.detail(13)
  for (const z of [-0.241, 0.0, 0.241]) n.box(0x61442e, 0, 0.804, z, 3.38, 0.003, 0.009)
  for (const side of sides) {
    const bench = s.local(0, 0, side * 0.834)
    if (search && side === 1) continue
    bench.block(0, 0, 3.403, 0.399, 0.454)
    bench.shade(0, 0, 4.1, 0.697)
    bench.box('oak', 0, 0.421, 0, 3.419, 0.079, 0.373)
    for (const end of sides) bench.box('metal', 1.386 * end, 0.216, 0, 0.084, 0.429, 0.336)
  }
  if (search) s.site('tote', 0.89, 0.803, 0.219)
  else reading(n, 0.713, 0.803, 0.156)
  cup(n, -1.117, 0.803, -0.237, pine)
  n.plant(0.014, 0.805, 0.024, 0.421, 'walnut')
}

function festoon(s: Zone) {
  const span = 18.25
  const height = (x: number) => 3.33 + 0.648 * (x / (span / 2)) ** 2
  for (const side of sides) {
    s.wall('metal', (side * span) / 2, 0, 0.076, 0.076, 4.016)
    s.box('metal', (side * span) / 2, 0.159, 0, 0.187, 0.318, 0.187)
  }
  for (let i = 0; i < 20; i++) {
    const x = span * (i / 20 - 0.5),
      next = x + span / 20
    s.beam('ink', x, height(x), 0, next, height(next), 0, 0.019)
    if (i === 0) continue
    const y = height(x)
    s.box('metal', x, y - 0.061, 0, 0.044, 0.132, 0.044)
    s.oval(i % 3 ? 'bulb' : 'light', x, y - 0.161, 0, 0.108, 0.139, 0.108)
    if (i % 4 === 0) s.glow(x, y - 0.157, 0, 0.649, 0xffb65e, 0.28)
  }
}

function parking(s: Zone, number: string) {
  for (const sign of sides) {
    s.box(0xd9b667, 3.263 * sign, 0.016, 0, 0.081, 0.007, 3.827)
    s.box(0xd9b667, sign * 2.787, 0.016, -1.871, 1.013, 0.007, 0.081)
  }
  s.text('BAY   ' + number, 0, 0.021, 3.056, 2.39, 0.404, 0xe4b457, null, 0, west, 'mono')
  for (let i = 0; i < 5; i++)
    for (const sign of sides)
      s.box(0xdbb365, sign * (1.219 + i * 0.271), 0.016, 3.036, 0.111, 0.007, 0.361, -0.46)
}

export function motor(s: Zone) {
  s.floor('tile', 0, 0, 20.756, 23.674)
  const delivery = s.local(0.473, 0, -8.126, -0.07)
  parking(delivery, '01')
  foodVan(delivery, true)
  const ice = s.local(6.869, 0, 3.32, west)
  parking(ice, '02')
  foodVan(ice, false)
  container(s.local(-7.071, 0, 0.164, east))
  for (const z of [-4.36, 1.414, 7.314]) festoon(s.local(0, 0, z))
  const freight = s.local(-6.794, 0, -8.719, 0.181)
  cabinet(freight, 2.825, 0.872, 'ply', 'oak', 1.169)
  freight.site('case', -0.585, 0.872, 0.273)
  parcel(freight, 0.636, 0.872, 0, 1.047, 0.508, 0.81)
  parcel(freight, 0.563, 1.38, -0.079, 0.775, 0.44, 0.595)
  parcel(freight, 1.947, 0, 0.27, 0.792, 0.639, 0.728)
  freight.site('carton', 1.974, 0.641, 0.367, 0.066)
  freight.loose('parcel', -1.055, 0.872, -0.291, -0.32)
  freight.loose('cone', 2.77, 0.01, 0.246)
  freight.block(1.947, 0.27, 0.805, 0.741, 0.646)
  picnic(s.local(-2.53, 0, 7.832, 0.155), true)
  picnic(s.local(-1.935, 0, 0.29, east - 0.083))
  picnic(s.local(5.948, 0, -5.94, east + 0.216))
  sandwichBoard(s.local(3.861, 0, -5.835, -0.45), 'VAN   01', 'DISPATCH', saffron)
  sandwichBoard(s.local(5.25, 0, 7.127, west + 0.462), 'GELATO', 'PISTACHIO', 0xe78c8e)
  potted(s, -8.81, -10.27, 2.111, claret)
  potted(s, -6.994, 5.454, 2.069, 0xb9693b)
  potted(s, 7.552, -9.72, 1.893, claret)
  potted(s, 8.38, 9.396, 1.673, pine)
  bistro(s.local(-6.257, 0, 9.465, 0.85), persimmon, 3)
  bistro(s.local(2.814, 0, 9.635, -0.738), aqua, 3)
}

// ---- Canopy. Green wall, pendant baskets, tea stand and work tables. ----

function basketChair(s: Zone) {
  const n = s.detail(15)
  // A half-ellipsoid woven around a seat. Longitude rails remain at distance.
  function point(theta: number, phi: number): [number, number, number] {
    const r = Math.sin(phi)
    return [0.655 * r * Math.sin(theta), 1.237 + 0.897 * Math.cos(phi), 0.068 - 0.628 * r * Math.cos(theta)]
  }
  const arc = 1.975
  for (let j = -6; j <= 6; j++) {
    const a = (j * arc) / 6
    const frame = j === -6 || j === 6
    const zone = frame ? s : n
    for (let i = 0; i < 11; i++) {
      zone.beam('ink', ...point(a, (i * PI) / 11), ...point(a, ((i + 1) * PI) / 11), frame ? 0.042 : 0.021)
    }
  }
  for (let j = 1; j < 9; j++) {
    const a = (j * PI) / 9
    for (let i = -6; i < 6; i++)
      n.beam('metal', ...point((i * arc) / 6, a), ...point(((i + 1) * arc) / 6, a), 0.019)
  }
  s.pipe('metal', 0, 2.119, 0.068, 0, 3.937, 0.068, 0.017)
  s.cyl('brass', 0, 2.166, 0.068, 0.057, 0.117)
  s.oval('leather', 0, 0.619, 0.091, 1.131, 0.336, 0.993)
  s.oval('leather', 0, 1.019, -0.259, 0.944, 0.818, 0.337, 0, -0.336)
  s.soft(cream, 0.096, 0.908, -0.014, 0.594, 0.344, 0.249, 0, -0.339, 0.206)
  s.shade(0, 0, 1.795, 1.497, 0.018, 0.61)
  s.block(0, 0, 1.171, 0.981, 2.086, 0.299)
}

function livingWall(s: Zone) {
  const moss = [0x38612f, 0x2e5724, 0x2b4928, 0x507646, 0x354d23, 0x638247]
  s.box('walnut', 0, 2.349, 0, 8.586, 2.291, 0.115)
  s.box(0x224229, 0, 2.349, 0.076, 8.478, 2.17, 0.083)
  const n = s.detail(23)
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 6; j++) {
      const x = (i - 11.5) * 0.348 + (j % 2) * 0.079
      const y = 1.517 + j * 0.333 + 0.032 * s.rand()
      const r = 0.155 + s.rand() * 0.092
      const colour = moss[Math.floor(s.rand() * moss.length)]
      n.hex(colour, x, y, 0.091, r, 0.089 + 0.123 * s.rand(), 0.06 * s.rand(), east, s.rand())
      if (s.rand() < 0.43) n.oval(colour, x - 0.045, y + 0.014, 0.151, 0.366, 0.294, 0.243, 0, 0, s.rand())
    }
  s.box('oak', 0, 1.265, 0.238, 8.548, 0.243, 0.516)
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 1.018
    for (let j = -2; j <= 2; j++) {
      const tilt = j * 0.512
      n.oval(
        j % 2 ? 0x527530 : 0x829539,
        x + 0.178 * Math.sin(tilt),
        1.378 + 0.182 * Math.cos(tilt),
        0.348,
        0.092,
        0.438,
        0.081,
        0,
        0.21,
        -tilt,
      )
    }
  }
  s.box('light', 0, 3.41, 0.16, 8.371, 0.023, 0.038)
  s.box(0x1f4037, 0, 2.447, 0.302, 3.594, 0.803, 0.056)
  s.text('Canopy', 0, 2.431, 0.334, 3.214, 0.722, ivory, null, 0, 0, 'italic')
}

function wovenLamp(s: Zone, x: number, y: number, z: number, top = 3.948) {
  s.pipe('ink', x, y + 0.267, z, x, top, z, 0.01)
  s.cyl('brass', x, y + 0.253, z, 0.042, 0.154)
  s.oval('bulb', x, y + 0.053, z, 0.265, 0.3, 0.265)
  s.cyl('brass', x, y - 0.109, z, 0.191, 0.021)
  s.cyl('brass', x, y + 0.191, z, 0.141, 0.018)
  const n = s.detail(17)
  for (let i = 0; i < 12; i++) {
    const l = n.local(x, y, z, (i * PI) / 6)
    l.beam('oak', 0, 0.195, 0.138, 0, 0.068, 0.214, 0.019)
    l.beam('oak', 0, 0.068, 0.214, 0, -0.108, 0.184, 0.019)
  }
  s.glow(x, y + 0.014, z, 0.827, 0xffbc66, 0.173)
}

function pergola(s: Zone) {
  for (const x of [-8.113, 8.113]) s.wall('metal', x, -5.441, 0.126, 0.126, 3.924)
  for (let i = 0; i < 5; i++) s.box('oak', 0, 3.883, -10.613 + i * 1.293, 16.424, 0.138, 0.089)
  for (let i = -8; i <= 8; i++) s.box('ply', i, 4.018, -8, 0.103, 0.134, 5.614)
  for (const x of [-6.466, -3.918, -1.334, 2.117, 4.478, 6.778]) {
    const z = x < 0 ? -8.469 : -7.17
    wovenLamp(s, x, 2.656 + s.rand() * 0.484, z)
  }
  // Long vines hang in front of the seating without reducing standing height.
  for (let i = -5; i <= 5; i++) {
    const p = s.local(i * 1.392, 0, -5.443)
    const y = 3.198 + s.rand() * 0.269
    p.cyl('walnut', 0, y, 0, 0.137, 0.238, 0.218)
    p.cyl('brass', 0, y + 0.104, 0, 0.218, 0.042)
    for (const k of sides) p.pipe('metal', 0, 3.913, 0, k * 0.186, y + 0.02, 0, 0.009)
    const n = p.detail(16)
    for (let j = 0; j < 3; j++) {
      const a = (j - 1) * 0.899
      const length = 0.327 + n.rand() * 0.346
      const q = n.local(0, 0, 0, a)
      q.beam(0x55662c, 0, y + 0.119, 0.141, 0, y + 0.213, 0.232, 0.025)
      q.beam(0x55662c, 0, y + 0.21, 0.232, 0, y - length, 0.279, 0.022)
      for (let k = 0; k < 6; k++) {
        const side = k % 2 ? 1 : -1
        const t = k / 6
        q.box(
          [0x658437, 0x425c25, 0x6c903a][j],
          0.04 * side,
          y + 0.217 - (length + 0.234) * t,
          0.232 + 0.062 * t,
          0.118,
          0.135,
          0.042,
          side * 0.28,
          0.393,
          0.812,
        )
      }
    }
  }
}

function loungeWall(s: Zone) {
  s.wall(ivory, 0, -10.805, 16.535, 0.207, 3.924)
  s.text('CANOPY', 0, 2.399, -10.919, 5.884, 0.874, pine, null, PI)
  s.text('TEA   +   GARDEN', 0, 1.643, -10.919, 4.335, 0.242, pine, null, PI, 0, 'mono')
  livingWall(s.local(-3.81, 0, -10.621))
  const bench = s.local(-3.903, 0, -9.906)
  bench.wall('ply', 0, -0.008, 8.22, 0.794, 0.42)
  bench.box('leather', 0, 0.848, -0.316, 8.192, 0.773, 0.188)
  for (let i = 0; i < 8; i++) {
    const c = bench.local((i - 3.5) * 1.021, 0, 0)
    c.soft('leather', 0, 0.476, 0.039, 0.994, 0.143, 0.653)
    const p = c.local(0.023, 0.808, 0.031, 0.184 * c.rand() - 0.066)
    p.soft(ivory, 0, 0, 0, 0.598, 0.536, 0.175, 0, -0.189, 0.054)
    const n = p.detail(11)
    for (let j = -1; j <= 1; j++)
      for (const side of sides) {
        const y = 0.125 * j
        n.beam(0xb69f80, 0, y + 0.061, 0.088 - y * 0.19, 0.23 * side, y - 0.051, 0.111 - y * 0.19, 0.025)
      }
  }
  for (const x of [-6.466, -3.918, -1.334]) {
    const t = s.local(x, 0, -8.521)
    round(t, ivory, 0.556, 0.695)
    chair(t.local(0.032, 0, 0.931, PI + 0.134), mango)
    cup(t.detail(11), 0.19, 0.695, -0.118, 'white', true)
    if (x < -2) reading(t.detail(11), -0.158, 0.695, 0.107)
  }
  const console = s.local(1.049, 0, -9.91)
  cabinet(console, 1.552, 0.803, 'ply', cream)
  console.site('tote', 0.051, 0.803, 0.157)
  // Fine green wire cubes follow the white wall behind the basket chairs.
  for (let k = 0; k < 7; k++) {
    const j = s.local(1.916 + k * 0.867, 0, -10.684).detail(19)
    const y = 2.687 + 0.33 * Math.sin(1.6 * k)
    const ink = k % 2 === 0 ? 0x5b9683 : 0x93b4a0
    const seg = (x1: number, y1: number, x2: number, y2: number) =>
      j.beam(ink, x1, y + y1, 0, x2, y + y2, 0, 0.022)
    j.box(ink, 0, y - 0.247, 0, 0.022, 0.5, 0.019)
    for (const side of sides) {
      seg(0, 0.467, 0.423 * side, 0.235)
      seg(0, 0, 0.423 * side, 0.235)
      seg(0, -0.483, 0.423 * side, -0.237)
      seg(0.423 * side, -0.237, 0.423 * side, 0.235)
    }
  }
  basketChair(s.local(3.059, 0, -9.023, 0.349))
  basketChair(s.local(5.847, 0, -8.948, -0.473))
  round(s.local(4.489, 0, -7.908), 'walnut', 0.444, 0.562)
  potted(s, 7.518, -9.893, 2.263, 'stone')
}

function teaStand(s: Zone) {
  s.wall(0xd9ae74, 0, -0.716, 8.737, 0.208, 3.231)
  s.box('ply', 0, 1.614, -0.838, 8.703, 3.201, 0.056)
  s.text('Canopy', 0, 2.03, -0.884, 4.91, 0.77, pine, null, PI, 0, 'italic')
  cabinet(s, 8.677, 0.938, pine, 'ply', 1.129)
  s.box(pine, 0, 2.406, -0.593, 3.873, 1.068, 0.071)
  s.text('CHAI', 0, 2.618, -0.546, 2.545, 0.394, cream)
  s.text('BLACK   /   GREEN   /   HERBAL', 0, 2.193, -0.546, 3.415, 0.169, cream, null, 0, 0, 'mono')
  for (const side of sides) {
    const rack = s.local(side * 3.096, 0, -0.365)
    for (const x of [-0.874, 0.874]) rack.box('metal', x, 2.056, 0, 0.048, 2.242, 0.331)
    for (const y of [1.553, 2.123, 2.683]) {
      rack.box('oak', 0, y, 0, 1.889, 0.054, 0.411)
      rack.box('bulb', 0, y - 0.039, 0.147, 1.652, 0.024, 0.031)
      const n = rack.detail(14)
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.319
        const colour = [0x704939, 0x49604a, 0xaa7763, 0x893c36, 0xb4823d][i]
        n.cyl(colour, x, y + 0.179, 0, 0.105, 0.296)
        n.cyl('brass', x, y + 0.332, 0, 0.11, 0.041)
        n.box(cream, x, y + 0.175, 0.103, 0.099, 0.139, 0.012)
      }
    }
  }
  const urn = s.local(0.148, 0.938, 0.029)
  urn.cyl('ink', 0, 0.045, 0, 0.28, 0.09)
  urn.cyl('steel', 0, 0.456, 0, 0.227, 0.777)
  urn.cyl('brass', 0, 0.836, 0, 0.236, 0.043)
  urn.cyl('ink', 0, 0.89, 0, 0.052, 0.085)
  urn.pipe('metal', 0, 0.269, 0.154, 0, 0.269, 0.361, 0.034)
  urn.pipe('steel', 0, 0.266, 0.352, 0, 0.211, 0.352, 0.016)
  urn.box(claret, 0, 0.328, 0.323, 0.066, 0.029, 0.14)
  for (const side of sides) urn.box('metal', side * 0.239, 0.696, 0, 0.109, 0.067, 0.115)
  const n = s.detail(12)
  bottles(n, -3.867, 0.938, 0.176, 7)
  for (let i = 0; i < 5; i++) cup(n, 1.062 + i * 0.174, 0.938, 0.159, pine)
  s.plant(3.805, 0.938, 0.249, 0.495, ivory)
  s.site('case', -1.561, 0.938, 0.265)
}

// Modular planter with a ring seat. Furniture stays out of the walking aisles.
function gardenIsland(s: Zone) {
  s.hex('ply', 0, 0.217, 0, 1.544, 0.429)
  s.hex('metal', 0, 0.417, 0, 1.577, 0.046)
  s.hex('oak', 0, 0.531, 0, 0.928, 1.056)
  s.hex(0x332a21, 0, 1.058, 0, 0.851, 0.038)
  s.shade(0, 0, 4.46, 4.411)
  for (let i = 0; i < 3; i++) s.block(0, 0, 1.562, 2.693, 0.514, 0, (i * PI) / 3)
  s.block(0, 0, 1.396, 1.41, 1.071)
  s.plant(0, 1.039, 0, 2.322, 0x413728)
  for (let i = 0; i < 6; i++) {
    const l = s.local(0, 0, 0, (PI * (i + 0.5)) / 3)
    l.soft([mint, mango, saffron][i % 3], 0, 0.492, 1.047, 1.133, 0.124, 0.497)
    l.plant(0, 1.04, 0.634, 0.569 + 0.171 * s.rand(), 0x493421)
  }
}

export function tropical(s: Zone) {
  s.floor({ base: 'carpet', tint: 0xe6edd6 }, 0, -8.126, 16.364, 5.671)
  loungeWall(s)
  pergola(s)
  for (const [x, z, colour] of [
    [-6.827, -6.46, 0xe09a92],
    [-5.532, -6.16, 0xcfbd71],
    [1.78, -6.789, 0x78ae8e],
    [3.142, -6.427, 0xc98977],
    [5.571, -6.583, 0x8eafb7],
  ]) {
    s.cyl(colour, x, 0.247, z, 0.342, 0.471, 0.334)
    s.cyl('metal', x, 0.041, z, 0.297, 0.067)
    s.shade(x, z, 0.973, 0.921)
    s.block(x, z, 0.583, 0.581, 0.486)
  }
  s.site('album', -5.532, 0.484, -6.16, 0.279)
  s.loose('paper', 3.142, 0.484, -6.427)
  teaStand(s.local(-8.723, 0, 1.942, east))
  gardenIsland(s.local(0.687, 0, 1.645))
  bistro(s.local(-4.459, 0, -1.127, -0.416), mango)
  bistro(s.local(-4.476, 0, 4.239, 0.644), 0x749844)
  bistro(s.local(-7.496, 0, 9.193, 0.157), saffron)
  bistro(s.local(-2.776, 0, 8.956, -0.384), mint)
  for (let i = 0; i < 2; i++) {
    const desk = s.local(6.983, 0, 0.144 + 7.268 * i, west)
    trestle(desk, 4.221, 0.781, 'ply')
    desk.box(0x93b25c, 0, 0.952, 0, 4.176, 0.339, 0.038)
    for (let k = -1; k <= 1; k++) {
      chair(desk.local(k * 1.351, 0, -0.842, 0.319 * desk.rand() - 0.151), 0x7abc6c)
      if (k !== 0) chair(desk.local(k * 1.351, 0, 0.866, PI + 0.156), 0x8fa65d)
      desk.box('metal', k === 0 ? -0.419 : k * 1.351, 0.891, 0.017, 0.053, 0.205, 0.071)
    }
    if (!i) desk.site('tin', 0.811, 0.781, -0.249, PI)
    desk.loose(i ? 'mug' : 'cube', -0.69, 0.781, 0.231, 0.042)
    desk.site(i ? 'folder' : 'drawer', 0, 0.781, 0.26)
    desk.box('metal', 0, 2.791, 0, 3.81, 0.073, 0.194)
    desk.box('light', 0, 2.742, 0, 3.764, 0.036, 0.145)
    for (const x of [-1.643, 1.643]) desk.pipe('metal', x, 2.79, 0, x, 4.11, 0, 0.013)
    cup(desk.detail(13), -1.222, 0.781, -0.232, cream)
    reading(desk.detail(13), 1.438, 0.781, 0.247)
    potted(s, 4.609, -2.26 + 7.184 * i, 1.708)
    potted(s, 4.636, 2.325 + 7.213 * i, 1.287)
  }
  for (const x of [-4.659, 0.013, 4.659]) {
    wovenLamp(s, x, 2.823, 7.478, 4.096)
    if (x < 0) wovenLamp(s, x, 2.574, -1.203, 4.096)
  }
}
