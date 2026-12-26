// Runs before every build: copies published content out of Sanity, pictures included, so the site itself never waits for it.
// If Sanity can't be reached the build carries on with the projects in src/data/content.js.
import fs from 'node:fs'
import path from 'node:path'
const id = process.env.SANITY_PROJECT_ID || 'jxk2v0ui', set = process.env.SANITY_DATASET || 'production', out = 'src/data/projects.json', dir = 'public/cms'
const IM = `"url": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height, hotspot`, MD = `"image": image{${IM}}, "video": video.asset->url, alt, caption`
const q = `{
  "projects": *[_type == "project" && hidden != true && defined(slug.current) && defined(cover.asset)] | order(coalesce(date, "1900-01-01") desc, title asc) { title, "slug": slug.current, client, line, summary, tags, sector, "cover": cover.asset->url, "w": cover.asset->metadata.dimensions.width, "h": cover.asset->metadata.dimensions.height, "crop": cover.crop, "spot": cover.hotspot, "gallery": gallery[defined(asset)]{ "url": asset->url, alt }, unlisted, earlier,
    "blocks": blocks[]{ "type": _type, label, title, body, tone, size, columns, shape, beforeLabel, afterLabel, alt, url, mode, caption, device, text, by, points, colors, "file": file.asset->url, "media": media{${MD}}, "items": items[]{ value, label, ${MD} }, "steps": steps[]{ title, text, "media": media{${MD}} }, "before": before{${IM}}, "after": after{${IM}}, "poster": poster{${IM}} } },
  "featured": *[_type == "homepage"][0].highlighted[]->slug.current,
  "clients": *[_type == "client"] | order(coalesce(order, 999) asc, title asc) { title, "logo": logo.asset->url },
  "backs": *[_type == "sanity.imageAsset" && originalFilename in ["bg-people.png","bg-people-tall.png","tr-film.png","tr-consumer.png","tr-digital.png","tr-defense.png"] || originalFilename match "in-*" || originalFilename match "ex-*"] | order(_createdAt asc) { "name": originalFilename, url },
  "films": *[_type == "sanity.fileAsset" && (originalFilename match "ex-*" || originalFilename match "in-*")] | order(_createdAt asc) { "name": originalFilename, url },
  "packs": [*[_type == "sanity.fileAsset" && originalFilename == "things.tar"] | order(_createdAt desc)[0].url, *[_type == "sanity.fileAsset" && originalFilename == "things-2.tar"] | order(_createdAt desc)[0].url, *[_type == "sanity.fileAsset" && originalFilename == "films.tar"] | order(_createdAt desc)[0].url, *[_type == "sanity.fileAsset" && originalFilename == "stills.tar"] | order(_createdAt desc)[0].url],
  "settings": *[_type == "settings"][0] { email, linkedin, instagram, facebook, "showreel": showreel.asset->url },
  "hold": *[_type == "sanity.fileAsset" && originalFilename == "reel-placeholder.mp4"] | order(_createdAt desc)[0].url
}`
const save = async (url, name) => { const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} ${url}`); fs.writeFileSync(path.join(dir, name), Buffer.from(await r.arrayBuffer())); return `/cms/${name}` }
// a 16:9 cut around the point chosen in the studio
const cut = (p, w) => { const f = p.spot ? `&fit=crop&crop=focalpoint&fp-x=${p.spot.x.toFixed(3)}&fp-y=${p.spot.y.toFixed(3)}` : '&fit=crop'; return `${p.cover}?w=${w}&h=${Math.round(w / 1.76)}${f}&fm=webp&q=82` }
try {
  const r = await fetch(`https://${id}.apicdn.sanity.io/v2025-02-19/data/query/${set}?perspective=published&query=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
  const d = (await r.json()).result; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
  for (const p of d.projects) {
    p.image = await save(cut(p, Math.min(2400, p.w || 2000)), `${p.slug}.webp`); p.thumb = await save(cut(p, 1000), `${p.slug}-s.webp`)
    p.gallery = await Promise.all((p.gallery || []).map(async (g, i) => ({ src: await save(`${g.url}?w=2000&fit=max&fm=webp&q=82`, `${p.slug}-${i + 1}.webp`), alt: g.alt || '' }))); p.tags ||= []; p.line ||= ''; p.summary ||= ''; for (const k of ['cover', 'w', 'h', 'crop', 'spot']) delete p[k]
    // case study blocks: every picture comes along in two sizes, films stay where they are
    let n = 0; const pic = async (i) => { if (!i?.url) return null; const k = `${p.slug}-b${++n}`, svg = i.url.endsWith('.svg'); return { src: await save(svg ? i.url : `${i.url}?w=2400&fit=max&fm=webp&q=82`, `${k}.${svg ? 'svg' : 'webp'}`), small: svg ? null : await save(`${i.url}?w=1000&fit=max&fm=webp&q=80`, `${k}-s.webp`), w: i.w, h: i.h, at: i.hotspot ? `${Math.round(i.hotspot.x * 100)}% ${Math.round(i.hotspot.y * 100)}%` : null } }, med = async (m) => { if (m) m.image = await pic(m.image); return m }
    p.blocks ||= []; for (const b of p.blocks) { await med(b.media); for (const i of b.items || []) await med(i); for (const s of b.steps || []) await med(s.media); for (const k of ['before', 'after', 'poster']) b[k] = await pic(b[k]); if (b.type === 'blockModel' && b.file) b.file = await save(b.file, `${p.slug}-m${++n}.glb`) }
  }
  for (const c of d.clients) if (c.logo) { const svg = await (await fetch(c.logo)).text(), vb = svg.match(/viewBox="([^"]+)"/)?.[1], paths = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]); delete c.logo; if (vb && paths.length) c.mark = { vb: vb.replace(/,/g, ' ').trim().split(/\s+/).join(' '), d: paths.map((p) => `M0 0${p}`).join(' ') }; else console.warn(`content: ${c.title} needs a simpler SVG, made of paths`) }
  // what lies behind the client logos
  d.backs = Object.values(Object.fromEntries((d.backs || []).map((b) => [b.name, b]))) // the newest upload of a name wins
  await Promise.all((d.backs || []).map((b) => save(`${b.url}?w=${b.name.includes('tall') ? 1100 : b.name.startsWith('ex') ? 1200 : /^(tr|in)-/.test(b.name) ? 1800 : 2200}&fm=webp&q=70`, b.name.replace('.png', '.webp')))); console.log(`content: ${d.backs?.length || 0} backgrounds`); // four of the sixteen industry pictures are the sector pictures from the studio page, cut wide; the projector turns to face the type
  const by = (n) => d.backs.find((b) => b.name === n)?.url
  await Promise.all([['tr-defense.png', 'defense'], ['tr-digital.png', 'technology'], ['tr-consumer.png', 'cpg'], ['tr-film.png', 'arts', '&flip=h']].map(([f, id, q = '']) => by(f) && save(`${by(f)}?w=1800&h=1012&fit=crop&fm=webp&q=70${q}`, `in-${id}.webp`))); delete d.backs
  const films = Object.values(Object.fromEntries((d.films || []).filter((f) => f.name.endsWith('.mp4')).map((f) => [f.name, f]))); await Promise.all(films.map((f) => save(f.url, f.name))); console.log(`content: ${films.length} films`); delete d.films
  // two archives: the 3D objects and the films of the industry pages
  const { execFileSync } = await import('node:child_process'), packs = (d.packs || []).filter(Boolean)
  for (const [i, u] of packs.entries()) { const f = path.join(dir, `pack${i}.tar`); await save(u, `pack${i}.tar`); execFileSync('tar', ['-xf', f, '-C', dir]); fs.unlinkSync(f) }
  console.log(`content: ${packs.length} archives unpacked`); delete d.packs
  if (d.hold && !d.settings?.showreel) await save(d.hold, 'reel.mp4'); delete d.hold
  d.featured = (d.featured || []).filter(Boolean); fs.writeFileSync(out, JSON.stringify(d)); console.log(`content: ${d.projects.length} projects and ${d.clients.length} clients from Sanity`)
} catch (e) { if (!fs.existsSync(out)) fs.writeFileSync(out, '{}'); console.warn('content: using the built-in projects.', e.message) }
