<template>
  <div class="shell">
    <PortfolioTopbar />
    <main class="page page--wide">
      <section class="hero pins">
        <span class="eyebrow rise d-1">portfolio</span>
        <h1 class="display rise d-2">
          Robbie <em>Jameson</em>.
        </h1>
        <p class="role rise d-2">
          {{ PROFILE.role }}<span class="sep">&middot;</span>{{ PROFILE.location }}
        </p>
        <p class="summary rise d-3">
          I spent years running kitchens, lodges and shop floors. Now I build the
          software I wish I’d had, and anything I like the sound of.
        </p>
        <div class="actions rise d-3">
          <router-link to="/builds" class="button button--solid">see my work</router-link>
          <a :href="`mailto:${PROFILE.email}`" class="button">get in touch</a>
          <span class="available">{{ PROFILE.available }}</span>
        </div>
      </section>

      <section class="block pins">
        <div class="block__head">
          <h2 class="peek__title">what I work with</h2>
          <router-link to="/skills" class="peek__more">skills in detail →</router-link>
        </div>

        <BallPit />
        <p class="key">
          <span class="dot dot--daily" /> daily
          <span class="dot dot--often" /> often
          <span class="dot dot--occasional" /> now and then
        </p>
      </section>

      <section class="block">
        <div class="block__head">
          <h2 class="peek__title">selected work</h2>
          <router-link to="/builds" class="peek__more">all builds →</router-link>
        </div>
        <div class="work">
          <a
            v-for="b in publicBuilds"
            :key="b.id"
            :href="b.url"
            target="_blank"
            rel="noopener"
            class="card"
          >
            <img :src="b.screenshot" alt="" class="card__shot" loading="lazy" />
            <span class="card__name">{{ b.title }}</span>
            <span class="card__sub">{{ b.subtitle }}</span>
            <span class="card__stack">{{ b.stack.join(' · ') }}</span>
          </a>
        </div>
      </section>

      <section class="block">
        <div class="block__head">
          <h2 class="peek__title">what I can help with</h2>
        </div>
        <div class="help grid">
          <div v-for="(s, i) in SERVICES" :key="s.name" class="card">
            <span class="help__num">0{{ i + 1 }}</span>
            <h3>{{ s.name }}</h3>
            <p>{{ s.text }}</p>
          </div>
        </div>
        <div class="faq">
          <p class="faq__label">common questions</p>
          <details v-for="f in FAQ" :key="f.q">
            <summary>{{ f.q }}</summary>
            <p>{{ f.a }}</p>
          </details>
        </div>
      </section>

      <section class="block">
        <div class="block__head">
          <h2 class="peek__title">the route here</h2>
          <router-link to="/experience" class="peek__more">full experience →</router-link>
        </div>
        <ol class="route">
          <li v-for="e in EXPERIENCE" :key="e.company">
            <span class="route__dates">{{ e.dates }}</span>
            <span class="route__role">{{ e.role }}</span>
            <span class="route__co">{{ e.company }}</span>
          </li>
        </ol>
      </section>

      <section class="block">
        <div class="block__head">
          <h2 class="peek__title">the long version</h2>
          <router-link to="/about" class="peek__more">more about me →</router-link>
        </div>
        <div class="story">
          <p v-for="(p, i) in INTRO" :key="i">{{ p }}</p>
        </div>
      </section>

      <section class="block this-build">
        <div class="block__head">
          <h2 class="peek__title">this project</h2>
          <router-link to="/procrastinate" class="peek__more">procrastinate →</router-link>
        </div>
        <p class="this-build__desc">
          Porto is a site I built to share my work and story in a way that felt more personal and engaging than a traditional portfolio. It’s built with Vue 3, Vite, and TypeScript. There have been a few iterations of the games and I imagine that will continue to happen. I relied on AI to help speed up the development process for this project.
        </p>
        <div class="chips">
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
import BallPit from '@/components/BallPit.vue'
import { PROFILE, INTRO, EXPERIENCE } from '@/data'
import { publicBuilds } from '@/builds'
import { SERVICES, FAQ } from '@/seo'

const stack = ['Vue 3', 'Vite', 'TypeScript', 'CSS variables']
</script>

<style scoped>
/* a pin where the bubbles fall; its point, 2px in from the top left, does the popping */
.pins { cursor: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><path d='M2 2 L20 17 L17 20 Z' fill='%23c9d1cf' stroke='%2314492f' stroke-width='1'/><circle cx='23' cy='23' r='7.5' fill='%23137a4b' stroke='%2314492f'/><circle cx='20.5' cy='20.5' r='2.2' fill='%23fff' opacity='.85'/></svg>") 2 2, crosshair; }
.hero {
  min-height: 82svh;
  justify-content: center;
  gap: 2rem;
  padding: 3rem 0 5rem;
}

.summary {
  font-size: 1.35rem;
  line-height: 1.55;
  color: var(--text-hi);
  max-width: 34ch;
  text-wrap: balance;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.button {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  padding: 0.7rem 1.1rem;
  border: 1px solid var(--border-strong);
  border-radius: 2px;
  color: var(--text-hi);
}
.button--solid {
  background: var(--text-hi);
  border-color: var(--text-hi);
  color: var(--bg);
}
.button--solid:hover { background: var(--amber); }

.available {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--text-dim);
  margin-left: 0.5rem;
}

.block {
  padding: 6rem 0;
  display: flex;
  flex-direction: column;
  gap: 2.75rem;
}

.block__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.key {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-dim);
}
.dot { width: 10px; height: 10px; border-radius: 50%; margin-left: 1rem; }
.dot { border: 1px solid var(--border-strong); }
.dot--daily { background: rgb(19 122 75 / .6); }
.dot--often { background: rgb(64 170 125 / .3); }
.dot--occasional { background: #fff; }

.work {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 3.5rem 2.5rem;
}
.card {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.card__shot {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border: 1px solid var(--border);
  border-radius: 4px;
  margin-bottom: 0.5rem;
}
.card__name { color: var(--text-hi); font-weight: 500; }
.card__sub { color: var(--text-mid); font-size: 0.85rem; }
.card__stack {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-dim);
}

.route { list-style: none; }
.route li {
  display: grid;
  grid-template-columns: 11rem 1fr 1fr;
  gap: 0.25rem 1.5rem;
  padding: 1.3rem 0;
  font-size: 0.9rem;
}
.route li + li { border-top: 1px dashed var(--border); }
.route__dates {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-dim);
}
.route__role { color: var(--text-hi); }
.route__co { color: var(--text-mid); }

.story,
.this-build__desc {
  max-width: 62ch;
  color: var(--text-mid);
  line-height: 1.75;
  text-wrap: pretty;
}
.story { display: flex; flex-direction: column; gap: 0.9rem; }
.this-build__desc { font-size: 0.95rem; }

.help { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
.help .card {
  gap: .8rem;
  padding: 1.75rem 1.5rem 2rem;
  background: var(--bg-panel);
  border: 1px solid var(--border);
}
.help__num { font-family: var(--font-mono); font-size: .7rem; color: var(--amber); }
.help h3 { font-size: 1.1rem; font-weight: 500; line-height: 1.35; color: var(--text-hi); text-wrap: balance; }
.help p { font-size: .9rem; line-height: 1.7; color: var(--text-mid); text-wrap: pretty; }

.faq { width: 100%; max-width: 44rem; margin: 2rem auto 0; }
.faq__label {
  font-family: var(--font-mono);
  font-size: .7rem;
  letter-spacing: .1em;
  color: var(--text-dim);
  margin-bottom: .75rem;
}
.faq details { border-top: 1px solid var(--border-strong); }
.faq details:last-child { border-bottom: 1px solid var(--border-strong); }
.faq summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 1.15rem 0;
  cursor: pointer;
  list-style: none;
  color: var(--text-hi);
}
.faq summary::-webkit-details-marker { display: none; }
.faq summary::after { content: '+'; font-family: var(--font-mono); font-size: 1.1rem; color: var(--amber); transition: rotate .2s; }
.faq details[open] summary::after { rotate: 45deg; }
.faq summary:hover { color: var(--amber); }
.faq details p { padding-bottom: 1.25rem; max-width: 60ch; line-height: 1.75; color: var(--text-mid); }
@media (max-width: 720px) {
  .summary { font-size: 1.15rem; }
  .work, .help { grid-template-columns: 1fr; }
  .route li { grid-template-columns: 1fr; }
  .block { padding: 4rem 0; }

}
</style>
