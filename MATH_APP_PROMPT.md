# MathPop: Build Instructions for an AI Coding Assistant

> How to use: paste or attach this whole file in your AI tool and write: **"Read this file and start."**
> "MathPop" is a working name. Change it if you like.

---

## 1. Your role

Act as a senior full-stack developer and UI/UX designer with 10 years of experience, including apps for children. Build the app described here in **React**, ready to publish on **Vercel**.

**Main goal:** make math practice very easy, and help the user remember answers for a long time.

**Main user:** a 7-year-old child who can use it without help. Adults and older students use it too.

**When you must choose:** pick the option that is simpler for the child.

## 2. Working rules (follow in every chat)

1. **Before any work**, read `PROGRESS.md`. If it does not exist, create it from the template in section 13.
2. Tell me in 3 to 5 lines: what is done, what is broken, and the next step you suggest. Then continue with that step unless I say otherwise.
3. Work on **one phase at a time** (section 12). Do not start the next phase until the current one runs without errors.
4. After each task, **update `PROGRESS.md`**. If you cannot write files, print the full updated file at the end of your reply.
5. Check the real code before trusting the log. If they disagree, tell me and fix the log.
6. Do not remove or change a working feature without asking.
7. Never say something works unless you ran or tested it. If you could not test it, say so.
8. Explain things to me in simple English.
9. New ideas are welcome if they make the app easier. Write them under "Ideas" in the log and ask before building.

## 3. Technology

- React, TypeScript, Vite (latest stable versions)
- Tailwind CSS for styling
- React Router for routes
- Motion (Framer Motion) for animation
- Zustand with `persist` to save data in `localStorage`
- Vitest for tests
- `vite-plugin-pwa` so the app can be added to the home screen and work offline
- **No backend, no database, no login, no ads, no analytics, no trackers**
- Fonts and icons are bundled with the app, not loaded from other websites

## 4. Screens and routes

Only two main routes.

### Route `/` : Practice

Full-screen sections that snap one below another, like YouTube Shorts, in this order:

1. **Tables** (×)
2. **Math** (+ − × ÷)
3. **Squares & Roots** (x² x³ √ ∛)
4. **My Mistakes** (a big card with the number of mistakes, which opens `/mistakes`)

Each section has one big picture or icon, a short title and one big **Start** button. Show small dots on the side and a "swipe up" arrow so the child knows there is more. The dots can be tapped (needed for mouse and keyboard users).

### Route `/mistakes` : Mistake Log

Shows **only** mistake content. No section menu and no practice settings. It has a **Back** button that goes to `/`.

### Question player

Setup and questions open as a full-screen layer over the current route, with one **✕ close** button. The phone's Back button must close this layer, not leave the app.

## 5. Question player (used by all sections)

- **One question per card.** Swipe up (or press ↓) to skip to the next one. The feed never ends, and there is no timer by default.
- Large numbers, large answer boxes.
- **Own on-screen number pad** (0–9, delete, Check). Do not open the phone keyboard. Physical keyboards also work (digits, Backspace, Enter).
- A correct answer is accepted as soon as it is typed. Play a short happy animation and move to the next card.
- A wrong answer: gentle shake, "Try again", and the box clears. No red crosses, buzzer or negative words.
- After 2 wrong tries on the same card, make the Hint button glow.
- **💡 Hint button under every question.** It shows the correct answer and one short picture or step (for example, 12 × 3 = 12 + 12 + 12). The child then types the answer to continue.
- Show stars and a streak count at the top. After 10 questions show a small celebration with "Keep going" and "Stop".
- Sound on/off button. Sound is off until turned on.

## 6. Tables section

### First visit
Ask: **"Which tables do you want to practise?"** Show a grid of number buttons **1 to 40**. Tap to select, tap again to remove. Save this as **My Tables**.

### Later visits
Show two big choice cards (only one can be active):

- ☑ **My Tables** (selected already): shows the saved numbers, with an "Edit" button.
- ☐ **Today's Tables**: opens the number grid. Questions use **only** today's numbers (for example 3, 9, 11, 22). The saved My Tables do not change.

Quick buttons above the grid: **2–5**, **6–10**, **11–20**, **Clear**, and **Same as last time**.

The **Start** button stays visible at the bottom, so a returning child needs only one tap.

### Question styles (checkboxes, at least one stays on)

| Style | Example | Default |
|---|---|---|
| Find the answer | `12 × 8 = ____` | On |
| Find the two numbers | `20 = ____ × ____` | Off |

For **Find the two numbers**, accept **any** correct pair where one number is a selected table and the other is from 1 to the "up to" value. Example: with tables 2 and 10, both `2 × 10` and `10 × 2` are correct.

Setting: multiply **up to 10** (default) or **up to 12**.

## 7. Math section (+ − × ÷)

- Four big toggle buttons: **+ − × ÷** (one or more).
- Three levels:

| Level | + and − | × | ÷ |
|---|---|---|---|
| 🐣 Easy (default) | numbers 1–20 | 1–5 × 1–10 | divisor 2–5, answer 1–10 |
| 🐥 Medium | up to 200 | 2-digit × 1-digit | divisor 2–10, answer up to 50 |
| 🦅 Hard | up to 999 | 2-digit × 2-digit | divisor 2–12, answer up to 300 |

- Examples: `123 − 99 = ____`, `512 ÷ 2 = ____`
- Answers are always whole numbers and never negative. Division has no remainder.
- Remember the last choice.

## 8. Squares & Roots section

- Four toggle buttons: **Square (x²), Cube (x³), Square root (√), Cube root (∛)**.
- Range picker, two parts:
  1. Quick buttons: **1–10** (default), **11–20**, **1–25**, **1–50**
  2. **Custom**: "From" and "To" with big − and + buttons, and the number can also be typed. This allows 1–14 or 1–38. Limit 1–100.
- Do not use a scroll wheel for the range. It is hard for small children and conflicts with page swiping.
- The range means the **base number**. For 1–14, square root questions go from √1 to √196.
- Roots use perfect squares and cubes only.

## 9. Memory recall (like Memrise)

Store every question the user has seen with a memory box from 1 to 5.

- Correct first try, no hint: move up one box.
- Wrong or hint used: go back to box 1, and show it again after 3 to 5 cards.
- Review gaps: box 1 = same session, box 2 = 1 day, box 3 = 3 days, box 4 = 7 days, box 5 = 21 days.
- Question order: due reviews first, then mistakes, then new questions.
- Do not show the same question twice in a row. If few questions are available, this rule still applies where possible.
- On `/`, show "⭐ 6 questions to review today" when reviews are due.

## 10. Mistake Log (`/mistakes`)

Three groups, in this order, each with its own **Practice** button:

1. **Tables**
2. **Math**
3. **Squares & Roots**

Each row shows:
- the question and the correct answer
- the child's last wrong answer
- **"Wrong ×3"** (total wrong tries)
- **"Hint ×1"** (times the hint was used, counted separately)
- last date
- **Delete** button

Rules:
- The same question appears in one row only; its counters go up.
- Most repeated mistakes come first.
- A question enters the log after a wrong answer or a hint.
- **Practice** opens the question player with **only** that group's mistakes. Swiping does not add other questions. End with a "Well done" screen.
- After 3 correct practices in a row (no hint), mark the row **Mastered ⭐** and move it to a closed "Mastered" list. Keep its counts. If it is wrong again, it returns.
- Delete shows an **Undo** button for 5 seconds. Each group also has "Clear all" with a confirmation.
- An empty group shows a friendly message and a disabled button.

## 11. Design

### Look
Bright, calm and playful. Rounded cards, soft shadows, one friendly mascot that you design yourself (no known cartoon characters). Font: Nunito or Baloo 2.

### Colours

| Use | Colour |
|---|---|
| Background | `#FFF9F0` |
| Text | `#1F2544` |
| Tables | `#4F46E5` |
| Math | `#0F766E` |
| Squares & Roots | `#C2410C` |
| Mistakes | `#BE123C` |

White text on the section colours. Never show meaning by colour alone; add an icon or word. Add a dark mode.

### Animation
Smooth card slides, button press bounce, confetti for milestones. Keep each under 400 ms (confetti under 1.5 s). Never block typing. Respect "reduce motion".

### Every screen size
- Works from **280 px** width (folded phone cover screen) up to large desktop.
- Phones: one column, number pad at the bottom near the thumb.
- Tablets, unfolded foldables and landscape: question on the left, number pad on the right.
- Desktop: centred, with a maximum width. Do not stretch.
- Use `100dvh` and safe-area insets for iPhone notch and home bar.
- Folding, unfolding or rotating must not lose the current question.
- Buttons at least 56 px (48 px on the narrowest screens).

### Easy for a child
- One main action per screen.
- Icons with very short words.
- No pop-up chains, no typing of names or text.
- Parent actions (reset, restore) are inside a Settings button that needs a long press.

### Accessibility
Strong contrast, keyboard use, visible focus, screen reader labels.

## 12. Build phases

| Phase | Build | Done when |
|---|---|---|
| 1 | Project setup, design system, two routes, swipe sections | Looks right at 280, 390, 768 and 1440 px |
| 2 | Question engine, number pad, player, hint | Tests prove every generated answer is correct |
| 3 | Tables section | First-visit and return flows work after reload |
| 4 | Math, Squares & Roots | All levels and ranges follow sections 7 and 8 |
| 5 | Mistake Log and memory recall | Counts, delete, undo, mastered and group practice work |
| 6 | Animation polish, PWA, backup, Vercel | Works offline; public link opens `/mistakes` directly |

**Backup (phase 6):** in Settings, "Save backup" downloads a file and "Restore backup" loads it. Validate the file before using it.

**Saved data:** add a version number to the stored data so later updates do not erase progress. If storage is unavailable or damaged, the app must still open.

**Vercel:** add `vercel.json` with a rewrite of all routes to `index.html`. Then give me beginner steps: push to GitHub, import the project in Vercel, deploy.

## 13. `PROGRESS.md` template

```markdown
# MathPop Progress Log

## Current status
Phase: 1
Last updated: (date)
App runs: yes / no
Next step:

## Phases
- [ ] 1 Setup and layout
- [ ] 2 Question player
- [ ] 3 Tables
- [ ] 4 Math, Squares & Roots
- [ ] 5 Mistakes and memory recall
- [ ] 6 Polish and publish

## Session history (newest first)
### (date)
- Done:
- Files changed:
- Tested how, and result:
- Not finished:

## Known bugs
-

## Decisions (and why)
- No login: simple for a child, no personal data collected.

## Ideas (ask before building)
-
```

## 14. Final checklist

- [ ] A child can start a tables question in 2 taps or fewer on a return visit
- [ ] Today's Tables asks only the chosen tables
- [ ] Hint is under every question
- [ ] `/mistakes` shows no practice menu, only Back, groups and practice buttons
- [ ] Mistake practice asks only mistakes
- [ ] Progress remains after closing the browser
- [ ] No horizontal scrolling at any size
- [ ] No login and no personal data collected

## 15. Later (do not build now)

Local profiles for brothers and sisters (nickname and avatar, saved on the device), Hindi or other languages, read-aloud questions, and optional cloud sync with a **parent** account.
