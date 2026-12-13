// End-to-end through the exported HTML, using the public controls.
// Routes come from a navigation grid. No camera teleports or production test hooks.
import assert from 'node:assert/strict'
import { shuttleRoute } from './transit-route.mjs'
import { runScenario } from './session.mjs'
import { areas } from '../src/campus/layout.ts'
import { readFileSync } from 'node:fs'
import { viewpoint } from '../src/game/viewpoints.ts'
import { formatClock } from '../src/game/case.ts'

await runScenario(async ({ plan, act, tap, click, phase, text, shot, travel, begin, browserName, page }) => {
  async function identify(spot, mark, master, key) {
    if (!master) return travel(spot, new RegExp(mark))
    await travel(spot, /UV lamp/)
    assert.ok(!(await page.isVisible('#lamp-status')))
    const start = await tap(key, 260)
    assert.match(start.hint, /Hold steady/)
    assert.ok(await page.isVisible('#scan-ring'))
    await shot('lamp-' + key)
    const finished = await act(['wait', 520])
    assert.match(finished.hint, new RegExp(mark))
    assert.ok(!(await page.isVisible('#scan-ring')))
    await shot('revealed-' + key)
    await tap('KeyL', 70)
    assert.ok(!(await page.isVisible('#lamp-status')))
  }
  async function reshoot() {
    await shot('photo-instructions')
    assert.match(await page.locator('#photo-proof').textContent(), /Match this view/)
    assert.equal(await page.locator('#bay').count(), 0)
    const image = await page.locator('#camera-print img').getAttribute('src')
    const where = [...areas.values()].find(
      (room) =>
        room.landmark &&
        image.endsWith(readFileSync('assets/clues/courier/' + room.id + '.webp').toString('base64')),
    )
    assert.ok(where)
    const view = viewpoint(where.id)
    await click('#leave-book')
    assert.match(await text('objective'), /courier photo/)
    await tap('KeyP')
    await act(['wait', 500])
    assert.ok(await page.isVisible('#finder'))
    await tap('KeyE', 410)
    assert.equal(await phase(), 'playing')
    assert.equal(await text('film-count'), '1 / 8')
    await tap('KeyN')
    assert.equal(await phase(), 'reading')
    await page.locator('#album-frame').evaluate((img) => img.decode())
    await shot('camera-album')
    assert.match(await page.locator('#download').getAttribute('href'), /^data:image\/jpeg;base64,.{5500}/)
    await click('#leave-album')
    await tap('KeyP')
    await travel({ view }, /.*/)
    await tap('KeyP')
    await act(['wait', 500])
    assert.match(await text('camera-message'), /Matched/)
    await shot('viewfinder')
    await tap('KeyF', 510)
    assert.equal(await page.locator('#compare').getAttribute('class'), 'overlay')
    await shot('comparison')
    await tap('KeyE', 420)
    assert.equal(await phase(), 'reading')
    assert.ok(await page.isVisible('#bay'))
  }
  async function transfer(stamps, marks, useCamera, courier) {
    await shot('punch-found')
    await tap('KeyE')
    assert.equal(await phase(), 'reading')
    assert.equal(await page.locator('#journal').getAttribute('data-page'), 'transfer')
    const route = await page.locator('.waybill').textContent()
    if (process.env.RELOAD) {
      await page.reload()
      await page.waitForSelector('#progress')
      await shot('checkpoint')
      await click('#play')
      await tap('KeyN')
      await click('#to-transfer')
      assert.equal(await page.locator('.waybill').textContent(), route)
    }
    const desk = route.match(/Desk ([A-D])/)[1]
    await shot('punch-card')
    await click('#leave-book')
    const table = plan.grid.drawings.find((d) => d.area.id === 'desk-' + desk).devices[0]
    await travel({ ...table, y: table.y - 0.07 }, new RegExp('Desk ' + desk))
    await shot('desk')
    await tap('KeyE')
    await shot('light-table')
    const columns = await page
      .locator('.tile')
      .evaluateAll((tiles) => tiles.map((t) => t.querySelector('b').textContent))
    assert.equal(columns.length, 49)
    const cells = async () =>
      page
        .locator('.tile')
        .evaluateAll((list) =>
          Object.fromEntries(
            list.filter((el) => el.dataset.cut).map((el) => [el.dataset.cut, Number(el.dataset.tile)]),
          ),
        )
    const holes = await cells()
    assert.deepEqual(Object.keys(holes).sort(), ['bay', 'cup', 'page', 'van'])
    await click('#validate')
    assert.match(await text('sort-answer'), /No match/)
    const solutions = []
    for (let r = 0; r < 4; r++) {
      for (let x = 0; x <= 3; x++)
        for (let y = 0; y <= 3; y++) {
          const read = (id) => {
            const slot = holes[id]
            let dx = slot % 7,
              dy = Math.floor(slot / 7)
            for (let n = 0; n < r; n++) [dx, dy] = [3 - dy, dx]
            return columns[7 * (y + dy) + x + dx]
          }
          if (Object.keys(stamps).every((k) => read(k) === stamps[k]))
            solutions.push({ x, y, r, bay: read('bay') })
        }
    }
    assert.equal(solutions.length, 1)
    const { x, y, r, bay } = solutions[0]
    // Exercise the draggable overlay and undo that displacement with a key.
    const box = await page.locator('#lightbox').boundingBox()
    const xx = box.x + box.width * 0.25,
      yy = box.y + box.height * 0.25
    await page.mouse.move(xx, yy)
    await page.mouse.down()
    await page.mouse.move(xx + box.width / 7, yy, { steps: 5 })
    await page.mouse.up()
    assert.equal((await cells()).cup, holes.cup + 1)
    await page.keyboard.press('ArrowLeft')
    for (let i = 0; i < x; i++) await page.keyboard.press('ArrowRight')
    for (let i = 0; i < y; i++) await click('[data-move=down]')
    for (let i = 0; i < r; i++) await page.keyboard.press('KeyR')
    const aligned = await cells()
    for (const [id, index] of Object.entries(aligned))
      assert.equal(columns[index], id === 'bay' ? bay : stamps[id])
    await shot('punch-aligned')
    await click('#to-notes')
    await click('#to-transfer')
    assert.deepEqual(await cells(), aligned)
    await click('#validate')
    if (useCamera) await reshoot()
    assert.equal(await text('bay'), bay)
    await shot('new-ticket')
    const forwarded = await page.locator('.waybill').textContent()
    const site = plan.grid.sites
      .map((spot, index) => ({ spot, index }))
      .filter(
        ({ spot, index }) =>
          forwarded.includes(areas.get(spot.area).landmark) && forwarded.includes(marks[index]),
      )
    assert.equal(site.length, 1, forwarded)
    const [{ spot, index }] = site
    if (courier) stamps.drop = await shuttleRoute({ plan, act, tap, click, phase, text, shot, travel, page })
    await click('#leave-book')
    await identify(spot, marks[index], useCamera, 'KeyE')
    await shot('expert-final')
    const open = await tap('KeyE', 700)
    return { open, index, bay }
  }
  async function mission(level, kind, mode, previous) {
    const { seed, spot, file } = plan.scenario(level, kind, previous)
    console.log('Mission', browserName, mode, level, kind, spot.area, seed)
    await click('#settings')
    await page.selectOption('#mode', mode)
    await click('#apply')
    await begin(seed)
    await shot(mode + '-start')
    await tap('KeyE')
    assert.equal(await phase(), 'reading')
    assert.match(await text('document'), /Bring it back/)
    assert.ok((await text('document')).includes(file.brief.order))
    await shot(mode + '-brief')
    if (mode === 'courier') {
      await click('#memo-toggle')
      await page.locator('#memo').fill('<b id="plain">North</b> · Этаж 02 · ')
      await page.keyboard.type('Map N M 0930')
      assert.ok(await page.locator('#memo').isVisible())
      assert.equal(
        await page.locator('#memo').inputValue(),
        '<b id="plain">North</b> · Этаж 02 · Map N M 0930',
      )
      await shot('memo')
      await click('#memo-toggle')
    }
    await click('#to-map')
    await click('#level-0')
    assert.ok((await text('floor-plan')).includes('Roast Café'))
    await shot(mode + '-map')
    await click('#leave-book')
    const stamps = {}
    const courier = mode === 'courier'
    const useCamera = mode === 'master' || courier
    const rerouted = mode === 'expert' || useCamera
    const sealed = mode === 'hard' || rerouted
    if (sealed) {
      const select = {}
      for (const name of ['cup', 'page', 'van']) {
        const site = plan.grid.clues.find((s) => s.kind === name)
        await travel(site, /Read/)
        await shot('counter-' + name)
        await tap('KeyE')
        assert.equal(await phase(), 'reading')
        assert.equal(await page.locator('#journal').getAttribute('data-page'), 'notes')
        const table = await page
          .locator('.record-row')
          .evaluateAll((rows) => rows.map((b) => Array.from(b.children).map((v) => v.textContent)))
        const valid = table.filter((row) => {
          if (name === 'cup')
            return (
              row[1] === file.brief.order &&
              row[0] > formatClock(file.brief.rehearsal) &&
              row[0] < formatClock(file.brief.pickup) &&
              row[2] === 'PAID'
            )
          if (name === 'page')
            return (
              row[1].startsWith(select.cup[3] + '-') &&
              row[0] > select.cup[0] &&
              row[0] < formatClock(file.brief.pickup) &&
              row[2] === 'DONE'
            )
          return row[0] === select.page[1]
        })
        assert.ok(valid.length > 0)
        const direction = name === 'cup' ? file.brief.coffee : file.brief.print
        select[name] = valid.at(direction === 'first' ? 0 : -1)
        stamps[name] = select[name].at(-1)
        if (name === 'van') {
          assert.ok(select.van[1].includes(areas.get(spot.area).landmark))
          assert.ok(select.van[2].includes(file.marks[file.target]))
        }
        await click('.record-row[data-index="' + table.indexOf(select[name]) + '"]')
        await shot(name)
        await click('#leave-book')
      }
      assert.equal(file.order.map((k) => stamps[k]).join(''), file.code)
    }
    await identify(spot, file.marks[file.target], useCamera, 'KeyL')
    await shot(mode + '-holder')
    let open = await tap('KeyE', 700)
    let index = file.target
    if (rerouted) {
      assert.equal(open.hint, 'Take punch card')
      const next = await transfer(stamps, file.marks, useCamera, courier)
      open = next.open
      index = next.index
      stamps.bay = next.bay
    }
    if (sealed) {
      assert.equal(open.hint, 'Inspect sealed case')
      await tap('KeyE')
      assert.equal(await phase(), 'reading')
      assert.equal(await page.locator('#journal').getAttribute('data-page'), 'lock')
      if (courier) {
        assert.equal(await text('case-memo'), '<b id="plain">North</b> · Этаж 02 · Map N M 0930')
        assert.equal(await page.locator('#plain').count(), 0)
      }
      const actual = await page.locator('#digits span').allTextContents()
      assert.deepEqual(
        actual,
        file.order.map((x) => (rerouted && x === 'van' ? (courier ? 'DROP' : 'BAY') : x.toUpperCase())),
      )
      const code = actual.map((k) => stamps[k.toLowerCase()]).join('')
      for (const digit of code === '333333' ? '888888' : '333333') await click('[data-n="' + digit + '"]')
      await click('#unlock')
      assert.match(await text('answer'), /Still locked/)
      await click('[data-n="clear"]')
      await click('#to-notes')
      await click('#to-lock')
      await shot('seal')
      for (const digit of code) await page.keyboard.press('Digit' + digit)
      await page.keyboard.press('Enter')
      assert.equal(await phase(), 'playing')
    }
    const ready = await act(['wait', 560])
    assert.equal(ready.hint, 'Take USB drive')
    await shot(mode + '-usb')
    await tap('KeyE', 920)
    assert.match(await text('objective'), /Plug the USB/)
    await tap('Escape')
    assert.equal(await phase(), 'paused')
    const frozen = await text('current')
    await act(['wait', 1200])
    assert.equal(await text('current'), frozen)
    if (process.env.RELOAD) {
      await page.reload()
      await page.waitForSelector('#progress')
      assert.match(await text('progress-task'), /Plug the USB/)
      await shot(mode + '-checkpoint')
    }
    await click('#play')
    await tap('KeyM')
    await click('#walk-log')
    const distance = Number.parseInt(await text('walk-length'), 10)
    assert.ok(distance > 0)
    const inspected = () => page.locator('[data-search="checked"]').count()
    const here = await inspected()
    await click('#level-' + Number((await page.getAttribute('#level-0', 'aria-pressed')) === 'true'))
    assert.equal(here + (await inspected()), rerouted ? 2 : 1)
    await shot(mode + '-trail')
    await click('#walk-log')
    assert.equal(await inspected(), 0)
    await click('#leave-book')
    await travel('laptop', /Plug in USB/)
    const reveal = await tap('KeyE', 1150)
    assert.equal(reveal.phase, 'reveal')
    await shot(mode + '-presentation')
    await act(['wait', 2750])
    assert.equal(await phase(), 'won')
    assert.match(await text('result'), /\d+:\d\d\.\d\d/)
    assert.ok(Number.parseInt(await text('odometer'), 10) > distance)
    await shot(mode + '-won')
    await click('#my-route')
    const png = await page.locator('#route-file').getAttribute('href')
    assert.match(png, /^data:image\/png;base64,.{32000}/)
    assert.match(
      await page.locator('#route-file').getAttribute('download'),
      /^Find-the-USB-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}\.png$/,
    )
    await shot(mode + '-receipt')
    if (process.env.SCREENSHOTS) {
      const { writeFile } = await import('node:fs/promises')
      await writeFile(
        process.env.SCREENSHOTS + '/' + browserName + '-' + mode + '-receipt.png',
        Buffer.from(png.split(',')[1], 'base64'),
      )
    }
    await click('#close-receipt')
    assert.equal(await phase(), 'won')
    assert.equal(await page.evaluate(() => localStorage.getItem('findTheUsb:inProgress:v2')), null)
    console.log('Completed', await text('result'))
    return index
  }
  let previous = -1
  for (const [level, kind, mode] of [
    [2, process.env.SEARCH || 'tin', 'courier'],
    [2, process.env.SEARCH || 'album', 'master'],
    [1, process.env.SEARCH || 'tote', 'expert'],
    [1, 'drawer', 'hard'],
    [2, 'folder', 'standard'],
    [2, 'case', 'explore'],
  ]) {
    if (process.env.ONLY_MODE && process.env.ONLY_MODE !== mode) continue
    previous = await mission(level, kind, mode, previous)
  }
})
