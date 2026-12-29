// Physics for the skills bubbles. Units are pixels, one step is 1/60 s. Checked by scripts/check-pit.ts.
export interface Ball { x: number; y: number; px: number; py: number; r: number; phase: number }

const GRAVITY = 0.1
const AIR = 0.96    // thick air: they drift down at a gentle top speed
const SWAY = 0.05   // side to side while floating
const BOUNCE = 0.1

/** Advance one step inside a w by h pit with an open top. Returns the furthest any ball moved. */
export function stepPit(balls: Ball[], w: number, h: number) {
  const before = balls.map(b => [b.x, b.y])
  for (const b of balls) {
    const vx = (b.x - b.px) * AIR, vy = (b.y - b.py) * AIR
    b.px = b.x
    b.py = b.y
    b.x += vx
    b.y += vy + GRAVITY
    // only while floating, so a landed bubble can rest
    if (vy > 0.8) {
      b.phase += 0.035
      b.x += Math.sin(b.phase) * SWAY
    }
  }

  for (let pass = 0; pass < 6; pass++) {
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j]
        const dx = b.x - a.x, dy = b.y - a.y
        const gap = Math.hypot(dx, dy) || 0.01
        const overlap = a.r + b.r - gap
        if (overlap <= 0) continue
        const push = (overlap / gap) * 0.45
        a.x -= dx * push
        a.y -= dy * push
        b.x += dx * push
        b.y += dy * push
      }
    }
    for (const b of balls) {
      const vx = b.x - b.px, vy = b.y - b.py
      if (b.x < b.r || b.x > w - b.r) {
        b.x = Math.max(b.r, Math.min(w - b.r, b.x))
        b.px = b.x + vx * BOUNCE
      }
      if (b.y > h - b.r) {
        b.y = h - b.r
        b.py = b.y + (vy > 1 ? vy * BOUNCE : 0)
        b.px += vx * 0.03 // the floor slows rolling
      }
    }
  }

  return Math.max(...balls.map((b, i) => Math.hypot(b.x - before[i][0], b.y - before[i][1])))
}

export const EVERY = 40 // steps between one bubble being let go and the next

/** Lanes to release into, shuffled, so neighbours in the queue never start on top of each other. */
export function lanes(w: number, r: number) {
  const count = Math.max(1, Math.floor(w / (r * 2)))
  return Array.from({ length: count }, (_, i) => i).sort(() => Math.random() - 0.5)
}

/** A still bubble somewhere in one of `count` lanes across the width, with its bottom at `bottom`. */
export function spawn(r: number, lane: number, count: number, w: number, bottom: number): Ball {
  const cell = w / count
  const x = lane * cell + r + Math.random() * Math.max(0, cell - 2 * r)
  const y = bottom - r
  return { x, y, px: x, py: y, r, phase: Math.random() * 6.3 }
}
