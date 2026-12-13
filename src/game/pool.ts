import * as T from 'three'
import { painted } from '../materials'
import { disk, shade } from '../objects'
import type { OfficeAudio } from '../audio'
import { el } from '../ui/settings'
import { Pool, table } from './billiards'

const pi = Math.PI
const shell = new T.SphereGeometry(table.radius, 28, 18)
const ivory = '#fff8e2'
const hues = [
  ivory,
  '#e4a71e',
  '#154eae',
  '#be2a22',
  '#582e76',
  '#db6522',
  '#177253',
  '#803031',
  '#131619',
  '#eba314',
]
function makeBall(id: number) {
  const group = new T.Group()
  const map = painted(512, 256, (c) => {
    c.fillStyle = hues[id]
    c.fillRect(0, 0, 512, 256)
    c.fillStyle = ivory
    if (id === 9) for (const edge of [0, 185]) c.fillRect(0, edge, 512, 71)
    if (!id) return
    for (const x of [128, 384]) {
      c.fillStyle = ivory
      c.beginPath()
      c.arc(x, 128, 42, 0, 2 * pi)
      c.fill()
      c.fillStyle = '#151517'
      c.font = 'bold 68px Arial'
      c.textAlign = 'center'
      c.fillText(String(id), x, 152)
    }
  })
  const mesh = new T.Mesh(shell, new T.MeshStandardMaterial({ map, roughness: 0.172 }))
  mesh.position.y = table.radius
  mesh.castShadow = mesh.receiveShadow = true
  group.add(mesh)
  shade(group, 0, 0.0019, 0, 0.117, 0.117)
  return { group, mesh }
}
function guide() {
  const group = new T.Group()
  const rod = new T.Group()
  const material = new T.MeshBasicMaterial({ color: 0xffefa6 })
  const ray = new T.Mesh(new T.PlaneGeometry(1, 0.004), material)
  ray.rotation.x = -pi / 2
  const ring = new T.Mesh(new T.RingGeometry(table.radius - 0.003, table.radius, 32), material)
  ring.rotation.x = -pi / 2
  group.add(ray, ring, rod)
  const tip = disk(rod, 0x1c7283, -0.002, 0.041, 0, 0.007, 0.004)
  const cap = disk(rod, 0xfbf7dc, -0.014, 0.041, 0, 0.007, 0.02)
  const wood = disk(rod, 0xf3c283, -0.45, 0.041, 0, 0.006, 0.855, 0.014)
  const handle = disk(rod, 0x55291e, -1.146, 0.041, 0, 0.014, 0.539, 0.018)
  const band = disk(rod, 0x242625, -0.884, 0.041, 0, 0.015, 0.031)
  for (const item of [wood, handle, cap, band, tip]) item.rotation.z = -pi / 2
  return {
    group,
    update(x: number, z: number, angle: number, length: number, power: number) {
      group.position.set(x, 0.0025, z)
      group.rotation.y = -angle
      rod.position.x = -0.044 - power * 0.25
      rod.rotation.z = -0.08
      rod.position.y = 0.017 + power * 0.021
      ray.scale.x = Math.max(0.001, length - table.radius)
      ray.position.x = (length + table.radius) / 2
      ring.position.x = length
      ring.visible = length > table.radius
      ray.visible = ring.visible
      ray.position.y = ring.position.y = table.radius
    },
  }
}

export function poolGame(scene: T.Scene, camera: T.PerspectiveCamera, audio: OfficeAudio, exit: () => void) {
  const sim = new Pool((name, b, v) =>
    audio.play(name, { x: table.x + b.x, y: table.y, z: table.z + b.z }, Math.min(1, 0.39 + v * 0.37)),
  )
  const root = new T.Group()
  root.position.set(table.x, table.y, table.z)
  scene.add(root)
  const stick = guide()
  root.add(stick.group)
  const globes = sim.balls.map((b) => makeBall(b.id))
  for (const item of globes) root.add(item.group)
  const axis = new T.Vector3()
  const score = el('pool-score'),
    stats = el('pool-stats'),
    meter = el('pool-level'),
    ui = el('pool-ui')
  const reset = el('pool-reset') as HTMLButtonElement
  const feedback = el('pool-feedback')
  let active = false
  let angle = 0
  let charge = 0
  let holding: 'key' | 'pointer' | null = null
  const keys = new Set<string>()
  const cursor = new T.Vector3()
  function orient() {
    camera.position.set(table.x, 2.15, table.z)
    camera.rotation.set(-pi / 2, 0, 0, 'YXZ')
    const height = Math.max(2.16, 3.13 / camera.aspect)
    camera.fov = (2 * Math.atan((height * 0.5) / (camera.position.y - table.y)) * 180) / pi
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function pointer(event: PointerEvent) {
    if (!active || sim.moving || sim.score === 9) return
    cursor.set(table.x + sim.cue.x, table.y + table.radius, table.z + sim.cue.z).project(camera)
    const dx = event.clientX - (innerWidth * (1 + cursor.x)) / 2
    const dz = event.clientY - (innerHeight * (1 - cursor.y)) / 2
    if (dx * dx + dz * dz > 36) angle = Math.atan2(dz, dx)
  }
  function start(input: 'key' | 'pointer') {
    if (!active || sim.moving || sim.score === 9 || holding) return
    holding = input
    charge = 0.065
  }
  function release(input: 'key' | 'pointer') {
    if (!active || holding !== input) return
    sim.shoot(angle, charge)
    holding = null
    charge = 0
  }
  function cancel() {
    keys.clear()
    holding = null
    charge = 0
  }
  function close() {
    if (!active) return
    cancel()
    active = false
    stick.group.visible = false
    ui.hidden = true
    document.body.classList.remove('pool')
    exit()
  }
  function sync(newRack = false) {
    sim.balls.forEach((ball, i) => {
      const { mesh, group } = globes[i]
      group.visible = !ball.out
      if (newRack) mesh.rotation.set(-pi / 2, 0, 0)
      else {
        const dx = ball.x - group.position.x,
          dz = ball.z - group.position.z
        const travel = Math.hypot(dx, dz)
        if (travel > 0.00001) mesh.rotateOnWorldAxis(axis.set(dz, 0, -dx).normalize(), travel / table.radius)
      }
      group.position.set(ball.x, 0, ball.z)
    })
  }
  function rerack() {
    cancel()
    sim.reset()
    angle = 0
    sync(true)
    stick.group.visible = false
  }
  function open() {
    active = true
    document.body.classList.add('pool')
    ui.hidden = false
    orient()
    ui.focus({ preventScroll: true })
  }
  function update(dt: number, running: boolean) {
    root.visible = camera.position.distanceToSquared(root.position) < 29 ** 2
    if (!running) return false
    const dirty = sim.tick(dt)
    if (dirty) sync()
    if (!active) return dirty && root.visible
    const turn = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))
    if (!sim.moving) angle += turn * dt * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 0.106 : 1.18)
    if (holding) charge = Math.min(1, charge + dt * 0.891)
    stick.group.visible = !sim.moving && sim.score !== 9
    if (stick.group.visible) stick.update(sim.cue.x, sim.cue.z, angle, sim.aimLength(angle), charge)
    const count = sim.score + ' / 9'
    if (score.textContent !== count) score.textContent = count
    const info =
      sim.strokes +
      (sim.strokes === 1 ? ' shot' : ' shots') +
      '   ·   ' +
      sim.scratches +
      (sim.scratches === 1 ? ' scratch' : ' scratches')
    if (stats.textContent !== info) stats.textContent = info
    meter.style.transform = 'scaleX(' + charge + ')'
    reset.disabled = sim.moving
    const status = sim.moving
      ? 'In play'
      : sim.score === 9
        ? 'Table cleared'
        : holding
          ? 'Release to shoot'
          : 'Hold to shoot'
    if (feedback.textContent !== status) feedback.textContent = status
    return true
  }
  ui.addEventListener('pointermove', pointer)
  ui.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('button') || e.button !== 0) return
    ui.setPointerCapture(e.pointerId)
    ui.focus()
    pointer(e)
    start('pointer')
  })
  ui.addEventListener('pointerup', (e) => {
    if (e.button === 0) release('pointer')
  })
  ui.addEventListener('pointercancel', cancel)
  window.addEventListener('blur', cancel)
  window.addEventListener('keydown', (e) => {
    if (!active || e.metaKey || e.altKey || e.ctrlKey) return
    if (e.code === 'Escape') {
      e.preventDefault()
      return close()
    }
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
    if (e.repeat) return
    keys.add(e.code)
    if (e.code === 'Space') start('key')
  })
  window.addEventListener('keyup', (e) => {
    if (!active) return
    keys.delete(e.code)
    if (e.code === 'Space') release('key')
  })
  el('pool-close').onclick = close
  reset.onclick = () => {
    rerack()
    ui.focus()
  }
  rerack()
  return {
    open,
    orient,
    update,
    rerack,
    get active() {
      return active
    },
  }
}
