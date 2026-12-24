/* ------------------------------------------------------------------
   MASS & MEANING content model.
   Everything the site displays lives here. Items marked CONFIRM need
   a human check before the site is opened to search engines.
------------------------------------------------------------------- */
export const site = {
  name: 'Mass & Meaning',
  domain: '',            // CONFIRM: set once the domain is chosen. Used for canonical links and the sitemap.
  email: '',             // CONFIRM: shown on Contact and in the footer once filled in.
  linkedin: '',          // CONFIRM: company page. The footer link appears once filled in.
  instagram: '',
  // Paste a form endpoint (Formspree, Getform or your own) to receive messages.
  formEndpoint: import.meta.env?.VITE_FORM_ENDPOINT || '',
  intro: 'Mass & Meaning is a global design, creative and consultancy agency based in the US, Europe and Asia. We build brands, digital products and films for defense, technology and fintech.',
  short: 'A global design, creative and consultancy agency. US, Europe and Asia.',
}

export const nav = [
  { href: '/work', label: 'Work' },
  { href: '/expertise', label: 'Expertise' },
  { href: '/sectors', label: 'Sectors' },
  { href: '/studio', label: 'Studio' },
]

/* ---------------- WORK ----------------
   Every entry is earlier work by people on the team. `cover` is an illustration
   standing in for approved stills: replace the file and set still: true.
   CONFIRM credits, permissions and exact roles before launch.          */
export const work = [
  {
    slug: 'artemis', title: 'Artemis', line: 'For All Humanity', client: 'NASA', sector: 'Defense and aerospace',
    tags: ['Campaign', 'Outdoor', 'Web'], cover: '/work/artemis.webp',
    summary: 'A campaign about returning to the Moon had to reach people passing a billboard and people who had come looking for more. \u201cFor All Humanity\u201d connected the outdoor work and the web experience.',
  },
  {
    slug: 'm-pact', title: 'M\u2011PACT', line: 'One identity, read from across the floor and across a desk', client: 'Ultra Defense Corp', sector: 'Defense and aerospace',
    tags: ['Brand', 'Product imagery', 'Launch'], cover: '/work/mpact.webp',
    summary: 'The brief put the identity in two very different places: on the floor at SHOT Show and on a procurement officer\u2019s desk. The brand and launch imagery had to work at a glance and reward a closer look.',
    two: true,
  },
  {
    slug: 'cop28', title: 'Pathway to COP28', line: 'Three visitors, three different questions', client: 'COP28 UAE', sector: 'Institutions',
    tags: ['Web', 'Information design'], cover: '/work/cop28.webp',
    summary: 'A delegate, a journalist and a member of the public arrive at the same summit website with different questions. The design challenge was to give each of them a way into the information.',
  },
  {
    slug: 'samba', title: 'Samba', line: 'Now it\u2019s your turn', client: 'adidas', sector: 'Culture and consumer',
    tags: ['Web experience'], cover: '/work/samba.webp',
    summary: 'An instantly recognizable shoe gave people a starting point for telling a story of their own. The Samba web experience invited visitors to take part.',
  },
  {
    slug: 'dunkirk', title: 'Dunkirk', line: 'How much of a story can one image carry?', client: 'Feature film', sector: 'Film and broadcast',
    tags: ['Key art', 'Campaign'], cover: '/work/dunkirk.webp',
    summary: 'How much of a story can a single image carry? The key art and campaign imagery for Dunkirk take on the scale of a historical event within the limits of a film poster.',
  },
  {
    slug: 'weapon-hunter', title: 'The Weapon Hunter', line: 'An invitation to a hands-on history series', client: 'Smithsonian Channel', sector: 'Film and broadcast',
    tags: ['Key art', 'Broadcast'], cover: '/work/weapon-hunter.webp',
    summary: 'A hands-on military history series needed an invitation for a broad television audience. The series identity and key art gave viewers a way into the subject before the first episode began.',
  },
  {
    slug: 'boyd-institute', title: 'Boyd Institute', line: 'Big ideas on the smallest screen', client: 'The Boyd Institute', sector: 'Institutions',
    tags: ['Brand', 'Web'], cover: '/work/boyd.webp',
    summary: 'An identity and a mobile-first website brought a strategy institute\u2019s ideas to a policy audience. The smallest screen gave the team a useful test of how the identity would carry a substantial argument.',
  },
]
export const sectors = ['All', 'Defense and aerospace', 'Institutions', 'Film and broadcast', 'Culture and consumer']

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
export const process = [
  { h: 'Audit', p: 'Put the current materials next to the product. Listen to the people selling it and the people using it. Agree on the problem and what can be disclosed.' },
  { h: 'Position', p: 'Choose the audience and the decision they face. Write the core idea in one sentence, and list the evidence.' },
  { h: 'Build', p: 'Start with the most demanding format: the smallest icon, the most confusing screen or the film with the sound off.' },
  { h: 'Place', p: 'Choose the setting and the timing. Give each channel its own edit. Name who publishes and who can stop it.' },
  { h: 'Measure', p: 'Compare with the baseline we agreed. Look at what people understand and what they do next. Decide the next change together.' },
]
export const regions = ['US', 'Europe', 'Asia']
export const story = [
  'Someone walking past a trade show stand gives you a couple of seconds. The engineer who takes the document back to the office might spend half an hour on a single page. Chances are, you need both of them.',
  'We work with people who have spent years getting something right. By the time we meet them, they often have a product, a room full of expertise and several perfectly reasonable ways of describing what they do. Ask the founder, the engineer and the person who speaks to customers every day and you\u2019ll hear three different stories. We want to hear all three. Then we ask them to show us.',
  'We call the substance behind an idea its mass. It\u2019s the engineering, the research, the judgment and the hours that went into making it real. Meaning is what someone else takes away. Sometimes that\u2019s a picture they can\u2019t forget. Sometimes it\u2019s the quiet certainty that a payment is still processing and they can safely close the app.',
]
/* Names from the team\u2019s earlier work. CONFIRM permission for each name and logo. */
export const roster = ['NASA', 'Microsoft', 'Nike', 'United Nations', 'adidas', 'Cisco', 'Mercedes-Benz', 'American Airlines', 'NBA', 'LinkedIn', 'Hyundai', 'Land Rover', 'Workday', 'CBS', 'Warner Bros.', 'McDonald\u2019s', 'PepsiCo']

/* ---------------- LAB: noise lexicon ---------------- */
export const buzz = [
  'innovative', 'innovation', 'cutting-edge', 'cutting edge', 'next-generation', 'next generation', 'next-gen', 'state-of-the-art', 'world-class',
  'best-in-class', 'solutions', 'mission-critical', 'mission critical', 'mission-ready', 'mission-focused', 'mission partner', 'trusted', 'leading', 'leader', 'robust', 'scalable', 'seamless', 'end-to-end', 'holistic', 'synergy', 'synergies', 'leverage', 'leveraging', 'empower',
  'empowering', 'enable', 'enabling', 'transform', 'transformative', 'transformation', 'agile', 'resilient', 'resilience', 'readiness', 'at the edge',
  'tip of the spear', 'force multiplier', 'full-spectrum', 'full spectrum', 'ecosystem', 'paradigm', 'disruptive', 'game-changing', 'game changing',
  'turnkey', 'dedicated', 'committed', 'passionate', 'excellence', 'comprehensive', 'delivering', 'delivers', 'warfighter', 'optimize', 'optimise', 'streamline', 'industry-leading', 'forward-leaning', 'sophisticated', 'unparalleled', 'unmatched', 'premier', 'proven', 'synergize', 'operational excellence', 'value-added', 'visionary',
  // consumer and general-brand clichés (the test is for every sector, not only defense)
  'premium', 'crafted', 'passion', 'authentic', 'iconic', 'refreshing', 'curated', 'elevate', 'elevated', 'inspiring', 'unforgettable', 'lifestyle', 'consumer-centric', 'modern consumer', 'bringing people together', 'moments of joy', 'something bigger', 'world-class'
]

export const labSamples = [
  { label: 'Typical prime', text: 'We are a trusted mission partner delivering innovative, next-generation solutions at the edge. Our dedicated team leverages cutting-edge capabilities to empower the warfighter with resilient, mission-critical technology.' },
  { label: 'Typical startup', text: 'We are transforming defense with a scalable, AI-powered platform that enables seamless, end-to-end autonomy. Our disruptive approach empowers operators to move faster than ever.' },
  { label: 'Specific', text: 'We build the sonar that lets a 60-person crew hear a submarine at forty kilometers. It has run on twelve ships since 2021. Our factory in Duluth ships one unit every nine days.' },
]
