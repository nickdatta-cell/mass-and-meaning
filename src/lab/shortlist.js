import gsap from 'gsap'
import { analyze } from '../lib/noise.js'

// Fictional suppliers. Northgate is the noisy one on purpose: it is "you".
const SUPPLIERS = [
  { id: 'halvorsen', name: 'Halvorsen Marine', text: 'We build the sonar that lets a 60-person crew hear a submarine at forty kilometers. Twelve ships since 2021.' },
  { id: 'vantage', name: 'Vantage Dynamics', text: 'A trusted partner delivering innovative, mission-critical solutions for the modern warfighter.' },
  { id: 'ostrander', name: 'Ostrander Composites', text: 'Carbon-fiber rotor blades, cured in our Wichita plant, one every nine days. Zero late deliveries in 2025.' },
  { id: 'northgate', name: 'Northgate Optics', text: 'We are a leading provider of next-generation optical solutions, committed to excellence and innovation.', you: true },
  { id: 'cobalt', name: 'Cobalt Ridge', text: 'Our dedicated team leverages cutting-edge capabilities to empower operators at the tactical edge.' },
  { id: 'brightwater', name: 'Brightwater Systems', text: 'Radios that keep working when GPS is jammed. Fielded with three NATO armies, tested at minus forty.' },
]
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const SECS = 3.2

export const shortlist = {
  id: 'shortlist', name: 'The shortlist', theme: 'dark',

  html() {
    return /* html */ `
    <div class="sl">
      <div class="sl__intro" id="slIntro">
        <p class="body">You are the capture manager at a prime. Six suppliers will flash past, three seconds each. You cannot pause, and you will not read them all. When it ends you will call two.</p>
        <button type="button" class="btn btn--solid" id="slStart"><span class="btn__t">Start the skim</span><span class="btn__a">\u2192</span></button>
      </div>
      <div class="sl__card" id="slCard" hidden aria-live="off">
        <p class="mono mute" id="slN"></p>
        <p class="sl__name display" id="slName"></p>
        <p class="sl__text" id="slText"></p>
        <i class="sl__timer"><b id="slBar"></b></i>
      </div>
      <div class="sl__pick" id="slPick" hidden>
        <h3 class="display t-3">Call two.</h3>
        <p class="mono mute">Names only. Which two do you remember?</p>
        <div class="sl__names" id="slNames"></div>
        <button type="button" class="btn" id="slGo" disabled><span class="btn__t">Make the calls</span><span class="btn__a">\u2192</span></button>
      </div>
      <div class="sl__res" id="slRes" hidden></div>
    </div>`
  },

  mount(panel, ctx) {
    const $ = (s) => panel.querySelector(s)
    const intro = $('#slIntro'), card = $('#slCard'), pick = $('#slPick'), res = $('#slRes')
    let chosen = new Set(), order = [], tl = null

    const swap = (hide, show) => { hide.hidden = true; show.hidden = false; gsap.fromTo(show, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out' }) }

    function start() {
      order = shuffle(SUPPLIERS); chosen = new Set()
      swap(intro, card)
      tl = gsap.timeline({ onComplete: () => { card.hidden = true; showPick() } })
      order.forEach((s, i) => {
        tl.add(() => {
          $('#slN').textContent = `Supplier ${i + 1} of ${order.length}`
          $('#slName').textContent = s.name; $('#slText').textContent = s.text
          gsap.fromTo($('#slBar'), { scaleX: 1 }, { scaleX: 0, duration: SECS, ease: 'none' })
          gsap.fromTo([$('#slName'), $('#slText')], { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out', stagger: 0.05 })
        }, i * SECS)
        tl.add(() => gsap.to([$('#slName'), $('#slText')], { opacity: 0, duration: 0.22 }), i * SECS + SECS - 0.25)
      })
      tl.to({}, { duration: 0.2 })
    }

    function showPick() {
      const names = $('#slNames')
      names.innerHTML = shuffle(SUPPLIERS).map((s) => `<button type="button" class="sl__name-btn" data-id="${s.id}" aria-pressed="false">${s.name}</button>`).join('')
      $('#slGo').disabled = true
      pick.hidden = false; gsap.fromTo(pick, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out' })
    }

    function reveal() {
      const rows = SUPPLIERS.map((s) => ({ ...s, r: analyze(s.text), picked: chosen.has(s.id) }))
      const picked = rows.filter((r) => r.picked), others = rows.filter((r) => !r.picked)
      const avg = (a) => Math.round(a.reduce((x, r) => x + r.r.noise, 0) / Math.max(a.length, 1))
      const pickedNoisy = picked.some((r) => r.r.noise >= 40)
      const north = rows.find((r) => r.you)
      const lines = []
      lines.push(!pickedNoisy ? 'You called the specific ones. So would most capture managers.' : 'One of your calls said nothing specific. Names with a number or a place are the ones people remember.')
      lines.push(north.picked ? 'You picked Northgate. Generous. It was one of the noisiest on the page.' : 'Nobody called Northgate. That is the problem, and it is yours to fix.')
      res.innerHTML = `
        <div class="sl__score"><p class="mono mute">Your calls averaged</p><p class="sl__big">${avg(picked)}<small>% filler</small></p><p class="mono mute">The ones you passed on averaged ${avg(others)}%</p></div>
        <div class="sl__verdict"><p class="lead">${lines[0]}</p><p class="lead sl__you">${lines[1]}</p></div>
        <ul class="sl__rows">${rows.map((r) => `<li class="${r.picked ? 'is-picked' : ''} ${r.you ? 'is-you' : ''}"><div><b>${r.name}</b>${r.you ? '<em class="mono red">This is you</em>' : ''}${r.picked ? '<em class="mono">You called</em>' : ''}</div><p>${r.text}</p><span class="mono ${r.r.noise >= 40 ? 'red' : ''}">${r.r.noise}% filler</span></li>`).join('')}</ul>
        <div class="sl__actions"><button type="button" class="chip" id="slAgain">Play again</button></div>`
      swap(pick, res)
      res.querySelector('#slAgain').addEventListener('click', () => { res.hidden = true; intro.hidden = false; gsap.fromTo(intro, { opacity: 0 }, { opacity: 1, duration: 0.6 }) })
      ctx?.complete({ avgPicked: avg(picked), pickedNorthgate: north.picked })
    }

    $('#slStart').addEventListener('click', start)
    $('#slNames').addEventListener('click', (e) => {
      const b = e.target.closest('.sl__name-btn'); if (!b) return
      const id = b.dataset.id
      if (chosen.has(id)) chosen.delete(id); else if (chosen.size < 2) chosen.add(id)
      panel.querySelectorAll('.sl__name-btn').forEach((x) => x.setAttribute('aria-pressed', String(chosen.has(x.dataset.id))))
      $('#slGo').disabled = chosen.size !== 2
    })
    $('#slGo').addEventListener('click', reveal)
    return () => { tl?.kill() }
  },
}
