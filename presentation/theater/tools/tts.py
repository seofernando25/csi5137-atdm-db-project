"""Gemini TTS narration for the theater, one clip per beat.

Reads src/data/captions.json, speaks each beat of the scenes that are actually
built (src/scenes/index.ts), and writes:

  voice/raw/<beat>.wav      raw TTS take
  voice/<beat>.wav          tempo-adjusted take
  public/audio/<beat>.m4a    web audio
  src/data/narration.json   per-beat duration + estimated word times

The beat text comes from the screenplay via captions.json, so script edits
propagate after `bun run gen` and this script. OPENROUTER_API_KEY is read from
the environment or ~/.hermes/.env (never printed).

Run: python3 tools/tts.py [--redo] [beat labels...]
"""

import difflib
import json
import os
import re
import subprocess
import sys
import time
import urllib.request
import wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CAPTIONS = ROOT / "src/data/captions.json"
SCENES = ROOT / "src/scenes/index.ts"
NARRATION = ROOT / "src/data/narration.json"
AUDIO = ROOT / "public/audio"
VOICE = ROOT / "voice"
URL = "https://openrouter.ai/api/v1/audio/speech"
MODEL = os.environ.get("TTS_MODEL", "google/gemini-3.8-flash-lite-tts")
VOICE_NAME = os.environ.get("TTS_VOICE", "Charon")
TARGET_WPM = float(os.environ.get("TTS_TARGET_WPM", "157"))
WHISPER_MODEL = os.environ.get(
    "WHISPER_MODEL", str(Path.home() / ".cache/whisper/ggml-large-v3-turbo.bin")
)
STYLE = (
    "Calm, warm documentary narrator. Unhurried, conversational, clear. "
    "Never theatrical, never breathless. "
)


def api_key() -> str:
    if key := os.environ.get("OPENROUTER_API_KEY"):
        return key
    env = Path.home() / ".hermes" / ".env"
    if env.exists():
        for line in env.read_text().splitlines():
            name, _, value = line.partition("=")
            if name.strip().removeprefix("export ") == "OPENROUTER_API_KEY":
                return value.strip().strip("'\"")
    raise SystemExit("OPENROUTER_API_KEY not found (environment or ~/.hermes/.env)")


def clean(text: str) -> str:
    """Strip markdown emphasis, screenplay markers (◆, ✂), and stage directions like *[wait]*."""
    text = re.sub(r"\*?\[[^\]]*\]\*?", " ", text)
    text = text.replace("**", "").replace("*", "")
    text = text.replace("◆", " ").replace("✂", " ")
    return re.sub(r"\s+", " ", text).strip()


def wav_duration(path: Path) -> float:
    with wave.open(str(path)) as w:
        return w.getnframes() / w.getframerate()


def speak(text: str, key: str, out: Path, tries: int = 4) -> None:
    body = json.dumps(
        {
            "model": MODEL,
            "input": text,
            "voice": VOICE_NAME,
            "response_format": "wav",
            "instructions": STYLE,
        }
    ).encode()
    for attempt in range(1, tries + 1):
        req = urllib.request.Request(
            URL, body, {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
        )
        try:
            with urllib.request.urlopen(req, timeout=300) as resp:
                data = resp.read()
                declared = int(resp.headers.get("Content-Length") or len(data))
        except OSError as err:
            print(f"  attempt {attempt}: {err}")
            time.sleep(5 * attempt)
            continue
        if data[:4] == b"RIFF" and len(data) == declared and len(data) > 48_000:
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(data)
            return
        print(f"  attempt {attempt}: bad payload ({len(data)} of {declared} bytes)")
        time.sleep(5 * attempt)
    raise SystemExit(f"TTS failed for {out.name}")


def built_scenes() -> set[str]:
    ids = set(re.findall(r"from '\./s(\d\d)-", SCENES.read_text()))
    return {f"S{i}" for i in ids}


def word_times(text: str, duration: float) -> list[dict]:
    """Fallback: distribute the clip duration over its words by length."""
    tokens = text.split()
    if not tokens:
        return []
    weights = []
    for word in tokens:
        w = len(word) + 1.0
        if re.search(r"[,;:]$", word):
            w += 2.0
        elif re.search(r"[.?!]$", word):
            w += 4.0
        weights.append(w)
    total = sum(weights)
    words, acc = [], 0.0
    for token, w in zip(tokens, weights):
        start = duration * acc / total
        acc += w
        words.append({"w": token, "t": round(start, 3), "e": round(duration * acc / total, 3)})
    return words


def normalize(word: str) -> str:
    return re.sub(r"[^a-z0-9']", "", word.lower())


def whisper_words(wav: Path, duration: float) -> list[dict]:
    """Word-level timestamps for one clip, via whisper-cli (like the donor film)."""
    model = Path(WHISPER_MODEL)
    if not model.exists():
        print(f"  whisper model missing at {model}; keeping estimated word times")
        return []
    safe_stem = wav.stem.replace(".", "_")
    stem = Path("/tmp") / f"tts-align-{safe_stem}"
    json_out = Path(f"{stem}.json")
    try:
        subprocess.run(
            ["whisper-cli", "-m", str(model), "-f", str(wav), "-ojf", "-of", str(stem),
             "-l", "en", "-np"],
            check=True,
            capture_output=True,
        )
        data = json.loads(json_out.read_text())
    except (OSError, subprocess.CalledProcessError, json.JSONDecodeError) as err:
        print(f"  whisper failed ({err}); keeping estimated word times")
        return []
    heard: list[dict] = []
    for seg in data.get("transcription", []):
        for tok in seg.get("tokens", []):
            tx = tok.get("text", "")
            if tx.startswith("[_") or not tx.strip() or "offsets" not in tok:
                continue
            t0 = tok["offsets"]["from"] / 1000
            t1 = tok["offsets"]["to"] / 1000
            # Reject whisper timestamp hallucinations past clip duration or inverted spans
            if t0 > duration + 0.25 or t1 < t0:
                continue
            t0 = max(0.0, min(duration, t0))
            t1 = max(t0, min(duration, t1))
            if tx.startswith(" ") or not heard:
                heard.append({"w": tx.strip(), "t": t0, "e": t1})
            else:
                heard[-1]["w"] += tx
                heard[-1]["e"] = max(heard[-1]["e"], t1)
    return heard


def align_words(text: str, duration: float, heard: list[dict]) -> list[dict]:
    """Map whisper timings onto the script's own words; interpolate the rest."""
    tokens = text.split()
    if not heard or not tokens:
        return word_times(text, duration)
    a = [normalize(w) for w in tokens]
    b = [normalize(h["w"]) for h in heard]
    times: list[tuple[float, float] | None] = [None] * len(tokens)
    for tag, i1, i2, j1, _j2 in difflib.SequenceMatcher(a=a, b=b, autojunk=False).get_opcodes():
        if tag != "equal":
            continue
        for k in range(i2 - i1):
            times[i1 + k] = (heard[j1 + k]["t"], heard[j1 + k]["e"])

    known = [i for i, v in enumerate(times) if v]
    if not known:
        return word_times(text, duration)
    anchors = {i: times[i] for i in known}

    def spread(idxs: list[int], start: float, end: float) -> None:
        if not idxs:
            return
        start = max(0.0, min(duration, start))
        end = max(start, min(duration, end))
        weights = [len(tokens[i]) + 1 for i in idxs]
        total = sum(weights) or 1
        acc = start
        for i, w in zip(idxs, weights):
            span = (end - start) * w / total
            times[i] = (acc, acc + span)
            acc += span

    first = known[0]
    spread(list(range(first)), 0.0, anchors[first][0])
    for left, right in zip(known, known[1:]):
        spread(list(range(left + 1, right)), anchors[left][1], anchors[right][0])
    last = known[-1]
    spread(list(range(last + 1, len(tokens))), anchors[last][1], duration)

    out: list[dict] = []
    prev_t = 0.0
    for i, v in enumerate(times):
        if v is None:
            continue
        t0 = max(prev_t, min(duration, v[0]))
        t1 = max(t0, min(duration, v[1]))
        prev_t = t0
        out.append({"w": tokens[i], "t": round(t0, 3), "e": round(t1, 3)})
    return out


def atempo(path: Path, tempo: float, out: Path) -> None:
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(path),
         "-af", f"atempo={tempo:.4f}", "-ar", "48000", "-ac", "1", str(out)],
        check=True,
    )


def to_m4a(path: Path, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(path),
         "-c:a", "aac", "-b:a", "64k", str(out)],
        check=True,
    )


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    redo = "--redo" in sys.argv[1:]
    align_only = "--align-only" in sys.argv[1:]
    captions = json.loads(CAPTIONS.read_text())
    wanted = built_scenes()
    labels = [
        label
        for label in captions
        if label.split(".")[0] in wanted and captions[label]
    ]
    if args:
        labels = [label for label in labels if label in args]
    if not labels:
        raise SystemExit("no caption beats found for the built scenes")

    key = None if align_only else api_key()
    texts = {}
    for label in labels:
        text = "\n\n".join(clean(line) for line in captions[label] if clean(line))
        if not text:
            continue
        texts[label] = text
        raw = VOICE / "raw" / f"{label}.wav"
        if align_only or (raw.exists() and not redo and label not in args):
            continue
        assert key is not None
        print(f"recording {label}: {len(text.split())} words")
        speak(text, key, raw)

    raws = [VOICE / "raw" / f"{label}.wav" for label in texts]
    words = sum(len(text.split()) for text in texts.values())
    raw_wpm = words / (sum(wav_duration(r) for r in raws) / 60)
    tempo = min(1.0, TARGET_WPM / raw_wpm)
    print(f"raw {raw_wpm:.0f} wpm -> atempo {tempo:.3f}")

    old = {}
    if NARRATION.exists():
        old = json.loads(NARRATION.read_text()).get("beats", {})
    beats = dict(old)
    total = 0.0
    for label, text in texts.items():
        wav = VOICE / f"{label}.wav"
        if not align_only or not wav.exists():
            atempo(VOICE / "raw" / f"{label}.wav", tempo, wav)
        duration = wav_duration(wav)
        total += duration
        m4a = AUDIO / f"{label}.m4a"
        if not align_only or not m4a.exists():
            to_m4a(wav, m4a)
        heard = whisper_words(wav, duration)
        beats[label] = {
            "audio": f"audio/{label}.m4a",
            "duration": round(duration, 3),
            "words": align_words(text, duration, heard),
        }
        print(f"{label:10s} {duration:6.2f}s  {len(text.split()):3d} words  ({len(heard)} heard)")

    NARRATION.write_text(
        json.dumps(
            {
                "model": MODEL,
                "voice": VOICE_NAME,
                "targetWpm": TARGET_WPM,
                "atempo": round(tempo, 4),
                "total": round(total, 2),
                "beats": beats,
            },
            indent=2,
        )
        + "\n"
    )
    print(f"total {total:.1f}s -> {NARRATION.relative_to(ROOT)}, {AUDIO.relative_to(ROOT)}/")


if __name__ == "__main__":
    main()
