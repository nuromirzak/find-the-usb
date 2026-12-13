// Usage from the project root: node scripts/tour/capture.mjs directory [area ...]
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { views } from './views.mjs'

const [, , out, ...selected] = process.argv
if (!out) throw new Error('Choose a directory for the 192 cube faces')
await mkdir(out, { recursive: true })
const size = 1152
const server = await createServer({
  configFile: false,
  cacheDir: 'node_modules/.vite-panorama',
  server: { host: '127.0.0.1', port: 0, hmr: false },
})
let browser
try {
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (
      e.type() === 'error' &&
      !/^(WebSocket connection|\[vite\] failed to connect to websocket)/i.test(e.text())
    )
      errors.push(e.text().slice(0, 200))
  })
  await page.route('**/__cube', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<!doctype html><canvas></canvas>' }),
  )
  await page.goto(server.resolvedUrls.local[0] + '__cube')
  await page.evaluate(async () => {
    await import('/src/style.css')
    await Promise.all(
      ['700 16px DM', '800 72px Barlow', '700 36px Caveat'].map((s) => document.fonts.load(s)),
    )
    const { drawWorld, standard } = await import('/src/campus/renderer.ts')
    const { createDrawings } = await import('/src/campus/build.ts')
    const { sliders } = await import('/src/campus/sliders.ts')
    const { campusDevices } = await import('/src/game/devices.ts')
    const { OfficeAudio } = await import('/src/audio/index.ts')
    const { Session } = await import('/src/game/case.ts')
    const { interactions } = await import('/src/game/interact.ts')
    const { CollisionWorld } = await import('/src/campus/navigation.ts')
    const { residents } = await import('/src/people/office.ts')
    const { movable } = await import('/src/game/loose.ts')
    const drawings = createDrawings()
    const canvas = document.querySelector('canvas')
    const { scene, camera, render } = await drawWorld(canvas, drawings, {
      ...standard,
      atmosphere: 'sunset',
      quality: 'high',
    })
    const audio = new OfficeAudio()
    const game = new Session(drawings.flatMap((d) => d.sites))
    game.start(0, 'courier', 333)
    const world = new CollisionWorld(drawings.flatMap((d) => d.blocks))
    const devices = campusDevices(scene, drawings, audio, game)
    const props = movable(scene, drawings, world, () => {})
    const people = residents(scene, world, props.sim, audio)
    people.configure(true, false)
    const items = interactions(scene, drawings, game, world, devices.stations)
    items.reset()
    props.reset()
    devices.reset()
    const doors = sliders(scene, drawings)
    camera.fov = 90
    camera.aspect = 1
    camera.updateProjectionMatrix()
    const half = Math.PI / 2
    // Keep a common eye, yaw and simulated instant for all six projections.
    window.face = ({ point, yaw }, i) => {
      camera.position.set(...point)
      if (!i) {
        doors.reset(camera.position)
        for (let j = 0; j < 10; j++) people.update(0.03, camera.position)
        devices.update(0, camera.position)
      }
      camera.rotation.set(i === 4 ? half : i === 5 ? -half : 0, yaw - (i < 4 ? i * half : 0), 0, 'YXZ')
      items.update(camera, 0, 0)
      render(0, true)
      return canvas.toDataURL('image/webp', 0.815)
    }
  })
  for (const v of views) {
    if (selected.length && !selected.includes(v.id)) continue
    for (let i = 0; i < 6; i++) {
      const uri = await page.evaluate(([v, i]) => window.face(v, i), [v, i])
      if (!uri.startsWith('data:image/webp') || uri.length < 1800) throw new Error('Invalid face ' + v.id + i)
      await writeFile(join(out, v.id + '-' + i + '.webp'), Buffer.from(uri.split(',')[1], 'base64'))
      await page.waitForTimeout(140)
    }
    console.log(new Date().toISOString(), v.id)
    if (errors.length) throw Error(errors.join('\n'))
  }
} finally {
  await browser?.close()
  await server.close()
}
