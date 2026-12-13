import wallpaper from '../assets/environment/almaty.webp'
import { painted, sequence } from './materials'

type Pen = CanvasRenderingContext2D
const sans = '"DM Sans Variable", "Helvetica Neue", Arial, sans-serif'

function text(c: Pen, message: string, x: number, y: number, size: number, weight = 600, color = '#18253a') {
  c.fillStyle = color
  c.font = weight + ' ' + size + 'px ' + sans
  c.fillText(message, x, y)
}

function panel(c: Pen, color: string, x: number, y: number, w: number, h: number, r = 0) {
  c.fillStyle = color
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}

export function stationery(bg: string, ...lines: string[]) {
  return painted(512, 256, (c) => {
    panel(c, bg, 0, 0, 512, 256)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    lines.forEach((line, i) =>
      text(
        c,
        line,
        256,
        128 + (i - (lines.length - 1) / 2) * 75,
        Math.min(75, Math.floor(724 / line.length)),
        i === 0 ? 800 : 500,
      ),
    )
  })
}

export function meetingNotes() {
  return painted(512, 640, (c) => {
    panel(c, '#faf9f2', 0, 0, 512, 640)
    panel(c, '#1850b7', 36, 44, 52, 12)
    text(c, 'PROJECT PITCH    /    03', 118, 58, 19, 700)
    text(c, 'Meeting notes', 34, 139, 54, 800)
    text(c, 'Actions from our last call', 36, 180, 21, 500)
    for (let i = 0; i < 6; i++) panel(c, '#c6ccd3', 36, 210 + 62 * i, 440, 2)
    ;['Confirm the agenda', 'Remove slide 14', 'Put slide 14 back', 'Find a USB drive'].forEach((line, i) => {
      const y = 249 + i * 62
      c.strokeStyle = '#6a7684'
      c.lineWidth = 3
      c.strokeRect(40, y - 21, 23, 23)
      text(c, line, 84, y, 26, 600)
      if (i < 3) {
        c.strokeStyle = '#267e62'
        c.lineWidth = 5
        c.beginPath()
        c.moveTo(43, y - 12)
        c.lineTo(53, y - 3)
        c.lineTo(73, y - 29)
        c.stroke()
      }
    })
    text(c, 'Page 1 of 1', 345, 586, 21, 500, '#55717c')
  })
}

export function chartSheet() {
  return painted(768, 1056, (c) => {
    const blue = '#2153b6',
      red = '#cd4039'
    const wash = c.createLinearGradient(0, 0, 0, 1056)
    wash.addColorStop(0, '#cbccc5')
    wash.addColorStop(0.054, '#f7f7f5')
    wash.addColorStop(0.79, '#f4f5f2')
    wash.addColorStop(1, '#e4e3dd')
    c.fillStyle = wash
    c.fillRect(0, 0, 768, 1056)
    c.lineWidth = 9
    c.lineCap = 'round'
    c.lineJoin = 'round'
    function line(color: string, ...points: number[]) {
      c.strokeStyle = color
      c.beginPath()
      for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
      c.stroke()
    }
    function marker(label: string, x: number, y: number, size: number, color = blue, angle = -0.025) {
      c.save()
      c.translate(x, y)
      c.rotate(angle)
      c.fillStyle = color
      c.font = 'bold ' + size + 'px "Chalkboard SE", "Comic Sans MS", cursive'
      c.fillText(label, 0, 0)
      c.restore()
    }
    marker('Demo day', 68, 171, 92)
    line(blue, 67, 196, 401, 184, 512, 188)
    marker('01', 76, 307, 49, red)
    marker('Pitch', 200, 310, 54)
    marker('02', 73, 415, 49, red)
    marker('Questions', 200, 417, 54)
    marker('03', 73, 520, 49, red)
    marker('Coffee!', 200, 526, 54)
    c.strokeStyle = red
    c.beginPath()
    c.ellipse(308, 507, 154, 56, -0.08, 0, Math.PI * 2)
    c.stroke()
    line(blue, 588, 402, 582, 488, 675, 485, 677, 396, 585, 402)
    line(blue, 679, 416, 706, 417, 704, 452, 676, 456)
    line(blue, 606, 373, 616, 352, 601, 326, 615, 300)
    line(blue, 645, 371, 655, 349, 644, 327, 656, 298)
    marker('Room booked until', 85, 695, 55, '#25304b', 0.016)
    marker('11:00', 128, 900, 193, red, -0.03)
    line(red, 86, 941, 413, 922, 648, 929, 113, 961)
    const random = sequence(29)
    for (let i = 0; i < 15000; i++) panel(c, '#ffffff39', random() * 768, random() * 1056, 2, 1)
  })
}

export function keyboard() {
  const rows = [
    ['esc', '☀', '☀', '❖', '◉', '◌', '◔', '◀', '▶', '▶▶', '◁', '◁', '◁', '⌾'],
    ['~', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'delete'],
    ['tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '∖'],
    ['caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', '’', 'return'],
    ['shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'shift'],
    ['fn', 'ctrl', 'alt', 'cmd', '', 'cmd', 'alt', '←', '↕', '→'],
  ]
  return painted(1024, 384, (c) => {
    panel(c, '#777c80', 0, 0, 1024, 384)
    c.textAlign = 'center'
    rows.forEach((row, i) => {
      const widths = [
        [1, 1],
        [1, 1.65],
        [1.5, 1],
        [1.8, 2],
        [2.4, 2.4],
        [1, 1],
      ][i]
      const layout = row.map((key, j) =>
        !key ? 6.3 : j === 0 ? widths[0] : j === row.length - 1 ? widths[1] : 1,
      )
      const unit = 1024 / layout.reduce((a, b) => a + b, 0)
      let x = 0
      row.forEach((key, j) => {
        const width = layout[j] * unit
        panel(c, '#121419', x + 3, i * 64 + 3, width - 6, 58, 8)
        panel(c, '#282a2e', x + 5, i * 64 + 4, width - 10, 52, 7)
        text(c, key, x + width / 2, i * 64 + 39, key.length > 1 ? 16 : 22, 500, '#fafafa')
        x += width
      })
    })
  })
}

export function displays() {
  const tv = painted(1536, 864, () => {})
  const computer = painted(1280, 720, () => {})
  const image = new Image()
  const timeFormat = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Almaty',
    hour: '2-digit',
    minute: '2-digit',
  })
  let finished = false
  let missing = false
  let lastMinute = -1
  const update = () => {
    const now = new Date()
    lastMinute = now.getMinutes()
    for (const display of [tv, computer]) {
      const c = (display.image as HTMLCanvasElement).getContext('2d')!
      const ratio = c.canvas.width / 1280
      c.setTransform(ratio, 0, 0, ratio, 0, 0)
      c.textAlign = 'left'
      panel(c, '#243b54', 0, 0, 1280, 720)
      if (image.naturalWidth) c.drawImage(image, 0, 0, 1280, 720)
      if (finished) {
        panel(c, '#12223a', 0, 0, 894, 720)
        panel(c, '#ffd23e', 76, 78, 61, 16)
        text(c, 'Final Deck', 76, 177, 43, 500, '#ffcf37')
        text(c, 'Please ignore', 68, 359, 104, 800, 'white')
        text(c, 'the title slide.', 68, 468, 104, 800, 'white')
        text(c, 'Version 17   /   Final, for real', 76, 646, 31, 500, '#bdcad8')
      } else if (display === tv) {
        const shadow = c.createLinearGradient(0, 220, 0, 720)
        shadow.addColorStop(0, '#0b1c2b00')
        shadow.addColorStop(1, '#0b1a30aa')
        c.fillStyle = shadow
        c.fillRect(0, 220, 1280, 500)
        text(c, timeFormat.format(now), 50, 589, 122, 500, 'white')
        text(c, 'Almaty', 58, 651, 36, 500, '#f9fbff')
        panel(c, '#101927aa', 896, 592, 329, 78, 39)
        panel(c, '#ffd03c', 926, 622, 18, 18, 9)
        text(c, 'Meeting room 03', 966, 642, 29, 600, 'white')
      } else {
        panel(c, '#0c182738', 0, 0, 1280, 720)
        panel(c, '#101c30dc', 0, 0, 1280, 54)
        text(c, 'Final Deck', 28, 38, 29, 700, 'white')
        text(c, timeFormat.format(now), 1175, 38, 28, 600, 'white')
        panel(c, '#f6f6f4', 245, 166, 790, 388, 29)
        panel(c, '#243654', 589, 238, 107, 78, 13)
        panel(c, '#243654', 590, 226, 51, 30, 8)
        panel(c, '#3c67c4', 584, 249, 116, 67, 10)
        c.textAlign = 'center'
        text(c, missing ? 'No drive connected' : 'Final Deck', 640, 400, 56, 800)
        text(c, 'Insert the USB drive to present.', 640, 468, 34, 500, '#435064')
      }
      display.needsUpdate = true
    }
  }
  image.onload = update
  image.src = wallpaper
  update()
  return {
    tv,
    computer,
    tick() {
      if (!finished && new Date().getMinutes() !== lastMinute) update()
    },
    inspect() {
      missing = !missing
      update()
    },
    reset() {
      finished = missing = false
      update()
    },
    finish() {
      finished = true
      update()
    },
  }
}
