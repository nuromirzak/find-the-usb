import { test } from 'node:test'
import assert from 'node:assert/strict'
import { WalkLog } from '../src/game/trail.ts'
import { Session } from '../src/game/case.ts'
import { snapshot, restore } from '../src/game/checkpoint.ts'
import { mapSvg } from '../src/game/map.ts'
import { createDrawings } from '../src/campus/build.ts'
const sites = createDrawings().flatMap((d) => d.sites)
test('The route separates floors and never draws across a relocation', () => {
  const log = new WalkLog()
  const visit = (x, z, level) => log.track({ x, z, level })
  visit(0, 32, 1)
  for (let i = 1; i < 201; i++) visit(0, 32 - i / 10, 1)
  visit(0, 11.9, 0)
  for (let i = 1; i <= 80; i++) visit(0, 11.9 + i / 10, 0)
  visit(45, 24, 0)
  visit(44, 24, 0)
  const ground = log.path(0)
  const upper = log.path(1)
  assert.equal(ground.match(/M/g)?.length, 2)
  assert.equal(upper.match(/M/g)?.length, 1)
  assert.ok(upper.length < 110, 'compress long straight runs')
  assert.ok(Math.abs(log.metres - 29.1) < 0.001)
  assert.match(upper, /^M570 695/)
  assert.match(ground, /M1020 615L1010 615/)
  assert.equal(log.visited.has('motor'), true)
  assert.equal(log.visited.has('demo'), true)
})
test('The search layer can only plot known positions', () => {
  const log = new WalkLog()
  log.track({ x: 0, z: 32, level: 1 })
  log.track({ x: 0, z: 31, level: 1 })
  const seen = [
    { x: 1, z: 34, level: 1, checked: true },
    { x: 3, z: 32, level: 0, checked: false },
  ]
  const opts = { trail: log, discoveries: seen }
  const map = mapSvg(1, [], opts)
  assert.ok(map.includes(log.path(1)))
  assert.equal(map.match(/data-search=/g)?.length, 1)
  assert.match(map, /data-search="checked"/)
  assert.match(mapSvg(0, [], opts), /data-search="scanned"/)
  assert.doesNotMatch(mapSvg(1, []), /data-search=/)
})
test('A long search survives saving locally, corrupt route data cannot cost the case', () => {
  const game = new Session(sites)
  game.start(0, 'master', 725)
  for (let i = 0; i < 12000; i++)
    game.trail.track({ x: -50 + Math.cos(i * 0.51), z: -30 + Math.sin(i * 0.51), level: 1 })
  const raw = snapshot(game, { x: 0, y: 0, z: 1, yaw: 0, pitch: 0 }, undefined, 8300)
  assert.ok(raw.length < 30000)
  const log = restore(raw, sites).game.trail
  assert.deepEqual(log.path(1), game.trail.path(1))
  assert.deepEqual(log.visited, game.trail.visited)
  assert.ok(Math.abs(game.trail.metres - log.metres) < 0.01)
  for (const trail of [undefined, null, {}, { points: ['"><svg>'], metres: 1, visited: ['archive'] }]) {
    const reset = restore(JSON.stringify({ ...JSON.parse(raw), trail }), sites)
    assert.equal(reset.game.trail.path(1), '')
  }
  game.start(0, 'hard', 22)
  assert.equal(game.trail.metres, 0)
  assert.equal(game.trail.visited.size, 0)
})
test('Stepping over a room boundary registers even inside the path sampling interval', () => {
  const log = new WalkLog()
  log.track({ x: 0, z: 36.3, level: 0 })
  assert.ok(!log.visited.has('reception'))
  log.track({ x: 0, z: 36, level: 0 })
  assert.ok(log.visited.has('reception'))
  assert.equal(log.save().points.length, 1)
})
