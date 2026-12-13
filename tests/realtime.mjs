// Native mouse and keyboard plus wall time, without changing the clock, initialising
// storage, or adding page scripts. Probe the position through ordinary pause saves.
import { chromium, firefox } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const file = process.argv[2] || 'dist/index.html'
const engine = process.argv[3] || 'chrome'
const browser = engine === 'firefox' ? await firefox.launch() : await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(18000)
  const wait = (ms) => page.waitForTimeout(ms)
  const press = (key) => page.keyboard.press(key)
  const click = (selector) => page.locator(selector).click()
  const shot = async (label) => {
    if (!process.env.SCREENSHOTS) return
    await mkdir(process.env.SCREENSHOTS, { recursive: true })
    await page.screenshot({
      path: process.env.SCREENSHOTS + '/' + engine + '-' + label + '.jpg',
      quality: 92,
    })
  }
  const visible = (selector) => page.waitForSelector(selector)
  const interact = async (pattern) => {
    await page.locator('#prompt').filter({ hasText: pattern }).waitFor()
    await press('KeyE')
  }
  await page.goto(pathToFileURL(file).href)
  await visible('#play')
  await click('#cases')
  await page.fill('#ticket-code', 'W000-001B-005H')
  await click('#ticket-play')
  await visible('#hud')
  await wait(500)
  const locked = await page.evaluate(() => document.pointerLockElement === document.querySelector('#game'))
  console.log(engine, browser.version(), 'pointer lock on first Play', locked)
  await press('Escape')
  await visible('#pause')
  await click('#settings')
  await page.locator('#settings-tabs').getByRole('button', { name: 'Controls', exact: true }).click()
  await page.check('#drag')
  await click('#apply')
  await click('#play')
  await visible('#hud')
  async function getView() {
    await wait(410)
    await press('KeyM')
    await visible('#journal')
    const state = await page.evaluate(() => JSON.parse(localStorage.getItem('findTheUsb:inProgress:v2')).view)
    await press('KeyM')
    await visible('#hud')
    return state
  }
  let view = await getView()
  const angular = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle))
  async function turn(yaw, pitch) {
    const x = Math.round(angular(view[3] - yaw) / 0.00216)
    const y = Math.round((view[4] - pitch) / 0.00216)
    const n = Math.ceil(Math.max(Math.abs(x) / 1100, Math.abs(y) / 690))
    for (let i = 0; i < n; i++) {
      const dx = Math.round((x * (i + 1)) / n) - Math.round((x * i) / n)
      const dy = Math.round((y * (i + 1)) / n) - Math.round((y * i) / n)
      const px = Math.round(720 - dx / 2),
        py = Math.round(450 - dy / 2)
      await page.mouse.move(px, py)
      await page.mouse.down()
      await page.mouse.move(px + dx, py + dy, { steps: 3 })
      await page.mouse.up()
    }
  }
  const go = async (x, z) => {
    for (let attempt = 0; attempt < 5; attempt++) {
      const dx = x - view[0],
        dz = z - view[2]
      const distance = Math.hypot(dx, dz)
      if (distance < 0.115) return
      await turn(Math.atan2(-dx, -dz), -0.09)
      await page.keyboard.down('KeyW')
      await wait(Math.max(30, (1000 * distance) / 2.81))
      await page.keyboard.up('KeyW')
      view = await getView()
      console.log(
        'Walk',
        x,
        z,
        'actual',
        view.map((n) => +n.toFixed(2)),
      )
    }
    throw new Error('Could not reach waypoint')
  }
  async function aim(x, y, z) {
    const dx = x - view[0],
      dz = z - view[2]
    await turn(Math.atan2(-dx, -dz), Math.atan2(y - view[1] - 1.62, Math.hypot(dx, dz)))
    await wait(250)
  }
  await shot('start')
  await go(9.8, 33.3)
  await go(9.8, 30.1)
  await go(12.6, 29.7)
  await aim(12.577, 6.537, 30.646)
  await shot('drawer')
  await interact(/drawer/i)
  await wait(1000)
  await shot('usb')
  await interact(/Take USB drive/)
  view = await getView()
  await go(4.2, 31.1)
  await go(4.2, 34.3)
  await go(0, 34.92)
  await aim(0, 6.28, 33.77)
  await shot('return')
  await interact(/Plug in USB/)
  await visible('#win')
  await shot('win')
  assert.match(await page.textContent('#record'), /Explore/)
  assert.deepEqual(errors, [])
  console.log('PASS real clock', await page.textContent('#result'), await page.textContent('#odometer'))
} finally {
  await browser.close()
}
