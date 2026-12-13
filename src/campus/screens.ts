import type { Drawing, Part, Surface, Zone } from './kit.ts'

export const desktop = [
  'inbox',
  'week',
  'report',
  'garden',
  'mix',
  'poster',
  'proofs',
  'type',
  'notes',
] as const
export type Desktop = (typeof desktop)[number]
export const presentations = ['standby', 'lunch', 'slide', 'playback', 'mic', 'muted', 'signal'] as const
export type Presentation = (typeof presentations)[number]
export type Board =
  | 'sketch'
  | 'plan'
  | 'stage'
  | 'office'
  | 'release'
  | 'lineup'
  | 'impact'
  | 'transit'
  | 'blink'
  | 'tea'
  | 'leaf'
  | 'walk'
  | 'stretch'
  | 'tune'
export type Page = Desktop | Presentation | Board
export type Display = { part: Part; page: Page }

// Each print stays attached to the very part used to batch its physical
// backing. Rebuilding a scene neither mutates Drawing nor leaks stale panels.
const byRoom = new WeakMap<Drawing, Display[]>()
export function displays(drawing: Drawing): Display[] {
  return byRoom.get(drawing) ?? []
}

export function panel(
  s: Zone,
  page: Page,
  material: Surface,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tilt = 0,
  roll = 0,
) {
  s.box(material, x, y, z, w, h, d, 0, tilt, roll)
  const room = s.drawing
  const targets = displays(room)
  targets.push({ part: room.parts[room.parts.length - 1], page })
  byRoom.set(room, targets)
}
