import assert from 'node:assert/strict'
import { stops } from '../src/campus/shuttle.ts'
const minutes = (s) => Number(s.split(':')[0]) * 60 + Number(s.split(':')[1])

// Solve the dispatch slip by reading both in-game departure boards.
// The selection must minimise the final arrival, even if that means
// waiting for a later departure on the first leg.
export async function shuttleRoute({ plan, act, tap, click, phase, text, shot, travel, page }) {
  await click('#to-shuttle')
  const bay = await text('shuttle-bay')
  const earliest = minutes(await text('shuttle-after'))
  const wait = Number.parseInt(await text('shuttle-minutes'))
  const needed = await page.locator('[data-stop]').evaluateAll((list) => list.map((b) => b.dataset.stop))
  assert.equal(needed.length, 2)
  assert.equal(await page.locator('[data-ride]').count(), 0)
  await shot('street-instructions')
  await click('#to-map')
  await click('#level-0')
  for (const name of needed) assert.ok((await text('floor-plan')).includes(name))
  await page
    .locator('g[data-place="stop-' + needed[0] + '"] text')
    .first()
    .dispatchEvent('click')
  assert.ok((await text('clear-pin')).includes(needed[0] + ' shuttle'))
  await click('[data-room="stop-' + needed[1] + '"]')
  assert.ok((await text('clear-pin')).includes(needed[1] + ' shuttle'))
  await shot('street-boards')
  await click('#leave-book')
  await act(['wait', 40])
  assert.ok((await text('readout')).includes(needed[1] + ' shuttle'))
  await travel({ view: { x: 0, y: 0, z: 33.3, focus: { x: 0, y: 1.62, z: 37.5 } } }, /.*/)
  const go = async (x, z) => {
    plan.go({ x, z })
    const state = await act(...plan.drain())
    assert.equal(state.phase, 'playing')
    assert.ok(Math.hypot(x - plan.player.x, z - plan.player.z) < 0.14)
  }
  const visit = async (name) => {
    const stop = stops.find((s) => s.key === name)
    await go(stop.x + Math.sin(stop.yaw) * 1.59, stop.z + Math.cos(stop.yaw) * 1.59)
    plan.face(stop)
    plan.wait(350)
    const state = await act(...plan.drain())
    assert.match(state.hint, new RegExp('Read ' + name + ' timetable'))
    await shot('shuttle-' + name)
    await tap('KeyE')
    if (!needed.includes(name)) {
      assert.equal(await phase(), 'playing')
      return
    }
    assert.equal(await phase(), 'reading')
    assert.equal(await page.getAttribute('#journal', 'data-page'), 'shuttle')
    await shot('records-' + name)
    await click('#leave-book')
  }
  await go(0, 39.48)
  await go(58.93, 39.48)
  await visit('East')
  await go(58.93, -39.48)
  await visit('North')
  await go(-58.93, -39.48)
  await visit('West')
  await go(-58.93, 39.48)
  await visit('South')
  await go(0, 39.48)
  await go(0, 33.3)
  await tap('KeyN')
  await click('#to-shuttle')
  const pull = (leg) =>
    page
      .locator('[data-ride^="' + leg + '-"]')
      .evaluateAll((nodes) => nodes.map((row) => Array.from(row.children, (el) => el.textContent)))
  const first = await pull(0),
    last = await pull(1)
  assert.equal(first.length, 8)
  assert.equal(last.length, 8)
  const possible = []
  for (const [i, [from, leave, arrive, link]] of first.entries()) {
    if (from !== bay || minutes(leave) < earliest) continue
    for (const [j, [join, depart, end, drop]] of last.entries()) {
      if (link === join && minutes(depart) - minutes(arrive) >= wait)
        possible.push({ i, j, drop, end: minutes(end) })
    }
  }
  possible.sort((a, b) => a.end - b.end)
  assert.ok(possible.length > 2 && possible[0].end < possible[1].end)
  const { i, j, drop } = possible[0]
  await click('[data-ride="0-' + i + '"]')
  if (process.env.RELOAD) {
    await click('#leave-book')
    await page.reload()
    await page.waitForSelector('#progress')
    await click('#play')
    await tap('KeyN')
    await click('#to-shuttle')
    assert.equal(await page.getAttribute('[data-ride="0-' + i + '"]', 'aria-pressed'), 'true')
  }
  await click('[data-ride="1-' + j + '"]')
  for (const className of ['.shuttle-page', '.shuttle-board', '#journal .bar']) {
    const overflow = await page
      .locator(className)
      .first()
      .evaluate((el) => el.scrollWidth - el.clientWidth)
    assert.ok(overflow <= 1, className + ' overflows by ' + overflow)
  }
  await shot('shuttle-trip')
  console.log(
    'Earliest connection from',
    needed[0],
    'to',
    needed[1],
    'selected from',
    possible.length,
    'valid pairs',
  )
  return drop
}
