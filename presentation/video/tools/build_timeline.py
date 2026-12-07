#!/usr/bin/env python3
"""Regenerate site/data/timeline.json from the v2 speaker script and timing model.

The six chapters mirror the film world (world.js): opening, CODDTest, DDLCheck,
Radar, WriteCheck/Troc, synthesis. Slide prose is taken from
presentation/v2/speaker_script.md; slide start/end times come from timing.csv.
Word timings are estimated evenly inside each sentence until real narration
timings (Whisper or equivalent) replace them.

Usage:
  python3 presentation/video/tools/build_timeline.py
"""

from __future__ import annotations

import csv
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[3]
V2 = ROOT / "presentation" / "v2"
OUT = pathlib.Path(__file__).resolve().parent.parent / "site" / "data" / "timeline.json"

CHAPTERS = [
    (1, "A wrong answer can look normal", "THE PROBLEM", "No answer key — so compare two executions.", range(1, 5)),
    (2, "CODDTest — Evaluate. Substitute. Compare.", "CODDTEST · #111241", "The folded value is 1; the subquery is empty.", range(5, 13)),
    (3, "DDLCheck — Schema history is behaviour.", "DDLCHECK · #114904", "The foreign key still points at the old name.", range(13, 21)),
    (5, "WriteCheck / Troc — Compare schedules, not guesses.", "WRITECHECK / TROC · #104833", "Troc's MVCC oracle, not a WriteCheck rerun.", range(21, 29)),
    (6, "Synthesis — Four bugs, one pattern.", "SYNTHESIS", "A second execution is the answer key.", range(29, 33)),
]
RADAR_INDEX = 4
RADAR_TITLE = "Radar — Metadata is not data."
RADAR_KICKER = "RADAR · #110125"
RADAR_LINE = "Same rows, different metadata, different answer."
RADAR_SECONDS = 75.0
RADAR_PROSE = [
    "Radar adds the fourth bug, MySQL one one zero one two five.",
    "Two copies of one table hold the same single row; only one copy has an index.",
    "The same query returns one row on the indexed copy and zero on the raw copy.",
    "The data agrees; the metadata does not.",
]


def seconds(stamp: str) -> float:
    minute, sec = stamp.split(":")
    return int(minute) * 60 + int(sec)


def split_sentences(text: str) -> list[str]:
    text = re.sub(r"\*\*(.*?)\*\*", r"\1", text)
    text = re.sub(r"\s+", " ", text).strip()
    if not text:
        return []
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9\"“])", text)
    out = []
    for part in parts:
        part = part.strip()
        if not part:
            continue
        # Re-join split abbreviations that are not sentence ends.
        if out and re.search(r"\b(e\.g|i\.e|vs|U\.S|etc)\.$", out[-1]):
            out[-1] += " " + part
        else:
            out.append(part)
    return out


def section_prose(script: str) -> dict[int, list[str]]:
    sections: dict[int, list[str]] = {}
    current = None
    for raw in script.splitlines():
        line = raw.strip()
        match = re.match(r"^### (\d+) · .+$", line)
        if match:
            current = int(match.group(1))
            sections[current] = []
            continue
        if current is None or not line:
            continue
        if line.startswith(("#", "[", "Sources:", "**", "*", "|", ">")):
            continue
        sections[current].append(line)
    return {
        index: split_sentences(" ".join(lines))
        for index, lines in sections.items()
        if index <= 32
    }


def slide_rows() -> list[dict]:
    rows = []
    with (V2 / "timing.csv").open(newline="", encoding="utf-8") as handle:
        for row in csv.DictReader(handle):
            if row["route"] != "main":
                continue
            rows.append(
                {
                    "slide": int(row["slide"]),
                    "title": row["title"],
                    "start": seconds(row["start"]),
                    "end": seconds(row["end"]),
                }
            )
    return rows


def words_for(text: str, start: float, end: float) -> list[dict]:
    tokens = text.split()
    if not tokens or end <= start:
        return []
    step = (end - start) / max(1, len(tokens))
    return [{"t": round(start + i * step, 2), "w": token} for i, token in enumerate(tokens)]


def main() -> int:
    script = (V2 / "speaker_script.md").read_text(encoding="utf-8")
    prose = section_prose(script)
    rows = slide_rows()
    by_slide = {row["slide"]: row for row in rows}

    offset_after_radar = RADAR_SECONDS
    for row in rows:
        if row["slide"] >= 21:
            row["start"] += offset_after_radar
            row["end"] += offset_after_radar

    def build_sentences(slides: range) -> list[dict]:
        items = []
        for number in slides:
            row = by_slide[number]
            sentences = prose.get(number) or [row["title"]]
            span_start, span_end = row["start"] + 0.4, row["end"] - 1.2
            if span_end <= span_start:
                span_end = span_start + 1.0
            cursor = span_start
            for text in sentences:
                duration = max(2.0, (span_end - span_start) / len(sentences))
                end = min(span_end, cursor + duration)
                items.append(
                    {
                        "t": round(cursor, 2),
                        "e": round(end, 2),
                        "text": text,
                        "words": words_for(text, cursor, end),
                    }
                )
                cursor = end + 0.15
        return items

    chapters = []
    for beat, title, kicker, line, slides in CHAPTERS:
        first, last = by_slide[slides[0]], by_slide[slides[-1]]
        chapters.append(
            {
                "beat": beat,
                "title": title,
                "kicker": kicker,
                "line": line,
                "start": float(first["start"]),
                "duration": float(last["end"] - first["start"]),
                "audio": "",
                "sentences": build_sentences(slides),
            }
        )
        if beat == 3:
            chapters.append(
                {
                    "beat": RADAR_INDEX,
                    "title": RADAR_TITLE,
                    "kicker": RADAR_KICKER,
                    "line": RADAR_LINE,
                    "start": float(last["end"]),
                    "duration": RADAR_SECONDS,
                    "audio": "",
                    "sentences": [],
                }
            )

    # Normalise sentence times to each chapter's local clock.
    for chapter in chapters:
        base = chapter["start"]
        for sentence in chapter["sentences"]:
            sentence["t"] = round(sentence["t"] - base, 2)
            sentence["e"] = round(sentence["e"] - base, 2)
            for word in sentence["words"]:
                word["t"] = round(word["t"] - base, 2)
        if chapter["beat"] == RADAR_INDEX:
            span = RADAR_SECONDS - 2.0
            step = span / len(RADAR_PROSE)
            chapter["sentences"] = [
                {
                    "t": round(1.0 + i * step, 2),
                    "e": round(1.0 + (i + 1) * step - 0.2, 2),
                    "text": text,
                    "words": words_for(text, 1.0 + i * step, 1.0 + (i + 1) * step - 0.2),
                }
                for i, text in enumerate(RADAR_PROSE)
            ]

    chapters.sort(key=lambda chapter: chapter["beat"])
    cursor = 0.0
    for chapter in chapters:
        if abs(chapter["start"] - cursor) > 0.01:
            raise SystemExit(f"timeline gap before beat {chapter['beat']}: {chapter['start']} != {cursor}")
        cursor = chapter["start"] + chapter["duration"]

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(chapters, indent=2) + "\n", encoding="utf-8")
    total = chapters[-1]["start"] + chapters[-1]["duration"]
    print(f"Wrote {OUT.relative_to(ROOT)} — {len(chapters)} chapters, {total:.0f}s")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
