import { plots, stairs } from '../campus/layout'
import type { Floor } from '../campus/kit'
import { stopwatch, type Session } from '../game/case'
import { encodeCase } from '../game/ticket'
import { el, names } from './settings'
import './receipt.css'

const ink = '#122d3a',
  night = '#112b39',
  paper = '#fbf7e9',
  blue = '#1263a0',
  gold = '#ffd055',
  visited = '#cee2d8'
const W = 1920,
  H = 1192

// This is an export of the player's own route. Omit private notes,
// undiscovered labels and the destination so a friend can replay the code.
export function drawReceipt(c: CanvasRenderingContext2D, game: Session) {
  const log = game.trail
  const ticket = encodeCase({ seed: game.file.seed, mode: game.mode, previous: game.previous })
  function rect(x: number, y: number, w: number, h: number, color: string, r = 0) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = color
    c.fill()
  }
  function type(
    label: string,
    x: number,
    y: number,
    font: string,
    color = ink,
    align: CanvasTextAlign = 'left',
    width = 1800,
  ) {
    c.fillStyle = color
    c.font = font
    c.textBaseline = 'middle'
    c.textAlign = align
    c.fillText(label, x, y, width)
  }
  function stroke(path: string, thickness: number, tone: string, dash: number[] = []) {
    c.beginPath()
    c.setLineDash(dash)
    c.lineWidth = thickness
    c.strokeStyle = tone
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.stroke(new Path2D(path))
    c.setLineDash([])
  }
  function plan(level: Floor) {
    const left = level === 0 ? 45 : W / 2 + 15
    const width = W / 2 - 60
    const top = 276
    const rooms = plots.filter((a) => a.level === level)
    const count = rooms.filter((a) => log.visited.has(a.id)).length
    rect(left, top, width, 694, '#e8e6da', 18)
    rect(left + 18, top + 17, 62, 45, ink, 6)
    type('0' + (level + 1), left + 49, top + 40, '800 34px Barlow', paper, 'center')
    type(level ? 'UPPER FLOOR' : 'GROUND FLOOR', left + 98, top + 40, '800 36px Barlow')
    type(
      count + ' of ' + rooms.length + ' visited',
      left + width - 28,
      top + 41,
      'bold 24px DM',
      ink,
      'right',
    )
    c.save()
    c.translate(left + width / 2, top + 370)
    c.scale(0.63, 0.63)
    c.translate(-570, -375)
    if (!level) rect(-96, -96, 1332, 942, '#d4d9d4', 14)
    rect(-4, -4, 1148, 758, ink, 8)
    rect(0, 0, 1140, 750, '#fffef5', 5)
    for (const a of rooms) {
      const x = 570 + 10 * a.x
      const z = 375 + 10 * a.z
      const seen = log.visited.has(a.id)
      rect(x - 5 * a.w, z - 5 * a.d, 10 * a.w, 10 * a.d, seen ? visited : '#ebeae2', 5)
      if (seen) rect(x - 5 * a.w + 6, z - 5 * a.d + 6, Math.min(42, a.w * 2), 8, '#367d68', 3)
    }
    for (const s of stairs) {
      const cx = 570 + s.x * 10,
        y = s.top * 10 + 375
      const span = s.w * 10
      const height = (s.foot - s.top) * 10
      rect(cx - span / 2, y, span, height, '#91a4a7', 3)
      for (let i = 1; i < 10; i++) rect(cx - span / 2 + 2, y + (height * i) / 10, span - 4, 3, paper)
    }
    const d = log.path(level)
    const linework = new Path2D(d)
    if (d) {
      stroke(d, 11, paper)
      stroke(d, 5.9, blue, [13, 7])
    }
    if (!level) type('CITY WALK', 570, 827, 'bold 20px DM', ink, 'center')
    for (const a of rooms) {
      const x = 570 + 10 * a.x
      let z = 375 + 10 * a.z
      const seen = log.visited.has(a.id)
      const words = a.name.split(' ')
      const lines = a.name.length * 15 > 10 * a.w - 10 ? words : [a.name]
      // Prefer a clear part of the room. The path and labels share plan coordinates.
      c.font = 'bold 24px DM'
      const half = Math.min(a.w * 5 - 6, Math.max(...lines.map((line) => c.measureText(line).width)) / 2)
      const height = lines.length * 12
      const room = a.d * 5 - height - 9
      c.save()
      c.resetTransform()
      c.lineWidth = 20
      function clear(dy: number) {
        for (let u = -half; u <= half; u += 8) {
          for (let v = -height; v <= height; v += 8) {
            if (c.isPointInStroke(linework, x + u, z + dy + v)) return false
          }
        }
        return true
      }
      const shift = room > 0 && seen ? [0, room * 0.65, -room * 0.65, room, -room].find(clear) : 0
      c.restore()
      z += shift ?? 0
      for (const [i, line] of lines.entries()) {
        if (shift === undefined) {
          c.strokeStyle = visited
          c.textAlign = 'center'
          c.textBaseline = 'middle'
          c.lineWidth = 6
          c.strokeText(line, x, z + 24 * (i - (lines.length - 1) / 2), a.w * 10 - 11)
        }
        type(
          line,
          x,
          z + 24 * (i - (lines.length - 1) / 2),
          'bold 24px DM',
          seen ? ink : '#646b70',
          'center',
          a.w * 10 - 11,
        )
      }
    }
    c.restore()
  }
  rect(0, 0, W, H, paper)
  rect(0, 0, W, 234, night)
  rect(58, 40, 191, 43, gold, 10)
  type('FIND THE USB', 154, 62, '800 30px Barlow', ink, 'center')
  type('SmArt.Point    /    Almaty', 275, 62, 'bold 27px DM', paper)
  type('DELIVERY COMPLETE', 54, 154, '800 104px Barlow', paper)
  type(
    names[game.mode].toUpperCase() +
      '   /   ' +
      (game.assisted
        ? 'WITH HINTS'
        : game.source === 'daily'
          ? 'DAILY'
          : game.source === 'replay'
            ? 'REPLAY'
            : 'UNASSISTED'),
    W - 58,
    62,
    'bold 26px DM',
    gold,
    'right',
  )
  type(stopwatch(game.elapsed(0)), W - 54, 155, 'bold 96px DM', paper, 'right')
  plan(0)
  plan(1)
  const stats = [
    [Math.round(log.metres) + ' m', 'TRAVELLED'],
    [log.visited.size + ' / ' + plots.length, 'AREAS VISITED'],
    [String(game.inspected.size), 'OBJECTS SEARCHED'],
    [String(game.attempts), 'LOCK ATTEMPTS'],
  ]
  for (const [i, [metric, label]] of stats.entries()) {
    const x = 60 + i * 280
    type(metric, x, 1058, 'bold 54px DM')
    type(label, x, 1126, 'bold 22px DM', '#50616a')
  }
  stroke('M1214 1005V1158', 3, '#93998e', [6, 9])
  rect(1262, 1005, 613, 150, gold, 15)
  type('DAILY & CASE CODES    /    REPLAY', 1302, 1043, 'bold 22px DM')
  type(ticket, 1298, 1108, '800 66px Barlow')
  return ticket
}

export function receipt(game: Session) {
  const dialog = el('receipt') as HTMLDialogElement
  const image = el('route-print') as HTMLCanvasElement
  image.width = W
  image.height = H
  const save = el('route-file') as HTMLAnchorElement
  el('my-route').onclick = () => {
    const code = drawReceipt(image.getContext('2d')!, game)
    save.href = image.toDataURL('image/png')
    save.download = 'Find-the-USB-' + code + '.png'
    dialog.showModal()
  }
  el('close-receipt').onclick = () => dialog.close()
}
