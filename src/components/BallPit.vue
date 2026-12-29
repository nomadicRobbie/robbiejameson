<template>
  <div class="pit" ref="pit">
    <ul>
      <li
        v-for="(s, i) in skills"
        :key="s.name"
        ref="els"
        class="ball"
        :class="`ball--${s.tier}`"
        :style="{ width: `${SIZE[s.tier]}px` }"
      >
        <!-- the words are shaped <> : tall in the middle, tapering to each end -->
        <span class="label" role="img" :aria-label="s.name">
          <span v-for="(line, n) in lines(s.name)" :key="n" class="line" aria-hidden="true">
            <span v-for="(char, c) in line" :key="c" class="char" :style="shaped(c, line.length, n, lines(s.name).length)">{{ char }}</span>
          </span>
        </span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { SKILLS } from '@/data'
import { EVERY, lanes, spawn, stepPit, type Ball } from '@/ballPit'

// in order of use: daily go first, so they settle at the bottom
const ORDER = ['daily', 'often', 'occasional']
const skills = SKILLS.flatMap(g => g.items).sort((a, b) => ORDER.indexOf(a.tier) - ORDER.indexOf(b.tier))
const SIZE = { daily: 108, often: 92, occasional: 80 } // diameter at full width: bigger = used more

// long names break at the space nearest the middle
function lines(name: string) {
  const spaces = [...name.matchAll(/ /g)].map(m => m.index!)
  if (name.length < 10 || !spaces.length) return [name]
  const cut = spaces.sort((a, b) => Math.abs(a - name.length / 2) - Math.abs(b - name.length / 2))[0]
  return [name.slice(0, cut), name.slice(cut + 1)]
}

// one letter of a <> shaped word: tallest and widest in the middle of its line
function shaped(c: number, length: number, line: number, count: number) {
  const LETTER = 0.52 // typical letter width, in em
  const mid = (length - 1) / 2
  const edge = (i: number) => Math.abs(i - mid) / (mid + 0.5) // 0 in the middle, near 1 at the ends, in a straight line
  const height = count === 1 ? 2.05 - 1.15 * edge(c) : 1.6 - 0.75 * edge(c)
  const width = (i: number) => 1.14 - 0.24 * edge(i)

  // move letters along to make room for the wider ones between them and the middle
  let shift = 0
  for (let i = 0; i < length; i++) {
    const before = Math.max(0, Math.min(1, c - i + 0.5))
    const fromMiddle = Math.max(0, Math.min(1, mid - i + 0.5))
    shift += (before - fromMiddle) * (width(i) - 1) * LETTER
  }

  return {
    transform: `translateX(${shift}em) scale(${width(c)}, ${height})`,
    // two lines share a flat middle: the top one grows up, the bottom one down
    transformOrigin: count === 1 ? '50% 55%' : line === 0 ? '50% 85%' : '50% 20%',
  }
}

const pit = ref<HTMLElement>()
const els = ref<HTMLElement[]>([])
let balls: Ball[] = []
let spins: { a: number; v: number }[] = [] // angle and turning speed, in radians
const TILT = 0.95 // as far as a label turns either way, so it can still be read
let frame = 0
let last = 0
let owed = 0
let still = 0
let dropped = false
let order: number[] = []
let wait = 0 // steps until the next bubble is let go

const scale = () => Math.max(0.68, Math.min(1, pit.value!.clientWidth / 850))

// written straight to the elements: 24 balls a frame is no job for re-rendering
function paint() {
  const k = scale()
  balls.forEach((b, i) => {
    const el = els.value[i]
    el.style.width = `${b.r * 2}px`
    el.style.fontSize = `${0.9 * k}rem`
    el.style.translate = `${b.x - b.r}px ${b.y - b.r}px`
    el.style.visibility = 'visible'
    // only the lettering turns: the shine stays where the light is
    ;(el.firstElementChild as HTMLElement).style.rotate = `${spins[i].a}rad`
  })
}

function tick(now: number) {
  // fixed steps, so it falls at the same speed on any screen
  owed += Math.min(now - (last || now), 100)
  last = now
  const { clientWidth: w, clientHeight: h } = pit.value!
  let moved = 1
  for (; owed >= 1000 / 60; owed -= 1000 / 60) {
    if (balls.length < skills.length && --wait <= 0) {
      letGo()
      wait = EVERY
    }
    moved = stepPit(balls, w, h)
    balls.forEach((b, i) => {
      // moving sideways rolls a bubble, and the turn eases off
      const s = spins[i]
      s.v = s.v * 0.95 + ((b.x - b.px) / b.r) * 0.065
      s.a = Math.max(-TILT, Math.min(TILT, (s.a + s.v) * 0.998))
    })
  }
  paint()
  still = balls.length === skills.length && moved < 0.15 ? still + 1 : 0
  frame = still < 30 ? requestAnimationFrame(tick) : 0
}

function run() {
  still = 0
  if (frame) return
  last = 0
  frame = requestAnimationFrame(tick)
}

/** Let the next bubble go from just above the top of the screen. */
function letGo() {
  const n = balls.length
  const r = (SIZE[skills[n].tier] * scale()) / 2
  const top = Math.min(0, -pit.value!.getBoundingClientRect().top)
  spins.push({ a: 0, v: (Math.random() - 0.5) * 0.045 }) // each leaves with a little spin
  balls.push(spawn(r, order[n % order.length], order.length, pit.value!.clientWidth, top))
}

function release() {
  const { clientWidth: w, clientHeight: h } = pit.value!
  reset()
  dropped = true
  balls = []
  spins = []
  wait = 0
  order = lanes(w, (SIZE.daily * scale()) / 2)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // no falling: let them all go, settle, then show the result
    while (balls.length < skills.length) {
      letGo()
      for (let i = 0; i < EVERY; i++) stepPit(balls, w, h)
    }
    for (let i = 0; i < 900; i++) stepPit(balls, w, h)
    return paint()
  }
  run()
}

function reset() {
  cancelAnimationFrame(frame)
  frame = 0
  popping.forEach(clearTimeout)
  popping.clear()
  pit.value?.querySelectorAll('.drop').forEach(d => d.remove())
  els.value.forEach(el => {
    el.classList.remove('ball--pop')
    el.style.visibility = 'hidden'
  })
}

// the cursor pops a bubble, and it floats down again from the top
const POP_MS = 220
const popping = new Map<number, number>() // bubble number to its timer

function pop(e: PointerEvent) {
  if (!dropped || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const r = pit.value!.getBoundingClientRect()
  const x = e.clientX - r.left, y = e.clientY - r.top
  balls.forEach((b, i) => {
    if (popping.has(i) || Math.hypot(b.x - x, b.y - y) > b.r) return
    els.value[i].classList.add('ball--pop')
    splash(b)
    popping.set(i, window.setTimeout(() => again(i), POP_MS))
  })
}

// liquid drops flung off the skin of a burst bubble, which then fall
function splash(b: Ball) {
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.5
    const size = 4 + Math.random() * 5
    const at = (reach: number, fall = 0) =>
      `${b.x - size / 2 + Math.cos(angle) * reach}px ${b.y - size / 2 + Math.sin(angle) * reach + fall}px`
    const drop = document.createElement('span')
    drop.className = 'drop'
    drop.style.width = drop.style.height = `${size}px`
    pit.value!.appendChild(drop)
    const far = b.r * (1.3 + Math.random() * 0.6)
    drop.animate(
      [
        { translate: at(b.r * 0.8), opacity: 0.7 },
        { translate: at(far, 8), opacity: 0.55, offset: 0.4 },
        { translate: at(far * 1.15, 50 + Math.random() * 40), opacity: 0, scale: '0.6 1.3' },
      ],
      { duration: 550 + Math.random() * 250, easing: 'ease-out' },
    ).onfinish = () => drop.remove()
  }
}

function again(i: number) {
  popping.delete(i)
  els.value[i].classList.remove('ball--pop')
  const top = Math.min(0, -pit.value!.getBoundingClientRect().top)
  const lane = Math.floor(Math.random() * order.length)
  balls[i] = spawn(balls[i].r, lane, order.length, pit.value!.clientWidth, top)
  spins[i] = { a: 0, v: (Math.random() - 0.5) * 0.045 }
  run()
}

let watcher: IntersectionObserver

// starts the moment the page does; rains again each time you come back after seeing the pit
onMounted(() => {
  release()
  addEventListener('pointermove', pop)
  addEventListener('pointerdown', pop)
  let seen = false
  watcher = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= 0.35) {
      seen = true
      if (!dropped) release()
    } else if (!entry.isIntersecting && seen) {
      seen = false
      dropped = false
      reset()
    }
  }, { threshold: [0, 0.35] })
  watcher.observe(pit.value!)
})

onUnmounted(() => {
  watcher.disconnect()
  removeEventListener('pointermove', pop)
  removeEventListener('pointerdown', pop)
  reset()
})
</script>

<style scoped>
.pit {
  position: relative;
  height: 440px;
  border: 1px solid var(--border-strong);
  border-top: 0; /* open: the balls come in from above */
  border-radius: 0 0 24px 24px;
}
ul { list-style: none; }

.ball {
  position: absolute;
  top: 0;
  left: 0;
  visibility: hidden;
  aspect-ratio: 1;
  border-radius: 50%;
  display: grid;
  place-items: center;
  user-select: none;
  pointer-events: none;
  /* round, glossy lettering, lit from the same side as the glints */
  font-family: 'Fredoka', var(--font);
  font-weight: 500;
  letter-spacing: 0.01em;
  color: #14492f;
  text-shadow: -1px -1px 0 rgb(255 255 255 / .9), 0 0 8px rgb(255 255 255 / .8), 1px 2px 3px rgb(20 73 47 / .25);
  /* a soap bubble: clear middle, tinted rim, two glints */
  --tint: 255 255 255;
  --fill: .12;
  background:
    radial-gradient(circle at 32% 24%, rgb(255 255 255 / .95) 0 6%, transparent 16%),
    radial-gradient(circle at 70% 80%, rgb(255 255 255 / .6) 0 3%, transparent 12%),
    radial-gradient(circle, rgb(var(--tint) / var(--fill)) 45%, rgb(var(--tint) / calc(var(--fill) + .35)) 100%);
  box-shadow:
    inset 0 0 0 1px rgb(var(--tint) / .55),
    inset 8px -6px 18px rgb(64 196 190 / .2),
    inset -8px 6px 18px rgb(255 158 128 / .18),
    0 8px 16px -10px rgb(0 0 0 / .25);
}
.label { display: flex; flex-direction: column; align-items: center; line-height: 1.2; }
.line { white-space: pre; }
.char { display: inline-block; white-space: pre; }
/* the glass over the top: a soft sheen and a bright upper edge */
.ball::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: linear-gradient(160deg, rgb(255 255 255 / .45), transparent 42%, transparent 70%, rgb(255 255 255 / .22));
  box-shadow: inset 0 3px 8px rgb(255 255 255 / .7), inset 0 -4px 10px rgb(20 73 47 / .12);
}
/* swells and vanishes; `scale` leaves the position, set with `translate`, alone */
.ball--pop { animation: pop .22s ease-out forwards; }
@keyframes pop {
  40% { scale: 1.18; opacity: .9; }
  to  { scale: 1.45; opacity: 0; }
}
/* made in script, so it needs :deep to be styled */
.pit :deep(.drop) {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 50%;
  pointer-events: none;
  background: radial-gradient(circle at 32% 28%, #fff 0 14%, rgb(160 210 202 / .65) 45%, rgb(19 122 75 / .3));
}
.ball--daily { --tint: 19 122 75; --fill: .34; }
.ball--often { --tint: 64 170 125; --fill: .14; }
.ball--occasional { box-shadow: inset 0 0 0 1px var(--border-strong), inset 8px -6px 18px rgb(64 196 190 / .2), inset -8px 6px 18px rgb(255 158 128 / .18), 0 8px 16px -10px rgb(0 0 0 / .25); }

@media (max-width: 720px) {
  .pit { height: 480px; }
}
</style>
