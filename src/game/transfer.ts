import { randomSource, type Evidence, type Floor } from '../campus/kit.ts'
import { areas } from '../campus/layout.ts'
import type { File, Venue } from './case.ts'

export const sorters = [
  { key: 'A', ink: 0xd96c2c, name: 'Canteen', level: 0, x: -47.5, z: 9.23, yaw: Math.PI },
  { key: 'B', ink: 0x138977, name: 'Amphitheatre', level: 0, x: 44.8, z: -14.26, yaw: 0 },
  { key: 'C', ink: 0x815da9, name: 'Quiet Wing', level: 1, x: -45.6, z: -14.24, yaw: 0 },
  { key: 'D', ink: 0x2876ad, name: 'Kitchen', level: 1, x: 47.2, z: 9.23, yaw: Math.PI },
] satisfies { key: string; ink: number; name: string; level: Floor; x: number; z: number; yaw: number }[]
export type Sorter = (typeof sorters)[number]
export const size = 7,
  plate = 4
const limit = size - plate
export type Pose = { x: number; y: number; turns: number }
export const poses: Pose[] = []
for (let turns = 0; turns < 4; turns++)
  for (let y = 0; y <= limit; y++) for (let x = 0; x <= limit; x++) poses.push({ x, y, turns })
export type Aperture = Evidence | 'bay'
const names: Aperture[] = ['cup', 'page', 'van', 'bay']
export type Values<T> = Record<Aperture, T>
type ClueSet = Record<Evidence, string>
export function windows(holes: Values<number>, pose: Pose) {
  const positions = {} as Values<number>
  for (const id of names) {
    let x = holes[id] % plate,
      y = Math.floor(holes[id] / plate)
    for (let i = 0; i < pose.turns; i++) [x, y] = [plate - 1 - y, x]
    positions[id] = (pose.y + y) * size + (pose.x + x)
  }
  return positions
}
export function position(x: number, y: number, turns: number): Pose {
  const clamp = (n: number) => Math.max(0, Math.min(limit, Math.round(n)))
  return { x: clamp(x), y: clamp(y), turns: ((Math.round(turns) % 4) + 4) % 4 }
}
export function readings(grid: string[], holes: Values<number>, pose: Pose) {
  const slots = windows(holes, pose)
  return { cup: grid[slots.cup], page: grid[slots.page], van: grid[slots.van], bay: grid[slots.bay] }
}
function matches(digits: Values<string>, stamps: ClueSet) {
  return digits.cup === stamps.cup && digits.page === stamps.page && digits.van === stamps.van
}
function digitsOf(file: File) {
  const digits = {} as ClueSet
  file.order.forEach((doc, i) => (digits[doc] = file.code.slice(2 * i, 2 * i + 2)))
  return digits
}

// Produce a board with plausible partial fits, then enumerate all 64
// positions. Reject any board with more than one complete registration.
function printBoard(stamps: ClueSet, bay: string, random: () => number) {
  const pick = (n: number) => Math.floor(n * random())
  const occupied = Object.values(stamps).concat(bay)
  const holeCandidates = Array.from({ length: plate * plate }, (_, i) => i)
  const choose = () => holeCandidates.splice(pick(holeCandidates.length), 1)[0]
  const holes = { cup: choose(), page: choose(), van: choose(), bay: choose() }
  const solution = poses[1 + pick(poses.length - 1)]
  const aligned = windows(holes, solution)
  const other = Array.from({ length: 100 }, (_, i) => String(i).padStart(2, '0')).filter(
    (n) => !occupied.includes(n),
  )
  const randomBoard = () => Array.from({ length: size * size }, () => other[pick(other.length)])
  function template() {
    const grid = randomBoard()
    for (const name of names) grid[aligned[name]] = name === 'bay' ? bay : stamps[name]
    return grid
  }
  for (let i = 0; i < 30; i++) {
    const grid = template()
    for (const k of ['cup', 'page', 'van'] as Evidence[]) {
      for (let j = 0; j < 2; j++) {
        const mask = windows(holes, poses[pick(poses.length)])
        for (const name of names) {
          if (name === k || name === 'bay' || occupied.includes(grid[mask[name]])) continue
          grid[mask[name]] = stamps[name]
        }
      }
    }
    let fits = 0
    for (const pose of poses) {
      if (matches(readings(grid, holes, pose), stamps)) fits++
      if (fits > 1) break
    }
    if (fits === 1) return { grid, holes }
  }
  // With each stamp present exactly once, two distinct holes already fix
  // the unique rigid rotation and translation. No retry can block a round.
  return { grid: template(), holes }
}

export class Transfer {
  readonly sorter: Sorter
  readonly final: number
  readonly holes: Values<number>
  readonly grid: string[]
  readonly stamps: ClueSet
  readonly bay: string
  readonly seal: string
  pose: Pose = { x: 0, y: 0, turns: 0 }
  taken = false
  routed = false
  attempts = 0
  constructor(file: File, sites: Venue[], previous: number) {
    const rng = randomSource(file.seed ^ 0x8a7ac366)
    const choose = <T>(list: T[]) => list[Math.floor(rng() * list.length)]
    const level = areas.get(sites[file.target].area)!.level
    const options = sites
      .map((_, i) => i)
      .filter((i) => i !== previous && areas.get(sites[i].area)!.level !== level)
    if (options.length === 0) throw new Error('Transfer requires destinations on both floors')
    this.final = choose(options)
    this.sorter = choose(
      sorters.filter(
        (s) => ![sites[this.final], sites[file.target]].some((v) => areas.get(v.area)?.name === s.name),
      ),
    )
    this.stamps = digitsOf(file)
    const used = Object.values(this.stamps)
    this.bay = choose(
      Array.from({ length: 100 }, (_, i) => String(i).padStart(2, '0')).filter((n) => !used.includes(n)),
    )
    this.seal = file.order.map((id) => (id === 'van' ? this.bay : this.stamps[id])).join('')
    const board = printBoard(this.stamps, this.bay, rng)
    this.grid = board.grid
    this.holes = board.holes
  }
  read() {
    return readings(this.grid, this.holes, this.pose)
  }
  submit(sorter: string) {
    if (!this.taken || this.routed || sorter !== this.sorter.key) return false
    this.attempts++
    const digits = this.read()
    if (!matches(digits, this.stamps)) return false
    this.routed = true
    return true
  }
}
