# Mass & Meaning website

A global design, creative and consultancy agency. US, Europe and Asia.

Live: https://mass-and-meaning.vercel.app. Every push to `main` goes live.

## The idea
The logo is three pleated sheets seen from 35 degrees above. The homepage opens on one sheet of paper. Scrolling cuts it twice, folds it into three, turns it to steel and brings the camera round until it is the logo. Then you pass through it. Everything else on the site is made from the same folded material.

## Run it
```
npm install
npm run dev
npm run build     # writes dist/, one HTML file per page with its real content
npm run preview
```

## Where things are
| What | Where |
| --- | --- |
| Projects, expertise, story, client names | `src/data/content.js` |
| The 16 industries | `src/data/industries.js` |
| Film player: plays frames by scroll or pointer | `src/ui/film.js` |
| Homepage sequence | `src/pages/home.js` |
| The held mark and the mosaic (Studio page) | `src/ui/reel.js` |
| All styling | `src/styles/site.css` |
| Rendered frames | `public/film/` |
| The 64 industry objects, all gray devices of our own | `python3 render/devices.py <name>` makes them (tools in `render/hall.py`), `node tools/3d/clay.mjs /home/claude/obj <name>` packs them to `public/things/c-*.glb`, `python3 tools/3d/shots.py overview test <industry>` makes the stills. Which object stands where: `THINGS` and `HERO` in `src/data/industries.js`; finishes in `quiet()` in `src/three/finish.js` |
| Blender scenes that made them | `render/` (Blender as a Python module, `bpy` 5.3) |

## Films
`public/film/hero` has 96 frames with a transparent ground, `hero-m` has 48 for phones. Project pictures are `public/work/<project>.webp` (2000 px wide) with a small `-s` version. Industry pictures are `public/img/<industry>.webp`, generated studies in the brand palette.

## The folding pictures
`src/ui/pleat.js` draws a picture on a pleated sheet, 3 up for 4 across. It folds while the page moves and lies flat when it stops.

## Type and color
Söhne for everything people read. Söhne Mono for labels and measurements. Söhne Breit for the place names on Studio and the mosaic. Ember #FF501E, Ink #121211, Ash #E9EAE6, Oxide #3D1008, Alloy #BDBEB8.

## Before launch
- Confirm the Söhne licence covers web use.
- M-PACT: the picture in use is the MACH advertisement for the same client. Confirm the product name.
- Confirm credits and permission for every project and client name.
- Set `VITE_FORM_ENDPOINT` in Vercel so the contact form reaches an inbox.
- Confirm the three ways to start (scope, length, price).
- Set `LAUNCHED` to `true` in `src/data/head.js`. That opens massmeaning.com to visitors, search engines and AI assistants. The vercel.app address stays hidden.

## The world (homepage)
The logo is a place. Three folded walls, exactly the mark seen from 35 degrees above; the two cuts are canyons you travel through.
- `src/world/plan.js`: the geometry, worked out from the logo.
- `src/world/drum.js`: the Work page. Three folded bands with every project, which unroll into an endless wall (`?view=wall`). The plain list sits below it.
- `src/ui/blocks.js`: the 14 case study blocks from Sanity (text, picture, columns, slider, video, before and after, steps, points, 3D model, live embed, quote, moving line, numbers, colors). `src/three/model.js` shows the 3D files. A project without blocks shows its extra pictures on the wall.
- `src/three/glass.js`, `src/ui/continents.js`: the glass mark and the map of people on Studio.
- `src/world/room.js`: project pages. One long folded wall with the picture, the line, the artwork and the next project. Colors per project in `LOOK`.
- `src/world/world.js`: walls, camera path (`path()`), pictures, people, light, color (`LOOK`).
- `src/world/sound.js`: wind and arrival sounds, made in the browser.
- `src/pages/home.js`: captions, menu flights, entering a project, writing on the wall. The order of the seven projects is `ORDER`.
Add `?dbg` to the address to reach the scene as `window.__w`. Without WebGL or with reduced motion the same content shows as plain blocks.

## Live 3D
`src/three/` holds two real-time scenes, loaded only when they come near the screen.
- `machine.js`: the logo as a gray device on Contact. Each answer adds a part. The model comes from `render/devices.py machine`; backup pictures from `tools/3d/shots.py contact`.
- `line.js`: How a project runs, on Expertise: one belt past five machines. Text, weeks and project types are `process` and `kinds` in `src/data/content.js`. The model comes from `render/devices.py line_`; backup pictures from `tools/3d/shots.py line`.
- `sheets.js`: the folded sheets in the footer.

`src/ui/ink.js` lets the header read what is behind it, so the logo and links switch between white and ink one by one.
Client marks are in `src/data/logos.js`. The contact steps and budget ranges are at the top of `src/pages/contact.js`.

## Content (Sanity)
Edit at https://mass-and-meaning.sanity.studio (project `jxk2v0ui`, dataset `production`). `scripts/content.mjs` runs before every build and copies published projects, client logos and settings into `src/data/projects.json` and `public/cms`. The homepage shows Homepage > Highlighted projects, in that order, any number. If Sanity can't be reached the list in `src/data/content.js` is used.

## Homepage sections
- World: opening and highlighted projects, ends on More projects.
- `src/three/crowd.js`: What we do, acted out by the crowd.
- `src/three/pile.js`: one gray device per industry with real physics, on light gray. Light models: `node tools/3d/clay.mjs --light /home/claude/obj <name ...>` makes `public/things/l-<name>.glb`. Backup picture: `tools/3d/shots.py pile`.
- `src/ui/clients.js`: client marks in the restless grid.

## Industry and expertise pictures, films and 3D objects
All in Sanity (dataset `production`), fetched at build time by `scripts/content.mjs`:
- `in-<industry>.png` big picture per industry; four reuse the studio pictures (`tr-*.png`).
- `things.tar` holds sixteen `in-<industry>.glb` files with four named objects each (names in `src/data/industries.js`, `THINGS`). Colors are baked to #FF501E and gray.
- `films.tar` holds the sixteen `in-<industry>.mp4` loops (four are reused on the studio page); `in-all.glb` in `things.tar` is the overview.
- `ex-<practice>.png` and `ex-<practice>.mp4`: first frame and six-second loop for the expertise page.
Upload a file under the same name to replace it, then deploy. `src/three/hall.js` is the hall; `Pile.of` in `src/three/pile.js` is the fall at the end.

## The first-line test and the 3D objects (25 December 2026)
- `/test-your-line` (menu, footer, homepage form; `/northgate` and `/lab` redirect here) puts a visitor's own first line through five tests: what floats, could a competitor say it, what sticks in five seconds, build a better one, turn on the light. Word lists and rules: `src/data/line.js`. Page: `src/pages/line.js`. Scene and physics: `src/three/words.js`. Northgate is now only the made-up example. A colleague link carries the line after `#`, which is never sent to a server.
- Every 3D object is its own file, `/cms/t-<name>.glb`, unpacked from the newest `things.tar` in Sanity. The hall fetches what is near and lets go of what is far (`src/three/hall.js`).
- Good objects come from Tripo H3.1 (9 credits, `face_limit` 120000, PBR on). The first set was made with sam_3_3d (1 credit) and is too rough for close-ups; replace the rest when there are credits.
- Films, also of the people behind the client marks (`bg-people.mp4`, `bg-people-tall.mp4`), come from the newest `films.tar`.

## Industry pages
- The words behind "What we can make" and "Where it gets stuck" are in `src/data/makes.js`, in the same order as `make` in `src/data/industries.js`.

## Privacy Policy and Terms
- Text in `src/pages/legal.js`. The legal company name, address and registration number go in `company` in `src/data/content.js`. Change the text and date first when the site starts using analytics, a newsletter or a new form service.

## Showreel
- `src/ui/showreel.js`. Upload the film in Sanity under Site settings, Showreel (16:9 mp4, under 25 MB). Until then the homepage plays `reel-placeholder.mp4`.

## Type and color
- Names and titles are heavy (900). Sentences and questions are light (200) with the part that matters in `<strong>`: put class `mm` on the heading, or use `mm(text, hit)` from `src/ui/fx.js`.
- One full orange surface per page. The homepage has two: the opening and the closing question.
- Expertise texts: `src/data/practices.js`.

## Footer
- `src/ui/footer.js`: folded walls with people (`src/three/sheets.js`), the menu as big type, local times, social icons. An icon becomes a link once its address is in Sanity under Site settings.
- `src/ui/up.js`: the square back-to-top button. It stays away from places that already use that corner.

## Machines without 3D
- `src/ui/gl.js` decides once per visit. Without fast 3D, every scene shows a still of itself (`/cms/st-*.webp`, from `stills.tar` in Sanity) and films play as plain video. Try it: start Chrome with `--disable-3d-apis`.
- Make the stills again with `tools/3d/stills.cjs` after changing a scene, then upload a new `stills.tar`.
- Add `?3d` to an address to force 3D on a slow machine.

## Search and security
- Service pages: `src/data/services.js` (texts, titles, questions) and `src/pages/service.js`. Search titles of the industries: `FOUND` in the same file.
- `scripts/postbuild.mjs` writes titles, descriptions, canonical links, structured data, `sitemap.xml`, `robots.txt`, `llms.txt` and `security.txt`. Share pictures: `public/og/`.
- Security headers are in `vercel.json`. A new inline script needs its fingerprint in the policy; the build stops and prints it. A new form service or outside source needs its address there too.
