import test from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/game/case.ts'
import { createDrawings } from '../src/campus/build.ts'

const sites = createDrawings().flatMap((d) => d.sites)
const game = new Session(sites)
test('Public timetables determine one fastest valid connection, including stop and time decoys', () => {
  const pairs = new Set()
  const answers = new Set()
  for (let seed = 0; seed < 10000; seed++) {
    game.start(0, 'courier', seed)
    const run = game.dispatch
    assert.ok(run && game.useUV)
    const { from, to, after, minutes, outbound, inbound } = run
    assert.notEqual(from, to)
    pairs.add(from + '/' + to)
    const choices = []
    for (const [i, a] of outbound.entries())
      for (const [j, b] of inbound.entries()) {
        assert.ok(a.leave < a.arrive && b.leave < b.arrive)
        if (
          a.bay !== game.transfer.bay ||
          a.leave < after ||
          a.link !== b.link ||
          b.leave < a.arrive + minutes
        )
          continue
        choices.push({ i, j, drop: b.drop, end: b.arrive })
      }
    choices.sort((a, b) => a.end - b.end)
    assert.ok(choices.length >= 3 && choices[0].end < choices[1].end)
    const { i, j, drop } = choices[0]
    answers.add(drop)
    assert.equal(
      run.seal,
      game.file.order.map((id) => (id === 'van' ? drop : game.transfer.stamps[id])).join(''),
    )
    assert.notEqual(game.transfer.seal, run.seal)
    run.pick(0, i)
    assert.equal(run.picked[0], -1)
    assert.ok(run.visit(to))
    run.pick(1, j)
    assert.equal(run.correct, false)
    assert.ok(run.visit(from))
    run.pick(0, i)
    assert.equal(run.correct, true)
    run.pick(0, i)
    assert.equal(run.correct, false)
  }
  assert.equal(pairs.size, 12)
  assert.equal(answers.size, 100)
})
test('No timetable, photograph or UV requirement is silently bypassed', () => {
  game.start(0, 'courier', 98)
  const d = game.dispatch
  assert.equal(game.readStop(d.from), false)
  assert.equal(game.search(game.destination), 'masked')
  game.identify(game.destination)
  assert.equal(game.search(game.destination), 'sealed')
  assert.equal(game.unlock(d.seal), false)
  game.start(10, 'master', 98)
  assert.equal(game.dispatch, null)
  assert.equal(game.useUV, true)
})
