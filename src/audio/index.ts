// All source material is generated locally after the first user gesture.
// Isolated streams keep audio variations independent of the puzzle seed.
import { roomTone, type Bed } from './ambience.ts'
import { foley } from './effects/foley.ts'
import { record } from './music/after-five.ts'
import { channel, createMix, setSpace, type Channel, type Group, type Mix, type Spatial } from './mixer.ts'
import { deck, emitters, floorAt } from './placement.ts'
import { randomStream, unit } from './synthesis.ts'

type Point = { x: number; y: number; z: number }
type Voice = { channel: Channel; position?: Point; level: number; end: number }

export class OfficeAudio {
  private mix?: Mix
  private volume = 0.7
  private levels = { ambience: 0.66, effects: 0.88, steps: 0.84 }
  private muted = false
  private active = false
  private vinyl = true
  private pressing?: ReturnType<typeof record>
  private rain = 1
  private readonly buffers = new Map<string, AudioBuffer>()
  private readonly playing = new Set<Voice>()
  private readonly beds = new Map<Bed, Channel>()
  private readonly emitters = emitters()
  people = true
  soundShadow?: (listener: Point, source: Point) => number
  private readonly random = randomStream(14325)
  private x = 0
  private y = 1.62
  private z = 0
  private yaw = 0
  private area = ''
  private surface: ReturnType<typeof floorAt> = 'stone'
  private stride = 0
  private foot = 1
  private refresh = 0
  private nextTraffic = 6

  start() {
    try {
      this.mix ??= createMix()
      const { context } = this.mix
      if (context.state !== 'running') void context.resume().catch(() => {})
      this.applyVolume()
    } catch {
      // Browsers can disable Web Audio. Interaction should still work.
    }
  }

  configure(volume: number, muted: boolean, ambience = 0.66, effects = 0.88, steps = 0.84) {
    this.volume = unit(volume)
    this.muted = muted
    this.levels = { ambience: unit(ambience), effects: unit(effects), steps: unit(steps) }
    this.applyVolume()
  }

  setActive(active: boolean) {
    this.active = active
    this.applyVolume()
  }

  setVinyl(on: boolean) {
    if (on === this.vinyl) return
    this.vinyl = on
    if (this.audible && this.levels.ambience) this.turntable()
  }

  setRain(intensity: number) {
    const value = unit(intensity)
    if (value === this.rain) return
    this.rain = value
    if (this.audible && this.levels.ambience) this.windows(0)
  }

  private get audible() {
    return this.active && !this.muted && this.volume > 0
  }

  private applyVolume() {
    if (!this.mix) return
    const { context, master, buses } = this.mix
    const now = context.currentTime
    for (const group of Object.keys(buses) as Group[]) {
      buses[group].gain.setTargetAtTime(this.levels[group], now, 0.009)
    }
    master.gain.setTargetAtTime(this.audible ? this.volume * 0.25 : 0, now, 0.009)
    if (this.audible) {
      this.scene(0)
    } else {
      // A quick restart must never replay the last action.
      for (const voice of this.playing) voice.channel.source.stop(now + 0.035)
      this.playing.clear()
      this.stride = 0
    }
  }

  // Three.js right points along (cos(yaw), 0, -sin(yaw)). Distance rolls
  // off smoothly. The floor slab and the listener's back absorb treble.
  private spatial(position: Point, gain: number, range = 17): Spatial {
    const dx = position.x - this.x,
      dz = position.z - this.z
    const dy = Math.abs(position.y - this.y)
    const distance = Math.max(0.86, Math.hypot(dx, dy, dz))
    const right = (dx * Math.cos(this.yaw) - dz * Math.sin(this.yaw)) / distance
    const behind = unit((dx * Math.sin(this.yaw) + dz * Math.cos(this.yaw)) / distance)
    const slab = unit((dy - 2.6) / 1.45)
    const direct = unit((range - distance) / (range * 0.5)) / (1 + Math.max(0, distance - 1) * 0.24)
    const cutoff = 15500 / (1 + distance * 0.105 + 1.8 * behind + slab * 19)
    const wall =
      direct > 0 && slab < 0.85 && this.soundShadow
        ? this.soundShadow({ x: this.x, y: this.y, z: this.z }, position)
        : 0
    return {
      pan: right * 0.8 * (1 - 0.27 * wall),
      level: gain * direct * (1 - 0.934 * slab) * (1 - 0.52 * wall),
      cutoff: cutoff / (1 + wall * 6.1),
    }
  }

  passer(position: Point, surface?: 'stone' | 'carpet' | 'tile') {
    if (!this.people) return
    if (surface) {
      if (this.area !== 'street' && Math.abs((position.y ?? 0) - this.y) < 2.8)
        this.trigger(surface, 'ambience', position, 0.32)
    } else if (this.area === 'street') this.trigger('stone', 'ambience', position, 0.425)
  }

  play(name: string, position?: Point, gain = 1) {
    const group = name === 'step' || name === 'landing' ? 'steps' : 'effects'
    this.trigger(name, group, position, unit(gain))
  }

  private trigger(name: string, group: Group, position: Point | undefined, level: number) {
    if (!this.mix || !this.audible || !this.levels[group] || !level) return
    const now = this.mix.context.currentTime
    // Offline exports may schedule many frames before any onended callbacks.
    for (const voice of this.playing) if (voice.end <= now) this.playing.delete(voice)
    // Leave the last voices available for a pickup or the laptop chime.
    const fixedPitch = name === 'success' || name === 'beep' || name === 'pickup'
    if (this.playing.size >= (fixedPitch ? 24 : 20)) return
    const step = name === 'step'
    const variant = step || name === 'typing' ? Math.floor(this.random() * 4) : 0
    const sample = step ? this.surface : name
    const key = sample + ':' + variant
    const space = position ? this.spatial(position, level) : { pan: 0, level, cutoff: 15800 }
    if (space.level < 0.001) return
    const buffer = this.buffers.get(key) ?? foley(this.mix.context, sample, variant)
    if (!buffer) return
    this.buffers.set(key, buffer)
    const bus = channel(this.mix, group, buffer)
    if (step) {
      this.foot *= -1
      space.pan = this.foot * 0.128
    }
    const variation = step || name === 'typing' ? 0.12 : 0.044
    if (!fixedPitch) bus.source.playbackRate.value = 1 + (this.random() * 2 - 1) * variation
    setSpace(bus, space, 0)
    // Snapshot body coordinates. When the object bounces the first contact
    // keeps ringing at its impact point.
    const voice = {
      channel: bus,
      end: now + buffer.duration / bus.source.playbackRate.value,
      level,
      position: position && { x: position.x, y: position.y, z: position.z },
    }
    this.playing.add(voice)
    bus.source.onended = () => this.playing.delete(voice)
    bus.source.start(now)
  }

  private bed(name: Bed, level: number, pan = 0, cutoff = 11000) {
    if (!this.mix) return
    let bed = this.beds.get(name)
    if (!bed) {
      if (level < 0.006) return
      const buffer = name === 'vinyl' ? this.buffers.get('record') : roomTone(this.mix.context, name)
      if (!buffer) return
      bed = channel(this.mix, 'ambience', buffer)
      this.beds.set(name, bed)
      bed.source.loop = true
      setSpace(bed, { level: 0, pan, cutoff }, 0)
      bed.source.start(this.mix.context.currentTime)
    }
    setSpace(bed, { level, pan, cutoff }, name === 'air' ? 0.032 : 0.075)
  }

  private turntable() {
    const { level, pan, cutoff } = this.spatial(deck, 1.48, 24)
    // Prepare one bar per acoustic update while the player approaches.
    // A direct spawn by the deck still starts the complete record at once.
    const near = Math.hypot(this.x - deck.x, this.z - deck.z) < 32 && Math.abs(this.y - deck.y) < 4.6
    if (this.mix && this.vinyl && !this.buffers.has('record') && (near || level >= 0.006)) {
      this.pressing ??= record(this.mix.context)
      do {
        const bar = this.pressing.next()
        if (bar.done) {
          this.buffers.set('record', bar.value)
          this.pressing = undefined
          break
        }
      } while (level >= 0.006)
    }
    this.bed('vinyl', this.vinyl ? level : 0, pan, Math.min(cutoff, 5900))
  }

  private get quiet() {
    return ['demo', 'archive', 'library', 'capsule', 'suites', 'studio', 'family'].includes(this.area)
  }

  private windows(seconds: number) {
    const sx = unit((Math.abs(this.x) - 45) / 12) * Math.sign(this.x)
    const sz = unit((Math.abs(this.z) - 25.5) / 12) * Math.sign(this.z)
    const glass = unit(Math.hypot(sx, sz))
    const bearing = (sx * Math.cos(this.yaw) - sz * Math.sin(this.yaw)) * 0.42
    const open = this.area === 'street'
    this.bed(
      'rain',
      glass * this.rain * (open ? 1.81 : this.quiet ? 0.64 : 1.09),
      open ? 0 : bearing,
      open ? 5480 : 2950,
    )
    this.nextTraffic -= seconds
    if (this.nextTraffic <= 0) {
      this.nextTraffic = open ? 2.4 + this.random() * 4.6 : 7 + this.random() * 12
      if (glass > 0.1) {
        const window = { x: this.x + sx * 3, y: this.y, z: this.z + sz * 3 }
        this.trigger('traffic', 'ambience', window, glass * (open ? 1.186 : 0.75))
      }
    }
  }

  private scene(seconds: number) {
    if (!this.mix) return
    const now = this.mix.context.currentTime
    const quiet = this.quiet
    const wet =
      this.area === 'street'
        ? 0.017
        : quiet || this.surface === 'carpet'
          ? 0.04
          : this.area === 'plaza'
            ? 0.124
            : 0.089
    this.mix.reflections.gain.setTargetAtTime(wet, now, 0.065)

    for (const voice of this.playing) {
      if (voice.position) setSpace(voice.channel, this.spatial(voice.position, voice.level), 0.033)
    }
    if (!this.levels.ambience) return
    this.bed('air', this.area === 'street' ? 0.21 : quiet ? 0.69 : 1)
    this.turntable()

    // Both moving belts run between the same landings. Blend their motor
    // levels instead of flipping between left and right at the centreline.
    const z = 8 + 13 * unit((this.z - 8) / 13)
    const y = ((21 - z) * 5.4) / 13 + 0.43
    const left = this.spatial({ x: -4.3, y, z }, 1.41, 10)
    const right = this.spatial({ x: 4.3, y, z }, 1.41, 10)
    const pan = (left.pan * left.level + right.pan * right.level) / Math.max(0.001, left.level + right.level)
    this.bed('motor', Math.hypot(left.level, right.level), pan, 1800)

    const busy = ['reception', 'hub', 'commons', 'grounds', 'canteen', 'motor', 'kitchen', 'lounge'].includes(
      this.area,
    )
    this.bed('bustle', busy && this.people ? 0.75 : 0, 0, 1330)
    this.windows(seconds)

    for (const item of this.emitters) {
      if (!this.people && ['typing', 'chair', 'page'].includes(item.name)) continue
      const audible = this.spatial(item.position, item.level).level > 0.064
      if (!audible) continue
      if (item.remaining === 0) item.remaining = 1.6 + this.random() * 3
      item.remaining -= seconds
      if (item.remaining > 0) continue
      item.remaining = item.interval * (0.67 + this.random() * 0.84)
      this.trigger(item.name, 'ambience', item.position, item.level)
    }
  }

  update(
    dt: number,
    walking: boolean,
    x: number,
    z: number,
    yaw: number,
    y = 1.62,
    area = '',
    stairs = false,
    running = false,
  ) {
    // Remove transport on the moving escalator before counting footfalls.
    const lift = this.surface === 'metal' ? Math.sign(this.x) * 0.83 * dt : 0
    const travel = Math.hypot(this.x - x, this.z - z + lift)
    const changed = area !== this.area || travel > 1 || Math.abs(yaw - this.yaw) > 0.36
    this.x = x
    this.y = y
    this.z = z
    this.yaw = yaw
    this.area = area
    this.surface = floorAt(x, y, z, area, stairs)
    if (!this.audible || !this.mix) return

    if (!walking || travel > Math.max(0.64, dt * 8)) this.stride = 0
    else if (travel > 0.0001) {
      this.stride -= travel
      if (this.stride <= 0) {
        const strength = running ? 1 : travel / dt < 1.8 ? 0.45 : 0.79
        this.play('step', undefined, strength * (0.87 + 0.13 * this.random()))
        this.stride += stairs ? (running ? 1.08 : 0.74) : running ? 1.42 : 0.97
      }
    }

    this.refresh += dt
    if (changed || this.refresh >= 0.05) {
      this.scene(this.refresh)
      this.refresh = 0
    }
  }
}
