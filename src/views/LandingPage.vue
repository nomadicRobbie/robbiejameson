<template>
  <div class="shell">
    <PortfolioTopbar />
    <main class="page">
      <section class="hero">
        <span class="eyebrow rise d-1">portfolio · unlocked</span>
        <h1 class="display rise d-2">
          Robbie <em>Jameson</em>.
        </h1>
        <p class="role rise d-2">
          {{ PROFILE.role }}<span class="sep">&middot;</span>{{ PROFILE.location }}
        </p>
        <div class="intro rise d-3">
          <p v-for="(p, i) in INTRO" :key="i">{{ p }}</p>
          <span class="available">{{ PROFILE.available }}</span>
        </div>
      </section>

      <section class="this-build rise d-4">
        <div class="this-build__head">
          <span class="peek__title">this project</span>
          <router-link to="/builds" class="peek__more">all builds →</router-link>
        </div>
        <p class="this-build__desc">
          Porto is a site I built to share my work and story in a way that felt more personal and engaging than a traditional portfolio. It’s built with Vue 3, Vite, and TypeScript. There have been a few iterations of the games and I imagine that will continue to happen. I relied on AI to help speed up the development process for this project.
        </p>
        <div class="this-build__stack">
          <span class="chip" v-for="t in stack" :key="t">{{ t }}</span>
        </div>
      </section>
    </main>
    <PortfolioFooter />
  </div>
</template>

<script setup lang="ts">
import PortfolioTopbar from '@/components/PortfolioTopbar.vue'
import PortfolioFooter from '@/components/PortfolioFooter.vue'
import { PROFILE, INTRO } from '@/data'

const stack = ['Vue 3', 'Vite', 'TypeScript', 'CSS variables']
</script>

<style scoped>
.this-build {
  margin-top: 4rem;
  padding-top: 2rem;
  border-top: 1px dashed var(--border);
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  padding-bottom: 4rem;
}

.this-build__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.this-build__desc {
  font-size: 0.95rem;
  color: var(--text-mid);
  line-height: 1.75;
  max-width: 520px;
  text-wrap: pretty;
}

.this-build__stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
</style>
