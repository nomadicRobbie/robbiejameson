<template>
  <div class="game" @keydown="onKeyDown" tabindex="0" ref="gameEl">

    <header class="topbar">
      <TopbarName />
      <AppNav />
      <span class="topbar__status">
        <span v-if="state.score !== 0" class="topbar__score">{{ state.score }}</span>
        <span class="status-dot" :class="{ idle: !isTyping }">
          <span class="sr-only">{{ isTyping ? 'active' : 'idle' }}</span>
        </span>
      </span>
    </header>

    <main class="terminal" ref="scrollEl">
      <div class="messages">
        <TerminalMessage
          v-for="message in state.history"
          :key="message.id"
          :message="message"
        />

        <div v-if="isTyping" class="cursor-blink">█</div>

        <TextInput
          :visible="!!awaitingInput"
          :prompt="awaitingInput?.question ?? ''"
          placeholder="Type your answer..."
          @submit="submitTextAnswer"
          @skip="handleSkip"
        />

        <ReactionGame
          v-if="isReactionGame"
          :difficulty="difficulty"
          @complete="onReactionGameComplete"
        />
        <MazeGame
          v-else-if="isMazeGame"
          @complete="onMazeComplete"
        />
        <ChoicePanel
          v-else
          :choices="!awaitingInput ? choices : []"
          @select="handleChoice"
        />
      </div>
    </main>

    <footer class="footer">
      <span>Dunedin, NZ</span>
    </footer>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import type { Choice } from '@/types/game'
import { useGame } from '@/composables/useGame'
import { useProfile } from '@/composables/useProfile'
import TerminalMessage from '@/components/TerminalMessage.vue'
import ChoicePanel from '@/components/ChoicePanel.vue'
import ReactionGame from '@/components/ReactionGame.vue'
import MazeGame from '@/components/MazeGame.vue'
import TextInput from '@/components/TextInput.vue'
import AppNav from '@/components/AppNav.vue'
import TopbarName from '@/components/TopbarName.vue'

const {
  state,
  choices,
  isTyping,
  awaitingInput,
  startGame,
  handleChoice,
  submitTextAnswer,
  handleKonami,
  completeGame,
  goTo,
} = useGame()

const { traits } = useProfile()
const difficulty = computed(() => traits['red_difficulty'] ?? 'medium')
const isReactionGame = computed(() => state.currentScene === 'red_game')
const isMazeGame = computed(() => state.currentScene === 'blue_game')

function onReactionGameComplete(level: string, tapAvgMs: number) {
  completeGame('red_win', {
    confidence_demonstrated: level,
    confidence_demonstrated_ms: String(tapAvgMs),
  })
}

function onMazeComplete(deadEnds: number, totalMoves: number) {
  completeGame('blue_win', {
    blue_maze_result: deadEnds <= 1 ? 'clean' : 'explorer',
    blue_maze_dead_ends: String(deadEnds),
    blue_maze_moves: String(totalMoves),
  })
}

const scrollEl = ref<HTMLElement | null>(null)
const gameEl = ref<HTMLElement | null>(null)

function scrollToBottom() {
  if (scrollEl.value) {
    scrollEl.value.scrollTop = scrollEl.value.scrollHeight
  }
}

watch(
  [() => state.history.length, choices, () => state.currentScene],
  async () => {
    await nextTick()
    scrollToBottom()
  },
)

function handleSkip() {
  goTo('menu')
}

function onKeyDown(e: KeyboardEvent) {
  handleKonami(e.keyCode)
}

onMounted(async () => {
  gameEl.value?.focus()
  await startGame()
})
</script>

<style scoped>
.game {
  height: 100vh;
  display: flex;
  flex-direction: column;
  max-width: 660px;
  margin: 0 auto;
  outline: none;
}

/* ── Topbar ─────────────────────────────────────── */
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  background: var(--bg);
  z-index: 10;
}

.topbar__status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.topbar__score {
  font-size: 0.65rem;
  letter-spacing: 0.1em;
  color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}

.status-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--border);
  transition: background 0.4s;
}

.status-dot.idle {
  background: var(--amber);
}

/* ── Terminal ────────────────────────────────────── */
.terminal {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.terminal::-webkit-scrollbar {
  display: none;
}

.messages {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  margin-top: auto;
  flex-shrink: 0;
  padding: 2rem 0 3rem;
}

/* ── Cursor ──────────────────────────────────────── */
.cursor-blink {
  font-size: 0.8rem;
  color: var(--text-dim);
  animation: blink 0.9s step-end infinite;
  padding: 0.1rem 0;
}

/* ── Footer ──────────────────────────────────────── */
.footer {
  position: sticky;
  bottom: 0;
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-top: 1px solid var(--border);
  background: var(--bg);
  font-size: 0.65rem;
  letter-spacing: 0.08em;
  color: var(--text-dim);
}

@media (max-width: 720px) {
  .game {
    padding: 0 1.25rem;
  }
}
</style>
