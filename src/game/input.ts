import type { Walker } from '../campus/navigation'
import type { Action, Preferences } from './preferences'

export function firstPerson(
  canvas: HTMLCanvasElement,
  prefs: Preferences,
  player: Walker,
  focus: () => boolean,
  action: (id: Action | 'pause') => void,
  message: (text: string, ms: number) => void,
  rotateHeld: (dx: number, dy: number) => boolean,
  reach: (distance: number) => boolean,
) {
  const keys = new Set<string>()
  const buttons = new Map<number, Action>()
  let sprint = false,
    crouch = false,
    drag = false
  let locked = false,
    request = 0
  function clear() {
    keys.clear()
    buttons.clear()
    sprint = crouch = drag = false
    canvas.style.cursor = ''
  }
  function release() {
    request++
    clear()
    locked = false
    if (document.pointerLockElement === canvas) document.exitPointerLock()
  }
  function capture() {
    clear()
    if (prefs.drag || document.pointerLockElement === canvas) return
    const token = ++request
    function fallback() {
      if (request !== token || !focus() || locked) return
      message('Drag to look, or click to capture the pointer.', 3000)
    }
    try {
      if (!canvas.requestPointerLock) return fallback()
      canvas.requestPointerLock()?.catch(fallback)
    } catch {
      fallback()
    }
  }
  document.addEventListener('pointerlockchange', () => {
    const had = locked
    locked = document.pointerLockElement === canvas
    if (locked && !focus()) {
      release()
      return
    }
    if (!locked && had && focus()) action('pause')
  })
  document.addEventListener('pointerlockerror', () => {
    if (focus() && !locked) message('Drag to look, or use the arrow keys.', 2700)
  })
  function start(id: Action | 'none') {
    if (id === 'none') return
    if (id === 'sprint') sprint = !sprint
    if (id === 'crouch') crouch = !crouch
    action(id)
  }
  let moved = 0
  canvas.addEventListener('contextmenu', (e) => e.preventDefault())
  canvas.addEventListener('auxclick', (e) => e.preventDefault())
  canvas.addEventListener('mousedown', (e) => {
    if (!focus() || e.button > 2) return
    e.preventDefault()
    if (e.button === 0 && !locked) {
      moved = 0
      drag = true
      canvas.style.cursor = 'grabbing'
      return
    }
    const which =
      e.button === 0 ? prefs.primaryButton : e.button === 1 ? prefs.middleButton : prefs.secondaryButton
    if (which === 'none') return
    buttons.set(e.button, which)
    start(which)
  })
  window.addEventListener('mouseup', (e) => {
    buttons.delete(e.button)
    if (e.button !== 0) return
    if (drag && moved < 2 && focus()) {
      if (prefs.drag) start(prefs.primaryButton)
      else capture()
    }
    drag = false
    canvas.style.cursor = ''
  })
  function look(dx: number, dy: number) {
    if (down('inspect') && rotateHeld(dx, dy)) return
    player.look(dx, dy)
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!focus() || e.ctrlKey || e.metaKey) return
      const distance = e.deltaY * (e.deltaMode === 0 ? 0.0011 : 0.036)
      if (reach(distance)) e.preventDefault()
    },
    { passive: false },
  )
  document.addEventListener('mousemove', (e) => {
    if (!focus() || (!drag && !locked)) return
    moved += Math.abs(e.movementX) + Math.abs(e.movementY)
    const speed = 0.00216 * prefs.sensitivity * (down('inspect') ? prefs.zoomSensitivity : 1)
    look(
      e.movementX * speed * (prefs.invertX ? -1 : 1),
      e.movementY * speed * prefs.verticalSensitivity * (prefs.invert ? -1 : 1),
    )
  })
  window.addEventListener('keydown', (e) => {
    if (!focus() || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Escape') {
      if (!e.repeat) action('pause')
      return
    }
    const id = (Object.keys(prefs.bindings) as Action[]).find((a) => prefs.bindings[a] === e.code)
    if (!id) return
    e.preventDefault()
    if (e.repeat) return
    keys.add(e.code)
    start(id)
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  function down(id: Action) {
    if (keys.has(prefs.bindings[id])) return true
    for (const button of buttons.values()) if (button === id) return true
    return false
  }
  function advance(dt: number, seated = false) {
    const f = Number(down('forward')) - Number(down('back'))
    const r = Number(down('right')) - Number(down('left'))
    const lookH = Number(down('turnRight')) - Number(down('turnLeft'))
    const lookV = Number(down('down')) - Number(down('up'))
    const scale = prefs.keySpeed * dt * (down('inspect') ? 0.68 : 1.91)
    look(lookH * scale, lookV * scale * 0.72)
    player.update(dt, {
      forward: seated ? 0 : f,
      right: seated ? 0 : r,
      crouch: !seated && (prefs.toggleCrouch ? crouch : down('crouch')),
      sprint: prefs.toggleSprint ? sprint : down('sprint'),
      jump: !seated && down('jump'),
    })
  }
  return { capture, release, down, advance, clear }
}
