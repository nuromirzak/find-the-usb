import { shuttlePage } from './shuttle'
import { routePage } from './transfer'
import { areas } from '../campus/layout'
import { type Floor, type Evidence, type Drawing, type Site } from '../campus/kit'
import type { Walker } from '../campus/navigation'
import { atlas } from './atlas'
import { pinTargets } from '../game/map'
import { documents, formatClock, type Session, symbols } from '../game/case'
import { keyName, type Preferences } from '../game/preferences'
import { el, button } from './settings'

export type Page = 'shuttle' | 'transfer' | 'notes' | 'map' | 'lock'
type Doc = Evidence | 'brief'
const locations: Record<Evidence, string> = { cup: 'Roast Café', page: 'Print Works', van: 'Van Yard' }
const floor: Record<Evidence, number> = { cup: 1, page: 2, van: 1 }
const help: Record<Evidence, string> = {
  cup: 'Look for a yellow CUP tab at the coffee counter under the wood portal.',
  page: 'Find the PAGE clipboard under JOB HISTORY on the pickup desk.',
  van: 'Check the orange van with the sliding service window. The VAN manifest is on its counter.',
}
const heading: Record<Doc, string> = {
  brief: 'The hand-off',
  cup: 'Café tabs',
  page: 'Print history',
  van: 'Van manifest',
}
const columns: Record<Evidence, string[]> = {
  cup: ['Time', 'Order', 'Status', 'Batch', 'Cup'],
  page: ['Time', 'Revision', 'Status', 'Page'],
  van: ['Revision', 'Floor & landmark', 'Label', 'Van'],
}
export function objective(game: Session, sites: Site[]) {
  if (game.drive === 'carried') return 'Plug the USB into the laptop in Demo Room'
  if (game.drive === 'open') return 'Collect the USB from the yellow case'
  const missing = documents.find((id) => !game.seen.has(id))
  if (game.mode === 'explore') {
    const target = sites[game.file.target]
    return (
      'Find the ' + game.file.marks[game.file.target].toLowerCase() + ' in ' + areas.get(target.area)!.name
    )
  }
  if (game.photo) return 'Match the courier photo on level 0' + (game.photo.level + 1)
  if (game.dispatch && game.confirmed) {
    const run = game.dispatch
    if (!run.seen[0]) return 'Read the ' + run.from + ' shuttle board outside'
    if (!run.seen[1]) return 'Read the ' + run.to + ' shuttle board outside'
    if (!run.ready) return 'Mark the fastest route in Shuttle'
    if (game.drive === 'sealed') return 'Enter the CUP, PAGE and DROP stamps in lid order'
  }
  if (game.transfer?.routed)
    return game.drive === 'sealed'
      ? 'Open the case with your new BAY stamp'
      : 'Follow the new slip in Transfer'
  if (game.transfer?.taken) {
    const { key, name, level } = game.transfer.sorter
    return 'Use Desk ' + key + ' outside ' + name + ' · Level 0' + (level + 1)
  }
  if (game.transfer && game.opened.has(game.file.target)) return 'Take the punch card'
  if (missing) {
    const tasks = {
      cup: 'Read the café tabs in Roast Café',
      page: 'Get the job history at Print Works',
      van: 'Read the manifest in Van Yard',
    }
    return tasks[missing]
  }
  if (game.transfer) return 'Find the punch card at the van’s destination'
  return game.drive === 'sealed' ? 'Open the yellow case' : 'Use the manifest to find the marked object'
}
export function createJournal(
  game: Session,
  prefs: Preferences,
  drawings: Drawing[],
  player: Walker,
  onClose: (unlocked: boolean) => void,
  sound: (key: string) => void,
) {
  const dialog = el('journal') as HTMLDialogElement
  const pages = el('pages')
  const sites = drawings.flatMap((d) => d.sites)
  let selected: Page = 'notes'
  let paper: Doc = 'brief'
  const map = atlas(pages, drawings, player, game, sound)
  let atLock = false
  let desk: string | undefined
  let align: ReturnType<typeof routePage>
  let digits = ''
  let writing = false
  function reset(pin?: string) {
    atLock = false
    paper = 'brief'
    writing = false
    digits = ''
    map.reset()
    if (pin) map.focus(pinTargets.get(pin)!.level, pin)
  }
  function renderMap() {
    const target = sites[game.destination]
    const room = areas.get(target.area)!
    const destination =
      game.drive === 'carried'
        ? { x: 0, z: 33.77, level: 1 as Floor }
        : game.mode === 'explore' || game.drive === 'sealed' || game.drive === 'open'
          ? { ...target, level: room.level }
          : undefined
    map.show(destination)
  }
  function brief() {
    const b = game.file.brief
    const hard = game.sealed
    return `<div class="brief">
      <p>Someone packed our USB with the event kit. I found the order, but the delivery label is missing.</p>
      <div class="order">
        <div><small>Rehearsal ended</small><strong>${formatClock(b.rehearsal)}</strong></div>
        <div><small>Courier pickup</small><strong>${formatClock(b.pickup)}</strong></div>
        <div><small>Coffee order</small><strong>${b.order}</strong></div>
      </div>
      <ol>
        <li>Find the <b>${b.coffee} paid</b> café tab for that exact order after rehearsal and before pickup. Note its <b>batch</b>.</li>
        <li>For that batch, take the <b>${b.print} DONE</b> print after payment and before pickup. Copy its full revision.</li>
        <li>Look up the revision on the van manifest. Match the floor, landmark and shape to a yellow label. ${game.useUV ? 'Press <b>' + keyName(prefs.bindings.lamp) + '</b> for UV. Centre the dot on each object until the symbol appears.' : ''}</li>
        ${game.transfer ? '<li>The kit was rerouted. Collect the <b>punch card</b> there. Keep all three stamps for the light table.</li>' : hard ? '<li>Use the two-digit stamps from those three rows in the order shown on the case.</li>' : ''}
        ${game.useUV ? '<li>Recreate the courier photo with your pocket camera. The confirmed slip reveals the new label.</li>' : ''}
        ${game.dispatch ? '<li>After the photo, check two outdoor shuttle boards. The winning trip gives you a final DROP stamp.</li>' : ''}
      </ol>
      <p class="hand">Bring it back to the demo laptop!</p>
    </div>`
  }
  function rows(doc: Evidence): string[][] {
    const records = game.file.docs
    if (doc === 'cup')
      return records.cup.map((r) => [formatClock(r.time), r.order, r.status, r.batch, r.stamp])
    if (doc === 'page') return records.page.map((r) => [formatClock(r.time), r.revision, r.status, r.stamp])
    return records.van.map((r) => [
      r.revision,
      '0' + r.level + ' · ' + r.place,
      symbols[r.shape] + ' ' + r.shape,
      r.stamp,
    ])
  }
  function report(doc: Evidence) {
    if (!game.seen.has(doc) && prefs.hints) game.assisted = true
    if (!game.seen.has(doc))
      return `<div class="unseen"><h3>Find this record</h3>
      <p>Level 0${floor[doc]} · ${locations[doc]}</p>
      <p>Read it at the counter to keep a copy in your notebook.</p>
      ${prefs.hints ? '<p>' + help[doc] + '</p>' : ''}
      <button id="place-on-map">Show room on map</button>
    </div>`
    const head = columns[doc]
    const data = rows(doc)
    const b = game.file.brief
    return `<div class="row-hint">${doc === 'cup' ? b.coffee.toUpperCase() + ' paid · ' + b.order + ' · ' + formatClock(b.rehearsal) + ' to ' + formatClock(b.pickup) : doc === 'page' ? b.print.toUpperCase() + ' completed · after payment, before ' + formatClock(b.pickup) : 'Use the batch and both digits of the revision.'}</div>
      <div class="record-table ${doc}" role="group" aria-label="Mark a row">
        <div class="record-head">${head.map((value) => '<span>' + value + '</span>').join('')}</div>
        ${data.map((row, i) => `<button class="record-row" data-index="${i}" aria-pressed="${game.selected[doc] === i}">${row.map((value) => `<span class="${value === 'VOID' ? 'void' : ''}">${value}</span>`).join('')}</button>`).join('')}
      </div>
      <p class="tip">Select a row to keep it marked. Select it again to remove the mark.</p>`
  }
  function marked() {
    const drop = game.dispatch && game.confirmed
    const bay = drop
      ? '<div class="stamp-strip bay-strip"><b>DROP</b><span>From the shuttle boards</span><strong>' +
        (game.dispatch?.marked ?? '··') +
        '</strong></div>'
      : game.transfer?.routed && !game.dispatch
        ? '<div class="stamp-strip bay-strip"><b>BAY</b><span>Replaces VAN on the case</span><strong>' +
          game.transfer.bay +
          '</strong></div>'
        : ''
    return (
      bay +
      documents
        .map((doc) => {
          const idx = game.selected[doc]
          const row = idx === undefined ? undefined : rows(doc)[idx]
          return `<div class="stamp-strip"><b>${doc.toUpperCase()}</b><span>${row ? row.slice(0, -1).join(' · ') : 'No row marked'}</span><strong>${row?.at(-1) ?? '··'}</strong></div>`
        })
        .join('')
    )
  }
  function renderNotes(preserve = false) {
    const scroll = preserve ? (document.getElementById('document')?.scrollTop ?? 0) : 0
    const doc = paper
    const buttons: Doc[] = ['brief', ...documents]
    const discovery = game.drive !== 'hidden' ? areas.get(sites[game.destination].area)!.name : null
    pages.innerHTML = `<div class="note-layout">
      <div class="doc-nav">
        ${buttons
          .map(
            (id) => `<button data-doc="${id}" aria-pressed="${id === doc}">
          <span>${id === 'brief' ? 'Brief' : id.toUpperCase()} ${id !== 'brief' && game.seen.has(id) ? '✓' : ''}</span>
          <small>${id === 'brief' ? 'Demo Room' : locations[id]}</small>
        </button>`,
          )
          .join('')}
        <div id="picked-rows">${marked()}</div>
        ${discovery ? '<div class="case-loc">Case found · ' + discovery + '</div>' : ''}
      </div>
      <div class="paper" id="document">
        <div class="paper-title"><h3>${writing ? 'My notes' : heading[doc]}</h3>
          <button id="memo-toggle">${writing ? 'Back to ' + (doc === 'brief' ? 'brief' : doc.toUpperCase()) : game.memo.trim() ? 'My notes' : 'Write a note'}</button></div>
        ${
          writing
            ? `<div class="memo-page">
           <textarea id="memo" maxlength="600" spellcheck="false" aria-label="Notes for this case" placeholder="Keep track of times, batches, landmarks and ideas…"></textarea>
           <div class="memo-footer"><span>Kept with this case. New rounds start with a blank page.</span><output id="memo-count"></output></div>
         </div>`
            : doc === 'brief'
              ? brief()
              : report(doc)
        }
      </div>
    </div>`
    el('memo-toggle').onclick = () => {
      writing = !writing
      sound('page')
      renderNotes()
    }
    if (writing) {
      const input = el('memo') as HTMLTextAreaElement
      const sync = () => {
        game.memo = input.value
        el('memo-count').textContent = game.memo.length + ' / 600'
      }
      input.value = game.memo
      input.oninput = sync
      sync()
      input.focus()
    } else if (doc !== 'brief') {
      for (const row of pages.querySelectorAll<HTMLButtonElement>('.record-row')) {
        row.onclick = () => {
          const next = Number(row.dataset.index)
          if (game.selected[doc] === next) delete game.selected[doc]
          else game.selected[doc] = next
          sound('button')
          renderNotes(true)
          pages
            .querySelector<HTMLButtonElement>('[data-index="' + next + '"]')
            ?.focus({ preventScroll: true })
        }
      }
      const find = document.getElementById('place-on-map')
      if (find)
        find.onclick = () => {
          map.focus((floor[doc] - 1) as Floor, ['grounds', 'press', 'motor'][documents.indexOf(doc)])
          change('map')
        }
    }
    for (const btn of pages.querySelectorAll<HTMLButtonElement>('[data-doc]')) {
      btn.onclick = () => {
        writing = false
        paper = btn.dataset.doc as Doc
        sound('page')
        renderNotes()
      }
    }
    el('document').scrollTop = scroll
  }
  function digit(key: string) {
    if (key === 'enter') {
      if (digits.length !== 6) {
        el('answer').textContent = 'Enter all six digits.'
        return
      }
      if (game.unlock(digits)) {
        exit(true)
        return
      }
      sound('beep')
      el('answer').textContent =
        game.dispatch && !game.dispatch.correct
          ? 'Still locked. Recheck both shuttle connections.'
          : 'Still locked. Check the rows and the order on the lid.'
      el('digits').classList.add('wrong')
      return
    }
    if (key === 'del') digits = digits.slice(0, -1)
    else if (key === 'clear') digits = ''
    else if (/^\d$/.test(key)) {
      if (digits.length === 6) {
        if (el('digits').classList.contains('wrong')) digits = ''
        else return
      }
      digits += key
    }
    el('digits').classList.remove('wrong')
    el('answer').textContent = 'Use two digits per stamp, including any zero.'
    sound('button')
    updateDigits()
  }
  function updateDigits() {
    el('digits').innerHTML = game.file.order
      .map(
        (doc, i) =>
          `<div><span>${doc === 'van' && game.transfer ? (game.dispatch ? 'DROP' : 'BAY') : doc.toUpperCase()}</span><b>${digits.slice(i * 2, i * 2 + 2).padEnd(2, '·')}</b></div>`,
      )
      .join('')
  }
  function renderLock() {
    if (game.photo) {
      pages.innerHTML = `<div class="paper blocked-seal"><div class="paper-title"><h3>Photo required</h3></div>
        <p>The locked case is marked on your map. Check the courier’s photo in Transfer. Press ${keyName(prefs.bindings.camera)} in the room to match the view, then take the photo and return here.</p></div>`
      return
    }
    if (game.transfer && !game.transfer.routed) {
      pages.innerHTML =
        '<div class="paper blocked-seal"><div class="paper-title"><h3>Transfer pending</h3></div><p>You found the case. The original delivery has been rerouted. Print a transfer slip to get the new BAY stamp.</p><p>' +
        (game.transfer.taken
          ? 'Check the Transfer tab for your light table.'
          : 'Use the van manifest to find and take the punch card. Check the brief in Notes.') +
        '</p><p>We saved the location of this case on the map. Look for the gold star.</p></div>'
      return
    }
    if (game.dispatch && !game.dispatch.ready) {
      pages.innerHTML = `<div class="paper blocked-seal"><div class="paper-title"><h3>Shuttle records missing</h3></div>
        <p>The gold star on your map marks this case. Check the Shuttle tab, read the two boards on the outside walls and mark one ride from each schedule. Use the DROP stamp on the second ride.</p></div>`
      return
    }
    pages.innerHTML = `<div class="lock-layout">
      <div class="combination">
        <div id="digits"></div><div id="answer" role="status">Use two digits per stamp, including any zero.</div>
        <div class="pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'del'].map((n) => `<button data-n="${n}">${n === 'del' ? '⌫' : n === 'clear' ? 'Clear' : n}</button>`).join('')}</div>
        <button id="unlock" class="primary">Unlock</button>
      </div>
      <div class="paper marked"><h3>Marked rows</h3>${marked()}<p id="case-memo"></p></div>
    </div>`
    el('case-memo').textContent = game.memo.trim() || 'Select rows in your notes to compare the stamps here.'
    updateDigits()
    for (const btn of pages.querySelectorAll<HTMLButtonElement>('[data-n]'))
      btn.onclick = () => digit(btn.dataset.n!)
    el('unlock').onclick = () => digit('enter')
  }
  function change(page: Page) {
    selected = page
    align = undefined
    dialog.dataset.page = page
    el('book-title').textContent = {
      map: 'Floor plan',
      notes: 'Notebook',
      transfer: game.transfer?.routed ? 'Delivery slip' : desk ? 'Desk ' + desk : 'Punch card',
      shuttle: 'Shuttle',
      lock: 'Case lock',
    }[page]
    for (const [id, active] of [
      ['to-transfer', 'transfer'],
      ['to-shuttle', 'shuttle'],
      ['to-lock', 'lock'],
      ['to-map', 'map'],
      ['to-notes', 'notes'],
    ])
      button(id).setAttribute('aria-pressed', String(page === active))
    el('to-lock').hidden = !atLock
    el('to-shuttle').hidden = !game.dispatch || !game.confirmed
    if (page === 'shuttle') shuttlePage(pages, game, sound)
    el('to-transfer').hidden = !game.transfer?.taken
    if (page === 'transfer') align = routePage(pages, game, desk, sound, prefs)
    if (page === 'map') renderMap()
    if (page === 'notes') renderNotes()
    if (page === 'lock') renderLock()
  }
  function exit(open = false) {
    dialog.close()
    onClose(open)
  }
  function open(page: Page, doc?: Doc, atDesk?: string) {
    desk = atDesk
    map.focus(player.level)
    atLock = page === 'lock'
    writing = false
    if (doc) paper = doc
    change(page)
    dialog.showModal()
    el('leave-book').focus({ preventScroll: true })
  }
  el('leave-book').onclick = () => exit()
  el('to-map').onclick = () => change('map')
  el('to-notes').onclick = () => change('notes')
  el('to-transfer').onclick = () => change('transfer')
  el('to-shuttle').onclick = () => change('shuttle')
  el('to-lock').onclick = () => change('lock')
  dialog.oncancel = (e) => {
    e.preventDefault()
    exit()
  }
  // Switching floors replaces the button with focus. In Chromium the next
  // key event can then target the document, even with a modal still open.
  document.addEventListener('keydown', (e) => {
    if (
      !dialog.open ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target instanceof HTMLTextAreaElement ||
      e.isComposing
    )
      return
    if (align?.(e)) {
      e.preventDefault()
      return
    }
    if (e.repeat) return
    const n = e.code.match(/^(Digit|Numpad)(\d)$/)?.[2]
    if (
      selected === 'lock' &&
      !game.photo &&
      (!game.transfer || game.transfer.routed) &&
      (!game.dispatch || game.dispatch.ready) &&
      (n || ['Enter', 'NumpadEnter', 'Backspace', 'Delete'].includes(e.code))
    ) {
      e.preventDefault()
      digit(n || (e.code.includes('Enter') ? 'enter' : 'del'))
      return
    }
    const key = e.code === prefs.bindings.notes ? 'notes' : e.code === prefs.bindings.map ? 'map' : null
    if (key) {
      e.preventDefault()
      if (selected === key) exit()
      else change(key)
    }
  })
  return {
    dialog,
    open,
    reset,
    get pin() {
      return map.pin
    },
    get page() {
      return selected
    },
  }
}
