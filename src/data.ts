export const PROFILE = {
  name: "Robbie Jameson",
  location: "Dunedin, New Zealand",
  role: "Full-stack & mobile software developer",
  email: "robbie.jameson.123@gmail.com",
  phone: "021 257 1667",
  available: "Open to the right work",
};

export const INTRO = [
  "Hi,",
  "Glad you made it, I hope that was an enjoyable little divergence from your day...",
  "As this is not your first impression of me, I'll be honest. I believe my greatest strength is being a self taught developer. Self taught means I am obsessed with software, using it, building it, testing it, breaking it. I'm on for it.",
  "From a young age I admired the coding world. It was Die Hard that really made me believe it, I remember the scene, as they take the building, the tech guy seemed so confident about what he was doing. I wanted to feel that confident. I can say that's exactly how I feel now, because you're here, reading this! That means I did a thing.",
  "My relationship with software has been on and off through my life, finding myself in cycles of small gains and then long periods of being stuck. I think it was those long periods that always pushed me away. I would always come back though.",
  "The thought of becoming a software developer landed during covid. I am sure you had similar moments during that time, an idea that would change your life... or not. I certainly did. I could say the rest is history, but it's not. It's here, in the pages you just unlocked. My journey as a developer and 'hello world'.",
  "Thanks for taking the time to play.",
  "Until we meet again,",
  "Robbie",
  "P.S. Theo the character in Die Hard I reference is actually pretty bad, I have no desire to emulate him.",
];

export const FEATURED = [
  {
    num: "01",
    name: "Beamy POS",
    meta: "vue · websockets · stripe · 2023→",
    desc: "Production point-of-sale system running in live retail environments. Real-time multi-device state, EFTPOS integration, subscription billing.",
  },
  { num: "02", name: "Porto", meta: "vue · php · 2025", desc: "This site. Disguised the portfolio as a moral-dilemma terminal — turns out you played it." },
  {
    num: "03",
    name: "Nomadic Media Studios",
    meta: "freelance · 2022→",
    desc: "Bespoke web apps and admin panels for clients across Aotearoa. End-to-end delivery, fewer ongoing developer dependencies.",
  },
];

export interface ExperienceEntry {
  dates: string;
  role: string;
  company: string;
  desc: string;
  chips: string[];
}

export const EXPERIENCE: ExperienceEntry[] = [
  {
    dates: "2023 — now",
    role: "Software Developer",
    company: "Beamy Ltd · Dunedin",
    desc: "Build and maintain a production POS platform running in live retail. Real-time multi-device order state over WebSockets, REST APIs, multi-tenant CouchDB for high-write throughput. Implemented Stripe Billing end-to-end — customer portal, renewals, failed-payment recovery — and integrate EFTPOS terminals with secure, fault-tolerant transaction flows. Cross-platform mobile work in Swift and Kotlin for hardware integration and store deployment. Often the person triaging cross-system production issues under time pressure.",
    chips: ["Vue 3", "TypeScript", "WebSockets", "CouchDB", "Stripe", "Swift", "Kotlin", "EFTPOS"],
  },
  {
    dates: "2022 — now",
    role: "Self-employed Web & Graphic Developer",
    company: "Nomadic Media Studios Ltd · Motueka / Dunedin",
    desc: "Bespoke web applications for client businesses with modern UI stacks. Admin panels covering products, inventory, orders and content. End-to-end delivery — requirements through UX, build, and handover — with a deliberate focus on leaving clients self-sufficient afterwards. Production-ready deployments for high-traffic seasonal events.",
    chips: ["React", "Vue 3", "TypeScript", "FastAPI", "Flask", "Linux"],
  },
  {
    dates: "2017 — 2022",
    role: "Lodge Manager",
    company: "Wilsons Abel Tasman · Motueka",
    desc: "Ran daily operations for a remote lodge serving up to 34 guests — logistics, catering (day-trip BBQ and seafood services), supply, compliance, safety. Implemented stock and safety systems that improved operational efficiency. Five years of doing the unglamorous version of ‘system reliability’ before I knew that’s what I’d end up calling it.",
    chips: ["Operations", "Logistics", "Compliance", "Team leadership", "Customer service", "Event catering"],
  },
  {
    dates: "2016 — 2017",
    role: "Head Chef",
    company: "Scampston Hall & Walled Gardens · North Yorkshire, UK",
    desc: "Ran the kitchen for a 50-seat restaurant in a stately home. Seasonal British produce, high standards, and a team of up to 12. Daily service, event catering, and a high-profile annual food & garden exhibition.",
    chips: ["Operations", "Culinary", "Compliance", "Team leadership", "Customer service", "Event catering"],
  },
  {
    dates: "2014 — 2016",
    role: "Assistant Store Manager",
    company: "Majestic wine warehouse · Woking, UK",
    desc: "Assisted in managing the store operations, including inventory, staff supervision, and customer service. Ensured smooth daily operations and contributed to sales growth.",
    chips: ["Operations", "Customer service", "Inventory management", "Team leadership"],
  },
];

export interface BuildGroup {
  id: string;
  label: string;
  lede: string;
}

export const BUILD_GROUPS: BuildGroup[] = [
  { id: "production", label: "production", lede: "Live, paid-for, running in someone else’s business right now." },
  { id: "development", label: "development", lede: "Personal builds and ongoing learning — the sandpit work that feeds the production work." },
];

export interface BuildEntry {
  group: string;
  num: string;
  name: string;
  year: string;
  sub: string;
  notes: string[];
  meta: { stack: string; role: string; outcome: string };
  shot: string;
}

export interface SkillItem {
  name: string;
  tier: "daily" | "often" | "occasional";
  note: string;
}

export interface SkillGroup {
  head: string;
  items: SkillItem[];
}

export const SKILLS: SkillGroup[] = [
  {
    head: "front-end",
    items: [
      { name: "Vue 3", tier: "daily", note: "Composition API, custom composables, the vuex/router wiring. My main instrument at Beamy." },
      { name: "React / React Native", tier: "daily", note: "Hooks-era React on the web, React Native + Expo for cross-platform mobile work, including app-store deployments." },
      { name: "TypeScript", tier: "daily", note: "Strict mode, narrow types, no `any` slipping into PRs. Helps me sleep." },
      { name: "JavaScript", tier: "daily", note: "ES6+, modern syntax, async/await, modules." },
      { name: "HTML5 / CSS3", tier: "daily", note: "Variables, flexbox, container queries." },
      { name: "Component architecture", tier: "daily", note: "Reusable UI systems, responsive layouts, the boring kind of consistency that compounds." },
    ],
  },
  {
    head: "mobile & native",
    items: [
      { name: "Swift", tier: "often", note: "Native iOS — hardware integration, app-store deployments for the Beamy POS." },
      { name: "Kotlin", tier: "often", note: "Native Android, same job: hardware bridges and store deployments." },
      { name: "Expo", tier: "often", note: "Fast iteration loops on React Native, OTA updates, build pipelines." },
    ],
  },
  {
    head: "back-end",
    items: [
      { name: "Laravel", tier: "occasional", note: "A new adventure into PHP and Laravel. Still exploring..." },
      { name: "Fastify", tier: "often", note: "My default for new Node.js services — typed, fast, easy to keep tidy." },
      { name: "FastAPI", tier: "often", note: "My default for new Python services — typed, fast, easy to keep tidy." },
      { name: "Flask", tier: "occasional", note: "When something already lives in Flask and rewriting it isn’t the answer." },
      { name: "Elixir", tier: "daily", note: "Used in services where the concurrency model genuinely earns its keep." },
      { name: "REST APIs", tier: "daily", note: "Designing them as well as use them. Versioning, pagination, error shapes." },
      { name: "WebSockets", tier: "daily", note: "Real-time multi-device sync — POS state, orders, operational data." },
    ],
  },
  {
    head: "data & infra",
    items: [
      { name: "CouchDB", tier: "daily", note: "Multi-tenant data storage chosen for reliability and high-write throughput." },
      { name: "MongoDB", tier: "occasional", note: "Used in earlier projects; comfortable with document modelling either way." },
      { name: "SQL", tier: "often", note: "Schemas, indexes, a healthy fear of N+1." },
      { name: "Linux", tier: "daily", note: "Comfortable on a server. Sentry-instrumented services, Git everywhere." },
      { name: "Stripe", tier: "often", note: "Stripe Billing end-to-end — customer portal, renewals, failed payments, EFTPOS terminal integration alongside." },
    ],
  },
  {
    head: "other",
    items: [
      { name: "C# / Unity", tier: "occasional", note: "Event-driven UI, gameplay loops, performance-sensitive code — ongoing pathway into .NET." },
      { name: "Client delivery", tier: "daily", note: "Requirements through UX, implementation, handover. Five years of lodge ops gave me the operational muscle." },
      { name: "Writing", tier: "daily", note: "PRs, RFCs, post-mortems. The clearer the writing, the cheaper the meeting." },
    ],
  },
];

export const ABOUT = {
  prose: [
    "The software industry is changing fast. And I think about it a lot.",
    "I'm not trying to be the best developer in the world but I am trying to develop all the skills I may need for the future. Yeah I\'m talking about AI. I believe we are moving towards a more personalised and bespoke approach to software development and the programs that come from it. I think thats a good thing, it means more code needs to be written, and I like that.",
    "Right now, what matters is understanding where AI fits into the craft. Not reacting to it, but genuinely thinking ahead. Developers who stay curious, know when to reach for these tools and when not to, who keep their engineering judgement sharp and don’t confuse convenience with competence — they’re not being replaced. They’re becoming more capable than ever.",
    "That’s the developer I want to be, and the one I want to work with.",
    "Before becoming a developer, I spent some years in hospitality and tourism, it was a formative experience. It taught me more about reliability under pressure than any computer-science course could have. But most importantly, it taught me that there is a lot of software that claim 'one size fits all' but really it's more complicated than that'.",
    "The businesses I spent time in have had their own unique processes and ways of doing things, and the software they use has never been a perfect fit. I\'ve seen how frustrating it can be to have to contort your business to fit the software, and I\'ve also seen how empowering it can be to have software that actually fits your needs. That\'s why I\'m so passionate about building software that actually works for people.",
    "These days I split my time between Beamy, where I work on a production POS system used in live hospitality establishments, and my own projects, including Nomadic Media Studios, the small studio I’ve been running since 2022 building bespoke web apps for clients. Both jobs share a thread: shipping software and ensuring it\'s fit for purpose.",
    "Most of what I admire was built quietly by small teams who took their time. I’d like to spend the next stretch of my career working with people like that, on things that matter.",
  ],
  facts: [
    { k: "based", v: "Dunedin, NZ" },
    { k: "open to", v: "remote · NZ · contract or perm" },
    { k: "currently building", v: "Beamy POS · client work · blnk" },
    { k: "currently exploring", v: "PHP & Laravel · AI integration" },
    { k: "currently playing with", v: "game dev with Unity / C#" },
    { k: "tea or coffee", v: "Long Black." },
    { k: "before code", v: "Hospitality and wasted youth" },
    { k: "most played artist", v: "bonobo" },
  ],
};
