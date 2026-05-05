<template>
  <div class="maze">

    <Transition name="room" mode="out-in">
      <div :key="currentNode" class="maze-room" aria-live="polite" aria-atomic="true">
        <p v-for="(line, i) in node.desc" :key="i" class="maze-line">{{ line }}</p>
      </div>
    </Transition>

    <div class="maze-nav">
      <button
        class="maze-btn maze-btn--fwd"
        :disabled="!node.exits.forward"
        @click="move('forward')"
      >↑ forward</button>

      <button
        class="maze-btn maze-btn--lft"
        :disabled="!node.exits.left"
        @click="move('left')"
      >← left</button>

      <button
        class="maze-btn maze-btn--rgt"
        :disabled="!node.exits.right"
        @click="move('right')"
      >→ right</button>

      <button
        class="maze-btn maze-btn--bck"
        :disabled="!node.exits.back"
        @click="move('back')"
      >↓ back</button>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const emit = defineEmits<{ complete: [deadEnds: number, totalMoves: number] }>()

// ── Maze data ──────────────────────────────────────────────────────────────

interface MazeNode {
  desc: string[]
  exits: { forward?: string; left?: string; right?: string; back?: string }
  isDeadEnd?: boolean
}

const MAZE: Record<string, MazeNode> = {
  start: {
    desc: ['narrow passage.', 'two ways out.'],
    exits: { forward: 'hall1', left: 'dead1' },
  },
  dead1: {
    desc: ['dead end.', 'nothing useful here.'],
    exits: { right: 'start' },
    isDeadEnd: true,
  },
  hall1: {
    desc: ['the corridor opens.', 'three ways from here.'],
    exits: { forward: 'hall2', right: 'dead2', back: 'start' },
  },
  dead2: {
    desc: ['blocked.', 'no way through.'],
    exits: { left: 'hall1' },
    isDeadEnd: true,
  },
  hall2: {
    desc: ['the path bends.', 'two options.'],
    exits: { left: 'junction', back: 'hall1' },
  },
  junction: {
    desc: ['three-way junction.', 'one of these is right.'],
    exits: { forward: 'dead3', right: 'hall3', back: 'hall2' },
  },
  dead3: {
    desc: ["it won't open.", 'not this way.'],
    exits: { back: 'junction' },
    isDeadEnd: true,
  },
  hall3: {
    desc: ['something shifts in the air.', "you're close."],
    exits: { forward: '__exit__', back: 'junction' },
  },
}

// ── State ──────────────────────────────────────────────────────────────────

const currentNode = ref('start')
const deadEnds    = ref(0)
const totalMoves  = ref(0)

const node = computed(() => MAZE[currentNode.value])

// ── Navigation ─────────────────────────────────────────────────────────────

function move(dir: 'forward' | 'left' | 'right' | 'back') {
  const dest = node.value.exits[dir]
  if (!dest) return

  totalMoves.value++

  if (dest === '__exit__') {
    emit('complete', deadEnds.value, totalMoves.value)
    return
  }

  currentNode.value = dest

  if (MAZE[dest]?.isDeadEnd) {
    deadEnds.value++
  }
}
</script>

<style scoped>
.maze {
  padding: 1.5rem 0 1rem;
}

/* ── Room description ─────────────────────────────────────────────────────── */
.maze-room {
  min-height: 3.2rem;
  margin-bottom: 1.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid var(--border);
}

.maze-line {
  font-size: 0.82rem;
  letter-spacing: 0.02em;
  color: var(--text-dim);
  margin: 0 0 0.25rem;
  line-height: 1.5;
}

/* ── Compass nav ──────────────────────────────────────────────────────────── */
.maze-nav {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  grid-template-areas:
    '.   fwd .'
    'lft .   rgt'
    '.   bck .';
  gap: 0.3rem;
  max-width: 240px;
}

.maze-btn--fwd { grid-area: fwd; }
.maze-btn--lft { grid-area: lft; }
.maze-btn--rgt { grid-area: rgt; }
.maze-btn--bck { grid-area: bck; }

.maze-btn {
  background: transparent;
  border: none;
  color: var(--text);
  font-family: var(--font);
  font-size: 0.78rem;
  padding: 0.45rem 0.5rem;
  text-align: center;
  cursor: pointer;
  letter-spacing: 0.04em;
  transition: color 0.15s;
  white-space: nowrap;
}

.maze-btn:hover:not(:disabled) {
  color: var(--text-hi);
}

.maze-btn:disabled {
  opacity: 0.2;
  cursor: not-allowed;
}

.maze-btn:focus-visible {
  outline: 2px solid var(--amber);
  outline-offset: 3px;
  border-radius: 2px;
}

/* ── Room transition ──────────────────────────────────────────────────────── */
.room-enter-active,
.room-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.room-enter-from {
  opacity: 0;
  transform: translateX(6px);
}
.room-leave-to {
  opacity: 0;
  transform: translateX(-6px);
}
</style>
