import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildGrid } from './route-map.mjs'
import { start, laptop } from '../src/campus/districts.ts'
import { plots } from '../src/campus/layout.ts'
import { rise } from '../src/campus/kit.ts'

const grid = buildGrid()
const flood = grid.flood()
test('Campus includes the complete room list', () => {
  const rooms = new Set(grid.drawings.map((d) => d.area.id))
  for (const area of plots) assert.ok(rooms.has(area.id), 'Missing ' + area.name)
  assert.equal(plots.length, 31)
  assert.equal(grid.sites.length, 162)
  assert.deepEqual(grid.clues.map((c) => c.kind).sort(), ['cup', 'page', 'van'])
})

test('All rooms support a visit without jumping through furniture', (t) => {
  const fails = []
  for (const d of grid.drawings) {
    if (d.area.landmark) {
      assert.equal(d.sites.length, 6, d.area.id)
      assert.equal(new Set(d.sites.map((s) => s.kind)).size, d.sites.length)
    }
    for (const b of [...d.parts, ...d.blocks]) {
      assert.ok(
        [b.x, b.y, b.z, b.w, b.h, b.d, b.yaw].every(Number.isFinite) && b.w > 0 && b.h > 0 && b.d > 0,
        'Bad dimensions ' + d.area.id + ' ' + JSON.stringify(b),
      )
    }
    for (const site of [...d.sites, ...d.clues]) {
      const target = flood.approach(site)
      if (!target) fails.push(site.area + '/' + site.kind)
    }
  }
  assert.deepEqual(fails, [])
  t.diagnostic(
    grid.sites.length +
      ' holder sites and ' +
      grid.clues.length +
      ' document stands. ' +
      flood.reachable +
      ' reachable positions.',
  )
})
test('Start faces an unobstructed laptop. Both demo doors are accessible.', () => {
  const eye = { ...start, y: start.y + 1.62 }
  assert.equal(grid.world.obstructed(eye, laptop), false)
  for (const side of [-1, 1]) assert.ok(grid.direct(start, { x: side * 5, y: rise, z: start.z }))
})
test('Each decorated room has a connected floor area', () => {
  const fails = []
  for (const d of grid.drawings) {
    const a = d.area
    if (!plots.includes(a)) continue
    let reached = 0,
      empty = 0
    for (let x = a.x - a.w * 0.5 + 0.26; x < a.x + a.w * 0.5; x += 0.4) {
      for (let z = a.z - a.d * 0.5 + 0.26; z < a.z + a.d * 0.5; z += 0.4) {
        const id = grid.index(x, z, a.level * rise)
        if (grid.heights[id] >= 0) empty++
        if (flood.parent[id] >= 0) reached++
      }
    }
    if (reached < empty * 0.8 || !reached) fails.push([a.name, reached, empty])
  }
  assert.deepEqual(fails, [])
})
