// Search and answer-engine copy. Used by the pages and baked into index.html by vite.config.ts.
export const SITE = 'https://robbiejameson.nz'

export const PAGES: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Robbie Jameson | Software Developer, AI & Cyber Security',
    description: 'Software developer in Dunedin, NZ, building web and mobile apps with AI integration, digital safety and cyber security in mind.',
  },
  '/experience': {
    title: 'Experience | Robbie Jameson, Software Developer',
    description: 'From chef and lodge manager to software developer: Robbie Jameson’s experience building web, mobile and point-of-sale software.',
  },
  '/builds': {
    title: 'Builds | Software by Robbie Jameson',
    description: 'Live and in-progress software by Robbie Jameson, including the problems hit along the way and how they were fixed.',
  },
  '/about': {
    title: 'About | Robbie Jameson, Software Developer in Dunedin',
    description: 'A self-taught software developer in Dunedin with a background in kitchens and hospitality, now freelancing.',
  },
  '/skills': {
    title: 'Skills | Robbie Jameson, Software Developer',
    description: 'The languages, frameworks and tools Robbie Jameson uses to build web and mobile software.',
  },
  '/procrastinate': {
    title: 'Procrastinate | Robbie Jameson',
    description: 'A few small games: a reaction test, a quiz, a marble maze and a balancing act.',
  },
}

export const SERVICES = [
  {
    name: 'Software development',
    text: 'Web and mobile apps built from start to finish: the app, the API behind it, sign-in, payments and deployment.',
  },
  {
    name: 'AI integration',
    text: 'Adding AI features to software where they actually help, and reviewing AI-written code before it reaches anyone.',
  },
  {
    name: 'Digital safety and cyber security',
    text: 'Building with security from the start: passwordless sign-in, each business’s data kept separate, and careful handling of personal information.',
  },
  {
    name: 'Websites and online shops',
    text: 'Sites and online stores you can run yourself, with simple admin for products, stock, orders and content.',
  },
  {
    name: 'Mobile apps',
    text: 'iOS and Android apps, often sharing one codebase with the web, plus hardware such as payment terminals.',
  },
  {
    name: 'Graphic design and branding',
    text: 'Design work alongside the build, so your brand, site and app look like they belong together.',
  },
]

export const FAQ = [
  {
    q: 'Who is Robbie Jameson?',
    a: 'Robbie Jameson is a self-taught software developer based in Dunedin, New Zealand, who builds web and mobile apps after years working in hospitality.',
  },
  {
    q: 'Can Robbie add AI to my software?',
    a: 'Yes. Robbie can integrate AI features into new or existing software, and checks AI-written code carefully before it is released.',
  },
  {
    q: 'How does Robbie approach cyber security and digital safety?',
    a: 'Security is part of the build from the start, including passwordless sign-in, keeping each business’s data separate and handling personal information with care.',
  },
  {
    q: 'Is Robbie available for freelance work?',
    a: 'Yes. Robbie freelances, mostly through Nomadic Media Studios, and is open to the right work.',
  },
]
