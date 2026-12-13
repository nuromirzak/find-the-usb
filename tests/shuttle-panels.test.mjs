import test from 'node:test'
import assert from 'node:assert/strict'
import { Euler, Vector3 } from 'three'
import { createDrawings } from '../src/campus/build.ts'
import { halfDepth, halfWidth, pavementY } from '../src/campus/layout.ts'
import { CollisionWorld, Walker } from '../src/campus/navigation.ts'
import { stops } from '../src/campus/shuttle.ts'

const drawings = createDrawings()
const panels = drawings.find((d) => d.area.id === 'outdoor-shuttles')
const shell = drawings.find((d) => d.area.id === 'structure0')
const world = new CollisionWorld(drawings.flatMap((d) => d.blocks))
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const forward = (stop) => new Vector3(Math.sin(stop.yaw), 0, Math.cos(stop.yaw))
const offset = (stop, step) => new Vector3(stop.x, stop.y, stop.z).addScaledVector(forward(stop), step)

test('All four street timetables match their compass sides and omit case-specific information', () => {
  assert.deepEqual(
    stops.map((stop) => stop.key),
    ['North', 'East', 'South', 'West'],
  )
  assert.equal(panels.blocks.length, 0)
  assert.ok(panels.labels.every(({ label }) => !/[0-9]/.test(label)))
  for (const [index, stop] of stops.entries()) {
    const outward = forward(stop)
    const [x, z] = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ][index]
    assert.ok(outward.dot(new Vector3(x, 0, z)) > 0.9999, stop.key)
    assert.ok((x ? x * stop.x - halfWidth : z * stop.z - halfDepth) > 0, stop.key)
    const signs = panels.labels.filter((p) => dist(p, stop) < 1)
    for (const copy of [stop.key, 'SHUTTLE', 'Timetable']) {
      const label = signs.find((s) => s.label === copy)
      assert.ok(label, stop.key + ' missing ' + copy)
      assert.ok(forward(label).dot(outward) > 0.9999, stop.key)
    }
  }
})

test('The complete housing fits one solid facade bay and projects at most 12 cm', () => {
  for (const stop of stops) {
    const normal = forward(stop)
    const bay = shell.parts.find(
      (p) =>
        (p.mat === 'stone' || p.mat === 'white') &&
        dist(p, stop) < 0.3 &&
        p.y - p.h / 2 < 1 &&
        p.y + p.h / 2 > 3,
    )
    assert.ok(bay, stop.key + ' requires an opaque bay')
    const base = new Vector3(bay.x, bay.y, bay.z)
    const lateral = new Vector3(normal.z, 0, -normal.x)
    const gap = []
    for (const part of panels.parts.filter((p) => dist(p, stop) < 1.5)) {
      const euler = new Euler(part.rx, part.yaw, part.rz, 'YXZ')
      const origin = new Vector3(part.x, part.y, part.z).sub(base)
      for (let i = 0; i < 8; i++) {
        const corner = new Vector3(
          ((i & 1 ? 1 : -1) * part.w) / 2,
          ((i & 2 ? 1 : -1) * part.h) / 2,
          ((i & 4 ? 1 : -1) * part.d) / 2,
        )
          .applyEuler(euler)
          .add(origin)
        assert.ok(Math.abs(lateral.dot(corner)) < bay.w / 2, stop.key)
        assert.ok(Math.abs(corner.y) < bay.h / 2, stop.key)
        gap.push(normal.dot(corner) - bay.d / 2)
      }
    }
    assert.ok(Math.abs(Math.min(...gap)) < 0.001, stop.key + ' is flush')
    assert.ok(Math.max(...gap) <= 0.12, stop.key + ' leaves a clear footpath')
  }
})

test('Every stop is readable from the pavement, never through the wall', () => {
  const player = new Walker(world)
  for (const stop of stops) {
    const start = offset(stop, 2.5)
    player.place(start.x, pavementY, start.z, stop.yaw)
    while (dist(player, stop) > 1) {
      const before = dist(player, stop)
      player.update(1 / 60, { forward: 1, right: 0 })
      assert.ok(dist(player, stop) < before, stop.key + ' approach blocked')
      assert.ok(player.grounded)
    }
    assert.ok(world.free(player.x, player.y, player.z))
    assert.equal(world.obstructed({ x: player.x, y: player.eye, z: player.z }, stop), false, stop.key)
    assert.equal(world.obstructed(offset(stop, -1), stop), true, stop.key)
  }
})
