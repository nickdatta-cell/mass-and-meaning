import { industries } from '../data/content.js'
import { rise } from '../ui/fx.js'
export default {
  title: 'Industries', description: 'Sixteen industries, one way of working: find the thing that is hard to explain and make it easy to see.',
  render: () => /* html */ `<header class="top ink" data-tone="light"><h1 data-up>Industries</h1><p data-up>Sixteen fields, and the same problem in each: something good is hard to explain. Pick yours.</p></header>
    <section class="gr" data-tone="light">${industries.map((d) => `<a href="/industries/${d.id}" data-link data-t="${d.tone}" style="background:${d.bg}"><img src="/img/${d.id}-s.webp" srcset="/img/${d.id}-s.webp 560w, /img/${d.id}.webp 1122w" sizes="(max-width:760px) 50vw, 25vw" alt="" loading="lazy"><h2>${d.name}</h2></a>`).join('')}</section>`,
  mount({ root }) { rise(root); return {} },
}
