import { Session, modes, documents, type Venue } from './case.ts'
import { pinTargets } from './map.ts'
import { groundAt, type Walker } from '../campus/navigation.ts'

type View = [number, number, number, number, number]
type Checkpoint = { game: Session; view: View; pin?: string }
const storageKey = 'findTheUsb:inProgress:v2'

// Game documents and combinations are always derived from their original seed.
// The venue ordering matters because both the slip and the stickers use indices.
function fingerprint(sites: Venue[]) {
  let hash = 2166136261
  for (const site of sites) {
    const name = site.area + '/' + site.kind + ';'
    for (let k = 0; k < name.length; k++) hash = Math.imul(hash ^ name.charCodeAt(k), 16777619)
  }
  return '1.' + (hash >>> 0).toString(36)
}

export function snapshot(game: Session, player: Walker, pin: string | undefined, now: number) {
  if (!['playing', 'paused', 'reading'].includes(game.phase)) return null
  const { seen, selected, inspected, opened, transfer, attempts, drive, assisted, mode, previous } = game
  const { x, y, z, yaw, pitch } = player
  return JSON.stringify({
    version: fingerprint(game.sites),
    source: game.source,
    mode,
    seed: game.file.seed,
    previous,
    elapsed: game.elapsed(now),
    attempts,
    confirmed: game.confirmed,
    assisted,
    drive,
    selected,
    seen: [...seen],
    inspected: [...inspected],
    scanned: [...game.scanned],
    opened: [...opened],
    dispatch: game.dispatch && { seen: game.dispatch.seen, picked: game.dispatch.picked },
    transfer: transfer && {
      taken: transfer.taken,
      routed: transfer.routed,
      pose: transfer.pose,
      attempts: transfer.attempts,
    },
    view: [x, y, z, yaw, pitch],
    memo: game.memo,
    trail: game.trail.save(),
    pin,
  })
}
const counter = (v: number, limit = 1e8) => Number.isInteger(v) && v >= 0 && v < limit
function populate(game: Session, data: ReturnType<typeof JSON.parse>) {
  if (
    !['hidden', 'sealed', 'open', 'carried'].includes(data.drive) ||
    typeof data.assisted !== 'boolean' ||
    !counter(data.attempts)
  )
    return false
  game.attempts = data.attempts
  game.assisted = data.assisted
  game.drive = data.drive
  if (!Array.isArray(data.seen) || !data.selected || typeof data.selected !== 'object') return false
  for (const id of data.seen) {
    if (!documents.includes(id)) return false
    game.seen.add(id)
  }
  for (const id of documents) {
    const index = data.selected[id]
    if (index === undefined) continue
    if (!game.seen.has(id) || !counter(index, game.file.docs[id].length)) return false
    game.selected[id] = index
  }
  if (!Array.isArray(data.inspected) || !Array.isArray(data.opened)) return false
  // Keep discoveries from rounds saved before fluorescent seals were introduced.
  const scans = data.scanned === undefined && game.useUV ? data.inspected : (data.scanned ?? [])
  if (!Array.isArray(scans) || scans.length > game.sites.length || (scans.length && !game.useUV)) return false
  for (const i of scans) {
    if (!counter(i, game.sites.length)) return false
    game.scanned.add(i)
  }
  for (const k of data.inspected) {
    if (game.masked(k)) return false
    if (!counter(k, game.sites.length)) return false
    game.inspected.add(k)
  }
  for (const k of data.opened) {
    if (!game.inspected.has(k)) return false
    game.opened.add(k)
  }
  if (game.inspected.has(game.destination) !== (game.drive !== 'hidden')) return false
  if (game.drive === 'sealed' && !game.sealed) return false
  if ((game.drive === 'open' || game.drive === 'sealed') && !game.opened.has(game.destination)) return false
  const t = game.transfer,
    v = data.transfer
  if (!t) return v === null
  if (!v || typeof v.routed !== 'boolean' || typeof v.taken !== 'boolean' || !counter(v.attempts))
    return false
  if (!v.pose || !['x', 'y', 'turns'].every((k) => counter(v.pose[k], 4))) return false
  t.pose = { x: v.pose.x, y: v.pose.y, turns: v.pose.turns }
  if (v.taken && !game.inspected.has(game.file.target)) return false
  t.taken = v.taken
  if (v.routed && !t.submit(t.sorter.key)) return false
  t.attempts = v.attempts
  if (data.confirmed === true) {
    if (!game.useUV || !t.routed) return false
    game.confirmed = true
  }
  const unlocked = game.drive === 'carried' || game.drive === 'open'
  if (game.photo && unlocked) return false
  if (game.dispatch) {
    if (!game.dispatch.restore(data.dispatch)) return false
    if (!game.confirmed && game.dispatch.seen.some(Boolean)) return false
    if (unlocked && !game.dispatch.correct) return false
  }
  return t.routed || (game.drive !== 'open' && game.drive !== 'carried')
}
export function restore(raw: string | null, sites: Venue[]): Checkpoint | null {
  if (!raw || raw.length > 32768) return null
  try {
    const data = JSON.parse(raw)
    if (!data || data.version !== fingerprint(sites) || !modes.includes(data.mode)) return null
    if (!counter(data.seed, 2 ** 32) || (data.previous !== -1 && !counter(data.previous, sites.length)))
      return null
    if (!Number.isFinite(data.elapsed) || data.elapsed < 0 || data.elapsed > 1e12) return null
    if (!Array.isArray(data.view) || data.view.length !== 5 || !data.view.every(Number.isFinite)) return null
    if (data.pin !== undefined && !pinTargets.has(data.pin)) return null
    const game = new Session(sites)
    const source = data.source ?? 'random'
    if (!['random', 'replay', 'daily'].includes(source)) return null
    game.start(0, data.mode, data.seed, data.previous, source)
    game.pause(data.elapsed)
    if (!populate(game, data)) return null
    game.trail.load(data.trail)
    if (typeof data.memo === 'string') game.memo = data.memo.slice(0, 600)
    return { game, view: data.view, pin: data.pin }
  } catch {
    return null
  }
}

export function restorePlayer(player: Walker, [x, y, z, yaw, pitch]: View) {
  const floor = groundAt(x, z, y)
  const surface = player.world.base(x, z, Math.min(floor + 2.2, y), 0.04, floor)
  const underShelf = !player.world.free(x, surface, z)
  if (underShelf && !player.world.free(x, surface, z, undefined, 1.1)) return false
  player.place(x, floor, z, yaw % (Math.PI * 2), Math.max(-1.535, Math.min(1.535, pitch)), underShelf)
  player.y = surface
  return true
}

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
// Each tab owns the last version it saw. A late pagehide from a dormant tab
// must never resurrect a completed case or discard another tab's work.
export function checkpointSlot(sites: Venue[], access: () => Store = () => localStorage) {
  let previous: string | null
  try {
    previous = access().getItem(storageKey)
  } catch {
    return { saved: null, write: () => 'unavailable' as const }
  }
  let changed = false
  return {
    saved: restore(previous, sites),
    write(raw: string | null) {
      try {
        const store = access()
        if (changed || store.getItem(storageKey) !== previous) {
          changed = true
          return 'conflict' as const
        }
        if (raw !== previous) {
          if (raw === null) store.removeItem(storageKey)
          else store.setItem(storageKey, raw)
          previous = raw
        }
        return 'saved' as const
      } catch {
        return 'unavailable' as const
      }
    },
  }
}
