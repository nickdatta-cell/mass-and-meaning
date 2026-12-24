// Plain-language definitions. Accurate as general guidance; always check current rules before relying on them.
const TERMS = [
  ['Prime', 'The company that holds the contract directly with the government. Everyone it buys from is a subcontractor or supplier.'],
  ['Tier-1 supplier', 'A supplier that sells directly to a prime. Tier-2 sells to the tier-1, and so on down the chain.'],
  ['Capture management', 'The structured work of positioning to win a specific contract before the formal request arrives. Shortlists are mostly decided here.'],
  ['RFI / RFP / RFQ', 'Request for Information, for Proposal, for Quote. An RFI is a question, an RFP is a competition, an RFQ is a price request.'],
  ['Capability statement', 'A one-page summary of what you do, who you do it for, your credentials and your proof. Primes ask for it constantly.'],
  ['Past performance', 'Evidence of prior contracts and results, used by evaluators to judge whether you can deliver. Specific numbers beat adjectives.'],
  ['SAM.gov / UEI', 'The US government registration system for contractors. The Unique Entity ID is how you are identified in it.'],
  ['CAGE / NCAGE', 'A code identifying a supplier to government buyers. NCAGE is the NATO equivalent for companies outside the US.'],
  ['ITAR', 'US rules controlling the export of defense articles and services. It shapes what you can say, show and share, and with whom.'],
  ['CMMC', 'The Pentagon\u2019s cybersecurity certification program for contractors who handle sensitive unclassified information.'],
  ['CUI', 'Controlled Unclassified Information. Not secret, but not public. It affects how content is reviewed before publication.'],
  ['AQAP 2110', 'NATO quality assurance requirements for design, development and production, often asked for in addition to ISO 9001.'],
  ['NSPA', 'The NATO Support and Procurement Agency, which buys and supports equipment on behalf of allied nations.'],
  ['TRL', 'Technology Readiness Level, a nine-point scale from basic research to proven in operations. Buyers use it to judge risk.'],
  ['SBIR', 'Small Business Innovation Research, a US program that funds early-stage technology from small companies.'],
  ['Dual-use', 'Technology with both civilian and military applications. Often the route in for startups.'],
  ['Shortlist', 'The reduced set of suppliers a buyer takes forward. Being left off it usually happens before any formal evaluation.'],
]

export const glossary = {
  id: 'guide',
  html() {
    return /* html */ `
    <div class="gl">
      <label class="field gl__search"><span class="mono">Search the guide</span><input type="search" id="glQ" placeholder="Try \u201cCAGE\u201d, \u201cITAR\u201d or \u201cshortlist\u201d" autocomplete="off"></label>
      <div class="gl__list" id="glList">
        ${TERMS.map(([t, d]) => `<details class="gl__item"><summary><span>${t}</span><i aria-hidden="true"></i></summary><p>${d}</p></details>`).join('')}
      </div>
      <p class="mono mute gl__empty" id="glEmpty" hidden>No match. Try a shorter word.</p>
    </div>`
  },
  mount(panel) {
    const q = panel.querySelector('#glQ'), items = [...panel.querySelectorAll('.gl__item')], empty = panel.querySelector('#glEmpty')
    q.addEventListener('input', () => {
      const v = q.value.trim().toLowerCase(); let n = 0
      items.forEach((d) => { const hit = !v || d.textContent.toLowerCase().includes(v); d.hidden = !hit; if (hit) n++; if (v && hit) d.open = true; if (!v) d.open = false })
      empty.hidden = n > 0
    })
    return () => {}
  },
}
