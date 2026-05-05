<template>
  <RouterLink :to="completed ? '/landing' : '/'" class="topbar__name">
    ROBBIE JAMESON
  </RouterLink>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useCompleted } from '@/composables/useCompleted'

const { completed } = useCompleted()
</script>

<style scoped>
.topbar__name {
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.18em;
  color: var(--text-mid);
  text-decoration: none;
  transition: color 0.15s;
}

.topbar__name:hover {
  color: var(--text-hi);
}
</style>
