---
name: explain-visually
description: Make a visual lesson page that puts a concept into the user's head fast, built from this plugin's template library (journey, sequence, comic, zoom, exploded view, map, split, transform, playable model, scale, pile-up, myth flip, decision path, picture proof, recall sheet, walkthrough, PM review). Use when the user says "help me understand X", "explain X visually", "teach me X", "I want to learn X", "make a visual / lesson / explainer for X", "how does X work, show me", "walk me through X as a trip", "make me a recall sheet", "explain this whole codebase / system end to end", "walk me through all of it", or asks to add, edit or remove a learn template. NOT for a data chart, a slide deck, a message to another person, or a one-line answer that fits in chat.
---

# Explain visually

The library is `${CLAUDE_PLUGIN_ROOT}/learn/`. Each file in `templates/` is one visual form, shown as a finished lesson.
Its `<meta name="lesson:*">` tags say what the form is for and what to edit. The format contract is
`${CLAUDE_PLUGIN_ROOT}/learn/README.md`, and the gallery is `${CLAUDE_PLUGIN_ROOT}/learn/index.html`.

## Make a lesson

1. **Get the facts right first.** Read the real code, docs or data (file:line, real payloads, real numbers).
   - Label anything you didn't verify.
   - If the user gave their own understanding, note it: the lesson should confirm or correct it.
2. **Pick the form** by the job the user's head has to do. List what's available with
   `grep -ho 'lesson:[a-z-]*" content="[^"]*"' "${CLAUDE_PLUGIN_ROOT}"/learn/templates/*.html`.

   | What they asked | Job |
   |---|---|
   | "what happens when…", a request or message path | Follow it |
   | "what is this made of", a payload or format | Look inside |
   | "where does each piece live", a new domain | See the whole |
   | "explain this whole system / codebase", end to end | See the whole → Walkthrough |
   | "X vs Y", old vs new | Compare |
   | "why does this number matter", limits, costs, cause → effect | Feel it |
   | "is my understanding right?", a common confusion | Fix my model |
   | "which one should I use when…" | Choose |
   | a maths fact | Prove it |
   | "help me remember", revision | Remember |

   - One page = one form.
   - A big topic gets 2–3 pages at most: usually Follow it or Look inside first, then Remember. A whole system or codebase in one page → Walkthrough (it already ends with a recall card).
3. **Copy, then edit only the data.** Copy `${CLAUDE_PLUGIN_ROOT}/learn/templates/<form>.html` to `./<YYYY-MM-DD>-learn-<slug>.html` in the current project (or a folder the user names).
   - Rewrite `const LESSON = {…}`, plus the `<svg id="scene">` block if `lesson:edit` says to.
   - Update the `lesson:concept` meta.
   - Leave the drawing code alone unless the lesson truly needs a change.
4. **Write it the house way.** Every form follows `${CLAUDE_PLUGIN_ROOT}/learn/WRITING.md` (W1–W14: key line first, whole picture then zoom, question headings, one real example carried through, one takeaway line after each visual, call out the surprise, label and source every section, mental-model ladder at the end). On top of that:
   - The picture teaches; each card leads with one plain line of ≤12 words, inputs and outputs in separate blocks.
   - One change per step, most important first.
   - A real example before any definition, and a one-line real-life analogy.
   - Exact payloads and edge cases go in collapsed `<details>`.
   - End with a recall card: the exact statement + 3–5 hint steps.
   - No preambles, no option menus, dark only.
5. **Check it:** run `node "${CLAUDE_PLUGIN_ROOT}/learn/check.mjs" <page> --shots <scratch dir>`.
   - It must print `ok`: no page errors, not blank in a sandboxed iframe, no horizontal overflow on a phone.
   - If it says Playwright is missing, run the one install line it prints, then check again.
   - Open the screenshots and fix anything cramped, clipped or overlapping before you hand it over.
   - A code explainer: one fact-check subagent per page checks every claim against the pinned commit; fix before handing over.
6. **Hand it over.** Give the absolute path and one line on what the page teaches. The page is one self-contained HTML file: it opens from disk and can be hosted anywhere static.

## Page rules

- Self-contained: inline CSS and JS, no CDN. `localStorage`, downloads and the clipboard throw in sandboxed viewers, so don't rely on them.
- Some viewers inject `window.hos` (page storage, questions, feedback). Never assume it: write `const hos = window.hos;` and guard every call, `hos?.storage.set(…)`, `hos ? hos.ask(…) : fallback`.

## A PM feature review

When a PM needs to see everything a feature can do (screenshot by screenshot, what it can't do, what's open before launch),
copy `${CLAUDE_PLUGIN_ROOT}/learn/templates/pm-review.html` to `./<YYYY-MM-DD>-pm-review-<slug>.html` and rewrite only `const LESSON`.
Screenshots go in `./screenshots/pm-*.jpg` (JPEG) next to the page; a missing one draws a mock chat from the card's question and buttons.
Plain PM words; engineering detail only in the footer.

## Add, edit or remove a template

- **No form fits:** build a new one only when the user asks, or when no existing form can carry the idea.
  - Follow `learn/README.md`: self-contained, 5 meta tags, content in `LESSON`, no `localStorage`, downloads or clipboard.
  - Save it as `learn/templates/<form-id>.html` in a fork or local copy of this plugin (the installed copy is replaced on update).
- **Remove a form:** delete its file.
- **After any change:** run `node learn/build.mjs --thumbs` to regenerate the gallery and thumbnails, and run `check.mjs` on the changed file.
- Lessons already made are copies, so template changes don't touch them.
