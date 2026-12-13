import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
import { pilot, virtualTime } from './pilot.mjs'
export async function runScenario(test) {
  const url = process.argv[2] || pathToFileURL('dist/index.html').href
  const browserName = process.argv[3] ?? 'chrome'
  const isFirefox = browserName === 'firefox'
  const shots = process.env.SCREENSHOTS
  const [cw, ch] = (process.env.VIEWPORT ?? '').split('x').map(Number)
  const plan = pilot()
  if (shots) await mkdir(shots, { recursive: true })
  const browser = await (isFirefox ? firefox.launch() : chromium.launch({ channel: 'chrome' }))
  const page = await browser.newPage({
    viewport:
      cw && ch
        ? { width: cw, height: ch }
        : shots
          ? { width: 1280, height: 760 }
          : { width: 800, height: 500 },
  })
  page.setDefaultTimeout(24000)
  page.setDefaultNavigationTimeout(60000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.stack?.slice(0, 490) ?? e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 340))
  })
  await page.addInitScript(virtualTime)
  const act = (...events) => page.evaluate((actions) => window.pilot.perform(actions), events)
  const tap = (key, ms = 20) => act(['key', key, ms])
  const click = (selector) => act(['click', selector])
  const phase = () => page.getAttribute('body', 'data-state')
  const text = (id) => page.locator('#' + id).textContent()
  const shot = async (key) => {
    if (!shots) return
    await page.waitForTimeout(110)
    await page.screenshot({ path: shots + '/' + browserName + '-' + key + '.jpg', quality: 90, type: 'jpeg' })
  }
  async function travel(site, expected) {
    const route = plan.follow(site)
    const status = await act(...route.events)
    console.log(status.room, Math.round(route.travel) + 'm', status.time, status.hint)
    assert.equal(status.phase, 'playing')
    assert.match(status.hint, expected)
  }
  async function begin(seed, button = 'play') {
    plan.reset()
    await page.evaluate(([button, seed]) => window.pilot.begin(button, seed), [button, seed])
    assert.equal(await phase(), 'playing')
  }
  try {
    await page.goto(url)
    await page.waitForSelector('#play')
    await test({ plan, act, tap, click, phase, text, shot, travel, begin, browserName, page })
    assert.deepEqual(errors, [])
  } catch (error) {
    console.error(errors)
    await shot('failure')
    throw error
  } finally {
    await browser.close()
  }
}
