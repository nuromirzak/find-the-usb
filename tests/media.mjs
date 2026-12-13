// node tests/media.mjs [site-root/] [chrome|firefox]
import { chromium, firefox } from 'playwright'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import assert from 'node:assert/strict'
const site = process.argv[2] || pathToFileURL(process.cwd() + '/').href
const isLocal = site.startsWith('file:')
const engine = process.argv[3] || 'chrome'
const browser = await (engine === 'firefox' ? firefox.launch() : chromium.launch({ channel: 'chrome' }))
try {
  const page = await browser.newPage({ offline: isLocal })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  async function inspect(name, width, height) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => document.fonts.ready)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    assert.ok(overflow <= 1, 'Page overflow ' + width + 'px')
    if (process.env.SCREENSHOTS)
      await page.screenshot({
        path: join(process.env.SCREENSHOTS, engine + '-' + name + '-' + width + '.jpg'),
        quality: 80,
        type: 'jpeg',
      })
  }
  page.setDefaultTimeout(16000)
  await page.goto(new URL('docs/sounds/index.html', site).href)
  assert.equal(await page.locator('[data-sound]').count(), 52)
  await inspect('player', 1290, 830)
  await inspect('player', 390, 820)
  await inspect('player', 320, 680)
  await page.setViewportSize({ width: 1200, height: 800 })
  await page.click('#play')
  await page.click('[data-sound=rain]')
  await page.waitForFunction(() => document.querySelectorAll('button.active').length === 2)
  await page.waitForFunction(() => clips[0].audio.currentTime > 0.15 && clips[1].audio.currentTime > 0.15)
  await page.click('[data-sound="effects/door"]')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('button.active').count(), 0)
  const tested = await page.evaluate(async () => {
    const files = new Set(clips.map((c) => c.audio.src))
    // Loaded clips can be checked immediately. All other resources must decode.
    for (let i = 0; i < clips.length; i += 6) {
      await Promise.all(
        clips.slice(i, i + 6).map(({ audio }) => {
          if (audio.readyState >= 2) return
          return new Promise((done, fail) => {
            const timer = setTimeout(() => fail(Error(audio.src)), 15000)
            audio.onloadeddata = () => {
              clearTimeout(timer)
              done()
            }
            audio.onerror = () => fail(Error(audio.src))
            audio.load()
          })
        }),
      )
    }
    return files.size
  })
  assert.equal(tested, 52)
  await page.goto(new URL('docs/tour/index.html#commons', site).href)
  await page.waitForSelector('#scene[data-place="commons"]')
  assert.equal(await page.locator('#cube img').count(), 6)
  await inspect('tour', 1180, 780)
  await page.click('#next')
  await page.waitForSelector('#scene[data-place="annex"]')
  await page.click('#map')
  await page.waitForSelector('#plan[open]')
  await page.keyboard.press('Escape')
  await page.goto(new URL('docs/story.html#trailer', site).href)
  await page.click('#watch')
  await page.waitForFunction(() => document.querySelector('#trailer').currentTime > 0.15)
  assert.deepEqual(errors, [])
  console.log('PASS', engine, '52 audio clips, layered playback, 360° room links, map, trailer')
} finally {
  await browser.close()
}
