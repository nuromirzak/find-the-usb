import { chromium, firefox } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const [, , file, engine = 'chrome', out] = process.argv
if (out) await mkdir(out, { recursive: true })
const browser = engine === 'firefox' ? await firefox.launch() : await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push('External fetch')
  })
  await page.goto(pathToFileURL(file).href)
  page.setDefaultTimeout(11000)
  const shot = async (name) => {
    await page.waitForTimeout(270)
    if (out) await page.screenshot({ path: out + '/' + engine + '-' + name + '.jpg', quality: 90 })
  }
  const room = async (name) => {
    await page.waitForSelector('#scene[data-place="' + name + '"]')
  }
  await room('reception')
  await shot('entry')
  await page.mouse.move(1050, 424)
  await page.mouse.down()
  await page.mouse.move(612, 570, { steps: 10 })
  await page.mouse.up()
  await shot('corner')
  await page.click('#in')
  await page.click('#out')
  await page.click('#center')
  await page.click('#map')
  await shot('plan1')
  await page.click('#second')
  await shot('plan2')
  await page.click('[data-area="commons"]')
  await room('commons')
  await shot('work')
  for (let i = 0; i < 13; i++) await page.keyboard.press('ArrowUp')
  await shot('up')
  await page.click('#center')
  await page.setViewportSize({ width: 390, height: 844 })
  await shot('phone')
  await page.click('#map')
  await shot('list')
  await page.click('[data-area="demo"]')
  await room('demo')
  await shot('phone-demo')
  await page.click('#map')
  await page.click('#first')
  await page.click('[data-area="reception"]')
  await room('reception')
  const screens = new Set()
  for (let i = 1; i <= 32; i++) {
    await page
      .locator('#index')
      .filter({ hasText: String(i).padStart(2, '0') })
      .waitFor()
    const here = await page.getAttribute('#scene', 'data-place')
    const ok = await page.evaluate(() => {
      const fit = Array.from(document.querySelectorAll('footer p,footer h1, .panel,.brand,.kicker')).every(
        (e) => {
          const b = e.getBoundingClientRect()
          return (
            b.right <= window.innerWidth + 1 &&
            b.left >= -1 &&
            b.bottom <= window.innerHeight + 1 &&
            b.top >= -1
          )
        },
      )
      const images = [...document.querySelectorAll('#cube img')]
      return fit && images.length === 6 && images.every((img) => img.complete && img.naturalWidth === 1152)
    })
    assert.ok(ok, here)
    screens.add(here)
    await page.keyboard.press('PageDown')
  }
  assert.equal(screens.size, 32)
  await room('reception')
  assert.deepEqual(errors, [])
  console.log(engine, 'PASS 32 rooms, 192 images, map, rotation and portrait layout')
} finally {
  await browser.close()
}
