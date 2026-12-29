<template>
  <div class="game-shell">
  <PortfolioTopbar />
  <div class="game" @keydown="onKeyDown" tabindex="0" ref="gameEl">

    <p v-if="!isMarbleGame" class="tagline">procrastinate a little. this is what i do when procrastinating.</p>
    <p v-if="gameName" class="game-name">{{ gameName }}</p>

    <main class="terminal" ref="scrollEl">
      <div class="messages" :class="{ 'messages--maze': isMarbleGame }">
        <!-- the maze takes the whole screen, so the chat steps aside -->
        <TerminalMessage
          v-show="!isMarbleGame"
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
        <MarbleMaze
          v-else-if="isMarbleGame"
          @complete="onMarbleComplete"
          @quit="goTo('intro')"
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import type { Choice } from '@/types/game'
import { useGame } from '@/composables/useGame'
import { useProfile } from '@/composables/useProfile'
import TerminalMessage from '@/components/TerminalMessage.vue'
import ChoicePanel from '@/components/ChoicePanel.vue'
import ReactionGame from '@/components/ReactionGame.vue'
import MarbleMaze from '@/components/MarbleMaze.vue'
import TextInput from '@/components/TextInput.vue'
import PortfolioTopbar from '@/components/PortfolioTopbar.vue'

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
const isMarbleGame = computed(() => state.currentScene === 'marble_game')

// which game the current scene belongs to, shown as a label above it
const GAMES: [RegExp, string][] = [
  [/^red/, 'reaction test'],
  [/^green/, 'million dollar question'],
  [/^marble/, 'marble maze'],
]
const gameName = computed(() => GAMES.find(([re]) => re.test(state.currentScene))?.[1])

function onMarbleComplete(points: number, falls: number, snatched: number, seconds: number) {
  completeGame('marble_win', {
    marble_points: String(points),
    marble_falls: String(falls),
    marble_snatched: String(snatched),
    marble_seconds: String(seconds),
  })
}

function onReactionGameComplete(level: string, tapAvgMs: number) {
  completeGame('red_win', {
    confidence_demonstrated: level,
    confidence_demonstrated_ms: String(tapAvgMs),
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

onUnmounted(() => document.body.classList.remove('terminal-mode'))

onMounted(async () => {
  document.body.classList.add('terminal-mode')
  gameEl.value?.focus()
  await startGame()
})
</script>

<style scoped>
.game-shell {
  height: 100dvh;
  display: flex;
  flex-direction: column;
}

.game {
  flex: 1;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  max-width: 660px;
  margin: 0 auto;
  outline: none;
}

.tagline {
  padding: 1rem 0 0.75rem;
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  color: var(--text-dim);
}

.game-name {
  align-self: flex-start;
  margin: 0.5rem 0;
  padding: 0.35rem 0.7rem;
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  color: var(--amber);
  border: 1px solid var(--border-strong);
  border-radius: 6px;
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
  padding: 2rem 0.75rem 3rem; /* room for cards to lift and tip */
}

.messages--maze {
  margin-block: auto;
  padding-block: 0.5rem;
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
