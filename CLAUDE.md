# CLAUDE.md — Hon no Mori (本の森)

## Project overview

Virtual Japanese bookshelf — 30 fictional books displayed as physical 3D spines. Each book's on-screen size is derived from its real Japanese format and page count. Click a spine → it leans out → modal opens with cover + excerpt reader.

Live: https://bookshelf-rho-lilac.vercel.app  
Deploy: `vercel --prod --yes` (project: `bookshelf` on Vercel)

## Tech stack

| | |
|---|---|
| React 18 + Vite 6 | UI framework |
| Tailwind CSS v4 | Styling (no config file — uses `@tailwindcss/vite` plugin) |
| Framer Motion 11 | All animation (spine lean, modal, page-turn) |
| TypeScript strict | No `any`, no implicit types |
| Web Audio API | Sound effects (`sfx.ts`) |

## Source map

```
src/
  books.ts          — catalogue data + physical dimension math (single source of truth)
  sizing.ts         — mm → px conversion (SCALE = 0.92 px/mm)
  sfx.ts            — audio: recorded samples (slide, page) + synth tones
  App.tsx           — root: activeId/selected state machine, sound toggle
  components/
    Spine.tsx       — 3D CSS book box (5 faces), Framer Motion lean animation
    Shelf.tsx       — horizontal scroll row + wooden shelf chrome
    BookViewer.tsx  — modal: full cover + excerpt page-turn reader
    Hero.tsx        — landing hero section
    Steps.tsx       — "how to use" steps section
    Fireflies.tsx   — ambient particle layer
```

## Core data model (`src/books.ts`)

```ts
interface Book {
  id: string
  title: string          // Japanese title
  author: string         // Japanese name
  format: Format         // '文庫'|'新書'|'単行本'|'A5'|'B5'|'大型本'
  pages: number          // drives spine thickness
  price: number          // yen
  spine: string          // CSS color — spine background
  ink: string            // CSS color — spine text
  accent: string         // CSS color — decorative lines / foil
  cover: [string, string] // gradient stops for cover face
  genre: string
  blurb: string          // one-line teaser (Japanese)
  excerpt: string[]      // paragraphs for page-turn reader
}
```

**Physical dimension math** — do not change without updating `sizing.ts`:
- Spine height: `FORMAT_HEIGHT_MM[format] × SCALE`
- Spine thickness: `(6 + (pages / 2) × 0.14) × SCALE`
- Cover width: `WIDTH_MM[format] × SCALE`

## Key architectural invariants

### `activeId` vs `selected` — two-phase open

`App.tsx` uses two separate state values intentionally:

```
activeId  → spine leans out (animation starts)
selected  → modal fades in (580ms later, after lean settles)
```

Never merge them into one. The 580ms delay is load-bearing — collapsing the 3D transform and the modal in one frame causes a visible pop.

Close sequence is the reverse: clear `selected` first (card fades), then clear `activeId` 280ms later (spine tips back).

### Spine is a 3D CSS box (5 faces)

`Spine.tsx` builds a real CSS 3D box. Each face is `position: absolute`, transformed into place:
- Front face (spine label): `translateZ(+DP/2)` 
- Right cover: `rotateY(90deg) translateZ(+T/2)`
- Left cover (back): `rotateY(-90deg) translateZ(+T/2)`
- Top page edge: `rotateX(90deg) translateZ(+H/2)`
- No bottom face needed (hidden by shelf)

`DP` = cover width (depth of the book), `T` = spine thickness, `H` = spine height.

The parent `div` has `translateZ(-DP/2)` to push the book back so spines are flush at the front of the shelf.

### Sound system (`sfx.ts`)

Audio context is lazy — created on first user gesture, not on load. `sfx.pull()` / `sfx.close()` play recorded `.m4a` samples from `public/sfx/`. `sfx.page()` plays page-turn sample. `sfx.click()` is a synthesized triangle tone.

`setMuted(true)` silences without destroying the context — do not null-out the context.

Required files in `public/sfx/`:
- `slide.m4a` — book sliding
- `page.m4a` — page turn

### Catalogue distribution

`App.tsx` splits the `books` array across 3 named shelves using `Math.ceil(books.length / 3)`. Shelf names are fixed: `['今月の一冊', '森の小径から', '夜更けの書架']`. Adding books auto-redistributes — no manual shelf assignment.

## How to add a book

Add an entry to the `books` array in `src/books.ts`. Required fields: all of them. Use a real Japanese format and plausible page count — they directly affect visual size. `excerpt` should be 6–12 paragraphs; each is one `　`-indented Japanese paragraph.

## Common commands

```bash
npm run dev        # local dev server
npm run build      # tsc + vite build
vercel --prod --yes # deploy to production
```

## Styling notes

- Tailwind v4: no `tailwind.config.js` — configured via CSS `@theme` in `src/index.css`
- Custom CSS classes: `tategaki` (vertical Japanese text), `wood-shelf`, `grain`, `page-edge`, `book-back`, `hide-scroll`
- Color palette is warm dark: background `#120e0b`→`#241b14`, gold accent `#b8924a`, cream text `#f3ead7`
- Responsive breakpoint: `md` (768px) — below = mobile bottom-sheet modal, above = centered card
