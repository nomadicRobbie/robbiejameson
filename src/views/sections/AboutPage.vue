<template>
  <div class="shell">
    <PortfolioTopbar />
    <main class="page page--wide">
      <SectionHead
        label="about"
        title="Who I actually am."
        lede="My unfiltered opinions. The things I care about. A snapshot of my mind."
      />
      <div class="section-body">
        <p class="lead rise d-4">{{ ABOUT.lead }}</p>

        <div class="layout rise d-5">
          <div>
            <section v-for="s in ABOUT.sections" :key="s.title" class="chapter">
              <h2 class="peek__title">{{ s.title }}</h2>
              <p v-for="p in s.prose" :key="p">{{ p }}</p>
            </section>
          </div>

          <aside class="aside">
            <h2 class="peek__title">quick facts</h2>
            <dl>
              <div v-for="f in ABOUT.facts" :key="f.k">
                <dt>{{ f.k }}</dt>
                <dd>{{ f.v }}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </main>
    <PortfolioFooter />
  </div>
</template>

<script setup lang="ts">
import PortfolioTopbar from '@/components/PortfolioTopbar.vue'
import PortfolioFooter from '@/components/PortfolioFooter.vue'
import SectionHead from '@/components/SectionHead.vue'
import { ABOUT } from '@/data'
</script>

<style scoped>
.lead {
  font-size: 1.6rem;
  font-weight: 300;
  line-height: 1.4;
  color: var(--text-hi);
  border-left: 2px solid var(--amber);
  padding-left: 1.25rem;
  margin-bottom: 2.5rem;
  max-width: 34ch;
  text-wrap: balance;
}

.layout {
  display: grid;
  grid-template-columns: 1fr 17rem;
  gap: 3rem;
  padding-bottom: 3rem;
}

.chapter {
  border-top: 1px solid var(--border);
  padding: 2rem 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  color: var(--text-mid);
  line-height: 1.8;
  text-wrap: pretty;
}

.aside {
  align-self: start;
  position: sticky;
  top: 5rem;
  background: var(--bg-panel);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 1.25rem;
}
.aside dl > div {
  border-top: 1px dashed var(--border);
  padding: 0.7rem 0;
}
.aside h2 { display: block; margin-bottom: 0.8rem; }
.aside dt {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-dim);
}
.aside dd { font-size: 0.88rem; color: var(--text-hi); }

@media (max-width: 720px) {
  .lead { font-size: 1.3rem; }
  .layout { grid-template-columns: 1fr; gap: 0; }
  .aside { top: 0; }
}
</style>
