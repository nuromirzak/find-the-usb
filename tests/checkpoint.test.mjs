import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session, modes } from '../src/game/case.ts'
import { poses, readings } from '../src/game/transfer.ts'
import { createDrawings } from '../src/campus/build.ts'
import { CollisionWorld, Walker } from '../src/campus/navigation.ts'
import { start } from '../src/campus/districts.ts'
import { snapshot, restore, restorePlayer, checkpointSlot } from '../src/game/checkpoint.ts'
const campus = createDrawings()
const sites = campus.flatMap((d) => d.sites)
const player = new Walker(new CollisionWorld(campus.flatMap((d) => d.blocks)))
player.place(start.x, start.y, start.z, start.yaw, start.pitch)
const fresh = (mode) => {
  const game = new Session(sites)
  game.start(0, mode, 37)
  game.start(1180, mode, 652149)
  return game
}
function reload(game) {
  const raw = snapshot(game, player, 'motor', 6180)
  const save = restore(raw, sites)
  assert.ok(save)
  const copy = save.game
  assert.deepEqual(copy.file, game.file)
  assert.deepEqual(copy.transfer, game.transfer)
  assert.equal(copy.confirmed, game.confirmed)
  assert.equal(copy.mode, game.mode)
  assert.equal(copy.destination, game.destination)
  assert.equal(copy.phase, 'paused')
  assert.equal(copy.elapsed(100000), game.elapsed(6180))
  assert.equal(copy.attempts, game.attempts)
  assert.equal(copy.drive, game.drive)
  assert.deepEqual(copy.inspected, game.inspected)
  assert.deepEqual(copy.opened, game.opened)
  assert.deepEqual(copy.seen, game.seen)
  assert.deepEqual(copy.selected, game.selected)
  assert.equal(copy.memo, game.memo)
  assert.equal(save.pin, 'motor')
  copy.resume(6180)
  return copy
}
for (const mode of modes)
  test('Restore a replay in ' + mode + ' without resetting time or re-rolling the routes', () => {
    let game = fresh(mode)
    game.memo = 'BAY 09\nN and M stay in the notebook ➜ <b>South</b>'
    game.read('cup')
    game.selected.cup = 0
    game.read('van')
    game.selected.van = 4
    game.identify((game.destination + 3) % sites.length)
    game.search((game.destination + 3) % sites.length)
    game = reload(game)
    game.identify(game.destination)
    game.search(game.destination)
    if (game.transfer) {
      game.identify(game.file.target)
      game.search(game.file.target)
      game = reload(game)
      assert.ok(game.takeTransfer())
      game.transfer.pose = { x: 2, y: 1, turns: 2 }
      game.transfer.attempts = 3
      game = reload(game)
      const t = game.transfer
      t.pose = poses.find((p) => {
        const values = readings(t.grid, t.holes, p)
        return Object.entries(t.stamps).every(([name, stamp]) => values[name] === stamp)
      })
      assert.ok(t.submit(t.sorter.key))
    }
    game = reload(game)
    if (game.photo) {
      const view = game.photo
      assert.ok(game.photograph({ ...view, eye: view.y + 1.62 }))
      game = reload(game)
    }
    if (game.dispatch) {
      const run = game.dispatch
      assert.ok(!game.unlock(run.seal))
      assert.ok(game.readStop(run.from))
      run.pick(0, 3)
      game = reload(game)
      assert.equal(game.dispatch.seen[0], true)
      assert.equal(game.dispatch.picked[0], 3)
      assert.ok(game.readStop(run.to))
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
          if (game.dispatch.correct) break
          if (game.dispatch.picked[0] !== i) game.dispatch.pick(0, i)
          if (game.dispatch.picked[1] !== j) game.dispatch.pick(1, j)
        }
      }
      assert.ok(game.dispatch.correct)
      game = reload(game)
      assert.ok(!game.unlock(game.transfer.seal))
    }
    if (game.sealed) {
      assert.equal(game.unlock(''), false)
      assert.ok(game.unlock(game.dispatch?.seal ?? game.transfer?.seal ?? game.file.code))
    }
    game = reload(game)
    assert.ok(game.collect())
    game.browse(6290)
    game = reload(game)
    assert.ok(game.plug(6400))
    assert.equal(snapshot(game, player, undefined, 6600), null)
  })
test('Skip damaged or out-of-date sessions safely', () => {
  const value = snapshot(fresh('expert'), player, undefined, 3401)
  for (const v of [null, '', '{}', 'null', '[]', '{', 'garbage', '"ab"'])
    assert.equal(restore(v, sites), null)
  for (const patch of [
    { mode: 'no' },
    { drive: 'carried' },
    { elapsed: -1 },
    { seen: ['fake'] },
    { opened: [-3] },
    { transfer: { routed: true } },
    { seed: 'milk' },
    { previous: 999 },
    { view: [0, 0, 0, 0, 'pitch'] },
  ]) {
    assert.equal(restore(JSON.stringify({ ...JSON.parse(value), ...patch }), sites), null)
  }
  assert.equal(restore(value, sites.slice(1)), null)
  assert.equal(restore(value, [...sites].reverse()), null)
})
test('Restore a safe viewpoint, including the side staircase, and reject walls', () => {
  const copy = new Walker(player.world)
  const save = restore(snapshot(fresh('expert'), player, undefined, 1350), sites)
  assert.equal(restorePlayer(copy, save.view), true)
  for (const key of ['x', 'y', 'z', 'yaw', 'pitch']) assert.equal(copy[key], player[key])
  assert.equal(restorePlayer(copy, [100, 0, 300, 0, 0]), false)
  const b = player.world.solids.find((b) => b.h > 2 && b.y === 0 && Math.abs(b.x) < 56)
  assert.equal(restorePlayer(copy, [b.x, 0, b.z, 0, 0]), false)
  const { x, top, foot } = stairs.at(-1)
  const z = (top + foot) / 2
  assert.equal(restorePlayer(copy, [x, 2.7, z, 1.3, 0]), true)
  assert.equal(copy.onStairs, true)
})
import { stairs } from '../src/campus/layout.ts'

test('A stale tab cannot erase newer progress or resurrect a completed game', () => {
  let value = snapshot(fresh('courier'), player, undefined, 1350)
  const access = () => ({
    getItem: () => value,
    setItem: (_, raw) => {
      value = raw
    },
    removeItem: () => {
      value = null
    },
  })
  const first = checkpointSlot(sites, access)
  const second = checkpointSlot(sites, access)
  assert.equal(first.saved.game.mode, 'courier')
  const newer = snapshot(fresh('master'), player, undefined, 5671)
  assert.equal(second.write(newer), 'saved')
  assert.equal(first.write(null), 'conflict')
  assert.equal(value, newer)
  const third = checkpointSlot(sites, access)
  assert.equal(second.write(null), 'saved')
  assert.equal(third.write(newer), 'conflict')
  assert.equal(value, null)
})

test('Restoring beneath a low shelf keeps a safe crouch until the player clears the edge', () => {
  const p = new Walker(player.world)
  const x = 44.14,
    z = -5.855
  assert.ok(!p.world.free(x, 0, z))
  assert.ok(p.world.free(x, 0, z, undefined, 1.1))
  assert.equal(restorePlayer(p, [x, 0, z, 0, 0]), true)
  assert.ok(p.crouched && p.eye < 1.1)
  p.update(0.1, { forward: 0, right: 0 })
  assert.ok(p.crouched && p.eye < 1.1)
  p.place(start.x, start.y, start.z)
  assert.ok(!p.crouched && p.eye > 7)
})
