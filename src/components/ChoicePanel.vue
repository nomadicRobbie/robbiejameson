<template>
  <Transition name="choices-fade">
    <div v-if="choices.length" class="choices">
      <button
        v-for="choice in choices"
        :key="choice.id"
        class="choice board"
        @click="emit('select', choice)"
      >
        {{ choice.label }}
      </button>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import type { Choice } from '@/types/game'
defineProps<{ choices: Choice[] }>()
const emit = defineEmits<{ select: [choice: Choice] }>()
</script>

<style scoped>
.choices {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.25rem;
  margin-top: 1.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--border);
}

.choice {
  background: var(--bg-panel);
  border: 1px solid var(--border);
  border-radius: 10px;
  min-width: 17rem;
  color: var(--text);
  font-family: var(--font);
  font-size: 0.82rem;
  padding: 0.8rem 1.1rem;
  text-align: left;
  cursor: pointer;
  letter-spacing: 0.02em;
}

.choice::before {
  content: '→  ';
  color: var(--text-dim);
  transition: color 0.15s;
}

.choice:hover {
  color: var(--text-hi);
}

.choice:hover::before {
  color: var(--amber);
}

.choice:focus-visible {
  outline: 2px solid var(--amber);
  outline-offset: 2px;
  border-radius: 2px;
}

.choices-fade-enter-active {
  transition: opacity 0.35s ease, transform 0.35s ease;
}
.choices-fade-enter-from {
  opacity: 0;
  transform: translateY(5px);
}
</style>
