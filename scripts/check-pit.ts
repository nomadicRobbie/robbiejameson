// Drops a pit's worth of balls and fails if they escape, overlap badly or never come to rest.
// run: node --experimental-strip-types scripts/check-pit.ts
import { EVERY, lanes, spawn, stepPit, type Ball } from '../src/ballPit.ts'

for (const [w, h, scale] of [[870, 420, 1], [327, 460, 0.68]]) {
  const radii = Array.from({ length: 24 }, (_, i) => [52, 44, 38][i % 3] * scale)
  const order = lanes(w, 52 * scale)
  const balls: Ball[] = []
  let still = 0, steps = 0, fastest = 0
  for (; steps < 3000 && still < 30; steps++) {
    const n = balls.length
    if (n < radii.length && steps % EVERY === 0) balls.push(spawn(radii[n], order[n % order.length], order.length, w, -600))
    const moved = stepPit(balls, w, h)
    fastest = Math.max(fastest, moved)
    still = balls.length === radii.length && moved < 0.15 ? still + 1 : 0
  }
  if (fastest > 6) throw new Error(`too fast for bubbles: ${fastest.toFixed(1)}px a step`)
  if (still < 30) throw new Error(`${w}px pit never comes to rest`)
  let worst = 0
  for (const [i, a] of balls.entries()) {
    if (a.x < a.r - 1 || a.x > w - a.r + 1 || a.y > h - a.r + 1) throw new Error('a ball escaped')
    if (a.y < a.r) throw new Error(`${w}px pit is too small: a ball rests above the top`)
    for (const b of balls.slice(i + 1)) worst = Math.max(worst, a.r + b.r - Math.hypot(a.x - b.x, a.y - b.y))
  }
  if (worst > 6) throw new Error(`balls overlap by ${worst.toFixed(1)}px`)
  console.log(`pit ok: ${w}px rests after ${(steps / 60).toFixed(1)}s, overlap ${worst.toFixed(1)}px`)
}
