import * as C from 'cannon-es'
import { type Bounds, type LooseKind, type Site, rise } from '../campus/kit.ts'
import { stairs, halfWidth as W, halfDepth as D, pavement, pavementY } from '../campus/layout.ts'
import type { Point3 } from '../campus/navigation.ts'

export const shapes = {
  paper: { w: 0.114, h: 0.114, d: 0.114, mass: 0.029, bounce: 0.23, label: 'paper ball' },
  ball: { w: 0.235, h: 0.235, d: 0.235, mass: 0.52, bounce: 0.74, label: 'rubber ball' },
  mug: { w: 0.108, h: 0.124, d: 0.108, mass: 0.283, bounce: 0.14, label: 'cup' },
  cube: { w: 0.13, h: 0.13, d: 0.13, mass: 0.159, bounce: 0.32, label: 'desk cube' },
  cone: { w: 0.186, h: 0.267, d: 0.186, mass: 0.301, bounce: 0.21, label: 'marker cone' },
  parcel: { w: 0.391, h: 0.231, d: 0.281, mass: 1.04, bounce: 0.11, label: 'parcel' },
}
type Hit = { contact: C.ContactEquation }
export type CollisionSound = (kind: LooseKind, pos: Point3, energy: number) => void
export type Loose = Site<LooseKind>
const up = new C.Vec3(0, 1, 0)
const rail = new C.Vec3(1, 0, 0)
const box = (w: number, h: number, d: number) => new C.Box(new C.Vec3(w * 0.5, h * 0.5, d * 0.5))
const point = (v: Point3) => new C.Vec3(v.x, v.y, v.z)
function shape(kind: LooseKind) {
  const { w, h, d } = shapes[kind]
  if (kind === 'paper' || kind === 'ball') return new C.Sphere(w / 2)
  if (kind === 'mug') return new C.Cylinder(w * 0.5, w * 0.42, h, 10)
  if (kind === 'cone') return new C.Cylinder(0.026, 0.093, h, 8)
  return box(w, h, d)
}
function setHome(body: C.Body, site: Loose) {
  body.position.set(site.x, site.y + shapes[site.kind].h * 0.5 + 0.002, site.z)
  body.previousPosition.copy(body.position)
  body.interpolatedPosition.copy(body.position)
  body.quaternion.setFromAxisAngle(up, site.yaw)
  body.previousQuaternion.copy(body.quaternion)
  body.interpolatedQuaternion.copy(body.quaternion)
  body.angularVelocity.setZero()
  body.velocity.setZero()
  body.force.setZero()
  body.torque.setZero()
  body.aabbNeedsUpdate = true
  body.sleep()
}

// Static geometry is grouped into coarse sectors. This keeps Cannon's contact
// matrix small while the individual shapes retain their actual yaw and height.
function architecture(world: C.World, blocks: Bounds[]) {
  const sectors = new Map<string, C.Body>()
  const surface = new C.Material({ friction: 0.68, restitution: 1 })
  function add(x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0, rx = 0) {
    const bx = Math.round(x / 9) * 9,
      bz = Math.round(z / 9) * 9
    const id = bx + '/' + bz
    if (!sectors.has(id)) {
      const body = new C.Body({
        mass: 0,
        position: new C.Vec3(bx, 0, bz),
        material: surface,
        collisionFilterGroup: 2,
        collisionFilterMask: 1,
      })
      sectors.set(id, body)
    }
    const orientation = new C.Quaternion().setFromAxisAngle(rx ? rail : up, rx || yaw)
    sectors.get(id)!.addShape(box(w, h, d), new C.Vec3(x - bx, y, z - bz), orientation)
  }
  for (const b of blocks) {
    if (b.h < 0.02) continue
    add(b.x, b.y + b.h / 2, b.z, Math.max(0.047, b.w), b.h, Math.max(0.047, b.d), b.yaw)
  }
  add(0, -0.129, 0, W * 2, 0.28, D * 2)
  for (const side of [-1, 1]) {
    add(side * (W + pavement / 2), pavementY - 0.14, 0, pavement, 0.28, 2 * D)
    add(0, pavementY - 0.14, side * (D + pavement / 2), 2 * (W + pavement), 0.28, pavement)
  }
  function level2(x0: number, x1: number, z0: number, z1: number) {
    add((x0 + x1) / 2, rise - 0.129, (z0 + z1) / 2, x1 - x0, 0.28, z1 - z0)
  }
  const [center, left, right] = stairs
  level2(-W, W, -D, left.top)
  level2(-W, left.x - left.w * 0.5, left.top, left.foot)
  level2(left.x + left.w * 0.5, right.x - right.w * 0.5, left.top, left.foot)
  level2(right.x + right.w * 0.5, W, right.top, right.foot)
  level2(-W, W, left.foot, center.top)
  level2(-W, -center.w * 0.5, center.top, center.foot)
  level2(center.w * 0.5, W, center.top, center.foot)
  level2(-W, W, center.foot, D)
  for (const { top, foot, x, w } of stairs) {
    const len = foot - top
    add(x, rise * 0.5 - 0.028, (top + foot) * 0.5, w, 0.28, Math.hypot(rise, len), 0, Math.atan2(rise, len))
  }
  for (const body of sectors.values()) world.addBody(body)
}

export class Dynamics {
  readonly world = new C.World({ gravity: new C.Vec3(0, -9.81, 0), allowSleep: true })
  readonly bodies: C.Body[]
  readonly sites: Loose[]
  held = -1
  private clock = 0
  private accumulated = 0
  private resting = 0
  private goal = new C.Vec3()
  private delta = new C.Vec3()
  private grip = new C.Quaternion()
  private turn = new C.Quaternion()
  private rotation = new C.Quaternion()
  private spin = new C.Vec3()
  constructor(blocks: Bounds[], sites: Loose[], sound: CollisionSound = () => {}) {
    this.sites = sites
    this.world.broadphase.useBoundingBoxes = true
    this.world.defaultContactMaterial.friction = 0.45
    this.world.defaultContactMaterial.restitution = 0.21
    architecture(this.world, blocks)
    this.bodies = sites.map((site) => {
      const { kind } = site
      const data = shapes[kind]
      const body = new C.Body({
        mass: data.mass,
        material: new C.Material({ friction: kind === 'ball' ? 0.46 : 0.61, restitution: data.bounce }),
        shape: shape(kind),
        linearDamping: kind === 'paper' ? 0.49 : 0.14,
        angularDamping: kind === 'ball' ? 0.68 : 0.64,
        sleepTimeLimit: 0.68,
        sleepSpeedLimit: 0.093,
        collisionFilterGroup: 1,
        collisionFilterMask: 3,
      })
      this.world.addBody(body)
      setHome(body, site)
      let last = -1
      body.addEventListener('collide', ({ contact }: Hit) => {
        const energy = Math.abs(contact.getImpactVelocityAlongNormal())
        if (energy < 0.64 || this.clock - last < 0.085) return
        sound(kind, body.position, Math.min(1, energy / 4))
        last = this.clock
      })
      return body
    })
  }
  addPanel(bounds: Bounds) {
    const body = new C.Body({
      type: C.Body.KINEMATIC,
      collisionFilterGroup: 2,
      collisionFilterMask: 1,
      shape: box(bounds.w, bounds.h, bounds.d),
      material: new C.Material({ friction: 0.43, restitution: 0.81 }),
    })
    body.quaternion.setFromAxisAngle(up, bounds.yaw)
    body.position.set(bounds.x, bounds.y + bounds.h * 0.5, bounds.z)
    this.world.addBody(body)
    return (x: number, z: number) => {
      body.position.x = x
      body.position.z = z
      body.aabbNeedsUpdate = true
    }
  }
  reset() {
    this.held = -1
    this.accumulated = 0
    for (const [i, body] of this.bodies.entries()) setHome(body, this.sites[i])
  }
  take(id: number) {
    if (this.held !== -1 || !this.bodies[id]) return false
    this.held = id
    this.grip.copy(this.bodies[id].quaternion)
    this.bodies[id].wakeUp()
    this.goal.copy(this.bodies[id].position)
    return true
  }
  rotate(by: { x: number; y: number; z: number; w: number }) {
    if (this.held === -1) return false
    this.turn.set(by.x, by.y, by.z, by.w)
    this.turn.mult(this.grip, this.grip)
    this.grip.normalize()
    return true
  }
  private turnInHand(body: C.Body) {
    // Follow the short arc with a velocity motor. A wall can still prevent
    // a parcel from turning and contact impulses survive between substeps.
    body.quaternion.conjugate(this.turn)
    const q = this.grip.mult(this.turn, this.rotation)
    this.spin.set(q.x, q.y, q.z)
    const gain = Math.min(34, 8.9 / Math.max(0.001, this.spin.length()))
    this.spin.scale(q.w < 0 ? -gain : gain, this.spin)
    body.angularVelocity.lerp(this.spin, 0.32, body.angularVelocity)
  }
  release(toss?: Point3) {
    const body = this.bodies[this.held]
    if (!body) return false
    this.held = -1
    body.wakeUp()
    if (toss) {
      const speed = 5.2 / (1 + 0.45 * body.mass)
      body.velocity.copy(point(toss))
      body.velocity.normalize()
      body.velocity.scale(speed, body.velocity)
      body.angularVelocity.set(-3.7, 1.3, -2.1)
    } else body.velocity.scale(0.2, body.velocity)
    return true
  }
  tick(dt: number, hand: Point3, feet?: Point3) {
    this.clock += dt
    this.goal.copy(point(hand))
    let moving = this.held !== -1
    for (const [i, body] of this.bodies.entries()) {
      if (i === this.held) continue
      if (feet && Math.abs(feet.y + 0.17 - body.position.y) < 0.22) {
        const dx = body.position.x - feet.x,
          dz = body.position.z - feet.z
        const d = Math.hypot(dx, dz)
        const limit = 0.216 + shapes[this.sites[i].kind].w * 0.5
        if (d < limit && d > 0.002) {
          body.wakeUp()
          const force = ((limit - d) * 24) / d
          body.velocity.x += dx * force
          body.velocity.z += dz * force
        }
      }
      if (body.sleepState !== C.Body.SLEEPING) moving = true
    }
    if (!moving) {
      const rest = this.resting > 0
      this.resting = 0
      return rest
    }
    this.resting = 1
    const interval = 1 / 120
    this.accumulated += Math.min(0.1, dt)
    while (this.accumulated + 1e-10 >= interval) {
      const carried = this.bodies[this.held]
      if (carried) {
        carried.wakeUp()
        this.goal.vsub(carried.position, this.delta)
        if (this.delta.length() > 2.65) this.release()
        else {
          const spring = Math.min(15, 6.75 / Math.max(0.001, this.delta.length()))
          this.delta.scale(spring, this.delta)
          carried.velocity.lerp(this.delta, 0.37, carried.velocity)
          this.turnInHand(carried)
        }
      }
      this.world.step(interval)
      this.accumulated -= interval
    }
    for (const [i, body] of this.bodies.entries()) {
      if (body.sleepState === C.Body.SLEEPING) continue
      const { x, y, z } = body.position
      if (
        !Number.isFinite(x + y + z) ||
        y < -0.3 ||
        y > 11 ||
        Math.abs(x) > W + pavement ||
        Math.abs(z) > D + pavement
      ) {
        if (this.held === i) this.held = -1
        setHome(body, this.sites[i])
      }
    }
    return true
  }
}
