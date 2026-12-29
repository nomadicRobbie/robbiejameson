export const PROFILE = {
  name: "Robbie Jameson",
  location: "Dunedin, New Zealand",
  role: "Full-stack & mobile software developer",
  email: "robbie.jameson.123@gmail.com",
  phone: "021 257 1667",
  available: "Open to the right work",
};

export const INTRO = [
  "I started out in kitchens. I was always looking for a better way to get things done, and I still do that now, just with software. Kitchens also taught me to stay organised, make a call, speak up and listen.",
  "I used software every day at work and wanted to make something that did the job the way I'd want it to. So I taught myself. I learnt the basics before AI tools came along. I use AI now, but I still love building things from scratch, and I learn something every time I get stuck.",
  "I came into this with no tech background, just an idea for an app, so I know how that feels. I'm happy getting on with things on my own, but I really like working with a good team and sharing what I know.",
  "I'm not the most experienced developer in the room. I am curious, I work hard, and I love both software and hospitality. I reckon that's a pretty good place to start.",
];

export interface ExperienceEntry {
  dates: string;
  role: string;
  company: string;
  desc: string;
  chips: string[];
  software?: boolean;
}

export const EXPERIENCE: ExperienceEntry[] = [
  {
    dates: "2026 — now",
    role: "Founder & Developer",
    company: "blnk · blnk.nz",
    software: true,
    desc: "A modular operations platform for small teams, built from the app and API through to sign-in, billing and deployment. It grew out of years in hospitality using tools that never quite fit.",
    chips: ["React Native", "Expo", "TypeScript", "Fastify", "PostgreSQL", "Stripe"],
  },
  {
    dates: "2022 — now",
    role: "Self-employed Web & Graphic Developer",
    company: "Nomadic Media Studios Ltd · Motueka / Dunedin",
    software: true,
    desc: "Bespoke web applications for client businesses with modern UI stacks. Admin panels covering products, inventory, orders and content. End-to-end delivery — requirements through UX, build, and handover — with a deliberate focus on leaving clients self-sufficient afterwards. Production-ready deployments for high-traffic seasonal events.",
    chips: ["React", "Vue 3", "TypeScript", "FastAPI", "Flask", "Linux"],
  },
  {
    dates: "2023 — 2026",
    role: "Software Developer",
    company: "Beamy Ltd · Dunedin",
    software: true,
    desc: "Built and maintained a production POS platform running in live retail. Real-time multi-device order state over WebSockets, REST APIs, multi-tenant CouchDB for high-write throughput. Implemented Stripe Billing end-to-end — customer portal, renewals, failed-payment recovery — and integrated EFTPOS terminals with secure, fault-tolerant transaction flows. Cross-platform mobile work in Swift and Kotlin for hardware integration and store deployment. Often the person who triaged cross-system production issues under time pressure.",
    chips: ["Vue 3", "TypeScript", "WebSockets", "CouchDB", "Stripe", "Swift", "Kotlin", "EFTPOS"],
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
      { name: "Vue 3", tier: "daily", note: "Composition API, custom composables, the vuex/router wiring. My main instrument." },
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
      { name: "REST APIs", tier: "daily", note: "Designing them as well as using them. Versioning, pagination, error shapes." },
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
      { name: "Claude", tier: "daily", note: "My everyday AI pair for planning, building and reviewing code." },
      { name: "Client delivery", tier: "daily", note: "Requirements through UX, implementation, handover. Five years of lodge ops gave me the operational muscle." },
      { name: "Writing", tier: "daily", note: "PRs, RFCs, post-mortems. The clearer the writing, the cheaper the meeting." },
    ],
  },
];

export const ABOUT = {
  lead:
    "The software industry is changing fast. And I think about it a lot.",
  sections: [
    {
      title: "where AI fits",
      prose: [
        "I'm not trying to be the best developer in the world but I am trying to develop all the skills I may need for the future. Yeah I\'m talking about AI. I believe we are moving towards a more personalised and bespoke approach to software development and the programs that come from it. I think that's a good thing, it means more code needs to be written, and I like that.",
        "Right now, what matters is understanding where AI fits into the craft. Not reacting to it, but genuinely thinking ahead. Developers who stay curious, know when to reach for these tools and when not to, who keep their engineering judgement sharp and don’t confuse convenience with competence — they’re not being replaced. They’re becoming more capable than ever.",
        "That’s the developer I want to be, and the one I want to work with.",
      ],
    },
    {
      title: "software that fits",
      prose: [
        "Before becoming a developer, I spent some years in hospitality and tourism, it was a formative experience. It taught me more about reliability under pressure than any computer-science course could have. But most importantly, it taught me that there is a lot of software that claims 'one size fits all' but really it's more complicated than that.",
        "The businesses I spent time in have had their own unique processes and ways of doing things, and the software they use has never been a perfect fit. I\'ve seen how frustrating it can be to have to contort your business to fit the software, and I\'ve also seen how empowering it can be to have software that actually fits your needs. That\'s why I\'m so passionate about building software that actually works for people.",
      ],
    },
    {
      title: "now, and next",
      prose: [
        "These days I freelance, mostly through Nomadic Media Studios, the small studio I’ve been running since 2022, where I build bespoke web apps for clients and work on my own projects. Whatever the job, I want to ship software that actually does what people need.",
        "Most of what I admire was built quietly by small teams who took their time. I’d like to keep working with people like that, on things that matter.",
      ],
    },
  ],
  facts: [
    { k: "based", v: "Dunedin, NZ" },
    { k: "open to", v: "remote · NZ · contract or perm" },
    { k: "currently building", v: "client work · blnk" },
    { k: "currently exploring", v: "PHP & Laravel · AI integration" },
    { k: "currently playing with", v: "game dev with Unity / C#" },
    { k: "tea or coffee", v: "Long Black." },
    { k: "before code", v: "Hospitality and wasted youth" },
    { k: "most played artist", v: "bonobo" },
  ],
};
