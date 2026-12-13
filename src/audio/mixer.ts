export type Group = 'ambience' | 'effects' | 'steps'

export type Mix = {
  context: AudioContext
  master: GainNode
  buses: Record<Group, GainNode>
  reflections: GainNode
}

export function createMix(): Mix {
  const context = new AudioContext()
  const master = context.createGain()
  master.gain.value = 0
  const buses = {
    ambience: context.createGain(),
    effects: context.createGain(),
    steps: context.createGain(),
  }
  const reflections = context.createGain()
  reflections.gain.value = 0.08
  for (const bus of Object.values(buses)) {
    bus.gain.value = 0
    bus.connect(master)
    bus.connect(reflections)
  }

  // Two damped first reflections give contacts a shared sense of space.
  // No feedback or convolution, and no long reverb tail across menu changes.
  const low = context.createBiquadFilter()
  low.frequency.value = 2600
  low.Q.value = -4
  reflections.connect(low)
  for (const side of [-1, 1]) {
    const delay = context.createDelay(0.1)
    delay.delayTime.value = side < 0 ? 0.023 : 0.041
    const pan = context.createStereoPanner()
    pan.pan.value = side * 0.68
    low.connect(delay).connect(pan).connect(master)
  }

  // Reserve 12 dB at the master before the waveshaper. Its linear section
  // restores that gain. Only simultaneous peaks over 0.65 bend towards 0.93.
  const safety = context.createWaveShaper()
  safety.curve = Float32Array.from({ length: 4097 }, (_, i) => {
    const v = i / 512 - 4
    return Math.abs(v) <= 0.65 ? v : Math.sign(v) * (0.65 + 0.28 * Math.tanh((Math.abs(v) - 0.65) / 0.28))
  })
  master.connect(safety).connect(context.destination)
  return { context, master, buses, reflections }
}

export function channel(mix: Mix, group: Group, buffer: AudioBuffer) {
  const source = mix.context.createBufferSource()
  source.buffer = buffer
  const filter = mix.context.createBiquadFilter()
  filter.Q.value = -3
  const pan = mix.context.createStereoPanner()
  const gain = mix.context.createGain()
  source.connect(filter).connect(pan).connect(gain).connect(mix.buses[group])
  return { source, gain, pan, filter, target: undefined as Spatial | undefined }
}

export type Channel = ReturnType<typeof channel>
export type Spatial = { pan: number; level: number; cutoff: number }

export function setSpace(channel: Channel, space: Spatial, fade: number) {
  const previous = channel.target
  if (
    previous?.level === space.level &&
    (!space.level || (previous.pan === space.pan && previous.cutoff === space.cutoff))
  )
    return
  channel.target = space
  const now = channel.source.context.currentTime
  function change(param: AudioParam, value: number) {
    if (fade) param.setTargetAtTime(value, now, fade)
    else param.value = value
  }
  change(channel.gain.gain, space.level)
  change(channel.pan.pan, space.pan)
  change(channel.filter.frequency, Math.min(space.cutoff, channel.source.context.sampleRate * 0.475))
}
