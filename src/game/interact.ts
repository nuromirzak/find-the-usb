import * as T from 'three'
import { type Evidence, type Site, type Drawing, type Kind } from '../campus/kit'
import type { Station } from './devices'
import { spot as tennisTable } from './table-tennis'
import { table } from './billiards'
import { laptop } from '../campus/districts'
import type { CollisionWorld, Point3 } from '../campus/navigation'
import { type Session, type Mark } from './case'
import { presentation, usbModel } from './presentation'
import { transferCard, container, securityCase, evidence, siteStyle, labels } from './containers'
export type Command =
  | { type: 'sorter'; key: string }
  | { type: 'lamp' | 'tennis' | 'shuttle' | 'rest' }
  | { type: 'transfer' | 'map' | 'billiards' | 'brief' | 'unlock' | 'victory' | 'take' | 'found' }
  | { type: 'read'; doc: Evidence }
  | { type: 'notice'; text: string }
  | { type: 'say'; name: string; text: string }
export type Picks = {
  scan?: number
  label: string
  point: Point3
  use: () => Command
  sound: string
  distance: number
}
export const reach = 2.05
const origin = new T.Vector2()
const hit = new T.Vector3()
const a = new T.Vector3()
const b = new T.Vector3()
const box = new T.Box3()
const matrix = new T.Matrix4()
const ray = new T.Ray()
const localRay = new T.Ray()
const hand = new T.Vector3()
type Target = Point3 & { yaw: number; width: number; height: number; depth: number }
type SearchSite = Site & { model: ReturnType<typeof container>; progress: number; index: number }
type RecordSite = Site<Evidence> & { model: ReturnType<typeof evidence>; openness: number }
const travel = (n: number, goal: number, delta: number) =>
  n < goal ? Math.min(goal, n + delta) : Math.max(goal, n - delta)
const d2 = (p: Point3, q: Point3) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.z - q.z) ** 2

function scan(view: T.Ray, world: CollisionWorld, p: Target, limit = reach) {
  matrix.makeRotationY(p.yaw).setPosition(p.x, p.y, p.z).invert()
  localRay.copy(view).applyMatrix4(matrix)
  b.set(p.width / 2, p.height / 2, p.depth / 2)
  a.copy(b).negate()
  if (!localRay.intersectBox(box.set(a, b), hit)) return Infinity
  hit.applyMatrix4(matrix.invert())
  const distance = hit.distanceTo(view.origin)
  if (distance > limit || world.obstructed(view.origin, hit, 0.031)) return Infinity
  return distance
}
function centred(p: Site<string>, elevation: number, forward = 0) {
  return {
    x: p.x + Math.sin(p.yaw) * forward,
    y: p.y + elevation,
    z: p.z + Math.cos(p.yaw) * forward,
    yaw: p.yaw,
  }
}
function holderTarget(item: SearchSite) {
  const { progress, kind } = item
  const { lid, width, depth } = siteStyle(kind)
  const amount = kind === 'drawer' ? progress * 0.18 : kind === 'radio' ? progress * 0.077 : 0
  const height = Math.max(0.131, lid + 0.041)
  return {
    ...centred(item, height * 0.5, amount),
    height,
    width: width + 0.039,
    depth: depth + 0.039 + 0.47 * amount,
  }
}
function action(item: SearchSite, game: Session, mark: Mark) {
  const { index, kind } = item
  const style = siteStyle(kind)
  if (index === game.file.target && game.transfer && !game.transfer.taken && game.opened.has(index)) {
    return {
      label: 'Take punch card',
      sound: 'paper',
      use: (): Command =>
        game.takeTransfer() ? { type: 'transfer' } : { type: 'notice', text: 'Already filed' },
    }
  }
  const found = game.opened.has(index) && index === game.destination
  if (found && game.drive === 'sealed')
    return { label: 'Inspect sealed case', sound: 'button', use: (): Command => ({ type: 'unlock' }) }
  if (found && game.drive === 'open')
    return {
      label: 'Take USB drive',
      sound: 'pickup',
      use: (): Command => (game.collect() ? { type: 'take' } : { type: 'notice', text: 'Already collected' }),
    }
  const label = game.opened.has(index) ? 'Close ' + kind : style.verb
  return {
    label: label + '  ·  ' + mark,
    sound: style.sound,
    use: (): Command => {
      const state = game.search(index)
      if (state === 'transfer') return { type: 'notice', text: 'Rerouted. Take the punch card.' }
      if (state === 'closed') return { type: 'notice', text: 'Closed' }
      if (state === 'empty') return { type: 'notice', text: emptyText(kind) }
      return { type: 'found' }
    },
  }
}
function emptyText(kind: Kind) {
  switch (kind) {
    case 'case':
      return 'Another adapter. Nobody owns this one.'
    case 'tote':
      return 'A visitor badge. No drive.'
    case 'drawer':
      return 'Three pens. Probably one that works.'
    case 'tin':
      return 'Two biscuits. Someone has hidden the good ones.'
    case 'carton':
      return 'Fresh rolls for the receipt printer.'
    case 'radio':
      return 'A mixtape. Side B says “Traffic on Al-Farabi”.'
    case 'album':
      return 'Instant prints from the last team hike.'
    case 'folder':
      return 'Minutes from a meeting about meetings.'
  }
}
function makeSearchModel(scene: T.Scene, site: Site, index: number): SearchSite {
  const model = container(site.kind)
  model.root.position.set(site.x, site.y, site.z)
  model.root.rotation.y = site.yaw
  scene.add(model.root)
  return { ...site, model, index, progress: 0 }
}
function makeRecord(scene: T.Scene, clue: Site<Evidence>): RecordSite {
  const model = evidence(clue.kind)
  model.root.position.set(clue.x, clue.y, clue.z)
  model.root.rotation.y = clue.yaw
  scene.add(model.root)
  return { ...clue, model, openness: 0 }
}
export function interactions(
  scene: T.Scene,
  drawings: Drawing[],
  game: Session,
  world: CollisionWorld,
  stations: Station[] = [],
) {
  const items = drawings.flatMap((d) => d.sites).map((s, i) => makeSearchModel(scene, s, i))
  const logs = drawings.flatMap((d) => d.clues).map((clue) => makeRecord(scene, clue))
  const show = presentation(scene)
  const { drive, shadow } = usbModel(scene)
  let card: T.Group | undefined
  const seal = securityCase()
  scene.add(seal.base)
  let sealProgress = 0
  let pickup = 0

  function reset() {
    for (const { model, index } of items)
      model.configure(
        game.file.marks[index],
        index === game.destination || (!!game.transfer && index === game.file.target),
        game.masked(index),
      )
    for (const site of items) {
      site.progress = game.opened.has(site.index) ? 1 : 0
      site.model.pose(site.progress)
    }
    sealProgress = game.drive === 'open' || game.drive === 'carried' ? 1 : 0
    pickup = game.drive === 'carried' ? 1 : 0
    if (card) {
      scene.remove(card)
      card.traverse((child) => {
        if (child instanceof T.Mesh) {
          child.geometry.dispose()
          if (child.material.map) {
            child.material.map.dispose()
            child.material.dispose()
          }
        }
      })
      card = undefined
    }
    if (game.transfer) {
      card = transferCard(Object.values(game.transfer.holes))
      scene.add(card)
    }
    seal.base.visible = drive.visible = false
    shadow.visible = true
    drive.rotation.set(0, 0, 0)
    drive.scale.setScalar(1)
    for (const log of logs) {
      log.openness = game.seen.has(log.kind) ? 1 : 0
      log.model.clip.rotation.x = -log.openness * 0.92
    }
    show.reset()
  }
  function aim(camera: T.PerspectiveCamera): Picks | null {
    camera.updateMatrixWorld()
    ray.origin.copy(camera.position)
    ray.direction.set(origin.x, origin.y, 0.5).unproject(camera).sub(camera.position).normalize()
    let best: Picks | null = null
    let dist = Infinity
    for (const p of items) {
      if (d2(p, ray.origin) > 7.8) continue
      const distance = scan(ray, world, holderTarget(p))
      if (distance >= dist) continue
      const open = game.opened.has(p.index)
      if ((open && p.progress < 0.77) || (!open && p.progress > 0.25)) continue
      if (open && p.index === game.destination && game.drive === 'open' && sealProgress < 0.78) continue
      dist = distance
      best = game.masked(p.index)
        ? {
            point: p,
            distance,
            scan: p.index,
            label: 'Switch on UV lamp',
            sound: 'lamp',
            use: () => ({ type: 'lamp' }),
          }
        : { ...action(p, game, game.file.marks[p.index]), distance, point: p }
    }
    for (const p of logs) {
      if (d2(p, ray.origin) > 7.8) continue
      const point = { ...centred(p, 0.205), width: 0.464, height: 0.44, depth: 0.328 }
      const distance = scan(ray, world, point)
      if (distance >= dist) continue
      dist = distance
      best = {
        point: p,
        distance,
        label: 'Read ' + labels[p.kind].toLowerCase(),
        sound: 'page',
        use: () => {
          game.read(p.kind)
          return { type: 'read', doc: p.kind }
        },
      }
    }
    for (const station of stations) {
      if (d2(station.spot, ray.origin) > 11) continue
      const distance = scan(ray, world, station.spot, station.spot.kind === 'person' ? 2.93 : reach)
      if (distance >= dist) continue
      dist = distance
      best = { point: station.spot, distance, label: station.label(), sound: station.sound, use: station.use }
    }
    if (d2(tennisTable, ray.origin) < 16) {
      const distance = scan(ray, world, tennisTable)
      if (distance < dist) {
        dist = distance
        best = {
          point: tennisTable,
          distance,
          label: 'Play table tennis',
          sound: 'button',
          use: () => ({ type: 'tennis' }),
        }
      }
    }
    if (d2(table, ray.origin) < 15) {
      const distance = scan(ray, world, {
        ...table,
        yaw: 0,
        width: 2 * table.halfX + 0.302,
        depth: 2 * table.halfZ + 0.302,
        height: 0.195,
      })
      if (distance < dist) {
        dist = distance
        best = {
          point: table,
          distance,
          label: 'Play pool',
          sound: 'button',
          use: () => ({ type: 'billiards' }),
        }
      }
    }
    if (d2(laptop, ray.origin) < 7.8) {
      const distance = scan(ray, world, { ...laptop, yaw: 0, width: 0.489, height: 0.304, depth: 0.393 })
      const ready = game.drive === 'carried'
      if (distance < dist)
        best = {
          point: laptop,
          distance,
          label: ready ? 'Plug in USB' : 'Read demo brief',
          sound: ready ? 'plug' : 'button',
          use: () => (ready && game.plug(performance.now()) ? { type: 'victory' } : { type: 'brief' }),
        }
    }
    return best
  }

  function update(camera: T.PerspectiveCamera, dt: number, reveal: number) {
    let dirty = false
    show.update(camera.position)
    for (const log of logs) {
      const goal = game.seen.has(log.kind) ? 1 : 0
      if (log.openness !== goal) {
        log.openness = travel(log.openness, goal, dt * 3)
        log.model.clip.rotation.x = -log.openness * 0.92
        dirty = true
      }
    }
    for (const index of items) {
      const distance = d2(camera.position, index)
      index.model.root.visible = distance < 26 * 26
      const target = game.opened.has(index.index) ? 1 : 0
      if (target === index.progress) continue
      index.progress = travel(index.progress, target, dt * 2.76)
      index.model.pose(index.progress)
      dirty = true
    }
    const source = items[game.file.target]
    if (card)
      card.visible =
        !!game.transfer && !game.transfer.taken && source.model.root.visible && source.progress > 0.15
    if (card?.visible) {
      const pose = source.model.pose(source.progress)
      const loc = centred(source, pose.y + 0.009, pose.z)
      card.position.set(loc.x, loc.y, loc.z)
      card.rotation.y = source.yaw - 0.038
    }
    const holder = items[game.destination]
    const pos = holder.model.pose(holder.progress)
    const point = centred(holder, pos.y, pos.z)
    seal.base.visible = holder.progress > 0.27 && game.drive !== 'hidden' && holder.model.root.visible
    seal.base.position.set(point.x, point.y, point.z)
    seal.base.rotation.y = point.yaw
    const raised = game.drive !== 'hidden' && game.drive !== 'sealed'
    const opening = raised && holder.progress > 0.76 ? 1 : 0
    if (sealProgress !== opening) {
      sealProgress = travel(sealProgress, opening, dt * 3.75)
      dirty = true
    }
    seal.lid.rotation.x = -sealProgress * 1.88
    if (game.drive === 'plugged') {
      drive.visible = true
      shadow.visible = false
      show.insert(drive, reveal)
      return true
    }
    const taking = game.drive === 'carried'
    if (taking && pickup < 1) {
      pickup = travel(pickup, 1, dt * 1.61)
      dirty = true
    }
    drive.visible = taking ? pickup < 1 : seal.base.visible && sealProgress > 0.27
    if (!drive.visible) return dirty
    drive.position.copy(seal.base.position)
    drive.position.y += 0.036
    drive.rotation.y = holder.yaw - 0.06
    shadow.visible = !taking
    if (taking) {
      const t = T.MathUtils.smootherstep(pickup, 0, 1)
      hand
        .set(0.17, -0.112 - 0.39 * Math.pow(t, 4), -0.38)
        .applyQuaternion(camera.quaternion)
        .add(camera.position)
      drive.position.lerp(hand, t)
      drive.position.y += Math.sin(t * Math.PI) * 0.13
      drive.rotation.y = T.MathUtils.lerp(holder.yaw - 0.06, camera.rotation.y - 0.89, t)
      drive.rotation.x = -t * 0.54
    }
    return dirty
  }
  reset()
  return { aim, update, reset, show, logs, items }
}
