import assert from 'node:assert/strict'
import { runScenario } from './session.mjs'
import { team } from '../src/people/positions.ts'

const stand = {
  Sasha: [0.6, 24.3],
  Aida: [5.2, 29.5],
  Amir: [18.6, -3.7],
  Miras: [43.6, 17.5],
  Marat: [19, 1.7],
}
await runScenario(async ({ begin, tap, click, phase, act, text, shot, travel, page }) => {
  await begin(894)
  for (const [name, [x, z]] of Object.entries(stand)) {
    const npc = team.find((p) => p.name === name)
    const focus = { x: npc.x, y: npc.y + 1.581 * (npc.scale ?? 1), z: npc.z }
    await travel({ view: { x, y: npc.y, z, focus } }, new RegExp('Talk to ' + name))
    for (const line of npc.lines) {
      await tap('KeyE', 350)
      assert.equal(await text('notice'), name + '   ·   ' + line)
      if (line === npc.lines[0]) await shot('talk-' + name)
    }
  }
  async function toggle(on) {
    await tap('Escape')
    assert.equal(await phase(), 'paused')
    await click('#settings')
    await click('#people')
    assert.equal(await page.isChecked('#people'), on)
    await click('#apply')
    await click('#play')
    return act(['wait', 250])
  }
  assert.equal((await toggle(false)).hint, '')
  assert.match((await toggle(true)).hint, /Talk to Marat/)
  console.log('PASS  staff conversations, hide and restore')
})
