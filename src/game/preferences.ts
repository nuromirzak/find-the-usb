import { skies, type Atmosphere } from '../campus/skies.ts'
import type { Graphics } from '../campus/renderer'
import { modes, type Rule } from './case.ts'

export const bindings = {
  forward: 'KeyW',
  left: 'KeyA',
  back: 'KeyS',
  right: 'KeyD',
  interact: 'KeyE',
  sprint: 'ShiftLeft',
  crouch: 'KeyC',
  jump: 'Space',
  notes: 'KeyN',
  map: 'KeyM',
  inspect: 'KeyF',
  camera: 'KeyP',
  lamp: 'KeyL',
  drop: 'KeyQ',
  turnLeft: 'ArrowLeft',
  turnRight: 'ArrowRight',
  up: 'ArrowUp',
  down: 'ArrowDown',
}
export type Action = keyof typeof bindings
export type Bindings = typeof bindings
export const actions = Object.keys(bindings) as Action[]
export const captions: Record<Action, string> = {
  forward: 'Walk forward',
  left: 'Strafe left',
  back: 'Walk back',
  right: 'Strafe right',
  interact: 'Interact',
  sprint: 'Run',
  crouch: 'Crouch',
  jump: 'Jump',
  notes: 'Notebook',
  map: 'Map',
  inspect: 'Zoom in',
  camera: 'Pocket camera',
  lamp: 'Inspection lamp',
  drop: 'Drop / throw',
  turnLeft: 'Turn left',
  turnRight: 'Turn right',
  up: 'Look up',
  down: 'Look down',
}
export const clickActions = {
  interact: 'Interact',
  lamp: 'Inspection lamp',
  camera: 'Pocket camera',
  map: 'Map',
  notes: 'Notebook',
  drop: 'Throw',
  none: 'Unassigned',
}
export const mouseActions = {
  ...clickActions,
  inspect: 'Zoom / Compare',
  sprint: 'Run',
  crouch: 'Crouch',
  jump: 'Jump',
}
export type Switch = 'primaryButton' | 'middleButton' | 'secondaryButton'
export type MouseAction = keyof typeof mouseActions
export function mouseButton(name: Switch, value: unknown): MouseAction {
  const choices = name === 'primaryButton' ? clickActions : mouseActions
  if (typeof value === 'string' && Object.hasOwn(choices, value)) return value as MouseAction
  return name === 'primaryButton' ? 'interact' : name === 'middleButton' ? 'lamp' : 'inspect'
}
export interface Preferences extends Graphics {
  primaryButton: MouseAction
  middleButton: MouseAction
  secondaryButton: MouseAction
  zoomSensitivity: number
  verticalSensitivity: number
  mode: Rule
  sensitivity: number
  invert: boolean
  invertX: boolean
  keySpeed: number
  drag: boolean
  fov: number
  sway: number
  muted: boolean
  volume: number
  effects: number
  ambience: number
  steps: number
  showClock: boolean
  people: boolean
  showArea: boolean
  showCompass: boolean
  hints: boolean
  largeReticle: boolean
  toggleSprint: boolean
  toggleCrouch: boolean
  bindings: Bindings
  best: Record<Rule, number | null>
}
const allowed =
  /^(Key[A-Z]|Digit[0-9]|Arrow(Left|Right|Down|Up)|Shift(Left|Right)|Space|Tab|Enter|Backspace|Backquote|Minus|Equal|Bracket(Left|Right)|Backslash|Semicolon|Quote|Comma|Period|Slash|Numpad[0-9])$/
export function bind(prefs: Bindings, action: Action, key: string) {
  if (!allowed.test(key)) return false
  const old = actions.find((a) => prefs[a] === key)
  if (old) prefs[old] = prefs[action]
  prefs[action] = key
  return true
}
const names: Record<string, string> = {
  ShiftLeft: 'Shift',
  ShiftRight: 'R Shift',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Space: 'Space',
  Period: '.',
  Slash: '/',
  Semicolon: ';',
  Backquote: '`',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Quote: "'",
  Comma: ',',
  Minus: '-',
  Equal: '=',
}
export function keyName(code: string) {
  return names[code] ?? code.replace(/^Key|^Digit/, '').replace('Numpad', 'Num ')
}
export const storageKey = 'findTheUsb:prefs:v2'
export function readPrefs(raw: string | null): Preferences {
  let saved: Record<string, unknown> = {}
  try {
    const parsed = JSON.parse(raw ?? '{}')
    if (parsed && typeof parsed === 'object') saved = parsed
  } catch {
    /* Defaults remain available. */
  }
  const num = (id: keyof Preferences, def: number, lo = 0, hi = 1) => {
    const value = saved[id]
    return typeof value === 'number' && Number.isFinite(value) ? Math.max(lo, Math.min(hi, value)) : def
  }
  const bool = (id: keyof Preferences, def = false) =>
    typeof saved[id] === 'boolean' ? (saved[id] as boolean) : def
  const custom = { ...bindings }
  if (saved.bindings && typeof saved.bindings === 'object') {
    const map = saved.bindings as Record<string, unknown>
    // Retain existing rebindings from older versions, even when a new tool's default key is taken.
    for (const tool of ['camera', 'lamp'] as const) {
      if (map[tool] !== undefined) continue
      map[tool] = [
        bindings[tool],
        'KeyO',
        'KeyI',
        'KeyU',
        ...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ', (key) => 'Key' + key),
      ].find((k) => !Object.values(map).includes(k))
    }
    const given = actions.map((a) => map[a])
    if (
      given.every((k) => typeof k === 'string' && allowed.test(k)) &&
      new Set(given).size === actions.length
    )
      actions.forEach((a) => (custom[a] = map[a] as string))
  }
  const best: Preferences['best'] = {
    courier: null,
    master: null,
    expert: null,
    hard: null,
    standard: null,
    explore: null,
  }
  for (const id of modes) {
    const value = (saved.best as Partial<Preferences['best']> | undefined)?.[id]
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) best[id] = value
  }
  const motion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  return {
    mode: modes.find((v) => v === saved.mode) ?? 'courier',
    primaryButton: mouseButton('primaryButton', saved.primaryButton),
    middleButton: mouseButton('middleButton', saved.middleButton),
    secondaryButton: mouseButton('secondaryButton', saved.secondaryButton),
    zoomSensitivity: num('zoomSensitivity', 0.49, 0.1, 1.5),
    verticalSensitivity: num('verticalSensitivity', 1, 0.2, 2),
    sensitivity: num('sensitivity', 1, 0.15, 3.5),
    invert: bool('invert'),
    invertX: bool('invertX'),
    keySpeed: num('keySpeed', 1, 0.25, 2.5),
    drag: bool('drag'),
    fov: num('fov', 68, 48, 96),
    sway: num('sway', motion ? 0 : 0.37),
    atmosphere: (Object.keys(skies) as Atmosphere[]).find((k) => k === saved.atmosphere) ?? 'day',
    quality: (['eco', 'balanced', 'high'] as const).find((q) => q === saved.quality) ?? 'balanced',
    shadows: bool('shadows', true),
    occlusion: bool('occlusion', true),
    resolution: num('resolution', 1, 0.5, 1.3),
    exposure: num('exposure', 1, 0.65, 1.5),
    muted: bool('muted'),
    volume: num('volume', 0.65),
    effects: num('effects', 0.88),
    ambience: num('ambience', 0.66),
    steps: num('steps', 0.84),
    showClock: bool('showClock', true),
    people: bool('people', true),
    showArea: bool('showArea', true),
    showCompass: bool('showCompass', true),
    hints: bool('hints'),
    largeReticle: bool('largeReticle'),
    toggleSprint: bool('toggleSprint'),
    toggleCrouch: bool('toggleCrouch'),
    bindings: custom,
    best,
  }
}
export function loadPrefs() {
  try {
    return readPrefs(localStorage.getItem(storageKey))
  } catch {
    return readPrefs(null)
  }
}
// A preference edit in a second window should keep a time set in the first.
export function keepRecords(prefs: Preferences, other = loadPrefs().best) {
  for (const mode of modes) {
    const time = other[mode]
    const current = prefs.best[mode]
    if (time !== null && time > 0 && (current === null || current > time)) prefs.best[mode] = time
  }
}
export function persist(prefs: Preferences) {
  try {
    keepRecords(prefs)
    localStorage.setItem(storageKey, JSON.stringify(prefs))
    return true
  } catch {
    return false
  }
}
