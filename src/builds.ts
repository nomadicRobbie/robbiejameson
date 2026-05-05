// ─── Build types ──────────────────────────────────────────────────────────────
//
// Add new projects by copying a block below and appending it to the `builds`
// array. Set screenshot to the public path (e.g. "/screenshots/my-project.png")
// once the image is in public/screenshots/. Leave undefined for the shimmer
// placeholder to render instead.

export type ProjectStatus = 'live' | 'in-dev' | 'shelved' | 'concept'
export type ProjectRole = 'solo' | 'team' | 'contributor'

export interface Build {
  id: string
  title: string
  subtitle?: string
  status: ProjectStatus
  role: ProjectRole
  roleNote?: string
  description: string
  longDescription?: string
  url?: string
  screenshot?: string
  stack: string[]
  highlights?: string[]
  internalOnly?: boolean
  year?: number
}

// ─── Live projects ─────────────────────────────────────────────────────────────

const eto: Build = {
  id: 'eto',
  title: 'Earth to Oven',
  subtitle: 'Seasonal street food',
  status: 'live',
  role: 'solo',
  roleNote: 'end to end',
  description:
    'Full e-commerce platform for a seasonal street food brand. Built end to end — client portal lets the owner manage the shop, add or remove products, and track orders through a status flow (placed → packed → posted).',
  highlights: [
    'Auto stock control tied to live orders',
    'Client portal for product and inventory management',
    'Order status flow: placed → packed → posted',
    'Stripe payment integration',
  ],
  url: 'https://earthtooven.co.uk/',
  screenshot: '/screenshots/eto.png',
  stack: ['Vue 3', 'Flask', 'MongoDB', 'Stripe'],
  year: 2023,
}

const gelatoJunkie: Build = {
  id: 'gelato-junkie',
  title: 'Gelato Junkie',
  subtitle: 'Dunedin Gelato brand',
  status: 'live',
  role: 'team',
  roleNote: 'frontend',
  description:
    'Vibrant two-page static site for a gelato brand. Collaborated with a team to deliver the main site; also built a third page for ordering custom gelato cakes — shelved by the client before launch.',
  highlights: [
    'Collaborative team build',
    'Cake ordering page built but not shipped (client decision)',
  ],
  url: 'https://gelatojunkie.nz/',
  screenshot: '/screenshots/gelato.png',
  stack: ['Vue 3', 'Static'],
  year: 2022,
}

const beamy: Build = {
  id: 'beamy',
  title: 'Beamy',
  subtitle: 'Point of Sale platform',
  status: 'live',
  role: 'contributor',
  roleNote: 'marketing site — also core platform developer',
  description:
    'Marketing site for Beamy, the POS platform I help build and maintain. The underlying platform handles real-time order state across multiple terminals, subscription billing, payment processing, and CouchDB data management.',
  longDescription:
    'At Beamy I work across the full production POS system — real retail environments, real customers, real consequences when things break. The platform uses a Vue 3 frontend with real-time WebSocket updates, an Elixir/Phoenix backend, Stripe for subscription and payment flows, and CouchDB for data persistence. I also work with Swift and Kotlin to keep the experience cohesive across surfaces.',
  highlights: [
    'Real-time WebSocket-driven order state across devices',
    'Stripe subscription billing and failed payment handling',
    'Multi-terminal synchronisation',
    'Fault-tolerant high-transaction environment',
  ],
  url: 'https://beamy.nz/',
  screenshot: '/screenshots/beamy.png',
  stack: ['Vue 3', 'Elixir', 'Phoenix', 'WebSockets', 'Stripe', 'CouchDB'],
  year: 2024,
}

// ─── In development ────────────────────────────────────────────────────────────

const blnk: Build = {
  id: 'blnk',
  title: 'blnk.nz',
  subtitle: 'Work in progress',
  status: 'in-dev',
  role: 'solo',
  roleNote: 'full ecosystem',
  description:
    'Full-stack ecosystem in active development. The frontend is live; backend services and remaining features are ongoing.',
  highlights: [
    'Frontend live at blnk.nz',
    'Nuxt + TypeScript frontend',
    'Fastify backend in development',
  ],
  url: 'https://blnk.nz',
  screenshot: '/screenshots/blnk.png',
  stack: ['Nuxt', 'TypeScript', 'Fastify'],
  year: 2026,
}

// ─── Add new projects here ─────────────────────────────────────────────────────
// Copy a block above, give it a new id, add it to the builds array below.
// screenshot: '/screenshots/your-project.png' — place the image in public/screenshots/
// Set internalOnly: true to exclude from the public build list.

// ─── Exports ───────────────────────────────────────────────────────────────────

export const builds: Build[] = [
  // Live
  eto,
  gelatoJunkie,
  beamy,
  // In development
  blnk,
]

export const liveBuilds = builds.filter(b => b.status === 'live')
export const inDevBuilds = builds.filter(b => b.status === 'in-dev')
export const publicBuilds = builds.filter(b => !b.internalOnly)
