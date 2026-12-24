import { analyze } from '../lib/noise.js'

const CREDS = ['ISO 9001', 'AS9100', 'AQAP 2110', 'ITAR registered', 'CMMC', 'SAM registered', 'NCAGE / CAGE']
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Fictional. DRAFT is deliberately weak: fixing it is the challenge. FINISHED is the model answer.
const DRAFT = {
  company: 'Northgate Optics',
  line: 'A leading provider of next-generation optical solutions.',
  buyers: 'Defense customers',
  caps: 'Optics\nTesting\nSolutions',
  proof: 'Many years of experience',
  ids: '',
  contact: 'info@northgate.example',
  creds: ['ISO 9001'],
}
const FINISHED = {
  company: 'Northgate Optics',
  line: 'Night-vision modules that keep working in fog, smoke and rain.',
  buyers: 'Army and Marine Corps program offices, and prime integrators',
  caps: 'Thermal and low-light imaging modules\nRuggedized housings tested to MIL-STD-810\nFull optical test and calibration in house',
  proof: '12 | ships fitted since 2021\n9 days | from order to shipped unit\n0 | late deliveries last year',
  ids: 'CAGE 1ABC2',
  contact: 'Jordan Lee \u00b7 jordan@northgate.example \u00b7 555-0142',
  creds: ['ISO 9001', 'AS9100', 'SAM registered'],
}

export const onePager = {
  id: 'pager', name: 'The one-pager', q: 'Build the document every prime asks for.', who: 'Small suppliers', time: '3 min', theme: 'bone',

  html() {
    return /* html */ `
    <div class="op">
      <form class="op__form" id="opForm" autocomplete="off" novalidate>
        <label class="field"><span class="mono">Company</span><input name="company"></label>
        <label class="field"><span class="mono">What you make, in one line</span><textarea name="line" rows="2"></textarea></label>
        <label class="field"><span class="mono">Who buys it</span><input name="buyers"></label>
        <label class="field"><span class="mono">Core capabilities, one per line</span><textarea name="caps" rows="4"></textarea></label>
        <label class="field"><span class="mono">Proof points, as number | label</span><textarea name="proof" rows="3"></textarea></label>
        <fieldset class="field field--chips"><legend class="mono">Credentials you hold</legend>
          ${CREDS.map((c) => `<label class="pill"><input type="checkbox" name="cred" value="${c}"><span>${c}</span></label>`).join('')}
        </fieldset>
        <label class="field"><span class="mono">CAGE code or UEI</span><input name="ids"></label>
        <label class="field"><span class="mono">Contact</span><input name="contact"></label>
        <p class="op__tools"><button type="button" class="chip" id="opDraft">Reset to the draft</button><button type="button" class="chip" id="opDone">Show a finished one</button><button type="button" class="chip" id="opClear">Clear</button></p>
      </form>
      <div class="op__side">
        <div class="paper" id="paper"><div class="paper__in" id="paperIn"></div></div>
        <ul class="lab__find" id="opTips"></ul>
        <p class="lab__win" id="opWin" hidden><b>That works.</b> All four checks pass. This is a document a capture manager can forward without editing.</p>
        <button class="btn btn--solid" id="opPrint" type="button"><span class="btn__t">Print or save as PDF</span><span class="btn__a">\u2193</span></button>
      </div>
    </div>`
  },

  mount(panel, ctx) {
    const form = panel.querySelector('#opForm'), paper = panel.querySelector('#paper'), inner = panel.querySelector('#paperIn'), tips = panel.querySelector('#opTips')
    const f = (n) => form.elements[n]
    const fill = (d) => {
      f('company').value = d.company; f('line').value = d.line; f('buyers').value = d.buyers; f('caps').value = d.caps
      f('proof').value = d.proof; f('ids').value = d.ids; f('contact').value = d.contact
      form.querySelectorAll('input[name=cred]').forEach((c) => { c.checked = d.creds.includes(c.value) })
    }
    const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean)

    function render(byUser) {
      const company = f('company').value.trim(), line = f('line').value.trim(), buyers = f('buyers').value.trim()
      const caps = lines(f('caps').value).slice(0, 5), proof = lines(f('proof').value).slice(0, 3)
      const creds = [...form.querySelectorAll('input[name=cred]:checked')].map((c) => c.value)
      const ids = f('ids').value.trim(), contact = f('contact').value.trim()
      const proofHtml = proof.map((p) => {
        const [a, ...b] = p.includes('|') ? p.split('|') : [p.match(/^[\d.,%$]+/)?.[0] || '', p.replace(/^[\d.,%$]+\s*/, '')]
        return `<div><b>${esc(a.trim())}</b><span>${esc(b.join('|').trim())}</span></div>`
      }).join('')
      inner.innerHTML = `
        <header class="paper__head"><p class="paper__kicker">Capability statement</p><h4>${esc(company || 'Your company')}</h4><span class="paper__rule"></span><p class="paper__line">${esc(line || 'What you make, in one line.')}</p></header>
        <div class="paper__cols">
          <section><h5>Who we serve</h5><p>${esc(buyers || '\u2013')}</p></section>
          <section><h5>Core capabilities</h5><ul>${caps.length ? caps.map((c) => `<li>${esc(c)}</li>`).join('') : '<li>\u2013</li>'}</ul></section>
        </div>
        ${proofHtml ? `<section class="paper__proof">${proofHtml}</section>` : ''}
        <section class="paper__cred"><h5>Credentials</h5><p>${creds.length ? creds.map((c) => `<span>${esc(c)}</span>`).join('') : '\u2013'}</p></section>
        <footer class="paper__foot"><span>${esc(contact)}</span><span>${esc(ids)}</span></footer>`

      const r = analyze(line)
      const hasNum = proof.some((p) => /\d/.test(p))
      const rows = [
        [!r.enough || r.noise < 25 ? 'ok' : 'bad', r.enough ? `One-liner is ${r.noise}% filler` : 'One-liner is very short', r.enough && r.noise >= 25 ? 'Cut the buzzwords. Say what it does.' : 'Plain and specific.'],
        [hasNum ? 'ok' : 'bad', hasNum ? 'You have real numbers' : 'No numbers in your proof', hasNum ? 'Numbers are what a capture manager remembers.' : 'Add figures: units fielded, days to ship, years in service.'],
        [creds.length >= 2 ? 'ok' : 'bad', `${creds.length} credential${creds.length === 1 ? '' : 's'} listed`, creds.length >= 2 ? 'Buyers screen on these first.' : 'List the ones you hold. They are the first screen.'],
        [ids ? 'ok' : 'bad', ids ? 'CAGE or UEI included' : 'No CAGE or UEI', ids ? 'Easy to verify.' : 'Primes look you up by this. Put it on the page.'],
      ]
      tips.innerHTML = rows.map(([s, h, d]) => `<li class="${s}"><b>${h}</b><span>${d}</span></li>`).join('')
      const won = rows.every((r) => r[0] === 'ok') && company.length > 1
      panel.querySelector('#opWin').hidden = !won
      if (won && byUser) ctx?.complete({ company, noise: r.enough ? r.noise : 0 })
    }

    function print() {
      const css = [...document.styleSheets].map((ss) => { try { return [...ss.cssRules].map((r) => r.cssText).join('\n') } catch { return '' } }).join('\n')
      const fr = document.createElement('iframe')
      fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'
      document.body.appendChild(fr)
      const d = fr.contentDocument
      d.open()
      d.write(`<!doctype html><html data-theme="bone"><head><meta charset="utf-8"><title>${esc(f('company').value || 'Capability statement')} \u2014 capability statement</title><style>${css}</style><style>@page{size:letter;margin:0}html,body{margin:0;background:#EFEBE1 !important;overflow:visible !important}.grain,#gl,.curtain,.cursor{display:none !important}.paper{width:8.5in !important;height:11in !important;aspect-ratio:auto !important;border:0 !important;margin:0 !important;box-shadow:none !important;-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body><div class="paper">${paper.innerHTML}</div></body></html>`)
      d.close()
      setTimeout(() => { fr.contentWindow.focus(); fr.contentWindow.print(); setTimeout(() => fr.remove(), 4000) }, 500)
    }

    form.addEventListener('input', () => render(true))
    form.addEventListener('submit', (e) => e.preventDefault())
    panel.querySelector('#opClear').addEventListener('click', () => { fill({ company: '', line: '', buyers: '', caps: '', proof: '', ids: '', contact: '', creds: [] }); render(false); f('company').focus() })
    panel.querySelector('#opDraft').addEventListener('click', () => { fill(DRAFT); render(false) })
    panel.querySelector('#opDone').addEventListener('click', () => { fill(FINISHED); render(false) })
    panel.querySelector('#opPrint').addEventListener('click', print)
    fill(DRAFT); render(false)
    return () => {}
  },
}
