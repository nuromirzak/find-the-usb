import assert from 'node:assert/strict'
import { runScenario } from './session.mjs'
await runScenario(async ({ plan, act, tap, click, phase, shot, travel, begin, page }) => {
  const tab = async (name) => {
    await page
      .locator('#settings-tabs')
      .getByRole('button', { name, exact: true })
      .evaluate((b) => b.click())
    await act(['wait', 40])
  }
  const changeSky = async (sky) => {
    await tab('Graphics')
    await page.locator('#atmosphere').selectOption(sky)
    await act(['wait', 60])
  }
  await click('#settings')
  await click('#people')
  await changeSky('rain')
  await click('#apply')
  await begin(725)
  await travel({ view: { x: 0, y: 0, z: 33.3, focus: { x: 0, y: 1.62, z: 37.5 } } }, /.*/)
  await shot('exit')
  async function go(x, z) {
    plan.go({ x, z })
    const state = await act(...plan.drain())
    assert.ok(
      Math.hypot(plan.player.x - x, plan.player.z - z) < 0.14,
      JSON.stringify([plan.player.x, plan.player.z]),
    )
    assert.equal(state.phase, 'playing')
    assert.match(state.room, z < 37 && Math.abs(x) < 57 && z > 0 ? /Reception/ : /Almaty Towers/)
  }
  async function see(x, y, z, label) {
    plan.face({ x, y, z })
    plan.wait(340)
    await act(...plan.drain())
    await shot(label)
  }
  async function save() {
    await tap('Escape')
    assert.equal(await phase(), 'paused')
    const loc = await page.evaluate(() => JSON.parse(localStorage.getItem('findTheUsb:inProgress:v2')).view)
    const [x, y, z] = loc
    assert.ok(Math.hypot(x - plan.player.x, z - plan.player.z, y - plan.player.y) < 0.11, JSON.stringify(loc))
    console.log(
      'Position saved',
      loc
        .slice(0, 3)
        .map((n) => n.toFixed(2))
        .join(' '),
    )
  }
  await go(0, 44.65)
  await see(0, -0.02, 43.15, 'wet-pavement')
  await see(0, 1.74, 37.49, 'rain-entry')
  assert.equal(await page.textContent('#direction'), 'N')
  await tap('KeyM')
  assert.match(await page.locator('#floor-plan').textContent(), /CITY WALK/)
  const marker = page.locator('#floor-plan g[transform*="rotate"]').last()
  assert.match(await marker.getAttribute('transform'), /translate\(5[67]\d(\.\d+)? 82\d/)
  await shot('outside-map')
  await click('#find-me')
  await shot('sidewalk-zoom')
  await click('#leave-book')
  await save()
  await page.reload()
  await page.waitForSelector('#progress')
  assert.match(await page.locator('#progress-summary').textContent(), /Almaty Towers/)
  assert.equal((await click('#play')).room, '01 / Almaty Towers')
  await save()
  await click('#settings')
  await changeSky('sunset')
  await click('#apply')
  await click('#play')
  await go(0, 39.48)
  await go(58.93, 39.48)
  await go(58.93, -39.48)
  await go(17.05, -39.48)
  await go(17.05, -45.63)
  await see(25, 23, -36, 'towers')
  await save()
  await click('#play')
  await go(17.05, -39.48)
  await go(-58.93, -39.48)
  await go(-58.93, 39.48)
  await go(0, 39.48)
  await go(0, 32.82)
  await see(0, 2.178, 20, 'back-at-reception')
  await save()
  await click('#settings')
  await tab('Game')
  await click('#people')
  await changeSky('rain')
  await click('#apply')
  await click('#play')
  await see(0, 1.6, 42, 'umbrella')
  assert.equal(await page.textContent('#direction'), 'S')
  await go(0, 41.74)
  await go(0, 30.73)
  await see(0, 0.0, 32.4, 'wet-entrance')
  console.log('PASS  complete outdoor circuit, rain, photo landmarks, map, reload and return')
})
