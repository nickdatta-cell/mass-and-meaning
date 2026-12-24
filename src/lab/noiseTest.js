import gsap from 'gsap'
import { labSamples } from '../data/content.js'
import { analyze, highlight } from '../lib/noise.js'
import { miniWave } from '../ui/wave.js'

const NORTHGATE = 'We are a leading provider of next-generation optical solutions, committed to excellence and innovation.'
const ANSWER = 'Night-vision modules that keep working in fog, smoke and rain. Twelve ships fitted since 2021, one unit shipped every nine days.'
const HINTS = ['Name the actual product. "Optical solutions" could be a pair of glasses.', 'Add one real number: ships, years, days, miles.', 'Cut "leading provider", "next-generation", "committed to excellence". Nobody believes them.', 'Say what it does for the person using it, in the conditions they use it.']
const TARGET = 15
const verdicts = [
  [15, 'Clear. A buyer will remember this.'],
  [35, 'Mostly clear. A few phrases could be about anyone.'],
  [60, 'Full of filler. Your reader will skim.'],
  [101, 'All filler. This could be any company in your category.'],
]

export const noiseTest = {
  id: 'noise', name: 'Test your message', theme: 'ember',

  html() {
    return /* html */ `
    <div class="lab__bar">
      <div class="lab__samples" role="group" aria-label="Challenge tools">
        <span class="mono mute">Challenge</span>
        <button type="button" class="chip" id="labReset">Reset to Northgate</button>
        <button type="button" class="chip" id="labHint">Hint</button>
        <button type="button" class="chip" id="labAnswer">Show an answer</button>
        <button type="button" class="chip" id="labOwn">Test your own copy</button>
      </div>
      <div class="lab__samples" role="group" aria-label="Try a sample">
        <span class="mono mute">Or compare</span>
        ${labSamples.map((s, i) => `<button type="button" class="chip" data-i="${i}">${s.label}</button>`).join('')}
      </div>
    </div>
    <div class="lab__grid">
      <div class="lab__in">
        <div class="lab__editor">
          <div class="lab__hl" id="labHl" aria-hidden="true"></div>
          <textarea id="labText" spellcheck="false" aria-label="Rewrite the headline here" placeholder="Rewrite the headline here\u2026"></textarea>
        </div>
        <p class="mono mute" id="labCount">0 words</p>
        <ul class="lab__hints" id="labHints" hidden></ul>
      </div>
      <div class="lab__out">
        <div class="lab__score" aria-live="polite"><b id="labScore">\u2013</b><span>% filler</span><i class="lab__target mono">Target under ${TARGET}%</i></div>
        <p class="lab__verdict" id="labVerdict">Paste something to begin.</p>
        <canvas class="lab__wave" id="labWave" aria-hidden="true"></canvas>
        <ul class="lab__find" id="labFind"></ul>
        <p class="lab__win" id="labWin" hidden><b>That works.</b> That is a headline a buyer can repeat. Notice what you did: you named the product, added a number, and stopped flattering yourself.</p>
      </div>
    </div>`
  },

  mount(panel, ctx) {
    const $ = (s) => panel.querySelector(s)
    const ta = $('#labText'), hl = $('#labHl'), score = $('#labScore'), verdict = $('#labVerdict'), find = $('#labFind'), count = $('#labCount'), win = $('#labWin'), hints = $('#labHints')
    let target = 0.6, shown = 0.6
    const scoreV = { v: 0 }
    const stopWave = miniWave($('#labWave'), () => { shown += (target - shown) * 0.06; return shown })

    function run(byUser) {
      const text = ta.value
      hl.innerHTML = highlight(text) + '\n'
      const r = analyze(text)
      count.textContent = `${r.words} word${r.words === 1 ? '' : 's'}`
      if (!r.enough) {
        target = 0.6; score.textContent = '\u2013'; win.hidden = true
        verdict.textContent = text.trim() ? 'A little more text, please. Eight words or more.' : 'Write something to begin.'
        find.innerHTML = ''; return
      }
      target = r.noise / 100
      gsap.to(scoreV, { v: r.noise, duration: 0.7, ease: 'power3.out', onUpdate: () => { score.textContent = Math.round(scoreV.v) } })
      verdict.textContent = verdicts.find((v) => r.noise < v[0])[1]
      const counts = {}
      r.hits.forEach((h) => { const k = h.word.toLowerCase(); counts[k] = (counts[k] || 0) + 1 })
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => (n > 1 ? `${k} \u00d7${n}` : k)).join(', ')
      const rows = [
        [r.hits.length ? 'bad' : 'ok', `${r.hits.length} buzzword${r.hits.length === 1 ? '' : 's'}`, top || 'None found.'],
        [r.avgLen > 22 ? 'bad' : 'ok', `${r.avgLen} words per sentence`, r.avgLen > 22 ? 'Aim for under 20. Split the long ones.' : 'Good length.'],
        [r.numbers ? 'ok' : 'bad', `${r.numbers} number${r.numbers === 1 ? '' : 's'}`, r.numbers ? 'Numbers make claims believable.' : 'Add one real figure: years, units, miles, minutes.'],
        [r.names ? 'ok' : 'bad', `${r.names} specific name${r.names === 1 ? '' : 's'}`, r.names ? 'Named things are memorable.' : 'Name a place, a program, a product, a customer.'],
        [r.passive ? 'bad' : 'ok', `${r.passive} passive phrase${r.passive === 1 ? '' : 's'}`, r.passive ? 'Say who does what.' : 'Active voice throughout.'],
      ]
      find.innerHTML = rows.map(([s, h, d]) => `<li class="${s}"><b>${h}</b><span>${d}</span></li>`).join('')
      const won = r.noise <= TARGET
      win.hidden = !won
      if (won && byUser) ctx?.complete({ text: text.trim(), score: r.noise })
    }

    const set = (t) => { ta.value = t; run(false) }
    ta.addEventListener('input', () => run(true))
    ta.addEventListener('scroll', () => { hl.scrollTop = ta.scrollTop })
    $('#labReset').addEventListener('click', () => { set(NORTHGATE); hints.hidden = true; ta.focus() })
    $('#labAnswer').addEventListener('click', () => set(ANSWER))
    $('#labOwn').addEventListener('click', () => { set(''); hints.hidden = true; ta.placeholder = 'Paste your own headline, tagline or capability statement\u2026'; ta.focus() })
    $('#labHint').addEventListener('click', () => {
      hints.hidden = !hints.hidden
      hints.innerHTML = HINTS.map((h) => `<li>${h}</li>`).join('')
    })
    panel.querySelectorAll('.lab__samples .chip[data-i]').forEach((b) => b.addEventListener('click', () => set(labSamples[+b.dataset.i].text)))
    set(NORTHGATE)
    return () => { stopWave(); gsap.killTweensOf(scoreV) }
  },
}
