#!/usr/bin/env python3
"""Validate the film timeline and catch stale copy from the donor project.

Checks:
  - site/data/timeline.json parses; six contiguous chapters with positive durations;
  - every sentence sits inside its chapter and its word times are ordered;
  - narration files referenced by the timeline exist;
  - no leftover VLA / "robot brain" branding in the site or tooling;
  - the Troc scientific note survives in world.js and index.html.

Usage:
  python3 presentation/video/tools/audit_text.py
"""

from __future__ import annotations

import json
import pathlib
import sys

VIDEO = pathlib.Path(__file__).resolve().parent.parent
SITE = VIDEO / "site"
TIMELINE = SITE / "data" / "timeline.json"
FORBIDDEN = ("Packing a Robot Brain", "VLA-JEPA", "vla-dev", "brain.ohrats.party", "vla-brain")

errors: list[str] = []


def check(ok: bool, message: str) -> None:
    if not ok:
        errors.append(message)


def main() -> int:
    chapters = json.loads(TIMELINE.read_text(encoding="utf-8"))
    check(len(chapters) == 6, f"expected 6 chapters, found {len(chapters)}")

    cursor = 0.0
    for index, chapter in enumerate(chapters, start=1):
        beat = chapter.get("beat")
        check(beat == index, f"chapter {index}: beat is {beat}")
        check(abs(chapter["start"] - cursor) < 0.01, f"chapter {index}: start {chapter['start']} != {cursor}")
        check(chapter["duration"] > 0, f"chapter {index}: non-positive duration")
        check(bool(chapter.get("title")), f"chapter {index}: missing title")
        check(bool(chapter.get("sentences")), f"chapter {index}: no sentences")
        audio = chapter.get("audio") or ""
        if audio:
            check((SITE / audio).is_file(), f"chapter {index}: missing audio {audio}")
        for sentence in chapter["sentences"]:
            check(0 <= sentence["t"] <= chapter["duration"] + 0.01, f"chapter {index}: sentence starts outside chapter")
            check(sentence["t"] <= sentence["e"] <= chapter["duration"] + 0.01, f"chapter {index}: sentence ends outside chapter")
            words = sentence.get("words") or []
            check(bool(words), f"chapter {index}: sentence without words: {sentence['text'][:40]}")
            previous = -1.0
            for word in words:
                check(word["t"] >= previous, f"chapter {index}: word times not ordered")
                previous = word["t"]
        cursor = chapter["start"] + chapter["duration"]

    for path in [SITE / "index.html", *(SITE / "js").glob("*.js"), *(VIDEO / "tools").glob("*.mjs")]:
        text = path.read_text(encoding="utf-8")
        for word in FORBIDDEN:
            check(word not in text, f"{path.relative_to(VIDEO)} still mentions {word!r}")

    world = (SITE / "js" / "world.js").read_text(encoding="utf-8")
    index = (SITE / "index.html").read_text(encoding="utf-8")
    check("not WriteCheck itself" in world, "world.js lost the Troc scientific note")
    check("troc" in index.lower(), "index.html lost the Troc mention")

    if errors:
        for error in errors:
            print(f"FAIL: {error}")
        return 1
    total = chapters[-1]["start"] + chapters[-1]["duration"]
    print(f"PASS: timeline intact — {len(chapters)} chapters, {total:.0f}s, {sum(len(c['sentences']) for c in chapters)} sentences.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
