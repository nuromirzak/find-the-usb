// Usage: node scripts/guide.mjs [pa../Floor-Guide.pdf]
// The blueprint builders are the only source of the plan geometry. No
// server, reference photos, saved game or WebGL context is required.
import { readFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { createDrawings } from '../src/campus/build.ts'
import { bindings, keyName } from '../src/game/preferences.ts'
import { stops } from '../src/campus/shuttle.ts'
import { plots, columnName } from '../src/campus/layout.ts'
import { floorPlan, perMetre, startMarker, stairLinks } from './guide/plan.mjs'
import { skyline, logo, vignette } from './guide/art.mjs'
import {
  ink,
  gold,
  white,
  line,
  wall,
  slate,
  mark,
  furniture,
  furnitureEdge,
  condensed,
  group,
  edge,
  rect,
  text,
  stroke,
  path,
  headline,
  stairArrow,
  dispatch,
  shuttle,
  door,
  deviceNames,
  device,
} from './guide/symbols.mjs'

const names = ['Ground floor', 'Upper floor']
const output = process.argv[2]
  ? resolve(process.argv[2])
  : fileURLToPath(new URL('../Floor-Guide.pdf', import.meta.url))
const drawings = createDrawings()
const boardTips = [
  'Match the photo. Aim at a board.',
  'Use Interact (' + keyName(bindings.interact) + ' by default).',
]
const instructions = [
  ['Take the main stairs or ride the', 'west escalator up. Exit through', 'Reception for the City Walk.'],
  [
    'Leave the Demo Room by either',
    'door. Pass A-Studio to reach',
    'Stair Hall. The east escalator',
    'takes you down to Reception.',
  ],
]

function header(level) {
  return [
    rect(20, 17.5, 48, 42.5, gold, 2),
    text(43.5, 50.5, '0' + (level + 1), 36.2, 800, ink, 'middle', condensed),
    text(
      80,
      26,
      'SmArt.Point     /     ALMATY',
      9.8,
      850,
      slate,
      'start',
      'letter-spacing="1.25" xml:space="preserve"',
    ),
    skyline(),
    logo(),
    stroke('M20 68H822', ink, 1.5),
  ].join('')
}

function sidebar(level, { desks, symbols }) {
  const entries = []
  const title = (y, label) => entries.push(headline(0, y, label, 16.9))
  const copy = (x, y, label) => entries.push(text(x, y, label, 9.62, 565))
  const rule = (y) => entries.push(stroke(`M0 ${y}H152`, line, 0.74))
  const key = (y, icon, label) => {
    entries.push(group(8.5, y, icon))
    copy(24, y + 3.28, label)
  }
  title(97.7, 'GETTING AROUND')
  entries.push(vignette(level, 0, 107))
  instructions[level].forEach((line, i) => copy(0, 181 + i * 12.45, line))
  const deskLine = level ? 230 : 218
  rule(deskLine)
  title(deskLine + 19.5, 'DISPATCH DESKS')
  desks.forEach((desk, i) =>
    key(deskLine + 37 + i * (level ? 19 : 17.5), dispatch(0, 0, desk), 'Outside ' + desk.name),
  )
  const devicesLine = level ? 301 : 285.5
  const itemY = (i) => devicesLine + (level ? 37 + 19 * i : 34.5 + 17.5 * i)
  rule(devicesLine)
  title(devicesLine + 18.75, 'ON THIS FLOOR')
  symbols.forEach((kind, i) => key(itemY(i), device(0, 0, kind), deviceNames[kind]))
  if (!level) {
    const beside = (i, kind, name) => {
      entries.push(device(81.55, itemY(i), kind))
      copy(95.1, itemY(i) + 3.28, name)
    }
    beside(symbols.indexOf('directory'), 'projector', deviceNames.projector)
    key(itemY(3), device(0, 0, 'pool'), 'Pool')
    beside(3, 'tennis', 'Table tennis')
  } else key(itemY(3), startMarker(), 'Starting point')
  const boundary = level ? 410 : 386
  const row = (i) => boundary + (level ? 38 + i * 17.25 : 34.5 + i * 16)
  rule(boundary)
  title(boundary + (level ? 19.5 : 18.5), 'MAP KEY')
  key(row(0), stairArrow(0, 0, Boolean(level)), level ? 'Stairs down to 01' : 'Stairs up to 02')
  const escalator =
    rect(-6.5, -6.5, 13, 13, mark, 0.65) +
    stroke('M-3.2 3V-3M-5.1 -1L-3.2 -3L-1.3 -1M3.2 -3V3M1.3 1L3.2 3L5.1 1', gold, 1.06)
  key(row(1), escalator, 'Escalators')
  key(row(2), stroke('M-6 4V-4H6', wall, 1.96), 'Wall or partition')
  key(row(3), door(0, 0, 13.9), 'Sliding door')
  key(row(4), rect(-6, -3.6, 12, 7.2, furniture, 0.64, edge(furnitureEdge, 0.54)), 'Furniture')
  if (!level) {
    entries.push(shuttle(8.5, 502), text(24, 505.42, 'Shuttles in Courier mode', 9.73, 850))
    boardTips.forEach((line, i) => copy(0, 517.1 + 11.4 * i, line))
  }
  return stroke('M659 83V527', line, 0.73) + group(670, 0, entries.join(''))
}

function compass() {
  const unit = 5 * perMetre
  return group(
    32,
    562,
    text(0, -6, 'N', 9.12, 900, ink, 'middle') +
      path('M0 -2L6 12L0 8L-6 12Z', ink, edge(ink, 0.67)) +
      path('M.55 -.28L4.88 10.67L.55 7.6Z', gold) +
      group(
        21,
        0,
        rect(0, 1, 2 * unit, 3.4, white, 0, edge(ink, 0.74)) +
          rect(0, 1, unit, 3.4, ink) +
          text(0, -2.8, '0', 8.15, 680, ink, 'middle') +
          text(unit, -2.8, '5', 8.15, 680, ink, 'middle') +
          text(2 * unit, -2.8, '10 m', 8.15, 680, ink, 'middle') +
          text(2 * unit + 18, 2.46, '1:600', 8.86, 760, ink),
      ),
  )
}
function footer(level) {
  const sign =
    rect(175, 553, 49, 17, ink, 1.6) +
    rect(175, 553, 3, 17, level ? '#5daab2' : gold, 0.62) +
    text(200.7, 564.7, `0${level + 1} / ${columnName(2, 1)}`, 9.1, 800, white, 'middle') +
    text(231, 564.9, 'Pillars show floor and grid', 8.93, 630, ink)
  const next = level
    ? stroke('M691 561H704M696 556L691 561L696 566', ink, 1.74)
    : stroke('M789 561H802M797 556L802 561L797 566', ink, 1.74)
  return [
    stroke('M20 540H822', ink, 1.13),
    compass(),
    stroke('M158 552V571M351 552V571', line, 0.91),
    sign,
    text(369, 564.7, 'Game layout inspired by SmArt.Point in Almaty.', 9.36, 560, slate),
    rect(670, 547.7, 152, 27.6, gold, 1.6),
    text(
      level ? 757 : 733,
      565.2,
      `0${2 - level}   /   ${names[1 - level]}`,
      10.72,
      860,
      ink,
      'middle',
      'xml:space="preserve"',
    ),
    next,
  ].join('')
}

function description(level, { areas, desks, devices }) {
  const list = new Intl.ListFormat('en')
  const row = (filter) =>
    list.format(
      areas
        .filter(filter)
        .sort((a, b) => a.x - b.x || a.z - b.z)
        .map((a) => a.name),
    )
  const west = columnName(1, level ? 1 : 2)
  const east = columnName(4, level ? 1 : 2)
  const points = devices.map(({ area, kind }) => [deviceNames[kind], areas.find((a) => a.id === area).name])
  if (!level) points.push(['Pool and table tennis', 'Games Room'])
  const paragraphs = [
    'North is up on both game maps. The rooms are listed from west to east.',
    'The north row includes ' + row((a) => a.z < -12) + '.',
    'The middle row includes ' + row((a) => Math.abs(a.z) <= 12) + '.',
    'The south side includes ' + row((a) => a.z > 12) + '.',
    level
      ? 'You start in the Demo Room.'
      : 'The south entrance at Reception opens onto the City Walk around the building.',
    instructions[level].join(' '),
    'The west and east stairs are near pillars ' +
      west +
      ' and ' +
      east +
      '. The main stair runs between C3 and D3.',
    ...desks.map((d) => 'Desk ' + d.key + ' is outside ' + d.name + '.'),
    ...points.map(([name, area]) => name + ' in ' + area + '.'),
  ]
  if (!level) {
    paragraphs.push(
      'In Courier mode, the ' +
        list.format(stops.map((s) => s.key)) +
        ' boards are outside near the centre of each wall. Check Shuttle for the two stops on your route.',
      ...boardTips,
    )
  }
  return paragraphs.join(' ').replaceAll('&', '&amp;').replaceAll('"', '&quot;')
}

function sheet(level) {
  const plan = floorPlan(drawings, level)
  return `<section id="level-${level + 1}">
    <h1>${names[level]}</h1>
    <svg role="img" aria-label="${description(level, plan)}" viewBox="0 0 842 595" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
      ${header(level)}
      ${plan.svg}
      ${sidebar(level, plan)}
      ${footer(level)}
    </svg>
    ${stairLinks(level)}
    <a class="next" href="#level-${2 - level}" title="Go to ${names[1 - level]}" aria-label="Go to ${names[1 - level]}"></a>
  </section>`
}

function localFont(family, weight, filepath) {
  const bytes = readFileSync(new URL('../node_modules/' + filepath, import.meta.url))
  return `@font-face{font-family:${family};font-weight:${weight};src:url(data:font/woff2;base64,${bytes.toString('base64')}) format("woff2")}`
}
const html = `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><title>Find the USB Before the Demo | Floor Guide</title>
<style>
${localFont('DM', '100 1000', '@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2')}
${localFont('Barlow', 800, '@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2')}
${localFont('Caveat', 700, '@fontsource/caveat/files/caveat-latin-700-normal.woff2')}
@page { size: A4 landscape; margin:0 }
html,body{margin:0;padding:0;color:${ink};font-family:DM,sans-serif;print-color-adjust:exact}
section{position:relative;width:841.8pt;height:594.8pt;break-after:page}
section:last-child{break-after:auto}
svg{width:100%;height:100%;display:block}
h1{position:absolute;left:79pt;top:26.4pt;font:800 34pt/1 Barlow;letter-spacing:.1pt;text-transform:uppercase;margin:0}
a{position:absolute}
a.next{left:670pt;top:547.5pt;width:152pt;height:28pt}
.map-label{letter-spacing:-.12px}
</style></head><body>${sheet(0)}${sheet(1)}</body></html>`

const browser = await chromium
  .launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  .catch(() => chromium.launch())
try {
  const page = await browser.newPage()
  // A stable document URL lets Chromium keep the page jumps as local links.
  await page.route('**/*', (route) => route.fulfill({ contentType: 'text/html', body: html }))
  await page.goto('https://guide.invalid/')
  await page.emulateMedia({ media: 'print' })
  await page.evaluate(async (expected) => {
    await document.fonts.ready
    if ([...document.fonts].some((face) => face.status !== 'loaded')) throw Error('Missing print fonts')
    if (document.querySelectorAll('[data-room]').length !== expected) throw Error('Missing map labels')
    // Build a narrow white backdrop around the letters without painting
    // hidden duplicate text into the PDF's searchable layer.
    const ns = 'http://www.w3.org/2000/svg'
    const context = document.createElement('canvas').getContext('2d')
    for (const label of document.querySelectorAll('.map-label')) {
      const css = getComputedStyle(label)
      context.font = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily
      context.letterSpacing = css.letterSpacing
      const padding = 1.42
      const group = document.createElementNS(ns, 'g')
      group.setAttribute('fill', 'white')
      for (let index = 0; index < label.getNumberOfChars(); index++) {
        const letter = label.textContent[index]
        if (!letter.trim()) continue
        const { x, y } = label.getStartPositionOfChar(index)
        const m = context.measureText(letter)
        const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
        const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
        const rect = document.createElementNS(ns, 'rect')
        const bounds = {
          x: x - m.actualBoundingBoxLeft - padding,
          y: y - m.actualBoundingBoxAscent - padding,
          width: w + 2 * padding,
          height: h + 2 * padding,
          rx: Math.min(3.5, w * 0.38 + padding),
        }
        for (const [key, num] of Object.entries(bounds)) rect.setAttribute(key, num)
        group.append(rect)
      }
      label.before(group)
    }
    for (const svg of document.querySelectorAll('svg')) {
      for (const label of svg.querySelectorAll('text')) {
        const a = label.getBoundingClientRect(),
          b = svg.getBoundingClientRect()
        if (a.right > b.right - 10 || a.left < b.left + 10 || a.top < b.top + 10 || a.bottom > b.bottom - 10)
          throw Error('Out of bounds: ' + label.textContent)
      }
    }
  }, plots.length)
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true, outline: true })
  await writeFile(output, pdf)
  console.log(`${output} (${Math.round(pdf.length / 1024)} KiB, ${plots.length} areas)`)
} finally {
  await browser.close()
}
