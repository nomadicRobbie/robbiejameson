import { createRouter, createWebHistory } from 'vue-router'
import GameView from '@/views/GameView.vue'
import LandingPage from '@/views/LandingPage.vue'
import ExperiencePage from '@/views/sections/ExperiencePage.vue'
import BuildsPage from '@/views/sections/BuildsPage.vue'
import AboutPage from '@/views/sections/AboutPage.vue'
import SkillsPage from '@/views/sections/SkillsPage.vue'
import BypassPage from '@/views/sections/BypassPage.vue'

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    { path: '/',           component: GameView },
    { path: '/landing',    component: LandingPage },
    { path: '/experience', component: ExperiencePage },
    { path: '/builds',     component: BuildsPage },
    { path: '/about',      component: AboutPage },
    { path: '/skills',     component: SkillsPage },
    { path: '/bypass',     component: BypassPage },
  ],
})
