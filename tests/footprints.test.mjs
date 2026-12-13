import assert from 'node:assert/strict'
import test from 'node:test'
import { WetSteps } from '../src/game/footprints.ts'
import { halfDepth, pavementY } from '../src/campus/layout.ts'

function crossEntry(start = 43, changes = {}) {
  const trail = new WetSteps()
  const player = {
    x: 0,
    y: start > halfDepth ? pavementY : 0,
    z: start,
    yaw: 0,
    grounded: true,
    walking: true,
    onStairs: false,
    speed: 2.8,
    ...changes,
  }
  trail.update(player, 0, true)
  function walk(metres, rain = true) {
    for (let step = 0; step < metres * 8; step++) {
      player.z -= 0.125
      player.y = player.z > halfDepth ? pavementY : 0
      trail.update(player, 0.125 / player.speed, rain)
    }
  }
  return { trail, player, walk }
}

test('Wet footwear alternates with distance, with wider spacing when running', () => {
  const { trail, walk } = crossEntry()
  walk(4)
  assert.deepEqual(
    trail.marks.map((p) => p.side),
    [-1, 1, -1, 1],
  )
  for (const p of trail.marks) {
    assert.equal(Math.sign(p.x), p.side)
    assert.ok(p.y > pavementY && p.y < 0)
    assert.ok(p.opacity > 0 && p.opacity <= 0.65)
  }
  const run = crossEntry(43, { speed: 5.2 })
  run.walk(4)
  assert.equal(run.trail.marks.length, 2)
})

test('The entrance mat stays clean and a few prints grow fainter on the stone', () => {
  const { trail, walk } = crossEntry()
  walk(15)
  assert.equal(
    trail.marks.some((p) => p.z >= 34.37 && p.z <= 38),
    false,
  )
  const stone = trail.marks.filter((p) => p.y > 0)
  assert.ok(stone.length >= 2 && stone.length <= 4)
  assert.ok(stone.every((p, i) => p.z > 29.5 && (!i || p.strength < stone[i - 1].strength)))
  const indoor = crossEntry(34)
  indoor.walk(5)
  assert.equal(indoor.trail.marks.length, 0)
})

test('Waiting on the mat dries the soles and stationary prints fade away', () => {
  const { trail, player, walk } = crossEntry()
  walk(7)
  assert.ok(trail.marks.length > 0)
  const length = trail.marks.length
  const last = trail.marks.at(-1)
  const initial = last.opacity
  trail.update(player, 2, true)
  assert.equal(trail.marks.length, length)
  assert.ok(last.opacity > 0 && last.opacity < initial)
  trail.update(player, 18, true)
  assert.equal(trail.marks.length, 0)
  walk(6)
  assert.equal(trail.marks.length, 0)
})

test('Dry weather, stairs, airborne and sliding movement never leave marks', () => {
  for (const changes of [{ onStairs: true }, { grounded: false }, { walking: false }]) {
    const { trail, walk } = crossEntry(43, changes)
    walk(4)
    assert.equal(trail.marks.length, 0)
  }
  const { trail, walk } = crossEntry()
  walk(2)
  assert.equal(trail.marks.length, 2)
  walk(2, false)
  assert.equal(trail.marks.length, 0)
  walk(9)
  assert.ok(trail.marks.length > 0)
  trail.reset()
  assert.equal(trail.marks.length, 0)
  walk(2)
  assert.equal(trail.marks.length, 0)
})
