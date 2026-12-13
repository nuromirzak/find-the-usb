import type { Rule } from './case.ts'

export type Ticket = { mode: Rule; seed: number; previous: number }
const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const tags: Record<Rule, string> = {
  courier: 'C',
  master: 'M',
  expert: 'X',
  hard: 'H',
  standard: 'S',
  explore: 'W',
}
function base(value: number, length: number) {
  let out = ''
  for (let i = 0; i < length; i++) {
    out = alphabet[value % 32] + out
    value = Math.floor(value / 32)
  }
  return out
}
function checksum(text: string) {
  let h = 82
  for (const c of text) h = (h * 37 + alphabet.indexOf(c)) % 1021
  return base(h, 2)
}
// The generator excludes one old target on replay. A seed alone would
// reproduce the paperwork but could point at a different destination.
export function encodeCase({ mode, seed, previous }: Ticket) {
  const bits = tags[mode] + base(seed, 7) + base(previous + 1, 2)
  return bits.slice(0, 4) + '-' + bits.slice(4, 8) + '-' + bits.slice(8) + checksum(bits)
}
export function parseCase(raw: string, count: number): Ticket | null {
  const text = raw.toUpperCase().replace(/[\s-]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0')
  if (text.length !== 12 || [...text].some((c) => !alphabet.includes(c))) return null
  const mode = (Object.keys(tags) as Rule[]).find((k) => tags[k] === text[0])
  if (!mode || checksum(text.slice(0, 10)) !== text.slice(10)) return null
  function decode(chars: string) {
    return [...chars].reduce((n, c) => n * 32 + alphabet.indexOf(c), 0)
  }
  const seed = decode(text.slice(1, 8))
  const previous = decode(text.slice(8, 10)) - 1
  if (seed >= 2 ** 32 || previous >= count) return null
  return { mode, seed, previous }
}
export function today(date = new Date()): Ticket {
  const stamp = new Intl.DateTimeFormat('en-GB', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Almaty',
  }).format(date)
  let h = 2166136261
  for (const c of 'USBv2/' + stamp) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return { mode: 'master', seed: h >>> 0, previous: -1 }
}
