import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Session } from '../src/game/case.ts'
import { areas } from '../src/campus/layout.ts'
import { createDrawings } from '../src/campus/build.ts'
const spots = createDrawings().flatMap((d) => d.sites)

// Solve the light table by rotating the printed coordinates independently of
// the game's transform and comparing the three visible stamps.
function solve(c, t) {
  const ink = Object.fromEntries(c.order.map((k, i) => [k, c.code.slice(2 * i, 2 * i + 2)]))
  const fits = []
  for (let x = 0; x < 4; x++)
    for (let y = 0; y < 4; y++)
      for (let turns = 0; turns < 4; turns++) {
        const value = (k) => {
          const h = t.holes[k],
            a = h % 4,
            b = h >> 2
          const [u, v] = [
            [a, b],
            [3 - b, a],
            [3 - a, 3 - b],
            [b, 3 - a],
          ][turns]
          return t.grid[(y + v) * 7 + x + u]
        }
        if (c.order.every((id) => value(id) === ink[id])) fits.push({ x, y, turns, bay: value('bay') })
      }
  return fits
}

test('10,000 Expert rounds have one correct transfer, including leading zeros', (t) => {
  const game = new Session(spots)
  let previous = -1
  const sorts = new Set(),
    targets = new Set()
  let leading = 0
  for (let seed = 0; seed < 10000; seed++) {
    game.start(0, 'expert', seed)
    const { file, transfer } = game
    const solutions = solve(file, transfer)
    assert.equal(solutions.length, 1)
    const right = solutions[0]
    assert.ok(right.x + right.y + right.turns !== 0)
    assert.notEqual(game.destination, previous)
    assert.notEqual(areas.get(spots[game.destination].area).level, areas.get(spots[file.target].area).level)
    assert.equal(right.bay, transfer.bay)
    assert.equal(transfer.seal.length, 6)
    assert.notEqual(transfer.seal, file.code)
    if (transfer.bay[0] === '0') leading++
    previous = game.destination
    sorts.add(transfer.sorter.key)
    targets.add(previous)
  }
  assert.equal(targets.size, spots.length)
  assert.equal(sorts.size, 4)
  assert.ok(leading > 600)
  t.diagnostic(leading + ' leading-zero slips / ' + targets.size + ' destinations')
})
test('Finding the final case early stays fair. The card and an aligned table are still needed', () => {
  const game = new Session(spots)
  game.start(10, 'expert', 400)
  const { file, transfer: t } = game
  assert.equal(game.search(game.destination), 'sealed')
  assert.equal(game.takeTransfer(), false)
  assert.equal(t.submit(t.sorter.key), false)
  assert.equal(game.unlock(t.seal), false)
  assert.equal(game.search(file.target), 'transfer')
  assert.ok(game.takeTransfer())
  assert.equal(game.takeTransfer(), false)
  assert.equal(t.submit(t.sorter.key), false)
  assert.equal(t.attempts, 1)
  t.pose = solve(file, t)[0]
  assert.equal(t.submit('other'), false)
  assert.ok(t.submit(t.sorter.key))
  assert.equal(game.unlock(file.code), false)
  assert.ok(game.unlock(t.seal))
  assert.ok(game.collect())
  assert.ok(game.plug(2100))
  game.finish()
  game.start(2500, 'expert', 400)
  assert.equal(game.transfer.taken, false)
  assert.equal(game.transfer.routed, false)
  assert.notEqual(game.destination, t.final)
})
