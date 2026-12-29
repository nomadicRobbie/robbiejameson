<template>
  <div class="shell">
    <PortfolioTopbar />
    <main class="page page--wide">
      <SectionHead
        label="skills"
        title="The stack behind the thinking."
        lede="The tools I use to build, and the ones I’m learning or want to learn. Not an exhaustive list, but a snapshot of my current focus."
      />
      <div class="section-body">
        <ul class="summary rise d-4">
          <li v-for="t in tiers" :key="t.name">
            <span :class="['meter', 'm-' + t.name]" aria-hidden="true"><i /><i /><i /></span>
            <strong>{{ t.count }}</strong> {{ t.name }}
          </li>
        </ul>

        <section v-for="g in SKILLS" :key="g.head" class="group rise d-5">
          <h2 class="peek__title">{{ g.head }}</h2>
          <ul class="grid">
            <li v-for="s in g.items" :key="s.name" class="card">
              <h3>{{ s.name }}</h3>
              <p class="card__tier">
                <span :class="['meter', 'm-' + s.tier]" aria-hidden="true"><i /><i /><i /></span>
                {{ s.tier }}
              </p>
              <p class="card__note">{{ s.note }}</p>
              <p v-if="usedIn(s.name)" class="card__used">
                <router-link to="/builds">in {{ usedIn(s.name) }} →</router-link>
              </p>
            </li>
          </ul>
        </section>
      </div>
    </main>
    <PortfolioFooter />
  </div>
</template>

<script setup lang="ts">
import PortfolioTopbar from '@/components/PortfolioTopbar.vue'
import PortfolioFooter from '@/components/PortfolioFooter.vue'
import SectionHead from '@/components/SectionHead.vue'
import { SKILLS } from '@/data'
import { usedIn } from '@/builds'

const all = SKILLS.flatMap(g => g.items)
const tiers = ['daily', 'often', 'occasional'].map(name => ({
  name,
  count: all.filter(s => s.tier === name).length,
}))
</script>

<style scoped>
ul { list-style: none; }

.summary {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 2rem;
  padding-bottom: 2rem;
  font-size: 0.85rem;
  color: var(--text-mid);
}
.summary li { display: flex; align-items: center; gap: 0.4rem; }
.summary strong { color: var(--text-hi); font-weight: 500; }

.meter { display: inline-flex; gap: 2px; margin-right: 0.3rem; }
.meter i {
  width: 12px;
  height: 4px;
  border-radius: 1px;
  background: var(--amber);
}
.m-often i:nth-child(3),
.m-occasional i:nth-child(n + 2) { background: var(--border-strong); }

.group {
  border-top: 1px solid var(--border);
  padding: 2rem 0;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1.75rem; /* wider than the 16px hover area in motion.css, so neighbours don't fight */
}
.card {
  border: 1px solid var(--border);
  background: var(--bg-panel);
  border-radius: 4px;
  padding: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.card h3 { font-size: 1rem; font-weight: 500; color: var(--text-hi); }
.card__tier,
.card__used {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-dim);
}
.card__tier { display: flex; align-items: center; }
.card__note { font-size: 0.85rem; line-height: 1.65; color: var(--text-mid); }
.card__used { margin-top: auto; }
.card__used a { color: var(--amber); }
.card__used a:hover { text-decoration: underline; }
</style>
