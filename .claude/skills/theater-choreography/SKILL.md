---
name: theater-choreography
description: The zero-cut stagecraft for the "Should Not Matter" animated theater site — how every element enters, leaves, and transforms, how the camera moves, timing and easing, colour events, the cut-translation table, and a scene-by-scene sheet of signature moments for S01–S26. Use before choreographing or reviewing any scene, transition, or UI overlay in presentation/theater/.
---

# Theater choreography

The site is one continuous take on a single sheet of paper. The audience should feel
they are watching a stage crew that never makes a mistake: things are *made* in front of
them, *become* other things, and are *carried away*. Nothing blinks into or out of
existence. The magic is **continuity that carries meaning**: when an object turns into
the next idea, the transformation explains the connection between the two.

## 1. Six laws

1. **One take.** One world, one camera, no cuts. Section changes are camera journeys
   across the paper. The world is never redrawn from scratch.
2. **Conservation of ink.** Every visible thing enters in one of three ways: it is
   **made** (printed, written, set, unfolded, poured), it **arrives** (carried in from
   outside the frame), or it is **become** (another element turns into it). It leaves in
   one of three ways: **unmade**, **carried off**, or **becomes** the next thing. Prefer
   *becomes*. It's the hardest and the most magical.
3. **Two crafts, never mixed.** Machine text (mono, verbatim) is made by **the Printer**.
   Human marks (serif, icons, arrows, brackets) are made by **the Pen**. This matches the
   grammar's law that typing is a human asking and printing is the machine answering.
4. **Motion has a cause.** Something visibly causes each movement: the printer carriage,
   the pen, the camera, a transformation started by the previous element. Nothing drifts
   on its own, and nothing animates just to look alive.
5. **Same id, same object** (the state spine, engine skill §4). An object that matters
   twice in the talk is the *same* element both times, carried through every state in
   between: the S01 `1`, the S07 table that becomes B's history, the icon row, the
   clock that becomes the timeline. Never make a second copy that "looks like" an
   earlier one. The audience can feel the difference, and it is what makes the visual
   state consistent across 18 minutes. A deliberate copy (the blue comparator, the S11
   ghost) is born *from* the original with `becomesFrom` or a visible duplication, and
   looks different.
6. **Meaning before flourish.** If a transformation would suggest something false, use
   a plainer one. For example, morphing two unrelated numbers into each other suggests a
   relationship that doesn't exist.

## 2. Stage machinery

| Machine | Makes | How it looks | Implementation |
|---|---|---|---|
| **The Printer** | every mono line | A thin graphite carriage (2 px vertical bar plus a faint 14 px shadow) sweeps left to right along the baseline. Text exists only behind it. 600–1200 ms a line, depending on length (about 60 characters/s, capped). One soft settle as it parks at the line end, then the carriage fades over 150 ms *after* parking (it's tiny, and leaves by retracting into the margin). | A `clip-path: inset(0 X 0 0)` reveal synced with the carriage's `x`. Or SplitText chars with per-char `opacity` at about 16 ms stagger plus the carriage. |
| **The Typist** | S01 and S14 command lines only | Characters appear one at a time at 12 chars/s with a caret. | SplitText chars + stagger; the caret is a 2 px bar. |
| **The Pen** | icons, arrows, brackets, underlines, the exam page's handwriting, grid rules | Stroke draws on with a pen's velocity: fast in the middle, slower at the ends. A 1.2–1.8 px ink line in graphite or ink colour. | `strokeDasharray/strokeDashoffset` (DrawSVG if available). `power1.inOut`. |
| **The Setter** | big serif numbers (45, 34, 42, 22, 35, the title) | Each glyph drops about 18 px from above, and goes from 30% to full ink over 300 ms, staggered 40 ms, settling with no overshoot. It feels like metal type being set. | SplitText chars; `y` and `opacity`; `power3.out`. |
| **The Sheet** | panels, exam page, terminal card, table cards | A sheet of paper slides in from off-frame (with the comparator, from the right), lifts with a 4 px shadow while moving, and settles flat (the shadow tightens to 1 px). Or it unfolds from a crease: `scaleY` 0.02 → 1, origin at the crease, a 250 ms shading gradient. | `x/y` + `boxShadow`, or `scaleY` + a gradient overlay. |
| **The Camera** | moving between regions | See §5. | A transform on `#world`. |

**Exits mirror entrances, about 30% faster:** the Printer retracts text right to left;
the Pen un-draws a stroke from its end; the Setter lifts glyphs up 18 px as they lose
ink; a Sheet slides off the nearest edge or folds closed along its crease.

## 3. *Becomes*: the preferred transition

Use these whenever the script hands one object to the next. Each one tells you what it
means.

| Transformation | When | Technique |
|---|---|---|
| **Shrink-and-file** | An element is kept for later (the S01 `1` → the margin) | Flip/FLIP to a small slot in the **margin rail** (see §6). It stays visible as a 24 px tab. |
| **Glyph morph** | A name or number changes but stays the same object (`t0` → `t2` in S11) | MorphSVG between glyph outlines (or a per-glyph cross-dissolve inside a fixed clip, ≤ 300 ms, if MorphSVG isn't available). |
| **Condense** | Long text turns into its shape (the CODDTest query → the grey bar, S07) | SplitText chars slide horizontally into evenly spaced positions, and their ink spreads into a single rounded bar (scaleY up, letter opacity down) over 700 ms. |
| **Grow-into** | A small mark becomes a container (the clock → timeline S18; the blue slot → empty pane S26) | Animate the stroke path's geometry (MorphSVG or a rect `width/height`) while the camera eases toward it. |
| **Peel** | Metadata leaving the raw copy (S13) | The tag rotates up to 25° around one corner while it translates off, with a `skewX` curl of about 8° and its shadow lifting. The only use of a curl. |
| **Pour** | Many become few (the S17 funnel: 1,663 → 42) | About 120 dots fall in a stagger through a Pen-drawn funnel and land as 42 settled dots. A counter beside it counts down from 1,663 to 42 on a `power2.out` ease, in sync. Deterministic positions from a seeded PRNG. |
| **Fork** | One query becomes two (S07) | The bar's end splits: the lower branch is pulled out to the right in blue (a Sheet-style move), and the upper stays in ink. |
| **Drain** | De-emphasis to 20% (the S10 error) | Opacity to 0.2 over ≥ 450 ms, word by word, staggered 25 ms from the edges toward the words that stay. The only opacity-only motion allowed (see §7). |

## 4. Colour events

- **Vermilion (disagreement) = ink bleed.** The glyph or cell turns red from a point
  inside it, outward: a red copy above the ink copy, revealed with `clip-path:
  circle(0% → 150% at x y)`, 200–240 ms, `power2.out`. No glow, no pulse, no scale. It
  is fast because a disagreement is a fact, and it is continuous because there are no
  cuts. Once red, an element stays red until it is carried off or unmade.
- **Blue (comparator)** always arrives from the right (Sheet, Fork, or Pen in blue ink).
  Blue never morphs into ink, and ink never morphs into blue: the original and the
  comparator stay different objects.
- **No green**, including success states.

## 5. Camera grammar

- **The world is one sheet**, 1920 px wide per region, arranged as **three folios**, one
  per speaker. Folio A runs down the left (S01–S08), folio B down the middle (S09–S17),
  folio C down the right (S18–S26), and the Q&A board sits below C. Inside a folio the
  camera travels **down** (reading order). A handoff (H1, H2) is the one journey
  **sideways** into the next folio. So the audience feels the change of speaker as a
  change of page, with nothing announced.
- **Moves:** dolly (translate), push or pull (scale around a focal point), and the S16
  tilt (the only 3D: `perspective: 1600px`, `rotateX` up to 38°). No rotation in plane,
  no handheld shake, no parallax.
- **Durations:** 1.2–3.5 s. Speed is capped at one frame-width per 2 s. Ease: start like
  a decision (`power2.in`, short), end like arriving (`power3.out`, long). Overall
  `power2.inOut` or a custom curve with acceleration under 25% of the duration.
- **A camera move must reveal something,** and it stops when the new thing is framed.
  It never moves during a sentence explaining a static object (in film mode, keep moves
  in the gaps between captions).
- **Travel (the `G` index, Home, back-steps across many beats)** plays the real timeline
  at high speed, capped at 2.5 s of wall time. Everything between the two points really
  happens, in fast-forward. That *is* the magic of the index: you watch the talk rewind
  or run ahead.

## 6. Persistent stage elements

- **Margin rail:** a 64 px strip at the left edge of the camera frame (it moves with the
  camera, but is drawn on paper, not as UI chrome). It holds filed items: the S01 `1`
  from S02 to S15, and later the icon row (S04 → S17 → S25). Items enter it by
  shrink-and-file and leave it by growing back onto the stage.
- **Source tag:** bottom-right, sans small caps. Changes are Printer-made and Printer-
  retracted (right to left), never swapped.
- **Lower-third (S21–S24, Troc tag):** printed on entry, retracted on exit.
- **Captions (toggle `C`):** a paper strip that slides up from below the frame on
  toggle. Each caption line is wiped on left to right in serif (a clip reveal at
  pen speed, no carriage, since captions are human speech, not machine output), and
  wiped off the same way. Never replaced in place.
- **UI chrome** (scene index, help, mode badge) sits on a **separate paper card** that
  slides in from the top edge and slides back out. No modal fades. Chrome hides itself
  after 2 s of no input, by sliding out.

## 7. Timing and easing

| Thing | Duration | Ease |
|---|---|---|
| Printer line | 600–1200 ms | linear carriage, `power2.out` parking |
| Pen stroke | 250–900 ms by length | `power1.inOut` |
| Setter number | 300 ms per glyph, 40 ms stagger | `power3.out` |
| Sheet in / out | 700 / 500 ms | `power3.out` / `power2.in` |
| Becomes | 500–1200 ms | `power2.inOut` |
| Red bleed | 200–240 ms | `power2.out` |
| Camera | 1.2–3.5 s | `power2.inOut` |

- **Overlap rule:** the next element's entrance begins when the previous element's exit
  is 60–70% done. The stage is never empty unless the script asks for emptiness (the
  final pane).
- **Allowed eases:** `none`, `power1–4` (in, out, inOut), `expo.out`, `sine.inOut`, and
  custom curves without overshoot. **Banned:** `back.*`, `elastic.*`, `bounce.*`,
  `steps()` (except the Typist), and any CSS `transition`.
- **Opacity-only changes** are allowed only for Drain (≥ 450 ms) and for exiting machine
  parts (the carriage, caret, ≤ 150 ms, because they're tiny). Every other entrance or
  exit needs a spatial or material component: clip, draw, translate, scale, morph.
  A crossfade between two different things is a cut in disguise, and it is banned.

## 8. Cut translation table (the script's words → this stage)

| Script or grammar says | Do this |
|---|---|
| "slide appears", "Click n: X appears" | Make X with the right machine (§2), in place, inside the current frame. If X lives elsewhere on the sheet, move the camera there first. |
| "red (cut, no fade)", "turns red" | Red bleed (§4). |
| "hard cut", "returns with a hard cut" | Camera travel at the fast end of the range (1.2 s), or *becomes*. |
| "shrinks to the corner" | Shrink-and-file into the margin rail. |
| "comes back small and turns red" (S15) | Pull the filed item out of the rail, grow it to 40 pt, then red bleed. |
| "the slide holds" | Hold the camera still. Allow nothing but at most one very slow (≥ 8 s) 1% push. In film mode, prefer no motion. |
| "next slide is the recording" (S14 fallback) | Not needed here; the replay *is* the stage. |
| "title slide, 5 s" (S03) | The Setter sets the title on a Sheet that unfolds in the middle of the exam page, holds, then folds closed along its crease and leaves to the right. The exam is still behind it. |

## 9. Scene sheet: signature moments

Implement these; they are the magic. Everything else in a scene can use plain
machinery. Facts and content are always as in `04_script.md`.

| Scene | Signature moment |
|---|---|
| **S01** | Blank paper, a breath, then the Typist types the query and the Printer prints `1`. In present mode, the hold waits for the vote. |
| **S02** | The query and `1` shrink-and-file into the margin rail (the `1` stays as a small tab). The exam page arrives as a Sheet. The empty answer-key box is drawn by the Pen and stays empty. |
| **S03** | The Pen writes question 7 *as* a rewording: the letters of question 3 lift and re-set into the new wording (SplitText re-flow), so the audience sees that it's the same question. Answers `1` and `0` handwritten. Red bleed between them. The title as in §8. |
| **S04** | The red mark shrinks into slot 1 of a Pen-drawn row of four slots. Each icon is Pen-drawn as it is named. The small Docker tag is Printer-made. |
| **S05** | `60 × 60 × 24` *condenses* into `86400` (the operators fall away, the digits slide together and re-set). The grey bar arrives, a box is drawn around a piece, the piece lifts out (a Sheet move), "runs" (a short Pen arrow to a value), and the value drops back into the gap in blue. (Possible drag island, needs the user's OK, §11.) |
| **S06** | The lifted piece becomes a two-row lookup table (the rows unfold out of it). |
| **S07** | The one-row table is Printer-made. The full real query is Printer-made at small size, then *condenses* into the grey bar labelled `identical · 133 chars`. Fork. Results printed. Red bleed on the empty bracket. |
| **S08** | `45` is set by the Setter. **H1 starts here**: the S07 table glides back to centre as A's last sentence ends. |
| **H1 → S09** | The camera travels sideways to folio B while carrying the table (it rides with the camera). On arrival the table lifts, and blank history cards *unfold downward from beneath it* like an accordion. B's world grows out of A's object. |
| **S10** | The error is Printer-made in full, then everything except the three key phrases drains to 20%. The schema line prints above it. Red bleed on `t0`. |
| **S11** | Three blocks are Pen-drawn. The `t0` label **glyph-morphs to `t2`**, and the foreign-key arrow follows it, **but a faint graphite ghost `t0` stays behind where the old label was**. That ghost is MySQL's stale schema info, made visible. (The meaning is the paper's root cause, G19.) |
| **S12** | The blue direct-build Sheet arrives from the right. The two stacks condense into icons, and `34` is set. |
| **S13** | Small tags (index tab, padlock, ruler) are Pen-drawn onto the table. A blue copy slides in from the right, and its tags **peel** off. (Drag island, §11.) |
| **S14** | A terminal card (light, paper-toned) unfolds from the raw copy's edge. The Typist types `./repro/radar_110125.sh`. The Printer prints the verbatim output lines from `results/radar_110125.txt`. |
| **S15** | The table opens: its lid card folds back to show one row with `0`. Then **the filed `1` comes out of the margin rail**, grows, and red-bleeds. The vote is paid off by the very object from S01. |
| **S16** | The only tilt: the camera rotates into the stacked index pages and descends to the leaf. A Pen bracket draws over a range that should be empty but closes around `0`. `schematic` is Printer-made. |
| **S17** | Pour: 1,663 → 42. The `MySQL 8.0.32` tag is printed. The icon row comes out of the margin rail. **H2 starts here**: a clock is Pen-drawn into slot 4. |
| **H2 → S18** | The camera travels sideways to folio C, following the clock. The clock *grows into* the timeline: its hands straighten into two lanes, T1 and T2. |
| **S19** | A stack of 35 small cards is dealt by the Sheet in a fast stagger. 91% flip to a blank face (a `rotateY` card flip; the second and last use of 3D, allowed because cards are objects. Log it in DECISIONS.md if used). `≤5 × ≤5` is Pen-drawn. |
| **S20** | The lanes slide into single file in commit order (Flip). |
| **S21** | The Troc lower-third is printed. The table's rows are Printer-made. The two transaction cards are Sheets. |
| **S22** | The lane paper moves at a steady speed, stops dead on T2's update, and the clock readout runs for **2.065 s of real wall time in both modes** (never time-scaled; tweens set to ignore travel speed-ups). Then `2-1: time out` is printed. |
| **S23** | After T1's commit, the `a` cells re-print as `10`. Rows 1 and 3 **slide next to each other** (Flip), and row 2 dims (Drain) but stays. The final values print. Red bleed on row 1's `b`. |
| **S24** | The blue commit-order table arrives from the right, beside the observed one. The Troc tag retracts. `22` is set. (Drag island, §11.) |
| **S25** | The icon row returns from the rail. A fifth slot is Pen-drawn in blue, and stays empty. Hold. |
| **S26** | The blue slot *grows into* a full empty pane on the right, while `SELECT VERSION();` and `8.0.32` are Printer-made on the left. Then **nothing moves**. The take ends on stillness. |
| **Q&A** | One more beat: the camera travels down below folio C to the board. Ten drawer labels are Pen-drawn. A drawer opens as a Sheet unfolding from its label, and closes the same way. |

## 10. Review questions (ask of every beat screenshot and every transition)

1. Can I name the machine that made each visible element, and the way each previous
   element left?
2. Does anything appear or vanish between two consecutive frames? (The test harness
   checks this, but look anyway.)
3. Is there exactly one thing to look at?
4. Does any transformation imply a relationship that isn't true?
5. Is red used only for disagreement, blue only for a comparator, and green nowhere?
6. Would this beat still read without sound or captions?

## 11. Drag islands (few, and only where the drag *is* the idea)

The papers all say "change something that shouldn't matter; the answer must not move".
A drag lets the presenter do that change by hand, slowly, with the picture following.
Use an island only where the dragged thing is exactly the thing that shouldn't matter.
Two, plus one that needs the user's OK:

| Scene | Handle | Between | Why it earns a drag |
|---|---|---|---|
| **S13** | the tagged table | `S13` (table with tags) ↔ `S13.c1` (blue copy beside it, tags peeled) | Dragging right pulls a blue copy out of the table, and its tags peel off as it goes: "same data, the extra info wiped". |
| **S24** | T2's lane | `S24` (observed interleaving, S23's end) ↔ `S24.c1` (single file in commit order, blue commit-order table beside the red one) | Sliding T2 behind T1's commit turns the real schedule into the order WriteCheck's rule says it should match, and the blue result table appears beside the red one. |

- **S05 (needs the user's OK):** dragging the boxed piece out of the grey bar and the
  value back into the gap *is* constant folding. But in the script, the bar, the lift
  and the drop all happen within Click 2, so there is no hold with the box in place.
  It would need an extra present-mode stop (`S05.c2a`), which changes the speaker's
  click rhythm. Don't build it unless the user says yes (ask in STATE.md → Questions).
- Both endpoints are scripted beat states; the click does the same thing. The facts
  are the same either way, so dragging is a performance choice, not new content.
- The handle shows itself only by the cursor (`grab`) and, at the start of the hold, one
  slow Pen-drawn hairline arrow with no words. The arrow is unmade when the drag starts,
  or by the next click.
- **Not an island:** S25's fifth slot (it must stay empty), S01 (the vote is the
  audience's, not the stage's), anything with only one honest outcome to show.
- A tempting fourth: dragging T2 *before* T1 to show the other serial order. Its
  result isn't in the evidence files or the fact ledger, so it's off-limits unless the
  user adds that fact to the ledger. If you want it, ask in STATE.md → Questions.
