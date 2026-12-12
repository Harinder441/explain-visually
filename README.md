# explain-visually

A Claude Code plugin that turns "explain X visually" into a one-file lesson page.

Claude reads the real code or docs first, picks one of 17 visual forms by the job your head has to do
(follow it, look inside, compare, feel it, fix my model…), copies that template and rewrites only its data.
Before you see the page, a headless check renders it on desktop and phone and fails on errors, blank pages or overflow.

![The gallery: 17 forms, filtered by job](docs/gallery.jpg)

**Gallery:** every form as a finished sample lesson at <https://explain-visually.vercel.app> (built from `learn/index.html`).

## Install

In Claude Code:

```
/plugin marketplace add Harinder441/explain-visually
/plugin install explain-visually@explain-visually
```

Then ask: `explain visually how DNS finds example.com`. The lesson is saved in your current folder as `<date>-learn-<topic>.html`; open it in any browser.

Needs Node 20 or newer. The checker uses Playwright's Chromium. If it is missing, `check.mjs` prints the one line to install it:

```
npm install --prefix <plugin dir> && npx --prefix <plugin dir> playwright install chromium
```

The plugin dir is versioned, so after a plugin update the checker may ask for this once more.

## What is inside

| Path | What it does |
|---|---|
| `skills/explain-visually/SKILL.md` | The skill: facts first, pick the form by job, copy, edit `LESSON`, check, hand over. |
| `learn/templates/*.html` | 17 self-contained lesson forms. Inline CSS and JS, no CDN, dark. |
| `learn/WRITING.md` | The house rules for the words (W1–W14). |
| `learn/README.md` | The template contract: 5 `lesson:*` meta tags, content in one `const LESSON`. |
| `learn/check.mjs` | Renders a page at 1440×900 and 390×844 and in a sandboxed frame; prints `ok` or what failed. `--shots <dir>` saves screenshots, `--walk <steps.mjs>` runs key presses. |
| `learn/build.mjs` | Rebuilds the gallery (`learn/index.html`) from the meta tags; `--thumbs` re-shoots the thumbnails. |

## The forms

| Job | Forms |
|---|---|
| Follow it | Comic · Journey · Sequence |
| Look inside | Exploded view · Zoom |
| See the whole | Territory map · Walkthrough · PM review |
| Compare | Split race · Transform |
| Feel it | Pile-up · Playable · Scale |
| Fix my model | Myth flip |
| Choose | Decision tree |
| Prove it | Picture proof |
| Remember | Recall sheet |

Every template is a sample lesson on a public topic (CORS, OAuth with PKCE, git merge vs rebase, `npm install`…).
The PM review describes a made-up app. Numbers marked ≈ are illustrative; each page names its source.

## Add your own form

Fork the repo, drop `learn/templates/<form-id>.html` in (follow `learn/README.md`), then:

```
npm install
node learn/build.mjs --thumbs
node learn/check.mjs learn/templates/<form-id>.html
npm test
```

## Licence

MIT. See `LICENSE`.
