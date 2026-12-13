import assert from 'node:assert/strict'
import { runScenario } from './session.mjs'
import { hall, picture, projectorSpot } from '../src/game/projector-layout.ts'

await runScenario(async ({ begin, travel, tap, act, shot, click, phase, text, page }) => {
  await begin(527)
  const remote = { ...projectorSpot, y: projectorSpot.y - 0.07 }
  const screen = { x: hall.x - picture.z, y: picture.y, z: hall.z + picture.x }
  await travel(remote, /Start projector/)
  await shot('projector-standby')
  await tap('KeyE')
  await act(['wait', 710])
  assert.equal(await phase(), 'playing')
  assert.match(await text('notice'), /Now showing.*Almaty/)
  assert.match(await text('action'), /Stop projector/)
  await shot('projector-remote')

  await travel({ view: { x: 22.65, y: 0, z: 20.93, focus: screen } }, /.*/)
  await act(['wait', 620])
  await shot('projector-day')
  const { width, height } = page.viewportSize()
  const crop = () =>
    page.screenshot({
      clip: { x: width * 0.397, y: height * 0.346, width: width * 0.206, height: height * 0.088 },
    })
  const morning = await crop()
  await act(['wait', 1150])
  assert.ok(!morning.equals(await crop()), 'The projected sky and cable cars advance')
  await tap('Escape')
  assert.equal(await phase(), 'paused')
  await act(['wait', 810])
  await click('#play')
  assert.equal(await phase(), 'playing')
  await travel({ view: { x: 22.19, y: 0, z: 11.23, focus: { x: 23.8, y: 2.22, z: 20.67 } } }, /.*/)
  await shot('projector-beam')
  await travel(remote, /Stop projector/)
  await tap('KeyE')
  await act(['wait', 190])
  assert.match(await text('notice'), /Projector off/)
  assert.match(await text('action'), /Start projector/)
  assert.equal(await phase(), 'playing')
  console.log('SmArt.Space projector, moving picture, pause, controls and return to search passed.')
})
