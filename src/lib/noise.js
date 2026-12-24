import { buzz } from '../data/content.js'

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const list = [...buzz].sort((a, b) => b.length - a.length)
const RE = new RegExp('(?<![\\w-])(' + list.map(esc).join('|') + ')(?![\\w-])', 'gi')

export function analyze(text) {
  const clean = (text || '').replace(/\s+/g, ' ').trim()
  const words = clean.match(/[A-Za-z0-9\u2019'-]+/g) || []
  if (words.length < 8) return { enough: false, words: words.length, noise: 0, signal: 100, hits: [], avgLen: 0, numbers: 0, names: 0, passive: 0 }
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean)
  const hits = [...clean.matchAll(RE)].map((m) => ({ word: m[0], index: m.index }))
  const density = hits.length / words.length
  const avgLen = words.length / Math.max(sentences.length, 1)
  const numbers = (clean.match(/\b\d[\d,.]*\b/g) || []).length
  const names = (clean.match(/(?<=[a-z,;]\s)[A-Z][a-z]{2,}\b/g) || []).length
  const passive = (clean.match(/\b(?:is|are|was|were|been|being|be)\s+\w+ed\b/gi) || []).length

  let noise = Math.min(62, density * 340)
  if (avgLen > 20) noise += Math.min(18, (avgLen - 20) * 1.4)
  noise += Math.min(12, passive * 4)
  noise -= Math.min(34, numbers * 7 + names * 5)
  noise = Math.max(0, Math.min(100, Math.round(noise)))
  return { enough: true, words: words.length, noise, signal: 100 - noise, hits, avgLen: Math.round(avgLen), numbers, names, passive }
}

export function highlight(text) {
  const out = []
  let last = 0
  for (const m of text.matchAll(RE)) {
    out.push(escapeHtml(text.slice(last, m.index)))
    out.push(`<mark>${escapeHtml(m[0])}</mark>`)
    last = m.index + m[0].length
  }
  out.push(escapeHtml(text.slice(last)))
  return out.join('')
}
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
