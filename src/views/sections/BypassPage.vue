<template>
  <div class="bypass-page">
    <header class="topbar">
      <span class="topbar__name">ROBBIE JAMESON</span>
    </header>

    <main class="content">
      <div class="block">
        <h2 class="section-label">[ builds ]</h2>
        <p class="line muted bypass-note">These are some of the projects I've built or contributed to. If you'd like to see them in more depth — with stack details, screenshots, and full context — I'd invite you to go back and take the intended route.</p>
        <div class="build-list">
          <div class="build-entry">
            <a href="https://earthtooven.co.uk/" target="_blank" rel="noopener noreferrer" class="ext-link">Earth to Oven</a>
            <span class="entry-sep">—</span>
            <span class="entry-desc">Full e-commerce platform for a seasonal street food brand, built end to end.</span>
          </div>
          <div class="build-entry">
            <a href="https://gelatojunkie.nz/" target="_blank" rel="noopener noreferrer" class="ext-link">Gelato Junkie</a>
            <span class="entry-sep">—</span>
            <span class="entry-desc">Vibrant site for a Dunedin gelato brand, delivered as part of a team.</span>
          </div>
          <div class="build-entry">
            <a href="https://beamy.nz/" target="_blank" rel="noopener noreferrer" class="ext-link">Beamy</a>
            <span class="entry-sep">—</span>
            <span class="entry-desc">Point of sale platform I help build and maintain — real-time, multi-terminal, production retail.</span>
          </div>
          <div class="build-entry">
            <a href="https://blnk.nz" target="_blank" rel="noopener noreferrer" class="ext-link">blnk.nz</a>
            <span class="entry-sep">—</span>
            <span class="entry-desc">Full-stack ecosystem in active development. Frontend is live.</span>
          </div>
        </div>
      </div>

      <div class="nudge">
        <p>there's a better version of this. you chose not to see it.</p>
        <router-link to="/" class="back-link">go back and unlock →</router-link>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.bypass-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  max-width: 660px;
  margin: 0 auto;
  padding: 0 1.25rem;
  font-family: var(--font);
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid var(--border);
}

.topbar__name {
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.18em;
  color: var(--text-mid);
}

.content {
  padding: 3rem 0;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.block {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.section-label {
  font-size: 0.62rem;
  letter-spacing: 0.18em;
  color: var(--text-dim);
  margin: 0 0 0.3rem;
}

.line.muted {
  color: var(--text-dim);
  font-size: 0.82rem;
  line-height: 1.8;
  margin: 0;
}

.nudge {
  padding-top: 1.5rem;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.nudge p {
  font-size: 0.78rem;
  color: var(--text-dim);
  font-style: italic;
  margin: 0;
}

.back-link {
  font-size: 0.78rem;
  color: var(--amber);
  text-decoration: none;
  letter-spacing: 0.04em;
  transition: color 0.15s;
}

.back-link:hover {
  color: var(--amber-hi);
}

.ext-link {
  color: var(--text-mid);
  text-decoration: none;
  transition: color 0.15s;
}

.ext-link:hover {
  color: var(--amber);
}

.bypass-note {
  margin-bottom: 0.6rem;
}

.build-list {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.build-entry {
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.entry-sep {
  font-size: 0.78rem;
  color: var(--border-strong);
  flex-shrink: 0;
}

.entry-desc {
  font-size: 0.78rem;
  color: var(--text-dim);
  line-height: 1.6;
}
</style>
