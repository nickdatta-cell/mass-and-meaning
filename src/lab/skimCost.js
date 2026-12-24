import gsap from 'gsap'

const money = (n) => {
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M`
  if (n >= 1e3) return `$${Math.round(n / 1e3)}K`
  return `$${Math.round(n)}`
}
const acvFrom = (x) => Number((10 ** (5 + (x / 100) * 3)).toPrecision(2))

export const skimCost = {
  id: 'skim', name: 'The skim cost', q: 'What is being skimmed past actually worth?', who: 'BD, capture and recruiting', time: '1 min', theme: 'dark',

  html() {
    return /* html */ `
    <div class="skim">
      <article class="skimcard">
        <h3 class="mono red">Capture</h3>
        <label class="skim__row"><span>Bids you chase each year <b id="k1v"></b></span><input type="range" id="k1" min="4" max="120" value="24"></label>
        <label class="skim__row"><span>Average contract value <b id="k2v"></b></span><input type="range" id="k2" min="0" max="100" value="53"></label>
        <label class="skim__row"><span>Win rate once shortlisted <b id="k3v"></b></span><input type="range" id="k3" min="5" max="60" value="25"></label>
        <label class="skim__row"><span>If you were shortlisted more often, by <b id="k4v"></b></span><input type="range" id="k4" min="1" max="20" value="5"></label>
        <div class="skim__out">
          <p class="mono mute">Extra contract value in play, per year</p>
          <p class="skim__big" id="o1">\u2013</p>
          <p class="skim__small mono" id="o1s"></p>
        </div>
      </article>
      <article class="skimcard">
        <h3 class="mono red">Talent</h3>
        <label class="skim__row"><span>Open roles that need clearance <b id="t1v"></b></span><input type="range" id="t1" min="1" max="60" value="12"></label>
        <label class="skim__row"><span>Weeks to fill one <b id="t2v"></b></span><input type="range" id="t2" min="4" max="40" value="14"></label>
        <label class="skim__row"><span>Cost of one empty seat, per week <b id="t3v"></b></span><input type="range" id="t3" min="500" max="10000" step="250" value="3000"></label>
        <label class="skim__row"><span>If a known name filled them faster, by <b id="t4v"></b></span><input type="range" id="t4" min="5" max="40" value="15"></label>
        <div class="skim__out">
          <p class="mono mute">Cost of empty seats avoided, per hiring cycle</p>
          <p class="skim__big" id="o2">\u2013</p>
          <p class="skim__small mono" id="o2s"></p>
        </div>
      </article>
    </div>
    <p class="mono mute skim__note">Illustrative. Seat cost means lost output, overtime and slipped schedules, so use your own figure. We do not claim any particular uplift. The point is to see what one extra point is worth before you decide whether it is worth chasing.</p>
    <p style="margin-top:28px"><a class="btn" href="/contact" data-link><span class="btn__t">Talk through your numbers</span><span class="btn__a">\u2192</span></a></p>`
  },

  mount(panel, ctx) {
    const $ = (s) => panel.querySelector(s)
    const num = (id) => +$('#' + id).value
    const shown = { cap: 0, tal: 0 }

    function calc(byUser) {
      const bids = num('k1'), acv = acvFrom(num('k2')), win = num('k3'), up = num('k4')
      const roles = num('t1'), weeks = num('t2'), seat = num('t3'), faster = num('t4')
      $('#k1v').textContent = bids; $('#k2v').textContent = money(acv); $('#k3v').textContent = `${win}%`; $('#k4v').textContent = `${up} points`
      $('#t1v').textContent = roles; $('#t2v').textContent = weeks; $('#t3v').textContent = money(seat); $('#t4v').textContent = `${faster}%`
      const extraList = bids * (up / 100), extraWins = extraList * (win / 100), cap = extraWins * acv
      const saved = weeks * (faster / 100), tal = roles * saved * seat
      $('#o1s').textContent = `${extraList.toFixed(1)} more shortlists \u00b7 about ${extraWins.toFixed(1)} more wins`
      $('#o2s').textContent = `${saved.toFixed(1)} weeks faster per role \u00b7 ${roles} roles`
      if (byUser) ctx?.complete({ cap: money(cap), tal: money(tal) })
      gsap.to(shown, { cap, tal, duration: 0.7, ease: 'power3.out', overwrite: true, onUpdate: () => { $('#o1').textContent = money(shown.cap); $('#o2').textContent = money(shown.tal) } })
    }
    panel.querySelectorAll('input[type=range]').forEach((r) => r.addEventListener('input', () => calc(true)))
    calc(false)
    return () => gsap.killTweensOf(shown)
  },
}
