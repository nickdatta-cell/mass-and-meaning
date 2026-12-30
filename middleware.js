// Until launch, massmeaning.com and massandmeaning.com only show the coming soon page.
// The full site stays on mass-and-meaning.vercel.app. To launch: delete this file.
export const config = { matcher: ['/((?!assets/|fonts/|things/|img/|work/.*\\.|cms/|film/|.*\\.[a-z0-9]+$).*)'] }
export default function middleware(req) {
  const host = (req.headers.get('host') || '').toLowerCase()
  if (!/(^|\.)mass(and)?meaning\.com$|^mass-meaning-soon\.vercel\.app$/.test(host)) return
  return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/soon', req.url).toString() } })
}
