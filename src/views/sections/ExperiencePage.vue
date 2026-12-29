<template>
  <div class="shell">
    <PortfolioTopbar />
    <main class="page page--wide">
      <SectionHead
        label="experience"
        title="Where I've been, and what I've learned."
        lede="A brief history of my work, the companies I’ve been lucky to learn from."
      />
      <div class="section-body">
        <section class="carried rise d-4">
          <h2 class="peek__title">keeps coming up</h2>
          <ul>
            <li v-for="[name, n] in carried" :key="name">
              <strong>{{ n }}</strong><span>roles</span>
              {{ name }}
            </li>
          </ul>
        </section>

        <section v-for="g in groups" :key="g.label" class="era rise d-5">
          <h2 class="peek__title">{{ g.label }}</h2>
          <div class="tl">
            <article v-for="row in g.rows" :key="row.company" class="tl-row">
              <div class="tl-row__dates">{{ row.dates }}</div>
              <div>
                <h3 class="tl-row__role">{{ row.role }}</h3>
                <div class="tl-row__co">{{ row.company }}</div>
                <p class="tl-row__desc">{{ row.desc }}</p>
                <div class="tl-row__chips">
                  <span v-for="c in row.chips" :key="c" class="chip">{{ c }}</span>
                </div>
              </div>
            </article>
          </div>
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
import { EXPERIENCE } from '@/data'

const groups = [
  { label: 'building software', rows: EXPERIENCE.filter(e => e.software) },
  { label: 'before code', rows: EXPERIENCE.filter(e => !e.software) },
]

// skills listed on two or more roles, most frequent first
const counts = new Map<string, number>()
for (const c of EXPERIENCE.flatMap(e => e.chips)) counts.set(c, (counts.get(c) ?? 0) + 1)
const carried = [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1])
</script>

<style scoped>
.carried,
.era {
  border-top: 1px solid var(--border);
  padding: 2rem 0;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.carried ul {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
  gap: 1.75rem;
}
.carried li {
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 0.9rem 1rem;
  background: var(--bg-panel);
  font-size: 0.85rem;
  color: var(--text-hi);
}
.carried strong {
  font-size: 1.6rem;
  font-weight: 300;
  color: var(--amber);
}
.carried li span {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-dim);
  margin-left: 0.35rem;
  display: inline-block;
  width: calc(100% - 1.5rem);
}
h3 { font-size: inherit; }
</style>
