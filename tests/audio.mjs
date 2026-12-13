// Run with node tests/audio.mjs [firefox]. Set CHROME_CHANNEL=chromium to
// select Playwright's Chromium instead of desktop Chrome.
import assert from 'node:assert/strict'
import { chromium, firefox } from 'playwright'
import { build } from 'vite'

// Bundle the real modules in memory so the Web Audio graph can run in both
// engines with no dev server, file reads from the page, or compiled fixtures.
const [{ output }] = await build({
  configFile: false,
  logLevel: 'error',
  build: {
    write: false,
    lib: { entry: 'src/audio/index.ts', formats: ['es'] },
  },
})
const js = output.find((part) => part.type === 'chunk' && part.isEntry).code
const engine = process.argv[2] || 'chrome'
const browser =
  engine === 'firefox'
    ? await firefox.launch()
    : await chromium.launch({
        channel: process.env.CHROME_CHANNEL || 'chrome',
        args: ['--mute-audio'],
      })
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.evaluate(
    async (url) => {
      window.OfficeAudio = (await import(url)).OfficeAudio
    },
    'data:text/javascript;base64,' + Buffer.from(js).toString('base64'),
  )

  // Render the real Web Audio graph in memory. The virtual frame clock also
  // exercises scheduling in the offline trailer exporter.
  const report = await page.evaluate(async () => {
    const native = window.AudioContext
    const rate = 48000
    async function render(length, run, levels = [0, 1, 1]) {
      let time = 0
      let context
      window.AudioContext = class extends OfflineAudioContext {
        constructor() {
          super(2, Math.ceil(rate * length), rate)
          context = this
        }
        get currentTime() {
          return time
        }
        async resume() {}
      }
      const audio = new OfficeAudio()
      audio.configure(1, false, ...levels)
      audio.start()
      audio.setActive(true)
      run(audio, (t) => {
        time = t
      })
      return context.startRendering()
    }

    function meter(buffer, start = 0, end = buffer.duration, reference) {
      let peak = 0
      const rms = [0, 1].map((channel) => {
        const data = buffer.getChannelData(channel)
        const other = reference?.getChannelData(channel)
        let energy = 0
        for (let i = Math.round(start * rate); i < Math.round(end * rate); i++) {
          const sample = data[i] - (other ? other[i] : 0)
          peak = Math.max(peak, Math.abs(sample))
          energy += sample * sample
        }
        return Math.sqrt(energy / ((end - start) * rate))
      })
      return { peak, left: rms[0], right: rms[1], level: Math.hypot(...rms) / Math.SQRT2 }
    }

    const names = [
      'paper',
      'zip',
      'cup',
      'drawer',
      'page',
      'cloth',
      'button',
      'coffee',
      'chair',
      'beep',
      'pickup',
      'plug',
      'success',
      'paperHit',
      'ballHit',
      'mugHit',
      'coneHit',
      'cubeHit',
      'parcelHit',
      'pool',
      'pocket',
      'lamp',
      'readTag',
      'splash',
      'projector',
      'paddle',
      'ping',
      'shutter',
      'chalk',
      'landing',
      'door',
      'switch',
      'take',
      'key',
      'typing',
      'steam',
      'print',
      'traffic',
      'kettle',
    ]
    const reel = await render(names.length * 2, (audio, at) => {
      names.forEach((name, index) => {
        at(index * 2 + 0.1)
        audio.play(name)
      })
    })
    const effects = Object.fromEntries(
      names.map((name, index) => {
        const time = index * 2
        return [name, { ...meter(reel, time, time + 2), tail: meter(reel, time + 1.9, time + 2).peak }]
      }),
    )

    const positioning = await render(3, (audio, at) => {
      const point = { x: -2, y: 1.62, z: 0 }
      for (const [i, yaw] of [0, Math.PI, 0, 0, 0].entries()) {
        at(i * 0.6 + 0.1)
        audio.update(0.1, false, 0, 0, yaw)
        audio.play(
          'beep',
          i === 2 ? { ...point, y: 7.02 } : i === 3 ? { ...point, x: -13 } : point,
          i === 4 ? 0.25 : 1,
        )
      }
    })
    const spatial = Array.from({ length: 5 }, (_, i) => meter(positioning, i * 0.6, (i + 1) * 0.6))

    const barrier = await render(2.4, (audio, at) => {
      let blocked = 0
      audio.soundShadow = () => blocked
      for (let i = 0; i < 3; i++) {
        at(0.13 + 0.79 * i)
        blocked = i === 1 ? 1 : 0
        audio.update(0.09, false, 0, 0, 0)
        audio.play('beep', { x: 1.8, y: 1.62, z: -2.5 })
      }
    })
    const apertures = Array.from({ length: 3 }, (_, i) => meter(barrier, 0.79 * i, 0.79 * i + 0.67))
    const steps = {}
    for (const [name, area, x, y, stairs] of [
      ['stone', 'reception', 0, 1.62, false],
      ['carpet', 'demo', 0, 7.02, false],
      ['wood', '', 0, 3.52, true],
      ['tile', 'grounds', 16, 1.62, false],
      ['metal', '', 4.3, 3.52, true],
      ['run', 'reception', 0, 1.62, false],
      ['wall', '', 0, 1.62, false],
      ['riding', '', 4.3, 3.52, true],
      ['teleport', '', 0, 1.62, false],
    ]) {
      const audio = await render(0.65, (audio, at) => {
        audio.update(0.1, false, x, 14, 0, y, area, stairs)
        at(0.1)
        const stride = { wall: 0, run: 0.528, riding: 0, teleport: 8 }[name] ?? 0.23
        audio.update(
          0.1,
          name !== 'riding',
          x + stride,
          name === 'riding' ? 14.083 : 14,
          0,
          y,
          area,
          stairs,
          name === 'run',
        )
      })
      steps[name] = meter(audio)
    }

    const groups = await render(5, (audio, at) => {
      at(0.1)
      audio.configure(1, false, 0, 0, 1)
      audio.play('drawer')
      at(1.1)
      audio.configure(1, false, 0, 1, 0)
      audio.play('landing')
      at(2.1)
      audio.configure(1, false, 0, 0, 0)
      audio.update(5, false, -20.028, -8.068, 0, 7.02, 'vinyl')
      audio.play('button')
      audio.play('step')
      at(3.1)
      audio.configure(1, false, 0, 1, 1)
      for (let i = 0; i < 50; i++) audio.play('mugHit')
      audio.play('success')
    })

    // Remove the matching room tone to isolate the quiet automatic cues.
    const emitters = {}
    for (const [area, x, y, z] of [
      ['grounds', 16.283, 1.62, -5.27],
      ['kitchen', 42.762, 7.02, 12.139],
      ['press', 22.61, 7.02, -5.277],
      ['reception', 6.5, 1.62, 28.37],
      ['commons', 13.5, 7.02, -28.64],
    ]) {
      const hear = (dt) =>
        render(
          2,
          (audio, at) => {
            at(0.2)
            audio.update(dt, false, x, z, 0, y, area)
          },
          [1, 0, 0],
        )
      emitters[area] = meter(await hear(5), 0.2, 2, await hear(0.1))
    }

    const surroundings = await render(
      15,
      (audio, at) => {
        at(1)
        audio.update(0.1, false, 56.5, 0, 0)
        at(2)
        audio.update(0.1, false, 4.3, 14.5, 0, 4.32, '', true)
        at(3)
        audio.update(0.1, false, -20.028, -8.068, 0, 7.02, 'vinyl')
        at(6)
        audio.setVinyl(false)
        at(9)
        audio.setVinyl(true)
        at(12)
        audio.update(0.1, false, -20.028, -8.068, 0, 1.62, 'hub')
      },
      [1, 0, 0],
    )
    // Use a full bar for each music measurement to include the rests.
    const rooms = [
      ...[0, 1, 2].map((i) => meter(surroundings, i + 0.46, i + 1)),
      ...[3, 6, 9, 12].map((i) => meter(surroundings, i + 0.36, i + 3)),
    ]

    const weather = await render(
      3,
      (audio, at) => {
        audio.update(0.1, false, 56.5, 0, 0)
        at(1)
        audio.setRain(0)
        at(2)
        audio.setRain(1)
      },
      [1, 0, 0],
    )
    const album = await render(
      49,
      (audio) => {
        audio.update(0.1, false, -20.028, -8.068, 0, 7.02, 'vinyl')
      },
      [1, 0, 0],
    )
    window.AudioContext = native
    return {
      effects,
      apertures,
      spatial,
      steps,
      emitters,
      rooms,
      rain: [0, 1, 2].map((i) => meter(weather, i + 0.45, i + 1).level),
      busesOff: meter(groups, 0, 3),
      overload: meter(groups, 3, 5),
      album: meter(album),
      seam: meter(album, 46.7, 47.1),
    }
  })
  const { effects, spatial, steps, emitters, rooms, busesOff, overload, album, seam } = report
  const [openPath, shut, clear] = report.apertures
  assert.ok(
    shut.level < 0.53 * openPath.level &&
      shut.level > 0.09 * openPath.level &&
      clear.level > 0.9 * openPath.level,
    'A sliding wall should muffle sound only while closed',
  )
  if (process.env.AUDIO_VERBOSE) console.log(JSON.stringify(report))
  for (const [name, { peak, tail, level }] of Object.entries(effects)) {
    assert.ok(level > 0.0001, name + ' missing')
    assert.ok(peak < 0.65, name + ' reached limiter')
    assert.ok(tail < 1e-6, name + ' did not end')
  }
  const [front, turned, upper, far, light] = spatial
  assert.ok(front.left > front.right * 2 && turned.right > turned.left * 2, 'yaw does not flip stereo')
  assert.ok(upper.level < front.level * 0.08, 'ceiling transmits too much')
  assert.ok(far.level < front.level * 0.25 && far.level > 0, 'distance falloff incorrect')
  assert.ok(Math.abs(light.level / front.level - 0.25) < 0.02, 'collision energy ignored')

  const surfaces = ['stone', 'carpet', 'wood', 'tile', 'metal'].map((name) => steps[name].level)
  assert.equal(new Set(surfaces).size, 5, 'duplicate walking sounds')
  assert.ok(Math.min(...surfaces) > 0.001, 'missing walking sound')
  assert.ok(steps.run.level > steps.stone.level, 'sprint at 10 FPS missed')
  for (const kind of ['wall', 'riding', 'teleport']) assert.equal(steps[kind].peak, 0, kind + ' caused step')
  assert.equal(busesOff.peak, 0, 'muted bus leaked')
  assert.ok(overload.peak > 0.8 && overload.peak < 0.94, 'peak protection failed')
  for (const [room, { level }] of Object.entries(emitters)) assert.ok(level > 0.0002, room + ' missing cue')
  assert.ok(emitters.reception.left > emitters.reception.right, 'reception keyboard should be to the left')
  const [wet, dry, wetAgain] = report.rain
  assert.ok(Math.min(wet, wetAgain) > dry * 1.4, 'rain does not follow weather')
  const [inside, glass, stair, music, off, on, below] = rooms
  assert.ok(glass.level > inside.level * 1.2, 'rain missing by glass')
  assert.ok(stair.level > inside.level * 1.2, 'escalator motor missing')
  assert.ok(music.level > off.level * 2 && on.level > off.level * 2, 'record switch failed')
  assert.ok(below.level < music.level * 0.6, 'record leaking through the floor')
  assert.ok(album.peak < 0.65 && seam.level > inside.level * 1.5, 'record too loud or interrupted')

  // Test a genuine gesture and live context. Meter the mix before a silent sink.
  await page.setContent('<button>Play</button>')
  await page.evaluate(() => {
    window.contexts = []
    window.AudioContext = class extends AudioContext {
      constructor() {
        super()
        contexts.push(this)
        this.meter = this.createAnalyser()
        this.meter.fftSize = 8192
        const silent = this.createGain()
        silent.gain.value = 0
        this.meter.connect(silent).connect(super.destination)
      }
      get destination() {
        return this.meter
      }
    }
    window.audio = new OfficeAudio()
    audio.configure(0.8, false)
    audio.setActive(true)
    document.querySelector('button').onclick = () => audio.start()
  })
  assert.equal(await page.evaluate(() => contexts.length), 0, 'started before gesture')
  await page.getByRole('button').click()
  const live = await page.evaluate(async () => {
    const [ctx] = contexts
    async function level() {
      // A slow device may start its audio clock after the click. Sample
      // several cycles of the low ventilation rumble after the fade settles.
      const ready = ctx.currentTime + 0.18 + ctx.meter.fftSize / ctx.sampleRate
      const deadline = performance.now() + 3000
      while (ctx.currentTime < ready && performance.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 32))
      }
      if (ctx.currentTime < ready) throw Error('Audio clock did not advance')
      const samples = new Float32Array(ctx.meter.fftSize)
      ctx.meter.getFloatTimeDomainData(samples)
      return Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / samples.length)
    }
    const ambient = await level()
    audio.play('coffee')
    audio.setActive(false)
    const paused = await level()
    for (let i = 0; i < 10; i++) audio.start()
    audio.setActive(true)
    const resumed = await level()
    audio.configure(0.8, true)
    const muted = await level()
    audio.configure(0, false)
    audio.play('success')
    const zero = await level()
    await ctx.close()
    window.AudioContext = undefined
    const unsupported = new OfficeAudio()
    unsupported.start()
    unsupported.setActive(true)
    unsupported.play('plug')
    return { count: contexts.length, ambient, paused, resumed, muted, zero }
  })
  if (process.env.AUDIO_VERBOSE) console.log(JSON.stringify(live))
  assert.equal(live.count, 1, 'duplicate audio contexts')
  assert.ok(live.ambient > 0.0003 && live.ambient < 0.03, 'missing or excessive room tone')
  assert.ok(Math.abs(live.resumed / live.ambient - 1) < 0.35, 'room tone changed after restart')
  for (const state of ['paused', 'muted', 'zero']) assert.ok(live[state] < 1e-6, state + ' was audible')
  assert.deepEqual(errors, [])
  console.log(
    engine,
    Object.keys(effects).length,
    'cues, 5 surfaces, pan, floors, buses, rooms, vinyl, pause and restart passed.',
  )
  console.log(
    'Peak',
    Math.max(...Object.values(effects).map((item) => item.peak)).toFixed(3),
    'vinyl peak',
    album.peak.toFixed(3),
    'stress peak',
    overload.peak.toFixed(3),
  )
} finally {
  await browser.close()
}
