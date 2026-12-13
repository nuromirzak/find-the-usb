import type { Session } from '../game/case'
import type { Drawing, Floor } from '../campus/kit'
import { areas, plots, roomAt } from '../campus/layout'
import type { Walker } from '../campus/navigation'
import { mapSvg, mapSize, pinTargets, boardPins } from '../game/map'
import { el, button } from './settings'

type Marker = { x: number; z: number; level: Floor }
const clamp = (n: number, max: number) => Math.min(max, Math.max(-max, n))
const centre = { x: 570, y: 375 }

export function atlas(
  pages: HTMLElement,
  drawings: Drawing[],
  player: Walker,
  game: Session,
  sound: (key: string) => void,
) {
  let pin: string | undefined
  let level: Floor = 1
  let selectedNames = true
  let history = false
  const sites = drawings.flatMap((d) => d.sites)
  let scale = 1
  let x = centre.x,
    y = centre.y
  let destination: Marker | undefined
  function frame(floor: Floor) {
    level = floor
    scale = 1
    x = centre.x
    y = centre.y
  }
  function plan() {
    const discoveries = history
      ? Array.from(new Set([...game.scanned, ...game.inspected]), (i) => {
          const { x, z, area } = sites[i]
          return { x, z, level: areas.get(area)!.level, checked: game.inspected.has(i) }
        })
      : undefined
    return mapSvg(level, drawings, {
      person: player,
      objective: destination,
      pin,
      names: selectedNames,
      trail: history ? game.trail : undefined,
      discoveries,
      dispatch: game.confirmed && game.dispatch ? game.dispatch : undefined,
    })
  }
  function apply() {
    const { width, height } = mapSize(level)
    x = centre.x + clamp(x - centre.x, width * 0.5 * (1 - 1 / scale))
    y = centre.y + clamp(y - centre.y, height * 0.5 * (1 - 1 / scale))
    const svg = el('floor-plan').querySelector('svg')!
    svg.setAttribute(
      'viewBox',
      [x - width / (2 * scale), y - height / (2 * scale), width / scale, height / scale].join(' '),
    )
    el('fit').textContent = Math.round(scale * 100) + '%'
    button('plus').disabled = scale >= 4
    button('minus').disabled = scale <= 1
    el('floor-plan').classList.toggle('can-pan', scale > 1)
  }
  function zoom(multiple: number, px = x, py = y) {
    const prev = scale
    scale = Math.min(4, Math.max(1, scale * multiple))
    x = px + ((x - px) * prev) / scale
    y = py + ((y - py) * prev) / scale
    apply()
  }
  function point(id: string) {
    pin = pin === id ? undefined : id
    const room = pin && pinTargets.get(pin)
    if (room && scale > 1) {
      x = centre.x + room.x * 10
      y = centre.y + room.z * 10
    }
    sound('button')
    el('floor-plan').innerHTML = plan()
    for (const item of pages.querySelectorAll<HTMLButtonElement>('[data-room]')) {
      item.setAttribute('aria-pressed', String(item.dataset.room === pin))
      if (item.dataset.room === pin) item.scrollIntoView({ block: 'nearest' })
    }
    button('clear-pin').disabled = !pin
    el('clear-pin').textContent = room ? 'Clear pin · ' + room.name : 'Select a room to pin it'
    apply()
  }
  function navigate() {
    const pad = el('floor-plan')
    let drag: { x: number; y: number; cx: number; cy: number } | null = null
    let panned = false
    function ratio() {
      const bounds = pad.getBoundingClientRect()
      const { width, height } = mapSize(level)
      return Math.min(bounds.width / width, bounds.height / height) * scale
    }
    pad.onwheel = (e) => {
      e.preventDefault()
      const bounds = pad.getBoundingClientRect()
      const factor = Math.exp(-0.0021 * clamp(e.deltaY * (e.deltaMode ? 20 : 1), 240))
      zoom(
        factor,
        x + (e.clientX - bounds.x - bounds.width / 2) / ratio(),
        y + (e.clientY - bounds.y - bounds.height / 2) / ratio(),
      )
    }
    pad.onpointerdown = (e) => {
      if (e.button !== 0) return
      panned = false
      drag = { x: e.clientX, y: e.clientY, cx: x, cy: y }
    }
    pad.onpointermove = (e) => {
      if (!drag || scale === 1) return
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y
      if (!panned && Math.hypot(dx, dy) < 4) return
      if (!panned) pad.setPointerCapture(e.pointerId)
      panned = true
      x = drag.cx - dx / ratio()
      y = drag.cy - dy / ratio()
      apply()
    }
    pad.onpointerup =
      pad.onpointercancel =
      pad.onlostpointercapture =
        () => {
          drag = null
        }
    pad.onpointerleave = () => {
      if (!panned) drag = null
    }
    pad.onclick = (e) => {
      if (panned) return
      const id = (e.target as Element).closest('[data-place]')?.getAttribute('data-place')
      if (id && pinTargets.has(id)) point(id)
    }
    el('plus').onclick = () => zoom(1.44)
    el('minus').onclick = () => zoom(1 / 1.44)
    el('fit').onclick = () => {
      frame(level)
      apply()
    }
    el('find-me').onclick = () => {
      if (level !== player.level) {
        level = player.level
        render()
      }
      x = centre.x + player.x * 10
      y = centre.y + player.z * 10
      scale = Math.max(2.1, scale)
      apply()
    }
    for (const n of [0, 1] as const)
      el('level-' + n).onclick = () => {
        frame(n)
        render()
      }
    el('walk-log').onclick = () => {
      history = !history
      const top = pages.querySelector('.room-list')!.scrollTop
      render()
      pages.querySelector('.room-list')!.scrollTop = top
      el('walk-log').focus()
    }
    el('room-labels').onclick = () => {
      selectedNames = !selectedNames
      el('room-labels').setAttribute('aria-pressed', String(selectedNames))
      pad.innerHTML = plan()
      apply()
    }
    el('clear-pin').onclick = () => {
      if (pin) point(pin)
    }
    for (const btn of pages.querySelectorAll<HTMLButtonElement>('[data-room]'))
      btn.onclick = () => point(btn.dataset.room!)
    apply()
  }
  function render() {
    const here = roomAt(player.x, player.z, player.level)
    const list = plots.filter((a) => a.level === level).sort((a, b) => a.name.localeCompare(b.name))
    const boards = level === 0 && game.confirmed ? boardPins(game.dispatch) : []
    const rooms = [...boards, ...list]
      .map((a) => {
        const at = here?.id === a.id
        const visited = history && game.trail.visited.has(a.id)
        return `<button data-room="${a.id}" aria-pressed="${pin === a.id}" title="Pin ${a.name}"><i style="background:#${a.accent!.toString(16).padStart(6, '0')}"></i>${a.name}${at ? '<small>You</small>' : visited ? '<small>Visited</small>' : ''}</button>`
      })
      .join('')
    pages.innerHTML = `<div class="map-page">
      <div class="map-toolbar">
        <button id="level-0" aria-pressed="${level === 0}">01 <span>Ground</span></button>
        <button id="level-1" aria-pressed="${level === 1}">02 <span>Upper</span></button>
        <div class="zoom-bar">
          <button id="minus" aria-label="Zoom out">−</button>
          <button id="fit" title="Fit floor" aria-label="Fit floor">100%</button>
          <button id="plus" aria-label="Zoom in">+</button>
        </div>
        <button id="room-labels" aria-pressed="${selectedNames}">Labels</button>
        <button id="walk-log" aria-pressed="${history}" title="Track this round and show discovered labels">Trail</button>
        <button id="find-me">Locate me</button>
      </div>
      <div class="floor-wrap"><div class="room-list" aria-label="Rooms">${rooms}</div>
      <div id="floor-plan">${plan()}</div></div>
      <div class="map-footer">
        <span class="map-legend"><b>▲</b> You <i>↕</i> Stairs ${destination ? ' <em>★</em> Goal' : ''}</span>
        <span class="map-how">${history ? '<b id="walk-length" class="walk-length">' + Math.round(game.trail.metres) + ' m</b> · ' + game.trail.visited.size + '/' + plots.length + ' visited · ' + (game.useUV ? '<i class="uv-key">●</i> UV · ' : '') + '<b class="check-key">✓</b> Searched' : 'Scroll to zoom · Drag to pan'}</span>
        <button id="clear-pin" ${pin ? '' : 'disabled'}>${pin ? 'Clear pin · ' + pinTargets.get(pin)?.name : 'Select a room to pin it'}</button>
      </div>
    </div>`
    navigate()
  }
  return {
    get pin() {
      return pin
    },
    focus(floor: Floor, id?: string) {
      frame(floor)
      if (id) pin = id
    },
    reset() {
      pin = undefined
      selectedNames = true
      history = false
      frame(1)
    },
    show(target?: Marker) {
      destination = target
      render()
    },
  }
}
