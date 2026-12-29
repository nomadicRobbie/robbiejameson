<template>
  <div class="mm">
    <p class="mm__help">{{ help }}</p>

    <!-- phones only: iOS will not share the sensor until a tap asks for it -->
    <button v-if="canSense" class="mm__button board" @click="useSensor">
      {{ sensing ? 'recentre' : 'tilt your phone to play' }}
    </button>

    <!-- the area stays still and reads the pointer; only the board inside it tilts -->
    <div
      class="mm__area"
      role="application"
      aria-label="Marble maze. Arrow keys tilt the board."
      @pointermove="onPointer"
      @pointerdown="onPointer"
      @pointerleave="level"
      @pointerup="(e) => e.pointerType !== 'mouse' && level()"
    >
      <div
        class="mm__board"
        :style="{ transform: `perspective(700px) rotateX(${-tilt.y * 14}deg) rotateY(${tilt.x * 14}deg)` }"
      >
        <svg class="mm__map" :viewBox="`0 0 ${LEVEL[0].length} ${LEVEL.length}`" aria-hidden="true">
          <defs>
            <!-- the far inside wall of a pit, fading into the dark -->
            <linearGradient id="mm-pit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#5d7f66" />
              <stop offset="55%" stop-color="#17251c" />
              <stop offset="100%" stop-color="#050806" />
            </linearGradient>
            <clipPath v-for="(hole, i) in holes" :id="`mm-hole-${i}`" :key="i">
              <circle :cx="hole.x" :cy="hole.y" :r="hole.r" />
            </clipPath>
            <!-- one light from the top left across every wall top -->
            <linearGradient id="mm-top" gradientUnits="userSpaceOnUse" x1="0" y1="0" :x2="LEVEL[0].length" :y2="LEVEL.length">
              <stop offset="0%" stop-color="#74bd8a" />
              <stop offset="100%" stop-color="#3f8258" />
            </linearGradient>
            <!-- the lip: in shadow along the top, lit along the bottom -->
            <linearGradient id="mm-lip" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#000" />
              <stop offset="100%" stop-color="#8fc7a0" />
            </linearGradient>
          </defs>

          <g v-for="(hole, i) in holes" :key="i">
            <!-- bevelled lip, then the shaft, then its floor, which shifts as the board tips -->
            <circle :cx="hole.x" :cy="hole.y" :r="hole.r + 0.09" fill="url(#mm-lip)" />
            <g :clip-path="`url(#mm-hole-${i})`">
              <circle :cx="hole.x" :cy="hole.y" :r="hole.r" fill="url(#mm-pit)" />
              <circle
                :cx="hole.x - tilt.x * hole.r * 0.35"
                :cy="hole.y + hole.r * (0.42 - tilt.y * 0.25)"
                :r="hole.r * 0.92"
                fill="#000"
              />
            </g>
          </g>

          <circle class="mm__goal" :cx="goal.x" :cy="goal.y" r="0.38" />

          <!-- walls, bottom up: cast shadow, side face, lit top, two soft highlights -->
          <g fill="none" stroke-linecap="round" stroke-linejoin="round" :stroke-width="WALL">
            <path :d="wallPath" stroke="rgb(0 0 0 / .5)" transform="translate(0.12 0.22)" />
            <path :d="wallPath" stroke="#1f4d33" :transform="`translate(${-tilt.x * 0.08} ${0.11 - tilt.y * 0.06})`" />
            <path :d="wallPath" stroke="url(#mm-top)" />
            <path :d="wallPath" stroke="rgb(230 255 220 / .12)" stroke-width="0.42" transform="translate(0 -0.05)" />
            <path :d="wallPath" stroke="rgb(230 255 220 / .16)" stroke-width="0.16" transform="translate(0 -0.11)" />
          </g>
          <!-- closes the hairline between the outer wall and the frame -->
          <rect x="0.15" y="0.15" :width="LEVEL[0].length - 0.3" :height="LEVEL.length - 0.3" fill="none" stroke="url(#mm-top)" stroke-width="0.3" />
        </svg>
        <span v-if="snatcher" class="mm__snatcher" :style="snatcherStyle" />
        <span class="mm__marble" :class="{ 'mm__marble--sunk': sunk }" :style="marbleStyle" />
      </div>
    </div>

    <div class="mm__foot">
      <span aria-live="polite">
        <strong class="mm__score">{{ points }}</strong> points · falls {{ falls }} · snatched {{ snatched }}
      </span>
      <button class="mm__button board" @click="emit('quit')">leave the maze</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { LEVEL, SIDES, RADIUS, WALL, WALLS, PIT, SIDE_PIT, find, newBall, step, score, wake, chase, type Snatcher, screenTilt, toTilt } from '@/marbleMaze'

const emit = defineEmits<{ complete: [points: number, falls: number, snatched: number, seconds: number]; quit: [] }>()

const ball = reactive(newBall())
const tilt = reactive({ x: 0, y: 0 })
const falls = ref(0)
const snatched = ref(0)
const snatcher = ref<Snatcher | null>(null)
const points = computed(() => score(falls.value + snatched.value))
const held = new Set<string>()

// the middle of the hole in a tile; side holes sit a quarter tile off centre
const holeAt = (col: number, row: number) => {
  const [dx, dy] = SIDES[LEVEL[row][col]] ?? [0, 0]
  return { x: col + 0.5 + dx * SIDE_PIT.off, y: row + 0.5 + dy * SIDE_PIT.off }
}
const tiles = LEVEL.flatMap((line, row) => [...line].map((tile, col) => ({ tile, col, row })))
const holes = tiles
  .filter(t => t.tile === 'o' || SIDES[t.tile])
  .map(t => ({ ...holeAt(t.col, t.row), r: t.tile === 'o' ? PIT.r : SIDE_PIT.r }))
const goal = find('G')

const wallPath = WALLS.map(([x1, y1, x2, y2]) => `M${x1} ${y1}L${x2} ${y2}`).join('')

const sunk = ref(false) // the marble is dropping down a hole
let sinking = 0

const pct = (n: number, of: number) => `${(n / of) * 100}%`
const marbleStyle = computed(() => ({
  left: pct(ball.x - RADIUS, LEVEL[0].length),
  top: pct(ball.y - RADIUS, LEVEL.length),
  width: pct(RADIUS * 2, LEVEL[0].length),
  // the swirl slides as the marble moves, so it looks like it rolls
  backgroundPosition: `0 0, 0 0, ${ball.x * 30}px ${ball.y * 30}px, 0 0`,
}))

const snatcherStyle = computed(() => ({
  left: pct(snatcher.value!.x - 0.34, LEVEL[0].length),
  top: pct(snatcher.value!.y - 0.34, LEVEL.length),
  width: pct(0.68, LEVEL[0].length),
  // flickers out as it tires
  opacity: Math.min(1, snatcher.value!.life / 1.5),
}))

const clamp = (n: number) => Math.max(-1, Math.min(1, n))

// ── Phone tilt sensor ──────────────────────────────────────────────────────

const touch = matchMedia('(pointer: coarse)').matches
const canSense = touch && 'DeviceOrientationEvent' in window
const sensing = ref(false)
const problem = ref('')
const help = computed(() => {
  if (problem.value) return problem.value
  if (sensing.value) return 'tip your phone to roll the marble.'
  if (touch) return 'drag on the board to tilt it.'
  return 'move your mouse over the board to tilt it, or use the arrow keys.'
})

// how the phone was held at the start counts as level
let rest: { x: number; y: number; angle: number } | null = null
let waiting = 0

function onOrientation(e: DeviceOrientationEvent) {
  if (e.beta === null || e.gamma === null) return
  const angle = screen.orientation?.angle ?? 0
  const now = screenTilt(e.beta, e.gamma, angle)
  if (rest?.angle !== angle) rest = { ...now, angle }
  sensing.value = true
  problem.value = ''
  tilt.x = toTilt(now.x, rest.x)
  tilt.y = toTilt(now.y, rest.y)
}

async function useSensor() {
  rest = null
  const api = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }
  if (api.requestPermission && (await api.requestPermission().catch(() => 'denied')) !== 'granted') {
    problem.value = 'tilt access was refused. drag on the board instead.'
    return
  }
  window.addEventListener('deviceorientation', onOrientation)
  clearTimeout(waiting)
  waiting = window.setTimeout(() => {
    if (!sensing.value) problem.value = 'no tilt sensor found. drag on the board instead.'
  }, 1500)
}

function onPointer(e: PointerEvent) {
  if (sensing.value) return
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  tilt.x = clamp(((e.clientX - r.left) / r.width - 0.5) * 2.2)
  tilt.y = clamp(((e.clientY - r.top) / r.height - 0.5) * 2.2)
}

function level() {
  if (sensing.value) return
  tilt.x = 0
  tilt.y = 0
}

const KEYS: Record<string, [number, number]> = {
  arrowleft: [-1, 0], a: [-1, 0],
  arrowright: [1, 0], d: [1, 0],
  arrowup: [0, -1], w: [0, -1],
  arrowdown: [0, 1], s: [0, 1],
}

function onKey(e: KeyboardEvent) {
  const key = e.key.toLowerCase()
  if (!KEYS[key]) return
  e.preventDefault()
  if (e.type === 'keydown') held.add(key)
  else held.delete(key)
  tilt.x = clamp([...held].reduce((sum, k) => sum + KEYS[k][0], 0)) * 0.7
  tilt.y = clamp([...held].reduce((sum, k) => sum + KEYS[k][1], 0)) * 0.7
}

let frame = 0
let last = 0
let elapsed = 0

// let the marble drop out of sight (down a hole, or into the snatcher) before it starts again
function lose(into: { x: number; y: number }) {
  Object.assign(ball, { x: into.x, y: into.y })
  sunk.value = true
  sinking = window.setTimeout(() => {
    sunk.value = false
    snatcher.value = null
    Object.assign(ball, newBall())
    last = 0
    frame = requestAnimationFrame(tick)
  }, 500)
}

function tick(now: number) {
  const dt = Math.min((now - (last || now)) / 1000, 1 / 30)
  last = now
  elapsed += dt
  const result = step(ball, tilt.x, tilt.y, dt)
  if (result.end === 'goal') return emit('complete', points.value, falls.value, snatched.value, Math.round(elapsed))
  if (result.end === 'hole') {
    falls.value++
    return lose(holeAt(Math.floor(ball.x), Math.floor(ball.y)))
  }
  if (result.hit && !snatcher.value) snatcher.value = wake(ball)
  if (snatcher.value) {
    const caught = chase(snatcher.value, ball, dt)
    if (caught === 'caught') {
      snatched.value++
      return lose(snatcher.value)
    }
    if (caught === 'gone') snatcher.value = null
  }
  frame = requestAnimationFrame(tick)
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('keyup', onKey)
  frame = requestAnimationFrame(tick)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('keyup', onKey)
  window.removeEventListener('deviceorientation', onOrientation)
  clearTimeout(waiting)
  clearTimeout(sinking)
  cancelAnimationFrame(frame)
})
</script>

<style scoped>
.mm {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.mm__help,
.mm__foot {
  font-size: 0.7rem;
  letter-spacing: 0.05em;
  color: var(--text-dim);
}

.mm__area {
  padding: 0.75rem 0.25rem;
  touch-action: none; /* dragging tilts the board instead of scrolling */
  cursor: crosshair;
}

.mm__board {
  position: relative;
  /* as big as the screen allows; 19rem is the bars and controls around it */
  width: min(560px, calc(100vw - 4.5rem), max(240px, calc(100dvh - 19rem)));
  border: 6px solid #2c6141;
  border-radius: 18px;
  background: #18231c; /* the path */
  overflow: hidden;
  box-shadow: 0 24px 40px -20px var(--shadow);
  transition: transform 0.15s ease-out;
}

.mm__map { display: block; width: 100%; }
.mm__goal {
  fill: rgb(111 191 143 / .25);
  stroke: var(--amber);
  stroke-width: 0.1;
  filter: drop-shadow(0 0 0.3px var(--amber));
}

.mm__marble {
  position: absolute;
  aspect-ratio: 1;
  border-radius: 50%;
  background:
    radial-gradient(circle at 34% 30%, rgb(255 255 255 / .9) 0 7%, transparent 28%),
    radial-gradient(circle at 50% 50%, transparent 45%, rgb(2 6 16 / .7) 100%),
    repeating-linear-gradient(35deg, transparent 0 5px, rgb(190 240 215 / .55) 4px 5px, transparent 7px 11px),
    #3f7a60;
  background-size: auto, auto, 18px 15px, auto;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / .7);
}

.mm__foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 1rem 1.75rem;
}

.mm__marble--sunk {
  scale: 0.35;
  opacity: 0;
  transition: left .15s, top .15s, scale .4s ease-in, opacity .2s .25s;
}

.mm__score {
  font-size: 1rem;
  color: var(--amber);
}

/* a dark blob with two hungry eyes */
.mm__snatcher {
  position: absolute;
  aspect-ratio: 1;
  border-radius: 50% 50% 42% 42%;
  background:
    radial-gradient(circle at 34% 42%, #ffd27a 0 9%, transparent 13%),
    radial-gradient(circle at 66% 42%, #ffd27a 0 9%, transparent 13%),
    radial-gradient(circle at 50% 35%, #7a2d46, #24080f 72%);
  box-shadow: 0 0 10px 3px rgb(224 80 100 / .65);
  animation: lurk .5s ease-in-out infinite alternate;
}

@keyframes lurk {
  to { scale: 1.14; }
}

.mm__button {
  font: inherit;
  font-size: 0.75rem;
  color: var(--text);
  background: var(--bg-panel);
  border: 1px solid var(--border);
  padding: 0.5rem 0.9rem;
  cursor: pointer;
}
</style>
