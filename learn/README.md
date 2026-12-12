# learn/ — visual learning templates

Each file in `templates/` is one **visual form** (a way of teaching), shown as a finished lesson on a real concept.
To teach something new, copy the template, change its `LESSON` data, and save the copy in your work folder.
The `explain-visually` skill does this for you.

- **Add a template:** drop `templates/<form-id>.html` in, then run `node learn/build.mjs` (add `--thumbs` for screenshots).
- **Remove one:** delete the file, then rebuild.
- **Browse:** `learn/index.html` (generated; don't edit it by hand).

## A template file is

1. **Self-contained HTML.** All CSS and JS inline, no CDN, no external fonts. Pages open in sandboxed viewers and on
   static hosts, so `localStorage`, downloads and the clipboard are off-limits (in the sandbox they throw and the page goes blank).
2. **Five `<meta>` tags in `<head>`** that the gallery and the skill read:
   ```html
   <meta name="lesson:form" content="Journey">
   <meta name="lesson:job" content="Follow it">
   <meta name="lesson:use-for" content="a request or message moving through several systems">
   <meta name="lesson:concept" content="One email, from Send to the inbox, station by station">
   <meta name="lesson:edit" content="LESSON.stations, LESSON.steps (caption + backpack delta per step)">
   ```
   Pick `lesson:job` from: `Follow it` · `Look inside` · `See the whole` · `Compare` · `Feel it` · `Fix my model` · `Choose` · `Prove it` · `Remember`.
3. **Content in one place.** Near the top of the script, `const LESSON = { … }` holds every word, number and step.
   The code below it only draws. If the picture is hand-drawn SVG that can't come from data, keep it in one
   `<svg id="scene">` block and describe in `lesson:edit` what to change.
4. **The house style:**
   - The words follow `WRITING.md` (W1–W14), whatever the form.
   - Dark theme.
   - The picture teaches; the caption is ≤ 2 lines per step.
   - The most important thing comes first; details sit collapsed in `<details>`.
   - Examples before definitions.
   - No preamble sections.
   - One change per step, using ← → and a bottom stepper, with the changed thing glowing.
   - Motion only when it means something.
   - Each colour always means the same thing, shown in a legend.
   - A one-line real-life analogy at the top.
   - A recall card at the end: the exact statement + 3–5 hints, hidden until tapped.
   - Works at 1440×900 and 390×844.
   - Approximate numbers are marked ≈, plus one source line.
5. **Small.** Under ~40 KB, readable JS, one-line comments at most.

## Scrolling templates

`templates/pm-review.html` is a scrolling feature tour for a PM: verdict strip, a capability gallery (one card per
capability: real screenshot, the user's question, what it did, the buttons it showed), a scenarios table, a "can't do"
list and open items. Dark, no stepper or recall card; every word is in `LESSON`. Screenshots are `<img>` from a
`screenshots/` folder next to the page; a missing one draws a mock chat from the card's question and buttons.

`templates/walkthrough.html` is a scrolling walkthrough of a whole system or codebase: a key line, a colour legend, a sticky
numbered nav, then numbered sections, each a question as heading + one block + one takeaway line + collapsed detail +
source, and a recall card at the end. Dark, no stepper. Every word is in `LESSON.sections`; each section picks one block
type (flow, branch, funnel, table, io, tiles, chain, calc, split, picker, scenario, folders, compare, ladder, cards, stats,
bars, code). A new block type = one renderer in `BLOCKS` (+ one in `WIRE` if it is interactive).
