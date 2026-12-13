import * as T from 'three'
import './style.css'
import './ui/sheets.css'
import licenses from '../licenses/NOTICE.txt?raw'
import { residents } from './people/office'
import { sliders } from './campus/sliders'
import { pinTargets } from './game/map'
import { createDrawings } from './campus/build'
import { campusDevices } from './game/devices'
import { footprints } from './game/footprints'
import { seats } from './game/seats'
import { Seating, targetSeat } from './game/seated'
import { TagReader } from './game/reader'
import { inspectionLamp } from './game/lamp'
import { tennisGame } from './game/tennis'
import { poolGame } from './game/pool'
import { movable } from './game/loose'
import { type Site } from './campus/kit'
import { areas, roomAt, outsideBuilding } from './campus/layout'
import { drawWorld } from './campus/renderer'
import { CollisionWorld, Walker } from './campus/navigation'
import { laptop, start } from './campus/districts'
import { checkpointSlot, restorePlayer, snapshot } from './game/checkpoint'
import { Session, stopwatch } from './game/case'
import { keepRecords, loadPrefs, persist, keyName, type Action } from './game/preferences'
import { interactions, type Command } from './game/interact'
import { firstPerson } from './game/input'
import type { Ticket } from './game/ticket'
import { receipt } from './ui/receipt'
import { caseDesk } from './ui/cases'
import { pocketCamera } from './ui/camera'
import { createJournal, objective, type Page } from './ui/journal'
import { settings, el, names } from './ui/settings'
import { OfficeAudio } from './audio'

const canvas = el('game') as HTMLCanvasElement
const credits = el('acknowledgements') as HTMLDialogElement
function failure(message?: string) {
  for (const id of ['menu', 'loading', 'hud', 'fade']) el(id).hidden = true
  for (const dialog of document.querySelectorAll('dialog[open]')) (dialog as HTMLDialogElement).close()
  if (message) el('reason').textContent = message
  el('error').hidden = false
}
el('reload').onclick = () => location.reload()

async function run() {
  const prefs = loadPrefs()
  await Promise.all([
    document.fonts.load('700 16px DM'),
    document.fonts.load('800 72px Barlow'),
    document.fonts.load('700 36px Caveat'),
  ])
  const audio = new OfficeAudio()
  audio.setRain(prefs.atmosphere === 'rain' ? 1 : 0)
  const drawings = createDrawings()
  const collision = new CollisionWorld(drawings.flatMap((zone) => zone.blocks))
  audio.soundShadow = (listener, source) => collision.soundShadow(listener, source)
  const player = new Walker(collision)
  const seating = new Seating()
  const sites = drawings.flatMap((d) => d.sites)
  const slot = checkpointSlot(sites)
  let pending = slot.saved
  const round = pending?.game ?? new Session(sites)
  const atTitle = () => !!pending || round.phase === 'menu'
  const world = await drawWorld(canvas, drawings, prefs)
  const { camera } = world
  const wetSteps = footprints(world.scene)
  const lamp = inspectionLamp(world.scene)
  const reader = new TagReader()
  const scanRing = el('scan-ring')
  const devices = campusDevices(world.scene, drawings, audio, round)
  const loose = movable(
    world.scene,
    drawings,
    collision,
    (kind, pos, energy) => audio.play(kind + 'Hit', pos, energy),
    (point) => audio.play('splash', point, 0.65),
  )
  const staff = residents(world.scene, collision, loose.sim, audio)
  staff.configure(prefs.people, prefs.atmosphere === 'rain')
  audio.people = prefs.people
  const objects = interactions(world.scene, drawings, round, collision, [
    ...devices.stations,
    ...staff.stations,
  ])
  const doors = sliders(world.scene, drawings, collision, loose.sim, (point, opening) =>
    audio.play('door', point, opening ? 0.57 : 0.36),
  )
  const tennis = tennisGame(world.scene, camera, audio, () => resumeBook(false))
  const pool = poolGame(world.scene, camera, audio, () => resumeBook(false))
  const cameraTool = pocketCamera(
    canvas,
    round,
    prefs,
    () => resumeBook(false),
    (matched) => {
      audio.play('shutter')
      if (!matched) return
      cameraTool.set(false)
      pov(0)
      checkpoint()
      browse('transfer')
    },
  )
  const vector = new T.Vector3()
  const guide = el('bearing')
  const notice = el('notice')
  const cursor = el('dot')
  let lastFrame = performance.now()
  let lastDraw = -Infinity
  let burstUntil = 0
  let noticeUntil = 0
  let stopped = false
  let revealAt = 0
  let slide = false
  let fade = false
  let newBest = false
  let zoom = 0
  let wasBlurred = false
  let drawSoon = true
  let nextSave = 0
  let saveState: ReturnType<typeof slot.write> = 'saved'
  let replaceUntil = 0
  function checkpoint() {
    if (pending || round.phase === 'menu' || round.phase === 'won' || round.phase === 'reveal') return
    const now = performance.now()
    const state = slot.write(snapshot(round, player, journal.pin, now))
    if (state === 'conflict' && saveState !== state && live())
      message('Progress changed in another tab. Autosave off.', 4800)
    saveState = state
    nextSave = now + 3500
  }
  const live = () => round.phase === 'playing' && !stopped
  const words = (id: string, line: string) => {
    const node = el(id)
    if (node.textContent !== line) node.textContent = line
  }
  function message(line: string, ms = 2100) {
    noticeUntil = performance.now() + ms
    notice.classList.remove('speech')
    notice.textContent = line
    notice.hidden = false
  }
  function menuView() {
    camera.fov = T.MathUtils.clamp(55 + Math.max(0, 1.58 - camera.aspect) * 24, 51, 74)
    camera.position.set(2.23, 1.591, 36.13)
    camera.lookAt(-2.12, 2.21, 19.25)
    camera.updateProjectionMatrix()
  }
  function pov(dt: number) {
    const view = seating.view(player)
    const bob = cameraTool.active || seating.active ? 0 : player.bob * prefs.sway
    const phase = player.travel * 4.65
    zoom +=
      ((input.down('inspect') && !(cameraTool.active && cameraTool.comparing) ? 1 : 0) - zoom) *
      (1 - Math.exp(-dt * 15))
    camera.position.set(view.x, view.eye + Math.sin(2 * phase) * bob * 0.036, view.z)
    camera.rotation.set(player.pitch, player.yaw, Math.cos(phase) * bob * 0.012, 'YXZ')
    const baseFov = cameraTool.active ? cameraTool.syncLens() : prefs.fov
    const target = baseFov * (1 - 0.51 * zoom)
    if (Math.abs(camera.fov - target) > 0.01) {
      camera.fov = target
      camera.updateProjectionMatrix()
    }
  }
  function point(target: { x: number; y: number; z: number } | null) {
    if (!target) {
      guide.hidden = true
      return
    }
    camera.updateMatrixWorld()
    vector.copy(target).applyMatrix4(camera.matrixWorldInverse)
    const rear = vector.z >= 0
    const side = vector.x
    vector.applyMatrix4(camera.projectionMatrix)
    guide.hidden = !rear && Math.abs(vector.x) < 0.81 && Math.abs(vector.y) < 0.8
    if (guide.hidden) return
    const x = rear ? (side >= 0 ? 1 : -1) : vector.x
    const y = rear ? 0.12 : -vector.y
    const magnitude = Math.max(Math.abs(x), Math.abs(y), 0.01)
    guide.style.left = 50 + (43 * x) / magnitude + '%'
    guide.style.top = 50 + (34 * y) / magnitude + '%'
    guide.style.transform = 'translate(-50%,-50%) rotate(' + Math.atan2(x * camera.aspect, -y) + 'rad)'
  }
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  const needle = el('needle')
  let lastBearing = NaN
  function navigation(sites: Site[]) {
    const angle = Math.round((player.yaw * 180) / Math.PI)
    if (lastBearing !== angle && prefs.showCompass) {
      needle.setAttribute('transform', 'rotate(' + angle + ' 12 12)')
      words('direction', directions[(Math.round(-angle / 45) + 8) % 8])
      lastBearing = angle
    }
    const spot = sites[round.destination]
    const room = roomAt(player.x, player.z, player.level)
    const area = outsideBuilding(player.x, player.z)
      ? 'Almaty Towers'
      : player.onStairs
        ? player.onBelt
          ? 'Escalator'
          : 'Stairs'
        : (room?.name ?? (player.x < 0 ? 'West gallery' : 'East gallery'))
    const floor = '0' + (player.level + 1)
    const tag = floor + ' / ' + area
    el('orientation').hidden = !prefs.showCompass && !prefs.showArea
    el('compass').hidden = !prefs.showCompass
    const plaque = el('location')
    plaque.hidden = !prefs.showArea
    if (plaque.dataset.room !== tag) {
      plaque.dataset.room = tag
      plaque.innerHTML = '<b>' + floor + '</b> / ' + area
    }
    const marked = journal.pin ? pinTargets.get(journal.pin) : null
    const goal =
      round.drive === 'carried'
        ? laptop
        : round.mode === 'explore'
          ? spot
          : marked
            ? { x: marked.x, y: marked.level * 5.4 + 1.5, z: marked.z }
            : null
    const readout = goal
      ? (goal.y > 5.3 ? '02' : '01') +
        ' · ' +
        (round.drive === 'carried'
          ? 'Demo Room'
          : round.mode === 'explore'
            ? areas.get(spot.area)?.name
            : marked?.name) +
        '   /   ' +
        Math.round(Math.hypot(player.x - goal.x, player.z - goal.z)) +
        ' m'
      : ''
    words('readout', readout)
    point(goal)
  }
  function show() {
    if (stopped) return
    const phase = atTitle() ? 'menu' : round.phase
    const menu = phase === 'menu' || phase === 'paused' || phase === 'won'
    document.body.dataset.state = phase
    el('menu').hidden = !menu
    el('intro').hidden = phase !== 'menu'
    el('mode-chip').hidden = phase === 'paused'
    el('pause').hidden = phase !== 'paused'
    el('win').hidden = phase !== 'won'
    el('my-route').hidden = phase !== 'won'
    el('restart').hidden = phase !== 'paused' && !pending
    el('pitch').hidden = !!pending
    el('progress').hidden = !pending
    el('next-mode').hidden = !pending
    words('restart', pending ? 'New game' : 'Restart')
    if (pending) {
      const [x, y, z] = pending.view
      const room = roomAt(x, z, y > 2.7 ? 1 : 0)
      words(
        'progress-summary',
        names[round.mode] +
          '   ·   ' +
          stopwatch(round.elapsed(0)).slice(0, -3) +
          '   ·   ' +
          (room?.name ?? (outsideBuilding(x, z) ? 'Almaty Towers' : 'Gallery')),
      )
      words('progress-task', objective(round, sites))
    }
    if (phase === 'paused')
      words(
        'autosave',
        saveState === 'saved'
          ? 'Progress saved on this device'
          : saveState === 'conflict'
            ? 'Save changed in another tab. Reload to use it. This tab won’t overwrite it.'
            : 'Storage unavailable. Keep this tab open to continue.',
      )
    if (!live() || cameraTool.active) {
      reader.clear()
      scanRing.hidden = true
    }
    el('hud').hidden = !live() || cameraTool.active
    el('finder').hidden = !cameraTool.active || !live()
    words(
      'current',
      names[round.mode] +
        '   /   ' +
        stopwatch(round.elapsed(performance.now())) +
        '   ·   ' +
        objective(round, sites),
    )
    words(
      'playtext',
      pending ? 'Continue' : phase === 'paused' ? 'Resume' : phase === 'won' ? 'Play again' : 'Play',
    )
    const carried = round.drive === 'carried'
    el('carry').hidden = !carried
    words('carry', carried ? 'USB collected' : '')
    words(
      'objective',
      objective(round, sites) + (round.photo ? '   ·   ' + keyName(prefs.bindings.camera) + ' Camera' : ''),
    )
    audio.setActive((live() || phase === 'reveal' || phase === 'reading') && !document.hidden)
    drawSoon = true
  }
  function enter(restart = false, ticket?: Ticket, source: 'daily' | 'replay' = 'replay') {
    audio.start()
    const now = performance.now()
    if (restart || round.phase !== 'paused' || pending) {
      const resume = restart ? null : pending
      pending = null
      if (ticket) round.start(now, ticket.mode, ticket.seed, ticket.previous, source)
      else if (resume) round.resume(now)
      else round.start(now, prefs.mode)
      cameraTool.set(false)
      lamp.on = false
      reader.clear()
      seating.reset()
      wetSteps.reset()
      objects.reset()
      loose.reset()
      devices.reset()
      staff.park()
      tennis.reset()
      pool.rerack()
      journal.reset(resume?.pin)
      zoom = 0
      if (resume) {
        const [x, y, z] = resume.view
        doors.reset({ x, y, z })
      }
      const relocated = resume && !restorePlayer(player, resume.view)
      if (!resume || relocated) player.place(start.x, start.y, start.z, start.yaw, start.pitch)
      doors.reset(player)
      round.trail.track(player)
      el('fade').classList.remove('dark')
      el('prompt').hidden = guide.hidden = true
      noticeUntil = 0
      notice.hidden = true
      slide = fade = false
      if (relocated) message('Back in Demo Room. Your notebook is intact.', 3300)
      checkpoint()
    } else round.resume(now)
    lastFrame = now
    burstUntil = now + 700
    show()
    input.capture()
    pov(0)
  }
  function pause() {
    if (!live()) return
    round.pause(performance.now())
    checkpoint()
    input.release()
    show()
  }
  function browse(page: Page, doc?: Parameters<typeof journal.open>[1], desk?: string) {
    if (!live()) return
    round.browse(performance.now())
    input.release()
    journal.open(page, doc, desk)
    checkpoint()
    show()
  }
  function resumeBook(unlocked: boolean) {
    if (stopped || round.phase !== 'reading') return
    const now = performance.now()
    round.resume(now)
    checkpoint()
    if (document.hidden || wasBlurred) {
      pause()
      return
    }
    input.capture()
    lastFrame = now
    show()
    if (unlocked) {
      audio.play('beep')
      message('Unlocked. Take the USB.', 1700)
      burstUntil = now + 570
    } else noticeUntil = 0
  }
  function beginReveal() {
    slot.write(null)
    input.release()
    revealAt = performance.now()
    const elapsed = round.elapsed(revealAt)
    keepRecords(prefs)
    const record = prefs.best[round.mode]
    newBest = round.source === 'random' && !round.assisted && (!record || elapsed < record)
    if (newBest) {
      prefs.best[round.mode] = elapsed
      persist(prefs)
    }
    show()
  }
  function command(result: Command) {
    switch (result.type) {
      case 'lamp':
        lamp.on = true
        return
      case 'sorter':
        return browse('transfer', undefined, result.key)
      case 'transfer':
        return browse('transfer')
      case 'shuttle':
        return browse('shuttle')
      case 'map':
        return browse('map')
      case 'tennis':
      case 'billiards':
        round.browse(performance.now())
        input.release()
        if (result.type === 'tennis') tennis.open()
        else pool.open()
        show()
        return
      case 'brief':
        return browse('notes', 'brief')
      case 'read':
        return browse('notes', result.doc)
      case 'unlock':
        return browse('lock')
      case 'victory':
        return beginReveal()
      case 'take':
        message('USB collected. Return to level 02.')
        break
      case 'say':
        message(result.name + '   ·   ' + result.text, Math.max(4460, result.text.length * 55))
        notice.classList.add('speech')
        const speaker = document.createElement('strong')
        speaker.textContent = result.name + '   ·   '
        notice.replaceChildren(speaker, result.text)
        break
      case 'rest':
        noticeUntil = 0
        break
      case 'notice':
        message(result.text, 1550)
        break
      case 'found':
        message(
          round.drive === 'sealed' ? 'Yellow case found. Inspect the lock.' : 'USB found. Pick it up.',
          1800,
        )
        break
    }
    show()
  }
  function aim() {
    if (seating.active) {
      if (seating.rising) return null
      return {
        label: 'Stand up',
        sound: 'chair',
        use: (): Command => {
          seating.stand()
          return { type: 'rest' }
        },
      }
    }
    if (loose.sim.held !== -1) {
      return {
        label: input.down('inspect')
          ? 'Set down  ·  Mouse or arrows to rotate'
          : 'Set down  ·  ' +
            keyName(prefs.bindings.drop) +
            '  Throw  ·  ' +
            keyName(prefs.bindings.inspect) +
            '  Inspect',
        sound: 'cloth',
        use: (): Command => {
          loose.release(camera, false)
          return { type: 'notice', text: 'Released' }
        },
      }
    }
    const fixed = objects.aim(camera)
    const prop = loose.aim(camera)
    if (fixed && (!prop || fixed.distance <= prop.distance + 0.062)) return fixed
    if (!prop) {
      const seat = targetSeat(seats, player, collision)
      if (!seat) return null
      return {
        label: 'Sit  ·  ' + seat.name,
        sound: 'chair',
        use: (): Command => {
          seating.sit(seat, player)
          return { type: 'rest' }
        },
      }
    }
    return {
      label: prop.label,
      sound: 'cloth',
      use: (): Command => {
        loose.sim.take(prop.id)
        return {
          type: 'notice',
          text: 'Scroll to move it closer or farther away.',
        }
      },
    }
  }
  function act(id: Action | 'pause') {
    if (id === 'pause') return pause()
    if (id === 'lamp' && !cameraTool.active) {
      lamp.on = !lamp.on
      reader.clear()
      audio.play('lamp')
      return
    }
    if (id === 'camera') {
      if (loose.sim.held !== -1) {
        message('Set the object down before using your camera.')
        return
      }
      zoom = 0
      cameraTool.set(!cameraTool.active)
      pov(0)
      show()
      audio.play('button')
      return
    }
    if (cameraTool.active && id === 'interact') return cameraTool.shutter()
    if (cameraTool.active && id === 'notes') {
      round.browse(performance.now())
      input.release()
      cameraTool.album()
      show()
      return
    }
    if (id === 'notes') return browse('notes')
    if (id === 'map') return browse('map')
    if (id === 'drop') {
      if (loose.release(camera, true)) {
        audio.play('cloth')
        noticeUntil = 0
      }
      return
    }
    if (id !== 'interact') return
    pov(0)
    const item = aim()
    if (!item) return
    if ('scan' in item && item.scan !== undefined && lamp.on) return
    audio.play(item.sound, 'point' in item ? item.point : undefined)
    burstUntil = performance.now() + 670
    command(item.use())
    checkpoint()
  }
  const input = firstPerson(
    canvas,
    prefs,
    player,
    live,
    act,
    message,
    (x, y) => loose.rotate(camera, x, y),
    loose.aimDistance,
  )
  const journal = createJournal(round, prefs, drawings, player, resumeBook, (key) => audio.play(key))
  settings(prefs, (graphics) => {
    cameraTool.syncControls()
    staff.configure(prefs.people, prefs.atmosphere === 'rain')
    audio.people = prefs.people
    audio.configure(prefs.volume, prefs.muted, prefs.ambience, prefs.effects, prefs.steps)
    if (graphics && !stopped) {
      if (prefs.atmosphere !== 'rain') wetSteps.reset()
      audio.setRain(prefs.atmosphere === 'rain' ? 1 : 0)
      world.configure(prefs)
      if (atTitle()) menuView()
      else if (round.phase === 'paused') pov(0)
    }
    drawSoon = true
  })
  function reveal(now: number) {
    const ms = now - revealAt
    if (!slide && ms > 695) el('fade').classList.add('dark')
    if (!slide && ms > 943) {
      objects.show.finish()
      objects.show.slideView(camera)
      audio.play('success')
      slide = true
      el('fade').classList.remove('dark')
    }
    if (ms > 3140 && !fade) {
      fade = true
      el('fade').classList.add('dark')
    }
    if (ms > 3410) {
      round.finish()
      objects.show.slideView(camera, true)
      el('fade').classList.remove('dark')
      words('result', stopwatch(round.elapsed(now)))
      words(
        'odometer',
        Math.round(round.trail.metres) + ' m walked   ·   ' + round.trail.visited.size + ' areas visited',
      )
      const score = prefs.best[round.mode]
      const summary = round.assisted
        ? 'With hints'
        : round.source === 'daily'
          ? 'Daily case'
          : round.source === 'replay'
            ? 'Case replay'
            : newBest
              ? 'Personal best'
              : score
                ? 'Best ' + stopwatch(score)
                : 'Complete'
      words('record', names[round.mode] + '  ·  ' + summary + '  ·  ' + round.inspected.size + ' searched')
      show()
    }
  }
  function play(now: number, dt: number) {
    if (
      seating.active &&
      !seating.rising &&
      (input.down('forward') ||
        input.down('left') ||
        input.down('right') ||
        input.down('back') ||
        input.down('jump'))
    ) {
      seating.stand()
      audio.play('chair')
    }
    input.advance(dt, seating.active)
    seating.step(dt, player)
    wetSteps.update(player, dt, prefs.atmosphere === 'rain')
    round.trail.track(player)
    pov(dt)
    audio.update(
      dt,
      player.walking,
      camera.position.x,
      camera.position.z,
      player.yaw,
      camera.position.y,
      outsideBuilding(player.x, player.z) ? 'street' : (roomAt(player.x, player.z, player.level)?.id ?? ''),
      player.onStairs,
      player.speed > 3.8,
    )
    if (player.landed) audio.play('landing', undefined, Math.min(1, player.landed / 4.5))
    if (cameraTool.active) {
      cameraTool.update(seating.view(player), input.down('inspect'), now)
      return
    }
    let item = aim()
    const scan = lamp.on && item && 'scan' in item ? item.scan : undefined
    if (reader.aim(dt, scan) && scan !== undefined && round.identify(scan)) {
      objects.items[scan].model.tag(round.file.marks[scan])
      audio.play('readTag')
      reader.clear()
      checkpoint()
      item = aim()
    }
    const scanning = reader.progress > 0
    scanRing.hidden = !scanning
    if (scanning) scanRing.style.setProperty('--angle', (reader.progress * 360).toFixed(1) + 'deg')
    el('lamp-status').hidden = !lamp.on
    if (lamp.on)
      words('lamp-status', (round.useUV ? 'UV' : 'Lamp') + '   ·   ' + keyName(prefs.bindings.lamp) + ' Off')
    el('prompt').hidden = !item
    el('action-key').hidden = scanning
    if (item) words('action', scanning ? 'Hold steady' : item.label)
    const turning = input.down('inspect') && loose.sim.held !== -1
    cursor.hidden = turning || seating.active
    el('prompt').classList.toggle('resting', seating.active)
    el('prompt').classList.toggle('turning', turning)
    cursor.classList.toggle('focus', !!item)
    notice.hidden = now >= noticeUntil
    if (prefs.showClock) words('time', stopwatch(round.elapsed(now)))
    navigation(sites)
  }
  function frame() {
    if (stopped) return
    const now = performance.now()
    const dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000))
    lastFrame = now
    const active = live() || round.phase === 'reveal' || pool.active || tennis.active
    const doorsMoved = live() && doors.update(dt, player)
    if (live()) play(now, dt)
    if ((live() || round.phase === 'reading') && now >= nextSave) checkpoint()
    if (replaceUntil && now >= replaceUntil) {
      replaceUntil = 0
      if (pending) words('restart', 'New game')
    }
    if (round.phase === 'reveal') reveal(now)
    if (!document.hidden && (drawSoon || active || now < burstUntil || (atTitle() && now - lastDraw > 70))) {
      const realDt = active ? dt : Math.min(0.12, (now - lastDraw) / 1000)
      devices.update(live() ? dt : 0, camera.position)
      const walking = staff.update(live() || atTitle() ? realDt : 0, camera.position)
      const racketUpdated = tennis.update(dt, live() || tennis.active)
      const tableUpdated = pool.update(dt, live() || pool.active)
      const dirty = objects.update(camera, realDt, (now - revealAt) / 1000)
      const bodies = live() && loose.update(camera, dt, player, false, zoom)
      if (lamp.update(camera, round.useUV, live() && !cameraTool.active))
        world.renderer.shadowMap.needsUpdate = true
      world.render(
        round.phase === 'reading' || round.phase === 'paused' ? 0 : realDt,
        drawSoon || dirty || bodies || racketUpdated || tableUpdated || doorsMoved || walking,
        round.elapsed(now),
      )
      drawSoon = false
      if (live() && cameraTool.active) cameraTool.afterRender(seating.view(player), now)
      lastDraw = now
    }
    requestAnimationFrame(frame)
  }
  receipt(round)
  caseDesk(round, (ticket, source) => enter(true, ticket, source))
  el('play').onclick = () => enter()
  el('restart').onclick = () => {
    if (pending && performance.now() >= replaceUntil) {
      words('restart', 'Replace save?')
      replaceUntil = performance.now() + 4200
      return
    }
    replaceUntil = 0
    enter(true)
  }
  el('credits').onclick = () => {
    words('legal', licenses)
    credits.showModal()
  }
  el('fullscreen').hidden = !document.fullscreenEnabled
  el('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      el('fullscreen').hidden = true
    }
  }
  document.addEventListener('fullscreenchange', () => {
    const title = document.fullscreenElement ? 'Exit full screen' : 'Enter full screen'
    el('fullscreen').setAttribute('aria-label', title)
    el('fullscreen').title = title
  })
  window.addEventListener('pagehide', checkpoint)
  window.addEventListener('blur', () => {
    wasBlurred = true
    pause()
  })
  window.addEventListener('focus', () => {
    wasBlurred = false
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause()
      checkpoint()
    }
    audio.setActive(
      !stopped && !document.hidden && (live() || round.phase === 'reveal' || round.phase === 'reading'),
    )
    lastFrame = performance.now()
  })
  window.addEventListener('resize', () => {
    if (stopped) return
    world.resize()
    if (pool.active) pool.orient()
    if (tennis.active) tennis.orient()
    if (atTitle()) menuView()
    if (round.phase === 'won') objects.show.slideView(camera, true)
    drawSoon = true
  })
  canvas.addEventListener('webglcontextlost', () => {
    checkpoint()
    stopped = true
    input.release()
    audio.setActive(false)
    failure('The graphics connection was lost. Reload the game to try again.')
  })
  menuView()
  audio.configure(prefs.volume, prefs.muted, prefs.ambience, prefs.effects, prefs.steps)
  show()
  frame()
  el('loading').hidden = true
}

if (!canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) failure()
else
  run().catch((e) => {
    console.error(e)
    failure('The campus could not load. Use a desktop browser with WebGL 2 and hardware acceleration.')
  })
