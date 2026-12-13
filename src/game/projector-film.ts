import * as T from 'three'
import { painted, sequence } from '../materials'

const width = 1248
const height = 640
const tau = Math.PI * 2
export const duration = 24
const fps = 20
const ease = T.MathUtils.smoothstep
type Brush = CanvasRenderingContext2D

function polygon(...coords: number[]) {
  const shape = new Path2D()
  for (let i = 0; i < coords.length; i += 2) shape.lineTo(coords[i], coords[i + 1])
  shape.closePath()
  return shape
}

function disk(c: Brush, x: number, y: number, r: number, fill: string) {
  c.fillStyle = fill
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fill()
}

function flare(c: Brush, x: number, y: number, radius: number, color: string) {
  const glow = c.createRadialGradient(x, y, 0, x, y, radius)
  glow.addColorStop(0, color)
  glow.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = glow
  c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
}

// Draw each skyline and window outline only once. The film changes their
// lighting throughout the day without regenerating the buildings.
function scenery() {
  const random = sequence(271104)
  function ridge(points: number[], grain: number) {
    const path = new Path2D()
    path.moveTo(0, height)
    for (let i = 0; i < points.length - 2; i += 2) {
      const dx = points[i + 2] - points[i]
      for (let run = 0; run < dx; run += 3.2) {
        const y = points[i + 1] + ((points[i + 3] - points[i + 1]) * run) / dx
        path.lineTo(points[i] + run, y + (random() - 0.5) * grain)
      }
    }
    path.lineTo(width, points.at(-1)!)
    path.lineTo(width, height)
    path.closePath()
    return path
  }
  const stars = new Path2D()
  for (let i = 0; i < 215; i++) {
    const x = random() * width,
      y = random() * 344
    stars.moveTo(x, y)
    stars.arc(x, y, 0.4 + random() * 1.18, 0, tau)
  }
  const far = ridge(
    [
      0, 265, 72, 298, 125, 229, 154, 246, 196, 208, 226, 248, 267, 226, 387, 271, 504, 180, 525, 211, 544,
      196, 709, 294, 780, 218, 802, 239, 823, 229, 860, 272, 916, 242, 991, 322, 1148, 241, 1248, 312,
    ],
    9,
  )
  const range = ridge(
    [
      0, 361, 42, 331, 77, 345, 156, 278, 189, 302, 278, 219, 301, 231, 342, 195, 369, 216, 422, 153, 441,
      170, 456, 164, 523, 248, 564, 226, 587, 245, 627, 209, 705, 294, 728, 278, 819, 371, 934, 302, 1062,
      383, 1248, 284,
    ],
    6,
  )
  const crags = new Path2D()
  const ice = new Path2D()
  for (const [x, y, w, h] of [
    [156, 278, 66, 73],
    [278, 219, 98, 121],
    [342, 195, 72, 84],
    [422, 153, 108, 185],
    [455, 165, 85, 101],
    [564, 226, 81, 118],
    [627, 209, 103, 136],
    [728, 278, 75, 90],
    [934, 302, 84, 86],
  ]) {
    crags.addPath(
      polygon(
        x,
        y,
        x + w * 0.31,
        y + h * 0.23,
        x + w * 0.23,
        y + h * 0.25,
        x + w * 0.64,
        y + h * 0.45,
        x + w * 0.58,
        y + h * 0.51,
        x + w * 1.05,
        y + h,
        x - w * 0.11,
        y + h * 0.61,
        x + w * 0.037,
        y + h * 0.36,
        x - w * 0.12,
        y + h * 0.23,
      ),
    )
    ice.addPath(
      polygon(
        x,
        y,
        x - w * 0.13,
        y + h * 0.24,
        x - w * 0.03,
        y + h * 0.36,
        x - w * 0.28,
        y + h * 0.29,
        x - w * 0.59,
        y + h * 0.62,
        x - w * 0.49,
        y + h * 0.4,
        x - w * 0.84,
        y + h * 0.58,
      ),
    )
    for (let i = 0; i < 7; i++) {
      const u = random() * 0.72,
        yy = y + h * (0.18 + random() * 0.31)
      const xx = x - w * u
      ice.addPath(polygon(xx, yy, xx - w * 0.26, yy + h * 0.29, xx - w * 0.08, yy + h * 0.19))
    }
  }
  const near = ridge(
    [
      0, 331, 148, 378, 205, 338, 277, 363, 372, 289, 471, 370, 532, 348, 568, 367, 671, 311, 757, 360, 831,
      337, 951, 402, 1248, 288,
    ],
    8,
  )
  const hill = ridge(
    [
      0, 391, 213, 439, 330, 415, 511, 464, 649, 409, 765, 397, 850, 362, 936, 366, 1017, 317, 1084, 326,
      1174, 367, 1248, 340,
    ],
    12,
  )
  const blocks = [new Path2D(), new Path2D()]
  const faces = [new Path2D(), new Path2D()]
  const windows = new Path2D(),
    amber = new Path2D()
  for (let row = 0; row < 2; row++) {
    for (let x = -9; x < width;) {
      const w = 12 + random() * 36
      const height = 15 + random() * 66
      const y = 496 + row * 62 - height - 32 * Math.cos(x * 0.003)
      blocks[row].rect(x, y, w, height + 147)
      blocks[row].rect(x + w * 0.18, y - 3, w * 0.45, 4)
      faces[row].rect(x, y, w * 0.21, height + 147)
      for (let i = 4; i < w - 4; i += 7)
        for (let y1 = y + 6; y1 < y + height; y1 += 8)
          if (random() < 0.43) (random() < 0.65 ? windows : amber).rect(x + i, y1, 3.4, 3)
      x += w - 1
    }
  }
  const trees = new Path2D()
  for (let x = -8; x < 1260; x += 7 + random() * 9) {
    const h = 12 + random() * 52 + 125 * (Math.abs(x - 624) / 624) ** 6
    for (let j = 0; j < 4; j++) {
      const y = 629 - h * (1 - j * 0.176),
        w = (0.09 + j * 0.035) * h
      trees.addPath(polygon(x, y, x + w, y + h * 0.48, x, y + h * 0.406, x - w, y + h * 0.48))
    }
    trees.rect(x - 3, 627 - h * 0.45, 6, h)
  }
  const road = ridge([0, 593, 208, 632, 524, 615, 785, 602, 1097, 623, 1248, 585], 11)
  return { far, stars, range, crags, ice, near, hill, blocks, faces, windows, amber, trees, road }
}

function tower(c: Brush, t: number, night: number) {
  c.save()
  c.translate(1038, 321)
  c.fillStyle = '#24314b'
  c.fill(polygon(-14, 7, -6, -96, -3, -156, 3, -156, 6, -96, 14, 7))
  c.fillRect(-2, -251, 4, 99)
  c.fillStyle = '#dd8962'
  c.fill(polygon(-14, 7, -5, -148, -1, -148, -6, 7))
  for (let i = 0; i < 6; i++) c.fillRect(-2, -239 + i * 14, 4, 7)
  for (const [y, w] of [
    [-98, 42],
    [-118, 33],
    [-159, 17],
  ]) {
    c.fillStyle = '#172842'
    c.fillRect(-w / 2, y, w, 10)
    c.fillStyle = '#da9169'
    c.fillRect(-w / 2 - 2, y - 2, w + 4, 3)
    c.fillRect(-w / 2, y + 9, w, 2)
    c.fillStyle = night > 0.25 ? '#ffcc78' : '#8eb9bf'
    for (let i = -w / 2 + 2; i < w / 2; i += 5) c.fillRect(i, y + 3, 2, 4)
  }
  if (Math.sin(t * tau * 0.75) > 0.25) {
    flare(c, 0, -252, 16, '#ff734580')
    disk(c, 0, -252, 2.25, '#ffc995')
  }
  c.restore()
}

// The serrated golden crown of Hotel Kazakhstan and a pair of blue
// glass office towers are silhouettes, with their spacing composed for film.
function landmarks(c: Brush, night: number) {
  for (const x of [33, 93]) {
    c.fillStyle = '#294560'
    c.fillRect(x, 321, 50, 194)
    c.fillStyle = '#639ca8'
    c.fillRect(x, 321, 34, 194)
    c.fillStyle = '#284461'
    for (let y = 331; y < 500; y += 9) c.fillRect(x, y, 37, 3)
    c.fillRect(x + 15, 320, 3, 194)
  }
  c.fillStyle = '#29364d'
  c.fillRect(207, 324, 87, 167)
  for (let i = 0; i < 9; i++) {
    const x = 206 + i * 10
    c.fillStyle = '#f3bb69'
    c.fill(polygon(x, 327, x + 5, 309, x + 10, 327))
    c.fillStyle = '#d59465'
    c.fill(polygon(x + 5, 309, x + 10, 327, x + 5, 327))
    c.fillStyle = '#d5a578'
    c.fillRect(x, 326, 3, 158)
    c.fillStyle = night > 0.25 ? '#ffce78' : '#749dab'
    for (let j = 0; j < 17; j++) if (Math.sin(j * 321 + i * 17) > 0.09) c.fillRect(x + 4, 333 + j * 9, 4, 4)
  }
}

function aerial(c: Brush, t: number, night: number) {
  const line = (x: number) => 427 - 0.213 * x + 68 * Math.sin((Math.PI * x) / width)
  for (const lane of [0, 1]) {
    c.beginPath()
    c.strokeStyle = '#1b3043'
    c.lineWidth = lane ? 2.25 : 1.5
    for (let x = 0; x <= width + 10; x += 6) c.lineTo(x, line(x) + lane * 13)
    c.stroke()
    for (let i = 0; i < 2; i++) {
      const travel = (i / 2 + 0.08 + 0.24 * lane + ((lane ? 1 : -1) * t) / duration + 1) % 1
      const x = -86 + travel * (width + 172)
      const y = line(x) + lane * 13
      c.save()
      c.translate(x, y)
      c.scale(lane ? 1 : 0.79, lane ? 1 : 0.79)
      c.rotate(0.022 * Math.sin(t * tau * 0.25))
      c.fillStyle = '#152740'
      c.fillRect(-3, 0, 5, 23)
      c.fillRect(-17, 20, 34, 5)
      c.rotate(-0.23)
      c.fillRect(-8, -3, 16, 6)
      c.rotate(0.23)
      c.beginPath()
      c.roundRect(-31, 24, 62, 41, [8, 8, 15, 15])
      c.fillStyle = lane ? '#e95832' : '#efa748'
      c.fill()
      c.stroke()
      c.fillStyle = '#1e3141'
      c.fillRect(-28, 28, 56, 21)
      c.fillRect(-19, 65, 38, 3)
      c.fillStyle = night > 0.18 ? '#ffdc82' : '#95ccd0'
      for (const xx of [-24, -7, 10]) c.fillRect(xx, 31, 14, 15)
      c.fillStyle = '#1b3043'
      c.fillRect(-32, 52, 64, 3)
      c.fillRect(14, 39, 7, 9)
      disk(c, 17, 38, 3, '#1b3043')
      c.restore()
    }
  }
}

function lettering(c: Brush, alpha: number) {
  if (alpha <= 0) return
  c.save()
  c.globalAlpha = alpha
  c.fillStyle = '#091528c9'
  c.fillRect(0, 0, width, height)
  c.textAlign = 'center'
  c.fillStyle = '#ffca74'
  c.font = '600 31px DM,sans-serif'
  c.fillText('SmArt.Space     /     CINEMA', 624, 180)
  c.fillRect(239, 167, 116, 2)
  c.fillRect(893, 167, 116, 2)
  c.font = '800 166px Barlow,Arial,sans-serif'
  c.fillStyle = '#fff1d7'
  for (let i = 0; i < 6; i++) c.fillText('ALMATY'[i], 624 + (i - 2.5) * 116, 348)
  c.font = '700 57px Caveat,cursive'
  c.fillStyle = '#ffc473'
  c.fillText('A day above the city', 624, 433)
  c.restore()
}

export function almatyFilm() {
  const map = painted(width, height, () => {})
  map.generateMipmaps = false
  map.minFilter = T.LinearFilter
  const c = (map.image as HTMLCanvasElement).getContext('2d')!
  const landscape = scenery()
  const noise = document.createElement('canvas')
  noise.width = noise.height = 128
  const noiseCtx = noise.getContext('2d')!
  const texture = noiseCtx.createImageData(128, 128)
  const random = sequence(9541)
  for (let i = 0; i < texture.data.length; i += 4) {
    const v = random() > 0.5 ? 255 : 0
    texture.data[i] = texture.data[i + 1] = texture.data[i + 2] = v
    texture.data[i + 3] = random() * 13
  }
  noiseCtx.putImageData(texture, 0, 0)
  const grain = c.createPattern(noise, 'repeat')!
  const vignette = c.createRadialGradient(624, 303, 150, 624, 312, 761)
  vignette.addColorStop(0, '#05061200')
  vignette.addColorStop(1, '#0a13255e')
  let previous = -2
  const wash = new T.Color()
  function frame(seconds: number, playing: boolean) {
    const index = playing ? Math.floor((seconds % duration) * fps) : -1
    if (index === previous) return
    previous = index
    const t = playing ? index / fps : 9.45
    const u = t / duration
    const angle = u * tau
    const sun = Math.sin(angle)
    const night = ease(-sun, 0.03, 0.65)
    const day = ease(sun, 0.04, 0.74)
    const dusk = 1 - night - day
    function pigment(noon: number, evening: number, midnight: number) {
      const channel = (shift: number) =>
        Math.round(
          day * ((noon >> shift) & 255) +
            dusk * ((evening >> shift) & 255) +
            night * ((midnight >> shift) & 255),
        )
      return 'rgb(' + channel(16) + ',' + channel(8) + ',' + channel(0) + ')'
    }
    const sky = c.createLinearGradient(0, 0, 0, 410)
    sky.addColorStop(0, pigment(0x329bbe, 0x575686, 0x0c173a))
    sky.addColorStop(0.57, pigment(0xa3dfea, 0xff936e, 0x39416d))
    sky.addColorStop(1, pigment(0xffefb3, 0xffdb82, 0x96709b))
    c.fillStyle = sky
    c.fillRect(0, 0, width, height)
    function fill(path: Path2D, color: string, opacity = 1) {
      c.fillStyle = color
      c.globalAlpha = opacity
      c.fill(path)
      c.globalAlpha = 1
    }
    fill(landscape.stars, '#ffefd5', night)
    for (const side of [1, -1]) {
      const x = 624 - side * 470 * Math.cos(angle),
        y = 314 - side * 214 * sun
      if (y > 380) continue
      flare(c, x, y, side === 1 ? 277 : 125, side === 1 ? '#ffda769e' : '#b5caff70')
      disk(c, x, y, side === 1 ? 62 : 33, side === 1 ? '#ffefa0' : '#e2f8ff')
    }
    for (let i = 0; i < 12; i++) {
      const x = ((u + i * 0.241) % 1) * 1810 - 425
      const y = 48 + ((i * 101) % 230)
      c.globalAlpha = 0.09 + 0.24 * (1 - night)
      c.fillStyle = '#fff1c4'
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x + 136, y - 4, x + 92, y - 26, x + 181, y - 14)
      c.bezierCurveTo(x + 214, y - 30, x + 243, y - 5, x + 376, y)
      c.fill()
      c.globalAlpha = 1
    }
    fill(landscape.far, pigment(0x8aabc4, 0xb67985, 0x45446e))
    const glacier = pigment(0xf5fcff, 0xffc08c, 0x8a9ad1)
    fill(landscape.range, pigment(0x6192ac, 0x975b73, 0x3c4d79))
    c.save()
    c.clip(landscape.range)
    fill(landscape.crags, pigment(0x41658c, 0x5b4162, 0x293567))
    fill(landscape.ice, glacier)
    c.restore()
    fill(landscape.near, pigment(0x56848c, 0x814660, 0x2a335e))
    fill(landscape.hill, pigment(0x365e6e, 0x523753, 0x1b2844))
    tower(c, t, night)
    fill(landscape.blocks[0], pigment(0x71929c, 0x855362, 0x394064))
    fill(landscape.faces[0], '#26334a', 0.27)
    landmarks(c, night)
    fill(landscape.blocks[1], pigment(0x35586f, 0x493657, 0x18274b))
    fill(landscape.faces[1], '#101934', 0.42)
    fill(landscape.windows, '#ffdf96', 0.13 + 0.87 * night)
    fill(landscape.amber, '#ff965c', 0.11 + 0.71 * night)
    aerial(c, t, night)
    c.fillStyle = pigment(0x274e5c, 0x352942, 0x0c1732)
    c.fillRect(0, 557, width, 83)
    for (let i = 0; i < 32; i++) {
      const x = ((i * 0.167 + (i % 2 ? u : 1 - u)) % 1) * width
      const y = i % 2 ? 581 : 592
      c.fillStyle = i % 2 ? '#ffb266' : '#db6451'
      c.fillRect(x, y, 10, 3)
    }
    fill(landscape.trees, '#14243c')
    fill(landscape.road, '#0c1e31')
    for (let i = 0; i < 5; i++) {
      const x = 1410 * u - 94 - i * 27
      const y = 124 + 49 * Math.sin(angle + i * 0.137) + i * 11
      const flap = 6 * Math.sin(t * tau * 1.75 + i * 0.35)
      c.strokeStyle = '#1a2f44'
      c.lineWidth = 2.7
      c.beginPath()
      c.moveTo(x - 11, y - flap)
      c.quadraticCurveTo(x - 4, y - 4, x, y)
      c.quadraticCurveTo(x + 4, y - 4, x + 11, y - flap)
      c.stroke()
    }
    c.fillStyle = vignette
    c.fillRect(0, 0, width, height)
    const title = playing ? 1 - ease(Math.min(t, duration - t), 0.35, 2) : 1
    lettering(c, title)
    c.save()
    c.translate(-((index * 17) % 127), -((index * 37) % 127))
    c.fillStyle = grain
    c.fillRect(-32, -48, width + 184, height + 196)
    c.restore()
    map.needsUpdate = true
    wash.setRGB(
      1 - 0.76 * night - 0.38 * day,
      0.371 + 0.042 * night + 0.478 * day,
      0.135 + 0.865 * night + 0.81 * day,
    )
    return { wash, power: (1 - 0.5 * night - 0.48 * title) * (0.99 + 0.01 * Math.sin(t * tau * 3)) }
  }
  return { map, frame }
}
