import { work, liveMarks } from '../data/content.js'
import { logos } from '../data/logos.js'
export const by = (s) => work.find((w) => w.slug === s), marks = { ...logos, ...liveMarks }, GO = '<svg class="pk__go" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>'
const mark = (n) => { const l = marks[n]; return l ? `<svg viewBox="${l.vb}" aria-hidden="true">${l.d ? `<path fill="currentColor" d="${l.d}"/>` : l.body.replace(/<path (?!fill)/g, '<path fill="currentColor" ')}</svg>` : '' }
// a project you can open, or a client whose work has no page yet
export const pick = (s) => { const w = by(s); return w ? `<li><a class="pk" href="/work/${w.slug}" data-link><img src="${w.thumb}" alt="" loading="lazy"><b>${w.title}</b><span>${w.tags.slice(0, 2).join(', ')}</span>${GO}</a></li>` : marks[s] ? `<li><div class="pk"><i>${mark(s)}</i><b>${s}</b><span>Client</span></div></li>` : '' }
