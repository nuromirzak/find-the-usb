import type { Desktop, Presentation, Board, Page } from './screens.ts'
import { desktop, presentations } from './screens.ts'

const ink = '#172938'
const paper = '#f2f5f4'
const gold = '#f9c353'
const aqua = '#59d2bc'
const pink = '#f47c77'
const muted = '#6a7c87'
const dusk = '#233b50'
const cloud = '#bed4de'
const blue = '#2965b6'
const chalk = '#eff1da'
const pen = '#25415d'
const vermilion = '#b44434'
const mono = 'Menlo, Consolas, monospace'

// One logical desktop is 504 × 280. Whiteboards use the same height but a
// variable width, so handwritten lines and circles keep their proportions.
class Art {
  ctx: CanvasRenderingContext2D
  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
  }
  block(x: number, y: number, w: number, h: number, fill: string, r = 0) {
    const c = this.ctx
    c.fillStyle = fill
    if (!r) return c.fillRect(x, y, w, h)
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  label(
    copy: string,
    x: number,
    y: number,
    size: number,
    color = ink,
    weight = 650,
    width = 490,
    font = 'DM, sans-serif',
  ) {
    const c = this.ctx
    c.fillStyle = color
    c.font = weight + ' ' + size + 'px ' + font
    c.fillText(copy, x, y, width)
  }
  note(copy: string, x: number, y: number, size: number, color: string, width: number) {
    this.label(copy, x, y, size, color, 700, width, 'Caveat, cursive')
  }
  title(copy: string, x: number, y: number, size: number, color: string, width: number) {
    this.label(copy, x, y, size, color, 800, width, 'Barlow, sans-serif')
  }
  dot(x: number, y: number, r: number, fill: string) {
    const c = this.ctx
    c.fillStyle = fill
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    c.fill()
  }
  line(d: string, color: string, width = 1.5) {
    const c = this.ctx
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke(new Path2D(d))
  }
  fill(d: string, color: string) {
    this.ctx.fillStyle = color
    this.ctx.fill(new Path2D(d))
  }
  at(x: number, y: number, angle: number, draw: () => void) {
    const c = this.ctx
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    draw()
    c.restore()
  }
  window(title: string, light = false) {
    this.block(0, 0, 504, 280, light ? paper : '#101e2b')
    this.block(0, 0, 504, 24, light ? '#d5e1e4' : dusk)
    for (const [i, fill] of [pink, gold, aqua].entries()) this.dot(15 + i * 13, 12, 3.74, fill)
    this.label(title, 61, 16.1, 11, light ? ink : paper, 720, 338)
    this.block(475, 9, 14, 7, light ? slate : paper, 1)
    this.block(489, 11, 2, 3, light ? slate : paper)
    this.line('M454 9Q460 4 466 9M456 12Q460 9 464 12M459 15H461', light ? slate : paper, 1.5)
  }
}
const slate = '#526270'

function inbox(a: Art) {
  a.window('Mail    /    Studio inbox', true)
  a.block(0, 24, 109, 256, dusk)
  a.block(8, 36, 94, 26, aqua, 5)
  a.label('+   New mail', 16, 53, 13, ink)
  for (const [i, label] of ['Inbox', 'Flagged', 'Sent', 'Drafts', 'Archive', 'Trash'].entries()) {
    if (!i) a.block(7, 74, 95, 23, '#3a596f', 3)
    a.dot(19, 85 + 26 * i, 3.1, i === 1 ? gold : aqua)
    a.label(label, 31, 90 + i * 26, 12.5, paper, 620)
  }
  a.label('All caught up?', 11, 243, 11, cloud)
  a.label('Inbox', 123, 52, 21)
  a.block(272, 32, 216, 23, '#e0e8eb', 8)
  a.label('Search this mailbox', 285, 47.5, 11.7, muted)
  const mail = [
    ['The plant has a meeting', 'Please move the fern back to the window.'],
    ['A small victory', 'The printer now prints on both sides.'],
    ['Rehearsal room', 'I will bring the cables. You bring the band.'],
    ['Chair exchange', 'Found a chair that does not squeak.'],
    ['Lunch upstairs', 'The last apple is up for grabs.'],
  ]
  for (const [i, [subject, body]] of mail.entries()) {
    const y = 65 + 42 * i
    a.block(109, y, 395, 41, i === 0 ? '#dce9fe' : paper)
    a.block(109, y + 41, 395, 1, '#c5d3da')
    a.dot(130, y + 20, 11.4, [blue, '#b94244', '#327b7a', '#774c99', '#a55b32'][i])
    a.label(subject[0], 125.3, y + 24.3, 12.4, paper, 800)
    a.label(subject, 153, y + 16, 13.4, ink, i < 2 ? 830 : 600)
    a.label(body, 153, y + 31, 11.9, slate, 510, 323)
    a.label(i < 2 ? 'Today' : 'Mon', 449, y + 15, 9.8, muted)
  }
}

function calendar(a: Art) {
  a.window('Calendar    /    Shared studio', true)
  a.label('This week', 18, 53, 21)
  a.label('Workroom     •     Almaty', 328, 51, 11.9, slate)
  const grid = '#cfdbdd'
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI']
  for (let i = 0; i < 5; i++) {
    const x = 43 + i * 90
    if (i === 2) a.block(x, 60, 90, 216, '#dce6fc')
    a.block(x, 60, 1, 216, grid)
    a.label(days[i], x + 28, 77, 11.4, i === 2 ? blue : slate, 800)
  }
  for (let i = 0; i < 7; i++) {
    a.block(32, 84 + 31 * i, 460, 1, grid)
    if (i % 2 === 1) a.label(['AM', 'NOON', 'PM'][(i - 1) / 2], 4, 88 + 31 * i, 9, muted, 800, 25)
  }
  const event = (col: number, row: number, slots: number, color: string, title: string, description = '') => {
    const x = 47 + 90 * col,
      y = 87 + 31 * row
    a.block(x, y, 82, slots * 31 - 5, color, 4)
    a.label(title, x + 5, y + 16, 11.5, ink, 800, 72)
    if (description) a.label(description, x + 5, y + 34, 10.8, ink, 550, 72)
  }
  event(0, 0, 1, aqua, 'Check-in')
  event(0, 2, 2, '#efc2d5', 'Workshop', 'Materials')
  event(0, 4, 1, gold, 'Open desk')
  event(1, 1, 2, '#bad3fa', 'Sketching', 'South wing')
  event(1, 3, 1, aqua, 'Walk')
  event(2, 0, 2, '#eac6f5', 'Writing', 'No meetings')
  event(2, 3, 2, gold, 'Lunch', 'Actual lunch')
  event(3, 1, 1, gold, 'Open desk')
  event(3, 4, 2, '#bad3fa', 'Critique', 'New chairs')
  event(4, 1, 2, aqua, 'Sound check', 'Headphones')
  event(4, 5, 1, '#efc2d5', 'Go outside')
}

function report(a: Art) {
  a.window('Facilities    /    Monthly report')
  a.label('Desk use', 20, 59, 24, paper, 780)
  a.label('Weekdays    •    Floor average', 306, 57, 11, cloud)
  a.block(15, 72, 295, 187, dusk, 8)
  a.block(320, 72, 169, 187, dusk, 8)
  a.label('Busier after lunch', 29, 97, 15, paper)
  for (let i = 0; i < 5; i++) a.block(30, 122 + 24 * i, 266, 1, '#3f566d')
  const curve =
    'M31 213L55 208L79 184L103 153L127 166L151 191L175 173L199 139L223 117L247 140L271 180L295 191'
  a.fill(curve + 'V218H31Z', '#295861')
  a.line(curve, aqua, 3)
  a.dot(223, 117, 5, gold)
  for (const [i, t] of ['Morning', 'Midday', 'Evening'].entries())
    a.label(t, 29 + 103 * i, 242, 11.7, cloud, 550)
  a.label('By day', 334, 97, 15, paper)
  for (const [i, v] of [66, 81, 96, 84, 50].entries()) {
    const x = 335 + 29 * i
    a.block(x, 113, 20, 105, '#354e66', 4)
    a.block(x, 218 - v, 20, v, i === 2 ? gold : '#7ea9ec', 4)
    a.label('MTWTF'[i], x + 5, 240, 11.5, paper)
  }
}

function garden(a: Art) {
  a.window('Styles    /    workspace.css')
  a.block(0, 24, 108, 256, '#152633')
  ;['studio', '  layout', '  breakpoints', '  workspace', '  windows', '  garden'].forEach((word, i) => {
    if (i === 3) a.block(5, 36 + i * 24, 103, 21, '#355169')
    a.label(word, 9, 51 + 24 * i, 11.5, i === 3 ? paper : cloud, 560, 91, mono)
  })
  const lines = [
    '/* Friday afternoon */',
    '.workroom {',
    '  display: flex;',
    '  gap: 1rem;',
    '  align-items: center;',
    '}',
    '',
    '.meeting:last-of-type {',
    '  display: none;',
    '}',
  ]
  for (const [i, line] of lines.entries()) {
    a.label(String(i + 1), 118, 50 + i * 22.4, 11.6, muted, 500, 20, mono)
    a.label(
      line,
      146,
      50 + i * 22.4,
      15,
      i === 0 ? '#8ca4ae' : line.startsWith('.') ? gold : line.startsWith(' ') ? aqua : paper,
      550,
      349,
      mono,
    )
  }
  a.block(322, 215, 2, 18, pink)
  for (let i = 0; i < 24; i++)
    a.block(455, 39 + i * 3.75, 7 + ((i * 19) % 35), 1.61, i % 3 === 0 ? pink : slate)
}

function mix(a: Art) {
  a.window('Mix room    /    Sunday rehearsal')
  a.block(14, 34, 477, 26, dusk, 4)
  a.fill('M24 40V54L36 47Z', aqua)
  a.dot(50, 47, 5.3, pink)
  a.label('Room tone', 69, 52, 13, paper)
  a.label('Stereo out', 413, 52, 11, cloud)
  for (const [i, track] of ['Piano', 'Brushes', 'Voice', 'Street'].entries()) {
    const y = 70 + i * 46
    const color = [aqua, pink, '#9ca4f3', gold][i]
    a.block(14, y, 476, 42, dusk, 3)
    a.label(track, 22, y + 18, 12.2, paper)
    a.block(24, y + 25, 55, 3, color)
    a.block(96 + 18 * i, y + 3, 369 - 18 * i, 36, color, 3)
    for (let j = 0; j < 119 - 6 * i; j++) {
      const h = 1.1 + Math.abs(Math.sin(j * 0.25 + i) * Math.cos(j * 5.17 + i * 2.1)) * 14.6
      a.block(99 + 18 * i + j * 3.07, y + 21 - h, 1.94, 2 * h, dusk)
    }
    a.dot(478, y + 21, 6, muted)
    a.line('M478 ' + (y + 21) + 'l4 -3', paper)
  }
  a.block(275, 63, 1.2, 194, paper)
  a.fill('M269 64H282L275 72Z', paper)
  a.label('Playing back', 96, 270, 11, cloud)
  for (let i = 0; i < 18; i++) a.block(363 + i * 7, 260, 5, 8, i < 13 ? aqua : i < 16 ? gold : slate)
}

function alpine(a: Art, x: number, y: number, w: number, h: number, palette: number) {
  const c = a.ctx
  c.save()
  c.translate(x, y)
  c.scale(w / 160, h / 100)
  c.beginPath()
  c.rect(0, 0, 160, 100)
  c.clip()
  const sky = ['#f6ba72', '#90cbd7', '#e59e9c', '#6f9ebd'][palette % 4]
  a.block(0, 0, 160, 100, sky)
  a.dot(116 - palette * 12, 29, 19, '#ffe69e')
  a.fill('M-4 89L27 46L39 51L67 15L78 29L83 25L103 57L133 30L168 64V103H-4Z', '#648190')
  a.fill(
    'M53 34L67 15L78 29L83 25L90 36L82 33L86 43L70 27L64 35L65 24ZM117 45L133 30L145 42L134 38L138 48L128 38Z',
    paper,
  )
  a.fill('M-2 72L35 63L76 74L121 56L163 72V101H-2Z', '#3f6270')
  a.fill('M-2 82Q37 71 79 91Q132 75 163 80V103H-2Z', ink)
  for (let i = 0; i < 12; i++) {
    const xx = 3 + ((i * 47) % 159)
    a.fill('M' + xx + ' ' + (59 + ((i * 11) % 21)) + 'l-6 28h12Z', ink)
  }
  c.restore()
}

function poster(a: Art) {
  a.window('Print studio    /    Trail poster')
  a.block(0, 24, 37, 256, dusk)
  for (let i = 0; i < 7; i++) {
    const y = 44 + i * 32
    if (i === 1) a.block(5, y - 12, 27, 24, blue, 4)
    a.label(['T', 'V', 'O', '/', 'A', '+', '?'][i], 13, y + 5, 14, paper, 850)
  }
  alpine(a, 85, 36, 227, 232, 0)
  a.title('GO OUT', 99, 92, 53, ink, 182)
  a.label('AFTER WORK    /    ALMATY', 102, 248, 11.8, paper, 760, 193)
  a.block(361, 24, 146, 256, dusk)
  a.label('Layers', 376, 54, 16, paper)
  for (const [i, t] of ['Type', 'Snow', 'Peaks', 'Sky'].entries()) {
    a.block(372, 71 + i * 31, 116, 25, i === 2 ? '#396ead' : '#314c65', 3)
    a.block(378, 76 + i * 31, 16, 15, [paper, cloud, '#59849a', gold][i], 1)
    a.label(t, 407, 88 + i * 31, 11.6, paper)
  }
  a.label('Palette', 374, 225, 13, paper)
  for (let i = 0; i < 4; i++) a.block(374 + 30 * i, 235, 25, 19, [aqua, pink, paper, gold][i], 2)
}

function proofs(a: Art) {
  a.window('Contact sheet    /    Studio selects')
  a.label('Light study', 15, 54, 19, paper)
  a.label('Compare backgrounds', 362, 52, 11.4, cloud)
  for (let i = 0; i < 6; i++) {
    const x = 15 + (i % 3) * 160,
      y = 65 + Math.floor(i / 3) * 104
    if (i === 1) a.block(x - 4, y - 4, 159, 101, gold, 3)
    a.block(x, y, 151, 93, ['#e5c79b', '#93b2b4', '#dacdad', '#c49892', '#7ca3ba', '#c8d6bc'][i])
    const chair = [ink, '#aa4927', '#225777', '#1d6556', '#903f3b', dusk][i]
    a.at(x + 76, y + 44, 0, () => {
      a.fill('M-18 6L74 23V32L-26 34Z', '#14293738')
      a.line('M-15 0L-23 34M15 0L23 34M-12 2L5 27M12 2L-5 27', ink, 2.5)
      a.fill('M-25 -31Q-1 -39 24 -31L17 -5L26 8Q0 15 -27 8L-18 -5Z', chair)
      a.line('M-16 -5Q0 -2 16 -5', '#ffffff70', 1.6)
    })
  }
}

function type(a: Art) {
  a.window('Lettering    /    Pairing test', true)
  a.block(17, 39, 212, 224, ink)
  a.title('Aa', 41, 162, 134, gold, 159)
  a.label('Condensed', 42, 226, 19, paper)
  a.note('Aa', 254, 162, 138, '#b7493b', 209)
  a.label('Handwritten', 271, 226, 19, ink)
  a.line('M17 169H486', '#f07050', 1)
}

function notes(a: Art) {
  a.window('Notes    /    Listening tour', true)
  a.block(0, 24, 124, 256, '#e5dbb5')
  a.label('Notebooks', 12, 51, 15, ink)
  for (const [i, title] of ['Ideas', 'Music', 'Gardening', 'Shopping'].entries()) {
    if (i === 1) a.block(9, 64 + 27 * i, 104, 23, '#fff2cd', 4)
    a.label(title, 20, 80 + i * 27, 12.4)
  }
  a.label('Listening tour', 149, 68, 23)
  a.label('Bring to rehearsal', 150, 99, 15, muted)
  for (const [i, title] of [
    'Spare headphones',
    'Notebook and pencil',
    'Tea for the drummer',
    'A very long cable',
  ].entries()) {
    a.block(152, 118 + i * 32, 14, 14, i < 2 ? '#588e82' : '#b6c1bc', 3)
    if (i < 2) a.line('M154 ' + (125 + i * 32) + 'l4 4 6 -9', paper, 2.5)
    a.label(title, 177, 130 + 32 * i, 14, ink, 560)
  }
}

const apps: Record<Desktop, (a: Art) => void> = {
  inbox,
  week: calendar,
  report,
  garden,
  mix,
  poster,
  proofs,
  type,
  notes,
}

function slide(a: Art, page: Presentation) {
  a.block(0, 0, 504, 280, '#152834')
  switch (page) {
    case 'standby':
      alpine(a, 0, 0, 504, 280, 3)
      a.block(0, 0, 504, 280, '#0c20304a')
      a.title('STANDBY', 25, 210, 54, paper, 362)
      a.label('Transit    /    Connect to share your screen', 28, 242, 16, paper)
      return
    case 'lunch':
      a.block(0, 0, 504, 280, '#ffcf74')
      a.dot(347, 156, 58, '#c34434')
      a.dot(397, 156, 58, '#b5392e')
      a.fill('M306 193Q317 235 370 214Q419 235 438 193Z', '#c34434')
      a.line('M372 133Q362 96 378 71', ink, 8)
      a.fill('M370 98Q305 110 302 47Q365 46 370 98Z', '#316f58')
      a.line('M310 148Q314 129 334 123', '#f6b08c', 6)
      a.title('LUNCH', 31, 122, 67, ink, 224)
      a.title('BREAK', 31, 185, 67, ink, 216)
      a.label('Back after the last bite.', 35, 230, 16, ink)
      return
    case 'slide':
      a.block(0, 0, 504, 280, '#402775')
      for (let i = 7; i >= 0; i--) {
        const x = 23 + i * 19,
          y = 20 + i * 10
        a.block(x, y, 304, 173, ['#f3e6df', '#bc79af', '#9b65bc', '#e1808b'][i % 4], 6)
        a.line('M' + (x + 15) + ' ' + (y + 161) + 'h273', '#3f286d', 2)
      }
      a.title('ONE MORE', 44, 91, 54, '#462568', 265)
      a.title('SLIDE', 44, 151, 61, '#462568', 252)
      a.note('Promise.', 337, 43, 31, paper, 150)
      a.line('M340 49Q393 45 452 50', gold, 3)
      return
    case 'playback':
      a.block(0, 0, 504, 280, '#27233c')
      a.block(24, 43, 195, 195, '#e28651')
      a.dot(130, 139, 87, '#0e1721')
      for (let i = 0; i < 12; i++) {
        a.dot(130, 139, 80 - i * 4, i % 2 === 0 ? '#283042' : '#111f2a')
      }
      a.dot(130, 139, 27, gold)
      a.dot(130, 139, 4, ink)
      a.label('PLAYBACK', 248, 77, 15, gold, 780)
      a.title('Side B', 247, 130, 45, paper, 226)
      a.label('Live from the workroom', 249, 157, 15, cloud, 550, 230)
      a.block(249, 193, 214, 3, muted)
      a.block(249, 193, 104, 3, aqua)
      a.dot(353, 194, 6, aqua)
      a.fill('M350 215V237L368 226Z', paper)
      a.line('M321 218L311 226L321 234M392 218L402 226L392 234', paper, 3)
      return
    case 'mic':
      a.block(0, 0, 504, 280, '#133734')
      a.title('MIC CHECK', 24, 75, 49, '#e8eaa1', 283)
      a.label('Vocals   /   Monitor mix', 27, 107, 17, cloud)
      for (let x = 0; x < 60; x++) {
        const h = 6 + Math.abs(54 * Math.sin(x * 0.17) * Math.cos(x * 0.88))
        a.block(27 + x * 7.6, 187 - h, 4.5, h * 2, h > 49 ? gold : aqua, 2.3)
      }
      a.block(407, 27, 31, 51, '#f2debc', 15)
      a.line('M396 56Q396 88 423 88Q449 88 449 56M423 88V102M407 103H438', paper, 4)
      return
    case 'muted':
      a.block(0, 0, 504, 280, '#192235')
      for (const [i, label] of ['Keys', 'Mic', 'Mix', 'Room'].entries()) {
        a.at(19 + i * 121, 17, 0, () => {
          a.block(0, 0, 104, 81, dusk, 8)
          a.dot(52, 34, 17, [gold, aqua, cloud, pink][i])
          a.label(label[0], 45.6, 40, 18)
          a.label(label, 12, 71, 10.8, paper)
        })
      }
      a.label('You sound very quiet.', 65, 154, 34, paper, 730, 392)
      a.note('Please unmute', 155, 196, 33, gold, 258)
      a.dot(202, 238, 19, pink)
      a.block(197, 227, 10, 16, whiteInk, 5)
      a.line('M194 236Q194 246 202 246Q210 246 210 236M202 246V250M191 226L213 249', whiteInk, 2.4)
      a.dot(252, 238, 19, slate)
      a.block(242, 232, 14, 12, whiteInk, 2)
      a.fill('M257 235L263 232V244L257 241Z', whiteInk)
      a.dot(302, 238, 19, slate)
      for (let i = 0; i < 3; i++) a.dot(294 + i * 8, 238, 2.1, whiteInk)
      return
    case 'signal':
      for (const [i, color] of [cloud, gold, aqua, '#679dc4', '#9a79b3', pink].entries())
        a.block(i * 84, 0, 84, 91, color)
      a.title('NO SIGNAL', 27, 177, 52, paper, 307)
      a.label('Is the cable on a break too?', 31, 216, 18, aqua)
      a.line('M454 282V213Q454 179 423 179H404', cloud, 7)
      a.block(378, 164, 36, 30, cloud, 4)
      a.block(361, 169, 17, 20, slate, 2)
      return
  }
}
const whiteInk = '#f3f5f5'

function sticky(a: Art, x: number, y: number, angle: number, bg: string, first: string, other = '') {
  a.at(x, y, angle, () => {
    a.block(3, 4, 91, 67, '#14263248', 1)
    a.fill('M0 0H92V52L76 67H0Z', bg)
    a.fill('M76 67V52H92Z', '#fff2be')
    a.note(first, 7, other ? 27 : 37, 22, ink, 78)
    if (other) a.note(other, 7, 48, 20, ink, 68)
  })
}

function leafDrawing(a: Art, x: number, y: number, color: string, stage: number) {
  a.at(x, y, 0, () => {
    if (stage === 2) {
      a.line('M-39 -1H39L29 48H-27ZM-32 9L29 9', color, 3.5)
      for (let i = 0; i < 6; i++) a.line('M' + (-26 + 8 * i) + ' 13l-4 21', color, 1.15)
    }
    if (stage === 1) {
      a.line('M-26 -22L-22 43Q0 50 23 43L28 -22ZM-23 -3L24 -4M-13 -38L7 -48', color, 3)
      a.line('M-2 -2Q19 28 -14 31M4 9Q-11 11 -10 23M6 20L12 32', color, 2)
    }
    a.line(
      'M0 -1Q4 -44 -19 -58Q-49 -71 -49 -95Q-14 -96 -19 -58M-1 -28Q12 -64 44 -59Q39 -31 -1 -28M-35 -80L-19 -58M24 -49L-1 -28',
      color,
      3,
    )
    if (stage === 0) a.line('M-15 -3L12 -8M-14 2L14 -3', color, 2.6)
  })
}

function whiteboard(a: Art, page: Board, w: number) {
  // Only the marker and paper are painted. The real glazed or enamel
  // board underneath still picks up the room light and shadows at night.
  switch (page) {
    case 'blink':
      a.note('Blink!', 34, 94, 74, pen, w - 45)
      a.line('M44 173Q115 108 208 172Q130 241 44 173Z', pen, 9)
      a.dot(126, 173, 24, pen)
      a.dot(133, 163, 7, chalk)
      return
    case 'tea':
      a.note('Tea?', 30, 95, 85, pen, w - 54)
      a.line(
        'M57 143H156L137 214H80ZM155 153C204 131 209 211 143 198M45 225H174M96 128q-15 -12 -2 -24M129 129q-12 -15 1 -27',
        pen,
        9,
      )
      return
    case 'walk':
      a.note('Walk?', 29, 96, 80, pen, w - 53)
      a.line('M25 218L95 126L166 219M134 169L181 118L240 219ZM158 186L145 184M72 158L96 173L116 156', pen, 8)
      a.dot(142, 135, 12, vermilion)
      return
    case 'leaf':
      a.note('Water!', 24, 94, 74, pen, w - 48)
      a.line(
        'M87 177L98 236L169 234L183 177ZM137 174Q77 82 49 121Q56 163 122 156M138 167Q139 106 207 108Q216 149 142 163M142 162L184 126M77 131L123 156',
        pen,
        8,
      )
      return
    case 'stretch':
      a.note('Stretch', 25, 87, 70, pen, w - 50)
      a.dot(144, 127, 20, pen)
      a.line(
        'M147 145Q125 170 134 200M133 199L88 236M133 199L175 228M135 167L95 141L109 111M136 167L190 165L205 127',
        pen,
        9,
      )
      return
    case 'tune':
      a.note('Listen', 37, 88, 77, pen, w - 60)
      a.line('M101 204L100 128L190 105L191 187M100 149L191 126', pen, 10)
      a.fill(
        'M104 194C42 176 36 249 89 229Q106 221 104 194M196 171C147 162 128 218 175 209Q196 204 196 171',
        pen,
      )
      return
    case 'sketch':
      a.note('Lighter chairs?', 16, 48, 41, pen, w - 33)
      a.line('M25 61Q142 55 221 60', vermilion, 3)
      a.line(
        'M67 81L128 78L148 137L196 147L207 166H85ZM72 86Q71 137 90 150L145 138M95 166L77 227M183 166L207 226M140 168L121 211M119 132L82 95',
        pen,
        3.5,
      )
      a.line('M156 108Q193 93 230 98M168 99L156 108L170 111', vermilion, 2.9)
      a.note('Ply instead', 237, 92, 25, pen, w - 248)
      a.note('of steel', 259, 116, 24, pen, w - 273)
      sticky(a, w - 130, 144, 0.045, '#f0d375', 'Test the', 'squeak')
      a.note('Keep the curve.', 23, 261, 25, pen, w - 173)
      return
    case 'stage':
      a.note('Stage layout', 27, 48, 41, pen, w - 410)
      a.line(`M20 57Q148 52 198 56M23 69H${w - 20}V221H21Z`, pen, 2.6)
      a.note('Who has the long cable?', w - 318, 48, 28, vermilion, 291)
      for (const [i, name] of ['Drums', 'Keys', 'Voice', 'Strings'].entries()) {
        const x = 32 + i * w * 0.237
        a.note(name, x + 11, 110, 25, pen, 119)
        a.line('M' + (x + 8) + ' 119h97v43h-95Z', pen, 2.4)
        a.line('M' + (x + 52) + ' 165v23h107', vermilion, 2.65)
        for (let k = 0; k < 4; k++) a.dot(x + 26 + k * 19, 141, 4, pen)
      }
      a.note('Audience', w * 0.4, 258, 30, pen, 160)
      return
    case 'office':
      a.note('Band names', 18, 45, 38, pen, w - 18)
      a.line('M21 52Q101 50 202 53', pen, 2.7)
      for (const [i, name] of ['Still Muted', 'Open Tabs', 'The Long Cables'].entries()) {
        const y = 98 + i * 52
        a.note(name, 27, y, 35, pen, w - 160)
        if (i < 2) a.line('M22 ' + (y - 8) + 'l179 -9', vermilion, 3.75)
      }
      a.line('M251 177l14 13 28 -30', vermilion, 4.3)
      sticky(a, w - 113, 73, -0.09, '#f3d77f', 'Ask the', 'drummer')
      return
    case 'impact':
      a.note('Plant swap', 19, 47, 41, chalk, 267)
      a.note('Bring a jar. Take a cutting.', w - 385, 38, 25, '#b5d2b3', 353)
      for (const [i, title] of ['Cut', 'Root', 'Plant'].entries()) {
        const x = (w * (i + 0.5)) / 3
        leafDrawing(a, x, 161, '#bfdfb7', i)
        a.note(title, x - 39, 255, 32, chalk, 84)
        if (i < 2) a.line('M' + (x + 79) + ' 149l60 -2 -15 -11M' + (x + 138) + ' 147l-14 12', gold, 3.2)
      }
      return
    case 'transit':
      a.note('How we get here', 19, 49, 39, chalk, w - 41)
      a.line('M20 56Q146 52 280 55', '#f1cc84', 3)
      for (const x of [73, 203]) {
        a.dot(x, 166, 43, cloud)
        a.dot(x, 166, 40, '#184a56')
        a.dot(x, 166, 4, chalk)
      }
      a.line(
        'M73 166L110 106L138 166ZM110 106H180L138 166M203 166L170 78H194M109 106L98 84M85 84H112',
        '#efc86d',
        3.25,
      )
      for (const [i, word] of ['Walk', 'Cycle', 'Bus'].entries()) {
        const y = 101 + i * 46
        a.note(word, w - 211, y, 23, chalk, 65)
        a.line('M' + (w - 133) + ' ' + (y - 7) + 'l' + [65, 91, 39][i] + ' -1', [aqua, gold, pink][i], 13)
      }
      a.note('More bike racks, please!', 30, 257, 28, chalk, w - 44)
      return
    case 'lineup':
    case 'release':
    case 'plan': {
      const dark = page === 'release' ? '#113638' : chalk
      const title = { lineup: 'Indie night', release: 'Listening party', plan: 'Studio opening' }[page]
      const rows = {
        lineup: [
          ['Find', 'bass amp'],
          ['Write', 'set list'],
          ['Tune', 'guitar'],
          ['New', 'strings'],
          ['Book', 'room'],
          ['Snacks'],
        ],
        release: [
          ['Clean', 'needles'],
          ['Bake', 'cookies'],
          ['Test', 'speakers'],
          ['Vinyl', 'sleeves'],
          ['Set up', 'seating'],
          ['Flyers'],
        ],
        plan: [
          ['Find', 'stools'],
          ['Frame', 'photos'],
          ['Test', 'lights'],
          ['Door', 'sign'],
          ['Buy', 'paper'],
          ['Tea'],
        ],
      }[page]
      a.note(title, 21, 41, 36, chalk, w - 30)
      a.line(`M18 51Q${w / 2} 55 ${w - 18} 51`, chalk, 2.1)
      for (const [i, heading] of ['Next', 'Doing', 'Done'].entries()) {
        const x = ((i + 0.5) * w) / 3
        a.note(heading, x - 34, 80, 25, chalk, 95)
        if (i < 2) a.line('M' + (x + w / 6) + ' 57l-3 189', chalk, 1.84)
        for (let j = 0; j < 2; j++) {
          const k = 3 * j + i
          sticky(
            a,
            x - 45 + j * 7,
            88 + j * 84,
            Math.sin(k * 3.8) * 0.082,
            ['#f4d574', '#f8aa8e', '#b6db98'][i],
            rows[k][0],
            rows[k][1],
          )
        }
      }
      a.line(`M${w - 55} 23l7 10 22 -16`, dark, 3)
      return
    }
  }
}

export function paintPage(
  ctx: CanvasRenderingContext2D,
  page: Page,
  ratio: number,
  width: number,
  height: number,
) {
  const display = desktop.find((id) => id === page)
  const presentation = presentations.find((id) => id === page)
  const logicalWidth = display || presentation ? 504 : 280 * ratio
  ctx.scale(width / logicalWidth, height / 280)
  const a = new Art(ctx)
  if (display) apps[display](a)
  else if (presentation) slide(a, presentation)
  else whiteboard(a, page as Board, logicalWidth)
}
