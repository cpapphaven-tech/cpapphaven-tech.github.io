"""Record every meditation line as an MP3 for Aria, James and Maya.

Run from the Meditation folder:
    py -m pip install edge-tts
    py generate_voices.py
Re-run after editing any line in game.js. Existing clips are kept;
delete the audio folder first if you change a voice, rate or pitch.
"""
import asyncio
import json
import re
import sys
from pathlib import Path

VOICES = {
    "aria":  {"voice": "en-US-AvaNeural",   "rate": "-18%", "pitch": "-6Hz"},
    "james": {"voice": "en-GB-RyanNeural",  "rate": "-18%", "pitch": "-10Hz"},
    "maya":  {"voice": "en-GB-SoniaNeural", "rate": "-20%", "pitch": "-8Hz"},
}
HERE = Path(__file__).resolve().parent
AUDIO = HERE / "audio"


def clip_id(text):
    """FNV-1a hash; must match clipId() in game.js."""
    h = 0x811C9DC5
    for byte in text.encode("utf-8"):
        h = ((h ^ byte) * 0x01000193) & 0xFFFFFFFF
    return format(h, "08x")


def read_lines():
    source = (HERE / "game.js").read_text(encoding="utf-8")
    string = r"""'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*\""""
    lines = {}
    for block in re.findall(r"\bcues:\s*\[((?:\s*(?:%s)\s*,?)*)\s*\]" % string, source):
        for literal in re.findall(string, block):
            text = re.sub(r"\\(.)", r"\1", literal[1:-1])
            lines[clip_id(text)] = text
    return lines


async def main():
    lines = read_lines()
    print(f"{len(lines)} lines x {len(VOICES)} narrators")
    if "--dry-run" in sys.argv:
        return
    import edge_tts

    for narrator, opts in VOICES.items():
        folder = AUDIO / narrator
        folder.mkdir(parents=True, exist_ok=True)
        for number, (key, text) in enumerate(lines.items(), 1):
            target = folder / f"{key}.mp3"
            if target.exists():
                continue
            part = target.with_suffix(".part")
            await edge_tts.Communicate(text, **opts).save(str(part))
            part.replace(target)
            print(f"{narrator} {number}/{len(lines)}")

    clips = {n: sorted(p.stem for p in (AUDIO / n).glob("*.mp3")) for n in VOICES}
    (AUDIO / "manifest.js").write_text(
        "window.VOICE_CLIPS = " + json.dumps(clips) + ";\n", encoding="utf-8")
    print("Done. Reload the page to hear the recorded voices.")


asyncio.run(main())
