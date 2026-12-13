import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blueprint, rise } from '../src/campus/kit.ts'
import { plot, stairs } from '../src/campus/layout.ts'
import { building } from '../src/campus/shell.ts'
import { CollisionWorld, Walker, groundAt } from '../src/campus/navigation.ts'

const layout = building()
const world = new CollisionWorld(layout.flatMap((d) => d.blocks))
const forward = { forward: 1, right: 0 }
function walk(person, input, seconds, fps = 60) {
  for (let i = 0; i < Math.round(seconds * fps); i++) person.update(1 / fps, input)
}
for (const x of [-32, 32, -2.34, 2.84]) {
  test('Free traversal up and down the stair at ' + x, () => {
    const stair = stairs.find((s) => Math.abs(s.x - x) < s.w / 2)
    const player = new Walker(world)
    player.place(x, 0, stair.foot + 0.84)
    walk(player, forward, 6)
    assert.ok(player.z < stair.top, 'stopped before landing ' + player.z)
    assert.equal(player.y, rise)
    walk(player, { forward: -1, right: 0 }, 7)
    assert.ok(player.z > stair.foot)
    assert.equal(player.y, 0)
  })
}
test('Both belts move an idle rider in the correct direction', () => {
  const up = new Walker(world)
  up.place(-4.3, 0, 20.92)
  const down = new Walker(world)
  down.place(4.3, rise, 8.12)
  walk(up, { forward: 0, right: 0 }, 18)
  walk(down, { forward: 0, right: 0 }, 18)
  assert.equal(up.y, rise)
  assert.equal(down.y, 0)
})
test('Standing under a landing cannot teleport through the ceiling', () => {
  const player = new Walker(world)
  player.place(-2.32, 0, 6)
  walk(player, { forward: -1, right: 0, sprint: true }, 1, 12)
  assert.ok(player.z < 8)
  assert.equal(player.y, 0)
})
test('Player cannot enter the opening from the upper rim', () => {
  const player = new Walker(world)
  player.place(6, rise, 16)
  walk(player, { forward: 0, right: -1 }, 1)
  assert.ok(player.x > 5.3)
  assert.equal(player.y, rise)
})
test('Capsule slides against an oblique wall, occludes rays, and never tunnels', () => {
  const drawing = blueprint(plot('test', 'Test', 0, -4, 4, -4, 4), (s) =>
    s.wall('glass', 0, 0, 14, 0.018, 3, 0, Math.PI / 4),
  )
  const colliders = new CollisionWorld(drawing.blocks)
  const player = new Walker(colliders)
  player.place(0, 0, 1)
  walk(player, { ...forward, sprint: true }, 0.8, 10)
  assert.ok(player.x > 1 && player.z < 0)
  assert.ok(player.x + player.z >= 0.33)
  assert.ok(colliders.obstructed({ x: 0, y: 1, z: 1 }, { x: 0, y: 1.3, z: -0.2 }))
  assert.ok(!colliders.obstructed({ x: 0, y: 1, z: 1 }, { x: 0, y: 1.3, z: 0.03 }))
})
test('Jump lands and crouch respects head clearance', () => {
  const colliders = new CollisionWorld([{ x: 0, y: 1.2, z: 0, w: 2, d: 2, h: 0.5, yaw: 0 }])
  const player = new Walker(colliders)
  player.place(0, 0, 2)
  walk(player, { ...forward, crouch: true }, 1.2)
  assert.ok(Math.abs(player.z) < 1)
  walk(player, { forward: 0, right: 0 }, 0.5)
  assert.ok(player.eye < 1.2)
  walk(player, forward, 1.5)
  assert.ok(player.eye > 1.5)
  walk(player, { forward: 0, right: 0, jump: true }, 0.15)
  assert.ok(player.y > 0.19)
  walk(player, { forward: 0, right: 0 }, 1.3)
  assert.equal(player.y, 0)
})
test('Long flat walk consistent across display refresh rates', () => {
  const coords = [24, 60, 120].map((hz) => {
    const player = new Walker(new CollisionWorld([]))
    player.place(2, 0, 10)
    walk(player, forward, 2, hz)
    return player.z
  })
  assert.ok(Math.max(...coords) - Math.min(...coords) < 0.03)
  assert.ok(groundAt(-32, -4.5, 0) > 2.65)
})
