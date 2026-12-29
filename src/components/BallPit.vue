<template>
  <div class="pit" ref="pit">
    <ul>
      <li
        v-for="s in skills"
        :key="s.name"
        ref="els"
        class="ball"
        :class="`ball--${s.tier}`"
        :style="{ width: `${SIZE[s.tier]}px` }"
      >{{ s.name }}</li>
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

const pit = ref<HTMLElement>()
const els = ref<HTMLElement[]>([])
let balls: Ball[] = []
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
    el.style.fontSize = `${0.78 * k}rem`
    el.style.translate = `${b.x - b.r}px ${b.y - b.r}px`
    el.style.visibility = 'visible'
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
  balls.push(spawn(r, order[n % order.length], order.length, pit.value!.clientWidth, top))
}

function release() {
  const { clientWidth: w, clientHeight: h } = pit.value!
  reset()
  dropped = true
  balls = []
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
  els.value.forEach(el => (el.style.visibility = 'hidden'))
}

// the cursor knocks balls about
function shove(e: PointerEvent) {
  if (!dropped || !balls.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const r = pit.value!.getBoundingClientRect()
  const x = e.clientX - r.left, y = e.clientY - r.top
  for (const b of balls) {
    const dx = b.x - x, dy = b.y - y
    const gap = Math.hypot(dx, dy) || 1
    const reach = b.r + 14
    if (gap >= reach) continue
    b.x += (dx / gap) * (reach - gap) * 0.35
    b.y += (dy / gap) * (reach - gap) * 0.35
    run()
  }
}

let watcher: IntersectionObserver

// starts the moment the page does; rains again each time you come back after seeing the pit
onMounted(() => {
  release()
  addEventListener('pointermove', shove)
  addEventListener('pointerdown', shove)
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
  removeEventListener('pointermove', shove)
  removeEventListener('pointerdown', shove)
  cancelAnimationFrame(frame)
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
  display: grid;
  place-items: center;
  padding: 0.3em;
  border-radius: 50%;
  text-align: center;
  line-height: 1.2;
  user-select: none;
  pointer-events: none;
  color: var(--text-hi);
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
.ball--daily { --tint: 19 122 75; --fill: .34; }
.ball--often { --tint: 64 170 125; --fill: .14; }
.ball--occasional { box-shadow: inset 0 0 0 1px var(--border-strong), inset 8px -6px 18px rgb(64 196 190 / .2), inset -8px 6px 18px rgb(255 158 128 / .18), 0 8px 16px -10px rgb(0 0 0 / .25); }

@media (max-width: 720px) {
  .pit { height: 480px; }
}
</style>
