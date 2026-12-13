import type { Doorway } from './kit.ts'
import type { Point3, CollisionWorld } from './navigation.ts'
import type { Dynamics } from '../game/dynamics.ts'

export class SlidingPane {
  readonly gate: Doorway
  private readonly normalX: number
  private readonly normalZ: number
  private readonly barrier?: Point3
  private readonly moveBody?: (x: number, z: number) => void
  private readonly sim?: Dynamics
  private remaining = 0
  private t = 0
  private opening = false
  private readonly stroke: number
  x: number
  z: number
  constructor(gate: Doorway, world?: CollisionWorld, sim?: Dynamics) {
    this.gate = gate
    this.x = gate.x
    this.z = gate.z
    this.stroke = gate.side * (gate.w + 0.044)
    this.normalX = Math.sin(gate.yaw)
    this.normalZ = Math.cos(gate.yaw)
    this.sim = sim
    this.moveBody = sim?.addPanel(gate)
    this.barrier = world?.slidingBox(gate, Math.abs(this.stroke))
  }
  get fraction() {
    return this.t * this.t * (3 - 2 * this.t)
  }
  private within(p: Point3, depth: number, margin: number) {
    if (p.y < this.gate.y - 0.24 || p.y > this.gate.y + 2.85) return false
    const dx = p.x - this.gate.x,
      dz = p.z - this.gate.z
    return (
      Math.abs(dx * this.normalX + dz * this.normalZ) < depth &&
      Math.abs(dx * this.normalZ - dz * this.normalX) < this.gate.w / 2 + margin
    )
  }
  private move() {
    const slide = this.stroke * this.fraction
    this.x = this.gate.x + this.normalZ * slide
    this.z = this.gate.z - this.normalX * slide
    if (this.barrier) {
      this.barrier.x = this.x
      this.barrier.z = this.z
    }
    this.moveBody?.(this.x, this.z)
  }
  reset(p: Point3) {
    this.opening = this.within(p, 2.65, 1.07)
    this.remaining = this.opening ? 1 : 0
    this.t = +this.opening
    this.move()
  }
  // Detect an oblique approach before a runner reaches the stationary jamb.
  // At walking speed the ordinary proximity sensor is sufficient.
  private incoming(p: Point3 & { vx?: number; vz?: number }) {
    if (this.within(p, 2.65, 1.07)) return true
    const { vx = 0, vz = 0 } = p
    if (vx * vx + vz * vz < 10) return false
    return this.within({ x: p.x + 0.41 * vx, y: p.y, z: p.z + 0.41 * vz }, 1.38, 0.51)
  }
  advance(dt: number, p: Point3, sound?: (p: Point3, opening: boolean) => void) {
    if (dt <= 0) return false
    if (this.incoming(p)) this.remaining = 0.89
    else this.remaining = Math.max(0, this.remaining - dt)
    // An object in an open doorway must keep it clear. A thrown ball alone
    // cannot open a shut door and should bounce off the pane.
    if (!this.remaining && this.t > 0 && this.sim?.bodies.some((b) => this.within(b.position, 0.26, 0.017)))
      this.remaining = 0.64
    const open = this.remaining > 0
    if (open !== this.opening) {
      this.opening = open
      sound?.({ x: this.gate.x, y: this.gate.y + 1.9, z: this.gate.z }, open)
    }
    if ((open && this.t === 1) || (!open && this.t === 0)) return false
    this.t = open ? Math.min(1, this.t + dt / 0.445) : Math.max(0, this.t - dt / 0.762)
    this.move()
    return true
  }
}
