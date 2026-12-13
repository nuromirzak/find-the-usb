// Geometry is expressed in typographic points on A4. Keep annotations and
// symbols independent of the world scale so that they stay legible on paper.
export const ink = '#142937'
export const slate = '#435864'
export const gold = '#ffcb32'
export const white = '#ffffff'
export const line = '#bcc9cb'
export const mark = '#075d6d'
export const wall = '#455c67'
export const divider = '#006250'
export const furniture = '#becace'
export const furnitureEdge = '#879ba3'

export const n = (value) => Math.round(value * 1000) / 1000
export const group = (x, y, svg, transform = '') =>
  `<g transform="translate(${n(x)} ${n(y)}) ${transform}">${svg}</g>`
export const rect = (x, y, w, h, fill, rx = 0, more = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" rx="${n(rx)}" ${more}/>`
export const dot = (x, y, r, fill, more = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${more}/>`
export const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`
export const stroke = (d, color, width = 1, more = '') =>
  path(d, 'none', `stroke="${color}" stroke-width="${width}" ${more}`)
export const edge = (color, width = 1) => `stroke="${color}" stroke-width="${width}"`
export const text = (x, y, value, size, weight = 600, fill = ink, anchor = 'start', more = '') =>
  `<text x="${n(x)}" y="${n(y)}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" ${more}>${value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</text>`

export const condensed = 'font-family="Barlow"'
export const headline = (x, y, value, size) => text(x, y, value, size, 800, ink, 'start', condensed)

export function dispatch(x, y, desk) {
  const tint = '#' + desk.ink.toString(16).padStart(6, '0')
  return group(
    x,
    y,
    rect(-8.5, -8.5, 17, 17, white, 3) +
      rect(-7.35, -7.35, 14.7, 14.7, tint, 2) +
      rect(-6.6, -6.6, 13.2, 11, ink, 1.5) +
      text(0, 3, desk.key, 11.4, 800, white, 'middle', condensed),
  )
}

// A single set of line drawings is used both on the plan and in its key.
export const deviceNames = {
  directory: 'Directory',
  espresso: 'Espresso machine',
  architect: 'Architecture display',
  projector: 'Projector',
  turntable: 'Record player',
  treadmill: 'Treadmill',
  timer: 'Workout timer',
}
export function device(x, y, kind) {
  let markLines
  switch (kind) {
    case 'pool':
      markLines =
        path('M0 -4.8L4.65 3.2H-4.65Z', 'none', edge(white, 1.1)) +
        dot(0, -1.25, 0.94, white) +
        dot(-1.38, 1.36, 0.94, white) +
        dot(1.38, 1.36, 0.94, white)
      break
    case 'tennis':
      markLines =
        dot(-1.1, -1.1, 3.24, 'none', edge(white, 1.09)) +
        stroke('M1.1 1.1L4.13 4.13M1.94 -.94L-.94 1.94', white, 1.32) +
        dot(3.77, -2.7, 1.07, white)
      break
    case 'directory':
      markLines = dot(0, -3.5, 1.13, white) + stroke('M-1.3 -.7H0V4M-1.45 4H1.45', white, 1.55)
      break
    case 'espresso':
      markLines = stroke(
        'M-4 -1H2V1.2Q2 3.6 -1 3.6Q-4 3.6 -4 1.2ZM2 -.5H3.4C5.3 -.5 5.2 2.2 2 2.2M-2.1 -4.7V-3M.2 -4.7V-3M-4.5 4.2H3.6',
        white,
        1.04,
      )
      break
    case 'architect':
      markLines = stroke('M-4.5 4V-2H-1.4V-4.5H2V-.2H4.4V4ZM-1.4 -2V4M2 -.2V4M.2 -.5V-2', white, 1.05)
      break
    case 'projector':
      markLines =
        rect(-4.43, -3.52, 8.86, 6.42, 'none', 0.64, edge(white, 1.03)) +
        path('M-1.15 -2.21L2.24 -.34L-1.15 1.57Z', white) +
        stroke('M-2.11 4.46H2.11', white, 0.88)
      break
    case 'timer':
      markLines =
        dot(0, 0.7, 3.72, 'none', edge(white, 1.06)) +
        stroke('M0 .7V-1.4M0 -3.1V-4.8M-1.25 -4.8H1.25M2.8 -1.7L3.95 -2.95', white, 1.15)
      break
    case 'treadmill':
      markLines =
        stroke('M-4 3.6L4 2M1.8 2.5L3.2 -2.5L4.4 -3.4M3.2 -2.5H.7', white, 1.26) + dot(-3.4, 4, 0.86, white)
      break
    case 'turntable':
      markLines =
        dot(0, 0, 4.34, 'none', edge(white, 1.03)) +
        dot(0, 0, 1.37, white) +
        stroke('M-2.67 0Q-2.4 -2.1 -.52 -2.6M2.67 0Q2.34 2.2 .52 2.6', white, 0.9)
      break
    default:
      throw Error('Missing device symbol for ' + kind)
  }
  return group(x, y, dot(0, 0, 7.69, white) + dot(0, 0, 6.75, mark) + markLines)
}

// A flat front view echoes the illuminated bus on the outside boards.
export function shuttle(x, y, plate = true) {
  return group(
    x,
    y,
    (plate ? rect(-6.8, -6.4, 13.6, 12.8, ink, 1.9) : '') +
      rect(-4.18, -4.65, 8.36, 8.09, white, 1.24) +
      rect(-3.27, -2.32, 6.54, 3.13, ink, 0.4) +
      stroke('M-1.9 -3.51H1.9', ink, 0.56) +
      stroke('M-4.94 -1.55V.11M4.94 -1.55V.11M0 -1.97V.44', white, 0.69) +
      rect(-3.72, 2.66, 1.44, 1.82, white, 0.34) +
      rect(2.28, 2.66, 1.44, 1.82, white, 0.34) +
      dot(-2.76, 2.09, 0.71, ink) +
      dot(2.76, 2.09, 0.71, ink) +
      rect(-1.34, 2.04, 2.68, 0.84, ink, 0.22),
  )
}

// Arrows point north by default. Invert the whole icon for a southbound path.
export function stairArrow(x, y, down = false, width = 10, fill = ink) {
  return group(
    x,
    y,
    rect(-4.9, -7.55, 9.8, 15.1, fill, 3) + stroke('M0 4.1V-4.1M-2.8 -1.2L0 -4.1L2.8 -1.2', gold, 1.5),
    `rotate(${down ? 180 : 0}) scale(${width / 10})`,
  )
}
export function door(x, y, w, angle = 0) {
  return group(
    x,
    y,
    rect(-w / 2, -1.19, w, 2.38, white) +
      stroke(`M${n(-w / 2)} 0h${n(w)}`, divider, 1.58, 'stroke-dasharray="1.62 1.12" stroke-linecap="butt"'),
    `rotate(${n(angle)})`,
  )
}
