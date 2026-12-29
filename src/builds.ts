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
  challenges?: { problem: string; fix: string }[]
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
  challenges: [
    {
      problem: 'Sign-in on the client portal misbehaved once it was talking to the live backend.',
      fix: 'Logged both ends to follow each request through, then fixed the token handling and put the whole API under one path.',
    },
  ],
  url: 'https://earthtooven.co.uk/',
  screenshot: '/screenshots/eto.webp',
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
  screenshot: '/screenshots/gelato.webp',
  stack: ['Vue 3', 'Static'],
  year: 2022,
}

const beamy: Build = {
  id: 'beamy',
  title: 'Beamy',
  subtitle: 'Point of Sale platform',
  status: 'live',
  role: 'contributor',
  roleNote: 'marketing site — was also a core platform developer',
  description:
    'Marketing site for Beamy, the POS platform I helped build and maintain. The underlying platform handles real-time order state across multiple terminals, subscription billing, payment processing, and CouchDB data management.',
  longDescription:
    'At Beamy I worked across the full production POS system — real retail environments, real customers, real consequences when things break. The platform uses a Vue 3 frontend with real-time WebSocket updates, an Elixir/Phoenix backend, Stripe for subscription and payment flows, and CouchDB for data persistence. I also worked with Swift and Kotlin to keep the experience cohesive across surfaces.',
  highlights: [
    'Real-time WebSocket-driven order state across devices',
    'Stripe subscription billing and failed payment handling',
    'Multi-terminal synchronisation',
    'Fault-tolerant high-transaction environment',
  ],
  url: 'https://beamy.nz/',
  screenshot: '/screenshots/beamy.webp',
  stack: ['Vue 3', 'Elixir', 'Phoenix', 'WebSockets', 'Stripe', 'CouchDB'],
  year: 2024,
}

const blnk: Build = {
  id: 'blnk',
  title: 'blnk.nz',
  subtitle: 'Operations management for small teams',
  status: 'live',
  role: 'solo',
  roleNote: 'design to deployment',
  description:
    'A modular operations platform for teams of around 5 to 50 people: the ones who have outgrown spreadsheets but have no use for enterprise software. A business switches on only what it needs and its team uses it on web or mobile.',
  longDescription:
    'The modules cover compliance, assets, scheduling, rosters, orders, analytics and locations. I built the whole thing: the app, the API behind it, sign-in with passkeys or email codes, billing, and the public site. The idea comes straight from years in hospitality, using tools that never quite fit.',
  highlights: [
    'One app for web, iOS and Android',
    'Passwordless sign-in with passkeys or email codes',
    'Each business’s data kept separate',
    'Modules switched on and billed one at a time',
  ],
  challenges: [
    {
      problem: 'A sign-in token could be perfectly genuine and still belong to a different business.',
      fix: 'Every client backend now rejects any token that was not issued for it. A valid signature is not enough.',
    },
    {
      problem: 'When someone switched accounts, work belonging to the last person could get tangled with the next.',
      fix: 'Tied the session and the offline queue to whoever is signed in. Writing tests for it turned up three more bugs, which I fixed too.',
    },
    {
      problem: 'One map tile failing to load showed “Map unavailable” and never recovered.',
      fix: 'A missing tile is now skipped and the map carries on. Only a real map failure shows the fallback.',
    },
  ],
  url: 'https://blnk.nz',
  screenshot: '/screenshots/blnk.webp',
  stack: ['React / React Native', 'Expo', 'TypeScript', 'Fastify', 'PostgreSQL', 'Stripe', 'Nuxt'],
  year: 2026,
}

// ─── In development ────────────────────────────────────────────────────────────

const multiples: Build = {
  id: 'multiples-otago',
  title: 'Multiples Otago',
  subtitle: 'Twins and triplets club',
  status: 'in-dev',
  role: 'team',
  description:
    'A new website for a volunteer-run club that has supported Otago families with twins, triplets and more since 1972. It gives parents one place to find help, see what is on and join.',
  highlights: [
    'Membership, events and support pages',
    'Directory of local and national support',
    'A quick way for new parents to say their babies have arrived',
  ],
  screenshot: '/screenshots/multiples.jpg',
  stack: ['Nuxt', 'Vue 3'],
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
  blnk,
  // In development
  multiples,
]

export const publicBuilds = builds.filter(b => !b.internalOnly)

/** Names of the public builds whose stack lists this skill. */
export const usedIn = (name: string) =>
  publicBuilds.filter(b => b.stack.includes(name)).map(b => b.title).join(', ')
