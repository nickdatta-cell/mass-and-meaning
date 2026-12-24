import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { site, work } from '../data/content.js'
import { industries } from '../data/industries.js'
import { revealLines, fadeUps, magnetic, bindThemes } from '../ui/fx.js'


const topics = Object.fromEntries([...work.map((w) => [w.slug, w.title]), ...industries.map((d) => [d.id, d.name])])
const query = () => new URLSearchParams(location.search || location.hash.split('?')[1] || '')

export default {
  title: 'Contact',
  description: 'Tell us what you\u2019re building.',

  render() {
    return /* html */ `
    <section class="contact" data-theme="signal">
      <div class="contact__grid">
        <div class="contact__lead">
          <h1 class="display t-1 contact__title" data-wide>Tell us what you\u2019re building.</h1>
          <p class="lead" data-fade style="max-width:30ch">What needs to change, who is it for, and is there a date we should know about? A few lines are enough. Please leave out confidential details.</p>
          ${site.email ? `<p class="contact__direct" data-fade>Or write to <a class="link" href="mailto:${site.email}">${site.email}</a></p>` : ''}
        </div>
        <form class="cform" id="cform" novalidate data-fade="0.1">
          <p class="about-chip" id="about" hidden><span></span><button type="button">Remove</button></p>
          <label class="field"><span class="mono">Your name</span><input name="name" autocomplete="name" required aria-describedby="cerr"></label>
          <label class="field"><span class="mono">Email</span><input name="email" type="email" autocomplete="email" required aria-describedby="cerr"></label>
          <label class="field"><span class="mono">What are you building?</span><textarea name="message" rows="4" required aria-describedby="cerr"></textarea></label>
          <label class="field"><span class="mono">Company (optional)</span><input name="company" autocomplete="organization"></label>
          <label class="field"><span class="mono">Timing (optional)</span><input name="timing"></label>
          <p class="cform__err" id="cerr" role="alert"></p>
          <button class="btn btn--solid cform__send" type="submit"><span class="btn__t">Send</span></button>
        </form>
        <div class="cform__done" id="cdone" hidden tabindex="-1">
          <h2 class="display t-2">Thank you, we have it.</h2>
          <p class="lead">We\u2019ll reply by email.</p>
        </div>
      </div>
    </section>`
  },

  mount({ root, setTheme }) {
    const cleanups = []
    const ctx = gsap.context(() => {
      bindThemes(root, setTheme)
      gsap.set(root.querySelector('[data-wide]'), { opacity: 0 })
      fadeUps(root)
      const form = root.querySelector('#cform'), err = root.querySelector('#cerr'), done = root.querySelector('#cdone')
      // keep what was typed, so a failed send or a wrong turn never costs the visitor their message
      const KEY = 'mm-draft', fields = ['name', 'email', 'message', 'company', 'timing']
      try { const d = JSON.parse(sessionStorage.getItem(KEY) || '{}'); fields.forEach((f) => { if (d[f]) form.elements[f].value = d[f] }) } catch (e) {}
      form.addEventListener('input', () => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(fields.map((f) => [f, form.elements[f].value])))) } catch (e) {} })
      let about = topics[query().get('about')] || ''
      const chip = root.querySelector('#about')
      if (about) { chip.hidden = false; chip.firstElementChild.textContent = `About ${about}` }
      chip.querySelector('button').addEventListener('click', () => { about = ''; chip.hidden = true })
      form.addEventListener('submit', async (e) => {
        e.preventDefault(); err.textContent = ''
        const fd = new FormData(form)
        const name = (fd.get('name') || '').toString().trim(), email = (fd.get('email') || '').toString().trim(), message = (fd.get('message') || '').toString().trim()
        const bad = []
        const mark = (el, isBad, msg) => { el.setAttribute('aria-invalid', String(isBad)); if (isBad) bad.push([el, msg]) }
        mark(form.elements.name, !name, 'Add your name.')
        mark(form.elements.email, !/^\S+@\S+\.\S+$/.test(email), 'Check the email address so we can reply.')
        mark(form.elements.message, !message, 'Tell us what you\u2019re building, in a sentence or two.')
        if (bad.length) { err.textContent = bad[0][1]; bad[0][0].focus(); return }
        const payload = { name, email, company: fd.get('company') || '', timing: fd.get('timing') || '', about, message }
        const finish = () => {
          gsap.to(form, { opacity: 0, y: -20, duration: 0.5, onComplete: () => { form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); try { sessionStorage.removeItem(KEY) } catch (e) {}; gsap.fromTo(done, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out' }) } })
        }
        if (!site.formEndpoint) { err.textContent = 'This preview isn\u2019t connected to an inbox yet, so nothing was sent. Your message is still here.'; return }
        const send = form.querySelector('.cform__send'); send.disabled = true
        try { const r = await fetch(site.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) }); if (!r.ok) throw 0; finish() }
        catch { err.textContent = 'Your message didn\u2019t send. It\u2019s still here, so you can try again.' }
        send.disabled = false
      })
      cleanups.push(magnetic(root))
    }, root)
    return {
      intro() {
        const t = root.querySelector('[data-wide]'); gsap.set(t, { opacity: 1 })
        const sp = SplitText.create(t, { type: 'lines', mask: 'lines', aria: 'none' })
        gsap.from(sp.lines, { yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: 0.12 })
      },
      destroy() { ctx.revert(); cleanups.forEach((f) => f()) },
    }
  },
}
