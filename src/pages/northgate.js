import gsap from 'gsap'
import { HEAD, FACTS, weigh } from '../data/northgate.js'
import { rise, reduced } from '../ui/fx.js'
import { live } from '../ui/live.js'
import { thud } from '../world/sound.js'
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const need = HEAD.filter((w) => !w.heavy).length, NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
export default {
  title: 'Northgate', description: 'A small game about how we work. One made-up company, one sentence, three moves.',
  render: () => /* html */ `<section class="ng ink on-dark" data-tone="light" data-step="intro"><canvas aria-hidden="true"></canvas>
      <div class="ng__a" data-s="intro"><h1>Northgate</h1><p class="ng__p">Northgate builds lamps for lighthouses. Good ones. Nobody has heard of them. You have three moves to change that.</p><button type="button" class="btn" data-go="words">Take the job</button><p class="lab">Northgate is made up.</p></div>
      <div class="ng__b" data-s="words" hidden><p class="lab">1 of 3</p><h2>Take out what could be about anyone.</h2><p class="ng__p" data-hint>This is what their website says. Tap the words that would fit any company.</p><div class="ng__k" role="group" aria-label="Words in the sentence">${HEAD.map((w, i) => `<button type="button" data-w="${i}">${w.text}</button>`).join('')}</div><button type="button" class="btn" data-go="facts" hidden>Next</button></div>
      <div class="ng__b" data-s="facts" hidden><p class="lab">2 of 3</p><h2>Put in what people can picture.</h2><p class="ng__p" data-hint>Drop three of these on the floor. The empty ones won\u2019t stay down.</p><div class="ng__f" role="group" aria-label="Things to say about Northgate">${FACTS.map((w, i) => `<button type="button" data-f="${i}">${w.text}</button>`).join('')}</div><button type="button" class="btn" data-go="light" hidden>Next</button></div>
      <div class="ng__b" data-s="light" hidden><p class="lab">3 of 3</p><h2 data-h>Point it at the right people.</h2><p class="ng__p" data-hint>Move the light over the floor. Whoever sees it will come.</p><p class="ng__n"><b>0</b> <span>people</span></p><button type="button" class="ng__t" data-auto>Let it turn by itself</button><button type="button" class="btn" data-go="own" hidden>Now try yours</button></div>
      <form class="ng__b" data-s="own" hidden novalidate><p class="lab">Your turn</p><h2 data-h>What does your first line weigh?</h2><p class="ng__p" data-hint>Type the first sentence of your website. The empty words will leave by themselves.</p><label class="ng__i"><span class="vh">Your sentence</span><input name="line" type="text" maxlength="160" autocomplete="off" placeholder="We are\u2026"></label><div class="ng__o"><button type="submit" class="btn">Drop it</button><a class="ng__t" href="/contact" data-link hidden>Work on it with us</a><button type="button" class="ng__t" data-go="intro">Start over</button></div><p class="lab">What you type stays on this page.</p></form>
      <p class="vh" aria-live="polite" data-say></p></section>
    <section class="ng__e ash" data-tone="dark"><h2 data-up>The company is made up. The problem isn\u2019t.</h2><p data-up>Most good things are described with words that fit everything. We take those out, find the part people can picture, and put it in front of the ones who need it. That is most of the job.</p><p data-up><a class="btn" href="/expertise" data-link>See how we do it</a></p></section>`,
  mount({ root }) {
    const sec = root.querySelector('.ng'), cv = sec.querySelector('canvas'), $ = (q, el = sec) => el.querySelector(q), red = reduced(), phone = innerWidth <= 820, panes = [...sec.querySelectorAll('[data-s]')], say = $('[data-say]'); let step = 'intro', out = 0, inn = 0, total = 1
    const pane = (s) => panes.find((p) => p.dataset.s === s), hint = (t) => { const p = $('[data-hint]', pane(step)); p.textContent = t; say.textContent = t; if (!red) gsap.fromTo(p, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' }) }, next = () => { const b = $('.btn', pane(step)); if (!b.hidden) return; b.hidden = false; if (!red) gsap.fromTo(b, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }) }
    const scene = () => lv.scene
    const word = (o) => { // one of their words
      const i = HEAD.findIndex((w) => w.text === o.text), b = $(`[data-w="${i}"]`); if (step !== 'words' || !b || b.disabled) return
      if (HEAD[i].heavy) { const w = scene()?.words.find((q) => q.text === o.text && !q.off); w && scene().nudge(w); return hint(HEAD[i].text === 'Northgate' ? 'That\u2019s their name. It stays.' : 'That one tells you something. It stays.') }
      b.disabled = true; out++; const w = scene()?.words.find((q) => q.text === o.text && !q.off); w && scene().lift(w); out < need ? hint(`Gone, and nobody misses it. ${NUM[need - out][0].toUpperCase() + NUM[need - out].slice(1)} to go.`) : (hint('Two words left. They were buried under the other four.'), next())
    }
    const lv = live(cv, async () => { const { Northgate } = await import('../three/northgate.js'); return Northgate.make(cv, { phone, onWord: word, onLand: (o) => o.heavy && thud(o.hot ? 1 : 0.4), onCrowd: (n, all) => { total = all; const b = $('.ng__n b'); b.textContent = n; if (step === 'light' && n >= all * 0.72 && $('.btn', pane('light')).hidden) { $('[data-h]', pane('light')).textContent = 'Now they know what Northgate makes.'; hint('Same company, same lamp. Three moves.'); $('[data-auto]').hidden = true; next() } } }) }, { margin: '40% 0px', onReady(s) { sec.classList.add('is-live'); if (location.search.includes('dbg')) window.__n = s; if (step !== 'intro') enter(step) } })
    function enter(s) { const c = scene(); if (!c) return; c.step(s); if (s === 'intro') c.clear(); if (s === 'words') c.say(HEAD); if (s === 'own') c.clear() }
    function go(s) {
      step = s; sec.dataset.step = s; if (s === 'words') { out = 0; sec.querySelectorAll('[data-w]').forEach((b) => { b.disabled = false }) } if (s === 'facts') { inn = 0; sec.querySelectorAll('[data-f]').forEach((b) => { b.disabled = false; b.className = '' }) } if (s === 'light') { $('.ng__n b').textContent = '0'; $('[data-auto]').hidden = false }
      panes.forEach((p) => { p.hidden = p.dataset.s !== s; const b = $('.btn[data-go]', p); if (b && p.dataset.s !== 'intro' && p.dataset.s !== 'own') b.hidden = true }); const p = pane(s); if (!red) gsap.fromTo([...p.children].filter((e) => !e.hidden), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: 'expo.out', delay: 0.15 }); enter(s); const h = $('h1,h2', p); h.tabIndex = -1; h.focus({ preventScroll: true })
      if (s === 'light' && !scene()) next()
    }
    const click = (e) => {
      const b = e.target.closest('button'); if (!b) return; if (b.dataset.go) return go(b.dataset.go)
      if (b.dataset.w) return word(HEAD[b.dataset.w])
      if (b.dataset.f) { const f = FACTS[b.dataset.f]; if (b.disabled || inn >= 3) return; b.disabled = true; b.classList.add(f.heavy ? 'is-in' : 'is-out'); scene()?.add({ ...f, hot: f.heavy, feather: !f.heavy }); if (!f.heavy) return hint('Nice thought. Nobody can picture it, so it leaves.'); inn++; inn < 3 ? hint(inn === 1 ? 'You felt that. Two more.' : 'One more.') : (hint('Now you could repeat it to a friend. So can everyone else.'), sec.querySelectorAll('[data-f]').forEach((q) => { q.disabled = true }), next()) }
      if ('auto' in b.dataset) { const c = scene(); if (c) c.auto = true }
    }
    const send = (e) => { e.preventDefault(); const line = $('input').value.trim(); if (!line) return $('input').focus(); const l = weigh(line), f = l.filter((w) => !w.heavy).length, h = l.length - f, num = /\d/.test(line); const c = scene(); if (c) { c.say(l.map((w) => ({ ...w, hot: /\d/.test(w.text) && w.heavy }))); clearTimeout(send.t); send.t = setTimeout(() => c.words.filter((w) => !w.heavy).forEach((w, i) => setTimeout(() => c.words.includes(w) && c.lift(w), i * 260)), 2400) }
      $('[data-h]', pane('own')).textContent = f ? (h ? `${f} of ${l.length} float off.` : 'All of it floats off.') : 'All of it stays down.'; hint(!f && num ? 'Someone could repeat this at dinner. Keep it.' : !f ? 'Nothing empty in there. A number, a place or a thing you can touch would make it heavier.' : num ? 'The number holds. Swap the empty words for something people can picture.' : 'Try again with a number, a place or a thing you can touch.'); $('form a').hidden = false; $('input').blur() }
    const keys = (e) => { if (step !== 'light' || !scene() || !e.key.startsWith('Arrow') || !sec.contains(document.activeElement)) return; e.preventDefault(); const c = scene(); c.auto = false; c.to.x += { ArrowLeft: -1.4, ArrowRight: 1.4 }[e.key] || 0; c.to.z += { ArrowUp: -1.4, ArrowDown: 1.4 }[e.key] || 0 }
    sec.addEventListener('click', click); $('form').addEventListener('submit', send); addEventListener('keydown', keys); rise(root)
    if (!red) gsap.from([...pane('intro').children], { opacity: 0, y: 30, duration: 1, stagger: 0.09, ease: 'expo.out', delay: 0.25 })
    return { destroy() { clearTimeout(send.t); removeEventListener('keydown', keys); lv.destroy() } }
  },
}
