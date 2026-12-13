// Table 01 in the Games Room. Local +Z points towards the player (+X in the room).
// Metres, seconds. The surface includes the 2 mm painted lines on the table.
export const spot = { x: 50.412, y: 0.762, z: 0.366, yaw: 0, width: 2.75, height: 0.22, depth: 1.54 }
export const court = { halfWidth: 0.7625, halfLength: 1.37, net: 0.1595, radius: 0.02, end: 1.408 }
export const winAt = 5

type Side = 'you' | 'trainer'
type Phase = 'ready' | 'toss' | 'rally' | 'point' | 'over'
type Ball = { x: number; y: number; z: number; vx: number; vy: number; vz: number }
type Sound = (name: 'paddle' | 'ping' | 'cloth', ball: Readonly<Ball>, volume: number) => void
const { halfWidth, halfLength, net, radius, end } = court
const feeds = [0, 0.235, -0.286, 0.145, -0.187, 0.32, 0, -0.241, 0.29]
const step = 1 / 240
const gravity = 9.81
const drag = 0.24
const attenuation = Math.exp(-step * drag)
const travel = (1 - attenuation) / drag
const fall = (gravity * (step - travel)) / drag
const clamp = (v: number, range: number) => Math.max(-range, Math.min(range, v))
const other = (side: Side): Side => (side === 'you' ? 'trainer' : 'you')

function paddle() {
  return { x: 0, y: 0.222, stroke: 0, drive: false }
}

// Exact travel under linear drag. Shots specify a landing depth and time.
// The same model drives the incoming ball, including its actual table rebound.
function launch(b: Ball, across: number, z: number, duration: number) {
  const span = -Math.expm1(-drag * duration) / drag
  b.vz = (z - b.z) / span
  b.vx = ((across - b.x) * Math.abs(b.vz)) / (2 * end)
  b.vy = (radius - b.y + (gravity * (duration - span)) / drag) / span
}

function fly(b: Ball) {
  b.x += b.vx * travel
  b.z += b.vz * travel
  b.y += b.vy * travel - fall
  b.vx *= attenuation
  b.vz *= attenuation
  b.vy = b.vy * attenuation - gravity * travel
}

export class TableTennis {
  ball: Ball = { x: 0, y: 0.222, z: -end, vx: 0, vy: 0, vz: 0 }
  you = paddle()
  trainer = paddle()
  score = { you: 0, trainer: 0 }
  phase: Phase = 'ready'
  receiver: Side = 'you'
  lastPoint: Side | null = null
  rally = 0
  best = 0
  drive = false
  private hitTime = 0
  private bounced = false
  private firstBounce = false
  private aim = 0
  private railSpeed = 0
  private direction = 0
  private leftover = 0
  private sound: Sound
  constructor(sound: Sound = () => {}) {
    this.sound = sound
  }
  reset() {
    this.score = { you: 0, trainer: 0 }
    this.lastPoint = null
    this.best = this.rally = 0
    this.aim = this.direction = this.leftover = this.railSpeed = 0
    this.you = paddle()
    this.trainer = paddle()
    this.ready()
  }
  private ready() {
    this.phase = 'ready'
    this.hitTime = 0
    this.receiver = 'you'
    this.drive = this.firstBounce = this.bounced = false
    Object.assign(this.ball, { x: 0, y: 0.222, z: -end, vx: 0, vy: 0, vz: 0 })
  }
  get moving() {
    return this.phase === 'toss' || this.phase === 'rally' || this.phase === 'point'
  }
  get canDrive() {
    return this.phase === 'rally' && this.receiver === 'you' && this.ball.z >= 0
  }
  get number() {
    return this.score.you + this.score.trainer
  }
  // Pointer in table coordinates. A keyboard turn takes over without a jump.
  move(x: number) {
    if (Number.isFinite(x)) this.aim = clamp(x, 0.79)
  }
  steer(direction: number) {
    if (Number.isFinite(direction)) this.direction = clamp(direction, 1)
  }
  press() {
    if (this.phase === 'over') this.reset()
    if (this.phase === 'ready') {
      this.rally = 0
      this.phase = 'toss'
      this.ball.vy = 1.48
      return true
    }
    if (!this.canDrive || this.drive) return false
    this.drive = true
    return true
  }
  private point(side: Side) {
    this.score[side]++
    this.lastPoint = side
    this.best = Math.max(this.best, this.rally)
    this.phase = 'point'
    this.drive = false
    this.hitTime = 0
  }
  private strike(side: Side) {
    const b = this.ball
    const bat = this[side]
    const serve = this.phase === 'toss'
    const drive = side === 'you' && this.drive
    this.phase = 'rally'
    this.receiver = other(side)
    this.bounced = this.drive = false
    this.firstBounce = serve
    this.hitTime = 0
    bat.stroke = 1
    bat.drive = drive
    this.sound('paddle', b, drive ? 0.97 : serve ? 0.68 : 0.8)
    if (serve) {
      // Feed from the opposite end, first bouncing on the machine's half.
      launch(b, feeds[this.number % feeds.length], -0.82, 0.14)
      return
    }
    this.rally++
    if (side === 'you') {
      // Deflection depends on where the ball met the rubber. A timed drive
      // goes cross-court. A soft block gives the rail time to recover.
      const offset = b.x - bat.x
      const cross = Math.abs(b.x) > 0.075 ? -Math.sign(b.x) : this.trainer.x > 0 ? -1 : 1
      const placement = drive ? cross * 0.675 + offset * 2.1 : offset * 4.3 - b.x * 0.94
      launch(b, clamp(placement, 0.749), drive ? -0.895 : -0.805, drive ? 0.399 : 0.523)
      return
    }
    const angle = this.rally * 1.16 + this.number * 1.873
    const pace = Math.min(1, this.rally / 10)
    const placement = Math.sin(angle) * (0.42 + pace * 0.173)
    launch(b, placement, 0.827 + 0.074 * Math.cos(angle), 0.553 - 0.063 * pace)
  }
  // Both horizontal velocity components lose the same fraction to drag
  // and table friction, so the line in the XZ plane survives a bounce.
  get intercept() {
    const b = this.ball
    if (this.phase !== 'rally' || !b.vz) return 0
    return b.x + ((this.receiver === 'you' ? end : -end) - b.z) * (b.vx / b.vz)
  }
  private track() {
    const rail = this.trainer
    // The gearbox has finite acceleration and reach. A fast shot to the
    // other corner can outrun it, even when the predicted contact is exact.
    const tracking = this.phase === 'rally' && this.receiver === 'trainer'
    const response = tracking && this.hitTime > 0.11
    const speed = response
      ? Math.max(0.49, 1.97 - this.rally * 0.135 + Math.sin(this.number * 1.73) * 0.15)
      : 1.56
    const offset = (response ? clamp(this.intercept, 0.738) : 0) - rail.x
    this.railSpeed += clamp(clamp(offset / step, speed) - this.railSpeed, 17.5 * step)
    if (Math.abs(offset) <= Math.abs(this.railSpeed) * step) {
      rail.x += offset
      this.railSpeed = 0
    } else rail.x += step * this.railSpeed
  }
  private readyBat(side: Side) {
    const bat = this[side]
    bat.stroke = Math.max(0, bat.stroke - step * 4.38)
    let height = side === 'trainer' && this.phase === 'toss' ? 0.276 : 0.222
    if (this.phase === 'rally' && side === this.receiver && this.bounced) {
      // The player steers horizontally. Predict the height of a ball that
      // will reach the racket rather than dropping down to chase the bounce.
      const b = this.ball
      const span = ((side === 'you' ? end : -end) - b.z) / b.vz
      if (span > 0 && span * drag < 1) {
        const seconds = -Math.log1p(-span * drag) / drag
        height = Math.max(0.125, b.y + b.vy * span - (gravity * (seconds - span)) / drag)
      }
    }
    bat.y += clamp(height - bat.y, step * 1.17)
  }
  private rebound() {
    const b = this.ball
    b.y = radius + (radius - b.y) * 0.86
    this.sound('ping', b, Math.min(0.97, 0.31 - b.vy * 0.193))
    b.vy *= -0.86
    b.vx *= 0.94
    b.vz *= 0.94
    const correctHalf = b.z > 0 === (this.receiver === 'you')
    if (this.firstBounce && !correctHalf) this.firstBounce = false
    else if (this.firstBounce || !correctHalf) this.point(this.receiver)
    else if (this.bounced) this.point(other(this.receiver))
    else this.bounced = true
  }
  private integrate() {
    if (this.direction) this.move(this.aim + this.direction * step * 1.72)
    this.you.x += clamp(this.aim - this.you.x, 4.35 * step)
    this.track()
    this.readyBat('you')
    this.readyBat('trainer')
    if (!this.moving) return
    const b = this.ball
    this.hitTime += step
    fly(b)
    if (this.phase === 'point') {
      if (b.y < radius - 0.749) {
        b.y = radius - 0.749
        b.vy *= -0.48
      }
      if (this.hitTime >= 0.57) {
        if (this.score.you >= winAt || this.score.trainer >= winAt) this.phase = 'over'
        else this.ready()
      }
      return
    }
    if (this.phase === 'toss') {
      if (b.vy < 0 && b.y <= 0.279) this.strike('trainer')
      return
    }
    const side = this.receiver
    const towards = side === 'you' ? 1 : -1
    if (Math.abs(b.z) <= radius && b.y <= net + radius && Math.abs(b.x) <= 0.808 + radius) {
      this.sound('cloth', b, 0.59)
      b.vz *= -0.125
      this.point(side)
      return
    }
    if (b.vy < 0 && b.y <= radius) {
      if (Math.abs(b.z) <= halfLength && Math.abs(b.x) <= halfWidth) this.rebound()
      else this.point(this.bounced ? other(side) : side)
      return
    }
    if (towards * b.z < end) return
    if (!this.bounced) return this.point(side)
    const bat = this[side]
    const reach = side === 'you' ? 0.164 : 0.105
    if (Math.abs(b.x - bat.x) > reach || Math.abs(b.y - bat.y) > 0.115) return this.point(other(side))
    b.z = towards * end
    this.strike(side)
  }
  tick(dt: number) {
    if (!(dt > 0) || !Number.isFinite(dt)) return
    this.leftover += Math.min(dt, 0.25)
    while (this.leftover + 1e-12 >= step) {
      this.leftover -= step
      this.integrate()
    }
  }
}
