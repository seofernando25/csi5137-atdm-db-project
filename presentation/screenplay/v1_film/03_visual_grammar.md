# Phase 3 — Visual grammar

Depends on `02_timing.md`. These are rules, not a mood board. When a shot in
`04_screenplay.md` breaks a rule, the shot is wrong, not the rule. Any exception is
written into the shot itself and defended in `08_audit.md`.

## 1. The material world

The film takes place on **one continuous sheet of printed paper**, filmed from above by a
virtual camera. It is the record of an experiment: result files, schemas, logs, tables.
Nothing is a screen, a terminal window, a server rack, a glowing cube or a network.

- **Ground.** Warm off-white paper with a faint ledger rule (graphite at 6% opacity,
  one rule per line of 40 pt monospace). The rule is what tells you this is a record and
  not a slide.
- **Rows and tables** are printed as ruled grids, like a lab notebook, not drawn as
  database icons.
- **The index (SC 21)** is the only object with thickness. Its pages are stacked cards,
  because a B-tree really is made of pages. This is the only time the film leaves the
  plane.
- **The paper itself moves only when time moves in the subject.** It scrolls backward
  once (SC 14, the schema's history is rewound) and forward once (SC 25–26, a schedule
  runs). These two movements are the same device used in opposite directions.

## 2. Palette and what each colour may mean

| Colour | Value | Meaning, and the only thing it may mean |
|---|---|---|
| Paper | `#F4F1EA` | The record. Background of every frame, title and end card included. |
| Ink | `#1C1C1A` | The original execution, and all neutral text. |
| Graphite | `#8A8780` | Secondary: labels, citations, elisions `[…]`, things out of focus. |
| Comparator blue | `#4E6E8E` | Anything **constructed to be compared against the original**: CODDTest's folded query F, the directly built schema, Radar's raw copy, Troc's oracle state. Last use: the empty slot in the final image (SC 33). |
| Vermilion | `#D2401E` | **Disagreement between two executions, and nothing else.** Not errors, not emphasis, not titles. |

Rules that follow from the table:

- **No vermilion before SC 10.** The cold open shows one answer, so there is nothing to
  disagree with, so there is no red. The audience should not be able to see that the
  cold-open `1` is wrong, and the palette must not tell them.
- **The DDLCheck error message is printed in ink.** An error by itself is not a
  disagreement. Only the token `t0` turns red, and only after the schema's `t2` is on
  screen to contradict it.
- **No green anywhere.** `PASS` lines are printed in ink. A passing check is a record, not
  a celebration.
- **No dark frames.** No black background, no dark terminal look. The one tonal change in
  the film is the end card's graphite type.

## 3. Type

Three families, each tied to who is speaking.

| Role | Family (or equivalent) | Who is speaking | Law |
|---|---|---|---|
| Verbatim | IBM Plex Mono | The machine | **Only text copied exactly from a script or result file.** Never paraphrased. Shortening is shown with a graphite `[…]`. Database names that carry run IDs are shown as printed. |
| Human | Source Serif 4 | Us, the authors | Narration captions, the title, the List. |
| Label | IBM Plex Sans, small caps | The record-keeper | Citations, timecodes, version pins, labels such as `ORIGINAL` and `RAW COPY`. |

Sizes at 1920×1080:

| Use | Size | Notes |
|---|---|---|
| Title | 96 pt serif | Once (SC 03). |
| The List, final appearance | 72 pt serif | SC 32 only. Earlier appearances: 36 / 44 / 56 pt. |
| Verbatim evidence, single line | 40 pt mono | The default for a query or a result. |
| Verbatim evidence, multi-line | 28 pt mono | Schemas, logs, the Troc case file. Smallest mono allowed. |
| Narration captions | 30 pt serif | Bottom band, max 2 lines, max 42 characters a line. |
| Labels and citations | 16–20 pt sans small caps, graphite | Citations sit bottom-right, above the caption band. |

**Captions are always on.** The film has to be legible muted (see `08_audit.md` §3).
Captions show the narration word for word. Evidence never sits in the caption band, and
captions never cover evidence.

**Reading-time law.** Any on-screen text the audience is meant to read stays up for at
least 3 s plus 0.3 s a word. The timing in `04_screenplay.md` was checked against this.

## 4. Motion laws

1. **Typing means a person is asking. Printing means the machine is answering.** The
   query in SC 01 is typed character by character at 12 characters a second. It is the
   only typing in the film. Every other line of mono text appears **whole, in one frame**,
   with one print tick (see `06_sound.md`).
2. **Red arrives by cut, never by animation.** A disagreement is a fact, not an event to
   dramatise. It does not fade, pulse or grow.
3. **Comparators arrive from the right.** The original is always on the left, and the
   constructed comparator is printed to its right. The camera never swaps them.
4. **Nothing moves while the narration explains something already on screen.** Motion
   happens in a gap between sentences, or it is the thing the sentence is about.
5. **Camera speed.** No faster than one frame-width every 2 s sideways. Push-ins and
   pull-backs take at least 3 s. Every move starts like someone who has decided and ends
   like someone arriving: about 20% of the time spent getting up to speed and about 50%
   settling. Nothing overshoots, bounces or keeps drifting after it lands.
6. **No rotation, perspective or depth** except SC 21 (the index descent).
7. **Banned:** dissolves, cross-fades, fades to or from black, wipes, whip pans, glitch
   effects, particles, glow, lens flare, parallax backgrounds, animated icons, stock
   footage, logos other than the university's on the end card.

## 5. Framing

- 16:9. The caption band is the bottom 15%. Citations sit just above it at the right.
- **Single frame**: one piece of evidence, centred on the optical centre (slightly
  above the geometric centre).
- **Paired frame**: split at the vertical centre line, original left in ink, comparator
  right in blue. Labels sit above each half in sans small caps.
- **Citation tag**: whenever a claim on screen comes from a paper or a bug report, a tag
  such as `ZHANG & RIGGER · PACMMOD 2025 · §3.1` or `MYSQL #110125` sits bottom-right
  for the whole shot. This is a citation convention, not a device, so it has no cap
  (defended in `08_audit.md`, item R9).

## 6. Device ledger

Every repeatable element, with its cap, where it is used, and how each use is larger,
later or inverted compared with the one before. Scene numbers refer to
`04_screenplay.md`. Beat B*nn* = scene SC *nn*.

### Visual devices

| ID | Device | Cap | Uses | Escalation |
|---|---|---|---|---|
| V1 | Typed query (human asking) | 1 | SC 01 | Used once. Its absence in SC 33 (the answer is already there, nobody typed it) is the inversion. |
| V2 | Paired frame, original left / comparator right | 4 | SC 10, 15, 19, 27–28 | Different size each time: one span inside a shared line (10) → two half-frame schemas (15) → two full frames, the cold-open frame sliding left (19) → two state vectors, one row each, stacked (27–28). |
| V3 | Vermilion mark | 4 | SC 10, 13, 19, 28 | Deeper each time: an empty result (10) → a word in an error message (13) → the count the audience saw at minute 0 (19) → a stored value that outlives the query (28). |
| V4 | Comparator blue | 6 | SC 09–10, 15, 19, 27, 29, 33 | Each comparator is a bigger construction: one query → a schema → a database copy → an oracle state → (29, label only) → **nothing**: an empty blue-outlined slot. |
| V5 | The List ("things that should not matter") | 4 | SC 12, 17, 23, 32 | One line at 36 pt bottom-left (12) → two lines at 44 pt (17) → four lines at 56 pt, the fourth with a qualifier (23) → five lines at 72 pt filling the frame, the fifth blank (32). |
| V6 | The cold-open frame | 3 | SC 01, 18, 33 | Original (01) → identical frame that then splits (18) → a different query with an empty slot beside it (33). |
| V7 | Paper scrolls (time moves) | 2 | SC 14 (backward), SC 25–26 (forward) | Same device, opposite direction. Backward is a quick rewind (3 s); forward runs at the schedule's real pace and stops dead in SC 26. |
| V8 | Depth / stacked pages | 1 | SC 21 | The only time the film leaves the plane. |
| V9 | Real-time clock readout | 1 | SC 26 | Shows Troc's log timestamps; runs 2.065 s in real time. |
| V10 | Lower-third "TRANSACTION REPLAY · TROC MVCC ORACLE · a6d50e3 · NOT WRITECHECK" | 1 continuous run + 1 introduction | Introduced SC 07; continuous SC 24–29; leaves on the cut into SC 30 | Not escalated, on purpose. It is a standing disclosure, and it stays the same so nobody can say it was played down. |
| V11 | Graphite underline of a span | 3 | SC 10 (the differing span), SC 13 (`t2` in the schema), SC 21 (the scan's range bound) | Different kind of thing each time: query text → schema text → a storage boundary. |
| V12 | Title card | 1 | SC 03 | — |
| V13 | End card | 1 | SC 34 | — |
| V14 | Counts set side by side with a `+` that disappears | 1 | SC 31 | — |
| V15 | Citation tag | uncapped | throughout | Exempt: it is a citation (see §5). |

### Camera moves

| ID | Move | Cap | Uses | What it reveals, and why it stops where it does |
|---|---|---|---|---|
| C0 | Locked frame | default | throughout | The three longest holds are SC 02 (18 s: the audience is asked to judge), SC 26 (13 s: a transaction waits) and SC 33 (35 s: the second answer never comes). The last is the longest in the film. |
| C1 | Lateral track along text | 1 | SC 10 | Moves along the 133 shared characters at reading pace and stops on the first character that differs. Its inversion is SC 25, where the camera is still and the paper moves. |
| C2 | Push-in | 3 | SC 09, 20, 28 | Tighter each time: a table → one row → two cells. Each one stops when the frame holds only the thing the next sentence is about. |
| C3 | Pull-back | 3 | SC 18–19, 29, 32 | Wider each time: one pane → two panes; two rows → the whole state and the paper's name; the List → the widest frame in the film. Each one stops when the frame first contains the new thing. |
| C4 | Tilt and descent | 1 | SC 21 | Goes into the index pages and stops at the leaf page that holds the row. |

### Transitions

| ID | Type | Cap | Uses | Semantic job |
|---|---|---|---|---|
| T1 | Hard cut (plain) | default | throughout | Each one is named with its job in the scene's "Cut out" column. |
| T2 | Hard cut into silence | 2 | SC 02→03, SC 22→23 | Emotional reset. The second one is the turn, and it cuts from the film's highest energy. |
| T3 | Match on token | 3 | SC 07→08 (`CODDTest`), SC 17→18 (the cold-open frame), SC 32→33 (blank line → empty slot) | Ties two ideas through one shared object. Each match is larger than the last: a word, a whole frame, an absence. |
| T4 | Evidence handoff | 4 | SC 04→05 (the wrong row), SC 09→10 (`1`), SC 26→27 (the timestamp), SC 30→31 (`4`) | One value stays fixed in position across the cut while everything around it changes. |
| T5 | Time jump | 3 | SC 13→14 (backward, seconds of DDL), SC 21→22 (forward, years of a bug's life), SC 29→30 (to our own run, 2026) | Different direction and scale each time. |
| T6 | Scale jump | 5 | SC 08→09 in, SC 15→16 out, SC 19→20 in, SC 20→21 depth, SC 28→29 out | Five uses is over the three-use guide. Each goes to a different target (a table, a method, a row, a page, a paper), and they alternate in and out. Defended in `08_audit.md`, item R4. |
| T7 | Inversion | 3 | SC 05→06 (an answer slot filled with a question), SC 12→13 (a chapter that starts at its end), SC 27→28 (expected overwritten by observed) | — |
| — | Dissolve, fade, wipe | 0 | — | Banned. |

### Typographic treatments

| ID | Treatment | Cap | Uses |
|---|---|---|---|
| Y1 | `[…]` graphite elision inside mono | as needed | Every shortened verbatim text. It is an honesty mark, not a style. |
| Y2 | Strike-through | 0 | Banned: it suggests we corrected the machine. |
| Y3 | Labels `ORIGINAL` / `FOLDED` / `EVOLVED` / `DIRECT` / `INDEXED` / `RAW` / `OBSERVED` / `ORACLE` | one pair per chapter | SC 10, 15, 19, 27. Each pair uses the paper's own vocabulary, never ours. |

### Sound cues

Listed and capped in `06_sound.md` §4.
