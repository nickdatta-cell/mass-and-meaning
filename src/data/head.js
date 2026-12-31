// The one place for the name in search results and in the browser tab.
export const head = (title) => (title ? `${title.replace(/\u2011/g, '-')} | Mass & Meaning` : 'Mass & Meaning | Design, creative and consultancy agency')
// false: the full site is hidden from search engines, and massmeaning.com shows the coming soon page. true: launched. Nothing else has to change.
export const LAUNCHED = false
export const DOMAIN = 'https://massmeaning.com'
// "Artemis, NASA: campaign, outdoor, web"
export const workTitle = (w) => `${w.client.includes(w.title) ? w.client : `${w.title}, ${w.client}`}${w.tags?.length ? `: ${w.tags.join(', ').toLowerCase()}` : ''}`
