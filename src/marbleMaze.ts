// Level and physics for the marble maze. Units are tiles. Checked by scripts/check-maze.ts.
// # wall, o hole, S start, G goal
// < > ^ v a hole pushed to that side of the path: squeeze past on the other side
export const LEVEL = [
  '###############',
  '#S.......^....#',
  '####<########.#',
  '#.............#',
  '#.######o##>###',
  '#..^..........#',
  '######>######.#',
  '#........v....#',
  '#.##########<##',
  '#.............#',
  '###<###o#####.#',
  '#...........v.#',
  '#.#######>#####',
  '#....^.......G#',
  '###############',
]

/** Which way each side hole is pushed from the middle of its tile. */
export const SIDES: Record<string, [number, number]> = { '<': [-1, 0], '>': [1, 0], '^': [0, -1], v: [0, 1] }

export const RADIUS = 0.27
export const WALL = 0.7 // wall thickness, the same for drawing and collisions
// hole sizes as drawn, and how close the marble's centre can get before it drops
export const PIT = { r: 0.45, reach: 0.45 }
export const SIDE_PIT = { r: 0.31, reach: 0.38, off: 0.24 }
const PULL = 12     // acceleration at full tilt
const FRICTION = 2.2
const MAX_SPEED = 5 // low enough that the marble can't jump a wall between frames
const HARD = 2      // hit a wall faster than this and the snatcher wakes

export const score = (falls: number) => Math.max(0, 1000 - falls * 100)

export interface Ball { x: number; y: number; vx: number; vy: number }

export function find(mark: string) {
  const y = LEVEL.findIndex(row => row.includes(mark))
  return { x: LEVEL[y].indexOf(mark) + 0.5, y: y + 0.5 }
}

export const newBall = (): Ball => ({ ...find('S'), vx: 0, vy: 0 })

// walls are rounded bars joining the middles of neighbouring wall tiles: [x1, y1, x2, y2]
export const WALLS = LEVEL.flatMap((line, row) => [...line].flatMap((tile, col) => {
  if (tile !== '#') return []
  const x = col + 0.5, y = row + 0.5
  return [
    [x, y, x, y],
    ...(line[col + 1] === '#' ? [[x, y, x + 1, y]] : []),
    ...(LEVEL[row + 1]?.[col] === '#' ? [[x, y, x, y + 1]] : []),
  ]
}))

function hitsWall(x: number, y: number) {
  const reach = RADIUS + WALL / 2
  return WALLS.some(([x1, y1, x2, y2]) =>
    Math.hypot(x - Math.max(x1, Math.min(x, x2)), y - Math.max(y1, Math.min(y, y2))) < reach)
}

/** Advance one frame. tx / ty are the board's tilt, -1 to 1. Mutates the ball. */
export function step(b: Ball, tx: number, ty: number, dt: number) {
  const drag = Math.exp(-FRICTION * dt)
  const clamp = (v: number) => Math.max(-MAX_SPEED, Math.min(MAX_SPEED, v))
  b.vx = clamp((b.vx + tx * PULL * dt) * drag)
  b.vy = clamp((b.vy + ty * PULL * dt) * drag)
  let hit = false // ran into a wall hard enough to wake the snatcher

  // one axis at a time, so the marble slides along walls
  if (hitsWall(b.x + b.vx * dt, b.y)) {
    hit ||= Math.abs(b.vx) > HARD
    b.vx *= -0.25
  } else b.x += b.vx * dt
  if (hitsWall(b.x, b.y + b.vy * dt)) {
    hit ||= Math.abs(b.vy) > HARD
    b.vy *= -0.25
  } else b.y += b.vy * dt

  const col = Math.floor(b.x)
  const row = Math.floor(b.y)
  const tile = LEVEL[row][col]
  const near = (dx: number, dy: number, reach: number) =>
    Math.hypot(b.x - col - 0.5 - dx, b.y - row - 0.5 - dy) < reach
  const side = SIDES[tile]
  const fell = side ? near(side[0] * SIDE_PIT.off, side[1] * SIDE_PIT.off, SIDE_PIT.reach) : tile === 'o' && near(0, 0, PIT.reach)
  const goal = tile === 'G' && near(0, 0, 0.38)
  return { hit, end: fell ? 'hole' as const : goal ? 'goal' as const : null }
}

const FULL_TILT = 18 // degrees of phone tilt for full speed

/** Phone orientation to degrees right / towards the player, whichever way the screen is turned. */
export function screenTilt(beta: number, gamma: number, angle: number) {
  if (angle === 90) return { x: beta, y: -gamma }
  if (angle === 270 || angle === -90) return { x: -beta, y: gamma }
  if (angle === 180) return { x: -gamma, y: -beta }
  return { x: gamma, y: beta }
}

/** Degrees away from how the phone was first held, as a board tilt of -1 to 1. */
export const toTilt = (now: number, rest: number) => Math.max(-1, Math.min(1, (now - rest) / FULL_TILT))

// ── The snatcher ───────────────────────────────────────────────────────────
// Wakes behind the marble, follows the paths (floating over holes) and fades after a while.

export const SNATCHER = { speed: 1.9, life: 8, grab: 0.5 } // tiles/s, seconds, tiles

export interface Snatcher { x: number; y: number; life: number }

/** Path distance from one tile to every open tile. */
function distances(col: number, row: number) {
  const seen = new Map([[`${col},${row}`, 0]])
  const queue = [[col, row]]
  for (const [x, y] of queue) {
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (LEVEL[ny][nx] === '#' || seen.has(`${nx},${ny}`)) continue
      seen.set(`${nx},${ny}`, seen.get(`${x},${y}`)! + 1)
      queue.push([nx, ny])
    }
  }
  return seen
}

const goalTile = find('G')
const toGoal = distances(Math.floor(goalTile.x), Math.floor(goalTile.y))
const tileOf = (p: { x: number; y: number }) => `${Math.floor(p.x)},${Math.floor(p.y)}`

/** About six tiles back from the marble, or null if there is no room behind it. */
export function wake(b: Ball): Snatcher | null {
  const home = toGoal.get(tileOf(b))!
  let best: string | null = null, far = 3
  for (const [tile, d] of distances(Math.floor(b.x), Math.floor(b.y))) {
    if (d > far && d <= 6 && toGoal.get(tile)! > home) { best = tile; far = d }
  }
  if (!best) return null
  const [col, row] = best.split(',').map(Number)
  return { x: col + 0.5, y: row + 0.5, life: SNATCHER.life }
}

/** Move it one frame towards the marble. Mutates the snatcher. */
export function chase(s: Snatcher, b: Ball, dt: number): 'caught' | 'gone' | null {
  s.life -= dt
  if (s.life <= 0) return 'gone'
  let target: { x: number; y: number } = b
  if (tileOf(s) !== tileOf(b)) {
    const d = distances(Math.floor(b.x), Math.floor(b.y))
    const col = Math.floor(s.x), row = Math.floor(s.y)
    const [nx, ny] = [[col + 1, row], [col - 1, row], [col, row + 1], [col, row - 1]]
      .filter(([x, y]) => d.has(`${x},${y}`))
      .sort((p, q) => d.get(`${p[0]},${p[1]}`)! - d.get(`${q[0]},${q[1]}`)!)[0]
    // finish crossing to the middle of this lane before turning, so it never cuts a wall
    const along = nx !== col ? Math.abs(s.y - row - 0.5) : Math.abs(s.x - col - 0.5)
    target = along > 0.05 ? { x: col + 0.5, y: row + 0.5 } : { x: nx + 0.5, y: ny + 0.5 }
  }
  const gap = Math.hypot(target.x - s.x, target.y - s.y)
  const move = Math.min(gap, SNATCHER.speed * dt)
  if (gap > 0) {
    s.x += ((target.x - s.x) / gap) * move
    s.y += ((target.y - s.y) / gap) * move
  }
  return Math.hypot(b.x - s.x, b.y - s.y) < SNATCHER.grab ? 'caught' : null
}
