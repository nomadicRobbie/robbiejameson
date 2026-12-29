// Feeds cursor position to the card balance in motion.css,
// and rolls the marble that stands in for the pointer.
const CARDS = '.work .card, .grid .card, .carried li, .project__shot, .aside, .board:not(:disabled)'

export function followCursor() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const marble = document.body.appendChild(document.createElement('div'))
  marble.className = 'marble'
  const show = (on: boolean) => document.body.classList.toggle('marble-on', on)
  // scrolling or leaving the window moves things without a pointermove
  // capture, because the games scroll inside their own box
  addEventListener('scroll', () => show(false), { passive: true, capture: true })
  // a click can remove the container under the cursor
  addEventListener('click', (e) => requestAnimationFrame(() => {
    if (!document.elementFromPoint(e.clientX, e.clientY)?.closest(CARDS)) show(false)
  }), true)
  document.documentElement.addEventListener('pointerleave', () => show(false))

  document.addEventListener('pointermove', (e) => {
    const target = e.target as Element
    const card = target.closest<HTMLElement>(CARDS)
    const mouse = e.pointerType === 'mouse'
    // hidden over a link inside a card, where the hand shows instead
    const inner = target.closest('a')
    show(mouse && !!card && !(inner && card.contains(inner) && inner !== card))
    if (!card || !mouse) return

    // set directly, with no transition, so the marble never trails the mouse
    marble.style.translate = `${e.clientX}px ${e.clientY}px`
    marble.style.setProperty('--roll-x', `${e.clientX}px`)
    marble.style.setProperty('--roll-y', `${e.clientY}px`)

    const r = card.getBoundingClientRect()
    // -0.5 to 0.5, held there while the cursor is in the extra hit area
    const offset = (n: number) => `${Math.max(-0.5, Math.min(0.5, n - 0.5))}`
    card.style.setProperty('--dx', offset((e.clientX - r.left) / r.width))
    card.style.setProperty('--dy', offset((e.clientY - r.top) / r.height))
  })

  document.addEventListener('pointerout', (e) => {
    const card = (e.target as Element).closest<HTMLElement>(CARDS)
    if (!card || card.contains(e.relatedTarget as Node | null)) return
    for (const p of ['--dx', '--dy']) card.style.removeProperty(p)
  })
}
