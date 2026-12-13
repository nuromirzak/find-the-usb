// A horizontal surface intersects a tapered cup. Coordinates are in metres
// in the cup's frame. 'up' points against gravity in that frame.
export const rim = 0.057,
  bottom = -0.052,
  full = 0.039
export const radius = (y: number) => 0.045 + 0.077 * y
export const brim = radius(rim)
type Point = { x: number; y: number; z: number }

export function fillLimit(vertical: number) {
  if (vertical <= 0) return 0
  const horizontal = Math.sqrt(Math.max(0, 1 - vertical * vertical))
  const low = rim - (brim * horizontal) / vertical
  return Math.max(0, Math.min(1, (low - bottom) / (full - bottom)))
}
export class Coffee {
  fill = 1
  emitted = 0
  reset() {
    this.fill = 1
    this.emitted = 0
  }
  pour(vertical: number, dt: number) {
    // Keep liquid in a shallow tilt. Once tilted past the rim, mass can
    // leave through the low edge but cannot reappear on turning upright.
    const limit = fillLimit(vertical)
    const before = this.fill
    const excess = Math.max(0, before - limit)
    this.fill -= Math.min(excess, Math.max(0, dt) * (0.36 + 3.6 * Math.sqrt(excess)))
    if (this.fill < 0.01) this.fill = 0
    const total = Math.floor((1 - this.fill) * 48 + 0.00001)
    const n = total - this.emitted
    this.emitted = total
    return n
  }
  height(n: Point) {
    return Math.min(n.y * (bottom + this.fill * (full - bottom)), n.y * rim - brim * Math.hypot(n.x, n.z))
  }
}
export function edge(n: Point, x: number, z: number, level: number, out: Point) {
  const flat = n.x * x + n.z * z
  const y = (level - 0.045 * flat) / Math.max(0.02, n.y + 0.077 * flat)
  const h = (out.y = Math.min(rim, Math.max(bottom, y)))
  out.x = radius(h) * x
  out.z = radius(h) * z
  if (y < bottom) {
    const excess = (out.y * n.y + out.x * n.x + out.z * n.z - level) / Math.max(0.0001, n.x * n.x + n.z * n.z)
    out.x -= excess * n.x
    out.z -= excess * n.z
  }
}
