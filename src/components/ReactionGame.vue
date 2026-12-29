<template>
  <div class="rg">

    <p v-if="phase === 'intro'" class="panel__note rg-how">
      Keep your eyes peeled for the green light!
      <template v-if="touch">Tap it as fast as you can, then get ready for the next one.</template>
      <template v-else>Hit its key as fast as you can: W, A, S or D. Clicking counts too.</template>
    </p>

    <!-- progress bar: depletes as flashes complete -->
    <div v-else-if="phase !== 'done'" class="rg-bar">
      <div class="rg-bar__fill" :style="{ transform: `scaleX(${1 - progress})` }" />
    </div>

    <!-- four lights: laid out like the W A S D keys, or 2×2 on a touch screen -->
    <div v-if="phase !== 'done'" class="rg-arena" role="region" aria-label="Reaction speed game">
      <button
        v-for="(key, i) in KEYS"
        :key="key"
        :class="['rg-cell', `rg-cell--${key}`]"
        :aria-label="`Button ${key.toUpperCase()}`"
        :disabled="phase !== 'active'"
        @click="onButtonTap(i)"
      >
        <div
          v-for="id in ringsPerButton[i]"
          :key="id"
          class="rg-ring"
          :class="activeButton === i ? 'rg-ring--go' : 'rg-ring--wait'"
        />
        <div
          class="rg-circle"
          :class="{
            'rg-circle--go':   phase === 'active' && activeButton === i,
            'rg-circle--wrong': wrongButton === i,
          }"
        />
        <span class="rg-key">{{ key.toUpperCase() }}</span>
      </button>
    </div>

    <template v-if="phase === 'intro'">
      <button class="button button--solid" @click="start">go</button>
      <p v-if="!touch" class="rg-hint">or press W, A, S or D to start</p>
    </template>

    <div v-else-if="phase === 'done'" class="panel">
      <div role="status">
        <p v-if="average" class="rg-time">{{ average }}<small>ms average</small></p>
        <p class="panel__ask">{{ message }}</p>
        <p v-if="average && misses" class="panel__note">Ones that got away: {{ misses }}</p>
      </div>

      <template v-if="average">
        <label class="rg-age">
          How old are you?
          <input :value="age" type="text" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="age" @input="onAge" />
        </label>
        <p class="panel__note" role="status">{{ personal }}</p>
      </template>

      <div class="row">
        <button class="button button--solid" @click="emit('again')">play again</button>
        <router-link :to="{ query: {} }" class="button">all games</router-link>
      </div>
      <table v-if="average" class="rg-table">
        <caption class="rg-sr">Reaction times to compare with</caption>
        <tbody>
          <tr v-for="([, age, times], i) in BANDS" :key="age" :class="{ 'rg-you': i === band }" :aria-current="i === band || undefined">
            <th scope="row">age {{ age }}</th>
            <td>{{ times }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else class="rg-hint" aria-live="polite">{{ hint }}</div>

  </div>
</template>

<script lang="ts">
import { ref as sharedRef } from 'vue'
// kept while the tab is open, so "play again" does not ask twice; never stored or sent
const age = sharedRef('')
</script>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const emit = defineEmits<{ again: [] }>()

// W is top middle, A S D sit under it
const KEYS = ['w', 'a', 's', 'd']
const touch = matchMedia('(pointer: coarse)').matches

const cfg = { minCount: 6, maxCount: 9, timeout: 1800, minGap: 420, maxGap: 780 }

// ── State ──────────────────────────────────────────────────────────────────

type Phase = 'intro' | 'ready' | 'waiting' | 'active' | 'done'

const phase          = ref<Phase>('intro')
const results        = ref<number[]>([])
const ringsPerButton = ref<number[][]>([[], [], [], []])
const activeButton   = ref<number | null>(null)
const totalFlashes   = ref(0)

const message = ref('')
const wrongButton = ref<number | null>(null)
const average = ref(0)
const misses = ref(0)

// age averages supplied by Robbie: [under this many ms, age group, times shown]
const BANDS: [under: number, age: string, times: string][] = [
  [420, '20 to 29', 'under 420ms'],
  [460, '30 to 39', '420–459ms'],
  [500, '40 to 49', '460–499ms'],
  [550, '50 to 59', '500–549ms'],
  [Infinity, '60 or over', '550ms and over'],
]
// the row the player landed in, -1 if nothing was hit
const band = computed(() =>
  average.value ? BANDS.findIndex(([under]) => average.value < under) : -1
)

// a text box with no stepper, so keep only the digits
function onAge(e: Event) {
  const input = e.target as HTMLInputElement
  age.value = input.value = input.value.replace(/\D/g, '')
}

// compares the band the time landed in with the band for the player's own age
const personal = computed(() => {
  const years = Number(age.value)
  if (years < 5 || years > 120) return ''
  const own = Math.min(4, Math.max(0, Math.floor(years / 10) - 2))
  if (band.value < own) return `Look at you! At ${years}, you’ve got the reflexes of a spring chicken.`
  if (band.value === own) return `Spot on! At ${years}, you’re right where you should be.`
  return `At ${years}, you’re just warming up. Fancy another crack?`
})

let ringCounter     = 0
let ringTimer:      ReturnType<typeof setInterval> | null = null
let pendingResolve: (() => void) | null = null
let flashStart      = 0
let cancelled       = false

// ── Derived ────────────────────────────────────────────────────────────────

const progress = computed(() =>
  totalFlashes.value === 0 ? 0 : results.value.length / totalFlashes.value
)

const hint = computed(() => {
  if (phase.value === 'ready')   return 'get ready...'
  if (phase.value === 'waiting') return 'watch for green'
  if (phase.value === 'active')  return 'tap green!'
  return ''
})

// ── Rings ──────────────────────────────────────────────────────────────────

function spawnRing() {
  if (activeButton.value === null) return
  const id  = ringCounter++
  const btn = activeButton.value
  ringsPerButton.value[btn] = [...ringsPerButton.value[btn], id]
  setTimeout(() => {
    ringsPerButton.value[btn] = ringsPerButton.value[btn].filter(r => r !== id)
  }, 1350)
}

function startRings() {
  spawnRing()
  ringTimer = setInterval(spawnRing, 270)
}

function stopRings() {
  if (ringTimer !== null) { clearInterval(ringTimer); ringTimer = null }
}

// ── Game loop ──────────────────────────────────────────────────────────────

function sleep(ms: number) {
  return new Promise<void>(r => setTimeout(r, ms))
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function recordMiss() {
  stopRings()
  results.value.push(cfg.timeout)
  phase.value = 'waiting'
  activeButton.value = null
}

function runFlash(): Promise<void> {
  return new Promise(resolve => {
    if (cancelled) { resolve(); return }

    activeButton.value = Math.floor(Math.random() * 4)
    phase.value = 'active'
    flashStart = Date.now()
    startRings()

    const timer = setTimeout(() => {
      if (cancelled) { resolve(); return }
      recordMiss()
      pendingResolve = null
      resolve()
    }, cfg.timeout)

    pendingResolve = () => {
      clearTimeout(timer)
      stopRings()
      resolve()
    }
  })
}

function onButtonTap(index: number) {
  if (phase.value !== 'active' || !pendingResolve) return

  const resolve = pendingResolve
  pendingResolve = null

  if (index !== activeButton.value) {
    wrongButton.value = index
    setTimeout(() => (wrongButton.value = null), 350)
    recordMiss()
    resolve()
    return
  }

  const rt = Date.now() - flashStart
  results.value.push(rt)
  phase.value = 'waiting'
  activeButton.value = null
  resolve()
}

function start() {
  if (phase.value !== 'intro') return
  phase.value = 'ready'
  runGame()
}

function onKeyDown(e: KeyboardEvent) {
  const idx = KEYS.indexOf(e.key.toLowerCase())
  // leave browser shortcuts alone, such as cmd+W
  if (idx < 0 || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
  e.preventDefault()
  if (phase.value === 'intro') start()
  else onButtonTap(idx)
}

async function runGame() {
  const c     = cfg
  const count = randomInt(c.minCount, c.maxCount)
  totalFlashes.value = count

  await sleep(900)
  if (cancelled) return
  phase.value = 'waiting'

  for (let i = 0; i < count; i++) {
    if (cancelled) return
    const gap = c.minGap + Math.random() * (c.maxGap - c.minGap)
    await sleep(gap)
    if (cancelled) return
    await runFlash()
  }

  await sleep(600)
  if (!cancelled) endGame()
}

// ── End ────────────────────────────────────────────────────────────────────

// the average is of the lights you hit; misses are counted beside it
function endGame() {
  phase.value = 'done'
  const hits = results.value.filter(r => r < cfg.timeout)
  misses.value = results.value.length - hits.length
  average.value = hits.length ? Math.round(hits.reduce((a, b) => a + b, 0) / hits.length) : 0
  const age = BANDS[band.value]?.[1]
  message.value = !age
    ? 'Were you making a cuppa? No worries, have another go!'
    : average.value > 1000
      ? 'The good news: you’ll be able to outrun a sloth!'
    : band.value === 0
      ? 'Woohoo! You’re sharp as a tack, likely in the prime of your life!'
    : age === '60 or over'
      ? 'Nice one! You react like someone 60 or over, wise and steady.'
      : `Nice one! You react like a ${age} year old.`
}

// ── Lifecycle ──────────────────────────────────────────────────────────────

function cleanup() {
  cancelled = true
  stopRings()
  pendingResolve?.()
  pendingResolve = null
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  cleanup()
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<style scoped>
/* ── Layout ─────────────────────────────────────────────────────────── */
.rg {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.4rem;
  padding: 2rem 0 1rem;
  user-select: none;
}

/* ── Progress bar ────────────────────────────────────────────────────── */
.rg-bar {
  width: 100%;
  height: 2px;
  background: var(--border);
  border-radius: 1px;
  overflow: hidden;
}

.rg-bar__fill {
  height: 100%;
  width: 100%;
  background: var(--text-dim);
  transform-origin: left;
  transition: transform 0.4s ease;
}

/* ── Arena ───────────────────────────────────────────────────────────── */
.rg-arena {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  width: 260px;
}

@media (pointer: fine) {
  .rg-arena {
    grid-template-columns: repeat(3, 1fr);
    grid-template-areas: '. w .' 'a s d';
    width: 354px;
  }
  .rg-cell--w { grid-area: w; }
  .rg-cell--a { grid-area: a; }
  .rg-cell--s { grid-area: s; }
  .rg-cell--d { grid-area: d; }
}

.rg-time {
  font: 500 2.6rem var(--font-mono);
  color: var(--amber);
}
.rg-time small {
  font-size: 0.75rem;
  margin-left: 0.4rem;
  color: var(--text-dim);
}

/* quiet on purpose: the time is what should catch the eye */
.rg-table {
  width: min(16rem, 100%);
  margin-top: 1.25rem;
  border-collapse: collapse;
  font: 0.68rem var(--font-mono);
  color: var(--text-dim);
  opacity: 0.75;
}
.rg-table th {
  font-weight: 400;
  text-align: left;
}
.rg-table td { text-align: right; }
.rg-table th,
.rg-table td {
  padding: 0.25rem 0.4rem;
  border-bottom: 1px solid var(--border);
}
.rg-table .rg-you { color: var(--amber-hi); }

.rg-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.rg-age {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.9rem;
  color: var(--text-mid);
}
.rg-age input {
  width: 4.5rem;
  padding: 0.4rem 0.5rem;
  font: 16px var(--font-mono); /* 16px stops phones zooming in */
  color: var(--text-hi);
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 6px;
}

.rg-how {
  max-width: 26rem;
  text-align: center;
}

/* ── Cell ────────────────────────────────────────────────────────────── */
.rg-cell {
  position: relative;
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: var(--bg-panel);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 0;
}

.rg-cell:focus-visible {
  outline: 2px solid var(--amber);
  outline-offset: 3px;
  border-radius: 50%;
}

/* ── Circle ──────────────────────────────────────────────────────────── */
.rg-circle {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--amber) 32%, var(--bg));
  transition: background 0.08s ease, box-shadow 0.08s ease;
  position: relative;
  z-index: 2;
  pointer-events: none;
}

.rg-circle--go {
  background: #22c55e;
  box-shadow: 0 0 24px 4px rgba(34, 197, 94, 0.35);
}

/* brighter than the resting red, so a wrong hit is obvious */
.rg-circle--wrong {
  background: #ff3b30;
  box-shadow: 0 0 28px 8px rgb(255 59 48 / .7);
}

/* ── Key label ───────────────────────────────────────────────────────── */
.rg-key {
  position: absolute;
  bottom: 50%;
  right: 50%;
  transform: translate(50%, 50%);
  font-size: 1rem;
  letter-spacing: 0.1em;
  color: var(--text);
  opacity: 0.6;
  pointer-events: none;
  z-index: 3;
}

/* ── Rings ───────────────────────────────────────────────────────────── */
.rg-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 1;
  animation: ring-out 1.35s ease-out forwards;
}

.rg-ring--go   { border: 1.5px solid #22c55e; }
.rg-ring--wait { border: 1.5px solid var(--text-dim); }

@keyframes ring-out {
  from { transform: translate(-50%, -50%) scale(1);   opacity: 0.65; }
  to   { transform: translate(-50%, -50%) scale(2.6); opacity: 0;    }
}

/* ── Hint ────────────────────────────────────────────────────────────── */
.rg-hint {
  font-size: 0.65rem;
  letter-spacing: 0.1em;
  color: var(--text-dim);
  min-height: 1em;
}

@media (pointer: coarse) {
  .rg-key {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rg-ring { animation: none; opacity: 0; }
}
</style>
