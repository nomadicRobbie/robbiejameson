// Drives the marble down the long way and the shortcut way, and fails if either can't finish.
// run: node --experimental-strip-types scripts/check-maze.ts
import { LEVEL, SIDES, find, newBall, step, wake, chase, screenTilt, toTilt } from '../src/marbleMaze.ts'

if (LEVEL.some(row => row.length !== LEVEL[0].length)) throw new Error('rows differ in length')

const start = find('S'), goal = find('G')
const key = (x: number, y: number) => `${x},${y}`
const at = (x: number, y: number) => LEVEL[Math.floor(y)][Math.floor(x)]

function route(blocked: string) {
  const from = new Map<string, string>([[key(start.x, start.y), '']])
  const queue = [start]
  for (const p of queue) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = { x: p.x + dx, y: p.y + dy }
      if (blocked.includes(at(n.x, n.y)) || from.has(key(n.x, n.y))) continue
      from.set(key(n.x, n.y), key(p.x, p.y))
      queue.push(n)
    }
  }
  const out: number[][] = []
  for (let k = key(goal.x, goal.y); k; k = from.get(k)!) {
    if (!from.has(k)) throw new Error('no route from S to G')
    out.unshift(k.split(',').map(Number))
  }
  return out
}

function drive(name: string, path: number[][]) {
  // beside a side hole, and on the way in and out of it, keep to the far lane
  const points = path.map(([x, y], i) => {
    const near = [path[i], path[i - 1], path[i + 1]].find(p => p && SIDES[at(p[0], p[1])])
    const [sx, sy] = near ? SIDES[at(near[0], near[1])] : [0, 0]
    return [x - sx * 0.25, y - sy * 0.25]
  })
  const ball = newBall()
  let next = 1, time = 0, end: string | null = null
  while (!end && time < 300) {
    const [x, y] = points[next]
    if (Math.hypot(x - ball.x, y - ball.y) < 0.1 && next < points.length - 1) next++
    const tilt = (d: number, v: number) => Math.max(-1, Math.min(1, d * 1.2 - v * 0.6))
    const r = step(ball, tilt(x - ball.x, ball.vx), tilt(y - ball.y, ball.vy), 1 / 60)
    end = r.end
    time += 1 / 60
  }
  if (end !== 'goal') throw new Error(`${name}: ended as ${end} at ${ball.x.toFixed(2)},${ball.y.toFixed(2)}`)
  console.log(`${name} ok: ${path.length - 1} tiles, ${time.toFixed(1)}s`)
  return path.length - 1
}

// keep the holes spread across the board
const holes = LEVEL.flatMap((row, y) => [...row].flatMap((t, x) => (t === 'o' || SIDES[t] ? [[x, y]] : [])))
const gap = Math.min(...holes.flatMap((a, i) => holes.slice(i + 1).map(b => Math.hypot(a[0] - b[0], a[1] - b[1]))))
if (gap < 2.8) throw new Error(`two holes are only ${gap.toFixed(1)} tiles apart`)
console.log(`spacing ok: ${holes.length} holes, closest ${gap.toFixed(1)} tiles`)

// '<' and '>' sit in the gaps between corridors: those are the shortcuts
const long = drive('long way', route('#o<>'))
const short = drive('shortcuts', route('#o'))
if (short > long * 0.6) throw new Error('the shortcuts save too little')

// only a hard hit wakes the snatcher
const hits = (speed: number) => {
  const b = { ...newBall(), x: 3.5, vy: -speed }
  for (let i = 0; i < 60; i++) if (step(b, 0, 0, 1 / 120).hit) return true
  return false
}
if (!hits(4) || hits(1.5)) throw new Error('wrong impacts wake the snatcher')

// wherever it wakes, it starts a fair way off, reaches a marble that sits still, and never enters a wall
let woke = 0
for (const [col, row] of route('#o<>')) {
  const b = { ...newBall(), x: col, y: row }
  const s = wake(b)
  if (!s) continue
  woke++
  if (Math.hypot(s.x - b.x, s.y - b.y) < 1) throw new Error(`wakes on top of the marble at ${col},${row}`)
  let end = null
  for (let i = 0; i < 1000 && !end; i++) {
    end = chase(s, b, 1 / 60)
    if (at(s.x, s.y) === '#') throw new Error('the snatcher went through a wall')
  }
  if (end !== 'caught') throw new Error(`never reaches a still marble at ${col},${row}`)
}
const tired = { x: 1.5, y: 1.5, life: 0.01 }
if (chase(tired, { ...newBall(), x: 13.5, y: 13.5 }, 0.02) !== 'gone') throw new Error('it never fades')
console.log(`snatcher ok: wakes from ${woke} places`)

// tipping the right-hand edge of the screen down must roll right, in every orientation
const rightEdgeDown = [[0, 0, 10], [90, 10, 0], [180, 0, -10], [270, -10, 0]]
for (const [angle, beta, gamma] of rightEdgeDown) {
  const t = screenTilt(beta, gamma, angle)
  if (t.x !== 10 || Math.abs(t.y) !== 0) throw new Error(`orientation ${angle} maps to ${t.x},${t.y}`)
}
if (toTilt(45, 45) !== 0 || toTilt(90, 0) !== 1) throw new Error('tilt scaling is wrong')
console.log('phone tilt ok')
