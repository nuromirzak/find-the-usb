import assert from 'node:assert/strict'
import { runScenario } from './session.mjs'
await runScenario(async ({ begin, travel, act, page, tap, shot, click, text, plan }) => {
  await begin(8217)
  const focus = { x: -21.376, y: 5.952, z: -34.34 }
  await travel({ view: { x: focus.x, y: 5.4, z: -33.28, focus } }, /Sit/)
  await shot('alcove')
  const resting = await tap('KeyE', 1070)
  assert.equal(resting.hint, 'Stand up')
  await shot('seated')
  await tap('Escape')
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('findTheUsb:inProgress:v2')).view)
  assert.ok(Math.abs(saved[2] + 33.28) < 0.18)
  await click('#play')
  assert.equal((await act(['wait', 70])).hint, 'Stand up')
  await tap('KeyP')
  await tap('KeyE', 320)
  assert.equal(await text('film-count'), '1 / 8')
  await shot('seat-camera')
  await tap('KeyP')
  await tap('KeyE', 820)
  assert.notEqual((await act(['wait', 50])).hint, 'Stand up')
  await page.reload()
  await page.waitForSelector('#progress')
  await click('#play')
  assert.notEqual((await act(['wait', 50])).hint, 'Stand up')
  // Sitting turned the view toward the library. Update the off-browser route planner.
  plan.player.yaw = saved[3]
  plan.player.pitch = saved[4]
  await travel('laptop', /Read demo brief/)
  console.log('PASS seated camera, photo, unobstructed stand and walking back to the laptop')
})
