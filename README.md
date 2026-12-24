# Mass & Meaning website

The site for Mass & Meaning, a global design, creative and consultancy agency based in the US, Europe and Asia.

## Run it
```
npm install
npm run build      # writes dist/, one HTML file per page with its real content
npm run preview    # http://127.0.0.1:4173
npm run dev        # live editing, without the prerender step
```
Every push to `main` goes live at https://mass-and-meaning.vercel.app. Vercel runs `npm run build` and serves `dist/` (see `vercel.json`).

## Where things are
| What | Where |
| --- | --- |
| All copy, projects, expertise, story | `src/data/content.js` |
| The three sectors and their 3D objects | `src/data/industries.js` |
| Brand colors and type | `src/styles/base.css` (tokens), `src/styles/brand.css` (brand layer, loaded last) |
| Söhne web fonts | `public/fonts/` |
| Logo artwork from the brand kit | `src/ui/marks.js`, `public/favicon.svg` |
| Hero lines that settle into folds | `src/gl/ridge.js` |
| The held mark, its ten scenes and the mosaic | `src/ui/reel.js` |
| Drawing to object sequence | `src/gl/build.js`, objects in `src/gl/models.js` |
| Pages | `src/pages/` |

## Brand rules in the code
- Ember leads. White on Ember only for the logo and large headlines. Small text on Ember is Ink.
- Söhne throughout. Söhne Mono sets labels and measurements. Söhne Breit is for a few very large words. The full rise from 200 to 900 belongs to one statement, the hero.
- Photographs are black and white. Ember is the only color on them.
- Folds and gaps stay 3 to 1. Diagonals rise 3 for a run of 4.

## Before launch
- Confirm the Söhne licence covers web use.
- Replace the project illustrations in `public/work/` with approved stills, then set `still: true` on the project.
- Confirm credits, contributors and permission for every project, name and logo.
- Set `VITE_FORM_ENDPOINT` in Vercel so the contact form reaches an inbox. Until then it says nothing was sent.
- Fill in domain, email and social links in `src/data/content.js`.
- Remove the noindex settings in `vercel.json`, `index.html` and `scripts/postbuild.mjs`.
- Replace or keep labeling the generated photographs and film.
