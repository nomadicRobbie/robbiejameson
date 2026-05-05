<template>
  <nav v-if="unlockedSections.length" class="app-nav">
    <router-link
      v-for="section in unlockedSections"
      :key="section.path"
      :to="section.path"
      class="nav-link"
    >{{ section.label }}</router-link>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUnlocked, SECTIONS } from '@/composables/useUnlocked'

const { isUnlocked } = useUnlocked()

const unlockedSections = computed(() =>
  SECTIONS.filter(s => isUnlocked(s.path))
)
</script>

<style scoped>
.app-nav {
  display: flex;
  gap: 1.5rem;
}

.nav-link {
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  color: var(--text-dim);
  text-decoration: none;
  text-transform: lowercase;
  transition: color 0.15s;
}

.nav-link:hover,
.nav-link.router-link-active {
  color: var(--amber);
}
</style>
