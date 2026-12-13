import { areas, roomAt } from '../campus/layout.ts'
import type { Floor } from '../campus/kit.ts'

type Location = { x: number; z: number; level: Floor }
// Decimetres keep a long walk small enough for the local checkpoint.
// The third value is the floor plus two for a new, disconnected segment.
type Sample = [number, number, number]
const limit = 1640
function isPoint(p: unknown): p is Sample {
  return (
    Array.isArray(p) &&
    p.length === 3 &&
    p.every(Number.isInteger) &&
    Math.abs(p[0]) <= 680 &&
    Math.abs(p[1]) <= 480 &&
    p[2] >= 0 &&
    p[2] <= 3
  )
}
export class WalkLog {
  readonly visited = new Set<string>()
  metres = 0
  private points: Sample[] = []
  private lastX = NaN
  private lastZ = NaN

  track({ x, z, level }: Location) {
    if (x === this.lastX && z === this.lastZ) return
    const delta = Math.hypot(x - this.lastX, z - this.lastZ)
    this.lastX = x
    this.lastZ = z
    // Keep respawns out of the odometer, including a failed restore in a doorway.
    if (delta < 1.5) this.metres += delta
    const tail = this.points.at(-1)
    const u = Math.round(x * 10)
    const v = Math.round(z * 10)
    const broken = !tail || tail[2] % 2 !== level || Math.hypot(tail[0] - u, tail[1] - v) > 22
    const room = roomAt(x, z, level)
    if (room) this.visited.add(room.id)
    if (!broken && Math.hypot(tail[0] - u, tail[1] - v) < 5) return
    const before = this.points.at(-2)
    if (!broken && tail[2] < 2 && before) {
      // Replace the middle sample along straight sections. Preserve corners and U-turns.
      const dx = tail[0] - before[0],
        dz = tail[1] - before[1]
      const sx = u - tail[0],
        sz = v - tail[1]
      const dot = dx * sx + dz * sz
      if (dot > 0 && Math.abs(dx * sz - dz * sx) < 0.18 * dot) this.points.pop()
    }
    this.points.push([u, v, level + (broken ? 2 : 0)])
    if (this.points.length > limit) this.points.splice(0, 128)
  }

  path(level: Floor) {
    let d = ''
    for (const [x, z, flag] of this.points) {
      if (flag % 2 !== level) continue
      d += (flag > 1 || !d ? 'M' : 'L') + (570 + x) + ' ' + (375 + z)
    }
    return d
  }
  save() {
    return { metres: Math.round(this.metres * 1000) / 1000, visited: [...this.visited], points: this.points }
  }
  load(value: unknown) {
    if (!value || typeof value !== 'object') return
    const { metres, visited, points } = value as Partial<ReturnType<WalkLog['save']>>
    if (typeof metres !== 'number' || !Number.isFinite(metres) || metres < 0 || metres > 1e9) return
    if (!Array.isArray(points) || points.length > limit || !points.every(isPoint)) return
    if (!Array.isArray(visited) || !visited.every((id) => areas.has(id))) return
    this.metres = metres
    this.points = points
    for (const id of visited) this.visited.add(id)
  }
}
