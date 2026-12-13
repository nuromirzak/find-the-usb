import { randomStream, tau } from './synthesis.ts'

export type Bed = 'air' | 'rain' | 'motor' | 'bustle' | 'vinyl'

export function roomTone(context: AudioContext, name: Exclude<Bed, 'vinyl'>) {
  // All beds sit below 6 kHz. Render at half the foley rate to keep
  // room transitions light on the main thread.
  const rate = 12000
  const length = Math.round({ air: 7.21, rain: 11.23, bustle: 13.53, motor: 6.72 }[name] * rate)
  const buffer = context.createBuffer(name === 'motor' ? 1 : 2, length, rate)
  const random = randomStream(2907 + length)
  const fade = Math.round(rate * 0.18)
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel)
    let rumble = 0,
      mid = 0,
      hiss = 0,
      drop = 0,
      a = 0,
      b = 0,
      resonance = 0,
      pulse = 0
    for (let i = 0; i < length + fade; i++) {
      const n = random() * 2 - 1
      const t = i / rate
      rumble += 0.0513 * (n - rumble)
      mid += 0.226 * (n - mid)
      hiss += 0.77 * (n - hiss)
      let value: number
      if (name === 'air') {
        value = rumble * 0.046 + mid * 0.007 + 0.0018 * Math.sin(tau * 100 * t)
      } else if (name === 'rain') {
        if (random() < 0.0016) drop = random() * 0.079
        drop *= 0.986
        value = (hiss - mid) * (0.032 + drop) + rumble * 0.058
      } else if (name === 'motor') {
        const chain = 1 - (t % 0.48) / 0.48
        const roller = chain * chain * chain * chain
        value =
          (mid - rumble) * (0.032 + 0.064 * roller * roller * roller * roller) +
          0.009 * Math.sin(tau * 72 * t) +
          0.002 * Math.sin(tau * 144.5 * t)
      } else {
        // A shifting band of filtered air suggests distant activity. There
        // are no speech samples or distinct spoken syllables.
        if (i % 60 === 0) {
          resonance =
            1.892 *
            Math.cos(
              (tau * (385 + 75 * channel + 122 * Math.sin(t * 2.9 + channel) + 83 * Math.sin(t * 8.6))) /
                rate,
            )
          pulse = 0.51 + 0.23 * Math.sin(t * 4.7 + 3 * channel) + 0.18 * Math.sin(t * 8.2 + channel)
        }
        const next = n + resonance * a - 0.897 * b
        b = a
        a = next
        value = (a - b) * 0.009 * pulse + (mid - rumble) * 0.011
      }
      // Render through the seam, then overlap the head and tail.
      if (i < length) data[i] = value
      else {
        const j = i - length
        data[j] = value + ((data[j] - value) * j) / fade
      }
    }
  }
  return buffer
}
