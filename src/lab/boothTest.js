const samples = [
  { label: 'Typical', text: 'Delivering next-generation mission-critical solutions for the modern warfighter' },
  { label: 'Plain', text: 'Night vision that works in fog' },
]
const sizes = [8, 10, 20]

export const boothTest = {
  id: 'booth', name: 'The booth test', q: 'Can they read you from the aisle?', who: 'Events and marketing', time: '1 min', theme: 'steel',

  html() {
    return /* html */ `
    <div class="booth">
      <div class="booth__ctl">
        <div class="lab__samples" role="group" aria-label="Try a sample">${samples.map((s, i) => `<button type="button" class="chip" data-i="${i}">${s.label}</button>`).join('')}</div>
        <label class="field"><span class="mono">Banner line</span><textarea id="bTxt" rows="3" spellcheck="false"></textarea></label>
        <div class="field"><span class="mono">Banner width</span>
          <div class="booth__size" role="group" aria-label="Banner width">${sizes.map((s, i) => `<button type="button" class="chip" data-w="${s}" aria-pressed="${i === 1}">${s} ft</button>`).join('')}</div>
        </div>
        <label class="booth__dist"><span class="mono">Viewing distance <b id="bDist">20 ft</b></span><input type="range" id="bRange" min="3" max="80" value="30" aria-label="Viewing distance in feet"></label>
        <p class="lab__win" id="bWin" hidden><b>That works.</b> Seven words or fewer, readable from forty feet. That banner works while people are walking.</p>
        <p class="mono mute booth__note">Rule of thumb: about one inch of letter height for every ten feet of viewing distance.</p>
      </div>
      <div class="booth__view">
        <div class="banner-wrap" id="bWrap"><div class="banner" id="banner"><p id="bLine"></p></div><i class="banner-floor" aria-hidden="true"></i></div>
        <ul class="lab__find" id="bFind"></ul>
      </div>
    </div>`
  },

  mount(panel, ctx) {
    const $ = (s) => panel.querySelector(s)
    const txt = $('#bTxt'), range = $('#bRange'), banner = $('#banner'), line = $('#bLine'), find = $('#bFind'), distEl = $('#bDist')
    let widthFt = 10

    function run(byUser) {
      const t = txt.value.trim() || 'Your banner line here'
      const words = t.split(/[\s-]+/).filter(Boolean).length, len = t.length
      const lines = len <= 20 ? 1 : len <= 44 ? 2 : len <= 72 ? 3 : 4
      const perLine = Math.ceil(len / lines)
      const heightFt = widthFt * 0.375
      const sizeIn0 = Math.min((widthFt * 12 * 0.84) / (perLine * 0.74), (heightFt * 12 * 0.78) / (lines * 1.08))
      const dist = +range.value
      const px = banner.clientWidth / (widthFt * 12)
      line.textContent = t
      let fs = sizeIn0 * px
      line.style.fontSize = `${fs}px`
      // measure what actually rendered and shrink until it genuinely fits the banner
      for (let g = 0; g < 16 && line.offsetHeight > banner.clientHeight * 0.84; g++) { fs *= 0.93; line.style.fontSize = `${fs}px` }
      const sizeIn = fs / px, capIn = sizeIn * 0.72, readFt = Math.round(capIn * 10)
      const shownLines = Math.max(1, Math.round(line.offsetHeight / (fs * 1.04)))
      const ratio = dist / Math.max(readFt, 1)
      banner.style.setProperty('--blur', `${ratio <= 1 ? 0 : Math.min(18, (ratio - 1) * 7)}px`)
      banner.style.transform = `scale(${Math.min(1, (70 / px) / dist).toFixed(3)})`   // letters hit ~7px on screen exactly at the legibility limit
      range.style.setProperty('--mark', `${Math.max(0, Math.min(100, ((readFt - 3) / 77) * 100))}%`)
      distEl.textContent = `${dist} ft`

      const rows = [
        [readFt >= 25 ? 'ok' : 'bad', `Legible to about ${readFt} ft`, readFt >= 40 ? 'Across the hall, if someone is looking.' : readFt >= 25 ? 'From the aisle.' : 'Only once someone has already stopped.'],
        [words <= 8 ? 'ok' : 'bad', `${words} word${words === 1 ? '' : 's'}`, words <= 6 ? 'Short enough to take in while walking.' : words <= 8 ? 'About the limit for a glance.' : 'People walk past a paragraph. Cut it to six words.'],
        [dist <= readFt ? 'ok' : 'bad', `At ${dist} ft`, dist <= readFt ? 'Readable from here.' : `Gone. Past the ${readFt} ft limit.`],
        ['ok', `Letters about ${capIn.toFixed(1)} in tall`, `${shownLines} line${shownLines === 1 ? '' : 's'} on a ${widthFt} ft banner.`],
      ]
      find.innerHTML = rows.map(([s, h, d]) => `<li class="${s}"><b>${h}</b><span>${d}</span></li>`).join('')
      const won = words <= 7 && readFt >= 40
      $('#bWin').hidden = !won
      if (won && byUser) ctx?.complete({ line: t, readFt })
    }

    txt.addEventListener('input', () => run(true))
    range.addEventListener('input', () => run(true))
    panel.querySelectorAll('.booth__size .chip').forEach((b) => b.addEventListener('click', () => {
      widthFt = +b.dataset.w
      panel.querySelectorAll('.booth__size .chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
      run(true)
    }))
    panel.querySelectorAll('.lab__samples .chip').forEach((b) => b.addEventListener('click', () => { txt.value = samples[+b.dataset.i].text; run(true) }))
    const onR = () => run(false)
    addEventListener('resize', onR)
    txt.value = samples[0].text
    run(false)
    return () => removeEventListener('resize', onR)
  },
}
