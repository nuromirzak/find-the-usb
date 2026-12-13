import { proofImage } from './camera'
import { keyName, type Preferences } from '../game/preferences'
import { areas } from '../campus/layout'
import { type Session, documents, symbols } from '../game/case'
import { plate, position, size, windows, type Pose, type Transfer } from '../game/transfer'
import { el } from './settings'
import './transfer.css'

function shortCard(t: Transfer) {
  const cells = Array.from({ length: plate ** 2 }, (_, i) => {
    const name = Object.entries(t.holes).find(([, n]) => n === i)?.[0] ?? ''
    return `<span data-cut="${name}">${name.toUpperCase()}</span>`
  })
  return `<div class="punch-card" aria-label="Punch card">
   <div class="punch-title"><b>TRANSFER</b><span>04 × 04</span></div>
   <div class="punch-pattern">${cells.join('')}</div>
   <div class="punch-code">DESK ${t.sorter.key}    /    ALMATY</div>
 </div>`
}

export function waybill(game: Session, prefs: Preferences) {
  const t = game.transfer!
  const index = t.final
  const area = areas.get(game.sites[index].area)!
  const shape = game.file.marks[index]
  const { key, name, level } = t.sorter
  return t.routed
    ? `<div class="waybill paper">
    <div class="route-header"><small>DISPATCH   /   ${key}</small><small>ROUTE CONFIRMED</small></div>
    <h3>Forwarded delivery</h3>
    <p class="route-display">Find the <b>${symbols[shape]} ${shape}</b> on level <b>0${area.level + 1}</b> ${area.landmark}. ${game.useUV ? 'Use the UV lamp (' + keyName(prefs.bindings.lamp) + ') to read the tags.' : ''}</p>
    <div class="corrected"><span>New stamp<br><b>BAY</b></span><strong id="bay">${t.bay}</strong></div>
    <p>${game.dispatch ? 'Use this BAY on the <b>Shuttle</b> tab. Read the <b>' + game.dispatch.from + '</b> and <b>' + game.dispatch.to + '</b> boards outside. Mark the fastest trip for a <b>DROP</b> stamp.' : 'The yellow case now takes <b>BAY</b> in place of <b>VAN</b>.'} Keep the original CUP and PAGE stamps. Follow the order on the case.</p>
  </div>`
    : `<div class="waybill paper">
    <div class="route-header"><small>REDIRECTION   /   01</small><small>ALMATY</small></div>
    <h3>Delivery rerouted</h3>
    <p>The USB moved to a different floor. Take the punch card to the light table at <b>Desk ${key}</b>.</p>
    <div class="corrected"><span>Level 0${level + 1}<br><b>Outside ${name}</b></span><strong>${key}</strong></div>
    <p>Find the tall cabinet in the corridor. Align the card with the <b>CUP</b>, <b>PAGE</b> and <b>VAN</b> stamps from your three records to print a new delivery slip.</p>
  </div>`
}
function references(game: Session) {
  return documents
    .map((d) => {
      const i = game.selected[d]
      const stamp = i === undefined ? '··' : game.file.docs[d][i].stamp
      return `<div data-cut="${d}"><span>${d.toUpperCase()}</span><strong>${stamp}</strong></div>`
    })
    .join('')
}
export function routePage(
  pages: HTMLElement,
  game: Session,
  desk: string | undefined,
  play: (key: string) => void,
  prefs: Preferences,
) {
  const t = game.transfer!
  const photo = game.photo
  if (photo) {
    if (prefs.hints) game.assisted = true
    const key = (name: keyof Preferences['bindings']) => `<kbd>${keyName(prefs.bindings[name])}</kbd>`
    el('book-title').textContent = 'Proof of delivery'
    pages.innerHTML = `<div class="transfer-page" id="photo-proof">
       <div class="card-stand">
        <figure id="camera-print"><img src="${proofImage(photo.id)}" alt="Courier’s reference photo"><figcaption>Almaty · Level 0${photo.level + 1}</figcaption></figure>
       </div>
       <div class="waybill paper">
         <div class="route-header"><small>COURIER PHOTO</small><small>LEVEL 0${photo.level + 1}</small></div>
         <h3>Match this view</h3>
         <p>The courier left a photo as proof. Recreate it to reveal the label and confirm your BAY stamp.</p>
         <p>Go to the room in the print. Use ${key('camera')} to open your camera. Hold ${key('inspect')} to overlay the original and line up the two views.</p>
         <p>Stand in the same spot. When the frame turns green, press ${key('interact')} to take the photo.</p>
         ${prefs.hints ? '<p>Look ' + areas.get(photo.id)!.landmark + '.</p>' : ''}
       </div>
    </div>`
    return
  }
  if (t.routed || t.sorter.key !== desk) {
    pages.innerHTML = `<div class="transfer-page"><div class="card-stand">${shortCard(t)}</div>${waybill(game, prefs)}</div>`
    return
  }
  pages.innerHTML = `<div class="sort-view">
    <div class="light-holder">
      <div id="lightbox" aria-label="Light table">
        ${t.grid.map((num, i) => `<div class="tile" data-tile="${i}"><small></small><b>${num}</b></div>`).join('')}
        <div id="stencil" aria-hidden="true"></div>
      </div>
    </div>
    <div class="alignment">
      <div class="label">LIGHT TABLE  /  DESK ${t.sorter.key}</div>
      <h3>Align the card</h3>
      <p>Move and rotate the card until the three named windows show your stamps. The fourth window gives you a new <b>BAY</b> stamp.</p>
      <div class="reference-label">Rows marked in Notes</div>
      <div id="references">${references(game)}</div>
      <div class="sort-actions">
        <button data-move="left" aria-label="Left">←</button><button data-move="up" aria-label="Up">↑</button>
        <button data-move="down" aria-label="Down">↓</button><button data-move="right" aria-label="Right">→</button>
        <button data-move="turn" aria-label="Rotate clockwise">↻ Rotate</button>
      </div>
      <button id="validate" class="primary">Print transfer slip</button>
      <p id="sort-answer" role="status">Drag or use arrow keys. Press R to rotate.</p>
    </div>
  </div>`
  const board = el('lightbox')
  const stencil = el('stencil')
  const tiles = Array.from(board.querySelectorAll<HTMLElement>('.tile'))
  const feedback = el('sort-answer')
  function update() {
    const slots = windows(t.holes, t.pose)
    const { x, y, turns } = t.pose
    stencil.style.left = (x * 100) / size + '%'
    stencil.style.top = (y * 100) / size + '%'
    stencil.style.transform = 'rotate(' + 90 * turns + 'deg)'
    stencil.dataset.turn = String(turns)
    tiles.forEach((node, i) => {
      const dx = (i % size) - x,
        dy = Math.floor(i / size) - y
      const inside = dx >= 0 && dy >= 0 && dx < plate && dy < plate
      node.classList.toggle('covered', inside)
      const id = Object.entries(slots).find(([, n]) => n === i)?.[0] ?? ''
      node.dataset.cut = id
      node.querySelector('small')!.textContent = id.toUpperCase()
    })
  }
  const moves: Record<string, [number, number, number]> = {
    left: [-1, 0, 0],
    right: [1, 0, 0],
    up: [0, -1, 0],
    down: [0, 1, 0],
    turn: [0, 0, 1],
  }
  function pose(next: Pose) {
    const { x, y, turns } = t.pose
    if (x === next.x && y === next.y && turns === next.turns) return
    play(turns === next.turns ? 'key' : 'paper')
    t.pose = next
    feedback.classList.remove('error')
    feedback.textContent = 'Drag or use arrow keys. Press R to rotate.'
    update()
  }
  function move(name: string) {
    const [dx, dy, rotation] = moves[name]
    pose(position(t.pose.x + dx, t.pose.y + dy, t.pose.turns + rotation))
  }
  for (const button of pages.querySelectorAll<HTMLButtonElement>('[data-move]'))
    button.onclick = () => move(button.dataset.move!)
  el('validate').onclick = () => {
    if (!t.submit(desk!)) {
      play('beep')
      feedback.classList.add('error')
      feedback.textContent = 'No match. Check all three windows and the original rows.'
      return
    }
    play('print')
    el('book-title').textContent = 'Delivery slip'
    routePage(pages, game, desk, play, prefs)
    el('leave-book').focus({ preventScroll: true })
  }
  let pointer: { x: number; y: number; pose: Pose } | null = null
  board.onpointerdown = (e) => {
    if (e.button !== 0) return
    pointer = { x: e.clientX, y: e.clientY, pose: t.pose }
    board.setPointerCapture(e.pointerId)
    board.classList.add('moving')
  }
  board.onpointermove = (e) => {
    if (!pointer) return
    const unit = board.getBoundingClientRect().width / size
    const { x, y, turns } = pointer.pose
    pose(position(x + (e.clientX - pointer.x) / unit, y + (e.clientY - pointer.y) / unit, turns))
  }
  board.onpointerup =
    board.onpointercancel =
    board.onlostpointercapture =
      () => {
        board.classList.remove('moving')
        pointer = null
      }
  update()
  return (e: KeyboardEvent) => {
    if (t.routed) return false
    const name = (
      { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyR: 'turn' } as Record<
        string,
        string
      >
    )[e.code]
    if (!name) return false
    if (!e.repeat || name !== 'turn') move(name)
    return true
  }
}
