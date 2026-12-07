# Visual grammar — v2 (slides for a live talk)

The material world, palette and type rules from v1 still apply and are summarised
below. The full v1 text is in `v1_film/03_visual_grammar.md`. What changes in v2: the
visuals are **slides with animated builds**, made in PowerPoint (Morph) or Keynote
(Magic Move), advanced by the speaker's clicker. The professor's rule, *show, don't
read*, is now law 1.

## 1. Show, don't read

1. **At most 6 words of prose on any slide.** Verbatim SQL, terminal output, numbers,
   labels such as `T1`, and source tags don't count. Across the whole talk the slides
   carry about 36 words of prose (`04_script.md`, last section).
2. **Every slide has one thing to look at.** If two things compete, the second one comes
   on a later click.
3. **Long verbatim text is shown as a shape, not to be read.** The 159-character
   CODDTest query is a grey bar labelled with its length. The 1452 error is shown in full
   for honesty, but faded to 20% apart from the three words that matter.
4. **Numbers are the headline.** Each paper's result is one large number (45, 34, 42,
   22), with at most five small words under it.
5. **No bullet points. No slide titles.** The speaker says what the slide is about.
6. **Icons instead of labels for the four "knobs":** pencil (how it's written), crane
   (how it was built), index tab (what's attached), clock (when it runs). They are drawn
   in the same ink line style, never clip art.

## 2. Material and palette (unchanged from v1)

- Warm paper ground `#F4F1EA` with a faint ledger rule. No dark slides, no terminal
  black: the live terminal uses a light theme that matches the paper.
- **Ink** `#1C1C1A`: the original execution and neutral text.
- **Graphite** `#8A8780`: secondary, faded text, source tags.
- **Comparator blue** `#4E6E8E`: anything built to be compared against the original
  (the folded query, the directly built schema, the raw copy, the commit-order table,
  the empty fifth slot, the final empty pane).
- **Vermilion** `#D2401E`: a disagreement between two executions, and nothing else.
  It appears five times: S03 (the exam, a teaching example), S07, S10, S15 (the opening
  `1` revealed as wrong: the red is added to the vote slide's `1` as it returns small in
  the corner), and S23.
- **No green anywhere**, including the demo's `PASS` line (light terminal theme with
  green turned off).

## 3. Type (unchanged)

- **Mono** (IBM Plex Mono): only text that a script or a result file actually contains.
- **Serif** (Source Serif): our words, which here means only the title, names and
  large numbers.
- **Sans small caps** (IBM Plex Sans): source tags (`Song et al. · VLDB 2025`),
  `schematic`, small labels.
- Minimum size on a projected slide: 28 pt for anything the audience needs to read.

## 4. Motion

1. **Builds happen on the speaker's click**, never on a timer, except the S22 clock,
   which runs in real time on purpose.
2. **Morph/Magic Move stands in for camera moves.** The same rules hold: a move must
   reveal something, last at least 0.6 s, and settle without bouncing.
3. **Red arrives by cut**, never fades in.
4. **The comparator arrives from the right**, the original stays on the left.
5. **Banned:** fly-ins, spins, bounces, fades to black, dissolves between unrelated
   slides, clip-art transitions.

## 5. Device ledger (v2)

| ID | Device | Uses | Escalation or justification |
|---|---|---|---|
| V1 | Vote slide: query + `1` | S01, returns in S15 (small, then red), echoed in S26 | The S26 version shows a different query, an ordinary one, beside an empty pane. |
| V2 | Paired original / comparator | S03 (exam), S07 (query fork), S12 (two histories), S13–S14 (indexed / raw), S24 (commit order / observed) | Five uses, each a different object: an answer, a query, a schema history, a database, a final state. The thesis needs a pair, so this is the one device allowed to recur, and it never repeats its object. |
| V3 | Vermilion mark | 5 (see §2) | Each lands on something deeper: an exam answer → a result → an error message → the room's own vote → a stored value. |
| V4 | Icon row | S04, S17 (three icons + clock arrives), S25 (four + empty fifth) | Grows each time. |
| V5 | Big number | S08, S12, S17, S19, S24 | One per paper, plus the study (35). Each is shaped differently: a plain number, a number with a stack, a funnel, a card stack, a number beside a table. |
| V6 | Fade-all-but-the-words-that-matter | S10 only | Used once, on the one long text that has to stay verbatim. |
| V7 | Depth (stacked index pages) | S16 only | The only time the slides leave the flat page. Labelled `schematic`. |
| V8 | Real-time clock | S22 only | — |
| V9 | Grey bar for long text | S05, S07 | The first use is generic (any query); the second is the real one, labelled with its length. |
| V10 | Source tag | Every paper scene | A citation convention, the same size each time. |

## 6. The demo slide (S14)

- Terminal: light background `#F4F1EA`, ink text, 28 pt, window maximised, no prompt
  decorations, no username or hostname visible (set `PS1` to `$ `).
- Before the talk: container started (`./scripts/setup.sh`), command already typed
  into the shell history, so B presses ↑ and Enter.
- Fallback: the next slide is a screen recording of the same run. A owns the clicker
  for it.
