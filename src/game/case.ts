import { viewpoint, matchView, type Sight } from './viewpoints.ts'
import { Dispatch } from './courier.ts'
import { WalkLog } from './trail.ts'
import { Transfer } from './transfer.ts'
import { areas } from '../campus/layout.ts'
import { randomSource, type Kind, type Evidence } from '../campus/kit.ts'

export const marks = ['Circle', 'Diamond', 'Triangle', 'Square', 'Cross', 'Heart'] as const
export const symbols = { Circle: '●', Diamond: '◆', Triangle: '▲', Square: '■', Cross: '✚', Heart: '♥' }
export const documents: Evidence[] = ['cup', 'page', 'van']
export const modes = ['courier', 'master', 'expert', 'hard', 'standard', 'explore'] as const
export type Rule = (typeof modes)[number]
export type Mark = (typeof marks)[number]
export type Venue = { area: string; kind: Kind }
type Choice = 'first' | 'last'
type Slip = { time: number; order: string; batch: string; status: 'VOID' | 'PAID'; stamp: string }
type Job = { time: number; revision: string; status: 'VOID' | 'DONE'; stamp: string }
type Stop = { revision: string; level: number; place: string; shape: Mark; stamp: string }
type Documents = { cup: Slip[]; page: Job[]; van: Stop[] }
type Brief = { order: string; rehearsal: number; pickup: number; coffee: Choice; print: Choice }
export type File = {
  seed: number
  target: number
  marks: Mark[]
  order: Evidence[]
  brief: Brief
  docs: Documents
  code: string
}
const two = (n: number) => String(n).padStart(2, '0')
export const formatClock = (t: number) => two(Math.floor(t / 60)) + ':' + two(t % 60)
export const stopwatch = (ms: number) =>
  two(Math.floor(ms / 60000)) + ':' + two(Math.floor(ms / 1000) % 60) + '.' + two(Math.floor(ms / 10) % 100)
const drinks = ['Oat latte', 'Flat white', 'Cappuccino', 'Americano', 'Cortado', 'Almond latte']
const sides = ['2 espresso', '1 espresso', '2 decaf', '1 decaf', '1 matcha', '2 matcha']
const batchLetters = [...'ABCEFGHJKMNPRSTUVWXYZ']

// Derive the target from the timeline *before* putting it into the dispatch
// list. Every matching order has a coherent paper trail, including the decoys.
export function generateCase(seed: number, sites: Venue[], previous = -1): File {
  if (sites.length < 4) throw new Error('A round needs four distinct searchable objects')
  const rand = randomSource((seed ^ 0x91283951) >>> 0)
  const pick = <T>(list: T[]) => list[Math.floor(rand() * list.length)]
  function shuffle<T>(items: readonly T[]): T[] {
    const copy = [...items]
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      const a = copy[i]
      copy[i] = copy[j]
      copy[j] = a
    }
    return copy
  }
  const pair = shuffle(Array.from({ length: 100 }, (_, i) => two(i)))
  const stamp = () => pair.pop()!
  const drink = pick(drinks),
    side = pick(sides)
  const order = drink + ' + ' + side
  const similar = drink + ' + ' + pick(sides.filter((s) => s !== side))
  const lookalike = pick(drinks.filter((s) => s !== drink)) + ' + ' + side
  const rehearsal = 492 + Math.floor(rand() * 396)
  const pickup = rehearsal + 21 + Math.floor(rand() * 8)
  const brief: Brief = {
    order,
    rehearsal,
    pickup,
    coffee: rand() > 0.5 ? 'first' : 'last',
    print: rand() > 0.5 ? 'first' : 'last',
  }
  const batch = shuffle(batchLetters)
  const cup: Slip[] = []
  function receive(time: number, drink: string, status: Slip['status'] = 'PAID') {
    const receipt = { order: drink, status, batch: batch.pop()!, time, stamp: stamp() }
    cup.push(receipt)
    return receipt
  }
  receive(rehearsal - 1 - Math.floor(rand() * 4), order)
  const offsets = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 6)
  const correct = [
    receive(rehearsal + offsets[0], order),
    receive(rehearsal + offsets[1], order),
    receive(rehearsal + offsets[2], order),
  ]
  correct.sort((a, b) => a.time - b.time)
  receive(rehearsal + offsets[3], order, 'VOID')
  receive(rehearsal + offsets[4], similar)
  const other = receive(rehearsal + offsets[5], lookalike)
  receive(pickup + 2, order)
  cup.sort((a, b) => a.time - b.time)
  const tab = correct[brief.coffee === 'first' ? 0 : correct.length - 1]
  const page: Job[] = []
  const usedMinutes = new Set<number>()
  const take = (lo: number, hi: number) => {
    const span = Array.from({ length: hi - lo + 1 }, (_, i) => i + lo).filter((n) => !usedMinutes.has(n))
    if (!span.length) throw new Error('No remaining print slots')
    const time = pick(span)
    usedMinutes.add(time)
    return time
  }
  // Reserve two valid prints per order before creating any invalid jobs.
  // The third paid candidate makes it impossible to infer a winner from
  // the number of entries in a batch or a single intersection of lists.
  const queues = shuffle(correct).map((row) => ({
    row,
    times: [take(row.time + 1, pickup - 1), take(row.time + 1, pickup - 1)],
  }))
  for (const { row, times } of queues) {
    const voidTime = take(row.time + 1, pickup - 1)
    const invalid = rand() > 0.5 ? take(pickup + 1, pickup + 5) : take(rehearsal - 6, row.time - 1)
    const seq = Math.floor(rand() * 4) + 1
    const moments = [...times, voidTime, invalid].sort((a, b) => a - b)
    moments.forEach((time, i) =>
      page.push({
        revision: row.batch + '-' + two(seq + i),
        time,
        status: time === voidTime ? 'VOID' : 'DONE',
        stamp: stamp(),
      }),
    )
  }
  page.push({
    revision: other.batch + '-03',
    time: take(other.time + 1, pickup - 1),
    status: 'DONE',
    stamp: stamp(),
  })
  page.sort((a, b) => a.time - b.time)
  const valid = page.filter(
    (row) =>
      row.time > tab.time &&
      row.time < pickup &&
      row.status === 'DONE' &&
      row.revision.startsWith(tab.batch + '-'),
  )
  const job = valid[brief.print === 'first' ? 0 : valid.length - 1]
  const all = sites.map((_, i) => i)
  const available = all.filter((i) => i !== previous)
  const target = pick(available)
  const decoys = shuffle(available.filter((i) => i !== target))
  const sets = new Map<string, Mark[]>()
  const stickers = sites.map(({ area }) => {
    if (!sets.has(area)) sets.set(area, shuffle(marks))
    const value = sets.get(area)!.pop()
    if (!value) throw new Error('Too many holders in ' + area)
    return value
  })
  const van: Stop[] = []
  const stamps = { cup: tab.stamp, page: job.stamp, van: '' }
  for (const print of page) {
    if (print.status === 'VOID') continue
    const chosen = print === job
    const index = chosen ? target : (decoys.pop() ?? pick(available.filter((i) => i !== target)))
    const room = areas.get(sites[index].area)
    if (!room?.landmark) throw new Error('Missing destination landmark')
    const seal = stamp()
    van.push({
      revision: print.revision,
      level: room.level + 1,
      place: room.landmark,
      shape: stickers[index],
      stamp: seal,
    })
    if (chosen) stamps.van = seal
  }
  const sequence = shuffle(documents)
  return {
    seed,
    target,
    marks: stickers,
    brief,
    order: sequence,
    docs: { cup, page, van: shuffle(van) },
    code: sequence.map((d) => stamps[d]).join(''),
  }
}

export type Phase = 'menu' | 'playing' | 'paused' | 'reading' | 'reveal' | 'won'
export type Drive = 'hidden' | 'sealed' | 'open' | 'carried' | 'plugged'
export type Search = 'transfer' | 'masked' | 'closed' | 'sealed' | 'empty' | 'open'
export type Source = 'random' | 'replay' | 'daily'
export class Session {
  source: Source = 'random'
  readonly sites: Venue[]
  memo = ''
  trail = new WalkLog()
  readonly seen = new Set<Evidence>()
  readonly opened = new Set<number>()
  readonly scanned = new Set<number>()
  readonly inspected = new Set<number>()
  readonly selected: Partial<Record<Evidence, number>> = {}
  phase: Phase = 'menu'
  drive: Drive = 'hidden'
  mode: Rule = 'hard'
  file: File
  transfer: Transfer | null = null
  dispatch: Dispatch | null = null
  get useUV() {
    return this.mode === 'master' || this.mode === 'courier'
  }
  readStop(stop: string) {
    if (this.phase !== 'playing' || !this.confirmed || !this.dispatch) return false
    return this.dispatch.visit(stop)
  }
  get destination() {
    return this.transfer?.final ?? this.file.target
  }
  get sealed() {
    return this.mode === 'hard' || !!this.transfer
  }
  confirmed = false
  get photo() {
    if (!this.useUV || !this.transfer?.routed || this.confirmed) return
    return viewpoint(this.sites[this.destination].area)
  }
  photograph(view: Sight) {
    const photo = this.photo
    if (!photo || this.phase !== 'playing' || !matchView(photo, view).matched) return false
    this.confirmed = true
    return true
  }
  attempts = 0
  assisted = false
  previous = -1
  private bank = 0
  private since = 0
  constructor(sites: Venue[]) {
    this.sites = sites
    this.file = generateCase(0, sites)
  }
  start(
    now: number,
    mode: Rule,
    seed = Math.floor(Math.random() * 0x100000000),
    previous = this.phase === 'menu' ? -1 : this.destination,
    source: Source = 'random',
  ) {
    this.source = source
    this.previous = previous
    this.file = generateCase(seed, this.sites, previous)
    this.mode = mode
    this.transfer = mode === 'expert' || this.useUV ? new Transfer(this.file, this.sites, previous) : null
    this.dispatch = mode === 'courier' ? new Dispatch(this.file, this.transfer!) : null
    this.bank = 0
    this.since = now
    this.phase = 'playing'
    this.drive = 'hidden'
    this.confirmed = false
    this.attempts = 0
    this.assisted = false
    this.memo = ''
    this.trail = new WalkLog()
    this.seen.clear()
    this.opened.clear()
    this.inspected.clear()
    this.scanned.clear()
    for (const key of documents) delete this.selected[key]
  }
  elapsed(now: number) {
    return this.bank + (this.phase === 'playing' ? Math.max(0, now - this.since) : 0)
  }
  pause(now: number) {
    if (this.phase !== 'playing') return
    this.bank = this.elapsed(now)
    this.phase = 'paused'
  }
  browse(now: number) {
    if (this.phase !== 'playing') return
    this.bank = this.elapsed(now)
    this.phase = 'reading'
  }
  resume(now: number) {
    if (this.phase !== 'paused' && this.phase !== 'reading') return
    this.phase = 'playing'
    this.since = now
  }
  read(doc: Evidence) {
    if (this.phase === 'playing') this.seen.add(doc)
  }
  masked(id: number) {
    return this.useUV && !this.scanned.has(id)
  }
  identify(id: number) {
    if (this.phase !== 'playing' || !this.sites[id] || !this.masked(id)) return false
    this.scanned.add(id)
    return true
  }
  search(id: number): Search {
    if (this.phase !== 'playing' || !this.sites[id]) return 'closed'
    if (this.masked(id)) return 'masked'
    this.inspected.add(id)
    if (this.transfer && !this.transfer.taken && this.file.target === id) {
      this.opened.add(id)
      return 'transfer'
    }
    if (this.destination === id && this.drive !== 'carried' && this.drive !== 'plugged') {
      this.opened.add(id)
      if (this.drive === 'hidden') this.drive = this.sealed ? 'sealed' : 'open'
      return this.drive
    }
    if (this.opened.delete(id)) return 'closed'
    this.opened.add(id)
    return 'empty'
  }
  takeTransfer() {
    if (
      this.phase !== 'playing' ||
      !this.transfer ||
      this.transfer.taken ||
      !this.opened.has(this.file.target)
    )
      return false
    this.transfer.taken = true
    return true
  }
  unlock(digits: string) {
    if ((this.phase !== 'playing' && this.phase !== 'reading') || this.drive !== 'sealed') return false
    this.attempts++
    if (this.photo || (this.transfer && !this.transfer.routed)) return false
    if (this.dispatch && !this.dispatch.correct) return false
    if (digits !== (this.dispatch?.seal ?? this.transfer?.seal ?? this.file.code)) return false
    this.drive = 'open'
    return true
  }
  collect() {
    if (this.phase !== 'playing' || this.drive !== 'open') return false
    this.drive = 'carried'
    return true
  }
  plug(now: number) {
    if (this.phase !== 'playing' || this.drive !== 'carried') return false
    this.bank = this.elapsed(now)
    this.phase = 'reveal'
    this.drive = 'plugged'
    return true
  }
  finish() {
    if (this.phase === 'reveal') this.phase = 'won'
  }
}
