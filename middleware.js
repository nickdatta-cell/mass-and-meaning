// Until launch, massmeaning.com and massandmeaning.com only show the coming soon page.
// The full site stays on mass-and-meaning.vercel.app. To launch: set LAUNCHED to true in src/data/head.js.
import { LAUNCHED } from './src/data/head.js'
export const config = { matcher: ['/((?!assets/|fonts/|things/|img/|work/.*\\.|cms/|film/|.*\\.[a-z0-9]+$).*)'] }
export default function middleware(req) {
  if (LAUNCHED) return
  const host = (req.headers.get('host') || '').toLowerCase()
  if (!/(^|\.)mass(and)?meaning\.com$|^mass-meaning-soon\.vercel\.app$/.test(host)) return
  return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/soon', req.url).toString() } })
}
