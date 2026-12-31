// One page per service: /expertise/<slug>. What it is, when you need it, what you get, how it runs, the questions people ask.
import { industries, kinds, process } from '../data/content.js'
import { services8, service } from '../data/services.js'
import { pick } from '../ui/picks.js'
import { rise, reduced, mm } from '../ui/fx.js'
import { live } from '../ui/live.js'
import { finHTML } from '../ui/fin.js'
import nf from './notfound.js'
const FLY = ['plane', 'bee']
// "Week 1", "Weeks 2 to 3"
const span = (w, i) => { const a = w.slice(0, i).reduce((x, y) => x + y, 0) + 1, b = a + w[i] - 1; return a === b ? `Week ${a}` : `Weeks ${a} to ${b}` }
export default { ending: true,
  render({ params, path }) {
    const s = service(params[0]); if (!s) return nf.render({})
    const k = kinds.find((x) => x.id === s.kind), total = k.weeks.reduce((a, b) => a + b, 0), rows = s.work.map(pick).join(''), F = s.fields.map((id) => industries.find((d) => d.id === id)).filter(Boolean), N = s.next.map(service)
    return /* html */ `<section class="sv" data-tone="light"><canvas aria-hidden="true"></canvas><div class="sv__t"><nav aria-label="Breadcrumb"><a href="/expertise" data-link>Expertise</a></nav><h1 data-up>${s.name}</h1><p class="mm">${mm(s.say, s.hit)}</p></div></section>
    <section class="sv__w ash" data-tone="dark"><p data-up>${s.what}</p><div><h2>You need this when</h2><ul>${s.fit.map((f) => `<li data-up>${f}</li>`).join('')}</ul></div></section>
    <section class="st ash" data-tone="dark"><h2 class="h mm" data-up>What you <strong>get</strong></h2><ol class="rows">${s.get.map(([h, p]) => `<li><h3 data-up>${h}</h3><p data-up>${p}</p></li>`).join('')}</ol></section>
    <section class="sv__r ink" data-tone="light"><h2 class="h mm" data-up>How it <strong>runs</strong></h2><p class="sv__n" data-up>${total} weeks from the first look to the first check. A typical plan, yours gets its own dates.</p><ol>${process.map((q, i) => `<li style="--w:${k.weeks[i]}"><i aria-hidden="true"></i><h3>${q.h}</h3><small>${span(k.weeks, i)}</small><p>${s.run[i]}</p></li>`).join('')}</ol></section>
    ${rows ? `<section class="iw ash" data-tone="dark"><h2 class="mm" data-up>See it in <strong>our work</strong></h2><div><ul class="pks">${rows}</ul><p class="note">Work by people on our team, before Mass &amp; Meaning.</p></div></section>` : ''}
    <section class="st ash sv__q" data-tone="dark"><h2 class="h mm" data-up>Good to <strong>know</strong></h2><ol class="rows">${s.faq.map(([q, a]) => `<li><h3 data-up>${q}</h3><p data-up>${a}</p></li>`).join('')}</ol></section>
    <section class="sv__l ash" data-tone="dark"><div><h2>Often made together</h2><ul>${N.map((n) => `<li><a href="/expertise/${n.slug}" data-link>${n.name}</a></li>`).join('')}</ul></div><div><h2>Industries that ask for it</h2><ul>${F.map((d) => `<li><a href="/industries/${d.id}" data-link>${d.name}</a></li>`).join('')}</ul></div></section>
    ${finHTML(path, s.ask)}`
  },
  mount({ root, params }) {
    const s = service(params[0]); if (!s) return {}
    const cv = root.querySelector('.sv canvas'), phone = innerWidth <= 820
    const lv = live(cv, async () => { const { Hall } = await import('../three/hall.js'); return Hall.make(cv, [s.thing], { phone, fly: FLY }) }, { still: () => `/img/sv-${s.slug}.webp` })
    rise(root); return { destroy: () => lv.destroy() }
  },
}
export { services8 }
