import assert from 'node:assert/strict'
import { runScenario } from './session.mjs'
await runScenario(async ({ plan, begin, page, act, click, tap, text, shot }) => {
  await click('#settings')
  await page
    .locator('#settings-tabs')
    .getByRole('button', { name: 'Graphics', exact: true })
    .evaluate((b) => b.click())
  await page.selectOption('#atmosphere', 'cycle')
  await page.selectOption('#quality', 'high')
  await click('#apply')
  const value = await page.evaluate(() => JSON.parse(localStorage.getItem('findTheUsb:prefs:v2')).atmosphere)
  assert.equal(value, 'cycle')
  await begin(701)
  plan.face({ x: 3.83, y: 7.23, z: 37.47 })
  plan.wait(300)
  await act(...plan.drain())
  async function sample(ms, label) {
    const energy = await page.evaluate((delta) => {
      window.pilot.skipTime(delta)
      const sample = document.createElement('canvas')
      sample.width = 160
      sample.height = 90
      const c = sample.getContext('2d')
      c.drawImage(document.querySelector('#game'), 0, 0, 160, 90)
      const data = c.getImageData(0, 0, 160, 90).data
      let sum = 0
      for (let i = 0; i < data.length; i += 4) sum += data[i] * 0.21 + data[i + 1] * 0.72 + data[i + 2] * 0.07
      return sum / (160 * 90)
    }, ms)
    await shot(label)
    return energy
  }
  const noon = await sample(0, 'midday')
  const afternoon = await sample(90000, 'afternoon')
  const sunset = await sample(90000, 'sunset')
  await tap('KeyM')
  const paperTime = await text('time')
  await page.evaluate(() => window.pilot.skipTime(180000))
  await click('#leave-book')
  await act(['wait', 100])
  assert.equal((await text('time')).slice(0, 5), paperTime.slice(0, 5))
  const night = await sample(180000, 'night')
  await tap('Escape')
  await page.reload()
  await page.waitForSelector('#progress')
  await click('#play')
  const restored = await sample(100, 'night-reload')
  const sunrise = await sample(180000, 'sunrise')
  const again = await sample(180000, 'midday-repeat')
  const data = { noon, afternoon, sunset, night, restored, sunrise, again }
  console.log('Day cycle luma', data)
  assert.ok(noon > night + 10 && night > 6)
  assert.ok(Math.abs(sunset - sunrise) < 8 && Math.abs(restored - night) < 8 && Math.abs(noon - again) < 8)
  assert.notEqual(sunset, noon)
  console.log('PASS active-time day cycle with clock pause and checkpoint')
})
