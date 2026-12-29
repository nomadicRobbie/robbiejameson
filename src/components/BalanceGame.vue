<template>
  <div class="bg">
    <p v-if="phase === 'intro'" class="panel__note">{{ help }}</p>
    <p v-else class="bg__score">
      {{ metres }}<small>m</small>
      <span class="bg__dial">{{ kmh }} km/h · {{ g }} g</span>
    </p>

    <!-- hold either side to roll the marble that way -->
    <canvas
      ref="canvas"
      class="bg__view"
      role="application"
      aria-label="Knife edge. Left and right arrow keys roll the marble along the plank. Space jumps."
      @pointerdown="onPointer"
      @pointermove="onPointer"
      @pointerup="lift"
      @pointercancel="lift"
      @pointerleave="lift"
    />

    <!-- on press, not on release: the timing matters -->
    <button v-if="phase === 'playing'" class="button bg__jump" @pointerdown.prevent="hop" @click="$event.detail || hop()">jump</button>

    <!-- phones only: iOS will not share the sensor until a tap asks for it -->
    <button v-if="canSense && phase !== 'done'" class="button" @click="useSensor">
      {{ sensing ? 'recentre' : 'use phone tilt' }}
    </button>

    <button v-if="phase === 'intro'" class="button button--solid" @click="start">go</button>

    <div v-else-if="phase === 'done'" class="panel">
      <div role="status">
        <p class="panel__ask">You made it {{ metres }} metres.</p>
        <p class="panel__note">{{ ENDINGS[lost!] }}</p>
        <p class="panel__note">{{ metres >= best ? 'That’s your best yet.' : `Your best: ${best} metres.` }}</p>
      </div>
      <div class="row">
        <button class="button button--solid" @click="emit('again')">play again</button>
        <router-link :to="{ query: {} }" class="button">all games</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { newRun, newTrack, step, speedAt, gForce, PHYS, type Run } from '@/knifeEdge'
import { screenTilt, toTilt } from '@/marbleMaze'

const emit = defineEmits<{ again: [] }>()

const canvas = ref<HTMLCanvasElement>()
const phase = ref<'intro' | 'playing' | 'falling' | 'done'>('intro')
const metres = ref(0)
const lost = ref<NonNullable<Run['over']>>()
const ENDINGS = { weight: 'Your marble rolled off.', plank: 'The plank slid off.', jump: 'You missed the jump.' }
const kmh = ref(0)
const g = ref('1.0')
const best = ref(Number(localStorage.getItem('knife-edge-best')) || 0)

const touch = matchMedia('(pointer: coarse)').matches
const canSense = touch && 'DeviceOrientationEvent' in window
const sensing = ref(false)
const problem = ref('')
const help = computed(() => problem.value ||
  (touch ? 'Hold the left or right of the picture to roll the marble along the plank. Tap jump on the gold stretch.'
    : 'Left and right arrows (or A and D) roll the marble along the plank. Press space on the gold stretch to jump.'))

const track = newTrack()
const run = newRun()

// ── Input ──────────────────────────────────────────────────────────────────

const held = new Set<string>()
const SIDES: Record<string, number> = { arrowleft: -1, a: -1, arrowright: 1, d: 1 }
let pointer = 0
let tilt = 0
let jump = false // waits for the next physics tick
const hop = () => { jump = true }
const JUMP_KEYS = [' ', 'arrowup', 'w']

function onKey(e: KeyboardEvent) {
  const key = e.key.toLowerCase()
  if (JUMP_KEYS.includes(key)) {
    if (phase.value === 'done') return
    e.preventDefault()
    if (e.type === 'keydown' && !e.repeat) {
      if (phase.value === 'intro') start()
      else hop()
    }
    return
  }
  if (!SIDES[key]) return
  e.preventDefault()
  if (e.type === 'keyup') return void held.delete(key)
  held.add(key)
  start()
}

function onPointer(e: PointerEvent) {
  if (e.type === 'pointermove' && !e.buttons) return
  const r = canvas.value!.getBoundingClientRect()
  pointer = e.clientX - r.left < r.width / 2 ? -1 : 1
}
const lift = () => { pointer = 0 }

const lean = () =>
  Math.max(-1, Math.min(1, [...held].reduce((sum, k) => sum + SIDES[k], 0) + pointer)) || tilt

let rest: { x: number; angle: number } | null = null

function onOrientation(e: DeviceOrientationEvent) {
  if (e.beta === null || e.gamma === null) return
  const angle = screen.orientation?.angle ?? 0
  const now = screenTilt(e.beta, e.gamma, angle)
  if (rest?.angle !== angle) rest = { x: now.x, angle }
  sensing.value = true
  problem.value = ''
  tilt = toTilt(now.x, rest.x)
}

async function useSensor() {
  rest = null
  const api = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }
  if (api.requestPermission && (await api.requestPermission().catch(() => 'denied')) !== 'granted') {
    problem.value = 'Tilt access was refused. Hold the sides of the picture instead.'
    return
  }
  window.addEventListener('deviceorientation', onOrientation)
}

// ── Drawing ────────────────────────────────────────────────────────────────

// the rail's cross-section, left foot to right foot, rounded over the top, with a shade for each face
const PROFILE: [number, number][] = [
  [-1.2, -2.2], [-0.4, -0.66], [-0.24, -0.28], [-0.11, -0.07], [0, 0],
  [0.11, -0.07], [0.24, -0.28], [0.4, -0.66], [1.2, -2.2],
]
const SHADES = [29, 34, 40, 47, 59, 55, 50, 46]
// how far back from a break each point of the cross-section snapped off, in metres
const TEETH = [0.2, 1.5, 0.4, 1.7, 0.7, 0, 1.3, 0.3, 1.1]
const FALL = 3.8   // seconds spent watching it go
const SLOW = 0.55  // and in slow motion
const HALF = 5     // half the plank
const BALL = 0.75  // the marble's radius
const DISC = 8     // a turntable's radius, a whole number of rail steps
const VIEW = 260
const HORIZON = 0.07 // of the picture's height
const DROP = 0.2     // radians the rail always falls away by; hills only steepen or ease it
const CAM = { y: 7.2, z: -10 }

type P = [number, number, number]

// one soft cloud in the site's greens, painted once and stamped many times
function puff(rgb: string) {
  const el = document.createElement('canvas')
  el.width = 256
  el.height = 128
  const g = el.getContext('2d')!
  for (const [x, y, r] of [[64, 82, 44], [104, 62, 56], [152, 58, 52], [192, 80, 44], [128, 84, 44]]) {
    const soft = g.createRadialGradient(x, y, 0, x, y, r)
    soft.addColorStop(0, `rgb(${rgb} / .7)`)
    soft.addColorStop(0.6, `rgb(${rgb} / .35)`)
    soft.addColorStop(1, `rgb(${rgb} / 0)`)
    g.fillStyle = soft
    g.fillRect(0, 0, 256, 128)
  }
  return el
}
const LIT = puff('111 191 143')
const SHADE = puff('50 108 84')

const spread = (i: number, step: number) => (i * step) % 1 // scattered, but the same every frame
const wrap = (n: number, size: number) => ((n % size) + size) % size

// the cloud sea below, a long way off: near is 0 at the horizon and 1 closest, far ones first
const SEA = Array.from({ length: 70 }, (_, i) => ({ x: spread(i, 0.618), near: i / 70 }))
let heading = 0 // turns the sky as the rail turns
let drawn = 0   // distance at the last frame

let panX = 0 // the camera following a fall
let panY = 0

function draw(fallen: number) {
  const t = fallen * SLOW
  const el = canvas.value!
  const w = el.clientWidth
  const h = el.clientHeight
  const dpr = devicePixelRatio || 1
  if (el.width !== Math.round(w * dpr)) {
    el.width = Math.round(w * dpr)
    el.height = Math.round(h * dpr)
  }
  const g = el.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)

  const here = track(run.d)
  const f = Math.min(w, h * 1.5) * 0.62
  const project = ([x, y, z]: P) => {
    const depth = z - CAM.z
    return [w / 2 + (f * x) / depth, h * HORIZON - (f * (y - CAM.y)) / depth] as const
  }
  const shape = (fill: string | CanvasGradient, ...points: P[]) => {
    g.beginPath()
    for (const p of points) g.lineTo(...project(p))
    g.closePath()
    g.fillStyle = fill
    g.fill()
  }
  // the same, with its corners rounded off
  const soft = (fill: string | CanvasGradient, radius: number, ...points: P[]) => {
    const flat = points.map(project)
    g.beginPath()
    for (const [i, [cx, cy]] of flat.entries()) {
      const r = (f * radius) / (points[i][2] - CAM.z)
      const toward = ([nx, ny]: readonly [number, number]) => {
        const part = Math.min(0.5, r / (Math.hypot(nx - cx, ny - cy) || 1))
        return [cx + (nx - cx) * part, cy + (ny - cy) * part] as const
      }
      g.lineTo(...toward(flat[(i + flat.length - 1) % flat.length]))
      g.quadraticCurveTo(cx, cy, ...toward(flat[(i + 1) % flat.length]))
    }
    g.closePath()
    g.fillStyle = fill
    g.fill()
  }

  heading += here.curve * (run.d - drawn)
  drawn = run.d

  // everything from here moves with the camera
  g.save()
  g.translate(panX, panY)

  // sky and cloud sea, which turn the other way as the rail rolls
  const horizon = h * HORIZON
  const far = Math.hypot(w, h) // enough to cover the corners at any roll
  g.save()
  g.translate(w / 2, horizon)
  g.rotate(-here.roll)
  const sky = g.createLinearGradient(0, -h * 0.6, 0, h * 0.8)
  sky.addColorStop(0, '#0b120f')
  sky.addColorStop(0.43, '#24453a')
  sky.addColorStop(0.7, '#152a22')
  sky.addColorStop(1, '#0b120f')
  g.fillStyle = sky
  g.fillRect(-far * 3, -far * 3, far * 6, far * 6)

  const cloud = (sprite: HTMLCanvasElement, x: number, y: number, size: number, alpha: number) => {
    g.globalAlpha = alpha
    g.drawImage(sprite, x - size / 2, y - size / 4, size, size / 2)
  }
  // high, thin ones
  for (let i = 0; i < 12; i++) {
    const x = wrap(spread(i, 0.618) * far * 2 - heading * f, far * 2) - far
    cloud(SHADE, x, -h * (0.08 + spread(i, 0.414) * 0.3), w * (0.25 + spread(i, 0.73) * 0.3), 0.3)
  }
  // the sea never gets closer, so the rail alone shows the speed; it only swings with the corners
  for (const [i, c] of SEA.entries()) {
    const x = wrap(c.x * far * 2 - heading * f * (0.6 + c.near * 0.4), far * 2) - far
    cloud(i % 3 ? SHADE : LIT, x, h * (0.02 + c.near * c.near * 0.5), w * (0.1 + c.near * 0.22), 0.3 + c.near * 0.2)
  }
  // more below, only seen on the way down
  for (let i = 0; i < 40; i++) {
    const x = wrap(spread(i, 0.618) * far * 2 - heading * f, far * 2) - far
    cloud(i % 3 ? SHADE : LIT, x, h * (0.6 + spread(i, 0.414) * 1.6), w * (0.3 + spread(i, 0.73) * 0.3), 0.35)
  }
  g.restore()
  g.globalAlpha = 1

  // walk the rail outwards from under the plank, starting a little behind it. The rings sit at
  // fixed places along the track, so they glide towards you instead of shimmering
  const STEP = 2
  const first = Math.ceil((run.d - 9) / STEP) * STEP - run.d
  let x = 0, y = 0, z = 0, yaw = 0, pitch = 0, walked = 0
  const rings: { at: number; z: number; gap: boolean; cue: boolean; disc: number; points: P[] }[] = []
  for (let ahead = first; ahead <= VIEW; ahead += STEP) {
    if (ahead > 0) {
      const len = ahead - walked
      const mid = track(run.d + walked + len / 2)
      yaw += mid.curve * len
      pitch += mid.slope * len
      // level under the plank, then always downhill
      const fall = Math.min(1, ahead / 30) * (-DROP + 0.1 * Math.tanh(pitch * 4))
      x += Math.sin(yaw) * Math.cos(fall) * len
      y += Math.sin(fall) * len
      z += Math.cos(yaw) * Math.cos(fall) * len
      walked = ahead
    } else z = ahead
    const s = track(Math.max(0, run.d + ahead))
    const cos = Math.cos(s.roll - here.roll), sin = Math.sin(s.roll - here.roll)
    const points = PROFILE.map(([side, up]): P => {
      const across = side * cos + up * sin
      return [x + across * Math.cos(yaw), y - side * sin + up * cos, z - across * Math.sin(yaw)]
    })
    rings.push({ at: run.d + ahead, z, gap: s.gap, cue: s.cue, disc: s.disc, points })
  }

  // the far side of a break is sprung upwards, showing its torn face; it settles level as you reach it
  for (let i = 1; i < rings.length; i++) {
    if (!rings[i - 1].gap || rings[i].gap) continue
    const rise = 3.5 * Math.max(0, Math.min(1, (rings[i].at - run.d - 8) / 20))
    for (let j = i; j < rings.length && !rings[j].gap && (j - i) * STEP < 30; j++) {
      const up = rise * (1 - ((j - i) * STEP) / 30) ** 2
      rings[j].points = rings[j].points.map(([px, py, pz]): P => [px, py + up, pz])
    }
  }

  // where the rail is broken, tear both ends back into teeth. Only backwards from the gap,
  // so there is never more rail to be seen than there is to stand on
  const snapped = new Map<number, 'takeoff' | 'landing'>()
  for (let i = 1; i < rings.length; i++) {
    if (rings[i].gap === rings[i - 1].gap) continue
    const end = rings[i].gap ? 'takeoff' : 'landing'
    // the neighbouring ring on the solid side gives the direction of the rail
    const solid = rings[end === 'takeoff' ? i - 1 : i + 1]
    if (!solid) continue
    rings[i].points = rings[i].points.map((p, j) => p.map((n, k) => n + ((solid.points[j][k] - n) * TEETH[j]) / STEP) as P)
    snapped.set(i, end)
  }
  // the raw inside of the far end faces you; of the near one only the torn rim shows
  const tear = (i: number) => {
    const { points, z } = rings[i]
    g.beginPath()
    for (const p of points) g.lineTo(...project(p))
    if (snapped.get(i) === 'landing') {
      g.closePath()
      g.fillStyle = '#07100c'
      g.fill()
    }
    g.strokeStyle = '#f0b94a'
    g.lineWidth = Math.max(1.5, Math.min(4, 70 / (z - CAM.z)))
    g.lineJoin = 'miter'
    g.stroke()
  }

  // a turntable lying just under the ridge, its wedges turning the way it drags you
  const spinner = (i: number) => {
    const { points, at, disc } = rings[i]
    const [cx, cy, cz] = points[4]
    const [nx, ny, nz] = rings[i + 1].points[4]
    const along = Math.hypot(nx - cx, ny - cy, nz - cz) || 1
    const span = Math.hypot(...points[8].map((n, k) => n - points[0][k]))
    const rim = (turn: number): P => {
      const a = (Math.cos(turn) * DISC) / span
      const b = (Math.sin(turn) * DISC) / along
      const [x, y, z] = [cx, cy, cz].map((n, k) => n + (points[8][k] - points[0][k]) * a + (rings[i + 1].points[4][k] - n) * b)
      return [x, y - 0.4, Math.max(z, CAM.z + 3)] // never behind the camera
    }
    const phase = (run.d - at) * 0.09 * Math.sign(disc)
    for (let w = 0; w < 8; w++) {
      const from = phase + (w * Math.PI) / 4
      shape(w % 2 ? '#1d3a2b' : '#3f7a5a', [cx, cy - 0.4, Math.max(cz, CAM.z + 3)],
        ...[0, 1, 2, 3].map(k => rim(from + (k * Math.PI) / 12)))
    }
    g.beginPath()
    for (let k = 0; k <= 32; k++) g.lineTo(...project(rim((k * Math.PI) / 16)))
    g.strokeStyle = '#a9e3bf'
    g.lineWidth = Math.max(1, Math.min(3, 60 / (cz - CAM.z)))
    g.stroke()
  }

  // furthest first, so nearer rail covers it. A fall leaves it behind, so it clears the view
  const railShows = Math.max(0, 1 - fallen / 0.9)
  g.lineCap = 'round'
  for (let i = rings.length - 2; i >= 0; i--) {
    const a = rings[i], b = rings[i + 1]
    // one every 28 m, painted when its far edge is reached so the nearer rail lies on top
    const hub = i - DISC / STEP
    if (rings[hub]?.disc && Math.round(rings[hub].at / STEP) % 14 === 0) {
      g.globalAlpha = Math.max(0, Math.min(1, 2.2 * (1 - rings[hub].z / VIEW))) * railShows
      spinner(hub)
    }
    if (a.z <= CAM.z + 0.5) continue
    if (a.gap) {
      // bits of it still tumbling in the hole
      const n = Math.round(a.at / STEP)
      if (n % 2 === 0) {
        const [sx, sy, sz] = a.points[4]
        const cx = sx + ((n * 0.618) % 1) * 2.4 - 1.2, cy = sy - 0.6 - ((n * 0.414) % 1) * 2.4
        const corner = (k: number): P => [cx + Math.cos(n + k * 2.1) * 0.65, cy + Math.sin(n + k * 2.1) * 0.65, sz]
        g.globalAlpha = railShows
        shape(n % 4 ? '#4d8a66' : '#f0b94a', corner(0), corner(1), corner(2))
      }
      continue
    }
    const alpha = Math.max(0, Math.min(1, 2.2 * (1 - a.z / VIEW))) * railShows
    g.globalAlpha = alpha
    const wave = 3.5 * Math.sin((a.at * Math.PI) / 6) // soft bands, to show the speed
    for (const [j, shade] of SHADES.entries()) {
      const tone = a.cue ? `hsl(40 66% ${shade + 4}%)` : `hsl(143 31% ${shade + wave}%)`
      shape(tone, a.points[j], a.points[j + 1], b.points[j + 1], b.points[j])
      // a hairline of the same colour closes the seams between faces
      if (alpha === 1) {
        g.strokeStyle = tone
        g.lineWidth = 0.75
        g.stroke()
      }
    }
    g.strokeStyle = 'rgb(186 232 202 / .6)'
    g.lineWidth = Math.min(3, 30 / (a.z - CAM.z))
    g.beginPath()
    g.moveTo(...project(a.points[4]))
    g.lineTo(...project(b.points[4]))
    g.stroke()
    if (snapped.get(i) === 'landing') tear(i)
    if (snapped.get(i + 1) === 'takeoff') tear(i + 1)
    // the rail dives into cloud rather than stopping
    if (i === Math.floor(rings.length * 0.8)) {
      const [px, py] = project(a.points[4])
      for (const [dx, dy, size] of [[-0.12, 0.02, 0.3], [0.1, 0.03, 0.34], [0, -0.01, 0.26]]) {
        g.globalAlpha = 0.6 * railShows
        g.drawImage(LIT, px + (dx - size / 2) * w, py + (dy - size / 4) * w, size * w, (size * w) / 2)
      }
    }
  }

  // the plank, turned about the point of the rail
  const flown = run.air ? 1 - run.air / PHYS.airtime : 0

  // falling: a marble that rolls off goes first and the plank follows; otherwise they part as they drop
  const side = Math.sign(run.over === 'weight' ? run.at : run.angle) || 1
  const after = Math.max(0, t - (run.over === 'weight' ? 0.3 : 0))
  let slide = 0, sink = 0, angle = run.angle
  if (run.over === 'jump') {
    sink = 4 * after + 9 * after * after
    angle += side * 0.8 * after
  } else if (run.over) {
    slide = side * (1.5 * after + 4 * after * after) // along its own slope, off the rail
    sink = 8 * after * after
    angle += side * (0.6 * after + 1.4 * after * after)
  }
  const lift = 12 * flown * (1 - flown) - sink
  const cos = Math.cos(angle), sin = Math.sin(angle)
  const away = sink * 0.7 // shrinking into the distance as it goes
  const corner = (px: number, py: number, pz: number): P =>
    [(slide + px) * cos + py * sin, lift - (slide + px) * sin + py * cos, pz + away]
  g.globalAlpha = Math.max(0, Math.min(1, (FALL - fallen) / 0.9)) // lost into the cloud

  // a marble groove runs the length of it: lips at 0.6 high, dipping to 0.15 halfway back
  const END = HALF - 0.35
  const groove = (z: number) => 0.6 - 0.45 * Math.sin(Math.PI * Math.max(0, Math.min(1, (z - 0.35) / 1.3)))
  const strip = (fill: string, z1: number, z2: number) => {
    shape(fill, corner(-END, groove(z1), z1), corner(END, groove(z1), z1), corner(END, groove(z2), z2), corner(-END, groove(z2), z2))
    g.strokeStyle = fill
    g.lineWidth = 0.75
    g.stroke()
  }
  // the top, then the groove, far side first: in shadow at the back, catching the light towards the front
  soft('#a3b7aa', 0.45, corner(-HALF, 0.6, 0), corner(HALF, 0.6, 0), corner(HALF, 0.6, 2), corner(-HALF, 0.6, 2))
  const CUTS = [1.65, 1.43, 1.22, 1, 0.78, 0.57, 0.35]
  const TONES = ['#3f5348', '#526a5c', '#6d877a', '#8ba396', '#a9beb2', '#c2d3c9']
  for (let i = 0; i < 3; i++) strip(TONES[i], CUTS[i], CUTS[i + 1])

  // your marble; once falling it goes its own way
  const out = run.over === 'weight' ? Math.sign(run.at) * 1.5 * t : 0
  const [bx, by, bz] = corner(run.at * HALF + out, 0.15 + BALL, 1)
  // relative to the plank: a lost marble outruns it downwards, a lost plank leaves the marble behind
  const loose = run.over === 'weight' ? -(0.3 * t + 2.5 * t * t) : run.over ? sink * 0.3 : 0
  const [px, py] = project([bx, by + loose, bz])
  const r = (f * BALL) / (bz - CAM.z)
  const paint = () => {
    const shine = g.createRadialGradient(px - r * 0.35, py - r * 0.4, r * 0.05, px, py, r)
    shine.addColorStop(0, 'hsl(152 60% 88%)')
    shine.addColorStop(0.3, 'hsl(152 60% 52%)')
    shine.addColorStop(1, 'hsl(152 60% 16%)')
    g.fillStyle = shine
    g.beginPath()
    g.arc(px, py, r, 0, Math.PI * 2)
    g.fill()
    // the plank mirrored in its underside: it tips with the plank, but never rolls with the marble
    g.strokeStyle = 'rgb(224 240 230 / .45)'
    g.lineWidth = r * 0.14
    g.beginPath()
    g.ellipse(px, py, r * 0.74, r * 0.42, angle, Math.PI * 0.12, Math.PI * 0.88)
    g.stroke()
  }
  if (!run.over) paint()

  // the near side of the groove and the front of the plank hide the bottom of the marble
  for (let i = 3; i < 6; i++) strip(TONES[i], CUTS[i], CUTS[i + 1])
  strip('#b4c7bc', 0.35, 0.05)
  const face = g.createLinearGradient(...project(corner(0, 0.6, 0)), ...project(corner(0, 0, 0)))
  face.addColorStop(0, 'hsl(140 22% 95%)')
  face.addColorStop(1, 'hsl(140 18% 76%)')
  soft(face, 0.3, corner(-HALF, 0, 0), corner(HALF, 0, 0), corner(HALF, 0.62, 0), corner(-HALF, 0.62, 0))
  if (run.over) paint() // loose, so nothing is in front of it
  g.globalAlpha = 1
  g.restore()

  // ease the camera after whatever is falling; it takes effect next frame
  const [fx, fy] = project(corner(0, 0.3, 1))
  const eager = run.over ? 0.09 * Math.min(1, t / 0.5) : 0
  panX += (w / 2 - fx - panX) * eager
  panY += (h * 0.55 - fy - panY) * eager
}

// ── Loop ───────────────────────────────────────────────────────────────────

const TICK = 1 / 120
let frame = 0
let last = 0
let owed = 0
let fallen = 0

function tick(now: number) {
  const dt = Math.min((now - (last || now)) / 1000, 1 / 20) // a hidden tab does not count
  last = now
  if (phase.value === 'playing') {
    owed += dt
    while (owed >= TICK && !run.over) {
      step(run, track, lean(), jump, TICK)
      jump = false
      owed -= TICK
    }
    metres.value = Math.floor(run.d)
    const speed = speedAt(run.d)
    const force = gForce(track(run.d), speed)
    kmh.value = Math.round(speed * 3.6)
    g.value = Math.hypot(force.side, force.down).toFixed(1)
    if (run.over) {
      lost.value = run.over
      phase.value = 'falling'
    }
  } else if (phase.value === 'falling') {
    fallen = Math.min(FALL, fallen + dt)
    run.d += speedAt(run.d) * dt * Math.max(0, 1 - fallen / 1.5) // the ride coasts to a stop
    if (fallen === FALL) {
      phase.value = 'done'
      if (metres.value > best.value) {
        best.value = metres.value
        localStorage.setItem('knife-edge-best', String(best.value))
      }
    }
  }
  draw(fallen)
  frame = requestAnimationFrame(tick)
}

function start() {
  if (phase.value !== 'intro') return
  phase.value = 'playing'
  canvas.value!.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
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
  cancelAnimationFrame(frame)
})
</script>

<style scoped>
.bg {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  text-align: center;
  user-select: none;
  -webkit-user-select: none;
}
.bg__dial {
  display: block;
  font-size: 0.75rem;
  color: var(--text-mid);
}
.bg__jump {
  min-width: 10rem;
  touch-action: none;
}
.bg__view {
  width: 100%;
  height: min(32rem, 50vh);
  border: 1px solid var(--border);
  border-radius: 10px;
  touch-action: none;
  -webkit-touch-callout: none;
}
.bg__score {
  font: 500 2rem var(--font-mono);
  color: var(--amber);
}
.bg__score small {
  font-size: 0.75rem;
  margin-left: 0.3rem;
  color: var(--text-dim);
}
</style>
