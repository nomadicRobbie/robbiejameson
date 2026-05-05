<template>
  <div :class="['msg', `msg--${message.role}`]">
    <span
      v-for="(char, i) in chars"
      :key="i"
      class="char"
      :style="message.animated
        ? { animationDelay: `${i * CHAR_MS}ms` }
        : { opacity: '1', animation: 'none' }"
    >{{ char }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Message } from '@/types/game'
import { CHAR_MS } from '@/config'

const props = defineProps<{ message: Message }>()

const chars = computed(() => [...props.message.text])
</script>

<style scoped>
.msg {
  font-size: 0.88rem;
  line-height: 1.6;
  letter-spacing: 0.01em;
  font-family: var(--font);
}

.char {
  opacity: 0;
  display: inline;
  animation: bloom 0.18s ease forwards;
}

@keyframes bloom {
  from {
    opacity: 0;
    filter: blur(2px);
  }
  to {
    opacity: 1;
    filter: blur(0);
  }
}

/* Role colours */
.msg--system   { color: var(--text-dim); font-size: 0.7rem; letter-spacing: 0.06em; }
.msg--narrator { color: var(--text-mid); font-size: 0.82rem; font-style: italic; }
.msg--robbie   { color: var(--text-hi); }
.msg--player   {
  color: var(--amber);
  padding-left: 1rem;
  border-left: 2px solid var(--border-strong);
  margin: 0.4rem 0;
  font-style: italic;
  display: block;
}
</style>
