import gsap from 'gsap'
import { site, work, industries, mails } from '../data/content.js'
import { live } from '../ui/live.js'
import { reduced, rise } from '../ui/fx.js'
import { socials } from '../ui/footer.js'
import { scrollToEl } from '../scroll.js'
import { thud } from '../world/sound.js'
const topics = Object.fromEntries([...work.map((w) => [w.slug, w.title]), ...industries.map((d) => [d.id, d.name])])
const KEY = 'mm-draft'
// CONFIRM the budget ranges with the partners.
const NEED = ['Strategy and naming', 'Brand identity', 'Website or app', 'Campaign', 'Film or motion', 'Trade show or event', 'Packaging or product', 'I\u2019m not sure yet']
const HAVE = ['Starting from zero', 'A written brief', 'An existing brand', 'A live website or product', 'Research', 'A team we\u2019d work with']
const BUDGET = ['Under 25k', '25k to 50k', '50k to 100k', '100k to 250k', 'Over 250k', 'I don\u2019t know yet']
const WHEN = ['As soon as possible', 'Within 3 months', '3 to 6 months', 'Later this year or next', 'Just exploring']
const opts = (name, list, type) => `<div class="opts">${list.map((v) => `<label><input type="${type}" name="${name}" value="${v}"><span>${v}</span></label>`).join('')}</div>`
const field = (name, label, attr = '', area) => `<label class="field"><span>${label}</span>${area ? `<textarea name="${name}" rows="${area}" ${attr}></textarea>` : `<input name="${name}" ${attr}>`}</label>`
const STEPS = [
  ['What do you need?', 'Pick as many as you like.', opts('need', NEED, 'checkbox')],
  ['What are you trying to explain?', 'The product, the idea or the problem. Plain words are best. Please leave out confidential details.', field('message', 'In a few sentences', 'required aria-describedby="cerr"', 4)],
  ['What do you want to happen?', 'Picture the day after it goes live. What do people do, think or say that they don\u2019t today?', field('outcome', 'What should be different', '', 3) + field('audience', 'Who has to get it? Buyers, engineers, voters, fans', '')],
  ['Where are you now?', 'So we know what we\u2019d be building on.', opts('have', HAVE, 'checkbox') + `<label class="field field--sel"><span>Your industry</span><select name="industry"><option value="">Choose one</option>${industries.map((d) => `<option>${d.name.replace(/&/g, '&amp;')}</option>`).join('')}<option>Something else</option></select></label>`],
  ['What\u2019s the budget?', 'A range is enough. It helps us suggest the right size of project, and it isn\u2019t a commitment.', `<div class="opts opts--s"><label><input type="radio" name="currency" value="USD" checked><span>USD $</span></label><label><input type="radio" name="currency" value="EUR"><span>EUR \u20ac</span></label></div>` + opts('budget', BUDGET, 'radio')],
  ['When do you need it?', 'If there\u2019s a launch, a show or a board meeting, tell us the date.', opts('timing', WHEN, 'radio') + field('date', 'A fixed date, if there is one', '')],
  ['Who are you?', 'We\u2019ll reply by email.', `<div class="two">${field('name', 'Your name', 'autocomplete="name" required aria-describedby="cerr"')}${field('email', 'Email', 'type="email" autocomplete="email" required aria-describedby="cerr"')}${field('company', 'Company (optional)', 'autocomplete="organization"')}${field('role', 'Your role (optional)', 'autocomplete="organization-title"')}${field('place', 'City or time zone (optional)', '')}${field('link', 'Website (optional)', 'inputmode="url" autocomplete="url"')}</div>`],
  ['All good?', 'Check it, change anything, then send.', '<dl class="sum"></dl>'],
]
const LABEL = [['need', 'You need', 0], ['message', 'To explain', 1], ['outcome', 'What should change', 2], ['audience', 'For', 2], ['have', 'You have', 3], ['industry', 'Industry', 3], ['budget', 'Budget', 4], ['timing', 'Timing', 5], ['date', 'Fixed date', 5], ['name', 'Name', 6], ['email', 'Email', 6], ['company', 'Company', 6], ['role', 'Role', 6], ['place', 'Place', 6], ['link', 'Website', 6]]
export default { ending: true,
  name: 'Contact', title: 'Contact and project inquiries', description: 'Tell us what you\u2019re trying to explain, what you want to happen, your budget and your timing.',
  render: () => /* html */ `<section class="ct emb" data-tone="dark"><h1 class="sr">Start a project</h1><div class="ct__3d"><canvas aria-hidden="true"></canvas></div>
    <form id="cform" novalidate><div class="ct__top"><p class="lab" id="cn" aria-live="polite">1 of ${STEPS.length}</p><div class="ct__bar" aria-hidden="true">${STEPS.map(() => '<i></i>').join('')}</div></div>
      <p class="chip" id="about" hidden><span></span><button type="button">Remove</button></p>
      <div class="ct__q">${STEPS.map(([q, h, body], i) => `<fieldset data-i="${i}"${i ? ' hidden' : ''}><legend tabindex="-1">${q}</legend><p class="ct__h">${h}</p>${body}</fieldset>`).join('')}</div>
      <p class="err" id="cerr" role="alert"></p>
      <div class="ct__go"><button type="button" class="ct__back" id="cback" hidden>Back</button><button class="btn" type="submit" id="cnext">Next</button><button type="button" class="ct__back" id="ccopy" hidden>Copy my brief</button><a class="ct__or" href="#write">Or email us</a></div><p class="ct__p" id="cpriv" hidden>We only use this to answer you. Read our <a href="/privacy" data-link>Privacy Policy</a>.</p></form>
    <div id="cdone" hidden tabindex="-1"><h2>Thank you, we have it.</h2><p>We\u2019ll reply by email.</p></div></section>
    <section class="st wr emb" id="write" data-tone="dark"><h2 class="h mm" data-up>Or just <strong>write to us.</strong></h2><ul>${mails.map((m) => `<li><p>${m.h}</p><a href="mailto:${m.to}">${m.to.split('@')[0]}@massmeaning.com</a><button type="button" data-copy="${m.to}">Copy</button></li>`).join('')}</ul><div class="wr__s"><p>Follow us</p>${socials()}</div></section>`,
  mount({ root }) {
    const $ = (q) => root.querySelector(q), form = $('#cform'), el = form.elements, err = $('#cerr'), sets = [...root.querySelectorAll('fieldset')], bars = [...root.querySelectorAll('.ct__bar i')], next = $('#cnext'), back = $('#cback'), copy = $('#ccopy'), last = STEPS.length - 1, red = reduced()
    let i = 0, fromReview = false
    const read = () => { const d = {}; for (const [k, v] of new FormData(form)) { const t = String(v).trim(); if (t) d[k] = d[k] ? `${d[k]}, ${t}` : t } if (d.budget && !/know/.test(d.budget)) d.budget = `${d.budget} ${d.currency}`; return d }
    // answers stay in this tab, so a wrong turn never costs anyone their work
    const save = () => { try { const d = {}; for (const [k, v] of new FormData(form)) (d[k] = d[k] || []).push(v); sessionStorage.setItem(KEY, JSON.stringify(d)) } catch (e) {} }
    try { const d = JSON.parse(sessionStorage.getItem(KEY) || '{}'); for (const f of form.querySelectorAll('input,textarea,select')) { const v = [].concat(d[f.name] ?? []); if (!v.length) continue; if (/radio|checkbox/.test(f.type)) f.checked = v.includes(f.value); else f.value = v[0] } } catch (e) {}
    let about = topics[new URLSearchParams(location.search).get('about')] || ''; const chip = $('#about')
    if (about) { chip.hidden = false; chip.firstElementChild.textContent = `About ${about}` }
    chip.querySelector('button').addEventListener('click', () => { about = ''; chip.hidden = true })

    // the logo is a machine here: every answer adds a part that shows what you said
    const cv = $('.ct__3d canvas'), phone = innerWidth <= 820, vals = (n, list) => { const on = [...form.querySelectorAll(`[name=${n}]:checked`)].map((e) => e.value); return list.map((v) => on.includes(v)) }
    const state = () => ({ step: i, need: vals('need', NEED), have: vals('have', HAVE), text: el.message.value.trim(), out: el.outcome.value.trim(), aud: el.audience.value.trim(), budget: vals('budget', BUDGET).indexOf(true), timing: vals('timing', WHEN).indexOf(true), name: el.name.value.trim(), thing: industries.find((d) => d.name === el.industry.value)?.hero || (el.industry.value ? 'robot' : '') })
    const lv = live(cv, async () => { const { Machine } = await import('../three/machine.js'); const m = await Machine.make(cv, { phone, onLand: (k) => thud(k * 0.6) }); m.set(state()); return m }, { still: (k) => `/things/st-ct-${k}.webp` })
    const mass = () => { lv.pose(i); lv.scene?.set(state()) }
    const mv = (e) => { if (e.pointerType === 'mouse') lv.scene?.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); if (hold !== null) { lv.scene?.turn((e.clientX - hold) / innerWidth); hold = e.clientX } }; let hold = null
    $('.ct').addEventListener('pointermove', mv); cv.addEventListener('pointerdown', (e) => { hold = e.clientX }); const drop = () => { hold = null }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop)

    const sum = () => { const d = read(); $('.sum').replaceChildren(...LABEL.filter(([k]) => d[k]).map(([k, l, s]) => { const w = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'), b = document.createElement('button'); t.textContent = l; v.textContent = d[k]; b.type = 'button'; b.textContent = 'Edit'; b.setAttribute('aria-label', `Edit ${l.toLowerCase()}`); b.addEventListener('click', () => { fromReview = true; go(s) }); w.append(t, v, b); return w })) }
    const go = (n, quiet) => {
      const way = n > i ? 1 : -1; i = n; if (i === last) { sum(); fromReview = false }
      sets.forEach((s, k) => { s.hidden = k !== i }); bars.forEach((b, k) => b.classList.toggle('is-on', k <= i)); $('#cn').textContent = `${i + 1} of ${STEPS.length}`
      back.hidden = i === 0; copy.hidden = $('#cpriv').hidden = i !== last; next.textContent = i === last ? 'Send' : fromReview ? 'Done' : 'Next'; err.textContent = ''; mass()
      if (quiet) return
      if (scrollY > 40) scrollTo({ top: 0, behavior: red ? 'auto' : 'smooth' })
      sets[i].querySelector('legend').focus({ preventScroll: true })
      if (!red) gsap.fromTo(sets[i].querySelectorAll('legend,.ct__h,.opts label,.field,.sum>div'), { x: 60 * way, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: 'expo.out', stagger: 0.025, clearProps: 'all' })
    }
    const RULE = { message: [1, (v) => !!v, 'Tell us what you\u2019re working on, in a sentence or two.'], name: [6, (v) => !!v, 'Add your name.'], email: [6, (v) => /^\S+@\S+\.\S+$/.test(v), 'Check the email address so we can reply.'] }
    const check = (step) => { for (const [k, [s, ok, msg]] of Object.entries(RULE)) { if (step !== undefined && s !== step) continue; const bad = !ok(el[k].value.trim()); el[k].setAttribute('aria-invalid', String(bad)); if (bad) { if (s !== i) go(s); err.textContent = msg; el[k].focus(); return false } } return true }
    form.addEventListener('input', (e) => { save(); mass(); err.textContent = ''; e.target.removeAttribute('aria-invalid') }); form.addEventListener('change', mass)
    back.addEventListener('click', () => go(i - 1))
    copy.addEventListener('click', async () => { const d = read(), t = LABEL.filter(([k]) => d[k]).map(([k, l]) => `${l}: ${d[k]}`).join('\n'); try { await navigator.clipboard.writeText(t); copy.textContent = 'Copied' } catch { copy.textContent = 'Couldn\u2019t copy' } setTimeout(() => { copy.textContent = 'Copy my brief' }, 2000) })
    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      if (i < last) { if (check(i)) go(fromReview ? last : i + 1); return }
      if (!check()) return
      // no form service yet: the visitor's own mail app opens with the whole brief in it
      if (!site.formEndpoint) { const d = read(), t = LABEL.filter(([k]) => d[k]).map(([k, l]) => `${l}: ${d[k]}`).join('\n'); location.href = `mailto:${mails[1].to}?subject=${encodeURIComponent(`New project: ${d.company || d.name}`)}&body=${encodeURIComponent(about ? `About ${about}\n${t}` : t)}`; err.textContent = `Your mail app opens with everything filled in. Press send there and it reaches us. Nothing opened? Copy your brief and mail it to ${mails[1].to}.`; return }
      next.disabled = true
      try { const r = await fetch(site.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...read(), about }) }); if (!r.ok) throw 0; form.hidden = true; const done = $('#cdone'); done.hidden = false; lv.scene?.cheer(); done.focus({ preventScroll: true }); try { sessionStorage.removeItem(KEY) } catch (_) {} }
      catch { err.textContent = 'Your message didn\u2019t send. It\u2019s still here, so you can try again.' }
      next.disabled = false
    })
    go(0, true)
    $('.ct__or').addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); scrollToEl('#write', { offset: 0 }) })
    root.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied' } catch { b.textContent = 'Couldn\u2019t copy' } setTimeout(() => { b.textContent = 'Copy' }, 1800) })); rise(root)
    return { destroy: () => { removeEventListener('pointerup', drop); removeEventListener('pointercancel', drop); lv.destroy() } }
  },
}
