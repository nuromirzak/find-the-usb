import type { Figure } from './figure'
import type { Bone } from 'three'

const complexions = [
  [0xe0a379, 0xc87f57, 0x914b3f],
  [0xbd7958, 0xa45d3f, 0x7d392e],
  [0xf2bd92, 0xd6906b, 0xa9574a],
  [0x97573c, 0x814329, 0x5e2d27],
  [0xd6a07b, 0xb17455, 0x83362f],
]
export const skinOf = (id: number) => complexions[id][0]
export interface Look {
  skin: number
  hair: number
  cut: 'crop' | 'bun' | 'sweep' | 'bob' | 'curls' | 'tail'
  specs?: boolean
  beard?: boolean
  earring?: boolean
  headphones?: boolean
}
export function portrait(f: Figure, head: Bone, look: Look) {
  const { hair, skin: shade, cut } = look
  const [skin, cheek, lip] = complexions[shade]
  const glint = 0xfdf0cb
  f.form(
    head,
    skin,
    [
      [-0.034, 0.024, 0.037, 0.026],
      [-0.021, 0.052, 0.065, 0.016],
      [0.004, 0.073, 0.074, 0.01],
      [0.044, 0.084, 0.085, 0],
      [0.087, 0.088, 0.092, -0.003],
      [0.132, 0.091, 0.095, -0.008],
      [0.172, 0.08, 0.086, -0.013],
      [0.202, 0.06, 0.063, -0.014],
      [0.217, 0.028, 0.035, -0.014],
    ],
    16,
  )
  if (look.beard) {
    f.form(
      head,
      hair,
      [
        [-0.04, 0.031, 0.044, 0.027],
        [-0.032, 0.057, 0.062, 0.021],
        [-0.009, 0.071, 0.082, 0.009],
        [0.017, 0.081, 0.087, -0.005],
        [0.028, 0.079, 0.089, -0.007],
      ],
      16,
    )
    f.oval(head, lip, 0, 0.012, 0.086, 0.024, 0.007, 0.006)
  }
  f.form(
    head,
    skin,
    [
      [0.039, 0.009, 0.009, 0.085],
      [0.046, 0.014, 0.014, 0.09],
      [0.055, 0.012, 0.013, 0.089],
      [0.083, 0.006, 0.009, 0.082],
    ],
    9,
  )
  f.oval(head, cheek, 0, 0.042, 0.095, 0.008, 0.0026, 0.004)
  f.oval(head, lip, 0, 0.012, 0.086, 0.017, 0.0022, 0.002)
  const blink = f.joint(head, 0, 0.077, 0)
  for (const s of [-1, 1]) {
    f.oval(head, skin, s * 0.087, 0.059, -0.001, 0.013, 0.026, 0.017, -s * 0.12, 8)
    f.oval(head, cheek, s * 0.093, 0.06, 0.011, 0.005, 0.015, 0.006)
    f.oval(head, cheek, s * 0.052, 0.05, 0.062, 0.014, 0.005, 0.004, -s * 0.16)
    f.oval(blink, 0x211716, s * 0.034, 0, 0.082, 0.0071, 0.0092, 0.006)
    f.oval(blink, 0xffefe3, s * 0.034 - 0.002, 0.003, 0.087, 0.0017, 0.0017, 0.0017, 0, 6)
    f.oval(head, hair, s * 0.035, 0.099, 0.081, 0.019, 0.0035, 0.005, -s * 0.083)
    f.link(head, lip, [0.015 * s, 0.012, 0.086], [0.022 * s, 0.015, 0.083], 0.0022, 0.0018, 6)
    if (look.earring) {
      f.oval(head, glint, s * 0.093, 0.043, 0.01, 0.005, 0.006, 0.005)
      f.link(head, 0xca954e, [s * 0.093, 0.043, 0.01], [s * 0.093, 0.023, 0.01], 0.002, 0.003)
    }
    if (look.beard) f.link(head, hair, [s * 0.072, 0.011, 0.023], [s * 0.084, 0.075, 0.001], 0.014, 0.008)
    if (look.specs) {
      const frame = 0x2d2625
      const at = (k: number): [number, number, number] => [
        s * (0.036 + 0.029 * Math.cos((k * Math.PI) / 6)),
        0.076 + 0.022 * Math.sin((k * Math.PI) / 6),
        0.094 - 0.008 * Math.cos((k * Math.PI) / 6),
      ]
      for (let k = 0; k < 12; k++) f.link(head, frame, at(k), at(k + 1), 0.0026, 0.0026, 5)
      f.link(head, frame, [s * 0.067, 0.084, 0.086], [s * 0.094, 0.084, -0.016], 0.00265)
      f.link(head, frame, [s * 0.009, 0.083, 0.099], [0, 0.086, 0.101], 0.0025)
    }
    if (look.headphones) {
      f.oval(head, 0x111922, s * 0.102, 0.066, -0.005, 0.022, 0.047, 0.046)
      f.oval(head, 0x384449, s * 0.119, 0.067, -0.005, 0.014, 0.039, 0.035)
      f.oval(head, 0xc19053, s * 0.131, 0.067, -0.005, 0.003, 0.021, 0.021)
      f.link(head, 0x283739, [s * 0.11, 0.084, -0.006], [s * 0.098, 0.175, -0.005], 0.012)
      f.link(head, 0x283739, [s * 0.098, 0.175, -0.005], [s * 0.059, 0.217, -0.012], 0.012)
      f.link(head, 0x283739, [s * 0.059, 0.217, -0.012], [0, 0.228, -0.01], 0.012)
    }
  }
  // A cap tailored to the skull with a higher hairline over the forehead.
  f.form(
    head,
    hair,
    [
      [0.003, 0.047, 0.046, -0.056],
      [0.047, 0.084, 0.074, -0.046],
      [0.108, 0.098, 0.087, -0.032],
      [0.146, 0.099, 0.102, -0.005],
      [0.188, 0.089, 0.091, -0.008],
      [0.215, 0.06, 0.068, -0.012],
      [0.227, 0.021, 0.028, -0.016],
    ],
    16,
  )
  for (const s of [-1, 1]) {
    f.oval(head, hair, s * 0.079, 0.109, 0.014, 0.019, 0.053, 0.048, s * 0.14)
    if (cut === 'bob') {
      f.oval(head, hair, s * 0.084, 0.054, 0.002, 0.029, 0.122, 0.071, s * 0.073)
      f.oval(head, hair, s * 0.087, -0.032, -0.011, 0.033, 0.058, 0.064, s * 0.09)
    }
  }
  if (cut === 'bun' || cut === 'tail' || cut === 'bob') {
    f.oval(head, hair, 0, 0.084, -0.076, 0.09, cut === 'bob' ? 0.156 : 0.098, 0.058)
    f.oval(head, hair, -0.038, 0.163, 0.053, 0.05, 0.026, 0.052, 0.42)
    f.oval(head, hair, 0.049, 0.157, 0.054, 0.047, 0.023, 0.043, -0.48)
    if (cut === 'bun') {
      f.oval(head, hair, 0.004, 0.216, -0.076, 0.066, 0.061, 0.069)
      f.oval(head, hair, 0.027, 0.208, -0.058, 0.046, 0.062, 0.061, 0.56)
      f.link(head, 0xbf995e, [-0.07, 0.213, -0.055], [0.069, 0.198, -0.059], 0.003)
    }
    if (cut === 'tail') {
      f.oval(head, 0xca6f41, 0, 0.099, -0.127, 0.041, 0.04, 0.04)
      f.link(head, hair, [0, 0.092, -0.15], [0.011, -0.142, -0.181], 0.044, 0.024, 11)
    }
  }
  if (cut === 'sweep') {
    f.oval(head, hair, -0.023, 0.168, 0.061, 0.073, 0.046, 0.053, 0.464)
    f.oval(head, hair, 0.051, 0.16, 0.046, 0.048, 0.041, 0.047, -0.43)
  }
  if (cut === 'curls') {
    for (let i = 0; i < 19; i++) {
      const a = i * 2.399,
        c = Math.cos(a),
        s = Math.sin(a),
        r = 0.081 * Math.sqrt((i + 1) / 19)
      f.oval(
        head,
        hair,
        s * r,
        0.214 - r * 0.77 + (i % 3) * 0.005,
        c * r - 0.007,
        0.044,
        0.053,
        0.045,
        c * 0.36,
        7,
      )
    }
  }
  return blink
}
