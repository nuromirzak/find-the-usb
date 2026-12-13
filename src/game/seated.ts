import type { Sight } from './viewpoints.ts'
import type { CollisionWorld } from '../campus/navigation.ts'

export type Seat = { name: string; x: number; y: number; z: number; yaw: number }
type Body = Sight & { grounded: boolean; onStairs: boolean }
const limit = (x: number) => Math.max(0, Math.min(1, x))
const ease = (n: number) => n * n * (3 - 2 * n)

export function targetSeat(seats: readonly Seat[], p: Body, collision: CollisionWorld) {
  if (!p.grounded || p.onStairs) return
  let chosen: Seat | undefined
  let best = Infinity
  for (const seat of seats) {
    const x = seat.x - p.x,
      z = seat.z - p.z
    const gap = Math.hypot(x, z)
    if (gap < 0.31 || gap > 1.6 || x * Math.sin(seat.yaw) + z * Math.cos(seat.yaw) < 0.18 * gap) continue
    const y = seat.y + 0.08 - p.eye
    const along = -(Math.sin(p.yaw) * x + Math.cos(p.yaw) * z) * Math.cos(p.pitch) + Math.sin(p.pitch) * y
    if (along < 0.25 || along > 2.1) continue
    const error = x * x + y * y + z * z - along * along
    if (error > 0.29 ** 2 || error >= best) continue
    const eye = { x: p.x, y: p.eye, z: p.z }
    // Some broad phase shapes include the backrest in one block with the
    // cushion. Keep the head path clear and reject seats through partitions.
    if (collision.obstructed(eye, { ...seat, y: seat.y + 0.78 }, 0.025)) continue
    if (collision.obstructed(eye, { ...seat, y: seat.y + 0.08 }, 0.03, 1.02)) continue
    chosen = seat
    best = error
  }
  return chosen
}

// Leave the walker's feet at the approach point. Only the eye travels
// over the cushion. Returning to play cannot place the body inside a desk.
export class Seating {
  private focus: Seat | null = null
  private facing = 0
  private lift = 0
  private amount = 0
  private leaving = false
  get active() {
    return !!this.focus
  }
  get rising() {
    return this.leaving
  }
  reset() {
    this.focus = null
    this.amount = 0
    this.leaving = false
  }
  sit(seat: Seat, p: Body) {
    if (this.active || !p.grounded || p.onStairs) return false
    this.focus = seat
    this.facing = Math.atan2(Math.sin(seat.yaw - p.yaw), Math.cos(seat.yaw - p.yaw))
    this.lift = -0.046 - p.pitch
    return true
  }
  stand() {
    if (this.focus) this.leaving = true
  }
  step(dt: number, p: Body) {
    if (!this.focus) return
    if (this.leaving) {
      this.amount = limit(this.amount - dt / 0.47)
      if (this.amount <= 0) this.reset()
      return
    }
    const old = ease(this.amount)
    this.amount = limit(this.amount + dt / 0.61)
    const change = ease(this.amount) - old
    p.yaw += this.facing * change
    p.pitch = Math.max(-1.535, Math.min(1.535, p.pitch + this.lift * change))
  }
  view(p: Sight): Sight {
    if (!this.focus) return p
    const t = ease(this.amount)
    return {
      x: p.x + (this.focus.x - p.x) * t,
      z: p.z + (this.focus.z - p.z) * t,
      eye: p.eye + (this.focus.y + 0.78 - p.eye) * t,
      pitch: p.pitch,
      yaw: p.yaw,
    }
  }
}
