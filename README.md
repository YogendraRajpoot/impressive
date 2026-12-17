# Written in the Stars

A romantic interactive night-sky experience built with Next.js App Router, React, TypeScript, and Canvas.

## Requirements

- Node.js 20.9 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run build
npm start
```

## Project structure

```text
src/
  app/
    globals.css
    layout.tsx
    page.tsx
  components/
    LoveLetter.tsx
    StarButton.tsx
    StarHeader.tsx
    StarrySky.tsx
```

The main animation and interaction logic lives in `src/components/StarrySky.tsx`.
