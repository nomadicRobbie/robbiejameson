import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import { FAQ, PAGES, SERVICES, SITE } from './src/seo'
import { PROFILE } from './src/data'

// Crawlers that don't run JavaScript (most AI ones) still need something to read.
function seo(): Plugin {
  const home = PAGES['/']
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE}/#robbie`,
        name: PROFILE.name,
        url: SITE,
        jobTitle: 'Software Developer',
        description: home.description,
        address: { '@type': 'PostalAddress', addressLocality: 'Dunedin', addressCountry: 'NZ' },
        knowsAbout: SERVICES.map(s => s.name),
        sameAs: ['https://github.com/nomadicRobbie', 'https://www.linkedin.com/in/robbie-jameson-93349b3b3/'],
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  }
  const links = Object.entries(PAGES).map(([path, p]) => `<li><a href="${path}">${p.title}</a></li>`).join('')
  const body = `<main class="seo"><h1>${PROFILE.name}, software developer</h1><p>${home.description}</p>`
    + SERVICES.map(s => `<h2>${s.name}</h2><p>${s.text}</p>`).join('')
    + FAQ.map(f => `<h3>${f.q}</h3><p>${f.a}</p>`).join('')
    + `<ul>${links}</ul></main>`
  return {
    name: 'seo',
    transformIndexHtml: html => html
      .replaceAll('%TITLE%', home.title)
      .replaceAll('%DESCRIPTION%', home.description)
      .replaceAll('%SITE%', SITE)
      .replace('<!--seo-ld-->', `<script type="application/ld+json">${JSON.stringify(ld)}</script>`)
      .replace('<!--seo-body-->', body),
  }
}

export default defineConfig({
  plugins: [vue(), seo()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
