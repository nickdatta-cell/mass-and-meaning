// The first-line test. Everything here runs in the visitor's own browser: word lists and simple rules, no server and no AI.
const W = (s) => new Set(s.split(' '))
// why a word floats: a group, what to say about it, and the words
const GROUPS = [
  ['praise', 'Praise. It counts when a customer says it.', W('innovative innovation cutting-edge next-generation next-gen state-of-the-art world-class best-in-class trusted leading leader leaders robust scalable seamless seamlessly holistic agile resilient disruptive game-changing dedicated committed passionate passion excellence excellent industry-leading sophisticated unparalleled unmatched premier proven visionary premium authentic iconic curated inspiring unforgettable unique better best great smart smarter modern dynamic bespoke strategic advanced powerful reliable flexible sustainable meaningful amazing exciting creative award-winning high-quality top expert experts tailored tailor-made cost-effective user-friendly customer-centric customer-first people-first data-driven future-proof effortless effortlessly beautiful beautifully extraordinary exceptional superior ultimate perfect')],
  ['vague', 'Too vague to picture.', W('solution solutions service services platform platforms technology technologies ecosystem paradigm synergy synergies partner partners partnership provider providers experience experiences journey journeys value values impact future potential possibilities possibility possible expertise success successful growth quality innovation transformation change changes needs outcomes results world tomorrow ideas things something everything anything opportunity opportunities insight insights capabilities strategy approach performance efficiency lifestyle digital end-to-end turnkey integrated value-added mission-critical purpose vision mission changing today here now')],
  ['verb', 'Says you do something. It doesn\u2019t say what.', W('leverage leverages leveraging empower empowers empowering enable enables enabling transform transforms transforming deliver delivers delivering optimize optimizes optimizing streamline streamlines streamlining elevate elevates elevating unlock unlocks unlocking drive drives driving accelerate accelerates accelerating revolutionize revolutionizing reimagine reimagining redefine redefining shape shaping simplify simplifying enhance enhances enhancing foster fostering inspire maximize maximizing achieve achieving provide provides providing offer offers offering')],
  ['anyone', 'Which ones? Name them and they\u2019ll recognize themselves.', W('everyone everybody everywhere anyone people businesses business companies company organizations organisations organization brands customers clients users enterprises enterprise teams industries')],
]
const SMALL = W('a an the and or of for to in on at by with from as is are be been was were we our us you your it its it\u2019s it\'s that this these those who what how when where why all more every any into about help helps helping make makes making than so but not no i my their they them most very just can will do does through across between while up out over since after before under')
const NUM = W('one two three four five six seven eight nine ten eleven twelve fifteen twenty thirty forty fifty sixty hundred thousand million billion half twice daily weekly hours hour minutes minute seconds second days day weeks miles mile kilos kilo tons ton degrees euros dollars percent')
// lines that are worn out as a whole, even when each word looks fine
const WORN = [/\b(mov|driv|push|carry|tak)\w*\b.*\bforward\b/i, /\b(secur|build|creat|shap|power|design)\w*\b.*\b(tomorrow|the future|a better)\b/i, /\bfuture of\b/i, /\b(future|tomorrow) is (here|now|today)\b/i, /\bnext level\b/i, /\bone[- ]stop\b/i, /\b(full|true) potential\b/i, /\bmak\w* (a|the) difference\b/i, /\bpeace of mind\b/i, /\bwhere \w+ meets \w+/i, /\bmak\w* (things|life|it|the world) (better|easier|simple|happen)\b/i, /\bmore than (just )?an?\b/i, /\bwe (are|\w+) different\b/i, /\byour (success|journey|story),? our\b/i]
const bare = (w) => w.toLowerCase().replace(/\u2019/g, "'").replace(/^[^a-z0-9€$£]+|[^a-z0-9%]+$/gi, '')
export const words = (line) => line.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)
/** Cut a line into blocks. Every block gets a kind: 'proof' can be checked, 'stay' says something, 'float' could be about anyone. */
export function weigh(line, { proof = false } = {}) {
  const all = words(line).slice(0, 34), caps = all.filter((w) => /^[A-Z]/.test(w)).length > all.length * 0.6, out = []; let ride = [], start = true
  const worn = WORN.map((r) => line.match(r)).filter(Boolean).map((m) => [m.index, m.index + m[0].length]); let at = 0; const text = all.join(' ')
  for (const w of all) {
    const k = bare(w), i = text.indexOf(w, at); at = i + w.length; const old = worn.some(([a, b]) => i >= a && i < b), first = start; start = /[.!?:]$/.test(w)
    if (SMALL.has(k) && ride.length < 3) { ride.push(w); if (old) ride.old = true; continue }
    const g = GROUPS.find((q) => q[2].has(k)), name = !first && !caps && /^[A-Z]/.test(w) && k.length > 1, num = /\d/.test(w) || NUM.has(k)
    const kind = num || (name && !old) ? 'proof' : g || old || ride.old ? 'float' : proof ? 'proof' : 'stay'
    out.push({ text: [...ride, w].join(' '), kind, why: kind === 'proof' ? (num ? 'A number. Someone can check it.' : 'A name or a place. People can look it up.') : kind === 'float' ? (g ? g[1] : 'People have read this line before, somewhere else.') : 'This says something about you. It stays.' }); ride = []
  }
  if (ride.length) { const t = ride.join(' '); if (out.length) out[out.length - 1].text += ' ' + t; else out.push({ text: t, kind: 'float', why: 'Too vague to picture.' }) }
  return out.map((o) => ({ ...o, heavy: o.kind !== 'float', hot: o.kind === 'proof' }))
}
export function verdict(l) {
  const f = l.filter((w) => w.kind === 'float').length, p = l.filter((w) => w.kind === 'proof').length, n = l.length
  if (f === n) return ['All of it floats off.', 'Any company could say this, so nobody will remember it was you. That\u2019s fixable, and we\u2019ll do it in a minute.']
  if (f && p) return [`${f} of ${n} blocks ${f === 1 ? 'floats' : 'float'} off.`, 'What\u2019s left can be checked, and that\u2019s the good part. Read the line again without the words that went.']
  if (f) return [`${f} of ${n} blocks ${f === 1 ? 'floats' : 'float'} off.`, 'What stays says something, but there\u2019s no number, name or place that someone could check.']
  if (p) return ['It all stays down.', 'No empty words, and there\u2019s something in it people can check. The next two tests are harder.']
  return ['Nothing floats off.', 'It doesn\u2019t stand out either. There\u2019s no number, name or place that someone could check.']
}
// what somebody remembers: forgiving about endings and typos
const near = (a, b) => { if (a === b) return true; if (/\d/.test(a + b)) return a.replace(/\D/g, '') === b.replace(/\D/g, '') && /\d/.test(a) && /\d/.test(b); const n = Math.min(a.length, b.length); if (n >= 4 && a.slice(0, Math.max(4, n - 2)) === b.slice(0, Math.max(4, n - 2))) return true; if (n < 4 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < n && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1) }
export function recall(line, said) {
  const got = words(said).map(bare), key = words(line).map((w) => ({ w: w.replace(/[.,!?;:]+$/, ''), k: bare(w) })).filter((o) => o.k && !SMALL.has(o.k)), kept = [], lost = []
  key.forEach((o) => (got.some((g) => near(g, o.k)) ? kept : lost).push(o.w)); return { kept, lost, all: key.length }
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1), end = (s) => s.trim().replace(/[.\s]+$/, ''), low = (s) => (/^[A-Z][a-z]/.test(s) && !/^[A-Z][a-z]+ [A-Z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s)
/** Three ways to put the answers in a row. Plain on purpose: they are a start, not a slogan. */
export function lines({ what, who, proof }) {
  const a = end(what), b = end(who).replace(/^for /i, ''), c = end(proof); return [...new Set([`${cap(a)} for ${b}. ${cap(c)}.`, `${cap(c)}. ${cap(a)} for ${b}.`, `${cap(a)}. ${cap(c)}.`])]
}
// a link that carries the line itself. The part after # is never sent to a server.
export const pack = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
export const unpack = (s) => { try { return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))).slice(0, 160) } catch { return '' } }
// a made-up company, for people who want to see how it works first
export const SAMPLE = { line: 'Northgate is a leading provider of innovative lighting solutions', rival: 'Southgate', what: 'Lighthouse lamps', who: 'harbors with a fog problem', proof: 'Seen from 19 miles' }
