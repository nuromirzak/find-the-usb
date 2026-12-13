import * as T from 'three'
import { disk, hoop } from '../objects'
import { painted } from '../materials'
import { groundAt, type CollisionWorld } from '../campus/navigation'
import { randomSource } from '../campus/kit'
import { Coffee, edge, rim, brim } from './liquid'
import type { Dynamics } from './dynamics'

const tau = Math.PI * 2,
  segments = 40
export function mug(g: T.Group) {
  const shape = [
    [0, -0.059],
    [0.033, -0.059],
    [0.034, -0.062],
    [0.04, -0.062],
    [0.045, -0.058],
    [0.054, 0.056],
    [0.053, 0.059],
    [0.049, 0.059],
    [0.04, -0.048],
    [0.036, -0.053],
    [0, -0.053],
  ].map(([r, y]) => new T.Vector2(r, y))
  const yellow = 0xecaf43
  const glaze = new T.MeshStandardMaterial({ color: yellow, roughness: 0.24 })
  g.add(new T.Mesh(new T.LatheGeometry(shape, 48), glaze))
  hoop(g, 0xffdf90, 0, 0.058, 0, 0.0516, 0.0029)
  const handle = new T.Mesh(new T.TorusGeometry(0.034, 0.0081, 12, 32, Math.PI), glaze)
  handle.rotation.z = -Math.PI / 2 - 0.075
  handle.position.set(0.05, 0.002, 0)
  g.add(handle)
  const mark = painted(512, 360, (c) => {
    c.fillStyle = '#123c38'
    c.beginPath()
    c.roundRect(12, 10, 488, 340, 83)
    c.fill()
    c.strokeStyle = '#ffe89e'
    c.lineWidth = 11
    c.lineJoin = 'round'
    c.beginPath()
    c.moveTo(115, 140)
    c.lineTo(205, 49)
    c.lineTo(310, 140)
    c.moveTo(235, 129)
    c.lineTo(300, 66)
    c.lineTo(396, 140)
    c.stroke()
    c.fillStyle = '#fff2d3'
    c.textAlign = 'center'
    c.font = '800 106px Barlow,Arial'
    c.fillText('ROAST', 256, 246, 352)
    c.font = '700 36px DM,Arial'
    c.fillText('A L M A T Y', 256, 303)
  })
  const label = new T.MeshStandardMaterial({ map: mark, alphaTest: 0.54, roughness: 0.34 })
  for (const phi of [0, Math.PI]) {
    const patch = new T.Mesh(
      new T.CylinderGeometry(0.0529, 0.0476, 0.068, 28, 1, true, phi - 0.944, 1.888),
      label,
    )
    patch.position.y = 0.002
    g.add(patch)
  }
  disk(g, 0xe7bc68, 0, -0.0596, 0, 0.031, 0.001)
}

function brew() {
  const random = randomSource(22456)
  const foam = painted(256, 256, (ctx) => {
    const g = ctx.createRadialGradient(119, 121, 3, 128, 128, 127)
    g.addColorStop(0, '#522709')
    g.addColorStop(0.73, '#8e4f18')
    g.addColorStop(0.96, '#cd8743')
    g.addColorStop(1, '#f0b070')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 510; i++) {
      const a = random() * tau,
        d = 115 - random() ** 3 * 99
      ctx.fillStyle = random() < 0.7 ? '#ffd48482' : '#71380c70'
      ctx.beginPath()
      ctx.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 0.31 + random() ** 2 * 2, 0, tau)
      ctx.fill()
    }
    ctx.lineWidth = 4
    ctx.strokeStyle = '#eabc7b'
    ctx.beginPath()
    ctx.bezierCurveTo(12, 166, 192, 189, 192, 117)
    ctx.bezierCurveTo(191, 66, 90, 69, 97, 119)
    ctx.bezierCurveTo(97, 142, 149, 141, 143, 120)
    ctx.stroke()
  })
  return new T.MeshStandardMaterial({ map: foam, roughness: 0.17, metalness: 0.1, side: T.DoubleSide })
}
function liquid(parent: T.Group, mat: T.Material) {
  const geometry = new T.BufferGeometry()
  const coords = new T.BufferAttribute(new Float32Array(segments * 3), 3)
  coords.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', coords)
  const uv = new T.BufferAttribute(new Float32Array(segments * 2), 2)
  const angle: T.Vector2[] = []
  const indices = []
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * tau
    angle.push(new T.Vector2(Math.sin(a), Math.cos(a)))
    uv.setXY(i, 0.5 + 0.5 * Math.sin(a), 0.5 + 0.5 * Math.cos(a))
    if (i >= 2) indices.push(0, i - 1, i)
  }
  geometry.setIndex(indices)
  geometry.setAttribute('uv', uv)
  const surface = new T.Mesh(geometry, mat)
  surface.frustumCulled = false
  surface.receiveShadow = true
  parent.add(surface)
  const fluid = new Coffee(),
    point = new T.Vector3(),
    previous = new T.Vector3()
  function draw(n: T.Vector3) {
    surface.visible = fluid.fill > 0 && n.y > 0.395
    if (!surface.visible || previous.distanceToSquared(n) < 1e-8) return
    previous.copy(n)
    const level = fluid.height(n)
    for (let i = 0; i < segments; i++) {
      edge(n, angle[i].x, angle[i].y, level, point)
      coords.setXYZ(i, point.x, point.y, point.z)
    }
    coords.needsUpdate = true
    geometry.computeVertexNormals()
  }
  return {
    draw,
    fluid,
    reset() {
      fluid.reset()
      previous.set(0, 0, 0)
    },
  }
}
function splashTexture() {
  const rand = randomSource(39614)
  return painted(128, 128, (c) => {
    c.fillStyle = '#ffffff'
    for (let i = 0; i < 14; i++) {
      const a = rand() * tau,
        r = rand() * 29
      c.beginPath()
      c.arc(64 + r * Math.cos(a), 64 + r * Math.sin(a), i ? rand() * 27 : 38, 0, tau)
      c.fill()
    }
    for (let j = 0; j < 12; j++) {
      const a = rand() * tau,
        r = 46 + rand() * 14
      c.beginPath()
      c.arc(64 + r * Math.cos(a), 64 + r * Math.sin(a), rand() * 4, 0, tau)
      c.fill()
    }
  })
}
export function coffee(
  scene: T.Scene,
  sim: Dynamics,
  meshes: T.Group[],
  world: CollisionWorld,
  spill: (x: T.Vector3) => void,
) {
  const material = brew()
  const mugs = sim.sites.flatMap((p, i) =>
    p.kind === 'mug' ? [{ ...liquid(meshes[i], material), body: sim.bodies[i], mesh: meshes[i] }] : [],
  )
  const limit = Math.max(48, mugs.length * 48)
  const beads = new T.InstancedMesh(
    new T.SphereGeometry(0.0058, 7, 5),
    new T.MeshStandardMaterial({ color: 0x9f5117, roughness: 0.15 }),
    limit,
  )
  const stain = new T.MeshStandardMaterial({
    map: splashTexture(),
    color: 0x632909,
    transparent: true,
    roughness: 0.14,
    opacity: 0.64,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const marks = new T.InstancedMesh(new T.PlaneGeometry(), stain, limit)
  for (const s of [beads, marks]) {
    s.instanceMatrix.setUsage(T.DynamicDrawUsage)
    s.frustumCulled = false
    s.count = 0
    scene.add(s)
  }
  const q = new T.Quaternion(),
    normal = new T.Vector3(),
    spout = new T.Vector3()
  const drop = new T.Object3D()
  const falling: { point: T.Vector3; v: T.Vector3 }[] = []
  let random = randomSource(832),
    cooldown = 0
  function reset() {
    random = randomSource(832)
    cooldown = 0
    falling.length = 0
    marks.count = beads.count = 0
    for (const m of mugs) m.reset()
  }
  function update(dt: number) {
    cooldown -= dt
    for (const m of mugs) {
      normal.set(0, 1, 0).applyQuaternion(q.copy(m.mesh.quaternion).invert())
      const count = m.fluid.pour(normal.y, dt)
      m.draw(normal)
      if (!count) continue
      spout.set(-normal.x, 0, -normal.z).normalize().multiplyScalar(brim)
      spout.y = rim
      spout.applyQuaternion(m.mesh.quaternion)
      const { x, y, z } = m.body.velocity
      for (let j = 0; j < count; j++) {
        const point = m.mesh.position.clone().add(spout)
        const v = new T.Vector3(x + (random() - 0.5) * 0.54, y + random() * 0.24, z + (random() - 0.5) * 0.54)
        v.addScaledVector(spout, 5.7 + random() * 3.6)
        point.addScaledVector(v, random() * dt)
        falling.push({ point, v })
      }
    }
    if (beads.count === 0 && falling.length === 0) return
    beads.count = 0
    for (let i = falling.length - 1; i >= 0; i--) {
      const { point: p, v } = falling[i]
      let hit = false
      const steps = Math.max(1, Math.ceil(dt * 90))
      for (let s = 0; s < steps; s++) {
        const y = p.y
        const step = dt / steps
        v.y -= step * 9.81
        p.addScaledVector(v, step)
        const support = world.base(p.x, p.z, y, 0.012, groundAt(p.x, p.z, y), 0.002)
        if (p.y <= support) {
          p.y = support + 0.016
          hit = true
          break
        }
      }
      if (hit) {
        falling.splice(i, 1)
        if (cooldown <= 0) {
          spill(p)
          cooldown = 0.145
        }
        if (marks.count >= limit) continue
        drop.position.copy(p)
        drop.rotation.set(-Math.PI / 2, 0, random() * tau)
        const size = 0.026 + 0.132 * random() ** 2
        drop.scale.set(size, size * (0.57 + random() * 0.4), 1)
        drop.updateMatrix()
        marks.setMatrixAt(marks.count++, drop.matrix)
        marks.instanceMatrix.needsUpdate = true
      } else {
        drop.position.copy(p)
        drop.scale.set(0.77, 1 + 0.34 * v.length(), 0.77)
        drop.quaternion.setFromUnitVectors(normal.set(0, 1, 0), spout.copy(v).normalize())
        drop.updateMatrix()
        beads.setMatrixAt(beads.count++, drop.matrix)
      }
    }
    beads.instanceMatrix.needsUpdate = true
  }
  return { reset, update }
}
