import { createRouter, createWebHistory } from 'vue-router'
import { PAGES, SITE } from '@/seo'
import GameView from '@/views/GameView.vue'
import LandingPage from '@/views/LandingPage.vue'
import ExperiencePage from '@/views/sections/ExperiencePage.vue'
import BuildsPage from '@/views/sections/BuildsPage.vue'
import AboutPage from '@/views/sections/AboutPage.vue'
import SkillsPage from '@/views/sections/SkillsPage.vue'

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    { path: '/',           component: LandingPage },
    { path: '/procrastinate', component: GameView },
    { path: '/experience', component: ExperiencePage },
    { path: '/builds',     component: BuildsPage },
    { path: '/about',      component: AboutPage },
    { path: '/skills',     component: SkillsPage },
    // old links
    { path: '/landing',    redirect: '/' },
    { path: '/bypass',     redirect: '/' },
  ],
})

router.afterEach(to => {
  const page = PAGES[to.path]
  if (!page) return
  const set = (selector: string, attr: string, value: string) =>
    document.querySelector(selector)?.setAttribute(attr, value)
  document.title = page.title
  set('meta[name="description"]', 'content', page.description)
  set('meta[property="og:title"]', 'content', page.title)
  set('meta[property="og:description"]', 'content', page.description)
  set('meta[property="og:url"]', 'content', SITE + to.path)
  set('link[rel="canonical"]', 'href', SITE + to.path)
})
