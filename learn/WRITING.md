# learn/WRITING.md: how to write any lesson page

These rules are about the words and the order, not the visuals, so they apply to every template in `templates/`.
They come from a codebase walkthrough a reader found "so easy to read and go through".
The examples (marked ✗ and ✓) are written for a made-up photo-sharing app.

## Order

- **W1 Open with the one line that stops the biggest misread.** Before any picture, say the one thing that, if the reader got it wrong, would make everything else wrong.
  ✓ "Thumbnails are made once, when the photo is uploaded. Nothing is resized when someone opens the gallery."
- **W2 Show the whole picture first, then zoom in.** First section: one flow of the whole thing, coloured by kind of work (LLM / plain code / storage), with a legend. Later sections each zoom in on one box.
- **W3 Make every heading the question the reader would ask, and number it.**
  ✗ "Entry points" · ✓ "3. Starting point: how does an execution begin?"
  ✗ "Persistence" · ✓ "6. Where does each photo end up?"
- **W4 Finish with the simplest mental model**: a ladder of plain questions, each answered by the part that owns it ("Who makes the thumbnails? → the upload worker"). Then one line on what this means now (what is done, what is left).

## Examples

- **W5 Carry one real example through every section, and let its numbers change.**
  ✓ One upload of 12 photos: 12 received → 11 after the type check → 11 resized → 3 sizes each = 33 files. The same beach photo appears in every section.
  Use real data when you have it (a real run, a real payload); otherwise say "illustrative".
- **W6 Use concrete things, not categories.**
  ✗ "unsupported media types" · ✓ three tiles: beach.jpg (keep), clip.mov (reject), notes.pdf (reject).
- **W7 Show the real artefact small**: one line of JSON, one function name, one file path, not a schema dump.
  ✓ `{"rejected":["clip.mov","notes.pdf"]}`

## Sentences

- **W8 After every visual, one plain sentence that says what to take away.**
  ✓ "Only the resize step is slow. Everything around it is ordinary bookkeeping."
- **W9 Call out the surprise in its own sentence.** If the code does something a reader wouldn't guess, say it straight and say why it matters.
  ✓ "The type check reads the file extension, not the bytes, so a renamed .mov passes it. This matters when we revisit uploads."
- **W10 Short sentences, plain verbs, one idea per paragraph.** Numbers and settings go in a two-column table, not in prose.
- **W11 Cut the scope out loud.**
  ✓ "You don't need to understand every file. These are the main areas worth knowing."

## Honesty

- **W12 Say how sure you are, every time.** Label each section (code-inferred / data-inferred / illustrative / unverified), mark example numbers "illustrative", and put a source line (file:line or doc link) under each section.
  ✓ "This is the code as committed, not the proposed redesign."
  ✓ "I have not looked at a deployed instance, so this is a code-level overview."
- **W13 Separate built from proposed from stale.** A status table (Finalized / Implemented / Needs finalization / Experimental / Pending) beats a paragraph. Name stale docs and naming traps.

## Interaction

- **W14 Let the reader play when a rule has inputs.** A slider for a formula (photo size → upload time), a radio list for "what changes on the next run?", a picker for "which folder holds what". Only when moving the input teaches something.
