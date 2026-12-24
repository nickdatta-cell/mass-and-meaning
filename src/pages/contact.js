import { site, work, industries } from '../data/content.js'
import { rise } from '../ui/fx.js'
const topics = Object.fromEntries([...work.map((w) => [w.slug, w.title]), ...industries.map((d) => [d.id, d.name])])
const KEY = 'mm-draft', F = ['name', 'email', 'message', 'company', 'timing']
export default {
  title: 'Contact', description: 'Tell us what you\u2019re trying to explain.',
  render: () => /* html */ `<section class="ct emb" data-tone="dark"><div class="ct__l"><h1 data-up>Tell us what\u2019s hard to explain.</h1><p>What needs to change, who is it for, and is there a date we should know about? A few lines are enough. Please leave out confidential details.</p>${site.email ? `<p>Or write to <a class="link" href="mailto:${site.email}">${site.email}</a></p>` : ''}</div>
    <form id="cform" novalidate><p class="chip" id="about" hidden><span></span><button type="button">Remove</button></p>
      <label class="field"><span>What are you working on?</span><textarea name="message" rows="3" required aria-describedby="cerr"></textarea></label>
      <label class="field"><span>Your name</span><input name="name" autocomplete="name" required aria-describedby="cerr"></label>
      <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required aria-describedby="cerr"></label>
      <label class="field"><span>Company (optional)</span><input name="company" autocomplete="organization"></label>
      <label class="field"><span>Timing (optional)</span><input name="timing"></label>
      <p class="err" id="cerr" role="alert"></p><button class="btn" type="submit">Send</button></form>
    <div id="cdone" hidden tabindex="-1"><h2 style="font-size:clamp(40px,5vw,96px)">Thank you, we have it.</h2><p style="margin-top:3vh">We\u2019ll reply by email.</p></div></section>`,
  mount({ root }) {
    const form = root.querySelector('#cform'), err = root.querySelector('#cerr'), done = root.querySelector('#cdone'), el = form.elements
    // keep what was typed, so a failed send or a wrong turn never costs the visitor their message
    try { const d = JSON.parse(sessionStorage.getItem(KEY) || '{}'); F.forEach((f) => { if (d[f]) el[f].value = d[f] }) } catch (e) {}
    form.addEventListener('input', () => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(F.map((f) => [f, el[f].value])))) } catch (e) {} })
    let about = topics[new URLSearchParams(location.search).get('about')] || ''; const chip = root.querySelector('#about')
    if (about) { chip.hidden = false; chip.firstElementChild.textContent = `About ${about}` }
    chip.querySelector('button').addEventListener('click', () => { about = ''; chip.hidden = true })
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); err.textContent = ''; const v = Object.fromEntries(F.map((f) => [f, el[f].value.trim()])), bad = []
      const mark = (f, no, msg) => { el[f].setAttribute('aria-invalid', String(no)); if (no) bad.push([el[f], msg]) }
      mark('message', !v.message, 'Tell us what you\u2019re working on, in a sentence or two.'); mark('name', !v.name, 'Add your name.'); mark('email', !/^\S+@\S+\.\S+$/.test(v.email), 'Check the email address so we can reply.')
      if (bad.length) { err.textContent = bad[0][1]; bad[0][0].focus(); return }
      if (!site.formEndpoint) { err.textContent = 'This form isn\u2019t connected to an inbox yet, so nothing was sent. Your message is still here.'; return }
      const b = form.querySelector('.btn'); b.disabled = true
      try { const r = await fetch(site.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...v, about }) }); if (!r.ok) throw 0; form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); try { sessionStorage.removeItem(KEY) } catch (_) {} }
      catch { err.textContent = 'Your message didn\u2019t send. It\u2019s still here, so you can try again.' }
      b.disabled = false
    })
    rise(root); return {}
  },
}
