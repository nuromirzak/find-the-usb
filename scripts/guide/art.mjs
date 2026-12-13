// Original spot illustrations. The skyline and the two vignettes echo the
// landmarks in the Project Lab, Reception and Commons.
import { ink, gold, white, slate, group, dot, rect, stroke, path, text, condensed, edge } from './symbols.mjs'

const repeat = (count, render) => Array.from({ length: count }, (_, i) => render(i)).join('')

export function logo() {
  const drive = [
    rect(-7.2, -18, 14.4, 15, '#d1d9d7', 0.45, edge(ink, 1.25)),
    rect(-5.3, -15.6, 3.3, 3.1, ink),
    rect(2, -15.6, 3.3, 3.1, ink),
    rect(-9.7, -8.2, 19.4, 27.5, ink, 3.5),
    rect(-9.3, -9.5, 18.6, 26, gold, 3, edge(ink, 1.25)),
    path('M-8 -7.8H-6.5V14Q-8.1 13.5 -8 11Z', '#ffe981'),
    rect(-4.9, 11, 9.8, 2.25, ink, 1.1),
    dot(0, 5.9, 1.26, ink),
    dot(-3.3, -3, 0.92, ink),
    rect(2.25, -2, 2, 2, ink),
    stroke('M0 5.8V-5M-3.3 -3V.2L0 3.2L3.3 .5V-1', ink, 1.15),
    path('M0 -6.5L-1.7 -3.8H1.7Z', ink),
    stroke('M-12 -16L-15.4 -18.2M-14 -10.8H-18.4M-8.8 -21L-10.5 -24.6', ink, 1.3),
  ].join('')
  return group(
    663,
    15,
    group(18, 25, drive, 'rotate(-22)') +
      text(41, 24, 'FIND THE USB', 24, 800, ink, 'start', condensed) +
      group(
        44,
        42,
        path('M0 2.7Q48 -.6 105 3.7Q106 5.1 100 5Q49 3.7 .8 5.8Q-3 5.5 0 2.7', gold) +
          text(0, 0, 'before the demo', 16.6, 700, ink, 'start', 'font-family="Caveat"'),
        'rotate(-3)',
      ),
  )
}

function littleFir(x, y, h) {
  return group(
    x,
    y,
    path('M0 -16L-2.5 -10H-1.35L-3.8 -5H-2L-4.8 0H4.8L2 -5H3.8L1.35 -10H2.5Z', ink),
    `scale(${h / 16})`,
  )
}

function hotel() {
  return group(
    222,
    55,
    rect(0, -19, 18, 19, ink) +
      rect(0.9, -19, 13.8, 18, '#f4e6c4') +
      repeat(8, (i) => stroke(`M${1.4 + 1.78 * i} -18.5V-1`, slate, 0.64)) +
      repeat(6, (i) => stroke(`M.9 ${-1 - 2.97 * i}H14.7`, ink, 0.58)) +
      repeat(6, (i) => path(`M${i * 3} -18.6l1.5 -3.8 1.5 3.8Z`, gold, edge(ink, 0.55))),
  )
}

function cable() {
  const tower =
    path('M307 50L310 24H312L316 50Z', white, edge(ink, 0.95)) +
    rect(307.3, 20.8, 8, 3.1, ink) +
    stroke('M309.2 21L311 4.5L313 21M311 24V44', ink, 0.9) +
    rect(309.6, 13.4, 3, 1.85, ink)
  const cabins = repeat(3, (i) =>
    group(
      253 + i * 21,
      48.3 - i * 4.5,
      stroke('M0 0V3.5', ink, 0.83) +
        rect(-3, 2.6, 6, 4.6, gold, 1, edge(ink, 0.85)) +
        rect(-2.6, 3.2, 5.2, 2.3, ink, 0.3),
    ),
  )
  return tower + stroke('M235 52.3L311 35.9', ink, 0.83) + cabins
}

export function skyline() {
  const ridgeline =
    'M0 55L13 51L23 45L28 46L52 32L58 36L72 27L81 33L89 31L95 34L104 28L108 29L122 21L130 23L136 18L143 20L157 10L164 17L169 15L186 32L199 24L205 27L221 18L226 23L229 22L246 34L253 31L263 38L273 35L295 46L304 44L324 52L333 55Z'
  const peaks =
    dot(192, 19.4, 15.3, gold) +
    stroke('M23 34H46M35 31H48M89 20H106M111 20H115M248 21H272M258 17.7H282M298 22H302', '#acbdc3', 0.83) +
    path(ridgeline, '#c5d9dc', edge('#486c76', 0.93)) +
    path(
      'M53 33L44 42L53 39L55 42L63 37L58 37ZM72 28L63 37L71 34L68 39L81 34ZM104 29L98 36L106 32L102 38L117 28L109 30ZM122 22L116 30L129 24ZM136 19L129 28L139 24L145 21ZM157 11L141 30L153 24L149 34L158 26L160 29L162 23L171 33L167 23L177 28L169 16L164 18ZM198 25L189 33L201 29L199 34L211 25L205 28ZM221 19L211 31L221 25L216 35L226 26L227 31L230 28L239 31L229 23L226 24ZM253 32L248 38L257 35L261 38Z',
      white,
    ) +
    path(
      'M28 55L73 41L77 43L96 36L111 43L126 38L132 39L155 30L179 39L190 34L203 42L237 33L259 44L279 39L308 55Z',
      '#8baeb5',
    ) +
    path('M14 55L35 48L42 49L61 45L75 48L103 42L138 49L162 41L183 47L195 43L236 51L280 46L314 55Z', '#5f848d')
  const towers = repeat(2, (i) =>
    group(
      72 + 13 * i,
      55,
      rect(0, -22 + i * 3, 10, 22 - i * 3, ink) +
        rect(1, -21 + i * 3, 4.5, 21 - i * 3, '#68929e') +
        repeat(5, (j) => stroke(`M1 ${-2.2 - j * 3.8}H8.8`, '#bdd0d3', 0.72)),
    ),
  )
  const buildings = repeat(21, (i) => {
    const h = 3 + ((i * 17) % 7)
    return (
      rect(26 + i * 10.5, 55 - h, 8, h, i % 4 === 0 ? slate : ink) +
      (i % 5 === 0 ? rect(28 + i * 10.5, 56 - h, 2, 1, gold) : '')
    )
  })
  const trees =
    repeat(14, (i) => littleFir(8 + i * 4.7, 55, 4 + Math.sin(i * 0.48) * 2 + ((i * 5) % 8))) +
    repeat(11, (i) => littleFir(271 + i * 5.1, 55, 4 + ((i * 7) % 8))) +
    repeat(8, (i) => littleFir(124 + i * 6, 55, 5 + ((i * 5) % 7)))
  const birds = stroke(
    'M65 15Q68 14 69.4 17Q71.7 13 74 13M78 8Q80.3 8 81.7 9.6Q83.7 6.5 86 7.4M253 10Q256.5 9 257.7 12Q260 8.7 263 9',
    ink,
    0.95,
  )
  return group(298, 13, peaks + birds + buildings + towers + hotel() + cable() + trees)
}

function pottedPlant(x, y, size = 1) {
  const leaves = [
    path('M0 0Q-15 -3 -10 -11Q-3 -10 0 0M0 0Q-8 -18 -2 -19Q4 -17 0 0', '#279481'),
    path('M0 0Q2 -12 9 -14Q10 -6 0 0M0 0Q0 -5 -5 -6L-6 -1Z', '#28665d'),
    stroke('M-2 -16L0 .5L7 -11M-7 -8L0 1', ink, 0.65),
    path('M-5 -1L-4 6H4L5 -1Z', ink),
    rect(-4.5, -0.8, 8.8, 1, '#6b797e'),
    rect(-3, 0.7, 1, 4, '#465765'),
  ].join('')
  return group(x, y, leaves, `scale(${size})`)
}

function reception() {
  const stair =
    path('M3 55L33 15H78L109 55Z', ink) +
    repeat(11, (i) => {
      const width = 44 + 4.25 * i
      return (
        rect(55.5 - width / 2, 16 + 3.5 * i, width, 3.6, '#b67b43') +
        rect(55.5 - width / 2, 16 + 3.5 * i, width, 1.35, '#f3c991')
      )
    }) +
    repeat(2, (i) =>
      group(
        i ? 111 : 0,
        0,
        path('M4 54L33 16H38L19 54Z', slate) +
          stroke('M5 54L33 15M18 54L38 15', ink, 1.8) +
          stroke('M11 49L35 15', gold, 0.77) +
          stroke('M19.5 51L38 12M31 51L44 12M81 51L69 12', '#bf4024', 1.65),
        i ? 'translate(0 0) scale(-1 1)' : '',
      ),
    )
  const lobby =
    rect(89, 0, 60, 48, '#e9ded0') +
    rect(97, 0, 25, 50, '#d9950c') +
    rect(101, 0, 21, 50, gold) +
    repeat(5, (i) => rect(128 + i * 5, 3, 1.65, 49, '#c89b64')) +
    rect(86, 16, 50, 9.5, white, 0.4, edge('#ccab7f', 0.55)) +
    text(110.8, 22.8, 'RECEPTION', 6.4, 800, ink, 'middle', condensed) +
    rect(100, 36.3, 12.5, 6.2, ink, 0.6) +
    rect(118, 35.5, 10.2, 7.2, slate, 0.6) +
    path('M75 42L84 37H142L135 42Z', '#f9e9c9') +
    rect(75, 42, 61, 15.5, '#c68b4f') +
    repeat(29, (i) => stroke(`M${76 + i * 2} 44V55`, '#976232', 0.64)) +
    rect(75, 42, 61, 1.6, '#3e342f') +
    rect(75, 55, 61, 2.5, ink) +
    path('M136 42L142 37V53L136 57.5Z', '#6f522e') +
    text(104.5, 51.5, 'SmArt.Point', 5.8, 800, white, 'middle')
  const lights =
    rect(0, 0, 152, 2, slate) +
    stroke('M6 4H151', '#bd4723', 0.9) +
    repeat(19, (i) => {
      const x = 3 + 7.75 * i,
        length = 4 + ((i * 19) % 10)
      return (
        stroke(`M${x} 0V${length}`, ink, 0.57) +
        rect(x - 1, length, 2, 3.9, ink, 0.65) +
        dot(x, length + 4.2, 1.05, gold)
      )
    })
  return (
    rect(0, 0, 152, 52, '#dde6e6') +
    path('M0 51H152V59H0Z', '#c2cecf') +
    stair +
    lobby +
    pottedPlant(8.1, 51, 0.74) +
    pottedPlant(146, 51, 0.64) +
    lights
  )
}

function chair(x, y, reverse = false) {
  return group(
    x,
    y,
    rect(-0.9, -6.6, 1.8, 6.6, slate) +
      stroke('M-4 0L0 -1.6L4 0M-4.4 -8L-7.1 -16', ink, 1) +
      path('M-4.8 -6.4L-7.5 -16H-1.4L1.6 -6.4Z', ink) +
      rect(-4.4, -8.1, 9.6, 2.5, ink, 0.74) +
      dot(-4.2, 0, 0.86, ink) +
      dot(4.2, 0, 0.86, ink),
    reverse ? 'scale(-1 1)' : '',
  )
}

function commons() {
  const huts = ['#205e46', '#8aab39', '#213750', '#263d89', '#f88324', gold, '#781335', '#1779af', '#183f91']
  const wall =
    rect(0, 0, 152, 54, '#e6edec') +
    rect(0, 47, 152, 12, '#d8c1a2') +
    huts
      .map((color, i) =>
        group(
          2 + i * 16.47,
          18,
          path('M0 30V6L7.75 0L15.5 6V30Z', color) +
            path('M0 30V6L7.75 0L15.5 6L10.4 4.4H6L3 6.6V30Z', ink, 'fill-opacity=".36"') +
            rect(3, 21.7, 12.5, 2.1, '#dfb486') +
            rect(13, 23.9, 2.5, 6, '#b5844c'),
        ),
      )
      .join('')
  const lights =
    rect(0, 0, 152, 6.2, ink) +
    stroke('M2 3H150M19 2L22 5M89 1L96 6', '#cc501a', 1) +
    repeat(3, (i) =>
      group(
        29 + i * 47,
        0,
        stroke('M0 0V13M-9.3 0V10.8M9.3 0V10.8', slate, 0.68) +
          stroke('M-10.5 11L0 14L10.5 11M0 14V8', slate, 3.24) +
          stroke('M-10.5 11L0 14L10.5 11M0 14V8', white, 1.9),
      ),
    )
  const desks = repeat(2, (i) =>
    group(
      4 + i * 88,
      0,
      rect(5, 34, 51, 9.5, white, 0.7) +
        rect(4, 43.5, 2, 11, ink) +
        rect(54, 43.5, 2, 11, ink) +
        rect(2, 42.6, 56, 2.2, '#815536') +
        rect(1, 42, 58, 1.4, '#efb878') +
        rect(9, 36, 8.9, 5.8, slate, 0.52) +
        rect(43, 37, 2.95, 5, gold, 0.6) +
        chair(18, 56) +
        chair(41, 56, true),
    ),
  )
  return wall + lights + desks + pottedPlant(75.3, 50, 0.86)
}

export function vignette(level, x, y) {
  return group(x, y, level ? commons() : reception())
}
