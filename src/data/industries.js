/* Three sectors with equal standing. `models` picks the 3D objects (src/gl/models.js). */
export const industries = [
  {
    id: 'defense', name: 'Defense and aerospace', short: 'Defense',
    models: [['fighter', 'Aircraft'], ['heli', 'Rotorcraft'], ['satellite', 'Satellite'], ['ship', 'Ship'], ['tank', 'Vehicle'], ['dish', 'Ground station'], ['missile', 'Munition']],
    line: 'What does the engineer need to see?',
    problem: 'A commercial director has a major event coming up. An engineering lead wants accuracy. A communications lead needs to know what can appear in public. The work has to hold together across a stand, a film without sound, a website and a document someone forwards internally.',
    first: 'We take one approved example and show it at two scales. We name the person who reviews technical copy before the first design round.',
    audiences: ['Buyers and program teams', 'Engineers', 'Recruits', 'Press and policy'],
    build: ['Identity and trade show stands', 'Product film and technical visualization', 'Documents built to be forwarded', 'A review path for every claim'],
    watch: 'Unapproved detail in a shared file', work: 'm-pact',
  },
  {
    id: 'technology', name: 'Technology', short: 'Technology',
    models: [['drone', 'Drone'], ['chip', 'Processor'], ['phone', 'Interface'], ['turbine', 'Energy']],
    line: 'Show us the part that makes people lean in.',
    problem: 'A founder can give a compelling demo, yet the homepage reads like everyone else\u2019s. A product team has added ten features and lost the thread of its first-use experience. A launch story has to hold up when a buyer opens the product.',
    first: 'We ask for the demo and watch for the moment a person gets a useful result. Then we design the path from the opening claim to that moment.',
    audiences: ['First-time users', 'Enterprise buyers', 'Investors', 'New hires'],
    build: ['Positioning and naming', 'Websites and launch campaigns', 'Product UI and first-use flows', 'Demo films'],
    watch: 'A headline any competitor could use', work: '',
  },
  {
    id: 'fintech', name: 'Fintech', short: 'Fintech',
    models: [['card', 'Payment cards'], ['phone', 'Banking app'], ['dome', 'Institution']],
    line: 'It says sent. Has the money arrived yet?',
    problem: 'A payer sees \u201cSent.\u201d Does that mean the instruction was received, the funds have left or the recipient has been paid? Product, brand, operations and compliance each need the answer to survive scrutiny.',
    first: 'We map the actual states with your product team. Then we design the words, the hierarchy and the next action around each one.',
    audiences: ['Payers and recipients', 'Operations', 'Compliance', 'Investors'],
    build: ['Brand identity in a crowded category', 'Payment and account flows', 'Plain language for every state', 'Reporting and investor material'],
    watch: 'A status nobody can explain', work: '',
  },
]
