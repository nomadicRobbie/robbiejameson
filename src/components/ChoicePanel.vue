<template>
  <Transition name="choices-fade">
    <div v-if="choices.length" class="choices">
      <button
        v-for="choice in choices"
        :key="choice.id"
        class="choice"
        :disabled="choice.disabled"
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
  gap: 0.2rem;
  margin-top: 1.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--border);
}

.choice {
  background: transparent;
  border: none;
  color: var(--text);
  font-family: var(--font);
  font-size: 0.82rem;
  padding: 0.5rem 0;
  text-align: left;
  cursor: pointer;
  transition: color 0.15s;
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

.choice:disabled {
  opacity: 0.3;
  cursor: not-allowed;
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
