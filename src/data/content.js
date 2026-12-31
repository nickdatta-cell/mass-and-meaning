import live from './projects.json'
/* ------------------------------------------------------------------
   MASS & MEANING content model.
   Everything the site displays lives here. Items marked CONFIRM need
   a human check before the site is opened to search engines.
------------------------------------------------------------------- */
/* Addresses on Contact. CONFIRM: each one must be forwarded to a real inbox (Porkbun, Email Forwarding). The second one also gets the briefs from the form. */
export const mails = [
  { to: 'hello@massmeaning.com', h: 'Questions, or just hello' },
  { to: 'projects@massmeaning.com', h: 'You have a project' },
  { to: 'join@massmeaning.com', h: 'You want to work with us' },
]
export const site = {
  name: 'Mass & Meaning',
  domain: '',            // CONFIRM: set once the domain is chosen. Used for canonical links and the sitemap.
  email: live.settings?.email || 'hello@massmeaning.com', // footer, privacy and Contact
  linkedin: live.settings?.linkedin || 'https://www.linkedin.com/company/massmeaning',  // Site settings in Sanity win over these
  instagram: live.settings?.instagram || 'https://www.instagram.com/massmeaning',
  facebook: live.settings?.facebook || 'https://www.facebook.com/profile.php?id=61598153016655',
  showreel: live.settings?.showreel || '',  // from Sanity, Site settings. Empty: the homepage plays the placeholder.
  // Paste a form endpoint (Formspree, Getform or your own) to receive messages.
  formEndpoint: import.meta.env?.VITE_FORM_ENDPOINT || '',
  intro: 'Mass & Meaning is a global design, creative and consultancy agency based in the US, Europe and Asia. We take things that are hard to explain and make them easy to see, hold and remember.',
  short: 'A global design, creative and consultancy agency. US, Europe and Asia.',
}

// CONFIRM: the legal company behind the site. Shown in the Privacy Policy and the Terms once filled in.
export const company = { name: '', address: '', number: '' }

export const nav = [
  { href: '/work', label: 'Work' },
  { href: '/expertise', label: 'Expertise' },
  { href: '/industries', label: 'Industries' },
  { href: '/studio', label: 'Studio' },
]

/* ---------------- WORK ----------------
   Every entry is earlier work by people on the team. Pictures are in public/work/<slug>.webp.
   CONFIRM credits, permissions and exact roles before launch.          */
const local = [
  {
    slug: 'artemis', title: 'Artemis', line: 'For All Humanity', client: 'NASA', sector: 'Defense and aerospace',
    tags: ['Campaign', 'Outdoor', 'Web'], 
    summary: 'A campaign about returning to the Moon had to reach people passing a billboard and people who had come looking for more. \u201cFor All Humanity\u201d connected the outdoor work and the web experience.',
  },
  {
    slug: 'm-pact', title: 'M\u2011PACT', line: 'One identity, read from across the floor and across a desk', client: 'Ultra Defense Corp', sector: 'Defense and aerospace',
    tags: ['Brand', 'Product imagery', 'Launch'], 
    summary: 'The brief put the identity in two very different places: on the floor at SHOT Show and on a procurement officer\u2019s desk. The brand and launch imagery had to work at a glance and reward a closer look.',
    two: true,
  },
  {
    slug: 'cop28', title: 'Pathway to COP28', line: 'Three visitors, three different questions', client: 'COP28 UAE', sector: 'Institutions',
    tags: ['Web', 'Information design'], 
    summary: 'A delegate, a journalist and a member of the public arrive at the same summit website with different questions. The design challenge was to give each of them a way into the information.',
  },
  {
    slug: 'samba', title: 'Samba', line: 'Now it\u2019s your turn', client: 'adidas', sector: 'Culture and consumer',
    tags: ['Web experience'], 
    summary: 'An instantly recognizable shoe gave people a starting point for telling a story of their own. The Samba web experience invited visitors to take part.',
  },
  {
    slug: 'dunkirk', title: 'Dunkirk', line: 'How much of a story can one image carry?', client: 'Feature film', sector: 'Film and broadcast',
    tags: ['Key art', 'Campaign'], 
    summary: 'The key art and campaign imagery for Dunkirk take on the scale of a historical event within the limits of a film poster.',
  },
  {
    slug: 'weapon-hunter', title: 'The Weapon Hunter', line: 'An invitation to a hands-on history series', client: 'Smithsonian Channel', sector: 'Film and broadcast',
    tags: ['Key art', 'Broadcast'], 
    summary: 'A hands-on military history series needed an invitation for a broad television audience. The series identity and key art gave viewers a way into the subject before the first episode began.',
  },
  {
    slug: 'boyd-institute', title: 'Boyd Institute', line: 'Big ideas on the smallest screen', client: 'The Boyd Institute', sector: 'Institutions',
    tags: ['Brand', 'Web'], 
    summary: 'An identity and a mobile-first website brought a strategy institute\u2019s ideas to a policy audience. The smallest screen gave the team a useful test of how the identity would carry a substantial argument.',
  },
]

// Projects come from Sanity (scripts/content.mjs writes projects.json before every build).
// The list above is only used when Sanity has none or can't be reached.
const MORE = { artemis: [{ src: '/work/artemis-2.webp', alt: 'Artemis campaign wall with portraits of the crew' }], 'm-pact': [{ src: '/work/m-pact-2.webp', alt: 'Trade show advertisement for Ultra Defense Corp ammunition' }] }
/** Every project page, also the ones only people with the link can open. */
export const cases = (live.projects?.length ? live.projects : local).map((w) => ({ image: `/work/${w.slug}.webp`, thumb: `/work/${w.slug}-s.webp`, gallery: MORE[w.slug] || [], ...w }))
export const work = cases.filter((w) => !w.unlisted)
const order = live.featured?.length ? live.featured : live.projects?.length ? work.slice(0, 7).map((w) => w.slug) : ['dunkirk', 'm-pact', 'artemis', 'weapon-hunter', 'samba', 'cop28', 'boyd-institute']
export const featured = order.map((s) => work.find((w) => w.slug === s)).filter(Boolean)

/* ---------------- EXPERTISE ---------------- */
export const services = [
  {
    id: 'strategy', name: 'Strategy', short: 'How do we explain what makes this different?',
    statement: 'We ask the founder, the engineer and the person who talks to customers every day. Then we choose one sentence they can all stand behind.',
    groups: [
      { h: 'Listen', items: ['Audience interviews', 'Category and competitor study', 'Review of what you publish now'] },
      { h: 'Decide', items: ['Positioning', 'Naming', 'Message hierarchy'] },
      { h: 'Check', items: ['Evidence for every claim', 'Message testing', 'Who approves what'] },
      { h: 'You take away', items: ['One core idea in a sentence', 'Messages for each audience', 'A list of proof'] },
    ],
  },
  {
    id: 'brand', name: 'Brand and design', short: 'How will people recognize us?',
    statement: 'We test the identity on the stand, the website and the document your buyer takes home, starting with whichever is hardest.',
    groups: [
      { h: 'Identity', items: ['Visual and verbal identity', 'Art direction', 'Typography'] },
      { h: 'Motion', items: ['Motion principles', 'Titles and sign-offs', 'Sound direction'] },
      { h: 'In use', items: ['Trade show stands', 'Documents and proposals', 'Packaging'] },
      { h: 'You take away', items: ['Guidelines people open twice', 'Templates', 'Master files'] },
    ],
  },
  {
    id: 'production', name: 'Digital and production', short: 'What will people see and use?',
    statement: 'Can a customer tell where their payment is, and what to do next? We design the screen, the film and the object around the moment that matters.',
    groups: [
      { h: 'Product', items: ['User journeys', 'Prototypes', 'Product UI and design systems'] },
      { h: 'Web', items: ['Websites, designed and built', 'Launch and campaign sites', 'Accessibility'] },
      { h: 'Film and 3D', items: ['Film and photography', 'Animation', '3D and technical visualization'] },
      { h: 'You take away', items: ['A working product flow', 'Finished films and stills', 'Source files'] },
    ],
  },
  {
    id: 'distribution', name: 'Distribution and activation', short: 'How will the work reach people?',
    statement: 'We choose the setting, the audience and the timing, and give each channel its own edit.',
    groups: [
      { h: 'Plan', items: ['Launch planning', 'Channel selection', 'Media coordination'] },
      { h: 'Adapt', items: ['Campaign adaptations', 'Social edits', 'Sales material'] },
      { h: 'Be there', items: ['Trade shows and events', 'Demo days', 'Press briefings'] },
      { h: 'You take away', items: ['A launch plan with owners', 'Edits for each channel', 'A baseline to measure against'] },
    ],
  },
]

/* CONFIRM scope, price and availability of all three. */
export const engagement = [
  { name: 'Brand & Digital Review', meta: 'Four weeks', hot: true,
    body: 'We put your current materials next to the product, listen to the people who sell it and use it, and prototype one important change. You keep the findings and a prioritized roadmap.' },
  { name: 'Project', meta: 'Defined start and finish',
    body: 'A launch, an identity, a product or a film. One team from the first look at the problem to the day the work goes out.' },
  { name: 'Retained team', meta: 'From three months',
    body: 'Ongoing design, production and iteration with the same people. We agree what each quarter is for and check it against the baseline.' },
]

export { industries } from './industries.js'

/* ---------------- STUDIO ---------------- */
export const principles = [
  { h: 'Say the thing plainly.', p: 'If a sentence could be about any company in your category, it isn\u2019t finished.' },
  { h: 'Show the work.', p: 'A drawing next to its explanation, close enough to check one against the other, does more than a list of adjectives.' },
  { h: 'Keep one group accountable.', p: 'The people who decide the positioning are in the room when the first screen is designed and when the film is cut.' },
  { h: 'Plan for review from the start.', p: 'We agree early which details can be shown, who can check them and who can stop a release.' },
]
/* How a project runs: the line on Expertise. CONFIRM the weeks in `kinds`: they are typical plans, not promises. One number per step, in weeks. */
export const process = [
  { h: 'Audit', say: 'Show us everything.', hit: 'everything.', p: 'We put your current material next to the product and listen to the people who sell it and use it. Then we agree on the problem, and on what can be shown in public.', get: ['The problem on one page', 'A list of what can be shown', 'A starting point to measure against'], need: 'Whatever you have today, and time with the people who know it best.' },
  { h: 'Position', say: 'It all becomes one idea.', hit: 'one idea.', p: 'We choose the audience and the decision they face, and write the idea in one sentence. Every claim gets its evidence next to it.', get: ['The idea in one sentence', 'Evidence for each claim', 'Who approves what'], need: 'One person who can say yes.' },
  { h: 'Build', say: 'You see it while it\u2019s still rough.', hit: 'still rough.', p: 'We start with the hardest part: the smallest icon, the most confusing screen or the film with the sound off. What we learn there goes into everything else.', need: 'Honest reactions, early. That\u2019s when changes are cheap.' },
  { h: 'Place', say: 'Now it meets people.', hit: 'people.', p: 'We choose the setting and the timing, and give each channel its own edit. Everyone knows who publishes, and who can stop it.', get: ['A launch plan with names', 'An edit for each channel', 'Files your team can use'], need: 'Your date, and the people who press publish.' },
  { h: 'Measure', say: 'Then we see what it weighs.', hit: 'what it weighs.', p: 'We compare with the starting point from week one: what people understand now, and what they do next. Then we pick the next change together.', get: ['Before and after, side by side', 'What people understood', 'The next change to make'], need: 'The numbers you already keep, such as inquiries or sales calls.' },
]
export const kinds = [
  { id: 'brand', name: 'Brand', thing: 'bag', weeks: [1, 2, 6, 1, 2], get: ['Name, logo and type', 'Templates your team can use', 'Guidelines people read'] },
  { id: 'website', name: 'Website', thing: 'computer', weeks: [1, 2, 8, 1, 2], get: ['A prototype you can click', 'The website itself', 'An editor your team can use'] },
  { id: 'product', name: 'Product', thing: 'terminal', weeks: [2, 2, 10, 1, 3], get: ['A prototype people have tried', 'Every screen and state', 'A design system for your developers'] },
  { id: 'packaging', name: 'Packaging', thing: 'can', weeks: [1, 2, 6, 2, 1], get: ['Samples you can hold', 'Print-ready files', 'Rules for the next flavor or size'] },
  { id: 'campaign', name: 'Campaign', thing: 'megaphone', weeks: [1, 2, 4, 2, 3], get: ['One idea for every channel', 'Pictures, films and lines', 'Versions for each audience'] },
  { id: 'film', name: 'Film', thing: 'camera', weeks: [1, 1, 5, 1, 2], get: ['A storyboard', 'The main film', 'Short cuts for every channel'] },
  { id: 'stand', name: 'Events', thing: 'shop', weeks: [1, 2, 7, 1, 1], get: ['The trade show stand or the stage', 'What plays on the screens', 'What people take home'] },
  { id: 'consultancy', name: 'Consultancy', thing: 'compass', weeks: [1, 2, 2, 1, 2], get: ['A clear recommendation', 'One important change, as a prototype', 'A roadmap with priorities'], p: 'We start with the hardest question and test our answer on something real, such as one page, one pitch or one process. What holds up goes into the plan.' },
]
export const regions = ['US', 'Europe', 'Asia']
export const story = [
  'Some of the hardest companies to understand have the most interesting things to show. That\u2019s where Mass & Meaning begins.',
  'Someone walking past a trade show stand gives you a couple of seconds. The engineer who takes the document back to the office might spend half an hour on a single page. Chances are, you need both of them.',
  'We work with people who have spent years getting something right. By the time we meet them, they often have a product, a room full of expertise and several perfectly reasonable ways of describing what they do. Ask the founder, the engineer and the person who speaks to customers every day and you\u2019ll hear three different stories. We want to hear all three. Then we ask them to show us.',
  'Before this we spent years in film and music, consumer brands, digital products and defense. Put those people at one table and the conversation changes. A question about positioning can change the first screen of a product. An editor can find the sentence that should have been on the homepage all along.',
  'We care about what happens after launch, too. Can the sales team explain it? Can the customer use it? Can the next person to make something for the company tell what belongs?',
  'That\u2019s what we mean by giving weight to ideas.',
]
/* What each earlier trade taught us, with three pieces of work: a project (its web address) or a client name from the logo list. */
export const trades = [
  { h: 'Film and music', p: 'Taught us how much a change in timing can do, and how much of a story one image can carry before anyone has heard a word of it.', img: 'tr-film', alt: 'A giant film projector throws an orange beam through a dark hall while four people look up', picks: ['dunkirk', 'weapon-hunter', 'Warner Bros.'] },
  { h: 'Consumer brands', p: 'Taught us how little you need to recognize something familiar. The outline of a shoe can be enough.', img: 'tr-consumer', alt: 'A running shoe the size of a building with an orange sole, people walking past it', picks: ['samba', 'Nike', 'McDonald\u2019s'] },
  { h: 'Digital products', p: 'Taught us to look closely at what people actually do next. Three visitors can land on the same page with three different questions.', img: 'tr-digital', alt: 'A field of keys as big as a city square, one person standing on the only orange one', picks: ['cop28', 'boyd-institute', 'Microsoft'] },
  { h: 'Defense and aerospace', p: 'Taught us to ask early which details can be shown, who can check them and where they belong.', img: 'tr-defense', alt: 'A satellite wrapped in orange foil hangs in a dark hangar above five technicians', picks: ['m-pact', 'artemis', 'Spire'] },
]
/* Roles, never names (Nick, 24 December 2026). */
export const roles = [
  { h: 'Brand and strategy', p: 'Works with your leadership on what the company needs to stand for and how people should meet it. More than fifteen years of creative direction across identity, digital, motion and print.' },
  { h: 'Creative', p: 'Takes the idea from the first sketch to the finished identity, website or frame, and looks after how it all holds together.' },
  { h: 'Client services', p: 'Agrees the scope, brings the right people into the room and keeps reviews and delivery on track. You always know what happens next and who is responsible for it.' },
  { h: 'The people around them', p: 'Directors, editors, composers, 3D artists, engineers and media buyers join for the briefs that need them.' },
]
export const continents = [
  { h: 'Americas', c: 'United States', zone: 'America/New_York', t: 'Eastern time', p: 'Where much of our work has gone out into the world: a campaign for NASA, a launch at SHOT Show, a series for the Smithsonian Channel. America taught us to get to the point, and to make it big enough to read from across a hall.' },
  { h: 'Europe', c: 'The Netherlands', zone: 'Europe/Amsterdam', t: 'Local time', p: 'The Dutch design tradition is close to home: clear forms, strong grids and the habit of asking why something is there at all. We bring that question to every brief.' },
  { h: 'Asia', c: 'Thailand', zone: 'Asia/Bangkok', t: 'Local time', p: 'The first of us to see the morning. When America closes its laptops, Thailand is starting the next day, so a question asked in the evening can have an answer by breakfast.' },
]
/* Names from the team\u2019s earlier work. CONFIRM permission for each name and logo. */
const names = ['NASA', 'Spire', 'Microsoft', 'Nike', 'United Nations', 'adidas', 'Cisco', 'Mercedes-Benz', 'American Airlines', 'NBA', 'LinkedIn', 'Hyundai', 'Land Rover', 'Workday', 'CBS', 'Warner Bros.', 'McDonald\u2019s', 'PepsiCo']
export const roster = live.clients?.length ? live.clients.map((c) => c.title) : names
export const liveMarks = Object.fromEntries((live.clients || []).filter((c) => c.mark).map((c) => [c.title, c.mark]))
