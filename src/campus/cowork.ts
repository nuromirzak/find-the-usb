import type { Surface, Zone } from './kit'
import { panel, desktop, type Desktop, type Presentation, type Board } from './screens.ts'

// Rooms are authored from the doorway, looking north (-Z). Decoration has its
// own shorter draw distances so the outline of the furniture stays visible.
const half = Math.PI / 2
const pi = Math.PI
const both = [-1, 1]
const chalk = 0xf4f0e8
const slate = 0x3a4148
const cyan = 0x0dabb5
const mango = 0xffad13
const ruby = 0xcf255f
const lime = 0xb2d02d
const cobalt = 0x184b9d
const rust = 0xe44823
const paper = 0xfff8e4
const felt = 0x9fa8ac
const ash: Surface = { base: 'ply', tint: 0xfff6e4 }

function fig(s: Zone, x: number, z: number, h = 1.6, color: Surface = chalk) {
  s.plant(x, 0.008, z, h, color)
  s.block(x, z, h * 0.29, h * 0.29, h * 0.38)
}

function magazine(s: Zone, color: number, title: string) {
  s.box(color, 0, 0.008, 0, 0.197, 0.016, 0.286)
  s.box(0xe2d5c4, 0.004, 0.008, 0, 0.187, 0.011, 0.282)
  s.box(chalk, 0.019, 0.017, 0.052, 0.062, 0.001, 0.082, 0.4)
  s.box('ink', -0.019, 0.018, 0.034, 0.087, 0.001, 0.085, -0.22)
  s.text(title, 0, 0.018, -0.078, 0.156, 0.055, chalk, null, 0, -half)
}

function cup(s: Zone, body: number) {
  s.shade(0, 0, 0.21, 0.19, 0.002, 0.6)
  s.cyl(body, 0, 0.053, 0, 0.034, 0.106, 0.043)
  s.cyl(0x392119, 0, 0.107, 0, 0.038, 0.001)
  s.oval(body, 0.046, 0.063, 0, 0.052, 0.058, 0.017)
}

function papers(s: Zone, color = mango) {
  s.box(0xe9e7dc, 0, 0.009, 0, 0.224, 0.018, 0.299)
  s.box(0xfffef9, 0.012, 0.02, 0.01, 0.21, 0.004, 0.29, -0.12)
  for (let i = 0; i < 4; i++) {
    s.box(i === 0 ? 0x525864 : felt, i * -0.006, 0.023, -0.085 + 0.032 * i, 0.133, 0.001, 0.008, -0.12)
  }
  s.box(color, 0.069, 0.024, 0.058, 0.068, 0.002, 0.069, 0.08)
  s.pipe('ink', -0.104, 0.027, 0.118, -0.034, 0.027, -0.007, 0.005)
}

function notebook(s: Zone, accent: number, page: Desktop = desktop[accent % desktop.length]) {
  s.shade(0, 0, 0.65, 0.47, 0.0015, 0.47)
  s.box('steel', 0, 0.008, 0, 0.337, 0.016, 0.222)
  s.box('ink', 0, 0.017, -0.025, 0.317, 0.003, 0.125)
  s.box(0x747e85, 0, 0.017, 0.069, 0.117, 0.003, 0.068)
  const d = s.detail(9)
  for (let i = -2; i <= 2; i++) d.box(0x6e6b68, 0, 0.019, -0.024 + i * 0.021, 0.302, 0.001, 0.002)
  s.box('metal', 0, 0.118, -0.128, 0.337, 0.216, 0.011, 0, -0.21)
  panel(s, page, 0x102b43, 0, 0.118, -0.121, 0.32, 0.196, 0.001, -0.21)
  // The key wear follows the workstation's original eight seeded samples.
  for (let i = 0; i < 8; i++) {
    const cap = s.rand() < 0.4 ? 0x525963 : 0x343a42
    d.box(cap, (i - 3.5) * 0.037, 0.0192, -0.075, 0.033, 0.002, 0.011)
  }
  for (let i = -6; i <= 6; i++) d.box(0x585c61, i * 0.022, 0.019, -0.024, 0.001, 0.001, 0.091)
  d.box(0x484d53, 0, 0.0195, 0.017, 0.1, 0.002, 0.015)
  d.box(accent, 0.131, 0.0187, 0.081, 0.03, 0.002, 0.021, 0, -0.08, 0.065)
  d.cyl('ink', 0, 0.22, -0.143, 0.002, 0.002, 0.002, half - 0.21)
}

function tablet(s: Zone, page: Desktop) {
  s.shade(0, 0, 0.44, 0.29, 0.001, 0.47)
  s.box(0x746458, 0, 0.004, 0, 0.27, 0.008, 0.189)
  s.box('ink', 0, 0.013, 0, 0.255, 0.012, 0.171)
  panel(s, page, 0x101d2a, 0, 0.019, 0, 0.231, 0.143, 0.002, -half)
  s.box('steel', 0, 0.014, -0.085, 0.016, 0.003, 0.004)
  const stylus = s.local(0.162, 0.005, 0.003, 0.082)
  stylus.cyl('white', 0, 0, 0, 0.005, 0.146, 0.005, half)
  stylus.cyl('brass', 0, 0, 0.079, 0.005, 0.012, 0.001, half)
  stylus.cyl('steel', 0, 0, -0.068, 0.0053, 0.006, 0.0053, half)
  stylus.shade(0, 0, 0.026, 0.202, -0.003, 0.43)
}

function taskChair(s: Zone, fabric = slate, frame: Surface = chalk) {
  s.block(0, -0.02, 0.56, 0.58, 0.96)
  s.shade(0, 0, 1.12, 1.12, 0.021, 0.53)
  s.box(frame, 0, 0.411, 0, 0.49, 0.041, 0.453)
  s.soft(fabric, 0, 0.465, 0, 0.503, 0.076, 0.46)
  s.box(frame, 0, 0.778, -0.26, 0.485, 0.432, 0.045, 0, -0.155)
  for (const side of both) {
    s.box(fabric, 0, 0.78, -0.26 + side * 0.024, 0.45, 0.393, 0.013, 0, -0.155)
    s.beam(frame, side * 0.243, 0.399, -0.12, side * 0.243, 0.622, -0.234, 0.028, 0.045)
    s.box(frame, side * 0.252, 0.646, -0.05, 0.033, 0.029, 0.399)
    s.beam(frame, side * 0.243, 0.416, 0.087, side * 0.255, 0.637, 0.149, 0.025, 0.04)
  }
  s.box('steel', 0, 0.264, -0.02, 0.068, 0.276, 0.068)
  const near = s.detail(12)
  near.box(frame, 0, 0.364, -0.02, 0.246, 0.069, 0.218)
  near.box(frame, 0, 0.656, -0.275, 0.482, 0.018, 0.021)
  for (let i = 0; i < 5; i++) {
    const a = (i * pi * 2) / 5
    const x = Math.cos(a) * 0.299
    const z = Math.sin(a) * 0.299 - 0.02
    s.beam(frame, 0, 0.154, -0.02, x, 0.078, z, 0.037, 0.04)
    near.cyl(0x232226, x, 0.05, z, 0.04, 0.043, 0.04, 0, half, a)
  }
}

function pedestalTable(s: Zone, mat: Surface, r = 0.42, h = 0.746) {
  s.shade(0, 0, r * 3.2, r * 3.2)
  s.block(0, 0, r * 1.77, r * 1.77, h)
  s.cyl('metal', 0, 0.032, 0, r * 0.57, 0.042, r * 0.54)
  s.cyl('metal', 0, h / 2, 0, 0.033, h - 0.04)
  s.cyl(mat, 0, h - 0.022, 0, r, 0.044)
}

function pinLegs(s: Zone, w: number, d: number, mat: Surface = ash, top = 0.75) {
  s.block(0, 0, w, d, top)
  s.shade(0, 0, w * 1.57, d * 1.94, 0.021, 0.42)
  s.box(mat, 0, top - 0.019, 0, w, 0.038, d)
  const near = s.detail(15)
  const a = d / 2 - 0.046
  for (const side of both) {
    const x = side * (w / 2 - 0.073)
    s.box(chalk, x, 0.024, 0, 0.027, 0.022, d - 0.069)
    s.box(chalk, x, top - 0.059, 0, 0.026, 0.04, d - 0.069)
    for (const end of both) {
      s.box(chalk, x, (top - 0.03) / 2, a * end, 0.025, top - 0.069, 0.027)
      near.beam(chalk, x, 0.025, a * end, x, top - 0.076, 0, 0.011)
    }
  }
  near.box(0xa09685, 0, top - 0.082, 0, w - 0.136, 0.086, 0.128)
}

function workstation(s: Zone, id: number, top: Surface = ash, divider = chalk, seat = slate) {
  pinLegs(s, 3.05, 1.485, top)
  s.box(divider, 0, 0.947, 0, 2.52, 0.394, 0.036)
  const near = s.detail(14)
  for (const side of both) {
    const work = s.local(0, 0, 0, side < 0 ? pi : 0)
    const g = work.detail(14)
    g.box('steel', 0, 0.753, 0.19, 0.299, 0.006, 0.08)
    g.box(slate, 0, 0.757, 0.17, 0.268, 0.003, 0.015)
    const x = (id % 2 === 0 ? 1 : -1) * 0.76
    for (const k of both) {
      taskChair(work.local(k * x, 0, 0.918 + s.rand() * 0.212, pi - 0.19 + s.rand() * 0.38), seat)
    }
    if (side > 0 && id % 3 !== 0) {
      notebook(g.local(x, 0.75, 0.418, -0.1), id % 2 ? cyan : mango, desktop[id % desktop.length])
      cup(g.local(x - 0.293, 0.75, 0.37), id % 2 ? rust : chalk)
    } else if (id % 3 === 0 || side < 0) {
      papers(g.local(-x, 0.75, 0.493, -0.189), id % 3 ? lime : mango)
      if (side < 0 && (id % 4 === 0 || id === 17))
        tablet(g.local(x, 0.75, 0.39, 0.15), desktop[(id + 2) % desktop.length])
    }
    if (id % 3 === 0 && side > 0) {
      g.plant(0.387, 0.75, 0.196, 0.384, ruby)
    }
  }
  if (id % 3 === 1) {
    near.pipe(0x757473, -1.22, 0.68, 0, -1.313, 0.055, 0, 0.026)
    near.box('steel', -1.313, 0.022, 0, 0.141, 0.014, 0.141)
  }
}

function storage(s: Zone, w: number, finish: Surface = ash, h = 0.825) {
  s.block(0, 0, w, 0.56, h)
  s.shade(0, 0, w * 1.7, 1.08, 0.02, 0.78)
  s.box('metal', 0, 0.046, 0, w - 0.13, 0.091, 0.45)
  s.box(finish, 0, h / 2 + 0.024, -0.012, w, h - 0.048, 0.533)
  const count = Math.floor(w / 0.45)
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) * w) / count - w / 2
    s.box(finish, x, h / 2 + 0.024, 0.266, w / count - 0.009, h - 0.08, 0.026)
    s.detail(13).box('steel', x, h - 0.128, 0.295, 0.126, 0.019, 0.033)
  }
}

function podSofa(s: Zone, w: number, fabric: number, hood?: number) {
  s.block(0, 0, w, 0.798, hood ? 1.543 : 0.867)
  s.shade(0, 0, 1.58 * w, 1.55, 0.023, 0.63)
  s.box(fabric, 0, 0.245, 0, w, 0.269, 0.756)
  s.soft(fabric, 0, 0.429, 0.052, w - 0.226, 0.119, 0.678)
  s.soft(fabric, 0, 0.618, -0.274, w, 0.5, 0.214, 0, -0.132)
  for (const side of both) {
    const x = (w / 2 - 0.064) * side
    s.box(fabric, x, 0.491, 0, 0.129, 0.327, 0.752)
    for (const end of both) s.box('steel', x, 0.062, 0.319 * end, 0.044, 0.12, 0.044)
  }
  if (!hood) return
  for (let i = 0; i < 6; i++) {
    const y = 0.72 + 0.15 * i
    s.box(hood, 0, y, -0.393, w + 0.034, 0.146, 0.099)
    for (const side of both) s.box(hood, side * (w / 2 - 0.041), y, 0.023, 0.116, 0.146, 0.737)
  }
}

function pendant(s: Zone, y: number, color: Surface, size = 0.226, ceiling = 3.15) {
  s.box('metal', 0, (ceiling + y) * 0.5, 0, 0.011, ceiling - y, 0.011)
  s.cyl(color, 0, y, 0, size, size * 0.9, size * 0.532)
  s.cyl('light', 0, y - size * 0.46, 0, size * 0.929, 0.012)
}

function triplex(s: Zone) {
  s.cyl('metal', 0, 3.472, 0, 0.12, 0.225)
  for (let i = 0; i < 3; i++) {
    const a = s.local(0, 0, 0, (i * 2 * pi) / 3)
    a.box(0xd8d4ca, 0, 3.477, 0.846, 0.092, 0.227, 1.479)
    a.box('ice', 0, 3.352, 0.846, 0.057, 0.031, 1.439)
    a.detail(18).box('metal', 0, 4.326, 1.313, 0.007, 1.564, 0.007)
  }
}

function galleryLabel(s: Zone, title: string, sub: string, width: number, color = chalk) {
  s.box('ink', 0, 0, 0, width, 0.621, 0.095)
  s.text(title, 0, 0.08, 0.049, width - 0.214, 0.303, color)
  s.text(sub, 0, -0.158, 0.049, width - 0.273, 0.102, paper, null, 0, 0, 'mono')
}

// Distinctive pointed booths in the old wing. Inverted triangles fill the
// spaces between neighbouring peaks without an opaque wall across the doors.
function phone(s: Zone) {
  const near = s.detail(10)
  s.box('ink', 0, 0.039, 0, 0.19, 0.047, 0.173, 0, 0.165)
  s.box(0x757e83, 0.022, 0.072, -0.051, 0.109, 0.009, 0.046, 0, 0.165)
  s.box(0x222631, -0.069, 0.087, 0, 0.037, 0.024, 0.201, 0, 0.165)
  for (const side of both) near.box('ink', -0.069, 0.069 - side * 0.014, side * 0.086, 0.051, 0.039, 0.05)
  for (let i = 0; i < 3; i++) near.box(felt, 0.021, 0.062 - i * 0.004, i * 0.026, 0.091, 0.008, 0.015)
  near.pipe('ink', -0.069, 0.053, 0.092, -0.131, 0.006, 0.133, 0.005)
  near.pipe('ink', -0.131, 0.006, 0.133, -0.172, 0.006, -0.024, 0.005)
  near.pipe('ink', -0.172, 0.006, -0.024, -0.085, 0.029, -0.049, 0.005)
}

function focusHouses(s: Zone) {
  const colors = [
    0x31704f, 0x8bb342, 0x43444c, 0x20348f, 0xf67415, 0xffcc15, 0x602339, 0x216ca9, 0x123a83, 0x15446e,
  ]
  const spacing = 2.36
  const width = colors.length * spacing
  s.wall('white', 0, -2.138, width + 0.15, 0.17, 3.649)
  s.box('white', 0, 3.229, 0, width + spacing, 0.842, 0.176)
  s.floor('tile', 0, -1.047, width, 2.105, 0.016)
  for (let i = 0; i <= colors.length; i++) {
    const x = i * spacing - width / 2
    s.wall('white', x, -1.003, 0.137, 2.177, 2.198)
    s.prism('white', x, 2.492, 0, spacing + 0.002, 0.637, 0.174, 0, 0, pi)
    if (i === colors.length) continue
    const pod = s.local(x + spacing / 2, 0, -0.041)
    const color = colors[i]
    const twin = i === 0 || i === 6 || i === 8
    const call = i === 2 || i === 3 || i === 9
    const back: Surface = twin ? ash : color
    pod.box(back, 0, 1.092, -1.999, 2.23, 2.18, 0.041)
    pod.prism(back, 0, 2.482, -1.999, 2.245, 0.616, 0.042)
    for (const side of both) {
      pod.box(color, side * 1.091, 1.09, -0.961, 0.044, 2.18, 2.098)
      pod.box(color, side * 0.558, 2.47, -0.961, 1.299, 0.069, 2.104, 0, 0, -0.489 * side)
      if (twin) {
        const xBench = side * 0.829
        pod.box('ply', xBench, 0.216, -0.922, 0.467, 0.41, 1.669)
        pod.soft(slate, xBench, 0.456, -0.922, 0.49, 0.095, 1.68)
        pod.block(xBench, -0.922, 0.492, 1.687, 0.502)
        for (let row = 0; row < 7; row++)
          pod.box(color, side * 1.029, 0.561 + row * 0.247, -0.922, 0.114, 0.237, 1.781)
      }
    }
    pod.box('ice', 0, 2.692, -1, 0.211, 0.035, 0.798)
    if (twin) {
      pod.box(ash, 0, 0.732, -1.568, 1.112, 0.048, 0.735)
      pod.block(0, -1.568, 1.112, 0.735, 0.758)
      magazine(pod.detail(13).local(0.22, 0.756, -1.52, 0.19), [ruby, cyan, mango][i % 3], 'FOCUS')
      continue
    }
    const top = call ? 0.781 : 1.047
    pod.wall(ash, 0, -1.913, 2.144, 0.117, top)
    pod.box(ash, 0, top - 0.029, -1.661, 2.134, 0.058, 0.62)
    pod.block(0, -1.661, 2.134, 0.62, top)
    pod.detail(13).box(chalk, -0.491, top + 0.119, -1.966, 0.223, 0.09, 0.042)
    for (const x of [-0.535, -0.447])
      pod.detail(13).cyl(0x898983, x, top + 0.119, -1.943, 0.029, 0.007, 0.029, half)
    if (call) {
      pod.glaze(0.684, 0.089, 0.804, 2.166)
      pod.prism('glass', 0, 2.454, 0.089, 2.145, 0.574, 0.024)
      pod.box('metal', 0, 2.159, 0.087, 2.21, 0.033, 0.056)
      phone(pod.local(0.046, top, -1.527, -0.154))
      if (i === 9) {
        pod.site('tin', -0.563, top, -1.598)
        flask(pod.detail(12).local(-0.909, top, -1.736), lime)
        pod.box(paper, -0.251, top + 0.005, -1.566, 0.098, 0.009, 0.166, 0.047)
      }
      pod.cyl(i === 3 ? lime : cobalt, 0.343, 0.254, -0.75, 0.22, 0.477)
      pod.block(0.343, -0.75, 0.441, 0.441, 0.496)
      pod.shade(0.343, -0.75, 0.864, 0.864, 0.022)
    } else if (i === 5) {
      pod.site('case', 0, top, -1.55)
      cup(pod.detail(12).local(-0.555, top, -1.56), paper)
    } else if (i % 3 === 1) {
      papers(pod.detail(12).local(0.128, top, -1.581, 0.119))
    }
  }
  for (const side of both) {
    const x = (width / 2 + spacing / 4) * side
    s.wall('white', x, 0, spacing / 2, 0.153, 2.808)
    s.wall('white', (width / 2 + 0.034) * side, -1.073, 0.147, 2.128, 1.436, 2.208)
  }
}

function bicycle(s: Zone) {
  const yellow = 0xffce0e
  const near = s.detail(10)
  s.block(0, 0, 1.849, 0.378, 1.114)
  s.shade(0, 0, 2.13, 0.81)
  for (const wheel of [-0.552, 0.552]) {
    for (let i = 0; i < 20; i++) {
      const a = (i * pi) / 10
      const x = wheel + 0.345 * Math.sin(a)
      const y = 0.376 + 0.345 * Math.cos(a)
      s.box('ink', x, y, 0, 0.117, 0.046, 0.041, 0, 0, -a)
      if (i % 2 === 0) near.beam('steel', wheel, 0.376, 0, x, y, 0, 0.006)
    }
    s.cyl('steel', wheel, 0.376, 0, 0.047, 0.082, 0.047, half)
  }
  s.pipe(yellow, -0.558, 0.388, 0, -0.072, 0.292, 0, 0.023)
  s.pipe(yellow, -0.558, 0.388, 0, -0.18, 0.771, 0, 0.018)
  s.pipe(yellow, -0.072, 0.292, 0, -0.18, 0.784, 0, 0.032)
  s.pipe(yellow, -0.072, 0.292, 0, 0.362, 0.787, 0, 0.039)
  s.pipe(yellow, -0.168, 0.74, 0, 0.391, 0.744, 0, 0.025)
  s.pipe(yellow, 0.552, 0.366, 0, 0.351, 0.851, 0, 0.025)
  s.pipe('steel', -0.181, 0.772, 0, -0.211, 0.913, 0, 0.017)
  s.oval('ink', -0.237, 0.938, 0, 0.287, 0.081, 0.166)
  s.pipe('metal', 0.357, 0.798, 0, 0.297, 1.03, 0, 0.021)
  s.pipe('metal', 0.297, 1.03, -0.244, 0.297, 1.03, 0.244, 0.021)
  for (const side of both) s.pipe('ink', 0.297, 1.03, 0.23 * side, 0.207, 1.066, 0.241 * side, 0.027)
  s.cyl('metal', -0.072, 0.292, 0.041, 0.098, 0.032, 0.098, half)
  near.box('steel', -0.072, 0.226, 0.073, 0.023, 0.164, 0.026)
  near.box('ink', -0.072, 0.137, 0.099, 0.086, 0.03, 0.108)
  near.beam('metal', -0.552, 0.311, 0.04, -0.072, 0.199, 0.04, 0.012)
  near.beam('metal', -0.552, 0.404, 0.04, -0.072, 0.38, 0.04, 0.012)
}

function lockers(s: Zone, columns: number, finish: Surface) {
  const width = columns * 0.406
  s.wall(0x99816b, 0, 0, width, 0.465, 1.985)
  const d = s.detail(12)
  for (let i = 0; i < columns; i++) {
    const x = i * 0.406 - width / 2 + 0.203
    for (let row = 0; row < 4; row++) {
      const y = 0.297 + row * 0.48
      s.box(finish, x, y, 0.243, 0.4, 0.47, 0.05)
      d.box('steel', x + 0.138, y + 0.086, 0.282, 0.019, 0.15, 0.031)
      d.box(chalk, x - 0.117, y + 0.133, 0.271, 0.091, 0.061, 0.004)
    }
  }
}

function pitchedRoof(s: Zone) {
  const run = 3.655
  const rise = 0.767
  const slope = Math.atan2(rise, run)
  const width = Math.hypot(run, rise)
  s.wall(chalk, 0, -4, 7.32, 0.14, 3.268)
  s.floor('tile', 0, 0, 7.26, 7.989, 0.014)
  for (let i = 0; i < 9; i++) {
    const x = ((i % 3) - 1) * 0.814 + 1.875
    s.floor(i % 3 ? 0xe7bd42 : 0xb5a48c, x, -3.26 + i * 0.807, 0.811, 0.801, 0.016)
  }
  for (const sign of both) {
    const x = (run / 2) * sign
    s.wall('white', sign * run, 0, 0.138, 8.14, 2.563)
    const pitch = -slope * sign
    s.box('white', x, 2.918, 0, width, 0.124, 8.145, 0, 0, pitch)
    for (let i = 0; i < 15; i++) {
      const z = -3.843 + i * 0.558
      s.box('ply', x, 2.821, z, width, 0.077, 0.107, 0, 0, pitch)
      if (i % 2 === 0) s.box('ice', x, 2.841, z + 0.094, width - 0.37, 0.042, 0.084, 0, 0, pitch)
    }
  }
  lockers(s.local(0.187, 0, -3.681), 12, ash)
  workstation(s.local(-0.143, 0, -0.173), 3)
  bicycle(s.local(-3.232, 0, 0.654, half))
  const cabinet = s.local(3.27, 0, 1.243, -half)
  storage(cabinet, 3.691, 'white')
  cabinet.site('drawer', 0.765, 0.825, 0.026)
  cabinet.plant(-1.141, 0.825, 0, 0.83, cobalt)
  galleryLabel(s.local(-3.569, 1.643, 0.458, half), 'BIKE TO WORK', 'PARK IT HERE', 1.88, 0xfad93d)
}

function trellis(s: Zone) {
  const w = 5.76
  s.block(0, 0, w, 0.347, 3.652)
  for (let i = 0; i <= 6; i++) s.box('metal', i * 0.96 - w / 2, 1.82, 0, 0.048, 3.64, 0.302)
  for (let j = 0; j <= 4; j++) s.box('metal', 0, 0.033 + j * 0.898, 0, w, 0.05, 0.317)
  for (let i = 0; i < 6; i++) {
    const x = i * 0.96 - w / 2 + 0.48
    const row = (i + 1) % 3
    s.box('ply', x, 0.481 + row * 0.898, 0, 0.899, 0.834, 0.295)
    if (i !== 2) {
      const level = row === 0 || (row === 1 && i % 2) ? 1.856 : 0.061
      s.box('ply', x, level + 0.106, 0, 0.893, 0.198, 0.326)
      s.plant(x, level + 0.035, 0, 0.737, 0x45372c)
    }
  }
}

function checker(s: Zone) {
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.55
    for (let j = 0; j < 2; j++) {
      const z = j * 0.55 - 0.275
      s.box(0x898884, x, 3.416, z, 0.541, 0.216, 0.541)
      if ((i + j) % 2 === 0) s.box('ice', x, 3.297, z, 0.508, 0.023, 0.508)
    }
  }
  for (const side of both) s.box('metal', side * 0.963, 4.288, 0, 0.011, 1.64, 0.011)
}

function flask(s: Zone, tint: number) {
  s.cyl(tint, 0, 0.117, 0, 0.045, 0.224)
  s.cyl('steel', 0, 0.243, 0, 0.047, 0.032)
  s.cyl('ink', 0, 0.274, 0, 0.043, 0.035, 0.037)
  s.cyl('metal', 0, 0.012, 0, 0.046, 0.018)
}

// A wheel at each corner and a separate flat work surface keep the carts
// easy to read at floor level, even behind the long planter partitions.
function wheels(s: Zone, w: number, d: number) {
  for (const side of both)
    for (const end of both) {
      const x = (w * 0.5 - 0.077) * side,
        z = (d * 0.5 - 0.077) * end
      s.cyl('ink', x, 0.061, z, 0.049, 0.038, 0.049, half)
      s.cyl('steel', x, 0.061, z, 0.023, 0.045, 0.023, half)
      s.box('steel', x + 0.019, 0.102, z, 0.025, 0.076, 0.051)
    }
  s.shade(0, 0, w * 1.652, d * 2.22, 0.024, 0.69)
}

function stockCart(s: Zone) {
  wheels(s, 1.479, 0.633)
  s.block(0, 0, 1.487, 0.644, 0.632)
  for (const y of [0.147, 0.603]) {
    s.box(0x3b5f69, 0, y - 0.006, 0, 1.493, 0.046, 0.656)
    s.box('ply', 0, y + 0.023, 0, 1.427, 0.012, 0.615)
  }
  for (const side of both) {
    for (const end of both) {
      const x = side * 0.691,
        z = end * 0.273
      s.cyl('steel', x, 0.378, z, 0.017, 0.457)
      if (side < 0) continue
      s.pipe('steel', x, 0.611, z, x + 0.16, 0.881, z, 0.018)
    }
  }
  s.pipe('metal', 0.851, 0.881, -0.282, 0.851, 0.881, 0.282, 0.026)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.399
    const color = [0x35679d, 0xbca175, 0x687b55][i]
    s.box(color, x, 0.295, 0, 0.367, 0.239, 0.451)
    s.box(color, x, 0.432, 0, 0.386, 0.067, 0.468)
    s.detail(12).box(paper, x, 0.311, 0.228, 0.16, 0.062, 0.006)
  }
  const tray = s.detail(12)
  for (let i = 0; i < 3; i++) {
    tray.box(chalk, 0.31, 0.669 + i * 0.075, 0.065, 0.353, 0.071, 0.434)
    tray.box(cobalt, 0.311, 0.679 + i * 0.075, 0.286, 0.345, 0.023, 0.01)
  }
  s.site('carton', -0.284, 0.632, 0.038)
}

// SP1 has two finishes along the house row. A shallow oak platform runs
// through the open desks. Both exposed steps are walkable around all four edges.
function readingPlatform(s: Zone) {
  for (let level = 0; level < 2; level++) {
    const w = 32.32 - level * 1.08
    const d = 4.46 - level * 1.08
    const base = level * 0.15
    s.deck(0, 0, w, d, 0.15, base)
    s.box({ base: 'stone', tint: 0xe6e6de }, 0, base + 0.066, 0, w - 0.022, 0.132, d - 0.022)
    s.box('oak', 0, base + 0.139, 0, w, 0.022, d)
    for (const sign of both) {
      s.box(0x65676a, 0, base + 0.119, sign * (d * 0.5 - 0.01), w - 0.018, 0.015, 0.007)
      s.box(0x65676a, sign * (w * 0.5 - 0.01), base + 0.119, 0, 0.007, 0.015, d - 0.021)
      const trim = s.detail(15)
      trim.box(0xae956d, 0, base + 0.151, sign * (d * 0.5 - 0.042), w - 0.054, 0.002, 0.013)
      trim.box(0xae956d, sign * (w * 0.5 - 0.042), base + 0.151, 0, 0.013, 0.002, d - 0.095)
      if (level === 0) {
        for (let i = -4; i <= 4; i++) {
          const light = s.local(i * 3.334, 0.078, sign * (d * 0.5 - 0.006), sign > 0 ? 0 : pi)
          light.box('metal', 0, 0, 0, 0.276, 0.078, 0.015)
          light.box('light', 0, -0.007, 0.009, 0.237, 0.038, 0.005)
        }
      }
    }
  }
}

function soundScreen(s: Zone, index: number) {
  // A felt pair is clipped to the mast between two facing banks. Keep
  // the overlap and the two pole feet inside the same collision footprint.
  const colors = [rust, cobalt, 0x748f26, 0xee9921]
  const tint = colors[index]
  const light = [0xb3d323, 0x528c97, 0x293c6b, 0xb92c56][index]
  s.block(0, 0, 0.168, 1.548, 2.761)
  for (const sign of both) {
    const z = sign * 0.717
    s.cyl(chalk, 0, 2.041, z, 0.023, 4.083)
    s.detail(18).box('metal', 0, 4.436, z, 0.017, 0.747, 0.017)
    s.cyl('steel', 0, 0.021, z, 0.078, 0.042)
    s.cyl(0xcdccc3, 0, 3.794, z, 0.042, 0.157)
    s.box(0xc4c3bc, 0, 1.913, z, 0.091, 0.058, 0.092)
  }
  s.soft({ base: 'leather', tint }, 0, 1.971, -0.382, 0.106, 1.604, 0.637)
  s.soft(0x55565e, 0, 2.056, 0.332, 0.109, 1.439, 0.737)
  for (const side of both) {
    s.soft({ base: 'leather', tint: light }, side * 0.068, 2.294, 0.31, 0.072, 0.846, 0.629)
  }
  s.box('metal', 0, 4.031, 0, 0.081, 0.063, 1.536)
  s.shade(0, 0, 1.279, 2.449, 0.013, 0.21)
}

function fabricPouf(s: Zone, tint: number, h: number) {
  const fabric: Surface = { base: 'leather', tint }
  const r = h > 0.44 ? 0.235 : 0.279
  s.block(0, 0, r * 1.899, r * 1.899, h)
  s.shade(0, 0, r * 3.633, r * 3.633, 0.016, 0.68)
  s.cyl('ink', 0, 0.032, 0, r * 0.79, 0.052)
  s.cyl(fabric, 0, 0.056, 0, r * 0.917, 0.048, r)
  s.cyl(fabric, 0, h * 0.5 + 0.006, 0, r, h - 0.098)
  s.cyl(fabric, 0, h - 0.031, 0, r, 0.062, r * 0.942)
  s.detail(12).cyl(tint, 0, h - 0.055, 0, r + 0.002, 0.007)
}

function waitingPerch(s: Zone, color: number, flip: boolean) {
  fabricPouf(s.local(-0.596, 0, -0.094), color, flip ? 0.416 : 0.476)
  fabricPouf(s.local(0.611, 0, -0.004), flip ? ruby : rust, flip ? 0.482 : 0.338)
  s.block(0, 0.044, 0.624, 0.573, 0.681)
  s.cyl('metal', 0, 0.327, 0.044, 0.041, 0.618)
  s.cyl('metal', 0, 0.027, 0.044, 0.239, 0.036)
  s.cyl('ply', 0, 0.661, 0.044, 0.319, 0.04)
  s.shade(0, 0.044, 0.88, 0.884, 0.018)
  const near = s.detail(12)
  if (flip) cup(near.local(0.052, 0.681, 0.031), 0x465871)
  else magazine(near.local(0, 0.681, 0.017, 0.296), cobalt, 'FORM')
}

function canopyJunction(s: Zone) {
  // Small clusters along the edge of the carpet pick out the change in level.
  for (let i = 0; i < 3; i++) {
    const lamp = s.local(0, 0, 0, (i * pi * 2) / 3 + 0.673)
    lamp.box(0xe4e1d7, 0, 3.134, 0.558, 0.108, 0.219, 0.967)
    lamp.box('ice', 0, 3.009, 0.558, 0.076, 0.031, 0.899)
    lamp.box('metal', 0, 4.165, 0.914, 0.012, 1.881, 0.012)
    lamp.detail(15).box('steel', 0, 5.077, 0.914, 0.068, 0.045, 0.089)
  }
  s.cyl('white', 0, 3.123, 0, 0.077, 0.234)
}

export function commons(s: Zone) {
  s.floor({ base: 'leather', tint: 0x9e9c95 }, 0, -2.766, 36.899, 14.429)
  s.floor('oak', 0, 7.219, 36.899, 5.524)
  readingPlatform(s.local(-0.275, 0, 2.33))
  focusHouses(s.local(3.52, 0, -7.204))
  pitchedRoof(s.local(-13.452, 0, -5.297))
  for (let i = 0; i < 4; i++) {
    const x = -5.27 + i * 6.293
    workstation(s.local(x, 0, -3.643), i + 4)
    triplex(s.local(x, 0, -3.643, (i % 2) * pi))
  }
  for (let i = 0; i < 5; i++) {
    const x = -13.52 + i * 6.59
    workstation(s.local(x, 0.3, 2.331), 8 + i)
    checker(s.local(x, 0, 2.331))
    if (i < 4) soundScreen(s.local(x + 3.295, 0.3, 2.369), i)
  }
  for (let i = 0; i < 6; i++) canopyJunction(s.local(-8.533 + i * 4.778, 0, -0.781))
  waitingPerch(s.local(-2.61, 0, -0.359), 0xb6c637, false)
  waitingPerch(s.local(4.252, 0, -0.294), cobalt, true)
  waitingPerch(s.local(10.632, 0, -0.351), mango, false)
  fabricPouf(s.local(13.051, 0, -0.287), lime, 0.453)
  fabricPouf(s.local(-12.781, 0, -0.386), ruby, 0.371)
  for (const x of [-12, 0, 12]) trellis(s.local(x, 0, 6.655))
  galleryLabel(s.local(0, 2.728, 6.87), 'COMMONS', 'THE OPEN WORK FLOOR', 2.52, 0x97d6fb)
  podSofa(s.local(-12.331, 0, 7.613), 2.613, cobalt)
  podSofa(s.local(-0.238, 0, 7.613), 2.412, cobalt, felt)
  podSofa(s.local(11.177, 0, 7.613), 2.823, 0x627c34)
  for (const x of [-13.842, -10.499, -1.94, 1.478, 9.257, 13.132]) {
    pedestalTable(s.local(x, 0, 7.778), ash)
  }
  s.site('folder', -10.499, 0.746, 7.802)
  s.site('tote', 13.132, 0.746, 7.802)
  magazine(s.local(-1.94, 0.746, 7.778, 0.284), rust, 'SHIFT')
  cup(s.local(1.488, 0.746, 7.778), ruby)
  fig(s, -16.337, -2.818, 1.828, 0x71706f)
  fig(s, 16.825, -3.229, 2.29, 0x71706f)
  fig(s, 16.992, 2.781, 1.781, 0x54565b)
  stockCart(s.local(12.971, 0, 6.066, pi))
}

// Brick Annex. The Edison canopy, welded shelves and alcoves share a wall
// with private offices and recessed sliding doors.
function shelves(s: Zone, variant: number) {
  const w = 2.19
  const titles = ['A', 'M', 'Q']
  for (const sign of both) {
    const x = sign * (w / 2 - 0.09)
    s.box('metal', x, 1.498, 0.328, 0.045, 2.753, 0.048)
    for (const y of [0.125, 2.855]) s.box('metal', x, y, 0.18, 0.044, 0.042, 0.351)
  }
  s.block(0, 0.197, w, 0.418, 2.9)
  const near = s.detail(15)
  for (let i = 0; i < 5; i++) {
    const top = 0.321 + i * 0.58
    s.box('walnut', 0, top - 0.028, 0.186, w, 0.056, 0.375)
    const sign = (i + variant) % 2 === 0 ? -1 : 1
    const x = sign * (0.34 + s.rand() * 0.23)
    if (i === 3) {
      s.box('ink', x, top + 0.211, 0.169, 0.446, 0.442, 0.036, 0, -0.14)
      near.text(titles[variant], x, top + 0.214, 0.19, 0.367, 0.347, slate, paper, 0, -0.14)
    } else if (i === 1 || i === 4) {
      s.plant(x, top, 0.19, 0.427, chalk)
    } else {
      near.cyl('brass', x, top + 0.112, 0.166, 0.092, 0.224, 0.074)
      near.cyl('ink', x, top + 0.254, 0.166, 0.046, 0.086)
    }
    const colors = [0x365155, paper, 0xa56632, 'ink', 0x87443d] as const
    if (i === 0 || (i + variant) % 3 === 0) {
      for (let n = 0; n < 3; n++) {
        s.box(colors[n + 1], -x - 0.016 * n, top + n * 0.049 + 0.024, 0.211, 0.343, 0.048, 0.242, n * 0.056)
      }
    } else {
      for (let n = 0; n < 5; n++) {
        const h = 0.222 + s.rand() * 0.116
        const px = -x + 0.063 * (n - 2)
        s.box(colors[n], px, top + h / 2, 0.177, 0.061, h, 0.198)
        near.box(0xe3cd9b, px, top + 0.053, 0.279, 0.049, 0.012, 0.003)
      }
    }
  }
}

function tapeTray(s: Zone) {
  // A pull-out listening tray set forward of the shelf's solid back.
  s.box('walnut', 0, 0.874, 0.644, 1.315, 0.054, 0.612)
  s.block(0, 0.657, 1.315, 0.593, 0.901)
  for (const side of both) {
    s.beam('metal', side * 0.507, 0.623, 0.319, side * 0.507, 0.841, 0.872, 0.025)
    s.box('metal', side * 0.507, 0.821, 0.634, 0.037, 0.052, 0.611)
  }
  for (let i = 0; i < 3; i++) {
    const c = s.detail(12).local(-0.429, 0.901 + i * 0.021, 0.751, i * 0.066)
    c.box([slate, paper, ruby][i], 0, 0.01, 0, 0.135, 0.02, 0.093)
    c.box(0xd9dbdb, 0, 0.021, 0, 0.109, 0.004, 0.044)
    for (const side of both) c.cyl('ink', side * 0.032, 0.024, 0, 0.012, 0.006)
  }
  s.site('radio', 0.135, 0.901, 0.692)
}

function edison(s: Zone) {
  const red = 0xbe4a23
  for (let i = 0; i < 8; i++) {
    const x = -5.657 + i * 1.456
    s.box('metal', x, 4.067, 0, 0.07, 0.099, 7.33)
    for (let j = 0; j < 5; j++) {
      const z = (j - 2) * 1.629
      const y = 2.849 + s.rand() * 0.876
      s.box(red, x, (y + 4.02) * 0.5, z, 0.017, 4.02 - y, 0.017)
      s.cyl('brass', x, y + 0.03, z, 0.045, 0.107, 0.027)
      s.oval('bulb', x, y - 0.091, z, 0.144, 0.169, 0.144)
      s.glow(x, y - 0.091, z, (i + j) % 2 === 1 ? 1.337 : 0.873, 0xffb545, 0.61)
    }
  }
  for (const z of [-3.55, 3.55]) s.box('ink', -0.548, 4.026, z, 10.382, 0.056, 0.044)
}

function highBench(s: Zone, hasSite: boolean) {
  const w = 4.608
  const top = 1.038
  s.box('walnut', 0, top - 0.036, 0, w, 0.072, 0.934)
  s.block(0, 0, w, 0.934, top)
  s.shade(0, 0, w * 1.39, 2.247, 0.02, 0.417)
  for (const sign of both) {
    for (const end of both) s.box('ink', sign * 2.227, 0.501, end * 0.407, 0.061, 0.983, 0.059)
    s.box('ink', 0, 0.927, sign * 0.406, w - 0.146, 0.077, 0.06)
    s.box('ink', sign * 2.227, 0.267, 0, 0.059, 0.045, 0.824)
    for (let i = 0; i < 3; i++) {
      const seat = s.local((i - 1) * 1.413, 0, sign * (0.733 + s.rand() * 0.148), s.rand() * 1.81)
      seat.shade(0, 0, 0.989, 0.988)
      seat.block(0, 0, 0.435, 0.435, 0.729)
      seat.cyl('oak', 0, 0.715, 0, 0.193, 0.055)
      for (let q = 0; q < 4; q++) {
        const under = seat.local(0, 0, 0, q * half)
        under.beam(0x8f6a45, 0.213, 0.014, 0, 0.103, 0.69, 0, 0.042)
        under.detail(12).beam('steel', 0.175, 0.219, 0, 0, 0.219, 0.175, 0.018)
      }
    }
  }
  if (hasSite) s.site('folder', 2.013, top, 0, half)
  else magazine(s.detail(12).local(0.119, top, 0.182, -0.278), cobalt, 'NORTH')
  cup(s.detail(12).local(-0.357, top, 0.101), chalk)
  s.plant(-1.915, top, 0.011, 0.422, 'ink')
}

function bucketSeat(s: Zone, color: number) {
  s.block(0, 0, 0.592, 0.579, 0.82)
  s.shade(0, 0, 1.095, 1.065, 0.021, 0.48)
  s.soft(color, 0, 0.46, 0, 0.571, 0.091, 0.548)
  s.soft(color, 0, 0.64, -0.238, 0.468, 0.378, 0.103, 0, -0.134)
  for (const side of both) {
    s.box(color, side * 0.256, 0.572, -0.072, 0.067, 0.239, 0.399, side * 0.166, -0.233)
    for (const end of both)
      s.beam('metal', side * 0.174, 0.438, end * 0.143, side * 0.272, 0.016, end * 0.251, 0.033)
  }
}

function hexLight(s: Zone) {
  for (let i = 0; i < 6; i++) {
    const a = s.local(0, 0, 0, (i * pi) / 3)
    a.box(0xe5d1ae, 0, 3.073, 0.571, 0.692, 0.107, 0.071)
    a.box('light', 0, 3.017, 0.571, 0.662, 0.011, 0.047)
    if (i % 2 === 0) a.box('metal', 0, 3.579, 0.571, 0.012, 0.981, 0.012)
  }
}

function alcoves(s: Zone) {
  s.wall(0x726b6a, 0, 0, 9.263, 0.147, 3.345)
  s.box('white', 0, 3.212, 0.428, 9.254, 0.26, 0.906)
  for (const side of both) {
    s.wall(0xf2eaeb, side * 4.462, 0.377, 0.284, 0.887, 3.142)
    const nook = s.local(side * 2.382, 0, 0)
    nook.wall(0xa89682, 0, 0.451, 3.88, 0.728, 0.433)
    nook.box(slate, 0, 0.47, 0.451, 3.884, 0.105, 0.719)
    for (let j = -2; j <= 2; j++) {
      const tint = j === side ? 0xebc8b6 : j % 2 ? 0x596273 : 0x293d57
      nook.soft(
        tint,
        j * 0.711,
        0.73,
        0.309,
        0.662,
        0.443,
        0.139,
        0.23 * s.rand(),
        -0.178,
        (s.rand() - 0.5) * 0.297,
      )
    }
    for (const dir of both) {
      const x = dir * 0.81
      pedestalTable(nook.local(x, 0, 1.207), 'white', 0.405)
      if (dir === side)
        bucketSeat(nook.local(x + dir * 0.135, 0, 1.982, pi + dir * 0.395), side > 0 ? 0x577884 : felt)
      else if (dir === -1) {
        nook.site('case', x, 0.746, 1.252)
      } else {
        magazine(nook.local(x, 0.746, 1.205, 0.366), 0xd1444d, 'MONO')
      }
      hexLight(nook.local(x, 0, 1.46, side * 0.215))
    }
  }
  s.box('ink', 0, 1.551, 0.311, 0.838, 3.1, 0.516)
  s.block(0, 0.311, 0.838, 0.516, 3.1)
  for (let i = 0; i < 4; i++) {
    s.box('metal', 0, 0.641 + 0.579 * i, 0.636, 0.832, 0.046, 0.384)
    if (i % 2 === 0) s.plant(0, 0.664 + 0.579 * i, 0.694, 0.463, 'white')
    else s.cyl('brass', 0, 0.781 + 0.579 * i, 0.694, 0.127, 0.234, 0.057)
  }
}

function officeFront(s: Zone, w: number, name: string, tint: number, wood: Surface) {
  // The glass leaf retracts behind the wood nameplate.
  const door = 1.379
  const border = 0.189
  const sign = 0.824
  const glass = w - door - border - sign
  const opening = w / 2 - border - door / 2
  const label = w / 2 - border - door - sign / 2
  s.glaze((glass - w) / 2, 0, glass, 2.959)
  s.wall(wood, label, 0, sign, 0.153, 2.986)
  s.wall('ink', w / 2 - border / 2, 0, border, 0.162, 2.987)
  s.box('ink', label + sign / 2, 1.482, 0, 0.058, 2.981, 0.177)
  s.slider(opening, -0.149, door - 0.029, 2.384, -1, tint)
  s.box('metal', opening, 2.432, 0, door, 0.079, 0.155)
  s.box(wood, 0, 3.199, 0, w, 0.439, 0.22)
  s.wall('glass', opening, 0, door, 0.025, 0.561, 2.443)
  s.box('ink', label, 1.498, 0.093, 0.632, 0.224, 0.04)
  s.box(tint, label - 0.273, 1.498, 0.116, 0.039, 0.182, 0.012)
  s.text(name, label + 0.021, 1.498, 0.117, 0.504, 0.127, 0xfff7de)
  const near = s.detail(12)
  near.box(0x555455, label + 0.244, 1.062, 0.095, 0.127, 0.184, 0.054)
  near.box(0xa9db99, label + 0.244, 1.124, 0.123, 0.084, 0.016, 0.004)
  near.box(chalk, label - 0.018, 0.168, 0.083, 0.155, 0.093, 0.021)
}

function screen(s: Zone, color: number, page: Presentation) {
  s.box('ink', 0, 1.652, 0, 1.459, 0.846, 0.073)
  panel(s, page, 0x192430, 0, 1.654, 0.039, 1.411, 0.795, 0.009)
  const near = s.detail(12)
  near.box({ base: 'light', tint: color }, 0.687, 1.245, 0.039, 0.017, 0.007, 0.003)
  near.box('metal', 0.027, 0.793, -0.021, 0.033, 0.901, 0.021)
  near.box('metal', 0, 1.22, 0.012, 0.134, 0.04, 0.051)
  near.cyl('ink', 0, 1.218, 0.039, 0.012, 0.004, 0.012, half)
}

function memoBoard(s: Zone, w: number, color: number, page: Board, magnets = false) {
  s.box('steel', 0, 1.606, 0, w, 1.159, 0.067)
  panel(s, page, color, 0, 1.606, 0.038, w - 0.05, 1.111, 0.021)
  s.box('metal', 0, 1.024, 0.044, w * 0.76, 0.029, 0.091)
  const d = s.detail(13)
  for (const [i, tint] of [cobalt, ruby, mango].entries()) {
    const x = 0.155 * i
    d.cyl('white', x, 1.05, 0.066, 0.011, 0.128, 0.011, 0, half)
    d.cyl(tint, x - 0.057, 1.05, 0.066, 0.012, 0.036, 0.012, 0, half)
  }
  d.box(slate, -0.235, 1.064, 0.059, 0.149, 0.051, 0.069)
  d.box(0x74807b, -0.235, 1.071, 0.061, 0.151, 0.033, 0.071)
  if (!magnets) return
  for (let i = 0; i < 6; i++) {
    const x = w * 0.45 - 0.053 * i + 0.008 * s.rand()
    const y = 1.09 + 0.017 * s.rand()
    d.cyl([rust, cobalt, mango][i % 3], x, y, 0.061, 0.018, 0.022, 0.019, half)
    d.cyl('steel', x, y, 0.073, 0.006, 0.004, 0.006, half)
  }
}

function printStand(s: Zone) {
  wheels(s, 1.087, 0.633)
  s.box('ink', 0, 0.297, 0, 1.099, 0.322, 0.637)
  s.block(0, 0, 1.099, 0.637, 0.458)
  for (const y of [0.223, 0.378]) {
    s.box(0x53616b, 0, y, 0.321, 1.049, 0.138, 0.015)
    s.box('steel', 0, y + 0.018, 0.335, 0.221, 0.018, 0.019)
  }
  const printer = s.local(0.273, 0.458, -0.032)
  printer.soft(chalk, 0, 0.138, 0, 0.438, 0.271, 0.385)
  printer.soft(0xc5c9c9, 0, 0.281, 0, 0.424, 0.024, 0.367)
  printer.box('ink', 0, 0.164, 0.189, 0.376, 0.112, 0.018)
  printer.box(0x565f65, 0, 0.112, 0.262, 0.247, 0.014, 0.149)
  printer.box(paper, 0.012, 0.126, 0.253, 0.221, 0.013, 0.113)
  printer.box(cyan, 0.138, 0.246, 0.188, 0.042, 0.017, 0.019)
  s.site('carton', -0.262, 0.458, 0.034)
}

// The four rooms share the SP2 joinery, while their wall treatments follow
// the linework, geometric carpet inserts and light bars visible in that wing.
function officeTiles(s: Zone, index: number) {
  const palette = [
    [0x626363, 0x656f61, 0x7a8254, 0x858686],
    [0x494a4c, 0x647652, 0x888d80, 0x66705b],
    [0x354650, 0x727d89, 0x446c74, 0x57616f],
    [0x494a50, 0x738168, 0x576159, 0x7b848b],
  ][index]
  s.floor(0x353d43, 0, 0, 4.647, 5.672, 0.009)
  const w = 0.748,
    d = 0.695
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 8; j++) {
      const value = (i * 51 + j * 37 + index * 11 + i * j * 7) % 17
      const tint = palette[value < 7 ? 0 : value < 11 ? 1 : value < 14 ? 2 : 3]
      s.floor({ base: 'leather', tint }, (i - 2.5) * w, (j - 3.5) * d, w - 0.003, d - 0.003, 0.011)
    }
}

function accentLines(s: Zone, mat: number, tint: number) {
  s.box(mat, 0, 1.526, 0, 5.437, 2.91, 0.016)
  const path = (ax: number, ay: number, bx: number, by: number) =>
    s.beam(tint, ax, ay, 0.013, bx, by, 0.013, 0.047, 0.009)
  path(-2.679, 0.443, -0.219, 2.976)
  path(-1.437, 1.715, 0.108, 0.107)
  path(-0.66, 2.525, 0.956, 2.501)
  path(0.955, 2.501, 2.687, 0.642)
  path(-0.411, 0.65, 1.921, 2.966)
  for (const [x, y] of [
    [-2.001, 1.977],
    [0.427, 1.796],
    [1.711, 0.885],
  ]) {
    s.cyl(tint, x, y, 0.022, 0.126, 0.009, 0.126, half)
    s.cyl(mat, x, y, 0.028, 0.093, 0.008, 0.093, half)
  }
}

function cubeGraphic(s: Zone) {
  const points = [
    [-0.889, 0.521],
    [0.041, 0.909],
    [0.879, 0.421],
    [-0.021, 0.155],
    [-0.758, -0.469],
    [0.213, -0.761],
    [0.838, -0.538],
    [0.051, -0.266],
  ]
  for (const [a, b] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [0, 4],
    [4, 5],
    [5, 6],
    [6, 2],
    [3, 5],
    [1, 7],
    [4, 7],
    [7, 6],
  ]) {
    const [x, y] = points[a]
    const [x2, y2] = points[b]
    s.beam(0x0e4388, x, y, 0, x2, y2, 0, 0.069, 0.018)
  }
}

function blindWall(s: Zone) {
  s.box(0xe9e6dd, 0, 1.502, -2.725, 4.512, 2.995, 0.057)
  s.box('metal', -0.169, 1.764, -2.68, 3.412, 1.913, 0.046)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 1.113 - 0.169
    const length = [1.473, 0.915, 1.031][i]
    const glass = s.local(x, 0, -2.648)
    glass.box(0x314856, 0, 1.764, 0, 1.064, 1.847, 0.047)
    glass.box(0x446372, 0, 1.393, 0.025, 0.999, 0.073, 0.004)
    glass.box(0x47707e, -0.226, 1.436, 0.025, 0.038, 1.041, 0.005)
    glass.box(0xe6e1d9, 0, 2.675 - length / 2, 0.059, 1.064, length, 0.019)
    glass.box('metal', 0, 2.672 - length, 0.059, 1.064, 0.026, 0.032)
    glass.cyl('white', 0, 2.691, 0.067, 0.041, 1.061, 0.041, 0, half)
  }
  s.box('white', -0.169, 0.802, -2.608, 3.547, 0.063, 0.323)
  s.box(0xdeddd7, -0.169, 0.409, -2.622, 2.911, 0.523, 0.152)
  for (let i = -12; i <= 12; i++)
    s.detail(12).box(chalk, -0.169 + i * 0.111, 0.408, -2.544, 0.067, 0.47, 0.027)
}

function cabinCeiling(s: Zone, index: number) {
  const dark = index === 1 || index === 2
  s.box(dark ? 0x303337 : chalk, 0, 3.092, 0, 4.676, 0.198, 5.689)
  if (!dark) {
    for (let i = -2; i <= 2; i++) s.box(0xc2c2c1, i * 0.809, 2.991, 0, 0.012, 0.006, 5.461)
    for (let i = -3; i <= 3; i++) s.box(0xc2c2c1, 0, 2.991, i * 0.811, 4.46, 0.006, 0.011)
  }
  for (const sign of both) {
    const yaw = dark ? sign * (index === 1 ? 0.577 : 0.289) : 0
    const panel = s.local(sign * 0.879, 2.961, 0, yaw)
    const len = dark ? 1.964 : 2.32
    panel.box('ice', 0, -0.021, 0, dark ? 0.063 : 0.21, 0.021, len)
    panel.box(dark ? 'metal' : 'white', 0, 0.015, 0, dark ? 0.08 : 0.292, 0.054, len + 0.06)
    if (dark) panel.box('ice', 0, -0.017, -1.528, 0.056, 0.024, 0.801, -0.671 * sign)
  }
  const vent = s.detail(14).local(0.133, 2.987, 1.824)
  vent.box(dark ? slate : felt, 0, 0, 0, 0.681, 0.038, 0.536)
  for (let i = -3; i <= 3; i++) vent.box(dark ? 0x252627 : chalk, 0, -0.026, 0.065 * i, 0.613, 0.017, 0.035)
}

function cabinDetails(s: Zone, index: number) {
  const left = s.local(-2.238, 0, -0.012, half)
  const right = s.local(2.238, 0, -0.012, -half)
  if (index === 0) {
    accentLines(right, 0xdddcd3, 0xbbbdaf)
    left.box(0x75836b, 0, 1.521, 0, 5.453, 2.907, 0.016)
    phone(s.local(-0.273, 0.825, 0.914, 0.034))
  } else if (index === 1) {
    accentLines(left, 0x204960, 0xf5f3ea)
    accentLines(right, 0x557461, 0xf9fbef)
    s.box(0xece8dc, 0, 1.527, -2.708, 4.49, 2.989, 0.071)
    const wall = s.local(0, 0, -2.653)
    panel(wall, 'transit', 0x184a56, 0, 1.659, 0, 3.232, 1.794, 0.051)
  } else if (index === 2) {
    left.box(0x234b52, 0, 1.521, 0, 5.449, 2.91, 0.016)
    for (let i = 0; i < 3; i++) {
      const clock = s.local((i - 1) * 1.051, 1.959, -2.704)
      clock.cyl('brass', 0, 0, 0, 0.328, 0.061, 0.328, half)
      clock.cyl(0x263537, 0, 0, 0.032, 0.306, 0.021, 0.306, half)
      for (let j = 0; j < 12; j++) {
        const a = (j * pi) / 6
        clock
          .detail(11)
          .box(chalk, 0.259 * Math.sin(a), 0.259 * Math.cos(a), 0.045, 0.012, 0.044, 0.008, 0, 0, -a)
      }
      const h = ([10, 15, 19][i] * pi) / 6 + 0.131
      clock.beam(chalk, 0, 0, 0.051, 0.149 * Math.sin(h), 0.149 * Math.cos(h), 0.051, 0.019, 0.007)
      clock.beam(mango, 0, 0, 0.059, 0.128, 0.201, 0.059, 0.011, 0.007)
      clock.text(['LONDON', 'ALMATY', 'TOKYO'][i], 0, -0.474, 0.035, 0.933, 0.122, paper, slate, 0, 0, 'mono')
    }
    const shelf = s.local(-2.062, 0, -0.22, half)
    shelf.block(0, 0, 2.667, 0.341, 1.448)
    shelf.box('metal', 0, 0.033, 0, 2.591, 0.054, 0.277)
    shelf.box('walnut', 0, 0.746, 0, 2.644, 1.424, 0.316)
    shelf.box(0x353333, 0, 0.74, 0.154, 2.521, 1.297, 0.021)
    for (let i = 0; i < 4; i++) {
      shelf.box('walnut', 0, 0.147 + i * 0.424, 0.174, 2.556, 0.051, 0.058)
      if (i === 3) continue
      for (let j = 0; j < 9; j++) {
        const tint = [0x37676b, 0xce9852, 0x8b6245, 0xa7ac92][(2 * i + j) % 4]
        const h = 0.262 + 0.082 * Math.cos(i + j)
        const x = -1.088 - i * 0.023 + j * 0.113 + (i === 1 ? 1.136 : 0)
        shelf.detail(15).box(tint, x, 0.172 + i * 0.424 + h / 2, 0.185, 0.107, h, 0.035)
      }
    }
  } else {
    blindWall(s)
    left.box(0x11538e, 0, 1.523, 0, 5.44, 2.916, 0.016)
    cubeGraphic(right.local(0.265, 1.712, 0.021))
    right.box(0x646a6c, -0.741, 0.32, 0.037, 0.817, 0.113, 0.059)
  }
  for (const sign of both) {
    const wall = s.local(sign * 2.208, 0, 1.483, -sign * half)
    wall.box('white', 0, 0.317, 0, 0.447, 0.117, 0.033)
    for (let i = -1; i <= 1; i++)
      wall.detail(9).cyl(0x777873, i * 0.133, 0.317, 0.018, 0.037, 0.015, 0.037, half)
    s.box('steel', sign * 2.232, 0.066, 0, 0.025, 0.111, 5.44)
  }
  // Frame trim is outside the sliding leaf's travel.
  const profile = index === 1 || index === 2 ? 0xe9a928 : 0x555967
  const frame = s.local(1.461, 0, 2.937)
  for (const side of both) frame.box(profile, side * 0.691, 1.21, 0, 0.057, 2.418, 0.023)
  frame.box(profile, 0, 2.408, 0, 1.434, 0.051, 0.024)
}

function smallOffice(s: Zone, index: number) {
  const accents = [0x6d8065, 0x45b5b0, 0xc0996c, 0x6b8ab6]
  const accent = accents[index]
  officeTiles(s, index)
  s.wall('brick', 0, -2.813, 4.652, 0.141, 3.133)
  s.wall(0xe6e5de, -2.307, 0, 0.11, 5.712, 3.118)
  if (index === 3) s.wall(0xe6e5de, 2.307, 0, 0.11, 5.712, 3.118)
  cabinCeiling(s, index)
  cabinDetails(s, index)
  officeFront(s.local(0, 0, 2.838), 4.68, ['Studio 01', 'Transit', 'Orbit', 'Index'][index], accent, 'ink')

  const x = -0.253
  const center = s.local(x, 0, -0.441, half)
  pinLegs(center, 1.961, 1.403, index === 1 ? ash : chalk)
  for (const side of both) {
    taskChair(
      center.local((s.rand() - 0.5) * 0.322, 0, side * 0.988, (side > 0 ? pi : 0) + 0.186),
      accent,
      'metal',
    )
  }
  center.box(0xb2b4b2, 0, 0.944, 0, 1.626, 0.396, 0.059)
  const near = center.detail(12)
  if (index !== 3) notebook(near.local(0.219, 0.75, 0.389, 0.124), accent, desktop[[7, 1, 3][index]])
  else phone(near.local(0.311, 0.75, 0.312))
  cup(near.local(-0.315, 0.75, -0.36), index === 1 ? ruby : chalk)
  papers(near.local(0.239, 0.75, -0.496, pi - 0.223))
  if (index === 1) {
    const map = near.local(-0.637, 0.75, 0.388, 0.123)
    map.box(0xe0e2d5, 0, 0.018, 0, 0.368, 0.029, 0.269)
    for (let i = 0; i < 3; i++) {
      map.box([0x626c5a, 0x218daf, 0x9dbda4][i], i * 0.089 - 0.091, 0.034, 0, 0.076, 0.005, 0.219)
    }
    map.box(0xefbf42, -0.057, 0.042, -0.046, 0.224, 0.009, 0.026, 0.327)
  } else if (index === 2) {
    near.cyl(0x365b61, -0.661, 0.807, -0.438, 0.049, 0.113)
    for (let i = 0; i < 5; i++) {
      near.pipe(
        i === 0 ? mango : slate,
        -0.664,
        0.811,
        -0.438,
        -0.706 + i * 0.021,
        0.957 + 0.023 * Math.sin(i),
        -0.438,
        0.005,
      )
    }
    near.box('ink', 0.566, 0.757, -0.444, 0.092, 0.014, 0.177, 0.179)
    near.box(0x7b907c, 0.566, 0.766, -0.444, 0.078, 0.007, 0.151, 0.179)
  } else if (index === 3) {
    const model = near.local(-0.599, 0.75, 0.42, 0.11)
    model.box(0xb79c62, 0, 0.028, 0, 0.336, 0.056, 0.262)
    for (let i = 0; i < 4; i++) {
      model.box(chalk, ((i % 2) - 0.5) * 0.135, 0.074, Math.floor(i / 2) * 0.094 - 0.047, 0.111, 0.038, 0.076)
      model.box(
        [cobalt, cyan, felt, rust][i],
        ((i % 2) - 0.5) * 0.135,
        0.113,
        Math.floor(i / 2) * 0.094 - 0.047,
        0.082,
        0.043,
        0.054,
      )
    }
  }
  const filing = s.local(x, 0, 0.835)
  storage(filing, 1.44, ash)
  if (index === 1) filing.site('drawer', 0, 0.825, 0.014)
  else if (index === 3) filing.site('tote', 0.063, 0.825, 0.018)
  else filing.plant(0.324, 0.825, 0, 0.646, 'white')
  if (index === 0 || index === 3) {
    memoBoard(
      s.local(-2.205, 0, -0.403, half),
      1.9,
      index === 0 ? 0xd9e1d8 : 0x49646c,
      index === 0 ? 'sketch' : 'plan',
      index === 3,
    )
  } else screen(s.local(2.202, 0, -0.34, -half), 0xd2ead0, index === 1 ? 'standby' : 'lunch')
  fig(s, 1.632, -2.203, 1.411, 0x575a60)
  if (index === 0) printStand(s.local(-1.625, 0, -2.301))
}

function annexCeiling(s: Zone) {
  // Exposed service trunks over the brick lounge, then a lower black soffit
  // along the glass fronts. The diagonal bars pick out the office entrances.
  s.box(0x333437, -3.266, 4.266, 0.148, 13.944, 0.139, 18.828)
  for (let i = 0; i < 4; i++) {
    const x = -8.447 + 3.406 * i
    s.box(0x45494a, x, 4.047, -4.413, 0.668, 0.263, 9.414)
    for (let j = 0; j < 5; j++) {
      s.detail(18).box(0x252829, x, 4.052, -8.592 + 1.961 * j, 0.683, 0.284, 0.063)
    }
  }
  const corridor = s.local(3.036, 0, -0.044)
  corridor.box(0x282828, 0, 3.537, 0, 3.058, 0.273, 18.818)
  for (const side of both) {
    corridor.box('metal', side * 1.513, 3.343, 0, 0.036, 0.147, 18.812)
    corridor.box('light', side * 1.47, 3.366, 0, 0.024, 0.018, 18.734)
  }
  for (let i = 0; i < 8; i++) {
    const light = corridor.local(0, 3.335, -8.17 + 2.333 * i, i % 2 === 0 ? 0.553 : -0.477)
    light.box(0x16171b, 0, 0.032, 0, 2.169, 0.068, 0.078)
    light.box('ice', 0, -0.013, 0, 2.137, 0.024, 0.049)
    const vent = corridor.detail(16).local(i % 2 === 0 ? -0.625 : 0.692, 3.38, -7.21 + 2.333 * i)
    vent.box(0x565657, 0, 0.008, 0, 0.555, 0.038, 0.319)
    for (let j = -2; j <= 2; j++) vent.box('ink', 0, -0.011, j * 0.058, 0.476, 0.017, 0.038)
  }
}

function loungeRug(s: Zone) {
  const tint = [0x75614f, 0x584e46, 0x786d5c, 0xac9d87, 0x766d5f]
  s.floor({ base: 'leather', tint: 0xb9a78f }, 0, 0, 5.646, 4.849, 0.014)
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 6; j++) {
      const tone = tint[(i * 31 + j * 21 + i * j * 3) % tint.length]
      s.floor({ base: 'leather', tint: tone }, (i - 3) * 0.754, (j - 2.5) * 0.746, 0.749, 0.741, 0.016)
    }
  for (const side of both) {
    s.floor(0x584c42, side * 2.702, 0, 0.035, 4.707, 0.017)
    s.floor(0x584c42, 0, side * 2.314, 5.403, 0.035, 0.017)
  }
}

export function annex(s: Zone) {
  annexCeiling(s)
  s.floor('stone', -2.927, 0, 15.104, 19.86, 0.008)
  for (let i = 0; i < 4; i++) {
    smallOffice(s.local(7.389, 0, -7.02 + i * 4.68, -half), i)
  }
  s.wall('brick', -3.268, -9.408, 13.961, 0.186, 3.862)
  s.box('ink', -3.268, 3.767, -9.276, 13.999, 0.239, 0.169)
  for (let i = 0; i < 3; i++) shelves(s.local(-8.162 + i * 4.583, 0, -9.318), i)
  edison(s.local(-3.372, 0, -5.086))
  tapeTray(s.local(-3.579, 0, -9.318))
  galleryLabel(s.local(2.799, 2.538, -9.256), 'OFFLINE', 'BY APPOINTMENT', 1.525, 0xffdbad)
  highBench(s.local(-2.049, 0, -5.191), true)
  highBench(s.local(-7.21, 0, -5.481, half), false)
  fig(s, -5.99, -8.486, 1.97, slate)
  fig(s, 2.981, -8.53, 1.64, 'brass')
  alcoves(s.local(-10.093, 0, 4.294, half))
  loungeRug(s.local(-2.481, 0, 3.479))
  podSofa(s.local(-2.331, 0, 1.866), 2.63, 0x353940)
  podSofa(s.local(-4.586, 0, 3.683, half), 2.384, 0x465569)
  for (const side of both) bucketSeat(s.local(-2.271 + side * 0.979, 0, 5.15, pi + side * 0.42), 0x48444a)
  bucketSeat(s.local(-0.512, 0, 3.691, -half - 0.487), 0x37404c)
  const table = s.local(-2.314, 0, 3.631)
  pinLegs(table, 1.653, 0.832, 'oak', 0.471)
  magazine(table.local(0.324, 0.471, 0, -0.313), cobalt, 'FOIL')
  cup(table.local(-0.321, 0.471, 0.137), chalk)
  for (let i = 0; i < 3; i++)
    pendant(s.local(-2.964 + i * 0.638, 0, 3.613), 2.322 + i * 0.211, 'brass', 0.207, 4.116)
  galleryLabel(s.local(-2.374, 3.201, 7.689), 'SmArt. Offices', 'BRICK ANNEX', 3.535, 0xabbeff)
  for (const side of both) s.box('metal', -2.374 + side * 1.404, 3.817, 7.689, 0.017, 0.586, 0.017)
}

// Music rooms. The three named halls use 10 × 5.5, 6.2 × 5 and 6 × 5 m
// footprints to reproduce their listed areas. The corridor is an interpretation.
function roomShell(
  s: Zone,
  w: number,
  d: number,
  name: string,
  color: number,
  glass: number,
  end: Surface,
  wall: Surface,
  floor: Surface,
  dark = false,
) {
  s.floor(floor, 0, 0, w, d, 0.013)
  s.wall(end, 0, -d / 2, w, 0.12, 3.286)
  s.box(dark ? 0x272627 : chalk, 0, 3.1, 0, w + 0.071, 0.196, d + 0.111)
  officeFront(s.local(0, 0, d * 0.5), w, name, color, ash)
  for (const side of both) {
    const x = (w * side) / 2
    if (glass === side) s.glaze(x, 0, d, 3.011, half)
    else s.wall(side < 0 ? 'white' : wall, x, 0, 0.109, d, 3.286)
    s.box('metal', x - 0.055 * side, 0.052, 0, 0.032, 0.095, d)
    s.box('ply', x, 3.206, 0, 0.181, 0.401, d + 0.126)
  }
  if (dark) return
  const near = s.detail(12)
  const columns = Math.ceil(w / 0.609)
  const rows = Math.ceil(d / 0.61)
  for (let i = 1; i < columns; i++) near.box(0xbec3c5, (i / columns - 0.5) * w, 2.999, 0, 0.011, 0.009, d)
  for (let i = 1; i < rows; i++) near.box(0xbec3c5, 0, 2.999, (i / rows - 0.5) * d, w, 0.009, 0.011)
  for (let i = 1; i < columns - 1; i += 3) {
    for (let j = 1; j < rows - 1; j += 3) {
      const x = ((i + 0.5) / columns - 0.5) * w
      const z = ((j + 0.5) / rows - 0.5) * d
      s.box('ice', x, 2.99, z, w / columns - 0.029, 0.022, d / rows - 0.028)
    }
  }
  near.box(0x908e90, 0, 2.989, -0.878, 0.492, 0.021, 0.493)
  for (let j = 0; j < 8; j++) near.box(0xdbdedc, 0, 2.972, -1.088 + j * 0.06, 0.471, 0.017, 0.019)
}

function deepPurple(s: Zone) {
  const violet = 0xb54c8b
  roomShell(s, 10, 5.5, 'Deep Purple', violet, -1, chalk, 'white', 'tile')
  // Centre opening for power and video cables.
  s.block(0, 0, 7.261, 2.025, 0.752)
  s.shade(0, 0, 9.295, 3.968, 0.021, 0.58)
  s.box('metal', 0, 0.556, 0, 6.148, 0.069, 0.713)
  const near = s.detail(11)
  for (const side of both) {
    s.box('oak', 0, 0.732, side * 0.643, 7.26, 0.043, 0.737)
    s.box('oak', side * 3.233, 0.732, 0, 0.793, 0.043, 0.551)
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 1.905
      s.beam('metal', x, 0.023, side * 0.799, x + 0.193 * side, 0.724, side * 0.283, 0.077)
      near.box('metal', x, 0.758, side * 0.47, 0.316, 0.01, 0.125)
    }
    const n = side < 0 ? 10 : 9
    for (let i = 0; i < n; i++)
      taskChair(s.local(-3.22 + i * 0.715, 0, side * (1.349 + s.rand() * 0.073), side > 0 ? pi : 0), violet)
    for (let i = -1; i <= 1; i++) taskChair(s.local(side * 3.977, 0, i * 0.699, -side * half), violet)
  }
  for (let i = 0; i < 23; i++) {
    const x = (i - 11) * 0.388
    const y = 2.52 - (i % 2) * 0.33
    const tint = [cobalt, cyan, 0x40586b, rust, 0x854d85, mango][i % 6]
    s.hex(tint, x, y, -2.652, 0.191, 0.074, 0, half)
  }
  screen(s.local(4.907, 0, 0, -half), 0xf6cfea, 'slide')
  papers(near.local(-0.725, 0.754, 0.693, 0.117))
  s.site('folder', 3.205, 0.754, 0.765)
}

function hollowSquare(s: Zone, size: number, color: Surface, band = 0.055) {
  for (const side of both) {
    s.box(color, (side * size) / 2, 0, 0, band, 0.041, size + band)
    s.box(color, 0, 0, (side * size) / 2, size - band, 0.041, band)
  }
}

function rockShelf(s: Zone, withHolder: boolean) {
  const w = 1.277
  storage(s.local(0, 0, 0.287), w, 'ink', 0.862)
  if (withHolder) s.site('case', 0, 0.862, 0.325)
  for (let i = 1; i <= 5; i++) {
    const y = 0.934 + i * 0.403
    s.box('metal', 0, y, 0.188, w, 0.037, 0.327)
    if (i < 5) {
      for (const side of both) s.box('metal', side * 0.222, y + 0.206, 0.188, 0.037, 0.401, 0.305)
      const x = (((2 * i + Number(withHolder)) % 3) - 1) * 0.417
      const frame = s.local(x, y + 0.203, 0.356)
      for (const side of both) {
        frame.box('oak', 0, side * 0.168, 0, 0.365, 0.026, 0.052)
        frame.box('oak', side * 0.169, 0, 0, 0.027, 0.319, 0.051)
      }
      if (i % 2) s.cyl(i === 1 ? 0xd5d0bb : cyan, x, y + 0.108, 0.195, 0.061, 0.183, 0.044)
      else s.plant(x, y + 0.019, 0.199, 0.237, 0x3c3c39)
    }
  }
  for (const side of both) s.box('metal', side * 0.614, 1.874, 0.199, 0.041, 2.043, 0.303)
}

function victorTsoi(s: Zone) {
  roomShell(s, 5, 6.2, 'Victor Tsoi', 0xe48738, 0, 'brick', 'brick', 'tile', true)
  for (const side of both) {
    rockShelf(s.local(side * 1.697, 0, -3.044), side > 0)
    s.floor(side < 0 ? cyan : 0xbc8c1e, side * 1.48, side * 0.47, 0.85, 0.858, 0.016)
    for (let i = -2; i <= 2; i++) bucketSeat(s.local(side * 1.089, 0, i * 0.68, -side * half), 0x26323a)
    bucketSeat(s.local(0, 0, side * 2.126, side > 0 ? pi : 0), 0x26323a)
  }
  screen(s.local(0, 0, -2.991), 0xffac62, 'playback')
  const table = s.local(0, 0, 0, half)
  pinLegs(table, 3.521, 1.327, 'oak', 0.774)
  for (const side of both) {
    table.box(0x955c29, 0, 0.733, side * 0.659, 3.516, 0.076, 0.027)
    table.box('metal', side * 0.897, 0.779, 0, 0.293, 0.009, 0.151)
  }
  papers(table.detail(12).local(0.094, 0.774, 0.239, -0.083))
  memoBoard(s.local(-2.391, 0, 0.034, half), 4.24, 0xb5d2cc, 'stage')
  const red = { base: 'light', tint: 0xff371d } as const
  for (const side of both) {
    const center = side * 1.394
    for (const end of both) {
      s.box(red, 2.435, 1.602, center + end * 1.021, 0.023, 2.079, 0.021)
      s.box(red, 2.435, 1.602 + end * 1.024, center, 0.023, 0.022, 2.029)
    }
  }
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 6; j++) {
      if ((i + j) % 3 === 0) continue
      s.box(
        [0xfabe38, 0xb47c4e, 0x3c3633, 0xe0dbce][(i + 3 * j) % 4],
        i - 2,
        2.962,
        j - 2.5,
        0.962,
        0.041,
        0.953,
      )
    }
  }
  for (let i = -1; i <= 1; i++) {
    const light = s.local(i * 0.173, 2.59 + i * 0.069, i * 0.675)
    hollowSquare(light, 1.172, 'ice', 0.071)
    for (const side of both) light.box('ink', side * 0.574, 0.17, side * 0.534, 0.008, 0.366, 0.008)
  }
}

function diamonds(s: Zone) {
  const colors = [0x336293, 0x8baa9c, 0xc0bd8f, 0x416993, 0x84a594, 0x4b7c9a, 0xe4dec6]
  for (let i = 0; i < 7; i++) {
    const x = i % 2 ? 0.169 : -0.169
    s.box(colors[i], x, 0.682 + i * 0.325, 0, 0.418, 0.418, 0.057, 0, 0, pi / 4)
    if (i === 1 || i === 4)
      s.box(colors[i + 1], -x * 3, 0.682 + i * 0.325, 0, 0.418, 0.418, 0.057, 0, 0, pi / 4)
  }
}

function guestBook(s: Zone) {
  s.block(0, 0, 1.017, 0.603, 1.036)
  s.shade(0, 0, 1.538, 1.166, 0.024, 0.577)
  s.box('metal', 0, 0.056, 0, 0.89, 0.096, 0.496)
  s.box(0x256a54, 0, 0.559, 0, 0.883, 0.902, 0.488)
  s.box(ash, 0, 1.009, 0, 1.017, 0.054, 0.603)
  for (let i = -5; i <= 5; i++) {
    s.box(0x346956, i * 0.074, 0.436, 0.251, 0.031, 0.651, 0.045)
  }
  s.text('STUDIO GUESTS', 0, 0.869, 0.251, 0.682, 0.094, paper, null, 0, 0, 'mono')
  const near = s.detail(12)
  near.cyl('brass', -0.339, 1.103, -0.144, 0.054, 0.128)
  for (let i = 0; i < 4; i++) {
    const x = -0.361 + 0.016 * i
    near.pipe(
      i === 0 ? ruby : slate,
      x,
      1.148,
      -0.142,
      x + 0.018 * (i - 1.5),
      1.219 + i * 0.01,
      -0.158,
      0.005,
    )
  }
  s.site('album', 0.119, 1.036, 0.027)
}

function dimash(s: Zone) {
  roomShell(s, 5, 6, 'Dimash', 0x86c35a, -1, 'white', 0xacd796, 'tile')
  const table = s.local(0, 0, 0, half)
  pinLegs(table, 3.412, 1.246, 'white')
  for (const side of both) {
    for (let i = 0; i < 4; i++)
      bucketSeat(s.local(side * 1.007, 0, (i - 1.5) * 0.812, -side * half), side > 0 ? 0x227653 : 0x433f56)
    bucketSeat(s.local(0, 0, side * 2.084, side > 0 ? pi : 0), 0x227653)
    diamonds(s.local(side * 1.612, 0, -2.899))
    diamonds(s.local(2.385, 0, side * 2.073, -half))
    table.box('metal', side * 1.014, 0.754, 0, 0.328, 0.009, 0.169)
  }
  screen(s.local(0, 0, -2.886), 0xadc882, 'mic')
  guestBook(s.local(1.651, 0, -2.456))
  s.box(0x3567b2, 2.411, 1.685, -0.65, 0.049, 1.086, 1.299)
  s.box(0x21baba, 2.411, 1.685, 0.65, 0.049, 1.086, 1.299)
  for (let i = 0; i < 6; i++) {
    const h = [1.562, 1.925, 2.713, 2.512, 1.592, 1.094][i]
    const z = i - 2.5
    s.box([0xaed681, chalk, 0x6079bd][i % 3], -2.398, 2.966 - h * 0.5, z, 0.018, h, 0.976)
    s.box('steel', -2.398, 2.956 - h, z, 0.038, 0.027, 0.981)
  }
}

function glassMeeting(s: Zone, red: boolean) {
  const accent = red ? 0xbf3738 : 0xe6ad28
  roomShell(s, 5, 6.34, red ? 'Kiss' : 'Metallica', accent, red ? 1 : -1, 'white', 'white', 'carpet')
  const table = s.local(0, 0, -0.058)
  pinLegs(table, 1.454, 1.287, ash)
  for (const side of both) {
    for (const end of both) {
      bucketSeat(table.local(side * 1.106, 0, end * 0.39, -side * half + end * 0.16), red ? slate : 0xf3b731)
    }
  }
  pendant(table, 2.26, accent, 0.272, 2.992)
  screen(s.local(0, 0, -3.04), 0xb5dbdc, red ? 'muted' : 'signal')
  if (red) {
    memoBoard(s.local(-2.401, 0, -0.084, half), 2.17, 0xb8d0c4, 'office')
    const cabinet = s.local(-2.135, 0, 1.829, half)
    storage(cabinet, 1.842, ash)
    cabinet.site('drawer', 0, 0.825, 0.031)
    phone(table.local(0.1, 0.75, -0.104, 0.215))
  } else {
    memoBoard(s.local(2.401, 0, -0.765, -half), 2.14, 0x138b9b, 'release', true)
    papers(table.local(0.34, 0.75, 0.159, -0.105))
    fig(s, -1.852, -2.496, 1.572, 0x7b8175)
    for (let i = 0; i < 8; i++) {
      s.hex(
        [cobalt, 0xbc2d23, 0x0c7c79, 0xe6ab18][i % 4],
        -1.189 + i * 0.337,
        2.631 - (i % 2) * 0.203,
        -3.054,
        0.193,
        0.067,
        0,
        half,
      )
    }
  }
}

function instrument(s: Zone) {
  const black = 0x202324
  const piano = s
  piano.box(black, 0, 0.842, 0, 1.439, 0.126, 0.519)
  piano.block(0, 0, 1.449, 0.541, 0.953)
  piano.shade(0, 0, 2.51, 1.069)
  for (const side of both) {
    piano.beam('metal', side * 0.469, 0.039, side * 0.018, -side * 0.364, 0.78, side * 0.018, 0.043, 0.069)
    piano.box('metal', side * 0.469, 0.038, 0, 0.052, 0.055, 0.516)
    piano.box('metal', side * 0.364, 0.781, 0, 0.056, 0.046, 0.496)
  }
  piano.box(ruby, 0, 0.862, -0.246, 1.422, 0.099, 0.042)
  const near = piano.detail(10)
  for (let i = 0; i < 49; i++) {
    const x = (i - 24) * 0.025
    near.box(chalk, x, 0.914, 0.149, 0.024, 0.016, 0.224)
    if (i % 7 !== 2 && i % 7 !== 6) near.box('ink', x + 0.012, 0.932, 0.11, 0.014, 0.023, 0.143)
  }
  near.box({ base: 'light', tint: 0x4086b1 }, 0, 0.906, -0.117, 0.18, 0.006, 0.092)
  for (let i = 0; i < 9; i++) near.cyl(i % 2 ? chalk : slate, -0.535 + i * 0.042, 0.917, -0.114, 0.012, 0.027)
  for (const side of both) {
    const x = side * 1.205
    piano.block(x, -0.174, 0.379, 0.374, 1.387)
    piano.box('metal', x, 0.567, -0.174, 0.053, 1.096, 0.055)
    piano.box('metal', x, 0.031, -0.174, 0.376, 0.042, 0.375)
    piano.box(black, x, 1.198, -0.174, 0.31, 0.441, 0.314)
    piano.cyl('ink', x, 1.124, -0.012, 0.117, 0.015, 0.117, half)
    piano.cyl(0xbd9133, x, 1.124, 0, 0.093, 0.016, 0.069, half)
    piano.cyl('metal', x, 1.319, -0.012, 0.056, 0.014, 0.056, half)
    near.cyl('ink', x, 1.124, 0.014, 0.046, 0.017, 0.034, half)
  }
}

function patchBay(s: Zone) {
  s.box('ink', 0, 0.581, 0, 0.727, 1.162, 0.596)
  s.box('walnut', 0, 1.179, 0, 0.761, 0.033, 0.628)
  s.block(0, 0, 0.761, 0.628, 1.1955)
  const near = s.detail(12)
  for (let i = 0; i < 5; i++) {
    const y = 0.221 + i * 0.188
    s.box(i % 2 ? 0xbcb4a1 : slate, 0, y, 0.307, 0.674, 0.16, 0.029)
    near.box('ink', -0.15, y, 0.329, 0.256, 0.089, 0.015)
    for (let j = 0; j < 5; j++) {
      const x = -0.232 + 0.041 * j
      near.box(i % 2 ? 0x7de585 : mango, x, y, 0.342, 0.021, 0.038 + 0.007 * j, 0.01)
    }
    for (const x of [0.068, 0.139, 0.209, 0.278]) near.cyl('steel', x, y, 0.347, 0.026, 0.054, 0.023, half)
  }
  for (const edge of both) s.box(0x9d8059, edge * 0.351, 0.584, 0.31, 0.031, 1.135, 0.051)
  s.site('radio', 0, 1.1955, 0.033)
}

function editSuite(s: Zone) {
  roomShell(s, 5, 6.34, 'Jazz', 0xba6b29, -1, 'tile', 0x4f4a42, 'oak')
  instrument(s.local(0, 0, -2.134))
  patchBay(s.local(2.039, 0, -0.976, -half))
  taskChair(s.local(-0.167, 0, -1.193, pi - 0.282), 0x8e5e44, 'metal')
  for (let i = -6; i <= 6; i++) {
    const h = 0.631 + 1.481 * s.rand()
    s.box('ply', i * 0.22, 1.71, -3.069, 0.18, h, 0.07)
  }
  podSofa(s.local(-1.188, 0, 2.142, pi), 1.875, 0x8a6748)
  pedestalTable(s.local(-1.073, 0, 0.986), 'walnut', 0.43, 0.544)
  magazine(s.local(-1.086, 0.544, 1.066, 0.214), 0xd14349, 'BEAT')
  galleryLabel(s.local(2.388, 1.746, 0.491, -half), 'LIVE', 'TAKE  074', 1.569, 0xff6057)
}

function indie(s: Zone) {
  roomShell(s, 5, 6.34, 'Indie', 0x7ac1ba, 1, 0x486663, 'white', 'tile')
  pinLegs(s.local(0.075, 0, -2.317), 3.218, 0.784, 'white')
  for (const sign of both) {
    taskChair(s.local(0.829 * sign, 0, -1.611, pi + sign * 0.084), sign < 0 ? 0x8ebdc5 : 0xa8c1a0)
    notebook(
      s.detail(14).local(0.846 * sign, 0.75, -2.276, sign * -0.124),
      sign < 0 ? cyan : lime,
      sign < 0 ? 'mix' : 'notes',
    )
  }
  memoBoard(s.local(0.032, 0, -3.055), 2.467, 0x275260, 'lineup', true)
  storage(s.local(-2.125, 0, 0.797, half), 2.561, 'white')
  s.site('tote', -2.115, 0.825, 0.683, half)
  s.plant(-2.147, 0.825, -0.182, 0.679, 0xc37243)
  fig(s, 1.759, 0.192, 1.673, 'steel')
  podSofa(s.local(-0.833, 0, 2.183, pi), 1.787, 0x6b878a)
}

export function suites(s: Zone) {
  s.floor('stone', 0, 0, 20.947, 23.91, 0.004)
  deepPurple(s.local(-6.677, 0, -6.372, half))
  dimash(s.local(6.363, 0, -9.008, -half))
  victorTsoi(s.local(6.463, 0, -3.811, -half))
  glassMeeting(s.local(-6.321, 0, 3.895, half), true)
  glassMeeting(s.local(6.321, 0, 3.895, -half), false)
  editSuite(s.local(-6.321, 0, 9.107, half))
  indie(s.local(6.321, 0, 9.107, -half))
  for (const side of both) {
    const banner = s.local(0, 3.024, 10.912 * side, side < 0 ? pi : 0)
    galleryLabel(banner, 'MINI OFFICES', 'STUDIOS   /   MUSIC ROOMS', 3.123, 0x9bddcd)
    for (const x of [-1.211, 1.211]) banner.box('metal', x, 0.699, 0, 0.013, 0.788, 0.013)
    s.plant(0, 0.386, 6.617 * side, 1.98, 0x837a6f)
    for (let i = 0; i < 3; i++)
      pendant(s.local(0, 0, side * (2.763 + i * 2.69)), 2.784, 'metal', 0.226, 4.107)
    const bench = s.local(0, 0, side * 6.613, half)
    bench.box('stone', 0, 0.199, 0, 3.973, 0.374, 0.764)
    bench.block(0, 0, 3.973, 0.756, 0.46)
    for (const end of both) bench.soft(0x59867b, end * 1.201, 0.433, 0, 1.541, 0.096, 0.723)
  }
}

// A connected, less formal work area. The colourful open seating and grid
// lighting are drawn from different wings rather than a surveyed room plan.
function wireChair(base: Zone, color: number, rise = 0) {
  base.block(0, -0.026, 0.48, 0.481, 0.837 + rise)
  base.shade(0, 0, 0.947, 0.861)
  const s = base.local(0, rise, 0)
  for (const side of both) {
    const x = 0.208 * side
    s.beam(color, x * 1.104, 0.017, 0.247, x, 0.449, 0.169, 0.021)
    s.beam(color, x * 1.104, 0.017, -0.244, x, 0.449, -0.161, 0.021)
    s.box(color, x, 0.444, 0, 0.019, 0.019, 0.422)
    s.beam(color, x, 0.447, -0.201, x * 0.938, 0.872, -0.3, 0.024)
  }
  for (let i = 0; i < 7; i++) {
    s.box(color, 0, 0.447, 0.209 - 0.066 * i, 0.429, 0.018, 0.02)
    s.box(color, 0, 0.468 + i * 0.066, -0.205 - i * 0.015, 0.434 - i * 0.004, 0.018, 0.019)
  }
}

function stencils(s: Zone) {
  const ink = 0x398587
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 10; i++) {
      if (s.rand() < (2 - j) * 0.219) continue
      const x = (i - 4.5) * 0.573 + (j % 2) * 0.288
      const y = 1.369 + 0.493 * j
      const near = s.detail(17)
      for (const side of both) {
        near.beam(ink, x, y + 0.166, 0, x + 0.282 * side, y, 0, 0.019)
        near.beam(ink, x, y + 0.166, 0, x + 0.282 * side, y + 0.331, 0, 0.019)
      }
      near.box(ink, x, y + 0.331, 0, 0.019, 0.339, 0.019)
    }
  }
}

function cuttings(s: Zone) {
  s.shade(0, 0, 2.441, 1.228, 0.019, 0.766)
  s.block(0, 0, 1.781, 0.611, 0.676)
  s.box('ply', 0, 0.641, 0, 1.781, 0.07, 0.611)
  for (const side of both) {
    s.box('ply', side * 0.812, 0.32, 0, 0.061, 0.61, 0.579)
    s.box('metal', side * 0.812, 0.051, 0, 0.08, 0.086, 0.586)
  }
  s.box('ply', 0, 0.247, 0, 1.621, 0.047, 0.534)
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.239
    s.cyl(i % 3 ? 0x9b6144 : 0xc68155, x, 0.361, 0, 0.067, 0.18, 0.103)
    s.cyl(0x432f27, x, 0.451, 0, 0.083, 0.007)
  }
  s.site('album', 0.329, 0.676, 0.042)
  for (let i = 0; i < 2; i++) {
    const x = -0.638 + 0.334 * i
    const stem = s.local(x, 0.676, -0.068)
    stem.cyl(0x35675e, 0, 0.096, 0, 0.082, 0.186, 0.073)
    stem.cyl(0x35675e, 0, 0.217, 0, 0.074, 0.057, 0.032)
    stem.pipe(0x507138, 0, 0.234, 0, 0.011, 0.449, 0, 0.004)
    for (const side of both)
      stem.oval(0x78a23a, side * 0.036, 0.369, -0.012, 0.077, 0.153, 0.051, 0.113, 0.333, -side * 0.723)
  }
}

function workshopOffice(s: Zone, botanical: boolean) {
  const color = botanical ? 0x7e9444 : 0xf45e16
  const seat = botanical ? 0x58758a : 0xf5b628
  roomShell(s, 6.665, 5.99, botanical ? 'Grow' : 'Draft', color, botanical ? -1 : 1, chalk, 'white', 'tile')
  workstation(s.local(0.052, 0, -0.417), botanical ? 7 : 12, chalk, color, seat)
  if (botanical) {
    stencils(s.local(-0.103, 0, -2.926))
    cuttings(s.local(-2.882, 0, -0.528, half))
    fig(s, -2.653, -2.213, 1.853, 'steel')
    fig(s, -2.708, 1.405, 1.692, 'steel')
    fig(s, 2.795, -2.262, 1.372, chalk)
    s.box('walnut', 0, 2.791, -0.495, 3.179, 0.163, 0.925)
    for (const x of [-1.36, 1.36]) s.box('metal', x, 2.929, -0.495, 0.035, 0.154, 0.041)
    // Creepers trail down from the edges of a suspended planter.
    for (let i = 0; i < 15; i++) {
      const x = (s.rand() - 0.5) * 3.064
      const z = i % 2 ? -0.021 : -0.967
      const dy = 0.126 + 0.289 * s.rand()
      s.box('fern', x, 2.852 - dy / 2, z, 0.016, dy, 0.022)
      for (let t = 0; t < 4; t++)
        s.oval(
          t % 2 ? 0x4d7437 : 0x315833,
          x + 0.041 * (t % 2 ? -1 : 1),
          2.826 - (dy * t) / 3,
          z,
          0.122,
          0.18,
          0.04,
          0.63 * t,
          -0.329,
        )
    }
    const bank = s.local(2.974, 0, 0.173, -half)
    storage(bank, 2.836, ash)
    bank.site('drawer', 0.574, 0.825, 0.025)
    bank.plant(-0.872, 0.825, 0, 0.537, chalk)
  } else {
    memoBoard(s.local(0.051, 0, -2.886), 3.068, 0x2b4c5a, 'impact', true)
    const desk = s.local(-2.991, 0, 0.139, half)
    storage(desk, 3.814, 'white', 0.986)
    desk.site('case', -0.467, 0.986, 0.024)
    papers(desk.local(1.226, 0.986, 0.015, -0.129), ruby)
    for (const side of both) {
      s.box(color, side * 2.441, 1.584, -2.915, 1.668, 2.884, 0.048)
      const x = side * 2.292
      s.hex(0xeadac4, x, 1.793, -2.86, 0.313, 0.078, 0, half)
      s.hex(0x3c545e, x + side * 0.278, 2.286, -2.86, 0.309, 0.078, 0, half)
      s.hex(0x6c7f91, x + side * 0.551, 1.793, -2.86, 0.309, 0.078, 0, half)
    }
  }
}

function floatingGrid(s: Zone) {
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      const x = i * 0.883
      const z = j * 0.883
      const tile = (i + j) % 2 === 0
      if (tile) {
        const body = (i + j) % 3 ? 0xff5a12 : 0xe8e2dc
        s.box(body, x, 3.633, z, 0.827, 0.082, 0.827)
      } else {
        hollowSquare(s.local(x, 3.389, z), 0.747, 'light', 0.054)
        hollowSquare(s.local(x, 3.432, z), 0.747, 'ink', 0.068)
      }
      s.detail(17).box('metal', x - 0.329, 3.788, z + 0.343, 0.011, tile ? 0.298 : 0.714, 0.011)
    }
  }
}

function hubAlcove(s: Zone) {
  s.wall('ink', 0, 0, 5.166, 0.111, 1.398)
  for (let i = -9; i <= 9; i++) s.box('metal', i * 0.262, 2.127, 0, 0.051, 1.536, 0.095)
  s.box(0xf83731, 0, 2.294, 0, 5.011, 0.04, 0.119)
  s.box(0x292e32, 0, 2.861, 0, 5.151, 0.121, 0.132)
  for (const side of both) {
    podSofa(s.local(1.021 * side, 0, 1.197, -side * half), 1.387, 0xb51231, 0xe6b2a4)
  }
  pedestalTable(s.local(0, 0, 1.197), chalk)
  s.site('tote', 0, 0.746, 1.222)
}

export function hub(s: Zone) {
  workshopOffice(s.local(-6.431, 0, -5.226), true)
  workshopOffice(s.local(0.445, 0, -5.226), false)
  s.floor({ base: 'leather', tint: 0xd1d0cc }, -4.113, 4.127, 11.548, 8.369, 0.009)
  for (let i = 0; i < 5; i++) {
    s.floor(i % 2 ? 0x7898aa : 0xcc683d, -8.254 + i * 2.022, i % 2 ? 3.856 : 1.651, 1.971, 2.156, 0.013)
  }
  for (let i = 0; i < 2; i++) {
    const x = -6.881 + i * 5.412
    workstation(s.local(x, 0, 2.183, pi / 2), 17 + i, chalk, 0xbab8b2, i ? mango : rust)
    floatingGrid(s.local(x, 0, 2.183))
  }
  lockers(s.local(-8.435, 0, 6.323, half), 8, 0xb6c6c7)
  podSofa(s.local(-6.492, 0, 6.337, half), 2.048, cobalt, felt)
  podSofa(s.local(-3.464, 0, 6.337, -half), 2.048, cobalt, felt)
  pinLegs(s.local(-4.977, 0, 6.337), 1.002, 1.745, ash)
  s.site('folder', -4.977, 0.75, 6.945)
  magazine(s.local(-4.96, 0.75, 5.861, 0.123), 0xe43e42, 'DESK')
  galleryLabel(s.local(-4.975, 2.719, 7.483), 'IMPACT HUB', 'TEAM WORKSPACE', 2.849, 0xffbe62)
  for (const side of both) s.box('metal', -4.975 + side * 1.131, 3.557, 7.483, 0.017, 1.055, 0.017)
  floatingGrid(s.local(-4.972, 0, 5.838))
  s.floor({ base: 'leather', tint: 0xb7d452 }, 5.844, 2.113, 7.859, 11.472)
  s.wall('stone', 4.003, 2.762, 0.712, 6.78, 0.334)
  const colors = [rust, 0x43465e, 0xb81e68, mango, 0x10a6ad]
  for (let i = 1; i < 6; i++) {
    s.soft(lime, 4.003, 0.39, -1.241 + i * 1.335, 0.703, 0.111, 1.301)
    const benchTop = 0.4455
    s.block(4.003, -1.241 + i * 1.335, 0.703, 1.301, 0.1115, 0.334)
    if (i === 2) {
      const lunch = s.local(4.003, 0, 1.429, -half)
      lunch.site('tin', -0.121, benchTop, 0.012)
      flask(lunch.detail(12).local(0.407, benchTop, -0.106), slate)
      continue
    }
    const z = -1.36 + i * 1.351
    s.cyl(colors[i % colors.length], 2.981, 0.236, z, 0.331, 0.45)
    s.shade(2.981, z, 1.127, 1.119)
    s.block(2.981, z, 0.662, 0.662, 0.466)
  }
  for (let i = 0; i < 4; i++) {
    const z = -1.519 + i * 2.414
    const x = i % 2 ? 7.434 : 6.121
    pedestalTable(s.local(x, 0, z), ash, 0.494)
    for (const side of both) {
      wireChair(
        s.local(x + side * 0.735, 0, z + side * 0.312, -side * 1.943 + s.rand() * 0.143),
        side > 0 ? lime : [0xdb2462, 0xffbc10, chalk, 0xa01b71][i],
      )
    }
    if (i % 2) cup(s.local(x + 0.192, 0.746, z + 0.052), chalk)
    pendant(s.local(x, 0, z), 2.442 + 0.317 * s.rand(), 0xfb5b11, 0.366, 4.099)
  }
  hubAlcove(s.local(6.983, 0, -7.918))
  fig(s, 9.149, -6.035, 1.921, 'steel')
  fig(s, 4.81, -6.104, 1.627, 0x425564)
  triplex(s.local(6.93, 0, -6.541))
  galleryLabel(s.local(9.098, 2.67, 1.735, half), 'IMPACT HUB', 'TEAM WORKSPACE', 2.846, 0xffbe62)
  for (const side of both) s.box('metal', 9.098, 3.51, 1.735 + 1.13 * side, 0.017, 1.059, 0.017)
}
// Shared furniture language for work areas on the same storey.
export const officeKit = {
  bucketSeat,
  cup,
  fig,
  galleryLabel,
  magazine,
  notebook,
  papers,
  pedestalTable,
  phone,
  pinLegs,
  podSofa,
  storage,
  taskChair,
  triplex,
  wheels,
  wireChair,
}
