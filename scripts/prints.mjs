// Offline art pipeline. Render the courier's reference prints from the same
// geometry, camera height and lens as the playable scene, without the HUD.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { writeFile, mkdir } from 'node:fs/promises'
import { plots } from '../src/campus/layout.ts'
import { viewpoint, lens } from '../src/game/viewpoints.ts'

const dir = 'assets/clues/courier'
await mkdir(dir, { recursive: true })
const server = await createServer({
  configFile: false,
  cacheDir: 'node_modules/.vite-prints',
  server: { host: '127.0.0.1', port: 0, hmr: false },
})
let browser
try {
  await server.listen()
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1080, height: 720 } })
  await page.route('**/__print', (r) => r.fulfill({ contentType: 'text/html', body: '<canvas></canvas>' }))
  await page.goto(server.resolvedUrls.local[0] + '__print')
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.evaluate(async () => {
    await import('/src/style.css')
    await document.fonts.load('700 16px DM')
    await document.fonts.load('800 72px Barlow')
    await document.fonts.load('700 36px Caveat')
    const { drawWorld, standard } = await import('/src/campus/renderer.ts')
    const { createDrawings } = await import('/src/campus/build.ts')
    const { sliders } = await import('/src/campus/sliders.ts')
    const drawings = createDrawings()
    const world = await drawWorld(document.querySelector('canvas'), drawings, {
      ...standard,
      quality: 'high',
      atmosphere: 'day',
    })
    const { campusDevices } = await import('/src/game/devices.ts')
    const { OfficeAudio } = await import('/src/audio/index.ts')
    const { Session } = await import('/src/game/case.ts')
    const game = new Session(drawings.flatMap((d) => d.sites))
    const devices = campusDevices(world.scene, drawings, new OfficeAudio(), game)
    devices.reset()
    const gates = sliders(world.scene, drawings)
    const { camera, render, renderer } = world
    const album = document.createElement('canvas')
    album.width = 648
    album.height = 432
    const context = album.getContext('2d')
    context.imageSmoothingQuality = 'high'
    window.printView = async ({ x, y, z, yaw, pitch }, lens) => {
      camera.fov = lens
      camera.position.set(x, y + 1.62, z)
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      camera.updateProjectionMatrix()
      gates.reset(camera.position)
      devices.update(0, camera.position)
      render(0.016, true)
      await new Promise(requestAnimationFrame)
      render(0.016, true)
      context.drawImage(renderer.domElement, 0, 0, album.width, album.height)
      return album.toDataURL('image/webp', 0.83)
    }
  })
  const named = process.argv.slice(2)
  for (const { id, landmark } of plots) {
    if (!landmark || (named.length && !named.includes(id))) continue
    const img = await page.evaluate(async ([v, lens]) => window.printView(v, lens), [viewpoint(id), lens])
    if (!img.startsWith('data:image/webp')) throw Error('WebP export unavailable')
    const bytes = Buffer.from(img.split(',')[1], 'base64')
    if (bytes.length < 2800) throw Error('Check ' + id + ' for a blank frame')
    await writeFile(dir + '/' + id + '.webp', bytes)
    console.log(id, Math.round(bytes.length / 1024) + ' KiB')
  }
  if (errors.length) throw Error(errors.join('\n'))
} finally {
  await browser?.close()
  await server.close()
}
