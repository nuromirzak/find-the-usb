// Run with "node tests/indoor.mjs [firefox]". Set INDOOR_STILLS to save
// one full in-engine frame per visitor for visual review.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium, firefox } from 'playwright'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  cacheDir: 'node_modules/.vite-indoor',
  server: { host: '127.0.0.1', port: 0, hmr: false },
})
let browser
try {
  await server.listen()
  const gecko = process.argv[2] === 'firefox'
  const stills = process.env.INDOOR_STILLS
  browser = await (gecko
    ? firefox.launch()
    : chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' }))
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/indoor-check', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<canvas></canvas>' }),
  )
  await page.goto(server.resolvedUrls.local[0] + 'indoor-check')
  const result = await page.evaluate(async (capture) => {
    await import('/src/style.css')
    await document.fonts.load('700 18px DM')
    const { createDrawings } = await import('/src/campus/build.ts')
    const { drawWorld } = await import('/src/campus/renderer.ts')
    const { CollisionWorld } = await import('/src/campus/navigation.ts')
    const { sliders } = await import('/src/campus/sliders.ts')
    const { residents } = await import('/src/people/office.ts')
    const { team } = await import('/src/people/positions.ts')
    const { routes } = await import('/src/people/indoor-paths.ts')
    const { Walker } = await import('/src/people/indoor-motion.ts')
    const drawings = createDrawings()
    const canvas = document.querySelector('canvas')
    const { scene, camera, render } = await drawWorld(canvas, drawings)
    const collision = new CollisionWorld(drawings.flatMap((d) => d.blocks))
    const gates = sliders(scene, drawings, collision)
    const eye = camera.position
    const steps = { stone: 0, carpet: 0, tile: 0 }
    const audio = {
      passer(point, surface) {
        if (!surface) return // Sidewalk figures have their own set of sounds.
        if (Math.abs(eye.y - point.y) > 2.8 || Math.hypot(eye.x - point.x, eye.z - point.z) > 7.71)
          throw Error('A step came from a distant figure')
        steps[surface]++
      },
    }
    const people = residents(scene, collision, undefined, audio)
    const visitors = scene.children.filter((c) => c.name.startsWith('Inside / '))
    const frames = []
    let shown = 0
    camera.fov = 48
    camera.updateProjectionMatrix()
    // Freeze the scene midway through a step, after the acceleration ramp.
    const observer = { x: 0, y: 1.62, z: 32 }
    for (let i = 0; i < 25; i++) people.update(1 / 30, observer)
    for (const r of routes) {
      const p = new Walker(r, collision)
      for (let i = 0; i < 25; i++) p.update(1 / 30, observer)
      const actor = scene.getObjectByName('Inside / ' + r.title)
      // Find a clear line of sight from the front quarter.
      for (const offset of [0.31, -0.31, 0, 0.74, -0.74, 1.1, -1.1]) {
        eye.set(p.x + 3.45 * Math.sin(p.yaw + offset), p.y + 1.46, p.z + 3.45 * Math.cos(p.yaw + offset))
        if (
          collision.free(eye.x, p.y + 0.002, eye.z) &&
          !collision.obstructed(eye, { x: p.x, y: p.y + 0.91, z: p.z })
        )
          break
      }
      camera.lookAt(p.x, p.y + 0.98, p.z)
      camera.updateMatrixWorld()
      gates.reset(eye)
      people.update(0, eye)
      if (
        !actor.visible ||
        actor.position.y !== r.y ||
        !actor.children.some((c) => c.isSkinnedMesh && c.castShadow)
      )
        throw Error('Missing ' + r.title)
      if (capture || shown === 0 || shown === 4) render(1 / 60, true)
      if (capture) frames.push({ name: r.lookId, jpeg: canvas.toDataURL('image/jpeg', 0.93).split(',')[1] })
      shown++
    }
    const count = () => Object.values(steps).reduce((a, b) => a + b, 0)
    const present = () => visitors.some((c) => c.visible)
    for (const r of routes) {
      const [x, z] = r.via[0]
      eye.set(x, r.y + 1.62, z)
      gates.reset(eye)
      const actor = scene.getObjectByName('Inside / ' + r.title)
      let start,
        moved = false
      for (let i = 0; i < 660; i++) {
        gates.update(0.1, eye)
        people.update(0.1, eye)
        if (!actor.visible) continue
        if (!collision.free(actor.position.x, r.y + 0.002, actor.position.z, 0.347, 1.89))
          throw Error('Overlap on ' + r.title)
        start ??= actor.position.clone()
        if (actor.position.distanceTo(start) > 2) moved = true
      }
      if (!moved) throw Error('No movement on ' + r.title)
    }
    const before = count()
    people.configure(false, true)
    for (let i = 0; i < 120; i++) people.update(0.1, eye)
    if (present() || count() !== before) throw Error('Visitors stayed active when disabled')
    people.configure(true, true)
    people.update(0.1, eye)
    if (!present()) throw Error('Visitors did not return')
    people.park()
    if (present()) throw Error('A visitor remained after parking')
    return {
      frames,
      steps,
      shown,
      total: visitors.length,
      stations: people.stations.length,
      expected: team.filter((p) => p.lines).length,
    }
  }, !!stills)
  assert.deepEqual(errors, [])
  assert.equal(result.shown, 10)
  assert.equal(result.total, result.shown)
  assert.equal(result.stations, result.expected)
  for (const count of Object.values(result.steps)) assert.ok(count > 0)
  if (stills) {
    await mkdir(stills, { recursive: true })
    for (const { name, jpeg } of result.frames)
      await writeFile(join(stills, name + '.jpg'), Buffer.from(jpeg, 'base64'))
  }
  console.log(
    'PASS',
    gecko ? 'Firefox' : 'Chrome',
    result.shown,
    'visitors',
    result.stations,
    'conversations',
    result.steps,
  )
} finally {
  await browser?.close()
  await server.close()
}
