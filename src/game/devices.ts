import { stops } from '../campus/shuttle'
import { projector } from './projector'
import type { Session } from './case'
import * as T from 'three'
import { disk, hoop, part } from '../objects'
import { painted } from '../materials'
import type { Device, Drawing } from '../campus/kit'
import type { OfficeAudio } from '../audio'
import type { Command } from './interact'

export type Station = {
  spot: Omit<Device, 'kind'> & { kind: Device['kind'] | 'person' | 'projector' | 'shuttle' }
  label: () => string
  sound: string
  use: () => Command
  reset?: () => void
  step?: (dt: number, visible: boolean) => void
}
const notice = (text: string): Command => ({ type: 'notice', text })
const pad = (n: number) => String(n).padStart(2, '0')
const minutes = (t: number) => pad(Math.floor(t / 60)) + ':' + pad(Math.floor(t) % 60)
const pi = Math.PI

function screen(root: T.Group, width: number, height: number, rx = 0) {
  const map = painted(768, Math.round((768 * height) / width), () => {})
  const ctx = (map.image as HTMLCanvasElement).getContext('2d')!
  const mesh = new T.Mesh(
    new T.PlaneGeometry(width, height),
    new T.MeshBasicMaterial({ map, toneMapped: false }),
  )
  mesh.rotation.x = rx
  mesh.visible = false
  root.add(mesh)
  const w = ctx.canvas.width,
    h = ctx.canvas.height
  function paint(background: string, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
    mesh.visible = true
    ctx.save()
    ctx.fillStyle = background
    ctx.fillRect(0, 0, w, h)
    draw(ctx, w, h)
    ctx.restore()
    map.needsUpdate = true
  }
  return { paint, mesh }
}
function studioTimer(spot: Device, root: T.Group, audio: OfficeAudio): Station {
  const display = screen(root, 1.45, 0.554)
  let countdown = 0
  let last = -1
  function show() {
    const seconds = Math.ceil(countdown)
    if (seconds === last) return
    last = seconds
    display.paint('#112126', (c, w, h) => {
      c.fillStyle = seconds > 30 ? '#f2db82' : '#ff6b3e'
      c.font = 'bold 218px Menlo,monospace'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(minutes(seconds), w / 2, h / 2)
      c.fillRect(0, h - 12, (w * seconds) / 600, 10)
    })
  }
  return {
    spot,
    sound: 'beep',
    label: () => (countdown ? 'Reset timer' : 'Start ten-minute timer'),
    use() {
      if (countdown) {
        countdown = 0
        display.mesh.visible = false
        return notice('Timer reset')
      }
      countdown = 600
      last = -1
      show()
      return notice('Ten minutes. Time to stretch.')
    },
    step(dt, visible) {
      if (countdown <= 0) return
      countdown = Math.max(0, countdown - dt)
      if (visible || countdown === 0) show()
      if (countdown === 0) audio.play('beep', spot)
    },
    reset() {
      countdown = 0
      display.mesh.visible = false
    },
  }
}
function treadmill(spot: Device, root: T.Group): Station {
  const display = screen(root, 0.417, 0.193, -0.28)
  let elapsed = 0,
    active = false,
    previous = -1
  const texture = painted(256, 512, (ctx) => {
    ctx.fillStyle = '#181b1d'
    ctx.fillRect(0, 0, 256, 512)
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = i % 4 ? '#1c2022' : '#272c2e'
      ctx.fillRect(0, 8 * i, 256, 1.4)
    }
    ctx.fillStyle = '#535659'
    ctx.fillRect(5, 470, 246, 3)
    ctx.fillStyle = '#dee0ca'
    for (const x of [5, 244]) ctx.fillRect(x, 408, 7, 72)
  })
  texture.wrapT = T.RepeatWrapping
  texture.repeat.y = 2
  const belt = new T.Mesh(new T.PlaneGeometry(0.63, 1.59), new T.MeshStandardMaterial({ map: texture }))
  belt.rotation.x = -pi / 2
  belt.position.set(0, -1.104, 0.769)
  belt.visible = false
  root.add(belt)
  function show() {
    const t = Math.floor(elapsed)
    if (t === previous) return
    previous = t
    display.paint('#0b2328', (c, _w, h) => {
      c.fillStyle = active ? '#9cf36c' : '#f9d571'
      c.font = 'bold 147px Menlo,monospace'
      c.fillText(minutes(elapsed), 52, h * 0.533)
      c.font = 'bold 64px DM,sans-serif'
      c.fillText(
        (active ? '4.8 km/h' : 'Paused') + '   /   ' + Math.round((elapsed * 4) / 3) + ' m',
        58,
        h * 0.84,
      )
      c.fillRect(58, h * 0.619, 655, h * 0.011)
    })
  }
  return {
    spot,
    sound: 'switch',
    label: () => (active ? 'Pause treadmill' : 'Start treadmill'),
    use() {
      active = !active
      previous = -1
      belt.visible = true
      show()
      return notice(active ? 'Warm-up · 4.8 km/h' : 'Paused at ' + Math.round((elapsed * 4) / 3) + ' m')
    },
    step(dt, visible) {
      if (!active) return
      elapsed += dt
      if (!visible) return
      texture.offset.y = (elapsed * 1.67) % 1
      show()
    },
    reset() {
      elapsed = 0
      active = false
      belt.visible = display.mesh.visible = false
    },
  }
}

// Change the vector drawing on the architect's monitor. Each corresponds
// to a physical miniature in the adjoining display space.
const projects = ['Hotel Kazakhstan', 'Almaty Towers', 'Ascension Cathedral', 'Kok Tobe']
function sketch(root: T.Group, spot: Device): Station {
  const display = screen(root, 1.177, 0.678)
  let slide = -1
  function draw() {
    display.paint('#133e57', (ctx, w, h) => {
      ctx.fillStyle = '#98d3e622'
      for (let i = 0; i < w; i += 18) ctx.fillRect(i, 0, 1, h)
      for (let i = 0; i < h; i += 18) ctx.fillRect(0, i, w, 1)
      ctx.strokeStyle = '#aeebf5'
      ctx.lineWidth = 2
      ctx.font = '600 26px DM,sans-serif'
      ctx.fillStyle = '#c9eadb'
      ctx.fillText('ALMATY     /     ' + projects[slide].toUpperCase(), 27, 42)
      ctx.fillStyle = '#f7c970'
      ctx.fillText('0' + (slide + 1) + '  /  04', w - 121, 42)
      ctx.fillText('ELEVATION', 32, h - 24)
      function line(...verts: number[]) {
        ctx.beginPath()
        for (let i = 0; i < verts.length; i += 2) ctx.lineTo(verts[i], verts[i + 1])
        ctx.stroke()
      }
      line(24, 361, w - 24, 361)
      if (slide === 0) {
        ctx.strokeRect(268, 115, 232, 246)
        for (let i = 0; i < 16; i++) line(268 + i * 15.45, 115, 268 + i * 15.45, 361)
        for (let j = 0; j < 21; j++) line(268, 122 + j * 11, 500, 122 + j * 11)
        for (let j = 0; j < 11; j++) {
          const x = 268 + j * 21
          line(x, 115, x + 11, 80, x + 22, 115)
        }
      } else if (slide === 1) {
        ctx.strokeRect(143, 294, 482, 67)
        for (let i = 0; i < 29; i++) line(154 + i * 16, 294, 154 + i * 16, 361)
        for (const x of [207, 419]) {
          ctx.strokeRect(x, 87, 143, 207)
          for (let j = 0; j < 19; j++) line(x, 98 + j * 10, x + 143, 98 + j * 10)
          for (let i = 0; i < 12; i++) line(x + 6 + i * 12, 89, x + 6 + i * 12, 294)
        }
      } else if (slide === 2) {
        for (let i = -2; i <= 2; i++) {
          const x = 384 + i * 69,
            y = 137 + 52 * Math.abs(i)
          ctx.strokeRect(x - 34, y + 31, 68, 330 - y)
          line(x - 34, y + 31, x, y - 37, x + 34, y + 31)
          line(x, y - 43, x, y - 63)
          ctx.beginPath()
          ctx.arc(x, y - 39, 9, 0, 2 * pi)
          ctx.stroke()
          for (const d of [-1, 1]) ctx.strokeRect(x + 12 * d - 6, y + 52, 12, 27)
        }
      } else {
        line(73, 360, 252, 291, 338, 307, 412, 279, 652, 360)
        line(320, 303, 337, 203, 347, 203, 363, 298)
        ctx.strokeRect(319, 185, 46, 18)
        line(327, 185, 341, 72, 357, 185)
        line(114, 268, 536, 206)
        for (const x of [154, 246, 449]) {
          const y = 268 - ((x - 114) * 62) / 422
          line(x, y, x, y + 16)
          ctx.strokeRect(x - 16, y + 16, 32, 23)
        }
      }
      ctx.setLineDash([8, 6])
      line(116, 72, 116, 369, 662, 369, 662, 72)
    })
  }
  return {
    spot,
    label: () => 'Next elevation',
    sound: 'key',
    use() {
      slide = (slide + 1) % projects.length
      draw()
      return notice(projects[slide] + ' · Model 0' + (slide + 1))
    },
    reset() {
      display.mesh.visible = false
      slide = -1
    },
  }
}
function spinning(root: T.Group, spot: Device, audio: OfficeAudio): Station {
  let on = true,
    speed = 1
  const spindles: T.Group[] = []
  for (const side of [-1, 1]) {
    const record = part(root, side * 0.623 - 0.027, 0.056, -0.004)
    for (const r of [0.061, 0.081, 0.096, 0.116, 0.136, 0.149]) {
      const ring = hoop(record, 0x31323a, 0, -0.007, 0, r, 0.00079)
      ring.castShadow = false
    }
    // A fine asymmetric label makes rotation visible at close range.
    const design = painted(256, 256, (c) => {
      c.fillStyle = side > 0 ? '#e55545' : '#f7ba31'
      c.fillRect(0, 0, 256, 256)
      c.fillStyle = '#243044'
      c.beginPath()
      c.arc(128, 128, 108, 0.34, 2.84)
      c.fill()
      c.font = 'bold 44px Barlow,Arial'
      c.textAlign = 'center'
      c.fillText(side < 0 ? 'SIDE A' : 'SIDE B', 128, 83)
      c.fillStyle = '#fff7d0'
      c.fillRect(52, 154, 151, 3)
    })
    const disc = new T.Mesh(new T.CircleGeometry(0.055, 32), new T.MeshStandardMaterial({ map: design }))
    disc.rotation.x = -pi / 2
    record.add(disc)
    spindles.push(record)
  }
  const status = new T.MeshBasicMaterial({ color: 0x73ffaa })
  const leds = part(root, 0, 0.075, -0.165)
  for (const x of [-0.117, 0, 0.117]) disk(leds, status, x, 0, 0, 0.012, 0.006)
  function turn(power: boolean) {
    on = power
    audio.setVinyl(on)
    status.color.set(on ? 0x62fabc : 0xd76448)
  }
  return {
    spot,
    label: () => (on ? 'Pause record' : 'Play record'),
    sound: 'switch',
    use() {
      turn(!on)
      return notice(on ? 'Vinyl Club · After Five' : 'Vinyl Club · Paused')
    },
    step(dt, visible) {
      speed += ((on ? 1 : 0) - speed) * (1 - Math.exp(-dt * 4.6))
      if (visible) for (const deck of spindles) deck.rotation.y -= speed * dt * 3.49
    },
    reset() {
      turn(true)
      speed = 1
    },
  }
}

function coffee(root: T.Group, spot: Device, audio: OfficeAudio): Station {
  let time = -1
  const porcelain = 0xfff2da
  const place = part(root, 0, -0.198, 0.158)
  const tray = new T.Mesh(
    new T.BoxGeometry(0.155, 0.019, 0.256),
    new T.MeshStandardMaterial({ color: 0xa09e98, roughness: 0.35, metalness: 0.76 }),
  )
  place.add(tray)
  tray.position.set(0, -0.009, -0.059)
  const grip = new T.Mesh(
    new T.BoxGeometry(0.137, 0.077, 0.014),
    new T.MeshStandardMaterial({ color: 0x2c3031 }),
  )
  grip.position.set(0, -0.039, 0.062)
  place.add(grip)

  disk(place, porcelain, 0, 0.032, 0, 0.039, 0.061, 0.027)
  const handle = hoop(place, porcelain, 0.038, 0.037, 0, 0.016, 0.004)
  handle.rotation.x = 0
  disk(place, 0xe8dece, 0, 0.063, 0, 0.037, 0.002)
  const liquid = disk(place, 0x693719, 0, 0.065, 0, 0.036, 0.002)
  const crema = disk(place, 0xd99051, -0.003, 0.066, 0, 0.032, 0.002)
  const spout = disk(place, 0x6a3317, 0, 0.081, -0.013, 0.002, 0.031)
  const vapeur = painted(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, '#ffffffbb')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const steam = Array.from({ length: 6 }, () => {
    const item = new T.Sprite(
      new T.SpriteMaterial({ map: vapeur, transparent: true, opacity: 0.22, depthWrite: false }),
    )
    place.add(item)
    return item
  })
  function reset() {
    time = -1
    place.position.z = 0.158
    liquid.visible = crema.visible = spout.visible = false
    for (const sprite of steam) sprite.visible = false
  }
  reset()
  return {
    spot,
    sound: 'button',
    label: () => (time < 0 ? 'Make espresso' : time < 3 ? 'Brewing…' : 'Drink espresso'),
    use() {
      if (time < 0) {
        time = 0
        audio.play('coffee', spot)
        return notice('Grinding beans…')
      }
      if (time < 3) return notice('Just a moment.')
      audio.play('cup', spot)
      reset()
      return notice('A double. Back to work.')
    },
    reset,
    step(dt, visible) {
      if (time < 0 || time >= 27) return
      time += dt
      if (!visible && time < 27) return
      place.position.z = 0.158 + 0.312 * T.MathUtils.smootherstep(time, 2.62, 3.04)
      spout.visible = time > 1.05 && time < 2.62
      const size = Math.max(0.001, Math.min(1, (time - 1) / 1.98))
      liquid.visible = crema.visible = time > 1.02
      liquid.scale.setScalar(size)
      crema.scale.setScalar(size * size)
      if (spout.visible) spout.scale.x = 1 + 0.22 * Math.sin(time * 35)
      steam.forEach((sprite, i) => {
        const p = (time * 0.67 + i / steam.length) % 1
        sprite.visible = time > 1.56 && time < 26
        sprite.position.set(0.022 * Math.sin(time * 3 + i), 0.073 + p * 0.326, 0.031 + 0.14 * p)
        sprite.scale.setScalar(0.043 + p * 0.106)
        sprite.material.opacity = 0.335 * (1 - p) * Math.min(1, (27 - time) / 11)
      })
    },
  }
}
function lightTable(root: T.Group, spot: Device, game: Session): Station {
  const key = spot.area.slice(-1)
  const surface = screen(root, 0.916, 0.916)
  surface.mesh.position.x = -0.193
  function reset() {
    surface.paint('#d8efe6', (ctx, w, h) => {
      const matrix = game.transfer?.sorter.key === key ? game.transfer.grid : null
      for (let n = 0; n < 49; n++) {
        const x = (w * (n % 7)) / 7,
          y = (h * Math.floor(n / 7)) / 7
        ctx.fillStyle = (n + Math.floor(n / 7)) % 3 === 0 ? '#ddf5eb' : '#c8e7e2'
        ctx.fillRect(x + 2, y + 2, w / 7 - 4, h / 7 - 4)
        ctx.fillStyle = '#1f4351'
        ctx.font = 'bold 53px Menlo,monospace'
        const label = matrix?.[n] ?? String((n * 17 + 31 + key.charCodeAt(0)) % 100).padStart(2, '0')
        ctx.fillText(label, x + 21, y + 74)
      }
    })
  }
  reset()
  return {
    spot,
    reset,
    label: () => 'Light table · Desk ' + key,
    sound: 'button',
    use() {
      const job = game.transfer
      if (!job) return notice('On schedule. No rerouted deliveries.')
      if (!job.taken) return notice('Insert the punch card from the original delivery.')
      if (job.sorter.key !== key) return notice('This card belongs at Desk ' + job.sorter.key + '.')
      return { type: 'sorter', key }
    },
  }
}

export function campusDevices(scene: T.Scene, drawings: Drawing[], audio: OfficeAudio, game: Session) {
  const film = projector(scene, audio)
  const shuttles = stops.map((stop): Station => ({
    spot: { ...stop, area: 'outdoor-shuttles', kind: 'shuttle', width: 1.27, height: 0.78, depth: 0.06 },
    sound: 'button',
    label: () => (game.dispatch ? 'Read ' + stop.key + ' timetable' : stop.key + ' shuttle · Information'),
    use() {
      if (!game.dispatch) return notice('Shuttle records are available in Courier mode.')
      if (!game.confirmed) return notice('Match the courier photo first. Check Transfer.')
      if (!game.readStop(stop.key)) return notice('Different route. Check the Shuttle tab.')
      return { type: 'shuttle' }
    },
  }))
  const entries = drawings
    .flatMap((d) => d.devices)
    .map((spot) => {
      const group = part(scene, spot.x, spot.y, spot.z, spot.yaw)
      function init(): Station {
        switch (spot.kind) {
          case 'sorter':
            return lightTable(group, spot, game)
          case 'directory':
            return { spot, label: () => 'Use directory', sound: 'button', use: () => ({ type: 'map' }) }
          case 'timer':
            return studioTimer(spot, group, audio)
          case 'treadmill':
            return treadmill(spot, group)
          case 'architect':
            return sketch(group, spot)
          case 'turntable':
            return spinning(group, spot, audio)
          case 'espresso':
            return coffee(group, spot, audio)
        }
      }
      return { group, station: init() }
    })
  return {
    stations: [...entries.map((e) => e.station), film, ...shuttles],
    reset() {
      film.reset?.()
      for (const e of entries) e.station.reset?.()
    },
    update(dt: number, eye: T.Vector3) {
      film.step?.(dt, eye.y < 5.3 && Math.abs(eye.x - 20) < 14 && Math.abs(eye.z - 18.5) < 11)
      for (const { group, station } of entries) {
        group.visible = eye.distanceToSquared(group.position) < 18 ** 2
        station.step?.(dt, group.visible)
      }
    },
  }
}
