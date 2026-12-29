<template>
  <div v-if="question" class="panel">
    <p class="step">question {{ picks.length + 1 }} of {{ QUESTIONS.length }}</p>
    <p v-if="reply" class="panel__note">{{ reply }}</p>
    <p class="panel__ask">{{ question.ask }}</p>

    <div class="answers">
      <button v-for="a in question.answers" :key="a[0]" class="button" @click="picks.push(a)">{{ a[0] }}</button>
    </div>
  </div>

  <div v-else class="panel">
    <p v-if="reply" class="panel__note">{{ reply }}</p>
    <p class="step">your million says you’re</p>
    <h2 class="title">{{ ENDINGS[mix[0].type].title }}</h2>
    <p v-if="mix[1].count" class="step">with a streak of {{ ENDINGS[mix[1].type].title }}</p>
    <p class="panel__ask">{{ ENDINGS[mix[0].type].about }}</p>
    <p class="watch">{{ ENDINGS[mix[0].type].watch }}</p>

    <ul class="mix" aria-label="Your mix">
      <li v-for="m in mix" :key="m.type">
        <span>{{ ENDINGS[m.type].title }}</span>
        <i :style="{ transform: `scaleX(${m.count / picks.length})` }" aria-hidden="true" />
        <span>{{ Math.round((m.count / picks.length) * 100) }}%</span>
      </li>
    </ul>

    <p class="takeaway">{{ ENDINGS[mix[0].type].takeaway }}</p>

    <div class="row">
      <button class="button button--solid" @click="emit('again')">play again</button>
      <router-link :to="{ query: {} }" class="button">all games</router-link>
    </div>

    <details class="story">
      <summary>see your answers</summary>
      <ol>
        <li v-for="(pick, i) in picks" :key="i">
          <span>{{ QUESTIONS[i].ask }}</span>
          <strong>{{ pick[0] }}</strong>
        </li>
      </ol>
    </details>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { QUESTIONS, ENDINGS, type Type } from '@/quiz'

const emit = defineEmits<{ again: [] }>()

const picks = ref<(typeof QUESTIONS)[number]['answers']>([])
const question = computed(() => QUESTIONS[picks.value.length])
const reply = computed(() => picks.value[picks.value.length - 1]?.[2])

// strongest first; a tie goes to the one you leaned to most recently
const mix = computed(() =>
  (Object.keys(ENDINGS) as Type[])
    .map(type => {
      const leans = picks.value.map(p => p[1])
      return { type, count: leans.filter(t => t === type).length, latest: leans.lastIndexOf(type) }
    })
    .sort((a, b) => b.count - a.count || b.latest - a.latest)
)
</script>

<style scoped>
.step {
  font: 0.68rem var(--font-mono);
  letter-spacing: 0.12em;
  color: var(--text-dim);
}
.title {
  font-size: clamp(2rem, 7vw, 2.8rem);
  font-weight: 300;
  color: var(--amber);
}
.watch {
  font-size: 0.85rem;
  color: var(--text-dim);
  max-width: 28rem;
}
.mix {
  list-style: none;
  width: min(20rem, 100%);
  margin: 0.5rem 0;
}
.mix li {
  display: grid;
  grid-template-columns: 8rem 1fr 2.5rem;
  align-items: center;
  gap: 0.6rem;
  padding: 0.25rem 0;
  font: 0.7rem var(--font-mono);
  color: var(--text-mid);
  text-align: left;
}
.mix i {
  height: 6px;
  border-radius: 3px;
  background: var(--amber);
  transform-origin: left;
}
.mix span:last-child { text-align: right; }
.story {
  width: min(28rem, 100%);
  margin-top: 0.75rem;
}
.story summary {
  cursor: pointer;
  font: 0.72rem var(--font-mono);
  color: var(--amber);
}
.story ol { list-style: none; }
.story li {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.7rem 0;
  border-bottom: 1px solid var(--border);
  font-size: 0.8rem;
  color: var(--text-dim);
}
.story strong {
  font-weight: 400;
  font-size: 0.9rem;
  color: var(--text);
}
.takeaway {
  width: min(28rem, 100%);
  padding: 1rem 1.2rem;
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--text-hi);
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
}
.answers {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.75rem;
  width: min(28rem, 100%);
  margin-top: 0.5rem;
}
</style>
