<template>
  <div class="bypass-page">
    <header class="topbar">
      <span class="topbar__name">ROBBIE JAMESON</span>
    </header>

    <main class="content">
      <p class="label">the plain version</p>

      <div class="block">
        <p class="line">Robbie Jameson. Software developer. Dunedin, NZ.</p>
        <p class="line">Three years building production apps — Vue 3, TypeScript, Elixir, Stripe, WebSockets.</p>
        <p class="line">Available for the right work.</p>
      </div>

      <div class="block">
        <h2 class="section-label">[ experience ]</h2>
        <p class="line">Beamy &nbsp;·&nbsp; Frontend Developer &nbsp;·&nbsp; 2022 – present</p>
        <p class="line muted">Composition API, custom composables, <span class="redacted">real-time WebSocket architecture and ████████████████</span>.</p>
        <p class="line dim"><span class="redacted">████████████████████████████████████████████████████████</span></p>
      </div>

      <div class="block">
        <h2 class="section-label">[ builds ]</h2>
        <p class="line muted">A handful of things built outside of work.</p>
        <p class="line dim">
          <span class="redacted">████████████████████</span> &nbsp;·&nbsp;
          <span class="redacted">████████████████████</span> &nbsp;·&nbsp;
          <span class="redacted">████████████</span>
        </p>
        <p class="line dim redact-note">unlock to see what they actually are.</p>
      </div>

      <div class="block">
        <h2 class="section-label">[ about ]</h2>
        <p class="line muted">"<span class="redacted">████████████████████████████████████████████████████████████████</span>"</p>
        <p class="line dim redact-note">something he said. unlock to find out what.</p>
      </div>

      <div class="block">
        <h2 class="section-label">[ skills ]</h2>
        <p class="line muted">Vue 3 &nbsp;·&nbsp; TypeScript &nbsp;·&nbsp; Elixir &nbsp;·&nbsp; <span class="redacted">████████ · ████████████ · ███████</span></p>
        <p class="line dim redact-note">more than what's listed here.</p>
      </div>

      <div class="block">
        <h2 class="section-label">[ links ]</h2>
        <p class="line">
          <a href="https://github.com/nomadicRobbie" target="_blank" rel="noopener noreferrer" class="ext-link">github</a>
          <span class="link-sep">&middot;</span>
          <a href="https://www.linkedin.com/in/robbie-jameson-93349b3b3/" target="_blank" rel="noopener noreferrer" class="ext-link">linkedin</a>
          <span class="link-sep">&middot;</span>
          <a href="mailto:robbie.jameson.123@gmail.com" class="ext-link">reach out</a>
        </p>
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

.label {
  font-size: 0.65rem;
  letter-spacing: 0.18em;
  color: var(--text-dim);
  text-transform: uppercase;
  margin: 0;
}

.line {
  font-size: 0.88rem;
  color: var(--text-mid);
  line-height: 1.8;
  margin: 0;
}

.line.muted {
  color: var(--text-dim);
  font-size: 0.82rem;
}

.line.dim {
  color: var(--text-dim);
  font-size: 0.78rem;
}

.redact-note {
  font-style: italic;
}

.redacted {
  display: inline-block;
  background: var(--text-dim);
  color: transparent;
  border-radius: 1px;
  user-select: none;
  opacity: 0.35;
  vertical-align: middle;
  line-height: 1;
}

.contact {
  font-size: 0.82rem;
  color: var(--text-dim);
  letter-spacing: 0.04em;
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

.link-sep {
  margin: 0 0.5rem;
  color: var(--border-strong);
}
</style>
