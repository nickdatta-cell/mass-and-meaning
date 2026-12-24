import { principles, story, regions, roster } from '../data/content.js'
import { rise, read, reduced } from '../ui/fx.js'
import { reelHTML, mountReel } from '../ui/reel.js'
export default {
  title: 'Studio', description: 'A global design, creative and consultancy agency. US, Europe and Asia.',
  render: () => /* html */ `<header class="top ink" data-tone="light"><h1 data-up>Studio</h1><p data-up>Mass is everything that went into making it real. Meaning is what someone else takes away.</p></header>
    ${reelHTML()}
    <section class="so ash" data-tone="dark">${story.map((p) => `<p data-read>${p}</p>`).join('')}</section>
    <section class="wh emb" data-tone="dark"><h2 class="lab">Where we are</h2>${regions.map((r) => `<span data-up>${r}</span>`).join('')}</section>
    <section class="st ash" data-tone="dark"><h2 class="h" data-up>What we hold on to</h2><ol class="rows">${principles.map((p) => `<li><h3 data-up>${p.h}</h3><p data-up>${p.p}</p></li>`).join('')}</ol></section>
    <section class="ro ash" data-tone="dark"><h2 class="lab">People on our team have worked for</h2><ul>${roster.map((r) => `<li><span>${r}</span></li>`).join('')}</ul><p class="note">Work done before Mass &amp; Meaning.</p></section>`,
  mount({ root }) { const off = mountReel(root, { reduced: reduced() }); rise(root); read(root); return { destroy: off } },
}
