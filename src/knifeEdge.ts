// Knife edge: an endless rail and a plank balanced on its point. No DOM here, so it can be checked in node.

export const PHYS = {
  move: 1.2,     // how fast you can push the weight, in half planks a second
  slide: 0.7,    // how fast it runs downhill, per radian of lean
  weight: 3,     // rad/s² from the weight at the very end
  damp: 3,  
  bend: 1.4,     // rad/s² of outward throw per g in a corner
  fling: 0.15,   // how fast that g drags the weight, in half planks a second
  airtime: 1.05, // seconds a jump lasts
  disc: 1.2,     // rad/s² of drag from a spinning disc
  bank: 0.5,     // kick as the rail rolls
  fall: 0.65,    // radians of lean before the plank slides off
  land: 0.35,    // radians of lean a landing will forgive
}

interface Piece { from: number; len: number; curve: number; slope: number; bank: number; turn: number; gap: boolean; cue: boolean; disc: number }

export const speedAt = (d: number) => Math.min(60, 22 + d * 0.014)

const GRAVITY = 10
const within = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n))

export function newTrack(random: () => number = Math.random) {
  const pieces: Piece[] = []
  let end = 0
  let bank = 0
  let made = 0

  function add(len: number, o: { curve?: number; slope?: number; turn?: number; gap?: boolean; cue?: boolean; disc?: number } = {}) {
    const p = { from: end, len, curve: 0, slope: 0, turn: 0, gap: false, cue: false, disc: 0, ...o, bank }
    pieces.push(p)
    end += len
    bank += p.turn
  }

  const side = () => (random() < 0.5 ? -1 : 1)
  const bend = () => {
    const s = side()
    const curve = s * (0.009 + random() * 0.009)
    add(30, { turn: s * 0.5 })
    add(90, { curve })
    add(30, { turn: -s * 0.5 })
  }
  const hill = () => {
    const slope = side() * (0.006 + random() * 0.006)
    add(50, { slope })
    add(50, { slope: -slope })
  }
  const jump = () => {
    add(30, { slope: 0.008 })
    add(speedAt(end) * 0.4, { cue: true }) // press jump along here
    add(speedAt(end) * 0.6, { gap: true })
    add(60)
  }
  const roll = () => {
    add(130, { turn: side() * Math.PI * 2 })
    add(30)
  }

  // turntables the rail runs across: +1 drags you right, -1 left
  const disc = () => {
    add(90, { disc: side() })
    add(30)
  }

  // the first few are fixed, so everyone sees what the rail can do early on
  const opening = [() => add(90), bend, hill, jump, bend, roll, disc]
  const any = [bend, bend, hill, jump, roll, disc]

  return function at(d: number) {
    while (end <= d) (opening[made++] ?? any[Math.floor(random() * any.length)])()
    let i = pieces.length - 1
    while (i > 0 && pieces[i].from > d) i--
    const p = pieces[i]
    const t = Math.max(0, Math.min(1, (d - p.from) / p.len))
    const ease = Math.sin(Math.PI * t) // bends and hills start and finish flat
    return {
      curve: p.curve * ease,
      slope: p.slope * ease,
      roll: p.bank + p.turn * t * t * (3 - 2 * t),
      rollRate: (p.turn * 6 * t * (1 - t)) / p.len,
      gap: p.gap,
      cue: p.cue,
      disc: p.disc * Math.min(1, t * 6, (1 - t) * 6), // takes hold and lets go over a moment
    }
  }
}

export type Track = ReturnType<typeof newTrack>

/** Sideways and downward g where the rail is this shape, at this speed. */
export function gForce(here: { curve: number; slope: number }, speed: number) {
  const squared = (speed * speed) / GRAVITY
  return { side: within(here.curve * squared, -2.5, 2.5), down: within(1 + here.slope * squared, 0.4, 2) }
}

/** at is the weight's place on the plank, -1 to 1; past either end it is gone. air is seconds of jump left. */
export const newRun = () => ({ d: 0, angle: 0.03, spin: 0, at: 0, air: 0, over: null as null | 'weight' | 'plank' | 'jump' })
export type Run = ReturnType<typeof newRun>

/** Moves a run on by dt seconds. push is which way the player is shoving the weight, -1 to 1. */
export function step(run: Run, track: Track, push: number, jump: boolean, dt: number) {
  const speed = speedAt(run.d)
  run.d += speed * dt
  const here = track(run.d)
  const flying = run.air > 0
  run.air = flying ? Math.max(0, run.air - dt) : jump ? PHYS.airtime : 0

  run.at += push * PHYS.move * dt
  let pull = -PHYS.damp * run.spin
  if (run.air) {
    pull += PHYS.weight * run.at * 0.6 // nothing to push against up here
  } else {
    if (here.gap) run.over = 'jump'
    else if (flying && Math.abs(run.angle) > PHYS.land) run.over = 'plank'
    const g = gForce(here, speed)
    run.at += (PHYS.slide * run.angle + PHYS.fling * (here.disc - g.side)) * dt
    const gusts = 0.5 + Math.min(1.7, run.d / 900)
    pull += PHYS.weight * run.at * g.down // heavier in a dip, lighter over a crest
      - PHYS.bend * g.side
      - PHYS.bank * here.rollRate * speed
      + PHYS.disc * here.disc
      + gusts * 0.5 * (Math.sin(run.d * 0.11) + Math.sin(run.d * 0.047 + 2))
  }
  run.spin += pull * dt
  run.angle += run.spin * dt
  if (Math.abs(run.angle) > PHYS.fall && !run.air) run.over ??= 'plank'
  if (Math.abs(run.at) > 1) run.over ??= 'weight'
}
