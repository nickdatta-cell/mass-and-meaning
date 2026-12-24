// Turns dist-offline/ into a self-contained folder with relative paths and #/ addresses,
// for a private preview or for opening through any simple file server.
import fs from 'node:fs'
import path from 'node:path'
const out = path.resolve('dist-offline')
fs.cpSync('public', out, { recursive: true })
const rel = (s) => s.replace(/(["'`(])\/(work|img|media|fonts|logo)\/(?=[\w-]+\.\w{3,5})/g, '$1./$2/')
for (const f of ['app.js', 'app.css']) fs.writeFileSync(path.join(out, f), rel(fs.readFileSync(path.join(out, f), 'utf8')))
let h = rel(fs.readFileSync(path.join(out, 'index.html'), 'utf8'))
h = h.replace(/(href|content)="\/(favicon\.\w+|apple-touch-icon\.png|og\.jpg)"/g, '$1="./$2"').replace(/<script type="module"[^>]*><\/script>\s*/g, '').replace('</body>', '  <script src="./app.js"></script>\n</body>')
h = h.replace('</title>', '</title>\n  <meta name="claude:search" content="Private preview of the Mass &amp; Meaning website, a global design, creative and consultancy agency. An orange, black and white multi-page site with large type, folded line patterns, selected work, expertise, sectors with 3D objects, studio, contact and interactive exercises.">')
fs.writeFileSync(path.join(out, 'index.html'), h)
console.log('offline build written')
