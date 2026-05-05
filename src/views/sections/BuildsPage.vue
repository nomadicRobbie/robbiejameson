<template>
  <div class="shell">
    <PortfolioTopbar />
    <main class="page">
      <SectionHead
        label="builds"
        title="Things I've shipped or shipping."
        lede="Click any to expand and see details. This is a living document, so check back for updates."
      />
      <div class="section-body">
        <section
          v-for="(g, gi) in groups"
          :key="g.id"
          class="build-group rise"
          :class="'d-' + (4 + gi)"
        >
          <header class="build-group__head">
            <span class="build-group__label">
              <span class="bracket">[</span>{{ g.label }}<span class="bracket">]</span>
            </span>
            <span class="build-group__count">
              {{ g.items.length }} {{ g.items.length === 1 ? 'entry' : 'entries' }}
            </span>
          </header>
          <p class="build-group__lede">{{ g.lede }}</p>
          <div class="builds">
            <article
              v-for="(b, bi) in g.items"
              :key="b.id"
              class="build"
              :class="{ 'is-open': open === b.id }"
            >
              <button
                class="build__head"
                :aria-expanded="open === b.id"
                :aria-controls="`build-body-${b.id}`"
                @click="toggle(b.id)"
              >
                <span class="build__num">
                  <span class="build__caret">›</span> {{ String(bi + 1).padStart(2, '0') }}
                </span>
                <div>
                  <div :id="`build-title-${b.id}`" class="build__name">{{ b.title }}</div>
                  <div v-if="b.subtitle" class="build__sub">{{ b.subtitle }}</div>
                </div>
                <span class="build__year">{{ b.year ?? '' }}</span>
              </button>
              <div
                :id="`build-body-${b.id}`"
                class="build__body"
                role="region"
                :aria-labelledby="`build-title-${b.id}`"
              >
                <div class="build__inner">
                  <div class="build__panel">
                    <!-- Screenshot or shimmer placeholder -->
                    <div class="build__shot">
                      <img
                        v-if="b.screenshot"
                        :src="b.screenshot"
                        :alt="b.title + ' screenshot'"
                        class="build__shot-img"
                        @error="(e) => (e.target as HTMLImageElement).style.display = 'none'"
                      />
                      <span v-if="!b.screenshot" class="build__shot-label">screenshot coming</span>
                    </div>
                    <!-- Description -->
                    <div class="build__notes">
                      <p>{{ b.description }}</p>
                      <p v-if="b.longDescription">{{ b.longDescription }}</p>
                    </div>
                    <!-- Highlights -->
                    <ul v-if="b.highlights?.length" class="build__highlights">
                      <li v-for="h in b.highlights" :key="h">{{ h }}</li>
                    </ul>
                    <!-- Meta -->
                    <dl class="build__meta">
                      <div class="row">
                        <dt>stack</dt>
                        <dd>{{ b.stack.join(', ') }}</dd>
                      </div>
                      <div class="row">
                        <dt>role</dt>
                        <dd>{{ b.role }}<span v-if="b.roleNote"> · {{ b.roleNote }}</span></dd>
                      </div>
                      <div v-if="b.url" class="row">
                        <dt>site</dt>
                        <dd><a :href="b.url" target="_blank" rel="noopener" class="build__link">{{ b.url }}</a></dd>
                      </div>
                    </dl>
                  </div>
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
import { ref, computed } from 'vue'
import PortfolioTopbar from '@/components/PortfolioTopbar.vue'
import PortfolioFooter from '@/components/PortfolioFooter.vue'
import SectionHead from '@/components/SectionHead.vue'
import { publicBuilds } from '@/builds'

const open = ref(publicBuilds[0]?.id ?? '')

const groups = computed(() => {
  const live = publicBuilds.filter(b => b.status === 'live')
  const inDev = publicBuilds.filter(b => b.status === 'in-dev')
  const result = []
  if (live.length) result.push({ id: 'live', label: 'live', lede: 'Shipped, running and maintained.', items: live })
  if (inDev.length) result.push({ id: 'in-dev', label: 'in development', lede: 'Active builds — not done yet.', items: inDev })
  return result
})

function toggle(id: string) {
  open.value = open.value === id ? '' : id
}
</script>

<style scoped>
.build__shot {
  position: relative;
}
.build__shot-img {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border: 1px solid var(--border);
  border-radius: 2px;
  display: block;
}
.build__shot-label {
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-dim);
  letter-spacing: 0.08em;
}
.build__highlights {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  font-size: 0.88rem;
  color: var(--text-mid);
  line-height: 1.6;
}
.build__highlights li::before {
  content: '— ';
  color: var(--amber);
  font-family: var(--font-mono);
}
.build__link {
  color: var(--amber);
  text-decoration: none;
  transition: color .15s;
}
.build__link:hover {
  color: var(--amber-hi);
}
</style>
