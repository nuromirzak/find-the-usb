export const skies = {
  day: 'Clear day',
  sunset: 'Golden hour',
  rain: 'Evening rain',
  night: 'After hours',
  cycle: 'Day cycle · 12 mins',
}
export type Atmosphere = keyof typeof skies
export type Sky = keyof typeof presets
export const presets = {
  day: {
    outside: 1,
    direct: 0.78,
    cool: 0.02,
    night: 0,
    rain: 0,
    dome: 0x78afdc,
    sky: 0xdee9ee,
    haze: 0xb1b7bd,
    key: 0xffefd7,
  },
  sunset: {
    outside: 0.78,
    direct: 1.35,
    cool: 0,
    night: 0,
    rain: 0,
    dome: 0x7992b3,
    sky: 0xffd39d,
    haze: 0xbfb1a4,
    key: 0xffdcaf,
  },
  rain: {
    outside: 0.39,
    direct: 0,
    cool: 0.87,
    night: 0.22,
    rain: 1,
    dome: 0x50687c,
    sky: 0xa1b0be,
    haze: 0x899199,
    key: 0xffe1b6,
  },
  night: {
    outside: 0.14,
    direct: 0,
    cool: 1,
    night: 1,
    rain: 0,
    dome: 0x071529,
    sky: 0x394767,
    haze: 0x292f43,
    key: 0xffddaa,
  },
} as const
export type Lighting = { from: Sky; to: Sky; alpha: number }
export function between(light: Lighting, table: Record<Sky, number>) {
  const a = table[light.from]
  return a + (table[light.to] - a) * light.alpha
}
export function profiles(light: Lighting) {
  const a = presets[light.from],
    b = presets[light.to]
  function mix(name: 'direct' | 'outside' | 'cool' | 'night' | 'rain') {
    return a[name] + (b[name] - a[name]) * light.alpha
  }
  return {
    outside: mix('outside'),
    direct: mix('direct'),
    cool: mix('cool'),
    night: mix('night'),
    rain: mix('rain'),
  }
}

// Drive the cycle with active play time so reading and reloading preserve
// exactly the same light. The four fixed atmospheres have no time input.
export function lighting(option: Atmosphere, ms: number): Lighting {
  if (option !== 'cycle') return { from: option, to: option, alpha: 0 }
  const seconds = (ms % 720000) / 1000
  function mix(from: Sky, to: Sky, start: number, end: number) {
    const x = Math.max(0, Math.min(1, (seconds - start) / (end - start)))
    return { from, to, alpha: x * x * (3 - 2 * x) }
  }
  if (seconds < 180) return mix('day', 'sunset', 12, 180)
  if (seconds < 360) return mix('sunset', 'night', 180, 324)
  if (seconds < 540) return mix('night', 'sunset', 396, 540)
  return mix('sunset', 'day', 540, 708)
}
