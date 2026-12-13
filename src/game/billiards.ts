// Metres and seconds. A fixed, small time step keeps the cue inside the
// contact patch even at break speed. Positions are local to the cloth.
export const table = { x: 40.28, y: 0.795, z: -4.38, halfX: 1.27, halfZ: 0.635, radius: 0.028575 }
const { halfX, halfZ, radius: r } = table
const width = halfX - r,
  depth = halfZ - r
const step = 1 / 300
type Impact = 'pool' | 'pocket' | 'chalk'
type Ball = { id: number; x: number; z: number; vx: number; vz: number; out: boolean }
type Sound = (name: Impact, ball: Ball, speed: number) => void

function at(id: number, x: number, z: number): Ball {
  return { id, x, z, vx: 0, vz: 0, out: false }
}
function rack() {
  const balls = [at(0, -halfX / 2, 0)]
  const rows = [[1], [3, 6], [4, 9, 2], [5, 7], [8]]
  rows.forEach((row, i) =>
    row.forEach((n, j) =>
      balls.push(
        at(n, halfX / 2 + i * (Math.sqrt(3) * r + 0.00015), (j - (row.length - 1) / 2) * (2 * r + 0.0001)),
      ),
    ),
  )
  return balls
}
function contact(a: Ball, b: Ball) {
  const x = b.x - a.x,
    z = b.z - a.z
  const d2 = x * x + z * z
  if (d2 >= 4 * r * r) return 0
  const d = Math.sqrt(d2)
  const nx = d === 0 ? 1 : x / d,
    nz = d === 0 ? 0 : z / d
  const push = r - d / 2 + 1e-7
  a.x -= nx * push
  a.z -= nz * push
  b.x += nx * push
  b.z += nz * push
  const speed = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz
  if (speed <= 0) return 0
  // Two identical masses with a coefficient of restitution of 0.95.
  const impulse = speed * 0.975
  a.vx -= nx * impulse
  a.vz -= nz * impulse
  b.vx += nx * impulse
  b.vz += nz * impulse
  return speed
}
function cushion(b: Ball) {
  const ax = Math.abs(b.x),
    az = Math.abs(b.z)
  if ((halfX - ax) ** 2 + (halfZ - az) ** 2 < 0.075 ** 2 || ax ** 2 + (halfZ - az) ** 2 < 0.067 ** 2) {
    b.out = true
    b.vx = b.vz = 0
    return -1
  }
  let speed = 0
  if (ax > width) {
    speed = Math.abs(b.vx)
    b.vx = -Math.sign(b.x) * speed * 0.796
    b.x = Math.sign(b.x) * width
  }
  if (az > depth) {
    speed = Math.max(speed, Math.abs(b.vz))
    b.vz = -Math.sign(b.z) * Math.abs(b.vz) * 0.796
    b.z = Math.sign(b.z) * depth
  }
  return speed
}

export class Pool {
  balls = rack()
  strokes = 0
  scratches = 0
  moving = false
  private left = 0
  private nextImpact = 0
  private effect: Sound
  constructor(sound: Sound = () => {}) {
    this.effect = sound
  }
  get cue() {
    return this.balls[0]
  }
  get score() {
    return this.balls.reduce((n, b) => (b.out && b.id > 0 ? n + 1 : n), 0)
  }
  reset() {
    this.balls = rack()
    this.strokes = this.scratches = this.left = this.nextImpact = 0
    this.moving = false
  }
  shoot(angle: number, power: number) {
    if (this.moving || this.score === 9 || !Number.isFinite(angle) || !Number.isFinite(power) || power <= 0)
      return false
    const speed = 0.23 + 4.92 * Math.min(1, power)
    this.cue.vx = Math.cos(angle) * speed
    this.cue.vz = Math.sin(angle) * speed
    this.moving = true
    this.strokes++
    this.effect('chalk', this.cue, speed)
    return true
  }
  private respot() {
    // 13 non-overlapping candidates for at most nine object balls.
    for (let i = 0; i <= 12; i++) {
      const x = -halfX / 2 + (i % 2 === 0 ? 1 : -1) * Math.ceil(i / 2) * 0.076
      if (!this.balls.some((b) => !b.out && (b.x - x) ** 2 + b.z ** 2 < 0.061 ** 2)) {
        Object.assign(this.cue, at(0, x, 0))
        this.scratches++
        return
      }
    }
  }
  private sound(b: Ball, speed: number) {
    if (speed < 0.12 || this.nextImpact > 0) return
    this.nextImpact = 0.017
    this.effect('pool', b, speed)
  }
  private integrate() {
    this.nextImpact -= step
    for (const b of this.balls) {
      if (b.out) continue
      b.x += b.vx * step
      b.z += b.vz * step
      const v = Math.hypot(b.vx, b.vz)
      if (v === 0) continue
      const damp = Math.max(0, 1 - step * (0.248 / v + 0.064))
      b.vx *= damp
      b.vz *= damp
    }
    for (let i = 0; i < this.balls.length; i++) {
      const b = this.balls[i]
      if (b.out) continue
      for (let j = i + 1; j < this.balls.length; j++) {
        const c = this.balls[j]
        if (!c.out) this.sound(b, contact(b, c))
      }
      const energy = cushion(b)
      if (energy < 0) this.effect('pocket', b, 1)
      else this.sound(b, energy)
    }
    if (this.balls.some((b) => !b.out && (b.vx !== 0 || b.vz !== 0))) return
    this.moving = false
    if (this.cue.out) this.respot()
  }
  tick(dt: number) {
    if (!this.moving) return false
    this.left += Math.max(0, Math.min(0.25, dt))
    while (this.left >= step && this.moving) {
      this.left -= step
      this.integrate()
    }
    if (!this.moving) this.left = 0
    return true
  }
  aimLength(angle: number) {
    const { x, z } = this.cue
    const dx = Math.cos(angle),
      dz = Math.sin(angle)
    let reach = Math.min(
      (width - Math.sign(dx) * x) / Math.abs(dx),
      (depth - Math.sign(dz) * z) / Math.abs(dz),
    )
    for (const b of this.balls) {
      if (!b.id || b.out) continue
      const proj = (b.x - x) * dx + (b.z - z) * dz
      const cross = (b.x - x) * dz - (b.z - z) * dx
      if (proj > 0 && Math.abs(cross) < 2 * r)
        reach = Math.min(reach, proj - Math.sqrt(4 * r * r - cross * cross))
    }
    return Math.max(0, reach)
  }
}
