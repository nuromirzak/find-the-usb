import { randomStream, tau } from '../synthesis.ts'

// Render one electric piano tine and one muted bass string. The bright
// partials die away first. Other notes use interpolated playback speeds.
function instrument(rate: number, bass: boolean) {
  const sample = new Float32Array(rate * (bass ? 1.5 : 2.2))
  const hz = bass ? 73.416 : 261.626
  for (let i = 0; i < sample.length; i++) {
    const t = i / rate
    const phase = tau * hz * t
    const decay = Math.exp(-t * (bass ? 3.9 : 2.7))
    const attack = Math.min(1, t * (bass ? 140 : 220))
    const strike = Math.exp(-t * 11)
    const body = bass
      ? Math.sin(phase) + (0.48 + strike * 0.2) * Math.sin(phase * 2) + 0.24 * Math.sin(phase * 3.003)
      : Math.sin(phase + (0.19 + strike * 0.54) * Math.sin(phase * 2.008)) +
        0.28 * Math.sin(phase * 0.998) +
        strike * 0.14 * Math.sin(phase * 4.06)
    sample[i] = attack * decay * body
  }
  return sample
}

// An original sixteen-bar miniature in E flat. The second chorus answers
// the first with a different top line, bass movement and brush accents.
export function* record(context: AudioContext) {
  const rate = 16000
  const beat = (rate * 60) / 82
  const chords = [
    [39, 55, 62, 65, 70],
    [36, 58, 64, 68, 72],
    [41, 56, 63, 67, 72],
    [34, 56, 62, 65, 67],
    [43, 58, 65, 69, 74],
    [36, 58, 64, 69, 74],
    [41, 56, 63, 67, 72],
    [34, 56, 62, 65, 71],
  ]
  const answer = [[74, 77, 70], [72, 68], [], [67, 65], [74, 69, 70], [76], [75, 72], [71, 74, 77]]
  const buffer = context.createBuffer(1, Math.round(beat * 64), rate)
  const data = buffer.getChannelData(0)
  const keys = instrument(rate, false)
  const bass = instrument(rate, true)
  const random = randomStream(819)
  const pitches = new Map<number, Float32Array>()

  function note(at: number, midi: number, gain: number, low = false) {
    // Repeated notes in the voicings share one resampling pass.
    let pitched = pitches.get(midi)
    if (!pitched) {
      const sample = low ? bass : keys
      const speed = 2 ** ((midi - (low ? 38 : 60)) / 12)
      pitched = new Float32Array(Math.floor((sample.length - 1) / speed))
      for (let i = 0; i < pitched.length; i++) {
        const p = i * speed
        const n = Math.floor(p)
        pitched[i] = sample[n] + (p - n) * (sample[n + 1] - sample[n])
      }
      pitches.set(midi, pitched)
    }
    // Let the last notes ring through the first bar without a hard cut.
    let cursor = Math.round(beat * at)
    for (let i = 0; i < pitched.length; i++) {
      if (cursor === data.length) cursor = 0
      data[cursor++] += gain * pitched[i]
    }
  }

  function brush(at: number, gain: number, seconds: number) {
    const start = Math.round(beat * at)
    let air = 0
    for (let i = 0; i < seconds * rate; i++) {
      const n = random() - 0.5
      air += (n - air) * 0.34
      const t = i / (seconds * rate)
      data[(start + i) % data.length] += (n - air) * gain * Math.min(1, t * 18) * (1 - t) ** 3
    }
  }

  for (let bar = 0; bar < 16; bar++) {
    const at = bar * 4
    const [root, ...voicing] = chords[bar % 8]
    note(at, root, 0.073, true)
    note(at + 2.01, root + (root > 39 ? -5 : 7), 0.049, true)
    if (bar % 2 || bar >= 8) note(at + 3.62, chords[(bar + 1) % 8][0] - 1, 0.031, true)
    voicing.forEach((midi, finger) => {
      const offset = finger * 0.009 + random() * 0.013
      note(at + 0.035 + offset, midi, 0.03 - finger * 0.003)
      if (bar % 3 !== 1) note(at + 2.62 + offset, midi, 0.013)
    })
    if (bar >= 8) answer[bar % 8].forEach((midi, i) => note(at + [0.64, 1.62, 2.98][i], midi, 0.036))
    for (const pulse of [0, 1, 1.64, 2, 3, 3.64]) {
      const accent = pulse === 1 || pulse === 3
      brush(at + pulse, accent ? 0.042 : 0.019, accent ? 0.29 : 0.1)
    }
    for (let pop = 0; pop < 9; pop++) brush(at + random() * 4, 0.009, 0.003)
    yield
  }
  return buffer
}
