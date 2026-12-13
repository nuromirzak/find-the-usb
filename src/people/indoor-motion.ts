import { groundAt, type CollisionWorld, type Point3 } from '../campus/navigation.ts'
import type { Route } from './indoor-paths.ts'

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
const toward = (x: number, to: number, limit: number) => x + clamp(to - x, -limit, limit)
const angle = (d: number) => Math.atan2(Math.sin(d), Math.cos(d))
const margins = [0.83, 0.75, 0.68, 0.61]
const passingDistance = 0.565

// These walkers query the collision world, but never add to it. A resident
// cannot obstruct a ray, trap the player, or shift a small piece of evidence.
export class Walker {
  readonly route: Route
  readonly y: number
  private world?: CollisionWorld
  x = 0
  z = 0
  yaw = 0
  pivot = 0
  distance = 0
  walking = 0
  gaze = 0
  focus = 0
  wait = 0

  private cx = 0
  private cz = 0
  private next = 1
  private dir = 1
  private speed = 0
  private side = 0
  private lastX = Infinity
  private lastZ = Infinity
  private closing = 0
  private visits = 0

  constructor(route: Route, world?: CollisionWorld) {
    this.route = route
    this.world = world
    this.y = route.y
    const path = route.via
    const lengths = path.slice(1).map(([x, z], i) => Math.hypot(x - path[i][0], z - path[i][1]))
    let s = route.start * lengths.reduce((a, b) => a + b, 0)
    while (this.next < lengths.length && s >= lengths[this.next - 1]) {
      s -= lengths[this.next - 1]
      this.next++
    }
    const [a, b] = path[this.next - 1]
    const [x, z] = path[this.next]
    this.x = this.cx = a + ((x - a) * s) / lengths[this.next - 1]
    this.z = this.cz = b + ((z - b) * s) / lengths[this.next - 1]
    this.yaw = Math.atan2(x - a, z - b)
  }

  private clear(x: number, z: number) {
    return (
      Math.abs(groundAt(x, z, this.y) - this.y) < 0.001 &&
      (this.world?.free(x, this.y + 0.002, z, 0.348, 1.89) ?? true)
    )
  }

  // Check room on both sides at the meeting point. Keep the chosen side until
  // the player has passed, so small changes in their path cannot cause a dance.
  private room(x: number, z: number, tx: number, tz: number, across: number) {
    const preferred = across > 0 ? -1 : 1
    for (const direction of [preferred, -preferred]) {
      for (const gap of margins) {
        const shift = gap * direction
        const a = x + tz * shift,
          b = z - tx * shift
        if (Math.abs(shift - across) < passingDistance) continue
        if (
          this.clear(a, b) &&
          this.clear(a - 0.23 * tx, b - 0.23 * tz) &&
          this.clear(a + 0.23 * tx, b + 0.23 * tz)
        )
          return shift
      }
    }
    return 0
  }

  private tick(dt: number, eye: Point3, sameFloor: boolean) {
    const { via, pace, look } = this.route
    const [gx, gz] = via[this.next]
    const length = Math.hypot(gx - this.cx, gz - this.cz)
    const tx = (gx - this.cx) / length,
      tz = (gz - this.cz) / length
    const dx = eye.x - this.cx,
      dz = eye.z - this.cz
    const along = dx * tx + dz * tz
    const across = dx * tz - dz * tx
    const near = sameFloor && Math.abs(across) < 1.16 && along > -1.07 && along < 2.46 + this.closing * 0.37
    if (!near) this.side = 0
    else if (
      (!this.side && Math.abs(across) < 0.877) ||
      (this.side && Math.abs(across - this.side) < passingDistance)
    ) {
      const intercept = clamp(along, 0, length)
      this.side = this.room(this.cx + tx * intercept, this.cz + tz * intercept, tx, tz, across)
    }

    this.wait = Math.max(0, this.wait - dt)
    const pause = this.wait > 0.45
    const [lookX, lookZ] = look[this.next === 1 ? 0 : 1]
    const heading = pause ? Math.atan2(lookX - this.cx, lookZ - this.cz) : Math.atan2(tx, tz)
    const turn = angle(heading - this.yaw)
    this.yaw += clamp(turn, -3.35 * dt, 3.35 * dt)
    const terminal = this.next === 0 || this.next === via.length - 1
    const cruise = pace * Math.max(0.16, Math.cos(turn))
    const speed = this.wait > 0 ? 0 : Math.min(cruise, Math.sqrt(3.26 * length + (terminal ? 0 : 0.46)))
    this.speed = toward(this.speed, speed, 2.54 * dt)
    let forward = Math.min(length, this.speed * dt)

    // World-space offsets keep the pedestrian continuous around corners.
    const ox = this.x - this.cx,
      oz = this.z - this.cz
    const sx = tz * this.side - ox,
      sz = -tx * this.side - oz
    const n = Math.hypot(sx, sz)
    const blend = n > 0 ? Math.min(1, (dt * (this.side ? 1.36 + 0.094 * this.closing : 0.91)) / n) : 0
    let sideX = ox + sx * blend,
      sideZ = oz + sz * blend
    const oldGap = Math.hypot(eye.x - this.x, eye.z - this.z)
    // Walk around the player's clearance circle rather than stopping square
    // at the tangent when a turn would cut across their position.
    const awayX = tx * forward + sideX - dx,
      awayZ = tz * forward + sideZ - dz
    const nextGap = Math.hypot(awayX, awayZ)
    if (sameFloor && nextGap < passingDistance && nextGap < oldGap) {
      const stretch =
        (Math.min(passingDistance + dt * 0.24, oldGap + dt * 0.4) - nextGap) / Math.max(0.001, nextGap)
      sideX += awayX * stretch
      sideZ += awayZ * stretch
    }
    const x = this.cx + tx * forward,
      z = this.cz + tz * forward
    let clear = this.clear(x + sideX, z + sideZ)
    if (!clear) {
      // A detour may taper at a corner or alongside a sliding door. Ease
      // towards the checked centreline while the forward movement slows.
      const off = Math.hypot(ox, oz)
      const retreat = off > 0 ? Math.max(0, 1 - (dt * 1.65) / off) : 0
      sideX = ox * retreat
      sideZ = oz * retreat
      clear = this.clear(x + sideX, z + sideZ)
      if (!clear) {
        forward = 0
        clear = this.clear(this.cx + sideX, this.cz + sideZ)
      }
    }
    const cx = this.cx + tx * forward,
      cz = this.cz + tz * forward
    const px = cx + sideX,
      pz = cz + sideZ
    const gap = Math.hypot(eye.x - px, eye.z - pz)
    const away = !sameFloor || gap >= passingDistance || gap > oldGap
    const travel =
      away && clear && sideX * sideX + sideZ * sideZ < 1.1 * 1.1 ? Math.hypot(px - this.x, pz - this.z) : 0
    // Lead a sidestep with the torso instead of sliding sideways with both
    // feet pointed along the original path.
    const lateral = travel ? ((px - this.x) * tz - (pz - this.z) * tx) / dt : 0
    this.pivot += (clamp(0.49 * lateral, -0.61, 0.61) - this.pivot) * (1 - Math.exp(-7.5 * dt))
    if (travel) {
      this.cx = cx
      this.cz = cz
      this.x = px
      this.z = pz
      this.distance += travel
      if (forward === length) {
        this.cx = gx
        this.cz = gz
        if (terminal) {
          this.dir *= -1
          this.side *= -1
          this.speed = 0
          this.visits++
          this.wait = 4.4 + 1.95 * Math.sin(this.visits * 1.75 + this.route.start * 7)
        }
        this.next += this.dir
      }
    }
    const target = clamp(travel / dt / pace, 0, 1)
    this.walking += (target - this.walking) * (1 - Math.exp(-dt * 11))
    const yaw = angle(Math.atan2(eye.x - this.x, eye.z - this.z) - this.yaw - this.pivot)
    const noticing = near && Math.abs(yaw) < 1.28 && oldGap < 2.1
    this.focus += ((noticing ? 0.7 : 0) - this.focus) * (1 - Math.exp(-dt * 5.8))
    if (noticing) this.gaze = toward(this.gaze, yaw, dt * 3.6)
  }

  update(dt: number, eye: Point3) {
    if (!Number.isFinite(dt) || dt <= 0) return
    const sameFloor = eye.y > this.y - 0.12 && eye.y < this.y + 2.73
    const motion = Math.hypot(eye.x - this.lastX, eye.z - this.lastZ)
    const approach =
      Math.hypot(this.x - this.lastX, this.z - this.lastZ) - Math.hypot(this.x - eye.x, this.z - eye.z)
    const closing = motion < dt * 8.5 ? clamp(approach / dt, 0, 5.9) : 0
    this.closing += (closing - this.closing) * (1 - Math.exp(-dt * 9))
    this.lastX = eye.x
    this.lastZ = eye.z
    const elapsed = Math.min(0.5, dt)
    const parts = Math.ceil(elapsed * 30)
    for (let i = 0; i < parts; i++) this.tick(elapsed / parts, eye, sameFloor)
  }
}
