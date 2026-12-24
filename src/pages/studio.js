import { principles, story, regions } from '../data/content.js'
import { rise, read, reduced } from '../ui/fx.js'
import { clientsHTML, mountClients } from '../ui/clients.js'
import { reelHTML, mountReel } from '../ui/reel.js'
export default {
  title: 'Studio', description: 'A global design, creative and consultancy agency. US, Europe and Asia.',
  render: () => /* html */ `<header class="top ink" data-tone="light"><h1 data-up>Studio</h1><p data-up>Mass is everything that went into making it real. Meaning is what someone else takes away.</p></header>
    ${reelHTML()}
    <section class="so ash" data-tone="dark">${story.map((p) => `<p data-read>${p}</p>`).join('')}</section>
    <section class="wh emb" data-tone="dark"><h2 class="lab">Where we are</h2>${regions.map((r) => `<span data-up>${r}</span>`).join('')}</section>
    <section class="st ash" data-tone="dark"><h2 class="h" data-up>What we hold on to</h2><ol class="rows">${principles.map((p) => `<li><h3 data-up>${p.h}</h3><p data-up>${p.p}</p></li>`).join('')}</ol></section>
    ${clientsHTML()}`,
  mount({ root }) { const a = mountReel(root, { reduced: reduced() }), b = mountClients(root), off = () => { a?.(); b() }; rise(root); read(root); return { destroy: off } },
}
