import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { plots } from '../src/campus/layout.ts'
import { Session } from '../src/game/case.ts'
import { viewpoint, matchView } from '../src/game/viewpoints.ts'
import { poses, readings } from '../src/game/transfer.ts'
import { buildGrid } from './route-map.mjs'
import { pilot } from './pilot.mjs'

const grid = buildGrid()
const printed = plots.filter((a) => a.landmark)
test('All 27 photo positions can be reached in the real walking model and matched without exact pixels', () => {
  assert.equal(printed.length, 27)
  const route = pilot(grid)
  for (const area of printed) {
    const v = viewpoint(area.id)
    const file = new URL('../assets/clues/courier/' + area.id + '.webp', import.meta.url)
    assert.ok(statSync(file).size > 2400)
    route.reset()
    route.follow({ view: v })
    assert.ok(matchView(v, route.player).matched, area.id)
    assert.equal(matchView(v, { ...v, eye: v.y + 1.62, yaw: v.yaw + Math.PI }).matched, false)
    assert.equal(matchView(v, { ...v, eye: v.y + 0.91 }).matched, false)
    assert.ok(matchView(v, { ...v, eye: v.y + 1.62, yaw: v.yaw + 2 * Math.PI + 0.217 }).matched)
    route.follow('laptop')
  }
})
test('Master validates a local camera pose and prevents an early unlock', () => {
  const game = new Session(grid.sites)
  game.start(0, 'master', 733)
  const t = game.transfer
  const v = viewpoint(game.sites[game.destination].area)
  const exact = { ...v, eye: v.y + 1.62 }
  assert.ok(game.sealed)
  assert.equal(game.photograph(exact), false)
  game.identify(game.file.target)
  game.search(game.file.target)
  game.takeTransfer()
  game.identify(game.destination)
  game.search(game.destination)
  t.pose = poses.find((p) => {
    const values = readings(t.grid, t.holes, p)
    return Object.entries(t.stamps).every(([name, value]) => values[name] === value)
  })
  assert.ok(t.submit(t.sorter.key))
  assert.equal(game.photo.id, v.id)
  assert.equal(game.unlock(t.seal), false)
  assert.equal(game.photograph({ ...exact, x: 120 }), false)
  assert.equal(game.photograph({ ...exact, pitch: -1.33 }), false)
  game.pause(300)
  assert.equal(game.photograph(exact), false)
  game.resume(800)
  assert.equal(game.photograph(exact), true)
  assert.equal(game.photo, undefined)
  assert.ok(game.unlock(t.seal))
  assert.ok(game.collect())
  assert.ok(game.plug(883))
})
