import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/game/case.ts'
import { createDrawings } from '../src/campus/build.ts'
import { TagReader } from '../src/game/reader.ts'
import { snapshot, restore } from '../src/game/checkpoint.ts'
import { Walker, CollisionWorld } from '../src/campus/navigation.ts'
import { start } from '../src/campus/districts.ts'
const sites = createDrawings().flatMap((d) => d.sites)

test('Only a steady beam reads a concealed tag, at 10 to 144 frames per second', () => {
  for (const fps of [10, 30, 60, 144]) {
    const reader = new TagReader()
    const n = Math.floor(0.48 * fps)
    for (let i = 0; i < n; i++) assert.equal(reader.aim(1 / fps, 7), false)
    assert.equal(reader.aim(0.04, 4), false)
    assert.ok(reader.progress < 0.11)
    reader.aim(0.1, undefined)
    assert.equal(reader.progress, 0)
    let scanned = false
    for (let i = 0; i < fps * 0.71; i++) scanned = reader.aim(1 / fps, 7) || scanned
    assert.ok(scanned)
  }
})

test('Master prevents opening before a scan, saves the marks and resets on a new case', () => {
  const game = new Session(sites)
  game.start(0, 'master', 504)
  const id = game.file.target
  assert.equal(game.search(id), 'masked')
  assert.equal(game.inspected.size, 0)
  assert.equal(game.identify(id), true)
  assert.equal(game.identify(id), false)
  assert.equal(game.identify(-1), false)
  assert.equal(game.masked(id), false)
  assert.equal(game.search(id), 'transfer')
  const p = new Walker(new CollisionWorld([]))
  p.place(start.x, start.y, start.z)
  const raw = snapshot(game, p, undefined, 905)
  const copy = restore(raw, sites).game
  assert.equal(copy.masked(id), false)
  assert.equal(copy.masked(game.destination), true)
  assert.equal(copy.identify(game.destination), false)
  assert.equal(restore(JSON.stringify({ ...JSON.parse(raw), scanned: [-4] }), sites), null)
  const legacy = JSON.parse(raw)
  delete legacy.scanned
  assert.equal(restore(JSON.stringify(legacy), sites).game.masked(id), false)
  game.start(0, 'master', 301)
  assert.equal(game.masked(id), true)
  game.start(0, 'expert', 301)
  assert.equal(game.masked(id), false)
  assert.equal(game.search(game.file.target), 'transfer')
})
