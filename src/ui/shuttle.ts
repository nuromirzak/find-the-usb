import { formatClock, type Session } from '../game/case'
import type { Leg } from '../game/courier'
import './shuttle.css'

export function shuttlePage(pages: HTMLElement, game: Session, sound: (key: string) => void) {
  const d = game.dispatch!
  const bay = game.transfer!.bay
  const done = game.drive === 'carried' || game.drive === 'open'
  function board(leg: Leg) {
    const stop = leg ? d.to : d.from
    const first = leg === 0
    const headings = first ? ['Bay', 'Leaves', 'Arrives', 'Link'] : ['Link', 'Leaves', 'Arrives', 'Drop']
    const rows = first
      ? d.outbound.map((a) => [a.bay, formatClock(a.leave), formatClock(a.arrive), a.link])
      : d.inbound.map((b) => [b.link, formatClock(b.leave), formatClock(b.arrive), b.drop])
    const content = d.seen[leg]
      ? `
     <div class="shuttle-grid head">${headings.map((h) => '<span>' + h + '</span>').join('')}</div>
     ${rows.map((row, n) => `<button class="shuttle-grid" data-ride="${leg}-${n}" ${done ? 'disabled' : ''} aria-pressed="${n === d.picked[leg]}">${row.map((entry) => '<span>' + entry + '</span>').join('')}</button>`).join('')}`
      : `<div class="stop-empty">
        <strong>Find the ${stop} board</strong>
        <span>Go out through Reception. Look for the shuttle board on the ${stop.toLowerCase()} wall of the building.</span>
        <span>Read it to save a copy here.</span>
      </div>`
    return `<div data-stop="${stop}" class="shuttle-board">
      <div class="shuttle-label"><span>0${leg + 1}</span><strong>${stop}</strong><small>${leg ? 'Connecting' : 'Outbound'}</small></div>
      ${content}
   </div>`
  }
  function render() {
    const top = pages.querySelector('.shuttle-page')?.scrollTop ?? 0
    pages.innerHTML = `<div class="shuttle-page">
     <div class="shuttle-rule"><b>Courier timetable</b>
       <p>Leave from Bay <strong id="shuttle-bay">${bay}</strong> at or after <strong id="shuttle-after">${formatClock(d.after)}</strong>. Match the same <b>Link</b> on both boards. Allow at least <strong id="shuttle-minutes">${d.minutes} min</strong> between arrival and the next departure.</p>
       <p>Mark the two rides with the <b>earliest final arrival</b>. Use <b>DROP</b> in place of VAN on the case.</p>
     </div>
     <div class="shuttle-boards">${board(0)}${board(1)}</div>
     <div class="shuttle-status"><span>${done ? 'Delivery confirmed' : d.seen.every(Boolean) ? 'Choose one row on each board. Select it again to clear.' : 'Pin each board on the ground floor map.'}</span><b>DROP &nbsp;${d.marked ?? '··'}</b></div>
   </div>`
    pages.querySelector('.shuttle-page')!.scrollTop = top
    if (done) return
    for (const btn of pages.querySelectorAll<HTMLButtonElement>('[data-ride]')) {
      btn.onclick = () => {
        const [leg, i] = btn.dataset.ride!.split('-').map(Number)
        d.pick(leg as Leg, i)
        sound('button')
        render()
        pages
          .querySelector<HTMLButtonElement>('[data-ride="' + btn.dataset.ride + '"]')!
          .focus({ preventScroll: true })
      }
    }
  }
  render()
}
