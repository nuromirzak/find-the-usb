import { randomSource } from '../campus/kit.ts'
import type { File } from './case.ts'
import type { Transfer } from './transfer.ts'
const compass = ['North', 'East', 'South', 'West'] as const
type Stop = (typeof compass)[number]
export type Leg = 0 | 1
type Journey = { link: string; leave: number; arrive: number }
type First = Journey & { bay: string }
type Last = Journey & { drop: string }
const byTime = (a: Journey, b: Journey) => a.leave - b.leave || a.arrive - b.arrive
const two = (n: number) => String(n).padStart(2, '0')

// The fictional campus shuttles carry documents. Their times refer to
// the incident in the brief. Nothing here runs against the player's clock.
export class Dispatch {
  readonly from: Stop
  readonly to: Stop
  readonly after: number
  readonly minutes: number
  readonly outbound: First[] = []
  readonly inbound: Last[] = []
  readonly seen = [false, false]
  readonly picked = [-1, -1]
  readonly seal: string
  private readonly winning: [number, number]

  constructor(file: File, transfer: Transfer) {
    const rng = randomSource(file.seed ^ 0xbf03c45e)
    const int = (n: number) => Math.floor(rng() * n)
    const take = <T>(options: T[]) => options.splice(int(options.length), 1)[0]
    const sides = [...compass]
    this.from = take(sides)
    this.to = take(sides)
    this.after = file.brief.pickup + int(12)
    this.minutes = 3 + int(6)
    const codes = Array.from({ length: 100 }, (_, i) => two(i)).filter(
      (n) => n !== transfer.bay && !Object.values(transfer.stamps).includes(n),
    )
    const letters = [...'ACDGHKMRSTWZ']
    const slots = [0, 1, 2, 3, 4, 6, 8, 9, 11]
    const arrivals = Array.from({ length: 20 }, (_, i) => i)
    const bay = transfer.bay
    // Four valid pairs compete on the final arrival, not first departure.
    // Others leave early, have too short a connection or depart another bay.
    let fastest = Infinity
    let choice: [First, Last] | undefined
    for (let i = 0; i < 8; i++) {
      const leave = this.after + (i === 4 ? -1 - int(4) : take(slots))
      const link = take(letters) + (1 + int(4))
      const first = { bay: i < 6 ? bay : take(codes), link, leave, arrive: leave + 5 + int(6) }
      const cut = first.arrive + this.minutes
      const last = {
        link,
        leave: i === 5 ? cut - 1 : cut + int(5),
        arrive: this.after + 34 + take(arrivals),
        drop: take(codes),
      }
      // An attractive earlier arrival for a connection that cannot be made.
      if (i >= 4) last.arrive = last.leave + 4 + int(5)
      this.outbound.push(first)
      this.inbound.push(last)
      if (i < 4 && last.arrive < fastest) {
        fastest = last.arrive
        choice = [first, last]
      }
    }
    const [start, end] = choice!
    this.outbound.sort(byTime)
    this.inbound.sort(byTime)
    this.winning = [this.outbound.indexOf(start), this.inbound.indexOf(end)]
    this.seal = file.order.map((id) => (id === 'van' ? end.drop : transfer.stamps[id])).join('')
  }
  visit(stop: string) {
    if (stop !== this.from && stop !== this.to) return false
    this.seen[stop === this.from ? 0 : 1] = true
    return true
  }
  pick(leg: Leg, index: number) {
    if (
      !this.seen[leg] ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= (leg ? this.inbound : this.outbound).length
    )
      return
    this.picked[leg] = this.picked[leg] === index ? -1 : index
  }
  get ready() {
    return this.picked.every((v) => v >= 0)
  }
  get correct() {
    return this.winning.every((v, i) => this.picked[i] === v)
  }
  get marked() {
    return this.inbound[this.picked[1]]?.drop
  }
  restore(value: unknown) {
    if (!value || typeof value !== 'object') return false
    const { seen, picked } = value as Pick<Dispatch, 'seen' | 'picked'>
    if (!Array.isArray(seen) || !Array.isArray(picked) || seen.length !== 2 || picked.length !== 2)
      return false
    for (const leg of [0, 1] as const) {
      if (typeof seen[leg] !== 'boolean') return false
      if (seen[leg]) this.visit(leg ? this.to : this.from)
      this.pick(leg, picked[leg])
      if (this.picked[leg] !== picked[leg]) return false
    }
    return true
  }
}
