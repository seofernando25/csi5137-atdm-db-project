# Course presentation film (`presentation/video/`)

A zero-cut WebGL2 presentation film for the CSI 5137 project, adapted from the
CSI 5341 "Packing a Robot Brain" site but rebuilt for this repository's topic:
**Detecting Logic Bugs in Relational Database Systems**.

The film follows the narrative of the v2 deck and adds a fourth-bug station for
Radar:

| Chapter | Station | Content |
|---|---|---|
| 1 | Opening | A wrong answer can look normal; 4 bugs, one server |
| 2 | CODDTest | MySQL #111241 — evaluate, substitute, compare |
| 3 | DDLCheck | MySQL #114904 — schema history is behaviour |
| 4 | Radar | MySQL #110125 — metadata is not data |
| 5 | WriteCheck / Troc | MySQL #104833 — compare schedules, not guesses |
| 6 | Synthesis | `PASS: 4/4` on MySQL 8.0.32 |

The transaction chapter uses **Troc's MVCC oracle** for #104833; it is not a
direct rerun of the WriteCheck implementation. Keep that distinction in any
narration or copy.

## Course requirements this supports

From the courselink content (checked 2026-12-05):

- Project 2: reproduce an experiment from a paper reviewed in Project 1, document
  the reproduction journey, argue the extent of success, and submit the report
  plus a repository link.
- Presentations run in the last three lectures (Nov 30, Dec 7, Dec 9). Group 12
  presents **Monday, December 7, 2026, 20:25–20:50**.
- The intro deck describes a 20–30 minute presentation; the schedule allots a
  25-minute slot.
- Upload the slides to the Brightspace assignment **Group 12: Project presentation**
  before the lecture starts (assignment close date: Dec 9, 23:59).

## Quick start

```bash
cd presentation/video
node tools/dev.mjs 8765      # hot reload: http://localhost:8765/
python3 tools/audit_text.py  # timeline + stale-copy checks
python3 tools/audit_scene.py --steps 10
python3 tools/snap.py --g 1.4 --out /tmp/coddtest.png
```

Or serve the static site with the presenter sync relay:

```bash
node tools/serve.mjs 8080
# /?present  broadcasts position
# /?follow   follows the presenter
```

Keys: **Enter** next segment, **Space** play/pause, **←/→** seek 5 s,
**G** gentle mode, **C** captions, **M** mute, **F** fullscreen, **Q** Q&A tour.

## Timing

The generated main route is **24:29** (1,469 s): the v2 deck's 23:14 plus a
75-second Radar chapter. The optional Q&A camera tour adds 90 s. If the
25-minute slot must include questions, trim about 75 s from the deck-derived
chapters or present from the v2 slides instead.

## Structure

```
presentation/video/
  site/
    index.html, style.css
    js/         engine (gl, post, node, geom, math, glb), player, world, main
    data/       timeline.json (generated)
  tools/        dev/serve/sync, snap, timeline builder, audits
  .env.example  optional TTS configuration (copy to .env; .env is ignored)
```

The engine is the same style as the donor film: custom WebGL2 with an HDR post
chain (bloom, SSAO, DOF, ACES), instanced draws and live 2D-canvas screen
textures. No three.js and no GLB assets are required; the lab is procedural.

## Editing the story

1. Change chapter prose in `presentation/v2/speaker_script.md` (or edit the
   `CHAPTERS` / `RADAR_PROSE` tables in `tools/build_timeline.py`).
2. Regenerate the timeline:

   ```bash
   python3 tools/build_timeline.py
   ```

3. Match the chapter count to `STATIONS` and `X` in `site/js/world.js`; each
   station draws its own screen in `drawStation()`.

Word timings in `timeline.json` are currently **estimated evenly** inside each
sentence, so the captions advance plausibly without narration audio. When a
real voice track is added to `site/audio/`, put its filename in each chapter's
`audio` field and replace the estimated word times with the aligner output.

## Narration (optional)

`.env.example` mirrors the donor film's OpenRouter TTS settings. Copy it to
`.env`, fill in the key, and generate the voice track; then add the files under
`site/audio/` and reference them from `timeline.json`. Without audio the film
runs on its internal clock, which is also what the screenshot tool uses.

## Audits

- `tools/audit_text.py` — six contiguous chapters, in-range sentence/word times,
  no leftover donor branding, scientific note present.
- `tools/audit_scene.py` — builds the real world in headless Chrome, samples the
  camera across all chapters, checks finite matrices and non-black frames.
- `tools/snap.py` — one-frame headless screenshot at any `--g` (0–5) or `--qa`
  position.

These are starter checks; extend `audit_scene.py` with pop-in, clip and
z-fighting sweeps when the lab gains more moving props.
