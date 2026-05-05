<template>
  <header class="topbar">
    <div class="topbar__inner">
      <router-link :to="completed ? '/landing' : '/'" class="topbar__name">
        <span v-if="showName">ROBBIE JAMESON</span>
        <span v-else>CONTINUE PLAYING</span>
      </router-link>

      <!-- Desktop nav -->
      <nav class="app-nav">
        <router-link
          v-for="s in sections"
          :key="s.path"
          :to="s.path"
          class="nav-link"
        >{{ s.label }}</router-link>
      </nav>

      <div class="topbar__right">
        <span class="status-dot" />
        <span>online</span>
      </div>

      <!-- Mobile hamburger -->
      <button
        ref="menuBtnRef"
        class="menu-btn"
        :class="{ 'is-open': menuOpen }"
        @click="menuOpen = !menuOpen"
        :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
        :aria-expanded="menuOpen"
        aria-controls="mobile-nav"
      >
        <span class="menu-btn__bar" aria-hidden="true" />
        <span class="menu-btn__bar" aria-hidden="true" />
        <span class="menu-btn__bar" aria-hidden="true" />
      </button>
    </div>
  </header>

  <!-- Mobile nav overlay -->
  <Teleport to="body">
    <Transition name="menu">
      <div
        v-if="menuOpen"
        id="mobile-nav"
        class="mobile-nav"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        @click.self="closeMenu"
        @keydown.escape="closeMenu"
      >
        <nav class="mobile-nav__list">
          <router-link
            v-for="(s, i) in sections"
            :key="s.path"
            :ref="i === 0 ? (el) => { firstNavLinkRef = el as HTMLElement } : undefined"
            :to="s.path"
            class="mobile-nav__link"
            @click="closeMenu"
          >{{ s.label }}</router-link>
        </nav>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useUnlocked, SECTIONS } from '@/composables/useUnlocked'
import { useCompleted } from '@/composables/useCompleted'

const { unlocked, isUnlocked } = useUnlocked()
const { completed } = useCompleted()

const sections  = computed(() => SECTIONS.filter(s => isUnlocked(s.path)))
const showName  = computed(() => unlocked.size === 0 || unlocked.size >= SECTIONS.length)

const menuOpen       = ref(false)
const menuBtnRef     = ref<HTMLButtonElement | null>(null)
const firstNavLinkRef = ref<HTMLElement | null>(null)
const route = useRoute()

function closeMenu() {
  menuOpen.value = false
}

watch(menuOpen, (open) => {
  if (open) {
    nextTick(() => firstNavLinkRef.value?.focus())
  } else {
    nextTick(() => menuBtnRef.value?.focus())
  }
})

watch(() => route.path, closeMenu)
</script>

<style scoped>
/* ── Mobile hamburger (hidden on desktop) ── */
.menu-btn {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 28px;
  height: 28px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  justify-self: end;
}

.menu-btn__bar {
  display: block;
  width: 100%;
  height: 1.5px;
  background: var(--text-mid);
  border-radius: 1px;
  transition: transform .2s ease, opacity .2s ease, background .2s;
  transform-origin: center;
}

.menu-btn:hover .menu-btn__bar { background: var(--text-hi); }

/* Animate to X when open */
.menu-btn.is-open .menu-btn__bar:nth-child(1) { transform: translateY(6.5px) rotate(45deg); }
.menu-btn.is-open .menu-btn__bar:nth-child(2) { opacity: 0; transform: scaleX(0); }
.menu-btn.is-open .menu-btn__bar:nth-child(3) { transform: translateY(-6.5px) rotate(-45deg); }

/* ── Mobile nav overlay ── */
.mobile-nav {
  position: fixed;
  inset: 0;
  top: 49px; /* just below topbar */
  z-index: 19;
  background: var(--bg);
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 2rem var(--pad);
}

.mobile-nav__list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.mobile-nav__link {
  font-family: var(--font-mono);
  font-size: 1rem;
  letter-spacing: 0.12em;
  color: var(--text-mid);
  text-decoration: none;
  text-transform: lowercase;
  padding: 1rem 0;
  border-bottom: 1px solid var(--border);
  transition: color .15s, padding-left .2s;
}

.mobile-nav__link:first-child { border-top: 1px solid var(--border); }
.mobile-nav__link:hover,
.mobile-nav__link.router-link-active { color: var(--amber); padding-left: 0.4rem; }

/* ── Transition ── */
.menu-enter-active,
.menu-leave-active { transition: opacity .2s ease, transform .2s ease; }
.menu-enter-from,
.menu-leave-to { opacity: 0; transform: translateY(-6px); }

/* ── Breakpoint ── */
@media (max-width: 720px) {
  .menu-btn { display: flex; }
}
</style>
