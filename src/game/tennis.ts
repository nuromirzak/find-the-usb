import * as T from 'three'
import type { OfficeAudio } from '../audio'
import { painted } from '../materials'
import { batch, box, disk, part, shade } from '../objects'
import { TableTennis, court, spot, winAt } from './table-tennis'
import './tennis.css'
export { spot }

const pi = Math.PI
const ink = 0x17212b
const blue = 0x156dad
const red = 0xd52e28
const maple = 0xeab880
const alloy = 0xabbbc2
const endZ = court.end + court.radius + 0.008
const eye = 1.418
const back = 3.134
const tilt = 0.472
const paddleDepth = (back - endZ) * Math.cos(tilt) + (eye - 0.222) * Math.sin(tilt)
const lineZ = 0.983
const lineDepth = (back - lineZ) * Math.cos(tilt) + eye * Math.sin(tilt)

function bat(parent: T.Group, rubber: number) {
  const blade = part(parent)
  for (const side of [-1, 0, 1]) {
    const face = disk(blade, side < 0 ? ink : side > 0 ? rubber : maple, 0, 0, side * 0.005, 0.084, 0.0048)
    face.rotation.x = pi / 2
    face.scale.z = 1.113
  }
  box(blade, maple, 0, -0.132, 0, 0.036, 0.13, 0.027, 0.009)
  for (const s of [-1, 1]) {
    box(blade, ink, 0, -0.138, s * 0.014, 0.026, 0.111, 0.005, 0.002)
    box(blade, rubber, 0, -0.138, s * 0.017, 0.006, 0.103, 0.001)
  }
  box(blade, ink, 0, -0.196, 0, 0.035, 0.009, 0.028, 0.004)
  batch(blade, new Set())
  const print = painted(256, 256, (ctx) => {
    ctx.fillStyle = rubber === red ? '#d92f27' : '#126ba8'
    ctx.fillRect(0, 0, 256, 256)
    ctx.fillStyle = '#ffffff12'
    for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) ctx.fillRect(i * 4, j * 4, 1, 1)
    ctx.strokeStyle = '#23171553'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.arc(128, 128, 127, 0, 2 * pi)
    ctx.stroke()
    ctx.fillStyle = '#fff4ce'
    ctx.font = 'italic bold 26px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('SP', 128, 204)
    ctx.fillRect(103, 211, 50, 3)
  })
  const surface = new T.Mesh(
    new T.CircleGeometry(0.0841, 40),
    new T.MeshStandardMaterial({ map: print, roughness: 0.74 }),
  )
  surface.position.z = 0.0076
  surface.scale.y = 1.112
  blade.add(surface)
  return blade
}

// A shakehand grip. The fingers curl behind the handle and the thumb rests
// against the near face. Keep it on the same pivot as the moving racket.
function grip(root: T.Group, blade: T.Group) {
  const hand = part(blade)
  const skin = 0xc7875f
  const sphere = new T.SphereGeometry(1, 12, 8)
  const finish = new T.MeshStandardMaterial({ color: skin })
  function oval(x: number, y: number, z: number, w: number, h: number, d: number, angle = 0) {
    const mesh = new T.Mesh(sphere, finish)
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    mesh.rotation.z = angle
    hand.add(mesh)
  }
  oval(0.044, -0.135, 0.009, 0.041, 0.052, 0.034, 0.36)
  oval(0.072, -0.16, 0.035, 0.035, 0.039, 0.048)
  oval(0.028, -0.096, -0.019, 0.052, 0.012, 0.012, -0.286)
  for (let i = 0; i < 3; i++) {
    const y = -0.124 - i * 0.018
    const x = -0.02 + i * 0.002
    oval(0.013, y, -0.025, 0.037, 0.011, 0.013)
    oval(x, y, -0.007, 0.012, 0.01, 0.028)
    oval(x + 0.009, y, 0.015, 0.017, 0.01, 0.011)
  }
  oval(0.034, -0.121, 0.027, 0.033, 0.02, 0.02, -0.76)
  oval(0.006, -0.094, 0.023, 0.032, 0.013, 0.014, -0.7)
  const wrist = part(root)
  disk(wrist, skin, 0, -0.041, 0, 0.033, 0.107, 0.046)
  disk(wrist, ink, 0, -1.12, 0, 0.052, 2.056, 0.147)
  disk(wrist, 0x204736, 0, -0.094, 0, 0.052, 0.044, 0.055)
  for (const y of [-0.081, -0.09]) disk(wrist, 0xfbe9b8, 0, y, 0, 0.054, 0.004)
  batch(hand, new Set())
  batch(wrist, new Set())
  const axis = new T.Vector3(0, -1, 0)
  const towards = new T.Vector3()
  return (playing: boolean) => {
    hand.visible = wrist.visible = playing
    if (!playing) return
    wrist.position.set(0.071, -0.158, 0.036).applyQuaternion(blade.quaternion).add(blade.position)
    towards.set(0.51 + blade.position.x * 0.41, -0.43, 3.22)
    wrist.quaternion.setFromUnitVectors(axis, towards.sub(wrist.position).normalize())
  }
}

function machine(root: T.Group) {
  // The carriage straddles two rods under the table lip. No floor stand in
  // the aisle, and the ball cannot run into a post in the playing area.
  const track = part(root, 0, -0.06, -endZ)
  const hub = part(track)
  const batHead = bat(root, blue)
  const rod = disk(hub, alloy, 0, 0, -0.058, 0.011, 1)
  const feeder = part(hub, 0, 0.256, 0)
  disk(feeder, ink, 0, 0, 0.028, 0.021, 0.011, 0.015)
  box(feeder, ink, 0, -0.007, 0, 0.024, 0.016, 0.056, 0.004)
  batch(feeder, new Set())
  const base = part(hub)
  box(base, ink, 0, 0, -0.026, 0.144, 0.105, 0.123, 0.019)
  box(base, blue, 0, -0.005, 0.031, 0.122, 0.081, 0.023, 0.011)
  disk(base, blue, 0, 0.046, -0.058, 0.023, 0.151)
  disk(base, ink, 0, 0.126, -0.058, 0.026, 0.017)
  const bracket = part(batHead)
  box(bracket, ink, 0, -0.117, -0.023, 0.055, 0.047, 0.094, 0.009)
  disk(bracket, alloy, 0, -0.117, -0.019, 0.013, 0.063).rotation.z = pi / 2
  batch(bracket, new Set())
  batch(base, new Set())
  const mount = part(track)
  for (const s of [-1, 1]) {
    disk(mount, alloy, 0, 0.023 * s, 0, 0.01, 1.628).rotation.z = pi / 2
    const shoe = part(mount, s * 0.8, 0, 0)
    box(shoe, ink, 0, 0, 0.04, 0.065, 0.119, 0.151, 0.01)
    box(shoe, blue, 0, -0.046, 0.109, 0.165, 0.026, 0.073, 0.007)
    box(shoe, 0xe9a73b, 0, 0.031, 0.084, 0.039, 0.027, 0.071, 0.007)
    disk(shoe, alloy, -s * 0.061, -0.053, 0.111, 0.01, 0.054)
  }
  batch(mount, new Set())
  return (sim: TableTennis, playing: boolean) => {
    feeder.visible = playing && (sim.phase === 'ready' || sim.phase === 'toss')
    const bat = sim.trainer
    const strike = playing ? Math.sin(pi * bat.stroke) : 0
    hub.position.x = playing ? bat.x : 0
    const h = playing ? bat.y : 0.196
    rod.scale.y = h - 0.065
    rod.position.y = rod.scale.y / 2
    batHead.position.set(hub.position.x, h, -endZ + strike * 0.037)
    batHead.rotation.set(0.027 + strike * 0.288, -0.158 * hub.position.x, 0)
  }
}

function equipment(scene: T.Scene) {
  const root = part(scene, spot.x, spot.y, spot.z, pi / 2)
  const robot = machine(root)
  const blade = bat(root, red)
  const moveArm = grip(root, blade)
  const contact = shade(root, 0, 0.002, 0, 0.135, 0.135)
  const resting = shade(root, -0.29, 0.002, 1.09, 0.34, 0.32)
  const mark = painted(512, 256, (ctx) => {
    ctx.fillStyle = '#ffae17'
    ctx.fillRect(0, 0, 512, 256)
    ctx.fillStyle = '#71371e'
    ctx.textAlign = 'center'
    ctx.font = 'bold 22px Arial'
    ctx.fillText('SP', 256, 133)
    ctx.fillRect(242, 139, 28, 2)
  })
  const ball = new T.Mesh(
    new T.SphereGeometry(court.radius, 22, 16),
    new T.MeshStandardMaterial({ map: mark, roughness: 0.58, emissive: 0x7c2700 }),
  )
  ball.castShadow = true
  // A small marker on the player's end line shows where to meet the ball.
  const marker = new T.Mesh(
    new T.RingGeometry(0.031, 0.042, 28),
    new T.MeshBasicMaterial({ color: 0xffe4a5, toneMapped: false }),
  )
  marker.rotation.x = -pi / 2
  root.add(ball, marker)
  const spin = new T.Vector3()
  function placeBall(x: number, y: number, z: number) {
    spin.set(z - ball.position.z, 0, ball.position.x - x)
    const d = spin.length()
    if (d > 0 && d < 0.4) ball.rotateOnWorldAxis(spin.normalize(), d * 13)
    ball.position.set(x, y, z)
    ball.visible = Math.abs(z) < 2.62
    contact.visible = Math.abs(z) < court.halfLength && Math.abs(x) < court.halfWidth
    contact.position.set(x, 0.002, z)
    contact.scale.setScalar(0.58 + 2.36 * y)
  }
  function sync(sim: TableTennis, playing: boolean) {
    resting.visible = !playing
    marker.visible = false
    robot(sim, playing)
    if (!playing) moveArm(false)
    if (!playing) {
      blade.position.set(-0.31, 0.019, 1.052)
      blade.rotation.set(-pi / 2, 0, 0.47)
      placeBall(-0.54, court.radius, 0.988)
      return
    }
    const b = sim.ball
    const bat = sim.you
    const stroke = Math.sin(pi * bat.stroke)
    const reach = stroke * (bat.drive ? 0.105 : 0.048)
    const windup = sim.drive ? 0.06 : 0
    let fingertip = 0
    if (sim.phase === 'rally' && sim.receiver === 'you') {
      const intercept = sim.intercept
      const delta = intercept - bat.x
      marker.visible = true
      marker.material.color.setHex(sim.drive ? 0xffd139 : 0xfff4ce)
      // Match the screen X of the paddle despite the perspective on the table.
      marker.position.set((intercept * lineDepth) / paddleDepth, 0.002, lineZ)
      // The wrist can extend slightly beyond the centre of the grip.
      fingertip = Math.max(-0.07, Math.min(0.07, delta * 0.45)) * Math.max(0, b.z / court.end)
    }
    blade.position.set(bat.x + fingertip, bat.y, endZ + windup - reach)
    blade.rotation.set(-0.22 - reach * 2.11, 0.176 - bat.x * 0.25, 0.77 - reach * 1.48 - bat.x * 0.46)
    moveArm(true)
    placeBall(b.x, b.y, b.z)
  }
  return { root, sync }
}

function controls() {
  const ui = document.createElement('section')
  ui.id = 'tennis-ui'
  ui.tabIndex = -1
  ui.hidden = true
  ui.setAttribute('aria-label', 'Table tennis')
  ui.innerHTML = `
    <div class="tennis-top">
      <div class="tennis-title">Table tennis <small>First to ${winAt}</small></div>
      <div class="tennis-score" role="status">
        <span>You</span><strong id="tennis-you">0</strong>
        <strong id="tennis-trainer">0</strong><span>Trainer</span>
      </div>
      <div class="tennis-actions">
        <button id="tennis-pause" aria-keyshortcuts="P">Pause</button>
        <button id="tennis-reset">New game</button>
        <button id="tennis-close">Leave <kbd>Esc</kbd></button>
      </div>
    </div>
    <div class="tennis-bottom">
      <div class="tennis-steer">Mouse or <kbd>←</kbd> <kbd>→</kbd> to move
        <small>Follow the ring to return automatically</small>
      </div>
      <div id="tennis-feedback" role="status"></div>
      <button id="tennis-hit"><span>Start rally</span><span class="tennis-binding">Click or <kbd>Space</kbd></span></button>
    </div>`
  document.body.appendChild(ui)
  const node = (id: string) => ui.querySelector<HTMLElement>('#tennis-' + id)!
  return {
    ui,
    you: node('you'),
    trainer: node('trainer'),
    status: node('feedback'),
    pause: node('pause'),
    reset: node('reset'),
    close: node('close'),
    hit: node('hit'),
    label: node('hit').querySelector('span')!,
  }
}

function words(el: HTMLElement, label: string) {
  if (el.textContent !== label) el.textContent = label
}

export function tennisGame(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  audio: OfficeAudio,
  exit: () => void,
) {
  // While the player watches the court the listener stays at the interaction
  // spot. Use the camera's near and far ends for a consistent sound balance.
  const sim = new TableTennis((name, b, gain) => audio.play(name, undefined, gain * (0.86 + b.z * 0.09)))
  const kit = equipment(scene)
  const panel = controls()
  const { ui } = panel
  const keys = new Set<string>()
  let active = false
  let paused = false
  let running = true
  let mouseScale = 1

  function orient() {
    camera.position.set(spot.x + back, spot.y + eye, spot.z)
    camera.rotation.set(-tilt, pi / 2, 0, 'YXZ')
    mouseScale = Math.max(1.026, Math.tan(0.355) * paddleDepth * camera.aspect)
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(mouseScale / (paddleDepth * camera.aspect)))
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function display() {
    const ready = sim.phase === 'ready'
    const over = sim.phase === 'over'
    const point = sim.phase === 'point' || (ready && !!sim.lastPoint)
    const rally = 'Rally  ·  ' + sim.rally
    let message = rally
    if (paused) message = 'Paused'
    else if (over)
      message = (sim.score.you === winAt ? 'You win' : 'Trainer wins') + '   ·   Best rally ' + sim.best
    else if (point)
      message =
        (sim.lastPoint === 'you' ? 'Your point' : 'Trainer’s point') +
        (sim.rally ? '   ·   Rally of ' + sim.rally : '')
    else if (ready || sim.phase === 'toss') message = 'Trainer serves'
    else if (sim.drive) message = 'Drive ready'
    else if (!sim.rally) message = 'Return serve'
    words(panel.status, message)
    words(panel.you, String(sim.score.you))
    words(panel.trainer, String(sim.score.trainer))
    words(panel.pause, paused ? 'Resume' : 'Pause')
    let action = 'Drive'
    if (paused) action = 'Resume'
    else if (over) action = 'Play again'
    else if (ready) action = sim.number ? 'Next serve' : 'Start rally'
    words(panel.label, action)
    const available = paused || over || ready || (sim.canDrive && !sim.drive)
    panel.hit.classList.toggle('available', available)
    const disabled = String(!available)
    if (panel.hit.getAttribute('aria-disabled') !== disabled)
      panel.hit.setAttribute('aria-disabled', disabled)
  }
  function clear() {
    keys.clear()
    sim.steer(0)
  }
  function pause(state: boolean) {
    clear()
    paused = state
    display()
  }
  function suspend() {
    if (active) pause(true)
  }
  function reset() {
    clear()
    paused = false
    sim.reset()
    kit.sync(sim, active)
    display()
  }
  function open() {
    active = running = kit.root.visible = true
    paused = sim.moving
    ui.hidden = false
    document.body.classList.add('tennis')
    orient()
    kit.sync(sim, true)
    display()
    ui.focus({ preventScroll: true })
  }
  function close() {
    if (!active) return
    clear()
    ui.hidden = true
    active = false
    document.body.classList.remove('tennis')
    kit.sync(sim, false)
    exit()
  }
  function press() {
    if (!active || !running) return
    if (paused) pause(false)
    else if (sim.press()) display()
  }
  function steerPointer(e: PointerEvent) {
    if (!active || !running || paused || (e.target as HTMLElement).closest('button')) return
    sim.move(((2 * e.clientX) / innerWidth - 1) * mouseScale)
  }
  function update(dt: number, live: boolean) {
    kit.root.visible = active || camera.position.distanceToSquared(kit.root.position) < 25 ** 2
    if (!active) return false
    running = live
    if (!running || paused || document.hidden) return false
    const left = keys.has('ArrowLeft') || keys.has('KeyA')
    const right = keys.has('ArrowRight') || keys.has('KeyD')
    sim.steer(Number(right) - Number(left))
    const moving = sim.moving
    const previous = sim.you.x
    sim.tick(dt)
    if (!moving && sim.you.x === previous) return false
    kit.sync(sim, true)
    display()
    return true
  }
  ui.addEventListener('pointermove', steerPointer)
  ui.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return
    ui.setPointerCapture(e.pointerId)
    ui.focus()
    steerPointer(e)
    press()
  })
  window.addEventListener('keydown', (e) => {
    if (!active || e.metaKey || e.altKey || e.ctrlKey || e.defaultPrevented) return
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement) return
    if (!['Escape', 'KeyP', 'Space', 'ArrowRight', 'ArrowLeft', 'KeyA', 'KeyD'].includes(e.code)) return
    e.preventDefault()
    if (e.repeat) return
    if (e.code === 'Escape') return close()
    if (e.code === 'KeyP') return pause(!paused)
    if (e.code === 'Space') return press()
    if (!paused && running) keys.add(e.code)
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', suspend)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend()
  })
  panel.close.onclick = close
  panel.reset.onclick = () => {
    reset()
    ui.focus()
  }
  panel.pause.onclick = () => {
    pause(!paused)
    ui.focus()
  }
  panel.hit.onclick = () => {
    press()
    ui.focus()
  }
  reset()
  return {
    open,
    update,
    orient,
    reset,
    get active() {
      return active
    },
  }
}
