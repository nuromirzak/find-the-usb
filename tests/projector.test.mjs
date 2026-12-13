import assert from 'node:assert/strict'
import test from 'node:test'
import { buildGrid } from './route-map.mjs'
import { hall, lens, picture, projectorSpot } from '../src/game/projector-layout.ts'

test('The remote is reachable, faces the stage and leaves all six hiding places accessible', () => {
  const grid = buildGrid()
  const flood = grid.flood()
  const auditorium = grid.drawings.find((d) => d.area.id === projectorSpot.area)
  assert.equal(auditorium.area.x, hall.x)
  assert.equal(auditorium.area.z, hall.z)
  assert.equal(auditorium.sites.length, 6)
  for (const site of auditorium.sites) assert.ok(flood.approach(site))
  const controls = flood.approach({ ...projectorSpot, y: projectorSpot.y - 0.07 })
  assert.ok(controls && controls.paths > 1)
  assert.equal(grid.world.obstructed(controls.eye, projectorSpot), false)
  const screen = { x: hall.x - picture.z, y: picture.y, z: hall.z + picture.x }
  assert.equal(grid.world.obstructed(controls.eye, screen), false)
  const source = { x: hall.x - lens.z, y: lens.y, z: hall.z + lens.x }
  for (const dz of [-picture.w / 2, 0, picture.w / 2])
    for (const dy of [-picture.h / 2, 0, picture.h / 2])
      assert.equal(grid.world.obstructed(source, { ...screen, z: screen.z + dz, y: screen.y + dy }), false)
})
