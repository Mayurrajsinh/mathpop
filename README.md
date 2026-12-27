# MathPop

Easy math practice for children (and everyone): tables, + − × ÷, squares and roots.
No login, no ads, no tracking.

## Run it

Needs Node 20.19+ or 22.12+.

```bash
npm install
npm run dev      # open the local address it prints
npm run build    # production build
npm run lint
npm test         # check the answers
```

## Stack
React, TypeScript, Vite, Tailwind CSS, React Router.
Zustand, Vitest. Planned: Motion, PWA.

## Folders
- `src/sections.ts` – app name and the four sections
- `src/screens/` – Practice (`/`), Mistakes (`/mistakes`), full-screen Layer

## Offline and backup
The offline app works after `npm run build` then `npm run preview`, or on the live https site (not with `npm run dev`).
Press and hold ⚙️ to save or restore a backup.

## Deploy
Push to GitHub, then import the repository at https://vercel.com/new and press Deploy.

## Status
All 6 phases are coded. Deploy and real phone check pending. See `PROGRESS.md`.
