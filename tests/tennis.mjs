import assert from 'node:assert/strict'
import { runScenario } from './session.mjs'
import { spot } from '../src/game/table-tennis.ts'

await runScenario(async ({ act, tap, click, phase, text, shot, travel, begin, page }) => {
  await begin(507)
  await travel({ ...spot, z: spot.z + 0.33 }, /Play table tennis/)
  await shot('table-tennis')
  const enter = async () => {
    await tap('KeyE')
    assert.equal(await phase(), 'reading')
    assert.equal(await page.isVisible('#tennis-ui'), true)
    assert.equal(await page.isVisible('#pool-ui'), false)
  }
  const score = async () => [await text('tennis-you'), await text('tennis-trainer')]
  await enter()
  await shot('training')
  assert.deepEqual(await score(), ['0', '0'])

  // One drive from the centre, then move across to return the next shot.
  await act(['key', 'Space', 20], ['wait', 680], ['key', 'Space', 20])
  assert.match(await text('tennis-feedback'), /Drive ready/)
  await tap('KeyP')
  await act(['wait', 2500])
  assert.equal(await text('tennis-feedback'), 'Paused')
  assert.deepEqual(await score(), ['0', '0'])
  await act(['key', 'KeyP', 20], ['wait', 460])
  await shot('drive')
  await act(['key', 'ArrowRight', 200], ['wait', 650], ['key', 'Space', 20])
  await shot('return-drive')
  await act(['wait', 1360])
  assert.deepEqual(await score(), ['1', '0'])

  // Start with a mouse click, then deliberately let the next serve pass.
  const { width, height } = page.viewportSize()
  await page.mouse.click(width * 0.87, height * 0.54)
  await page.mouse.move(width * 0.16, height * 0.5)
  await act(['wait', 320])
  await tap('Escape')
  assert.equal(await phase(), 'playing')
  assert.equal(await page.isVisible('#tennis-ui'), false)
  await act(['wait', 530])
  await enter()
  assert.equal(await text('tennis-feedback'), 'Paused')
  await click('#tennis-hit')
  await act(['wait', 1650])
  assert.deepEqual(await score(), ['1', '1'])

  await click('#tennis-reset')
  assert.deepEqual(await score(), ['0', '0'])
  await tap('Space')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await act(['wait', 2500])
  assert.equal(await text('tennis-feedback'), 'Paused')
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await click('#tennis-close')
  assert.equal(await phase(), 'playing')
  const back = await act(['wait', 300])
  assert.match(back.hint, /Play table tennis/)
  console.log('Table tennis, keyboard and mouse, pauses, scoring and return to Games Room passed.')
})
