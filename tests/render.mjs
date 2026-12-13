// A short, real-clock camera sweep in the shipped HTML. This reports the current
// machine's frame timings. Avoid treating a headless sample as a hardware target.
import { chromium, firefox } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const hall = process.env.HALL === '1'
const engine = process.argv[3] ?? 'chrome'
const url = process.argv[2] || pathToFileURL('dist/index.html').href
const browser = await (engine === 'firefox' ? firefox.launch() : chromium.launch({ channel: 'chrome' }))
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error' || /INVALID_|framebuffer|shader error/i.test(m.text()))
      errors.push(m.text().slice(0, 360))
  })
  page.on('pageerror', (e) => errors.push(e.message))
  if (hall) {
    const { Session } = await import('../src/game/case.ts')
    const { snapshot } = await import('../src/game/checkpoint.ts')
    const { createDrawings } = await import('../src/campus/build.ts')
    const scenario = new Session(createDrawings().flatMap((d) => d.sites))
    scenario.start(0, 'master', 256)
    const slot = snapshot(scenario, { x: -0.75, y: 0, z: 35, yaw: 0, pitch: 0.052 }, undefined, 100)
    await page.addInitScript((s) => localStorage.setItem('findTheUsb:inProgress:v2', s), slot)
  }
  await page.goto(url)
  await page.locator('#play').waitFor()
  console.log(
    engine,
    browser.version(),
    await page.evaluate(() => {
      const gl = document.querySelector('#game').getContext('webgl2')
      const debug = gl.getExtension('WEBGL_debug_renderer_info')
      return debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    }),
  )
  for (const [quality, sky] of [
    ['eco', 'day'],
    ['balanced', 'day'],
    ['high', 'day'],
    ['high', 'rain'],
    ['high', 'cycle'],
  ]) {
    if (hall) {
      await page.reload()
      await page.locator('#progress').waitFor()
    }
    await page.click('#settings')
    const tab = (name) => page.locator('#settings-tabs').getByRole('button', { name, exact: true }).click()
    await tab('Controls')
    await page.check('#drag')
    await tab('Graphics')
    await page.selectOption('#quality', quality)
    await page.selectOption('#atmosphere', sky)
    await page.click('#apply')
    await page.click('#play')
    await page.locator('#hud').waitFor()
    const key = hall ? 'KeyW' : 'ArrowRight'
    if (hall)
      await page.waitForFunction(() => document.querySelector('#location').textContent.includes('Reception'))
    await page.keyboard.down(key)
    await page.waitForTimeout(800)
    const frames = await page.evaluate(
      () =>
        new Promise((resolve) => {
          let first, previous
          const times = []
          const frame = (now) => {
            if (!first) first = now
            if (previous !== undefined) times.push(now - previous)
            previous = now
            if (now - first < 3450) requestAnimationFrame(frame)
            else resolve(times)
          }
          requestAnimationFrame(frame)
        }),
    )
    await page.keyboard.up(key)
    assert.ok(frames.length > 0)
    const fps = (1000 * frames.length) / frames.reduce((a, b) => a + b)
    frames.sort((a, b) => a - b)
    const p95 = frames[Math.floor(frames.length * 0.95)]
    console.log(quality, sky, 'fps', fps.toFixed(1), 'p95 ms', p95.toFixed(1))
    await page.keyboard.press('KeyL')
    await page.locator('#lamp-status').waitFor()
    await page.waitForTimeout(230)
    if (process.env.SCREENSHOTS) {
      await mkdir(process.env.SCREENSHOTS, { recursive: true })
      await page.screenshot({
        path: process.env.SCREENSHOTS + '/' + engine + '-' + quality + '-' + sky + '.jpg',
        quality: 91,
      })
    }
    await page.keyboard.press('KeyL')
    await page.keyboard.press('Escape')
    await page.locator('#pause').waitFor()
    if (hall) {
      const end = await page.evaluate(
        () => JSON.parse(localStorage.getItem('findTheUsb:inProgress:v2')).view[2],
      )
      console.log('Travelled', (35 - end).toFixed(2), 'm')
      assert.ok(end < 27 && end > 19)
    }
  }
  assert.deepEqual(errors, [])
  console.log('PASS camera sweeps and lamp in all three presets, day and rain')
} finally {
  await browser.close()
}
