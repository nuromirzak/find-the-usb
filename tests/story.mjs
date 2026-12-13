// Offline editorial page, media, seek controls and subtitle verification.
import { chromium, firefox } from 'playwright'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'

const url = pathToFileURL('docs/story.html').href
for (const [engine, type] of [
  ['chrome', chromium],
  ['firefox', firefox],
]) {
  const browser = await type.launch(engine === 'chrome' ? { channel: 'chrome' } : {})
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 1440, height: 900 } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url())
    })
    page.setDefaultTimeout(13000)
    await page.goto(url)
    await page.evaluate(async () => {
      await document.fonts.ready
      for (const img of document.images) {
        img.loading = 'eager'
        await img.decode()
      }
    })
    async function shot(name) {
      if (process.env.SCREENSHOTS)
        await page.screenshot({
          path: join(process.env.SCREENSHOTS, engine + '-' + name + '.jpg'),
          quality: 88,
        })
    }
    for (const [width, height] of [
      [1440, 900],
      [1024, 740],
      [768, 900],
      [390, 844],
      [320, 640],
    ]) {
      await page.setViewportSize({ width, height })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert.ok(overflow <= 1, engine + ' page overflow at ' + width + ': ' + overflow)
      await shot('story-' + width)
    }
    await page.setViewportSize({ width: 1280, height: 840 })
    await page.click('#watch')
    await page.waitForFunction(() => document.querySelector('#trailer').currentTime > 0.2)
    for (const audio of await page.locator('audio').all()) {
      await audio.evaluate((a) => a.play())
      await page.waitForFunction(() =>
        [...document.querySelectorAll('audio')].some((a) => !a.paused && a.currentTime > 0.1),
      )
    }
    await page.click('#master summary')
    await page.click('[data-time="162"]')
    await page.waitForFunction(() => document.querySelector('#run').currentTime > 162.2)
    await page.waitForFunction(() => document.querySelector('#run').textTracks[0].cues?.length === 40)
    assert.ok(
      await page.evaluate(() => [...document.querySelectorAll('audio,#trailer')].every((p) => p.paused)),
    )
    await page.locator('#run').evaluate((v) => {
      v.pause()
      v.currentTime = 8.5
      v.scrollIntoView({ block: 'center' })
    })
    await page.waitForFunction(() =>
      document.querySelector('#run').textTracks[0].activeCues?.[0]?.text.includes('Demo Room'),
    )
    await shot('captions')
    await page.click('#master summary')
    assert.deepEqual(errors, [])
    console.log(
      'PASS',
      engine,
      'offline video, chapter seek, 3 audio previews, 40 subtitles, 5 viewport sizes',
    )
  } finally {
    await browser.close()
  }
}
