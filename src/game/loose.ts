import * as T from 'three'
import { coffee, mug } from './coffee'
import { box, part, print, batch, shade, disk } from '../objects'
import { painted, sequence } from '../materials'
import type { Drawing, LooseKind } from '../campus/kit'
import { groundAt, type CollisionWorld, type Walker } from '../campus/navigation'
import { Dynamics, shapes, type CollisionSound } from './dynamics'
import { reach } from './interact'

const pi = Math.PI
const ink = 0x21252b
function parcel(g: T.Group) {
  const golden = 0xb98f66
  box(g, golden, 0, 0, 0, 0.391, 0.23, 0.28, 0.007)
  box(g, 0x86644b, 0, 0.1152, 0, 0.39, 0.002, 0.004)
  box(g, 0xaa7c4c, 0, 0.116, 0, 0.39, 0.002, 0.044)
  for (const side of [-1, 1]) {
    box(g, 0x976744, side * 0.196, 0.035, 0, 0.002, 0.162, 0.044)
    box(g, 0xad7a51, 0, side * 0.097, -0.1402, 0.39, 0.028, 0.002)
  }
  const decal = painted(512, 356, (c) => {
    c.fillStyle = '#f7f1e1'
    c.fillRect(0, 0, 512, 356)
    c.fillStyle = '#1a1d24'
    c.font = 'bold 81px DM,Arial'
    c.fillText('FRAGILE', 26, 99)
    c.font = 'bold 34px DM,Arial'
    c.fillText('ALMATY   /   SIDE UP', 28, 163)
    const rnd = sequence(56)
    for (let i = 0; i < 65; i++) c.fillRect(32 + 7 * i, 216, 1 + rnd() * 5, 93)
  })
  print(g, decal, -0.071, 0.118, 0.049, 0.159, 0.111, true)
  print(g, decal, 0.102, 0.011, 0.1406, 0.139, 0.096)
}
function texturedBall(g: T.Group) {
  const map = painted(1024, 512, (c) => {
    c.fillStyle = '#b85322'
    c.fillRect(0, 0, 1024, 512)
    const rnd = sequence(29)
    for (let i = 0; i < 36000; i++) {
      c.fillStyle = rnd() > 0.5 ? '#783a2245' : '#feb27565'
      c.fillRect(rnd() * 1024, rnd() * 512, 2, 2)
    }
    c.strokeStyle = '#231f20'
    c.lineWidth = 7
    for (let j = 0; j < 4; j++) {
      c.beginPath()
      c.moveTo(j * 256, 0)
      c.lineTo(j * 256, 512)
      c.stroke()
    }
    for (const side of [-1, 1]) {
      c.beginPath()
      for (let i = 0; i <= 1024; i += 4) c.lineTo(i, 256 + side * (86 + 49 * Math.sin((i * pi) / 256)))
      c.stroke()
    }
    c.fillStyle = '#201d1a'
    c.fillRect(0, 252, 1024, 7)
    c.font = 'bold 35px Barlow,sans-serif'
    c.fillText('PLAY', 352, 220)
  })
  g.add(
    new T.Mesh(new T.SphereGeometry(0.1175, 28, 16), new T.MeshStandardMaterial({ map, roughness: 0.78 })),
  )
}
function cube(g: T.Group) {
  box(g, 0x24333e, 0, 0, 0, 0.129, 0.129, 0.129, 0.009)
  const colors = [0x5ba599, 0xdd7334, 0xecc146, 0x9385bc, 0xf9f1dd, 0xbe533a]
  for (let i = 0; i < 6; i++) {
    const face = part(g)
    if (i < 4) face.rotation.y = (i * pi) / 2
    else face.rotation.x = i === 4 ? -pi / 2 : pi / 2
    box(face, colors[i], 0, 0, 0.063, 0.104, 0.104, 0.005, 0.002)
    for (let j = 0; j <= i; j++) {
      const p = (2 * pi * j) / (i + 1)
      const r = i ? 0.031 : 0
      disk(face, ink, r * Math.cos(p), r * Math.sin(p), 0.066, 0.007, 0.003).rotation.x = pi / 2
    }
  }
}
function paper(g: T.Group) {
  const geometry = new T.IcosahedronGeometry(0.055, 1)
  const vertices = geometry.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      y = vertices.getY(i),
      z = vertices.getZ(i)
    const amp = 0.94 + 0.18 * Math.sin(175 * x + y * 197 + 253 * z)
    vertices.setXYZ(i, x * amp, y * amp, z * amp)
  }
  geometry.computeVertexNormals()
  g.add(
    new T.Mesh(geometry, new T.MeshStandardMaterial({ color: 0xfefaf0, roughness: 0.91, flatShading: true })),
  )
}
function cone(g: T.Group) {
  const orange = 0xd65323
  box(g, orange, 0, -0.124, 0, 0.18, 0.018, 0.18, 0.007)
  disk(g, orange, 0, 0.004, 0, 0.026, 0.245, 0.085)
  disk(g, 0xf5ebc9, 0, 0.046, 0, 0.04, 0.046, 0.052)
  disk(g, 0x5e301b, 0, 0.128, 0, 0.019, 0.004)
}
function model(kind: LooseKind) {
  const root = new T.Group()
  const makers = { paper, mug, ball: texturedBall, cube, parcel, cone }
  makers[kind](root)
  if (kind !== 'ball' && kind !== 'paper') batch(root, new Set())
  root.traverse((node) => {
    if (node instanceof T.Mesh) {
      node.castShadow = true
      node.receiveShadow = true
    }
  })
  return root
}
export function movable(
  scene: T.Scene,
  drawings: Drawing[],
  world: CollisionWorld,
  sound: CollisionSound,
  spill: (point: T.Vector3) => void = () => {},
) {
  const sites = drawings.flatMap((d) => d.loose)
  const sim = new Dynamics(
    drawings.flatMap((d) => d.blocks),
    sites,
    sound,
  )
  const prototypes = new Map<LooseKind, T.Group>()
  const objects = sites.map((site) => {
    if (!prototypes.has(site.kind)) prototypes.set(site.kind, model(site.kind))
    const mesh = prototypes.get(site.kind)!.clone()
    scene.add(mesh)
    const shadow = shade(scene, site.x, site.y + 0.005, site.z, 1, 1)
    return { mesh, shadow }
  })
  const cups = coffee(
    scene,
    sim,
    objects.map((p) => p.mesh),
    world,
    spill,
  )
  const hand = new T.Vector3()
  const turnAxis = new T.Vector3()
  const turn = new T.Quaternion()
  let distance = 0.73
  let desired = 0.73
  function aimDistance(delta: number) {
    if (sim.held === -1) return false
    desired = T.MathUtils.clamp(desired + delta, 0.39, 1.54)
    return true
  }
  function rotate(camera: T.Camera, dx: number, dy: number) {
    if (sim.held === -1) return false
    const arc = Math.hypot(dx, dy)
    if (!arc) return true
    turnAxis.set(dy, dx, 0).normalize().applyQuaternion(camera.quaternion)
    turn.setFromAxisAngle(turnAxis, Math.min(Math.PI * 0.9, arc * 3.3))
    return sim.rotate(turn)
  }
  const ray = new T.Ray()
  const sphere = new T.Sphere()
  const hit = new T.Vector3()
  function reset() {
    sim.reset()
    cups.reset()
    desired = distance = 0.73
    update(null, 0, null, true)
  }
  function update(
    camera: T.PerspectiveCamera | null,
    dt: number,
    player: Walker | null,
    force = false,
    inspect = 0,
  ) {
    if (sim.held === -1) desired = distance = 0.73
    if (camera && sim.held !== -1) {
      const width = shapes[sites[sim.held].kind].w
      const reach = Math.max(desired - 0.22 * inspect, width * 1.78, 0.315)
      distance += (reach - distance) * (1 - Math.exp(-dt * 12))
      const offset = 1 - inspect
      hand
        .set(0.215 * offset, -0.178 * offset, -distance)
        .applyQuaternion(camera.quaternion)
        .add(camera.position)
    }
    const active = sim.tick(dt, hand, player ?? undefined)
    for (let i = 0; i < objects.length; i++) {
      const b = sim.bodies[i],
        { mesh, shadow } = objects[i]
      const x = b.position.x,
        y = b.position.y,
        z = b.position.z
      mesh.visible = shadow.visible = !camera || camera.position.distanceToSquared(b.position) < 24 ** 2
      if (!active && !force) continue
      mesh.position.set(x, y, z)
      mesh.quaternion.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w)
      const { w, d } = shapes[sites[i].kind]
      const floor = world.base(x, z, y, 0, groundAt(x, z, y))
      shadow.position.set(x, floor + 0.022, z)
      const amount = 1 - Math.min(1, Math.max(0, y - floor - 0.13) * 2)
      shadow.scale.set(2.16 * w * amount, 2.16 * d * amount, 1)
    }
    cups.update(dt)
    return active
  }
  function aim(camera: T.PerspectiveCamera) {
    if (sim.held !== -1) return null
    ray.origin.copy(camera.position)
    camera.getWorldDirection(ray.direction)
    let best: { id: number; distance: number; label: string } | null = null
    for (const [index, body] of sim.bodies.entries()) {
      const { w, label } = shapes[sites[index].kind]
      sphere.center.copy(body.position)
      sphere.radius = w * 0.53 + 0.038
      if (!ray.intersectSphere(sphere, hit)) continue
      const distance = hit.distanceTo(camera.position)
      if (
        distance > reach ||
        (best && best.distance < distance) ||
        world.obstructed(camera.position, hit, 0.009)
      )
        continue
      best = { id: index, distance, label: 'Pick up ' + label }
    }
    return best
  }
  function release(camera: T.PerspectiveCamera, toss: boolean) {
    return sim.release(toss ? camera.getWorldDirection(hand) : undefined)
  }
  reset()
  return { aim, reset, sim, release, update, aimDistance, rotate }
}
