<template>
  <div class="shell">
    <PortfolioTopbar />
    <main class="page page--wide">
      <template v-if="!game">
        <SectionHead
          label="procrastinate"
          title="Procrastinate a little."
          lede="This is what I do when procrastinating. Pick a game and play it as often as you like. If you find a bug, I’d be glad to hear about it."
        />
        <ul class="library section-body">
          <li v-for="g in GAMES" :key="g.id">
            <router-link :to="{ query: { game: g.id } }" class="game board">
              <span :class="['cover', `cover--${g.id}`]" aria-hidden="true">
                <template v-if="g.id === 'reaction'"><i /><i /><i /><i /></template>
                <template v-else-if="g.id === 'maze'"><i /><i /><i /></template>
                <template v-else-if="g.id === 'balance'"><i /><i /></template>
                <template v-else>$1M</template>
              </span>
              <span class="game__body">
                <strong>{{ g.name }}</strong>
                <span>{{ g.blurb }}</span>
                <em>play →</em>
              </span>
            </router-link>
          </li>
        </ul>
      </template>

      <section v-else :key="round" class="stage">
        <header class="stage__head">
          <router-link :to="{ query: {} }" class="stage__back">← all games</router-link>
          <h1 class="stage__name">{{ game.name }}</h1>
        </header>

        <ReactionGame v-if="game.id === 'reaction'" @again="restart" />

        <MarbleMaze
          v-else-if="game.id === 'maze' && !result"
          @complete="onMaze"
          @quit="router.push({ query: {} })"
        />

        <QuizGame v-else-if="game.id === 'million'" @again="restart" />

        <BalanceGame v-else-if="game.id === 'balance'" @again="restart" />

        <div v-if="result" class="panel">
          <p class="panel__ask">{{ result[0] }}</p>
          <p v-for="line in result.slice(1)" :key="line" class="panel__note">{{ line }}</p>
          <div class="row">
            <button class="button button--solid" @click="restart">play again</button>
            <router-link :to="{ query: {} }" class="button">all games</router-link>
          </div>
        </div>
      </section>
    </main>
    <PortfolioFooter />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PortfolioTopbar from '@/components/PortfolioTopbar.vue'
import PortfolioFooter from '@/components/PortfolioFooter.vue'
import SectionHead from '@/components/SectionHead.vue'
import ReactionGame from '@/components/ReactionGame.vue'
import MarbleMaze from '@/components/MarbleMaze.vue'
import QuizGame from '@/components/QuizGame.vue'
import BalanceGame from '@/components/BalanceGame.vue'

const GAMES = [
  { id: 'reaction', name: 'Reaction test', blurb: 'A light turns green. How fast can you hit it?' },
  { id: 'maze', name: 'Marble maze', blurb: 'Tilt the board, dodge the holes, don’t wake the snatcher. 1000 points, less 100 for each slip.' },
  { id: 'million', name: 'Million dollar question', blurb: 'You’ve just won a million. Ten questions about what you’d really do with it.' },
  { id: 'balance', name: 'Knife edge', blurb: 'A plank, a pointed rail and no end in sight. How far can you get?' },
]

const route = useRoute()
const router = useRouter()

// the open game lives in the address, so the browser's back button returns to the library
const game = computed(() => GAMES.find(g => g.id === route.query.game))

const round = ref(0)
const result = ref<string[]>()

function restart() {
  round.value++
  result.value = undefined
}
watch(() => route.query.game, restart)

onMounted(() => document.body.classList.add('dark'))
onUnmounted(() => document.body.classList.remove('dark'))

function onMaze(points: number, falls: number, snatched: number, seconds: number) {
  result.value = [
    `Score: ${points} out of 1000.`,
    `You made it in ${seconds} seconds. Falls: ${falls}. Snatched: ${snatched}.`,
  ]
}
</script>

<style scoped>
.library {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1.75rem;
}

.library li { display: flex; }

.game {
  width: 100%;
  display: flex;
  flex-direction: column;
  background: var(--bg-panel);
  border: 1px solid var(--border);
}

.cover {
  height: 9rem;
  border-radius: 9px 9px 0 0;
  overflow: hidden;
  position: relative;
  background: #18231c;
}

/* four lights, one of them green */
.cover--reaction {
  display: grid;
  grid-template: repeat(2, 2.6rem) / repeat(2, 2.6rem);
  place-content: center;
  gap: 0.8rem;
}
.cover--reaction i { border-radius: 50%; background: color-mix(in srgb, var(--amber) 32%, var(--bg)); }
.cover--reaction i:nth-child(1) { background: #22c55e; box-shadow: 0 0 20px 4px rgb(34 197 94 / .45); }
/* the same W A S D shape as the game */
@media (pointer: fine) {
  .cover--reaction { grid-template-columns: repeat(3, 2.6rem); }
  .cover--reaction i:first-child { grid-column: 2; }
}

/* two walls and a marble */
.cover--maze i { position: absolute; border-radius: 1rem; background: #5aa372; }
.cover--maze i:nth-child(1) { left: 22%; top: -1rem; width: 0.9rem; height: 6.5rem; }
.cover--maze i:nth-child(2) { right: 24%; bottom: -1rem; width: 0.9rem; height: 6.5rem; }
.cover--maze i:nth-child(3) {
  left: calc(50% - 1.1rem);
  top: calc(50% - 1.1rem);
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 50%;
  background: radial-gradient(circle at 34% 30%, #fff 0 7%, #3f7a60 30%, #0c1a14);
}

/* a plank tipping on the point of the rail */
.cover--balance i { position: absolute; left: 50%; }
.cover--balance i:nth-child(1) {
  top: calc(55% - 0.6rem);
  width: 70%;
  height: 0.6rem;
  border-radius: 2px;
  background: #e8f0ea;
  transform: translateX(-50%) rotate(-7deg);
  transform-origin: bottom;
}
.cover--balance i:nth-child(2) {
  top: 55%;
  bottom: 0;
  width: 4.5rem;
  translate: -50%;
  background: #5aa372;
  clip-path: polygon(50% 0, 100% 100%, 0 100%);
}

.cover--million {
  display: grid;
  place-items: center;
  font: 500 2.6rem var(--font-mono);
  color: #93d9ae;
}

.game__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.1rem 1.2rem 1.2rem;
}
.game__body strong { font-weight: 500; color: var(--text-hi); }
.game__body > span { font-size: 0.85rem; line-height: 1.6; color: var(--text-mid); }
.game__body em {
  margin-top: auto;
  font: normal 0.72rem var(--font-mono);
  color: var(--amber);
}

.stage {
  padding: 1.5rem 0 4rem;
  width: 100%;
  max-width: var(--max-w);
  margin: 0 auto;
}

.stage__head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}
.stage__back { font: 0.72rem var(--font-mono); color: var(--amber); }
.stage__name { font-size: 1.3rem; font-weight: 300; color: var(--text-hi); }
</style>

<!-- shared with QuizGame -->
<style>
.stage .panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  padding: 2rem 1rem;
  text-align: center;
}
.stage .panel__ask { font-size: 1.2rem; line-height: 1.5; color: var(--text-hi); text-wrap: balance; }
.stage .panel__note { font-size: 0.9rem; line-height: 1.6; color: var(--text-mid); }
.stage .row { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem; margin-top: 0.5rem; }
.stage .button {
  font: 0.75rem/1.5 var(--font-mono);
  letter-spacing: 0.06em;
  padding: 0.7rem 1.1rem;
  color: var(--text-hi);
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  cursor: pointer;
}
.stage .button--solid,
.stage .button--solid:hover { background: var(--amber); border-color: var(--amber); color: var(--bg); }
</style>
