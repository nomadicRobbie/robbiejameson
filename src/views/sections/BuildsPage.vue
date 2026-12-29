<template>
  <div class="shell">
    <PortfolioTopbar />
    <main class="page page--wide">
      <SectionHead
        label="builds"
        title="Things I've shipped or shipping."
        lede="This is a living document, so check back for updates."
      />
      <div class="section-body">
        <section
          v-for="(g, gi) in groups"
          :key="g.id"
          class="build-group rise"
          :class="'d-' + (4 + gi)"
        >
          <header class="build-group__head">
            <h2 class="build-group__label">
              <span class="bracket">[</span>{{ g.label }}<span class="bracket">]</span>
            </h2>
            <span class="build-group__count">
              {{ g.items.length }} {{ g.items.length === 1 ? 'entry' : 'entries' }}
            </span>
          </header>
          <p class="build-group__lede">{{ g.lede }}</p>

          <article v-for="b in g.items" :key="b.id" class="project">
            <a :href="b.url" target="_blank" rel="noopener" class="project__shot">
              <img :src="b.screenshot" :alt="b.title + ' screenshot'" loading="lazy" />
            </a>
            <div class="project__body">
              <div>
                <h3 class="project__name">{{ b.title }}</h3>
                <p class="project__meta">
                  {{ b.subtitle }} · {{ b.year }}<br />
                  {{ b.role }}<span v-if="b.roleNote"> · {{ b.roleNote }}</span>
                </p>
              </div>
              <p>{{ b.description }}</p>
              <p v-if="b.longDescription">{{ b.longDescription }}</p>
              <ul v-if="b.highlights?.length" class="project__highlights">
                <li v-for="h in b.highlights" :key="h">{{ h }}</li>
              </ul>
              <div v-if="b.challenges?.length" class="project__challenges">
                <h4>problems and fixes</h4>
                <dl>
                  <template v-for="c in b.challenges" :key="c.problem">
                    <dt>{{ c.problem }}</dt>
                    <dd>{{ c.fix }}</dd>
                  </template>
                </dl>
              </div>
              <div class="project__stack">
                <span v-for="t in b.stack" :key="t" class="chip">{{ t }}</span>
              </div>
              <a v-if="b.url" :href="b.url" target="_blank" rel="noopener" class="peek__more">visit site →</a>
            </div>
          </article>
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
import { publicBuilds } from '@/builds'

const groups = [
  { id: 'live', label: 'live', lede: 'Shipped, running and maintained.' },
  { id: 'in-dev', label: 'in development', lede: 'Active builds — not done yet.' },
]
  .map(g => ({ ...g, items: publicBuilds.filter(b => b.status === g.id) }))
  .filter(g => g.items.length)
</script>

<style scoped>
.project {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 2rem;
  align-items: start;
  padding: 2.5rem 0;
  border-top: 1px solid var(--border);
}

.project__shot img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border: 1px solid var(--border);
  border-radius: 4px;
}

.project__body {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  font-size: 0.9rem;
  line-height: 1.7;
  color: var(--text-mid);
}
.project__name {
  font-size: 1.35rem;
  font-weight: 500;
  color: var(--text-hi);
}
.project__meta {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--text-dim);
}
.project__highlights { list-style: none; }
.project__highlights li::before {
  content: '— ';
  color: var(--amber);
}
.project__stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

@media (max-width: 720px) {
  .project { grid-template-columns: 1fr; gap: 1.25rem; }
}
.project__challenges h4 { font: inherit; font-size: .75rem; letter-spacing: .1em; color: var(--text-lo); margin: 0 0 .6rem; }
.project__challenges dl { margin: 0; }
.project__challenges dt { color: var(--text-hi); }
.project__challenges dd { margin: .2rem 0 .9rem; padding-left: .8rem; border-left: 2px solid var(--amber); }
</style>
