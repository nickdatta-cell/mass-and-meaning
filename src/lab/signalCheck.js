import gsap from 'gsap'

const AUD = [
  { id: 'buyers', name: 'Buyers', svc: 'brand', svcName: 'Brand & Design',
    recs: ['A capability statement and proposal system a capture manager can paste straight into a shortlist', 'An English site built for buyers: what you make, to what tolerance, for whom', 'Placement where primes and program offices actually search'] },
  { id: 'talent', name: 'Talent', svc: 'production', svcName: 'Production',
    recs: ['A careers film and photography that show the real work and the real people', 'A careers page rebuilt around what a cleared engineer wants to know', 'An employer-brand campaign aimed at where engineers actually spend time'] },
  { id: 'capital', name: 'Capital', svc: 'strategy', svcName: 'Strategy',
    recs: ['Positioning you can say in one sentence, with the proof behind it', 'A deck and data-room system that looks as strong as the technology', 'An executive voice: a few bylines and talks that put a name on the company'] },
  { id: 'policy', name: 'Policy & press', short: 'Policy', svc: 'distribution', svcName: 'Distribution',
    recs: ['A named spokesperson with a plain-language briefing document', 'A press and analyst plan so the story is told by you first', 'A review path with legal and security that lets you publish in days, not months'] },
]

const Q = [
  ['buyers', 'If a prime\u2019s capture manager searched for what you make, would they find you on the first page?'],
  ['buyers', 'Could a stranger understand what you make from your homepage in ten seconds?'],
  ['buyers', 'Do you have a capability statement you would be proud to send tomorrow?'],
  ['talent', 'Do the engineers you want to hire know your name before they see a job posting?'],
  ['talent', 'Does your careers page show real people and real work, not stock photos?'],
  ['talent', 'Do you have film or photography of your team and facility that you can show publicly?'],
  ['capital', 'Could an investor or acquirer explain your position in your category in one sentence?'],
  ['capital', 'Is there a current, shareable story of your traction and growth?'],
  ['capital', 'Do your leadership and pitch materials look as strong as your technology?'],
  ['policy', 'Is there a named person who can explain your work to a reporter or a staffer in plain language?'],
  ['policy', 'When your company is in the news, is it the story you would want told?'],
  ['policy', 'Can you get something approved and published in days rather than months?'],
]
const OPTS = ['Not at all', 'A little', 'Mostly', 'Fully']

export const signalCheck = {
  id: 'check', name: 'The visibility check', q: 'Who can actually find, understand and trust you?', who: 'Leadership', time: '2 min', theme: 'deep',

  html() {
    return /* html */ `
    <div class="sc">
      <div class="sc__quiz" id="scQuiz">
        <div class="sc__prog"><span class="mono" id="scN">Question 1 of ${Q.length}</span><i class="sc__bar"><b id="scBar"></b></i></div>
        <p class="mono red" id="scAud"></p>
        <h3 class="sc__q" id="scQ"></h3>
        <div class="sc__opts" id="scOpts">${OPTS.map((o, i) => `<button type="button" class="sc__opt" data-v="${i}"><span class="mono">${o}</span></button>`).join('')}</div>
        <button type="button" class="chip" id="scBack">Back</button>
      </div>
      <div class="sc__res" id="scRes" hidden>
        <div class="sc__radar"><canvas id="scRadar" aria-label="Radar chart of your visibility to four audiences" role="img"></canvas></div>
        <div class="sc__sum">
          <p class="mono mute">Your visibility</p>
          <h3 class="display t-3" id="scVerdict"></h3>
          <ul class="sc__scores" id="scScores"></ul>
          <div class="sc__gap">
            <p class="mono red" id="scGapTag"></p>
            <h4 class="display t-4" id="scGapName"></h4>
            <ul class="sc__recs" id="scRecs"></ul>
          </div>
          <div class="sc__cta"><a class="btn btn--solid" href="/contact" data-link><span class="btn__t">Start a project</span><span class="btn__a">\u2192</span></a><button type="button" class="chip" id="scAgain">Retake</button></div>
        </div>
      </div>
    </div>`
  },

  mount(panel, ctx) {
    const $ = (s) => panel.querySelector(s)
    const quiz = $('#scQuiz'), res = $('#scRes'), cv = $('#scRadar')
    let i = 0, answers = [], vals = [0, 0, 0, 0]
    const prog = { v: 0 }

    function show() {
      const [aud, text] = Q[i]
      $('#scN').textContent = `Question ${i + 1} of ${Q.length}`
      $('#scBar').style.transform = `scaleX(${i / Q.length})`
      $('#scAud').textContent = AUD.find((a) => a.id === aud).name
      $('#scQ').textContent = text
      $('#scBack').style.visibility = i ? 'visible' : 'hidden'
      panel.querySelectorAll('.sc__opt').forEach((b) => b.classList.toggle('is-on', answers[i] === +b.dataset.v))
      gsap.fromTo([$('#scQ'), $('#scOpts')], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.06, overwrite: true })
    }

    function finish() {
      vals = AUD.map((a) => {
        const idx = Q.map((q, k) => (q[0] === a.id ? k : -1)).filter((k) => k >= 0)
        return idx.reduce((s, k) => s + (answers[k] ?? 0), 0) / (idx.length * 3)
      })
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length
      const verdict = avg < 0.35 ? 'Mostly invisible.' : avg < 0.6 ? 'Partly visible.' : avg < 0.8 ? 'Visible, with gaps.' : 'Clear.'
      const sub = avg < 0.35 ? 'Good work is happening where almost nobody can see it.' : avg < 0.6 ? 'Some audiences can find you. Others cannot.' : avg < 0.8 ? 'The basics are there. A few gaps are costing you.' : 'You are ahead of your category. Keep it sharp.'
      $('#scVerdict').innerHTML = `${verdict}<br><span class="sc__sub">${sub}</span>`
      $('#scScores').innerHTML = AUD.map((a, k) => `<li><span>${a.name}</span><i><b style="--w:${Math.round(vals[k] * 100)}%"></b></i><em class="mono">${Math.round(vals[k] * 100)}%</em></li>`).join('')
      const low = vals.indexOf(Math.min(...vals)), a = AUD[low]
      $('#scGapTag').textContent = `Biggest gap \u00b7 ${Math.round(vals[low] * 100)}%`
      $('#scGapName').textContent = a.name
      $('#scRecs').innerHTML = a.recs.map((r) => `<li>${r}</li>`).join('') + `<li class="sc__svc"><a class="link" href="/services#${a.svc}" data-link>See our ${a.svcName} work \u2192</a></li>`
      ctx?.complete({ avg: Math.round(avg * 100), gap: a.name, gapPct: Math.round(vals[low] * 100) })
      quiz.hidden = true; res.hidden = false
      gsap.fromTo(res.children, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.12 })
      requestAnimationFrame(() => {
        sizeRadar(); prog.v = 0
        gsap.to(prog, { v: 1, duration: 1.6, ease: 'expo.out', onUpdate: drawRadar })
        panel.querySelectorAll('.sc__scores b').forEach((b) => gsap.fromTo(b, { width: 0 }, { width: getComputedStyle(b).getPropertyValue('--w'), duration: 1.4, ease: 'expo.out', delay: 0.2 }))
      })
    }

    const dpr = Math.min(devicePixelRatio || 1, 2)
    let W = 0, H = 0
    function sizeRadar() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0) }
    function drawRadar() {
      if (!W) return
      const c = cv.getContext('2d'), css = getComputedStyle(document.documentElement)
      const fg = css.getPropertyValue('--fg').trim(), line = css.getPropertyValue('--line').trim(), mute = css.getPropertyValue('--mute').trim()
      c.clearRect(0, 0, W, H)
      const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.30
      const pt = (k, r) => { const a = -Math.PI / 2 + k * Math.PI / 2; return [cx + Math.cos(a) * R * r, cy + Math.sin(a) * R * r] }
      c.lineWidth = 1; c.strokeStyle = line
      ;[0.25, 0.5, 0.75, 1].forEach((r) => { c.beginPath(); AUD.forEach((_, k) => { const [x, y] = pt(k, r); k ? c.lineTo(x, y) : c.moveTo(x, y) }); c.closePath(); c.stroke() })
      AUD.forEach((_, k) => { const [x, y] = pt(k, 1); c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke() })
      c.beginPath()
      vals.forEach((v, k) => { const [x, y] = pt(k, Math.max(0.03, v * prog.v)); k ? c.lineTo(x, y) : c.moveTo(x, y) })
      c.closePath(); c.fillStyle = 'rgba(255,80,30,.26)'; c.fill(); c.strokeStyle = '#FF501E'; c.lineWidth = 2; c.stroke()
      c.font = '700 14px "Söhne", Inter, Arial, sans-serif'; c.textBaseline = 'middle'
      vals.forEach((v, k) => {
        const [x, y] = pt(k, Math.max(0.03, v * prog.v)); c.fillStyle = '#FF501E'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill()
        const [lx, ly] = pt(k, 1.2)
        c.fillStyle = fg; c.textAlign = k === 1 ? 'left' : k === 3 ? 'right' : 'center'
        c.fillText((AUD[k].short || AUD[k].name), lx + (k === 1 ? 6 : k === 3 ? -6 : 0), ly + (k === 0 ? -6 : k === 2 ? 8 : 0))
        c.fillStyle = mute; c.fillText(`${Math.round(v * 100 * prog.v)}%`, lx + (k === 1 ? 6 : k === 3 ? -6 : 0), ly + (k === 0 ? 10 : k === 2 ? 24 : 16))
      })
    }

    panel.querySelectorAll('.sc__opt').forEach((b) => b.addEventListener('click', () => {
      answers[i] = +b.dataset.v
      panel.querySelectorAll('.sc__opt').forEach((x) => x.classList.toggle('is-on', x === b))
      setTimeout(() => { if (i < Q.length - 1) { i++; show() } else finish() }, 260)
    }))
    $('#scBack').addEventListener('click', () => { if (i) { i--; show() } })
    $('#scAgain').addEventListener('click', () => { i = 0; answers = []; res.hidden = true; quiz.hidden = false; show() })
    const onResize = () => { if (!res.hidden) { sizeRadar(); drawRadar() } }
    addEventListener('resize', onResize)
    show()
    return () => { removeEventListener('resize', onResize); gsap.killTweensOf(prog) }
  },
}
