<template>
  <div class="rg">

    <!-- progress bar: depletes as flashes complete -->
    <div class="rg-bar">
      <div
        class="rg-bar__fill"
        :style="{ transform: `scaleX(${1 - progress})` }"
      />
    </div>

    <!-- arena: 2×2 grid of buttons -->
    <div class="rg-arena" role="region" aria-label="Reaction speed game">
      <button
        v-for="i in 4"
        :key="i - 1"
        class="rg-cell"
        :aria-label="`Button ${KEY_LABELS[i - 1]}`"
        :disabled="phase !== 'active'"
        @click="onButtonTap(i - 1)"
      >
        <div
          v-for="id in ringsPerButton[i - 1]"
          :key="id"
          class="rg-ring"
          :class="activeButton === i - 1 ? 'rg-ring--go' : 'rg-ring--wait'"
        />
        <div
          class="rg-circle"
          :class="{
            'rg-circle--go':   phase === 'active' && activeButton === i - 1,
            'rg-circle--done': phase === 'done',
          }"
        />
        <span class="rg-key">{{ KEY_LABELS[i - 1] }}</span>
      </button>
    </div>

    <!-- reaction time flash -->
    <Transition name="rt">
      <div v-if="lastTime !== null" class="rg-rt" role="alert">
        {{ lastTime >= currentTimeout ? '—' : lastTime + 'ms' }}
      </div>
    </Transition>

    <!-- pips: one per flash, fill as they complete -->
    <div class="rg-pips">
      <span
        v-for="i in totalFlashes"
        :key="i"
        class="rg-pip"
        :class="{ 'rg-pip--done': results.length >= i }"
      />
    </div>

    <!-- done overlay -->
    <Transition name="fade-up">
      <div v-if="phase === 'done'" class="rg-done">
        <div class="rg-done-score">
          <span>{{ currentTapAvg >= 0 ? currentTapAvg + 'ms avg' : 'no hits' }}</span>
          <span v-if="runCount > 1" class="rg-done-best">
            {{ isNewBest ? 'new best!' : 'best: ' + bestAvgMs + 'ms' }}
          </span>
        </div>
        <div class="rg-done-actions">
          <button class="rg-btn" @click="replay">again</button>
          <button class="rg-btn rg-btn--primary" @click="finish">done →</button>
        </div>
      </div>
    </Transition>

    <div class="rg-hint" aria-live="polite">{{ hint }}</div>
    <div v-if="phase !== 'done'" class="rg-keys-hint">keys &nbsp;q w · a s</div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps<{ difficulty: string }>()
const emit = defineEmits<{ complete: [level: string, tapAvgMs: number] }>()

// ── Key bindings ───────────────────────────────────────────────────────────
// Q W      top-left  top-right
// A S      bot-left  bot-right

const KEY_LABELS = ['Q', 'W', 'A', 'S']
const KEY_MAP: Record<string, number> = { q: 0, w: 1, a: 2, s: 3 }

// ── Difficulty config ──────────────────────────────────────────────────────

const CONFIG = {
  easy:   { minCount: 4, maxCount: 7,  timeout: 2500, minGap: 700, maxGap: 1200 },
  medium: { minCount: 6, maxCount: 9,  timeout: 1800, minGap: 420, maxGap: 780  },
  hard:   { minCount: 9, maxCount: 12, timeout: 1100, minGap: 160, maxGap: 380  },
} as const

const THRESHOLDS = {
  easy:   { high: 480, medium: 820 },
  medium: { high: 330, medium: 580 },
  hard:   { high: 220, medium: 420 },
} as const

type DiffKey = keyof typeof CONFIG

// ── State ──────────────────────────────────────────────────────────────────

type Phase = 'ready' | 'waiting' | 'active' | 'done'

const phase          = ref<Phase>('ready')
const results        = ref<number[]>([])
const ringsPerButton = ref<number[][]>([[], [], [], []])
const activeButton   = ref<number | null>(null)
const lastTime       = ref<number | null>(null)
const totalFlashes   = ref(0)

// run-tracking for replay / best score
const currentTapAvg = ref(-1)
const bestAvgMs     = ref<number | null>(null)
const runCount      = ref(0)
const isNewBest     = ref(false)
const currentLevel  = ref<string>('low')

let ringCounter     = 0
let ringTimer:      ReturnType<typeof setInterval> | null = null
let pendingResolve: (() => void) | null = null
let flashStart      = 0
let cancelled       = false

// ── Derived ────────────────────────────────────────────────────────────────

const cfg = computed(() => CONFIG[(props.difficulty as DiffKey) in CONFIG
  ? (props.difficulty as DiffKey)
  : 'medium'
])

const currentTimeout = computed(() => cfg.value.timeout)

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
  results.value.push(cfg.value.timeout)
  lastTime.value = cfg.value.timeout
  phase.value = 'waiting'
  activeButton.value = null
  setTimeout(() => { if (lastTime.value === cfg.value.timeout) lastTime.value = null }, 850)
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
    }, cfg.value.timeout)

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
    recordMiss()
    resolve()
    return
  }

  const rt = Date.now() - flashStart
  results.value.push(rt)
  lastTime.value = rt
  phase.value = 'waiting'
  activeButton.value = null

  setTimeout(() => { if (lastTime.value === rt) lastTime.value = null }, 850)
  resolve()
}

function onKeyDown(e: KeyboardEvent) {
  const idx = KEY_MAP[e.key.toLowerCase()]
  if (idx === undefined) return
  e.preventDefault()
  onButtonTap(idx)
}

async function runGame() {
  const c     = cfg.value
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

// ── End / replay ───────────────────────────────────────────────────────────

function endGame() {
  phase.value = 'done'

  const taps   = results.value.filter(r => r < cfg.value.timeout)
  const tapAvg = taps.length > 0
    ? Math.round(taps.reduce((a, b) => a + b, 0) / taps.length)
    : -1

  const avg = results.value.reduce((a, b) => a + b, 0) / results.value.length
  const t   = THRESHOLDS[(props.difficulty as DiffKey) in THRESHOLDS
    ? (props.difficulty as DiffKey)
    : 'medium'
  ]
  currentLevel.value  = avg <= t.high ? 'high' : avg <= t.medium ? 'medium' : 'low'
  currentTapAvg.value = tapAvg
  runCount.value++

  if (tapAvg > 0) {
    isNewBest.value = bestAvgMs.value !== null && tapAvg < bestAvgMs.value
    if (bestAvgMs.value === null || tapAvg < bestAvgMs.value) {
      bestAvgMs.value = tapAvg
    }
  }
}

function finish() {
  const finalMs = bestAvgMs.value ?? currentTapAvg.value
  const t = THRESHOLDS[(props.difficulty as DiffKey) in THRESHOLDS
    ? (props.difficulty as DiffKey)
    : 'medium'
  ]
  const level = finalMs > 0
    ? (finalMs <= t.high ? 'high' : finalMs <= t.medium ? 'medium' : 'low')
    : 'low'
  emit('complete', level, finalMs)
}

async function replay() {
  results.value        = []
  ringsPerButton.value = [[], [], [], []]
  activeButton.value   = null
  lastTime.value       = null
  totalFlashes.value   = 0
  cancelled            = false
  phase.value          = 'ready'

  await runGame()
}

// ── Lifecycle ──────────────────────────────────────────────────────────────

function cleanup() {
  cancelled = true
  stopRings()
  pendingResolve?.()
  pendingResolve = null
}

onMounted(() => {
  runGame()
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

/* ── Cell ────────────────────────────────────────────────────────────── */
.rg-cell {
  position: relative;
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: none;
  border: none;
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
  background: #c0392b;
  transition: background 0.08s ease, box-shadow 0.08s ease;
  position: relative;
  z-index: 2;
  pointer-events: none;
}

.rg-circle--go {
  background: #22c55e;
  box-shadow: 0 0 24px 4px rgba(34, 197, 94, 0.35);
}

.rg-circle--done {
  background: var(--border);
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
  opacity: 0.35;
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

/* ── Reaction time flash ─────────────────────────────────────────────── */
.rg-rt {
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  color: var(--text-dim);
  white-space: nowrap;
  min-height: 1em;
}

.rt-enter-active { transition: opacity 0.15s ease; }
.rt-leave-active { transition: opacity 0.4s ease; }
.rt-enter-from,
.rt-leave-to     { opacity: 0; }

/* ── Pips ────────────────────────────────────────────────────────────── */
.rg-pips {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
  justify-content: center;
  max-width: 260px;
}

.rg-pip {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--border);
  transition: background 0.3s ease;
}

.rg-pip--done {
  background: var(--text-dim);
}

/* ── Done overlay ────────────────────────────────────────────────────── */
.rg-done {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
}

.rg-done-score {
  display: flex;
  gap: 0.9rem;
  align-items: baseline;
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  color: var(--text-dim);
}

.rg-done-best {
  font-size: 0.58rem;
  opacity: 0.65;
}

.rg-done-actions {
  display: flex;
  gap: 0.5rem;
}

.rg-btn {
  background: none;
  border: 1px solid var(--border);
  color: var(--text-dim);
  font-family: inherit;
  font-size: 0.62rem;
  letter-spacing: 0.1em;
  padding: 0.32rem 0.75rem;
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;
}

.rg-btn:hover {
  border-color: var(--text-dim);
  color: var(--text);
}

.rg-btn:focus-visible {
  outline: 2px solid var(--amber);
  outline-offset: 3px;
  border-radius: 2px;
}

.rg-btn--primary {
  border-color: var(--text-dim);
  color: var(--text);
}

.rg-btn--primary:hover {
  border-color: #22c55e;
  color: #22c55e;
}

/* ── Fade-up transition ──────────────────────────────────────────────── */
.fade-up-enter-active { transition: opacity 0.4s ease, transform 0.4s ease; }
.fade-up-enter-from   { opacity: 0; transform: translateY(6px); }

/* ── Hint ────────────────────────────────────────────────────────────── */
.rg-hint {
  font-size: 0.65rem;
  letter-spacing: 0.1em;
  color: var(--text-dim);
  min-height: 1em;
}

.rg-keys-hint {
  font-size: 0.52rem;
  letter-spacing: 0.12em;
  color: var(--text-dim);
  opacity: 0.4;
}

@media (pointer: coarse) {
  .rg-key,
  .rg-keys-hint {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rg-ring { animation: none; opacity: 0; }
}
</style>
