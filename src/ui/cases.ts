import { encodeCase, parseCase, today, type Ticket } from '../game/ticket'
import type { Session } from '../game/case'
import { el, names, button } from './settings'
import './cases.css'

type Origin = 'replay' | 'daily'
export function caseDesk(round: Session, start: (ticket: Ticket, kind: Origin) => void) {
  const panel = el('case-desk') as HTMLDialogElement
  const input = el('ticket-code') as HTMLInputElement
  const printed = el('own-code') as HTMLInputElement
  const status = el('ticket-message')
  const copy = button('copy-code')
  const replay = button('ticket-play')
  const daily = button('daily-start')
  let confirm = ''
  function reset() {
    confirm = ''
    replay.textContent = 'Play code'
    daily.textContent = 'Play daily'
    copy.textContent = 'Copy code'
    status.textContent = ''
  }
  function preview() {
    reset()
    const parsed = parseCase(input.value, round.sites.length)
    if (parsed) status.textContent = names[parsed.mode] + '   /   ' + encodeCase(parsed)
  }
  function launch(ticket: Ticket, origin: Origin) {
    const replace = round.phase === 'paused'
    const token = origin + encodeCase(ticket)
    if (replace && confirm !== token) {
      reset()
      confirm = token
      status.textContent = 'Starting this case will replace your current save.'
      const active = origin === 'replay' ? replay : daily
      active.textContent = 'Replace save?'
      return
    }
    panel.close()
    start(ticket, origin)
  }
  el('cases').onclick = () => {
    reset()
    input.value = ''
    const blank = round.phase === 'menu'
    el('active-ticket').hidden = blank
    el('ticket-label').textContent =
      (round.phase === 'won' ? 'Completed' : 'Current') + ' case   /   ' + names[round.mode]
    printed.value = blank
      ? ''
      : encodeCase({ mode: round.mode, seed: round.file.seed, previous: round.previous })
    el('daily-date').textContent =
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Almaty',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date()) + '   /   Master'
    panel.showModal()
  }
  el('close-cases').onclick = () => panel.close()
  printed.onclick = () => printed.select()
  input.oninput = preview
  copy.onclick = async () => {
    reset()
    printed.select()
    try {
      await navigator.clipboard.writeText(printed.value)
      copy.textContent = 'Copied'
    } catch {
      status.textContent = 'Code selected. Use your usual copy shortcut.'
    }
  }
  daily.onclick = () => launch(today(), 'daily')
  el('ticket-form').onsubmit = (event) => {
    event.preventDefault()
    const ticket = parseCase(input.value, round.sites.length)
    if (ticket) launch(ticket, 'replay')
    else {
      reset()
      status.textContent = 'Check the twelve characters in your case code.'
      input.focus()
    }
  }
}
