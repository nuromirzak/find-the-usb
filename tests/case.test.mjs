import assert from 'node:assert/strict'
import { test } from 'node:test'
import { generateCase, Session, formatClock } from '../src/game/case.ts'
import { plots } from '../src/campus/layout.ts'
const locations = plots.filter((plot) => plot.landmark)
import { createDrawings } from '../src/campus/build.ts'
const spots = createDrawings().flatMap((d) => d.sites)

// Independent solve using just the facts displayed to the player.
function decode(c) {
  const { brief, docs } = c
  const orders = docs.cup
    .filter(
      (row) =>
        row.time > brief.rehearsal &&
        row.time < brief.pickup &&
        row.status === 'PAID' &&
        row.order === brief.order,
    )
    .sort((a, b) => a.time - b.time)
  assert.ok(orders.length >= 2)
  const payment = orders.at(brief.coffee === 'first' ? 0 : -1)
  for (const alt of orders) {
    const jobs = docs.page.filter(
      (row) =>
        row.time > alt.time &&
        row.time < brief.pickup &&
        row.status === 'DONE' &&
        row.revision.startsWith(alt.batch + '-'),
    )
    assert.ok(jobs.length >= 2, 'no alternative path')
    for (const job of jobs) assert.equal(docs.van.filter((row) => row.revision === job.revision).length, 1)
  }
  const jobs = docs.page
    .filter(
      (row) =>
        row.time > payment.time &&
        row.time < brief.pickup &&
        row.status === 'DONE' &&
        row.revision.startsWith(payment.batch + '-'),
    )
    .sort((a, b) => a.time - b.time)
  const print = jobs.at(brief.print === 'last' ? -1 : 0)
  const dispatch = docs.van.find((row) => row.revision === print.revision)
  const destination = locations.filter(
    (area) => area.landmark === dispatch.place && area.level + 1 === dispatch.level,
  )
  assert.equal(destination.length, 1)
  const found = spots.filter((site, id) => c.marks[id] === dispatch.shape && site.area === destination[0].id)
  assert.equal(found.length, 1)
  const letters = { cup: payment.stamp, page: print.stamp, van: dispatch.stamp }
  const combination = c.order.map((k) => letters[k]).join('')
  return { target: spots.indexOf(found[0]), combination }
}
test('10,000 files can be solved uniquely from printed data alone', () => {
  const orders = new Set(),
    targets = new Set(),
    rules = new Set()
  let prev = -1,
    leadingZero = false
  for (let seed = 0; seed < 10000; seed++) {
    const c = generateCase(seed, spots, prev)
    const { target, combination } = decode(c)
    assert.notEqual(prev, target)
    assert.equal(c.target, target)
    assert.equal(c.code, combination)
    assert.match(combination, /^\d{6}$/)
    const stamps = Object.values(c.docs)
      .flat()
      .map((row) => row.stamp)
    assert.equal(new Set(stamps).size, stamps.length)
    prev = target
    orders.add(c.order.join('/'))
    rules.add(c.brief.coffee + c.brief.print)
    targets.add(c.target)
    if (combination.startsWith('0')) leadingZero = true
  }
  assert.ok(leadingZero)
  assert.equal(orders.size, 6)
  assert.equal(targets.size, spots.length)
  assert.equal(rules.size, 4)
})
test('repeatable seed, valid clock display', () => {
  assert.deepEqual(generateCase(5341, spots), generateCase(5341, spots))
  assert.equal(formatClock(60 * 8 + 9), '08:09')
})
test('Early find, incorrect seal, actual drive, pause and the only winning action', () => {
  const play = new Session(spots)
  play.start(200, 'hard', 118)
  const { target, code } = play.file
  assert.ok(!play.plug(260))
  assert.ok(!play.collect())
  assert.ok(!play.unlock(code))
  assert.equal(play.search(target), 'sealed')
  assert.equal(play.search(target), 'sealed')
  assert.ok(!play.unlock('invalid'))
  assert.ok(!play.collect())
  assert.ok(play.unlock(code))
  assert.ok(play.collect())
  assert.ok(!play.collect())
  assert.deepEqual([...play.seen], [])
  play.pause(500)
  assert.ok(!play.plug(600))
  assert.equal(play.elapsed(700), 300)
  play.resume(1000)
  assert.ok(play.plug(1800))
  assert.equal(play.elapsed(3500), 1100)
  assert.ok(!play.plug(1800))
  assert.equal(play.drive, 'plugged')
  play.finish()
  assert.equal(play.phase, 'won')
  play.start(4000, 'explore', 118)
  assert.ok(play.file.target !== target)
  assert.equal(play.drive, 'hidden')
  assert.equal(play.opened.size, 0)
  assert.equal(play.seen.size, 0)
  assert.equal(play.search(play.file.target), 'open')
  assert.ok(play.collect())
})
test('Notes, opened holders and partial progress survive pause and clear on restart', () => {
  const play = new Session(spots)
  play.start(0, 'hard', 973)
  const miss = (play.file.target + 1) % spots.length
  assert.equal(play.search(miss), 'empty')
  assert.equal(play.search(miss), 'closed')
  play.read('van')
  play.read('cup')
  play.read('van')
  assert.equal(play.seen.size, 2)
  play.pause(2500)
  play.read('page')
  assert.equal(play.seen.size, 2)
  play.start(5000, 'hard', 321)
  assert.equal(play.elapsed(5100), 100)
  assert.equal(play.seen.size, 0)
  assert.equal(play.opened.size, 0)
})
