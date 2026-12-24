import { logos } from '../data/logos.js'
import { roster } from '../data/content.js'
// every mark gets the same optical area, whatever its shape
const mark = (n) => { const l = logos[n]; if (!l) return ''; const [, , w, h] = l.vb.split(' ').map(Number), a = w / h, H = Math.min(1.12, Math.max(0.36, 1.12 / Math.sqrt(a))); return `<li><svg viewBox="${l.vb}" style="height:${H.toFixed(3)}em;width:${(H * a).toFixed(3)}em" role="img" aria-label="${n}" fill="currentColor">${l.body || `<path d="${l.d}"/>`}</svg></li>` }
const row = (list, back) => `<div class="tick${back ? ' tick--b' : ''}"><ul>${list.map(mark).join('')}</ul><ul aria-hidden="true">${list.map(mark).join('')}</ul></div>`
export const clientsHTML = () => { const k = Math.ceil(roster.length / 2); return /* html */ `<section class="cl ash" data-tone="dark"><h2 class="lab">People on our team have worked for</h2>${row(roster.slice(0, k))}${row(roster.slice(k), true)}<p class="note">Work done before Mass &amp; Meaning.</p></section>` }
