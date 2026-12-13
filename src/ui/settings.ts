import {
  type Preferences,
  clickActions,
  mouseActions,
  mouseButton,
  type Switch,
  type Action,
  actions,
  captions,
  keyName,
  bind,
  persist,
  readPrefs,
} from '../game/preferences'
import { skies } from '../campus/skies'
import { type Rule, modes } from '../game/case'

export const el = (id: string) => document.getElementById(id)!
export const button = (id: string) => el(id) as HTMLButtonElement
export const names: Record<Rule, string> = {
  courier: 'Courier',
  master: 'Master',
  expert: 'Expert',
  hard: 'Hard',
  standard: 'Standard',
  explore: 'Explore',
}
const copy: Record<Rule, string> = {
  courier:
    'The longest route. Solve every Master puzzle, then compare two shuttle schedules outside the building to crack the final seal.',
  master:
    'Reveal hidden tags under UV light, solve a punch card and retake the courier’s photo to track down a sealed USB.',
  expert:
    'Track a rerouted delivery across two floors. Recover a punch card, solve its light table and open the sealed case.',
  hard: 'Match three records, locate the marked object and decode the six-digit seal.',
  standard: 'Follow the same documents to the right object. The USB case is unlocked.',
  explore: 'See the destination on the map. Follow your compass and collect the unlocked drive.',
}
type Tab = 'Game' | 'Controls' | 'Mouse' | 'Keys' | 'Graphics' | 'Audio'
const tabs: Tab[] = ['Game', 'Controls', 'Mouse', 'Keys', 'Graphics', 'Audio']
type SelectKey = 'mode' | 'quality' | 'atmosphere' | Switch
type KeyOf<T> = { [K in keyof Preferences]: Preferences[K] extends T ? K : never }[keyof Preferences]
type Row =
  | [KeyOf<boolean>, string]
  | [KeyOf<number>, string, number, number, number, '%' | '×' | '°']
  | [SelectKey, string, Record<string, string>]
const sections: Record<Tab, Row[]> = {
  Game: [
    ['mode', 'Difficulty', names],
    ['hints', 'Extra clues in notes (no record)'],
    ['showClock', 'Show stopwatch'],
    ['showArea', 'Show room names'],
    ['showCompass', 'Show compass'],
    ['people', 'Staff and visitors'],
    ['largeReticle', 'Large aiming dot'],
  ],
  Controls: [
    ['sensitivity', 'Mouse sensitivity', 0.15, 3.5, 0.05, '×'],
    ['keySpeed', 'Keyboard look speed', 0.25, 2.5, 0.05, '×'],
    ['invert', 'Invert vertical look'],
    ['invertX', 'Invert horizontal look'],
    ['toggleSprint', 'Tap to toggle running'],
    ['toggleCrouch', 'Tap to toggle crouching'],
    ['drag', 'Drag to look instead of locking the pointer'],
    ['sway', 'Walking motion', 0, 1, 0.01, '%'],
  ],
  Mouse: [
    ['primaryButton', 'Left click', clickActions],
    ['secondaryButton', 'Right button', mouseActions],
    ['middleButton', 'Middle button', mouseActions],
    ['verticalSensitivity', 'Vertical sensitivity multiplier', 0.2, 2, 0.05, '×'],
    ['zoomSensitivity', 'Sensitivity while zoomed', 0.1, 1.5, 0.01, '×'],
  ],
  Keys: [],
  Graphics: [
    ['quality', 'Graphics quality', { eco: 'Performance', balanced: 'Balanced', high: 'High' }],
    ['atmosphere', 'Time and weather', skies],
    ['fov', 'Vertical field of view', 48, 96, 1, '°'],
    ['resolution', 'Render scale', 0.5, 1.3, 0.05, '%'],
    ['exposure', 'Brightness', 0.65, 1.5, 0.05, '%'],
    ['shadows', 'Local shadows'],
    ['occlusion', 'Ambient occlusion'],
  ],
  Audio: [
    ['volume', 'Master volume', 0, 1, 0.01, '%'],
    ['muted', 'Mute all sound'],
    ['ambience', 'Room ambience', 0, 1, 0.01, '%'],
    ['effects', 'Object sounds', 0, 1, 0.01, '%'],
    ['steps', 'Footsteps', 0, 1, 0.01, '%'],
  ],
}
function format(n: number, suffix: string) {
  if (suffix === '×') return n.toFixed(2) + '×'
  return Math.round(suffix === '%' ? 100 * n : n) + suffix
}

export function settings(prefs: Preferences, onChange: (applyGraphics: boolean) => void) {
  const dialog = el('options') as HTMLDialogElement
  const content = el('settings-content')
  let tab: Tab = 'Game'
  let waiting: Action | null = null
  const key = (a: Action) => `<kbd>${keyName(prefs.bindings[a])}</kbd>`
  function sync() {
    el('sound').classList.toggle('muted', prefs.muted)
    const name = prefs.muted ? 'Unmute' : 'Mute'
    el('sound').title = name
    el('sound').setAttribute('aria-label', name)
    el('mode-name').textContent = names[prefs.mode]
    el('legend').innerHTML = `
      <div>${key('forward')}${key('left')}${key('back')}${key('right')} Move</div>
      <div><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="1.5" width="14" height="21" rx="7"/><path d="M12 6v4"/></svg>Look</div>
      <div>${key('interact')} Interact</div><div>${key('map')} Map</div><div>${key('notes')} Notes</div>
      <div><kbd>Esc</kbd> Pause</div>`
    el('action-key').textContent = keyName(prefs.bindings.interact)
    el('journal-keys').innerHTML =
      `${key('map')} Map ${key('notes')} Notes ${key('camera')} Camera ${key('lamp')} Lamp`
    el('dot').classList.toggle('large', prefs.largeReticle)
    el('time').hidden = !prefs.showClock
  }
  function save(graphics: boolean) {
    el('saved').textContent = persist(prefs) ? 'Saved on this device' : 'Saved for this session'
    sync()
    onChange(graphics)
  }
  function controls(row: Row) {
    const [field, label] = row
    const id = field === 'sensitivity' ? 'sense' : field === 'muted' ? 'mute' : field
    const wrap = document.createElement('div')
    wrap.className = 'pref'
    const caption = document.createElement('label')
    caption.htmlFor = id
    caption.textContent = label
    wrap.append(caption)
    if (row.length === 3) {
      const select = document.createElement('select')
      select.id = id
      for (const [value, text] of Object.entries(row[2]))
        select.add(new Option(text, value, false, value === prefs[field]))
      wrap.append(select)
      const help = document.createElement('span')
      help.className = 'desc'
      const update = () => {
        if (field !== 'mode' && field !== 'quality') {
          help.hidden = true
          return
        }
        help.textContent =
          field === 'mode'
            ? copy[prefs.mode]
            : prefs.quality === 'eco'
              ? 'A shorter view distance and reduced render cost. Ambient occlusion is disabled.'
              : prefs.quality === 'high'
                ? 'Long views, smoother shading and live reflections on polished floors where supported.'
                : 'A moderate view distance and resolution budget for laptops.'
        const ao = document.getElementById('occlusion') as HTMLInputElement | null
        if (ao) ao.disabled = prefs.quality === 'eco'
      }
      update()
      wrap.append(help)
      select.onchange = () => {
        if (field === 'mode' && modes.includes(select.value as Rule)) prefs.mode = select.value as Rule
        if (field === 'quality') prefs.quality = select.value as Preferences['quality']
        update()
        if (field === 'atmosphere' && Object.hasOwn(skies, select.value))
          prefs.atmosphere = select.value as Preferences['atmosphere']
        if (field === 'primaryButton' || field === 'secondaryButton' || field === 'middleButton') {
          prefs[field] = mouseButton(field, select.value)
        }
        save(tab === 'Graphics')
      }
    } else if (row.length === 2) {
      const check = document.createElement('input')
      check.id = id
      check.type = 'checkbox'
      check.checked = !!prefs[field]
      if (field === 'occlusion') check.disabled = prefs.quality === 'eco'
      check.oninput = () => {
        prefs[row[0]] = check.checked
        save(tab === 'Graphics')
      }
      wrap.append(check)
    } else {
      const [, , min, max, step, unit] = row
      const range = document.createElement('input')
      range.type = 'range'
      range.id = id
      range.min = String(min)
      range.max = String(max)
      range.step = String(step)
      range.value = String(prefs[field])
      const out = document.createElement('output')
      out.htmlFor.add(id)
      const refresh = () => (out.value = format(range.valueAsNumber, unit))
      refresh()
      range.oninput = () => {
        prefs[row[0]] = range.valueAsNumber
        refresh()
        save(false)
      }
      range.onchange = () => {
        if (tab === 'Graphics') onChange(true)
      }
      wrap.append(out, range)
    }
    return wrap
  }
  function keyList() {
    const intro = document.createElement('p')
    intro.className = 'desc'
    intro.textContent =
      'Choose an action and press a key. A key already in use swaps the two bindings. Esc cancels.'
    content.append(intro)
    const list = document.createElement('div')
    list.className = 'key-list'
    for (const action of actions) {
      const btn = document.createElement('button')
      btn.dataset.key = action
      btn.innerHTML = captions[action] + key(action)
      btn.onclick = () => {
        if (waiting) cancelBinding()
        waiting = action
        btn.classList.add('binding')
        btn.querySelector('kbd')!.textContent = 'Press a key'
        el('saved').textContent = 'Esc cancels'
      }
      list.append(btn)
    }
    content.append(list)
  }
  function cancelBinding() {
    waiting = null
    for (const btn of content.querySelectorAll<HTMLButtonElement>('[data-key]')) {
      btn.classList.remove('binding')
      btn.querySelector('kbd')!.textContent = keyName(prefs.bindings[btn.dataset.key as Action])
    }
    el('saved').textContent = ''
  }
  function paint(target: Tab) {
    tab = target
    waiting = null
    content.replaceChildren()
    el('saved').textContent = ''
    el('reset-section').textContent = tab === 'Keys' ? 'Reset keys' : 'Reset this tab'
    for (const btn of el('settings-tabs').querySelectorAll('button'))
      btn.setAttribute('aria-pressed', String(btn.textContent === tab))
    if (tab === 'Keys') keyList()
    else for (const row of sections[tab]) content.append(controls(row))
    if (tab === 'Mouse') {
      const notice = document.createElement('p')
      notice.className = 'desc footnote'
      notice.textContent =
        'Mouse buttons work alongside your keys. In drag mode, release a stationary left click to act. Use Controls for look speed, inversion and pointer capture.'
      content.append(notice)
    }
    if (tab === 'Game') {
      const notice = document.createElement('p')
      notice.className = 'desc footnote'
      notice.textContent =
        'Difficulty applies to the next round. Your current case stays intact until you restart.'
      content.append(notice)
    }
    content.scrollTop = 0
  }
  function open(target: Tab = 'Game') {
    paint(target)
    dialog.showModal()
    el('settings-tabs').querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus()
  }
  for (const id of tabs) {
    const b = document.createElement('button')
    b.textContent = id
    b.onclick = () => paint(id)
    el('settings-tabs').append(b)
  }
  dialog.addEventListener('keydown', (e) => {
    if (!waiting) return
    e.preventDefault()
    e.stopPropagation()
    if (e.repeat) return
    if (e.code === 'Escape') return cancelBinding()
    if (e.metaKey || e.ctrlKey || e.altKey || !bind(prefs.bindings, waiting, e.code)) {
      el('saved').textContent = 'Choose a letter, number, arrow or Shift'
      return
    }
    cancelBinding()
    save(false)
  })
  dialog.onclose = () => {
    waiting = null
    onChange(true)
  }
  el('apply').onclick = el('back').onclick = () => dialog.close()
  el('reset-section').onclick = () => {
    const defaults = readPrefs(null)
    if (tab === 'Keys') prefs.bindings = defaults.bindings
    else for (const [id] of sections[tab]) Object.assign(prefs, { [id]: defaults[id] })
    paint(tab)
    save(tab === 'Graphics')
  }
  el('settings').onclick = () => open()
  el('mode-chip').onclick = () => open()
  el('sound').onclick = () => {
    prefs.muted = !prefs.muted
    save(false)
  }
  sync()
  return { dialog, open }
}
