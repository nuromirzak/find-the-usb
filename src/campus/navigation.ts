import { type Bounds, type Floor, rise } from './kit.ts'
import {
  stairs,
  mainStairs,
  halfWidth,
  halfDepth,
  dividerX,
  beltSpeed,
  pavement,
  pavementY,
  outsideBuilding,
} from './layout.ts'

export type Point3 = { x: number; y: number; z: number }
export type Motion = { forward: number; right: number; crouch?: boolean; sprint?: boolean; jump?: boolean }
export const bodyRadius = 0.23
export const eyeLevel = 1.62
const strideHeight = 0.205
const cellSize = 3
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))

function belt(x: number, z: number) {
  const { top, foot } = mainStairs
  return z > top && z < foot && Math.abs(x) > dividerX[3] && Math.abs(x) < dividerX[4]
    ? Math.sign(x) * beltSpeed
    : 0
}
export function groundAt(x: number, z: number, hint: number) {
  for (const s of stairs) {
    if (Math.abs(x - s.x) > s.w * 0.5 || z < s.top || z > s.foot) continue
    const t = clamp((s.foot - z) / (s.foot - s.top), 0, 1)
    // Ease across risers so looking down a flight never shakes the camera.
    if (s === mainStairs && x > dividerX[2] && x < dividerX[3]) {
      const n = t * 15
      return (Math.floor(n) + Math.min(1, (n % 1) * 2)) * (rise / 15)
    }
    return t * rise
  }
  return hint >= rise / 2 ? rise : outsideBuilding(x, z) ? pavementY : 0
}
type Collider = Bounds & { c: number; s: number; top: number; halfW: number; halfD: number }
function distanceSq(x: number, z: number, b: Collider) {
  const dx = x - b.x,
    dz = z - b.z
  const u = Math.max(0, Math.abs(dx * b.c - dz * b.s) - b.halfW)
  const v = Math.max(0, Math.abs(dx * b.s + dz * b.c) - b.halfD)
  return u * u + v * v
}
function segmentIntersects(a: Point3, b: Point3, rect: Collider, margin: number) {
  const x = a.x - rect.x,
    z = a.z - rect.z
  const dx = b.x - a.x,
    dz = b.z - a.z,
    dy = b.y - a.y
  let near = 0.0001,
    far = 1 - margin / Math.max(0.01, Math.hypot(dx, dy, dz))
  const span = (origin: number, speed: number, half: number) => {
    if (Math.abs(speed) < 1e-8) return Math.abs(origin) <= half
    const u = (-half - origin) / speed,
      v = (half - origin) / speed
    near = Math.max(near, Math.min(u, v))
    far = Math.min(far, Math.max(u, v))
    return far >= near
  }
  return (
    span(a.y - rect.y - rect.h / 2, dy, rect.h / 2) &&
    span(x * rect.c - z * rect.s, dx * rect.c - dz * rect.s, rect.halfW) &&
    span(x * rect.s + z * rect.c, dx * rect.s + dz * rect.c, rect.halfD)
  )
}
const none: Collider[] = []
function key(ix: number, iz: number) {
  return (ix + 32) * 128 + iz + 32
}

export class CollisionWorld {
  readonly solids: Collider[]
  private cells = new Map<number, Collider[]>()
  constructor(bounds: Bounds[]) {
    this.solids = bounds.map((b) => ({
      ...b,
      c: Math.cos(b.yaw),
      s: Math.sin(b.yaw),
      top: b.y + b.h,
      halfW: b.w / 2,
      halfD: b.d / 2,
    }))
    for (const b of this.solids) this.index(b)
  }
  // The spatial index includes the entire travel of each retracting panel.
  // While it moves we update one collider in place, shared by all nearby cells.
  slidingBox(bounds: Bounds, excursion: number) {
    const { yaw, y, w, h, d } = bounds
    const b = { ...bounds, c: Math.cos(yaw), s: Math.sin(yaw), top: y + h, halfW: w / 2, halfD: d / 2 }
    this.index(b, excursion)
    return b
  }
  // Walking passers use this small mutable index. Re-register only after
  // leaving a 1 m neighbourhood, removing every reference to the old cell.
  roamingBox(bounds: Bounds) {
    const b = {
      ...bounds,
      c: Math.cos(bounds.yaw),
      s: Math.sin(bounds.yaw),
      top: bounds.y + bounds.h,
      halfW: bounds.w / 2,
      halfD: bounds.d / 2,
    }
    let centreX = Infinity,
      centreZ = Infinity
    const slots: Collider[][] = []
    return (x: number, z: number) => {
      b.x = x
      b.z = z
      if (Math.abs(x - centreX) < 1 && Math.abs(z - centreZ) < 1) return
      for (const slot of slots) {
        const index = slot.indexOf(b)
        if (index >= 0) slot.splice(index, 1)
      }
      slots.length = 0
      centreX = x
      centreZ = z
      if (Math.abs(x) <= halfWidth + pavement && Math.abs(z) <= halfDepth + pavement) this.index(b, 1, slots)
    }
  }
  private index(b: Collider, excursion = 0, slots?: Collider[][]) {
    const width = Math.abs(b.c) * b.halfW + Math.abs(b.s) * b.halfD + bodyRadius + 0.25 + excursion
    const depth = Math.abs(b.s) * b.halfW + Math.abs(b.c) * b.halfD + bodyRadius + 0.25 + excursion
    for (let i = Math.floor((b.x - width) / cellSize); i <= Math.floor((b.x + width) / cellSize); i++) {
      for (let j = Math.floor((b.z - depth) / cellSize); j <= Math.floor((b.z + depth) / cellSize); j++) {
        const id = key(i, j)
        const list = this.cells.get(id) ?? []
        if (!list.length) this.cells.set(id, list)
        list.push(b)
        slots?.push(list)
      }
    }
  }
  nearby(x: number, z: number) {
    return this.cells.get(key(Math.floor(x / cellSize), Math.floor(z / cellSize))) ?? none
  }
  free(x: number, y: number, z: number, radius = bodyRadius, height = 1.78) {
    const extra = y < rise / 2 ? pavement : 0
    if (Math.abs(x) + radius > halfWidth + extra || Math.abs(z) + radius > halfDepth + extra) return false
    for (const b of this.nearby(x, z)) {
      if (b.y >= y + height - 0.001 || b.top <= y + 0.001) continue
      if (distanceSq(x, z, b) < radius * radius - 1e-8) return false
    }
    return true
  }
  soundShadow(a: Point3, b: Point3) {
    // Sample three closely spaced paths. An opening at the edge of a
    // partition lets high frequencies return gradually as a door slides.
    const dx = b.x - a.x,
      dz = b.z - a.z
    const range = Math.hypot(dx, dz)
    if (range < 0.25) return 0
    const width = Math.min(0.29, range * 0.112) / range
    const at = (p: Point3, side: number) => ({
      x: p.x + dz * side * width,
      y: p.y,
      z: p.z - dx * side * width,
    })
    let blocked = this.obstructed(a, b, 0.09, 1.91) ? 0.5 : 0
    for (const side of [-1, 1]) if (this.obstructed(at(a, side), at(b, side), 0.09, 1.91)) blocked += 0.25
    return blocked
  }
  obstructed(a: Point3, b: Point3, margin = 0.025, minHeight = 0) {
    const dx = b.x - a.x,
      dz = b.z - a.z
    const n = Math.ceil(Math.hypot(dx, dz) / 1.15) || 1
    let previous = none
    for (let i = 0; i <= n; i++) {
      const candidates = this.nearby(a.x + (dx * i) / n, a.z + (dz * i) / n)
      if (candidates === previous) continue
      previous = candidates
      for (const box of candidates)
        if (box.h >= minHeight && segmentIntersects(a, b, box, margin)) return true
    }
    return false
  }
  // Push horizontally against the closest point on each oriented rectangle.
  // Small simulation steps and a second sweep make seams and corners stable.
  resolve(p: Point3, height: number, step: number) {
    const r = bodyRadius
    for (let k = 0; k < 3; k++) {
      let pushed = false
      for (const b of this.nearby(p.x, p.z)) {
        if (b.y >= p.y + height || b.top <= p.y + step + 0.0001) continue
        const dx = p.x - b.x,
          dz = p.z - b.z
        const lx = dx * b.c - dz * b.s,
          lz = dx * b.s + dz * b.c
        const ux = lx - clamp(lx, -b.halfW, b.halfW),
          uz = lz - clamp(lz, -b.halfD, b.halfD)
        const sq = ux * ux + uz * uz
        if (sq >= r * r || sq < 1e-13) continue
        const scale = (r + 0.000001) / Math.sqrt(sq) - 1
        p.x += (ux * b.c + uz * b.s) * scale
        p.z += (uz * b.c - ux * b.s) * scale
        pushed = true
      }
      if (!pushed) break
    }
    const extra = p.y < rise / 2 ? pavement : 0
    p.x = clamp(p.x, -halfWidth - extra + r, halfWidth + extra - r)
    p.z = clamp(p.z, -halfDepth - extra + r, halfDepth + extra - r)
  }
  base(x: number, z: number, y: number, step: number, ground: number, radius = bodyRadius) {
    let support = ground
    for (const b of this.nearby(x, z)) {
      if (b.top <= support || b.top > y + step + 0.0001) continue
      if (distanceSq(x, z, b) < radius ** 2 - 0.000001) support = b.top
    }
    return support
  }
}
export class Walker implements Point3 {
  readonly world: CollisionWorld
  x = 0
  y = 0
  z = 0
  yaw = 0
  pitch = 0
  vx = 0
  vz = 0
  vy = 0
  grounded = true
  crouched = false
  walking = false
  speed = 0
  travel = 0
  bob = 0
  landed = 0
  private jumped = false
  private support = 0
  private eyeOffset = eyeLevel
  private bounce = 0
  constructor(world: CollisionWorld) {
    this.world = world
  }
  get eye() {
    return this.y + this.eyeOffset + this.bounce
  }
  get level(): Floor {
    return this.support > rise / 2 ? 1 : 0
  }
  get onStairs() {
    return this.support > 0.001 && this.support < rise - 0.001
  }
  get onBelt() {
    return belt(this.x, this.z) !== 0
  }
  place(x: number, y: number, z: number, yaw = 0, pitch = 0, crouch = false) {
    this.x = x
    this.y = this.support = groundAt(x, z, y)
    this.z = z
    this.yaw = yaw
    this.pitch = pitch
    this.travel = this.bob = this.bounce = this.vx = this.vy = this.vz = this.speed = 0
    this.eyeOffset = crouch ? 0.997 : eyeLevel
    this.crouched = crouch
    this.walking = this.jumped = false
    this.grounded = true
  }
  look(dx: number, dy: number) {
    this.yaw = (this.yaw - dx) % (Math.PI * 2)
    this.pitch = clamp(this.pitch - dy, -1.535, 1.535)
  }
  update(dt: number, keys: Motion, movement = 1) {
    this.landed = 0
    const n = Math.ceil(dt * 120)
    for (let j = 0; j < n; j++) this.tick(dt / n, keys, movement)
  }
  private tick(dt: number, keys: Motion, movement: number) {
    const oldX = this.x,
      oldZ = this.z,
      oldY = this.y
    const under = this.crouched && !this.world.free(oldX, oldY, oldZ)
    this.crouched = !!keys.crouch || under
    const height = this.crouched ? 1.1 : 1.78
    const velocity = (this.crouched ? 1.52 : keys.sprint ? 5.28 : 2.81) * movement
    const { forward: f, right: r } = keys
    const rate = velocity / Math.max(1, Math.hypot(f, r))
    const ux = Math.cos(this.yaw),
      uz = Math.sin(this.yaw)
    const blend = 1 - Math.exp(-dt * (this.grounded ? 16 : 4))
    this.vx += ((r * ux - f * uz) * rate - this.vx) * blend
    this.vz += ((-f * ux - r * uz) * rate - this.vz) * blend
    if (keys.jump && !this.jumped && this.grounded && !this.crouched) {
      this.vy = 3.65
      this.grounded = false
    }
    this.jumped = !!keys.jump
    const lift = this.grounded ? belt(oldX, oldZ) : 0
    this.x += dt * this.vx
    this.z += dt * (this.vz + lift)
    const step = this.grounded ? strideHeight : 0
    this.world.resolve(this, height, step)
    const level = groundAt(this.x, this.z, this.support)
    if (Math.abs(level - this.support) > 0.4) {
      this.x = oldX
      this.z = oldZ
    } else this.support = level
    const floor = this.world.base(this.x, this.z, oldY, step, this.support)
    this.vy -= dt * 10.7
    let y = this.y + this.vy * dt
    if (y <= floor || (this.grounded && floor >= oldY - strideHeight)) {
      if (!this.grounded && this.vy < -1.45) this.landed = -this.vy
      this.grounded = true
      this.vy = 0
      y = floor
    } else this.grounded = false
    if (y > oldY && !this.world.free(this.x, y, this.z, bodyRadius - 0.002, height)) {
      y = oldY
      this.vy = 0
    }
    this.y = y
    const moved = Math.hypot(this.x - oldX, this.z - oldZ - dt * lift)
    this.speed = moved / dt
    this.walking = this.grounded && this.speed > 0.22
    if (this.walking) this.travel += moved
    this.bob += ((this.walking ? Math.min(1, this.speed / 3) : 0) - this.bob) * (1 - Math.exp(-dt * 12))
    const now = this.crouched ? 0.997 : eyeLevel
    this.eyeOffset += (now - this.eyeOffset) * (1 - Math.exp(-dt * 15))
    // Dampen sudden steps separately from the capsule. Delay the camera just
    // enough to keep a step onto a threshold from feeling like a teleport.
    if (this.grounded) this.bounce -= clamp(y - oldY, -0.14, 0.14)
    this.bounce = clamp(this.bounce * Math.exp(-dt * 15), -0.095, 0.095)
  }
}
