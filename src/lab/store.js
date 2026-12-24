// Lab progress. Lives in localStorage when available (it is wrapped in try/catch, so it degrades to in-memory).
export const CHAPTERS = ['shortlist', 'noise', 'check', 'booth', 'skim', 'pager']
const KEY = 'mass-meaning-lab-v1'
const listeners = new Set()

export const store = {
  done: {}, data: {},
  load() { try { const j = JSON.parse(localStorage.getItem(KEY) || '{}'); this.done = j.done || {}; this.data = j.data || {} } catch (e) { this.done = {}; this.data = {} } },
  save() { try { localStorage.setItem(KEY, JSON.stringify({ done: this.done, data: this.data })) } catch (e) {} },
  /** returns true the first time a chapter is completed */
  complete(id, data) {
    const first = !this.done[id]
    this.done[id] = true
    if (data) this.data[id] = { ...(this.data[id] || {}), ...data }
    this.save()
    if (first) listeners.forEach((f) => f(id))
    return first
  },
  reset() { this.done = {}; this.data = {}; this.save(); listeners.forEach((f) => f(null)) },
  get count() { return CHAPTERS.filter((c) => this.done[c]).length },
  get pct() { return Math.round((this.count / CHAPTERS.length) * 100) },
  on(fn) { listeners.add(fn); return () => listeners.delete(fn) },
}
store.load()
