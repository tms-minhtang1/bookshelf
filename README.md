# 本の森 — Hon no Mori

A virtual Japanese bookshelf — browse a curated catalogue of fictional books, pull one from the shelf, and read an excerpt.

**Live:** https://bookshelf-rho-lilac.vercel.app

## Features

- **Physical spine sizes** — each book's height and thickness are derived from its real Japanese format (文庫, 新書, 単行本, A5, B5, 大型本) and page count
- **Shelf interaction** — click a spine to lean it out; a modal opens with the full cover, blurb, and trial-reading excerpt
- **Page-turn animation** — flip through excerpt pages with a 3D leaf turn (Framer Motion)
- **Sound effects** — recorded book-slide and page-turn samples, toggleable via the nav bar
- **Responsive** — centered card on desktop, bottom sheet on mobile
- **Firefly ambience** — subtle animated background

## Tech

| | |
|---|---|
| Framework | React 18 + Vite 6 |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion 11 |
| Language | TypeScript |
| Deploy | Vercel |

## Local dev

```bash
npm install
npm run dev
```

## Deploy

Hosted on Vercel: https://bookshelf-rho-lilac.vercel.app

To redeploy after changes:

```bash
# Install Vercel CLI (once)
npm i -g vercel

# Login (once)
vercel login

# Deploy to production
vercel --prod --yes
```

Project is linked to `minhtang1s-projects/bookshelf` on Vercel. Running `vercel --prod` from the repo root is enough for subsequent deploys.

Sound effects (`.m4a` files) go in `public/sfx/`:

```
public/sfx/slide.m4a   # book sliding out / back
public/sfx/page.m4a    # page turn
```

## Catalogue

Books are defined in `src/books.ts`. Each entry has:

```ts
{
  id, title, author,
  format,   // Japanese book format → controls spine height
  pages,    // → controls spine thickness
  price,
  spine, ink, accent, cover,  // colours
  genre, blurb,
  excerpt   // array of paragraphs for the page-turn reader
}
```

Spine dimensions follow real Japanese publishing standards. Thickness model: `6 + (pages / 2) × 0.14 mm`.
