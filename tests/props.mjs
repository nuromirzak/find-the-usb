// Verify the line of sight and animated contents at every reachable endpoint.
// The browser tests in rounds.mjs additionally exercise the production input loop.
import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { createServer } from 'vite'
import { pilot } from './pilot.mjs'
import { generateCase } from '../src/game/case.ts'

const run = pilot()
const seeds = new Map()
for (let n = 1; n <= 20000 && seeds.size < run.grid.sites.length; n++)
  seeds.set(generateCase(n, run.grid.sites).target, n)
assert.equal(seeds.size, run.grid.sites.length, 'Every holder may receive a real USB')
function pose() {
  const p = run.player
  return [p.x, p.eye, p.z, p.yaw, p.pitch]
}
let distance = 0
const poses = run.grid.sites.map((site, index) => {
  run.reset()
  run.follow(site)
  const face = pose()
  const back = run.follow('laptop')
  distance += back.travel
  return { site, seed: seeds.get(index), index, face, home: pose() }
})
console.log(poses.length + ' routes out and back, ' + Math.round(distance) + ' m total')
const server = await createServer({
  configFile: false,
  cacheDir: 'node_modules/.vite-props',
  server: { host: '127.0.0.1', port: 0, hmr: false },
})
let browser
try {
  await server.listen()
  browser = await (process.argv[2] === 'firefox'
    ? firefox.launch()
    : chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' }))
  const page = await browser.newPage({ viewport: { width: 800, height: 512 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/test-room', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<canvas></canvas>' }),
  )
  await page.goto(server.resolvedUrls.local[0] + 'test-room')
  const result = await page.evaluate(async (poses) => {
    await import('/src/style.css')
    await document.fonts.load('700 18px DM')
    const { sliders } = await import('/src/campus/sliders.ts')
    const { drawWorld } = await import('/src/campus/renderer.ts')
    const { createDrawings } = await import('/src/campus/build.ts')
    const { Session } = await import('/src/game/case.ts')
    const { CollisionWorld } = await import('/src/campus/navigation.ts')
    const { interactions } = await import('/src/game/interact.ts')
    const { movable } = await import('/src/game/loose.ts')
    const drawings = createDrawings()
    const world = await drawWorld(document.querySelector('canvas'), drawings)
    const collision = new CollisionWorld(drawings.flatMap((d) => d.blocks))
    const sites = drawings.flatMap((d) => d.sites)
    const game = new Session(sites)
    const bodies = movable(world.scene, drawings, collision, () => {})
    const staff = (await import('/src/people/office.ts')).residents(world.scene, collision, bodies.sim)
    const hand = interactions(world.scene, drawings, game, collision, staff.stations)
    const gates = sliders(world.scene, drawings, collision, bodies.sim)
    const { camera } = world
    const set = ([x, y, z, yaw, pitch]) => {
      camera.position.set(x, y, z)
      gates.reset(camera.position)
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      camera.updateProjectionMatrix()
      hand.update(camera, 0.81, 0)
    }
    const use = () => {
      const aim = hand.aim(camera)
      const loose = bodies.aim(camera)
      if (loose && (!aim || aim.distance > loose.distance + 0.062)) return 'blocked by ' + loose.label
      const state = aim?.use()
      hand.update(camera, 0.81, 0)
      return state?.type
    }
    const failed = []
    for (const { site, seed, index, face, home } of poses) {
      // Match fresh starts. Restarts deliberately avoid the last answer.
      game.phase = 'menu'
      game.start(0, 'hard', seed)
      if (game.file.target !== index) throw Error('Holder index mismatch')
      hand.reset()
      set(face)
      const commands = [use(), use(), game.unlock(game.file.code)]
      hand.update(camera, 0.81, 0)
      commands.push(use())
      set(home)
      commands.push(use())
      game.finish()
      if (commands.join() !== 'found,unlock,true,take,victory' || game.phase !== 'won')
        failed.push({ site, commands, phase: game.phase })
    }
    return failed
  }, poses)
  assert.deepEqual(result, [])
  assert.deepEqual(errors, [])
  console.log(
    'PASS  ' +
      (process.argv[2] || 'chrome') +
      ' / ' +
      poses.length +
      ' search, seal, pickup, presentation combinations',
  )
} finally {
  await browser?.close()
  await server.close()
}
