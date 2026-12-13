import { randomStream, tau } from '../synthesis.ts'

// A contact usually has both a dull body resonance and a short, bright edge.
// Offsets and durations are in seconds. Avoid allocating nodes per grain.
export function foley(context: AudioContext, name: string, variant: number): AudioBuffer | undefined {
  const random = randomStream(8715 + variant * 845 + name.charCodeAt(0))
  const rate = 24000
  const samples = new Float32Array(Math.ceil(rate * 1.6))
  let length = 0

  function tone(start: number, duration: number, hz: number, gain: number, fall = 0) {
    const offset = Math.round(start * rate)
    const count = Math.round(duration * rate)
    for (let i = 0; i < count; i++) {
      const t = i / rate
      const phase = t * (hz - (fall * 0.5 * i) / count)
      const envelope = Math.min(1, t * 380) * Math.exp((-6 * i) / count)
      samples[offset + i] += Math.sin(tau * phase) * gain * envelope
    }
    length = Math.max(length, offset + count)
  }

  // Two low-pass responses form a band of noise. A slow attack gives sliding
  // friction, a rapid one gives the transient of hard surfaces meeting.
  function rub(start: number, duration: number, hz: number, gain: number, attack = 0.12) {
    const offset = Math.round(start * rate)
    const count = Math.round(duration * rate)
    const a = 1 - Math.exp((-tau * hz) / rate)
    const b = 1 - Math.exp((-tau * hz * 0.22) / rate)
    let high = 0,
      low = 0
    for (let i = 0; i < count; i++) {
      const n = random() * 2 - 1
      high += a * (n - high)
      low += b * (n - low)
      const t = i / count
      const envelope = t < attack ? t / attack : (1 - t) / (1 - attack)
      samples[offset + i] += (high - low) * gain * envelope * envelope
    }
    length = Math.max(length, offset + count)
  }

  function tap(at: number, hz: number, level: number) {
    tone(at, 0.09, hz, level, hz * 0.16)
    rub(at, 0.035, hz * 4, level * 2.1, 0.04)
  }

  switch (name) {
    case 'key':
      tap(0, 510, 0.046)
      tap(0.047, 710, 0.024)
      break
    case 'typing':
      for (let at = 0; at < 0.83; at += 0.082 + random() * 0.135) {
        const hz = 430 + random() * 290
        const weight = 0.048 + random() * 0.04
        tap(at, hz, weight)
        tap(at + 0.046, hz * 1.34, weight * 0.55)
        tone(at, 0.08, 185, weight * 0.42)
      }
      break
    case 'steam':
      tap(0, 390, 0.063)
      rub(0.021, 1.49, 4680, 0.153, 0.19)
      rub(0.145, 1.18, 1050, 0.18, 0.62)
      for (let i = 0; i < 24; i++) rub(0.23 + random() * 0.83, 0.067, 2350, 0.048)
      tap(1.35, 428, 0.075)
      break
    case 'kettle':
      rub(0, 1.53, 610, 0.23, 0.62)
      rub(0.17, 1.31, 2700, 0.116, 0.61)
      for (let i = 0; i < 26; i++) {
        const at = 0.16 + random() * 1.1
        tone(at, 0.082, 660 + random() * 514, 0.018, -170)
      }
      for (let i = 0; i < 10; i++) {
        tone(0.78 + i * 0.04, 0.145, 1270 + i * 17, 0.011 + 0.001 * i, -28)
      }
      tap(1.34, 548, 0.089)
      tone(1.345, 0.22, 1260, 0.015)
      break
    case 'print':
      tap(0, 231, 0.089)
      // Paper catches on the rollers twice before it slides onto the tray.
      for (const at of [0.056, 0.52]) {
        rub(at, 0.42, 1250, 0.132, 0.35)
        for (let i = 0; i < 13; i++) {
          const hz = 287 + 54 * Math.sin(i / 4)
          tone(at + 0.027 * i, 0.059, hz, 0.042)
          tone(at + 0.027 * i, 0.088, hz * 2.02, 0.026)
          rub(at + 0.027 * i, 0.031, 520, 0.08)
        }
      }
      rub(0.71, 0.72, 3150, 0.12, 0.44)
      tap(1.19, 215, 0.078)
      break
    case 'traffic':
      rub(0, 1.59, 320, 0.27, 0.4)
      rub(0.19, 1.22, 1200, 0.082, 0.47)
      break
    case 'stone':
    case 'carpet':
    case 'wood':
    case 'tile':
    case 'metal': {
      const toe = 0.041 + random() * 0.045
      const soft = name === 'carpet'
      const weight = 0.85 + random() * 0.26
      // The heel loads the surface first. A softer toe follows after the
      // sole has rolled, with a little grit on the harder floors.
      tone(0, 0.19, 107, soft ? 0.081 : 0.112, 49)
      rub(0, 0.132, 366, (soft ? 0.23 : 0.324) * weight)
      tone(toe, 0.134, 133, soft ? 0.036 : 0.055, 31)
      rub(toe, 0.14, soft ? 580 : 1180, soft ? 0.133 : 0.076, 0.24)
      if (!soft) {
        for (let i = 0; i < 6; i++) {
          rub(0.004 + random() * 0.041, 0.017, 980 + random() * 1870, 0.038 * weight)
        }
        rub(toe + 0.011, 0.092, 525, 0.124, 0.12)
      }
      if (soft) {
        rub(0.006, 0.209, 1980, 0.041, 0.34)
      } else if (name === 'metal') {
        tap(0, 368, 0.096)
        tone(0, 0.32, 572, 0.036)
        tone(toe, 0.24, 813, 0.021)
      } else if (name === 'wood') {
        tone(0, 0.21, 167, 0.096, 10)
        tap(toe, 216, 0.066)
        rub(toe + 0.016, 0.18, 590, 0.15)
      } else {
        tap(0.006, 238, 0.065)
        if (name === 'tile') {
          rub(0.003, 0.068, 3470, 0.141)
          tap(toe, 533, 0.051)
        }
      }
      break
    }
    case 'landing':
      for (const at of [0, 0.043]) {
        rub(at, 0.17, 510, 0.48)
        tone(at, 0.25, 141, 0.143, 68)
      }
      rub(0.072, 0.33, 1220, 0.19, 0.37)
      break
    case 'paperHit':
      rub(0, 0.11, 3900, 0.198)
      rub(0.007, 0.16, 1120, 0.29)
      for (let i = 0; i < 4; i++) rub(0.017 * i, 0.036, 5600, 0.081)
      break
    case 'ballHit':
      tone(0, 0.23, 136, 0.23, 67)
      rub(0, 0.11, 570, 0.4)
      tap(0.004, 314, 0.09)
      break
    case 'mugHit':
      tap(0, 338, 0.13)
      tone(0, 0.52, 1164, 0.098)
      tone(0.002, 0.46, 1171, 0.028)
      tone(0, 0.29, 1718, 0.054)
      tone(0, 0.174, 2861, 0.031)
      break
    case 'coneHit':
      tone(0, 0.15, 265, 0.148, 84)
      tap(0.006, 454, 0.102)
      rub(0.009, 0.17, 790, 0.25)
      break
    case 'cubeHit':
      tap(0, 194, 0.19)
      tone(0, 0.13, 354, 0.105)
      rub(0, 0.095, 1120, 0.26)
      break
    case 'parcelHit':
      rub(0, 0.24, 220, 0.61)
      tone(0, 0.18, 109, 0.18, 49)
      rub(0.026, 0.23, 1360, 0.2)
      break
    case 'splash':
      rub(0, 0.32, 2767, 0.18, 0.16)
      rub(0.037, 0.21, 695, 0.216, 0.09)
      for (let j = 0; j < 7; j++) {
        const pitch = 316 + random() * 950
        tone(0.015 + j * 0.015, 0.082, pitch, 0.039, -pitch * 0.98)
      }
      break
    case 'projector':
      tap(0, 642, 0.073)
      rub(0.015, 0.186, 1100, 0.151, 0.36)
      tap(0.139, 363, 0.109)
      tone(0.151, 0.34, 234, 0.051, 98)
      rub(0.159, 1.387, 685, 0.26, 0.42)
      rub(0.245, 1.238, 2786, 0.062, 0.31)
      for (let i = 0; i < 9; i++) {
        const t = i / 8
        tone(0.206 + 0.104 * i, 0.34, 79 + 81 * (1 - (t - 1) ** 2), 0.024 * Math.sin(Math.PI * t), -6)
      }
      break
    case 'paddle':
      tap(0, 830, 0.13)
      tone(0.001, 0.049, 684, 0.16, -41)
      tone(0.003, 0.093, 1260, 0.053, 58)
      rub(0, 0.042, 2740, 0.125)
      break
    case 'ping':
      tap(0, 1532, 0.09)
      tone(0.001, 0.079, 2051, 0.116, -73)
      tone(0.002, 0.085, 488, 0.093)
      rub(0.003, 0.027, 3702, 0.068)
      break
    case 'lamp':
      tap(0, 545, 0.112)
      tap(0.037, 1285, 0.103)
      rub(0.015, 0.06, 3200, 0.066)
      break
    case 'readTag':
      tone(0, 0.087, 1320, 0.065)
      tone(0.071, 0.12, 1760, 0.053)
      break
    case 'pool':
      tap(0, 897, 0.132)
      tone(0, 0.092, 1538, 0.09)
      rub(0.007, 0.046, 3864, 0.094)
      tone(0, 0.073, 2217, 0.06)
      tone(0, 0.11, 370, 0.095)
      break
    case 'pocket':
      rub(0, 0.33, 740, 0.29)
      tap(0.081, 279, 0.131)
      tone(0.089, 0.28, 121, 0.095, 42)
      tap(0.17, 192, 0.138)
      tap(0.227, 254, 0.077)
      break
    case 'chalk':
      tap(0, 594, 0.15)
      tone(0, 0.081, 1328, 0.059)
      for (const at of [0.01, 0.107, 0.19]) {
        rub(at, 0.122, 2590, 0.076, 0.44)
        rub(at, 0.091, 810, 0.083, 0.67)
      }
      break
    case 'door':
      tap(0, 254, 0.116)
      rub(0.023, 0.76, 372, 0.26, 0.52)
      for (let i = 0; i < 11; i++) rub(0.051 * i + 0.084, 0.089, 910, 0.069)
      for (let i = 0; i < 9; i++) {
        tone(0.117 + 0.019 * i, 0.069, 409 + 12 * Math.sin(i / 2), 0.017)
      }
      tap(0.682, 154, 0.175)
      tone(0.69, 0.24, 86, 0.14)
      break
    case 'switch':
      tap(0, 673, 0.127)
      tap(0.024, 295, 0.102)
      break
    case 'take':
      rub(0, 0.183, 970, 0.224, 0.45)
      rub(0.062, 0.177, 2310, 0.106)
      tap(0.068, 247, 0.066)
      break
    case 'paper':
    case 'page':
      rub(0, 0.31, 2900, 0.116, 0.36)
      rub(0.08, 0.19, 1050, 0.28, 0.55)
      for (let i = 0; i < 17; i++) {
        rub(random() * 0.23, 0.009 + random() * 0.018, 4830, 0.046 + random() * 0.072)
      }
      if (name === 'paper') tap(0.218, 182, 0.14)
      else rub(0.192, 0.25, 4600, 0.122, 0.21)
      break
    case 'zip':
      rub(0, 0.295, 1450, 0.23, 0.4)
      for (let i = 0; i < 17; i++) {
        const at = 0.021 * i - 0.00048 * i * i
        rub(at, 0.014, 3350, 0.29)
        tone(at, 0.022, 730 + i * 39, 0.053)
      }
      tap(0.242, 560, 0.11)
      break
    case 'cup':
      rub(0, 0.22, 1100, 0.29)
      tap(0.122, 360, 0.145)
      tone(0.122, 0.29, 1024, 0.051)
      break
    case 'shutter':
      tap(0, 741, 0.119)
      rub(0.006, 0.056, 1730, 0.22, 0.35)
      tap(0.041, 342, 0.18)
      tap(0.101, 889, 0.149)
      tone(0.104, 0.045, 460, 0.04, -220)
      rub(0.11, 0.103, 518, 0.16, 0.51)
      break
    case 'eject':
      tap(0, 666, 0.14)
      rub(0.024, 0.221, 650, 0.16, 0.38)
      tone(0.032, 0.209, 351, 0.046, -123)
      tap(0.26, 204, 0.23)
      tap(0.282, 513, 0.08)
      break
    case 'tinLid':
      tap(0, 830, 0.15)
      rub(0.025, 0.12, 2470, 0.16)
      for (const frequency of [603, 1137, 2011]) tone(0.069, 0.308, frequency, 0.04, -8)
      tap(0.34, 390, 0.07)
      break
    case 'cardboard':
      rub(0.003, 0.19, 610, 0.27, 0.23)
      tap(0.115, 160, 0.098)
      rub(0.143, 0.211, 830, 0.32, 0.15)
      tap(0.308, 128, 0.096)
      break
    case 'drawer':
      tap(0, 173, 0.17)
      rub(0.012, 0.43, 670, 0.35, 0.49)
      for (let i = 0; i < 6; i++) rub(0.046 * i + 0.031, 0.061, 1400, 0.083)
      tone(0.071, 0.11, 222, 0.026, -30)
      tone(0.168, 0.106, 245, 0.032, 9)
      tap(0.34, 131, 0.23)
      tap(0.378, 312, 0.069)
      break
    case 'cloth':
      rub(0, 0.34, 530, 0.41, 0.44)
      rub(0.083, 0.22, 2400, 0.122, 0.56)
      rub(0.24, 0.17, 315, 0.26)
      break
    case 'button':
      tap(0, 714, 0.13)
      tap(0.066, 440, 0.11)
      break
    case 'coffee':
      tap(0, 347, 0.11)
      rub(0.03, 1.17, 1200, 0.18, 0.36)
      rub(0.23, 0.93, 3750, 0.11, 0.41)
      for (let i = 0; i < 15; i++) {
        tone(0.28 + i * 0.051, 0.072, 630 + random() * 630, 0.059, -255)
      }
      tap(1.18, 214, 0.105)
      break
    case 'chair':
      rub(0, 0.51, 340, 0.49, 0.5)
      for (let i = 0; i < 7; i++) tap(0.05 * i + 0.025, 129 + i * 7, 0.074)
      break
    case 'beep':
      tone(0, 0.22, 880, 0.116)
      break
    case 'pickup':
      tap(0, 480, 0.124)
      tone(0.032, 0.24, 1396.9, 0.093)
      tone(0.073, 0.21, 2093, 0.047)
      break
    case 'plug':
      rub(0, 0.09, 3500, 0.263)
      tap(0.048, 671, 0.132)
      tap(0.086, 246, 0.162)
      break
    case 'success':
      tone(0, 0.56, 659.25, 0.154)
      tone(0.116, 0.86, 987.77, 0.126)
      tone(0.122, 0.74, 1318.51, 0.044)
      break
    default:
      return
  }
  const buffer = context.createBuffer(1, length, rate)
  buffer.copyToChannel(samples.subarray(0, length), 0)
  return buffer
}
