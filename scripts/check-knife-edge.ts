// Fails if the plank balances itself, or if a player with human reactions cannot get anywhere.
// run: node --experimental-strip-types scripts/check-knife-edge.ts
import { newRun, newTrack, step } from '../src/knifeEdge.ts'

const DT = 1 / 120

function play(seed: number, lag: number | null, jumps = true) {
  let s = seed
  const track = newTrack(() => (s = (s * 16807) % 2147483647) / 2147483647)
  const run = newRun()
  const seen: number[] = []
  let time = 0
  for (; !run.over && run.d < 20000; time += DT) {
    let lean = 0
    if (lag !== null) {
      // where the weight ought to be, and which way that is from here
      seen.push(Math.max(-0.8, Math.min(0.8, -(run.angle * 2 + run.spin * 1.2))) - run.at)
      const old = seen[Math.max(0, seen.length - 1 - Math.round(lag / DT))]
      lean = Math.abs(old) < 0.08 ? 0 : Math.sign(old) // keys are all or nothing
    }
    step(run, track, lean, jumps && track(run.d).cue, DT)
  }
  return { d: run.d, time }
}

const seeds = [1, 2, 3, 4, 5, 6, 7, 8]
for (const [name, lag] of [['hands off', null], ['quick', 0.15], ['slow', 0.3]] as const) {
  const runs = seeds.map(seed => play(seed, lag))
  const d = runs.map(r => Math.round(r.d)).sort((a, b) => a - b)
  console.log(name.padEnd(10), 'metres:', d.join(' '))
  if (lag === null && runs.some(r => r.time > 8)) throw new Error('the plank balances itself')
  if (lag === 0.15 && d[seeds.length / 2] < 600) throw new Error('too hard to get going')
}
const flat = seeds.map(seed => play(seed, 0.15, false))
console.log('no jumping metres:', flat.map(r => Math.round(r.d)).join(' '))
if (flat.some(r => r.d > 450)) throw new Error('the first jump can be ignored')
console.log('ok')
