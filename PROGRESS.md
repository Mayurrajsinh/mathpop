# MathPop Progress Log

## Current status
Phase: 6 (code done, not deployed yet)
Last updated: 2026-12-27
App runs: yes (19 tests, build and lint pass)
Next step: push to GitHub, deploy on Vercel, check on a phone

## Phases
- [x] 1 Setup and layout
- [x] 2 Question player
- [x] 3 Tables
- [x] 4 Math, Squares & Roots
- [x] 5 Mistakes and memory recall
- [ ] 6 Polish and publish

## Session history (newest first)
### 2026-12-28 (3 owner changes)
- Done: auto move to box 2 (tables two numbers), light/dark button, English/Hindi/Gujarati, own formula sections with sign keys and fraction line
- Not finished: Settings, weak tables text, hint explanations and built-in formulas are English only; Hindi/Gujarati need a native check; real phone check
### 2026-12-27 (new design and 3 features)
- Done: home screen with all sections as tiles (no swipe reel, no side dots), tables shown 10 at a time, "More below" button on long setup screens, missing number questions, weak tables view, formula cards with memory recall
- Files changed: src/ (screens, components/Sheet.tsx and formulas.ts new, store, engine), PROGRESS.md
- Tested how, and result: 21 tests, build and lint passed; Chromium at 280, 360 and 1366 px: no sideways scroll, new features opened and worked
- Not finished: real phone check; formulas not compared with a textbook
### 2026-12-27 (small change)
- Done: "Clear all" moved to the right of each section name on /mistakes
- Files changed: src/screens/Mistakes.tsx
- Tested how, and result: 19 tests, build and lint passed; Chromium at 280 and 390 px: clears only that section, Undo restores it
- Not finished: real phone check
### 2026-12-27 (Phase 6)
- Done: offline app (PWA) with icons, Settings (long press) with save backup, restore backup and reset, confetti every 10 stars
- Files changed: vite.config.ts, index.html, package.json, package-lock.json, public/ icons, src/ (store/backup.ts and screens/Settings.tsx new, Practice.tsx, Player.tsx, progress.ts, index.css)
- Tested how, and result: 19 unit tests, build and lint passed; Chromium at 280 and 1440 px: long press, backup, restore, bad file refused, /mistakes opens offline
- Not finished: Vercel deploy, install on a real phone
### 2026-12-27 (Phase 5 and owner changes)
- Done: mistake log (counts, delete, undo, clear all, mastered, group practice), memory boxes and review order, "to review today", endless feed (no 10-question popup), swipe follows the finger, keypad acts on touch, question on one line without a background card, animated line icons instead of the mascot
- Files changed: src/ (store/progress.ts and components/Icon.tsx new, components/Mascot.tsx removed, screens, engine, index.css, sections.ts)
- Tested how, and result: 17 unit tests, build and lint passed; Chromium at 1440, 390 and 280 px: mistake saved, practice ends with Well done, delete and undo work, no popup after 12 answers
- Not finished: real phone check of swipe smoothness and speed
### 2026-12-27 (Phase 4 and design changes)
- Owner asked: tables up to 40, more attractive UI, no scrollbar on PC, explain "multiply up to"
- Done: Math setup (+ - x /, 3 levels), Squares & Roots setup (4 kinds, quick ranges, From/To 1-100), tables 1-40, mascot and new look, hidden scrollbars, "up to" moved into More options, Esc works from any focus
- Files changed: src/ (screens, components, engine, store, sections.ts, index.css)
- Tested how, and result: 13 unit tests, build and lint passed; Chromium at 280, 390, 844x390, 1440 px: each setup screen starts correct questions, choices remembered
- Not finished: real phone check; mistakes not saved yet (Phase 5)

### 2026-12-27 (Phase 3)
- Owner confirmed Phase 2 works, including sound
- Done: first-visit table picker (1-30), My Tables / Today's Tables, Edit, quick buttons, question-style checkboxes, up to 10 or 12, saved with Zustand
- Files changed: src/store/ (new), src/screens/TablesSetup.tsx (new), Layer.tsx, Player.tsx, src/engine/, package.json
- Tested how, and result: 9 unit tests, build and lint passed; Chromium: first visit, return visit, Today only asks chosen tables, My Tables unchanged, damaged and blocked storage, 280 / 390 / 844x390 / 1440 px
- Not finished: real phone check of this phase
### 2026-12-27 (Phase 2)
- Done: question engine, number pad, keyboard input, hint, swipe skip, stars, streak, 10-star celebration, sound button
- Files changed: src/engine/ (new), src/screens/Player.tsx (new), Layer.tsx, Practice.tsx, index.css, package.json
- Tested how, and result: 5 unit tests, build and lint passed; Chromium at 280, 390, 768, 844x390 and 1440 px: wrong answer, hint, 10 stars, mouse swipe, close all worked
- Not finished: real touch swipe, sound by ear and dark mode not tested; setup uses fixed defaults; mistakes are not saved yet
- Temporary: Tables mixes in "two numbers" questions; Phase 3 adds the checkboxes
### 2026-12-27 (setup fix)
- Done: added missing package.json, package-lock.json, tsconfig.json, .gitignore, favicon, vercel.json, MATH_APP_PROMPT.md
- Files changed: the files above and this log; nothing in src/ changed
- Tested how, and result: npm install, build and lint passed; Chromium at 280x653, 390x844, 768x1024, 844x390, 1440x900: no horizontal scroll, Start opens layer, Back closes it, /mistakes opens
- Not finished: real phone swipe, Windows run, Vercel deploy

### 2026-12-27
- Done: Tailwind setup, colours and dark mode, `/` swipe sections with dots, `/mistakes`, full-screen layer closed by Back
- Files changed: vite.config.ts, index.html, README.md, src/
- Tested how, and result: build and lint passed; Chromium at 280, 390, 768, 1440 px: no horizontal scroll, Start opens layer, Back closes it, `/mistakes` opens
- Not finished: real touch swipe and dark mode not tested; no mascot yet; mistake count comes in Phase 5

## Known bugs
- None found

## Decisions (and why)
- Home shows all sections at once; replaces the swipe sections and dots in section 4 (owner request).
- Range tabs replace the 2–5 to 31–40 quick buttons, so the tables grid does not scroll.
- No Keep going / Stop popup; questions continue until close (owner request; replaces section 5 of MATH_APP_PROMPT.md).
- No mascot (owner request; replaces section 11).
- Tables go to 40 (owner request; replaces 30 in MATH_APP_PROMPT.md section 6).
- No login: simple for a child, no personal data collected.
- Phase 2 animations use CSS; Motion can be added in Phase 6 if needed.

## Ideas (ask before building)
- Read questions aloud
