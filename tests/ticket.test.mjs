import assert from 'node:assert/strict'
import { test } from 'node:test'
import { modes, Session } from '../src/game/case.ts'
import { encodeCase, parseCase, today } from '../src/game/ticket.ts'
import { createDrawings } from '../src/campus/build.ts'
import { restore, snapshot } from '../src/game/checkpoint.ts'

const sites = createDrawings().flatMap((d) => d.sites)
test('Case tickets reproduce every clue, overlay and target including exclusion of the last destination', () => {
  for (const mode of modes)
    for (const seed of [0, 7, 58743963, 2 ** 32 - 1])
      for (const previous of [-1, 0, 33, 161]) {
        const params = { seed, mode, previous }
        const id = encodeCase(params)
        const copy = parseCase(id.toLowerCase().replaceAll('-', ' '), sites.length)
        assert.deepEqual(copy, params)
        const g = new Session(sites),
          replay = new Session(sites)
        g.start(10, mode, seed, previous)
        replay.start(150, copy.mode, copy.seed, copy.previous, 'replay')
        assert.deepEqual(replay.file, g.file)
        assert.deepEqual(replay.transfer, g.transfer)
        const raw = snapshot(replay, { x: 0, y: 0, z: 33, yaw: 0, pitch: 0 }, undefined, 215)
        assert.equal(restore(raw, sites).game.source, 'replay')
        replay.start(550, mode)
        assert.equal(replay.source, 'random')
        for (let n = 0; n < id.length; n++) {
          if (id[n] === '-') continue
          const changed = id.slice(0, n) + (id[n] === 'X' ? 'Z' : 'X') + id.slice(n + 1)
          assert.equal(parseCase(changed, sites.length), null)
        }
      }
})
test('Bad data and a valid key from a larger layout cannot start a game', () => {
  for (const value of [
    '',
    '⚓︎',
    '1A2B-3C4D-0124',
    '01234',
    'M000-0000-0000',
    encodeCase({ mode: 'explore', seed: 60, previous: 162 }),
  ])
    assert.equal(parseCase(value, sites.length), null)
})
test('Everyone gets the same Master ticket until midnight in Almaty', () => {
  const last = today(new Date('2026-12-12T18:59:59Z'))
  const next = today(new Date('2026-12-12T19:00:00Z'))
  assert.notEqual(next.seed, last.seed)
  assert.equal(next.mode, 'master')
  assert.deepEqual(today(new Date('2026-12-13T18:59:00Z')), next)
})
