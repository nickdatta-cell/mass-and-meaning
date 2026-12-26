import { makes } from './makes.js'
// Sixteen industries. The object that lies in the pile on the homepage is public/img/<id>.webp, with bg taken from its edge;
// the big picture is /cms/in-<id>.webp (from Sanity), `x` is where its subject stands from left to right, `picks` adds clients to the work.
const DARK = ['defense', 'automotive', 'technology', 'manufacturing', 'healthcare', 'fashion', 'travel', 'impact']
const MORE = {
  defense: [0.52, 'A satellite wrapped in orange foil hangs in a dark hangar above five technicians', ['Spire']],
  automotive: [0.6, 'A car wheel as tall as a building with an orange brake caliper, four people beside it', ['Mercedes-Benz', 'Hyundai', 'Land Rover']],
  technology: [0.5, 'A field of keys as big as a city square, one person standing on the only orange one', ['Microsoft', 'Cisco']],
  finance: [0.69, 'A blank steel coin ten floors high with a glowing orange edge', []],
  manufacturing: [0.68, 'Two gears taller than a house with one orange tooth, four workers on the floor', []],
  energy: [0.64, 'A light bulb the size of a building lies on its side, its orange coil glowing', []],
  healthcare: [0.64, 'A medicine capsule as large as a building, half steel and half orange', []],
  food: [0.71, 'A burger, a carton of orange fries and a drink as tall as a building, five people looking up at them', ['PepsiCo', 'McDonald\u2019s']],
  cpg: [0.52, 'A running shoe the size of a building with an orange sole, people walking past it', ['Nike', 'PepsiCo']],
  retail: [0.68, 'A black shopping bag as tall as a building with orange tissue paper on top', []],
  fashion: [0.7, 'A steel needle as tall as a tower, its orange thread lying across the floor', ['Nike']],
  travel: [0.62, 'A passenger plane without markings and with an orange tail in a dark hangar, travelers walking toward it', ['American Airlines']],
  arts: [0.7, 'A giant film projector throws an orange beam through a dark hall while four people look up', ['Warner Bros.']],
  family: [0.64, 'A tower of toy blocks as big as houses with one orange block in the middle', []],
  public: [0.58, 'An open book as large as a building with an orange ribbon, people walking on its pages', ['United Nations']],
  impact: [0.65, 'A seedling as tall as a tower breaks through a concrete floor, one of its leaves orange', ['United Nations']],
}
// four 3D objects per industry, in the order of `make`; they live together in /cms/in-<id>.glb (packed as things.tar in Sanity)
const THINGS = {
  defense: 'helmet radar engine radio', automotive: 'car steering seat carkey', technology: 'headphones robot computer camera', finance: 'terminal safe bars letter', manufacturing: 'robotarm gearbox drill hardhat', energy: 'turbine pylon charger solar',
  healthcare: 'stethoscope monitor pillbottle heart', food: 'fries tractor cup burger', cpg: 'spray can perfume parcel', retail: 'cart gift mannequin register', fashion: 'heel glasses bag sewing', travel: 'van plane backpack compass',
  arts: 'mask projector bust piano', family: 'bear joystick train horse', public: 'globe bus megaphone microscope', impact: 'bee pump plant lighthouse',
}
// industries whose objects we drew ourselves as gray devices (render/devices.py, public/things/c-*.glb) instead of the realistic ones
const DRAWN = ['defense', 'automotive', 'technology', 'healthcare', 'food']
// the one that stands for the whole industry in the overview
const HERO = { defense: 'helmet', automotive: 'car', technology: 'robot', finance: 'safe', manufacturing: 'gearbox', energy: 'turbine', healthcare: 'heart', food: 'menu', cpg: 'perfume', retail: 'cart', fashion: 'heel', travel: 'plane', arts: 'bust', family: 'bear', public: 'globe', impact: 'lighthouse' }
// the heavy part of each line
const HIT = { defense: 'what you can\u2019t', automotive: 'nobody notices', technology: 'isn\u2019t finished', finance: 'Design for that.', manufacturing: 'best ad', energy: 'goes out', healthcare: 'kind', food: 'Say so.', cpg: 'Three seconds', retail: 'easy', fashion: 'seen', travel: 'first ten minutes', arts: 'One image', family: 'chosen by adults', public: 'get it', impact: 'good story' }
export const industries = [
  { id: 'defense', name: 'Defense & Aerospace', bg: '#121211', line: 'Show what it does without showing what you can\u2019t.', body: 'The buyer, the operator and the public each need a different version of the same truth. We agree what can be disclosed first, then make that part impossible to misread.', make: ['Brand and launch', 'Trade show stands', 'Technical 3D and film', 'Proposal design'], work: ['m-pact', 'artemis'] },
  { id: 'automotive', name: 'Automotive', bg: '#0E0E0E', line: 'The best feature is often the one nobody notices.', body: 'Software, range and safety are hard to photograph. We find the moment a driver feels the difference and build the film, the interface or the campaign around it.', make: ['Launch films', 'In-car interfaces', 'Configurators', 'Dealer material'], work: [] },
  { id: 'technology', name: 'Tech, Media & Telecoms', bg: '#000000', line: 'If the demo needs a presenter, it isn\u2019t finished.', body: 'Most technology is introduced by the people who built it, in the order they built it. We start with what a person can now do, then work back to how.', make: ['Product design', 'Brand identity', 'Websites', 'Explainer films'], work: ['weapon-hunter'] },
  { id: 'finance', name: 'Banking, Finance & Insurance', bg: '#CFCED0', line: 'Nobody reads the terms. Design for that.', body: 'People want to know where their money is and what happens next. We design the screen, the letter and the brand so the answer is there before the question.', make: ['Product UI', 'Service journeys', 'Brand identity', 'Customer letters people read'], work: [] },
  { id: 'manufacturing', name: 'Manufacturing', bg: '#121211', line: 'Your factory is the best ad you haven\u2019t made.', body: 'Tolerances and lead times sound dry until you see the part being made. We put the process in front of the people who decide.', make: ['Factory films', 'Product 3D', 'Websites and catalogs', 'Sales tools'], work: ['m-pact'] },
  { id: 'energy', name: 'Energy & Utilities', bg: '#E4E3E5', line: 'People notice the power when it goes out.', body: 'Grids, storage and tariffs shape daily life and rarely get explained well. We make long-term plans easy to picture and bills easy to follow.', make: ['Public campaigns', 'Data visualization', 'Customer apps', 'Reports'], work: ['cop28'] },
  { id: 'healthcare', name: 'Healthcare', bg: '#000000', line: 'Clear is kind.', body: 'A patient may read your words on the hardest day of their year. We write and design for that person first, and for the clinician who has forty seconds.', make: ['Patient information', 'Product and app design', 'Brand identity', 'Animation'], work: [] },
  { id: 'food', name: 'Food & Agriculture', bg: '#FDFEFE', line: 'It started in a field. Say so.', body: 'Growers have the story and shoppers have three seconds at the shelf. We connect the two without the usual pictures of sunrise.', make: ['Packaging', 'Origin films', 'Brand identity', 'Retail campaigns'], work: [] },
  { id: 'cpg', name: 'Consumer Goods', bg: '#FD5702', line: 'Three seconds, one shelf, forty rivals.', body: 'Packaging is the smallest billboard you will ever buy. We test it at arm\u2019s length, at thumbnail size and in a bad store before anyone calls it done.', make: ['Packaging systems', 'Brand identity', 'Campaigns', 'E-commerce assets'], work: [] },
  { id: 'retail', name: 'Retail & Commerce', bg: '#D4D4D3', line: 'Make the last step the easy one.', body: 'Window, website, basket, bag. We look for the point where people hesitate and design that first.', make: ['Online stores', 'Campaigns', 'Store design', 'Loyalty'], work: ['samba'] },
  { id: 'fashion', name: 'Fashion', bg: '#010002', line: 'Everyone has seen the lookbook.', body: 'A collection needs an idea people can repeat, not another walk down an empty street. We shape the idea, then the film, the site and the show.', make: ['Art direction', 'Campaign films', 'Web experiences', 'Launches'], work: ['samba'] },
  { id: 'travel', name: 'Travel', bg: '#121211', line: 'Sell the first ten minutes there.', body: 'A list of features never moved anyone. We put people in the place, then get the booking out of their way.', make: ['Destination brands', 'Booking journeys', 'Campaigns', 'Signage'], work: [] },
  { id: 'arts', name: 'Arts & Culture', bg: '#FD4E00', line: 'One image, before anyone buys a ticket.', body: 'A film, a show or a museum gets one chance at a poster. We look for the picture that carries the story and leaves the door open.', make: ['Key art', 'Titles and trailers', 'Exhibition identity', 'Websites'], work: ['dunkirk', 'weapon-hunter'] },
  { id: 'family', name: 'Family & Kids', bg: '#E0DBD9', line: 'Made for children, chosen by adults.', body: 'You have two audiences and one of them can\u2019t read yet. We design for small hands and tired parents at the same time.', make: ['Characters and worlds', 'Apps and games', 'Packaging', 'Learning material'], work: [] },
  { id: 'public', name: 'Public Service & Education', bg: '#D9D9D9', line: 'It belongs to everyone, so everyone has to get it.', body: 'Policy and learning material often speaks to the people who wrote it. We rewrite, restructure and test it with the people who need it.', make: ['Information design', 'Accessible websites', 'Campaigns', 'Learning tools'], work: ['cop28', 'boyd-institute'] },
  { id: 'impact', name: 'Impact', bg: '#0A0A09', line: 'Good intentions still need a good story.', body: 'Donors ask where it goes, partners ask what it changes. We show both, with evidence people can check.', make: ['Campaigns', 'Impact reports', 'Brand identity', 'Films'], work: ['cop28'] },
].map((d) => ({ ...d, hit: HIT[d.id], about: makes[d.id].items.map(([what, helps, get]) => ({ what, helps, get: get.split(/, (?=[A-Z0-9])/) })), stuck: makes[d.id].stuck, x: MORE[d.id][0], alt: MORE[d.id][1], hero: HERO[d.id], things: THINGS[d.id].split(' '), drawn: DRAWN.includes(d.id), picks: [...d.work, ...MORE[d.id][2]], tone: DARK.includes(d.id) ? 'light' : 'dark' }))
