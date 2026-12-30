"""Record every story paragraph as an MP3 in Aria's voice (same voice as the Meditation app).

Run from the StoryReader folder:
    py -m pip install edge-tts
    py generate_voices.py
Run again after adding or editing a story. Existing clips are kept.
"""
import asyncio
import json
import re
from pathlib import Path

import edge_tts

# Aria's voice from Meditation, read a little faster and without the lowered pitch, to suit stories.
VOICE = {"voice": "en-US-AvaNeural", "rate": "-8%", "pitch": "-2Hz"}
HERE = Path(__file__).resolve().parent
AUDIO = HERE / "audio"


def clip_id(text):
    """FNV-1a hash; must match clipId() in app.js."""
    h = 0x811C9DC5
    for byte in text.encode("utf-8"):
        h = ((h ^ byte) * 0x01000193) & 0xFFFFFFFF
    return format(h, "08x")


def read_paragraphs():
    """Every quoted string inside the chapters lists of stories.js."""
    source = (HERE / "stories.js").read_text(encoding="utf-8")
    lines = {}
    for block in source.split("chapters: [")[1:]:
        block = block.split("{ id:")[0]
        for literal in re.findall(r"""'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*\"""", block):
            text = re.sub(r"\\(.)", r"\1", literal[1:-1])
            lines[clip_id(text)] = text
    comics = HERE / "comics.js"
    if comics.exists():  # comic lines are written one per line in double quotes
        for literal in re.findall(r'^      (".*"),$', comics.read_text(encoding="utf-8"), re.M):
            text = json.loads(literal)
            lines[clip_id(text)] = text
    return lines


async def main():
    AUDIO.mkdir(exist_ok=True)
    lines = read_paragraphs()
    sem = asyncio.Semaphore(6)

    async def build(number, key, text):
        target = AUDIO / f"{key}.mp3"
        if target.exists():
            return
        async with sem:
            part = target.with_suffix(".part")
            await edge_tts.Communicate(text, **VOICE).save(str(part))
            part.replace(target)
            print(f"{number}/{len(lines)}")

    await asyncio.gather(*(build(i, k, t) for i, (k, t) in enumerate(lines.items(), 1)))
    clips = sorted(k for k in lines if (AUDIO / f"{k}.mp3").exists())
    (AUDIO / "manifest.js").write_text("window.STORY_CLIPS = " + json.dumps(clips) + ";\n", encoding="utf-8")
    print(f"Done: {len(clips)} clips. Reload the page to hear Aria.")


asyncio.run(main())
