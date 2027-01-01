"""Records everything My Friend says, in a girl voice and a boy voice.
Run on your PC:  py -m pip install edge-tts   then   py generate_voices.py
Run it again after changing lines.js. Only new or changed lines are recorded."""
import asyncio, hashlib, json, re
from pathlib import Path
import edge_tts

VOICES = {"girl": "en-US-AvaNeural", "boy": "en-US-AndrewNeural"}   # try en-IN-NeerjaNeural / en-IN-PrabhatNeural for an Indian accent
HERE = Path(__file__).parent


def spoken_lines():
    text = (HERE / "lines.js").read_text(encoding="utf-8")
    data = json.loads(text[text.index("window.SCRIPT = ") + 16:].strip().rstrip(";"))
    lines = [data["hello"], data["voiceTest"], data["crisis"], data["unsafe"], data["withSomeone"], data["food"], *data["fallback"], *data["care"]]
    for topic in data["topics"].values():
        lines += [topic["ask"], topic["help"]]
    return [line for line in lines if line]


def for_speech(line):
    # say helpline numbers digit by digit
    return re.sub(r"\b(14416|112|181|1098)\b", lambda m: " ".join(m.group(1)), line)


async def main():
    manifest = {}
    for who, voice in VOICES.items():
        folder = HERE / "audio" / who
        folder.mkdir(parents=True, exist_ok=True)
        manifest[who] = {}
        for line in spoken_lines():
            name = hashlib.sha1(f"{voice}|{line}".encode()).hexdigest()[:12] + ".mp3"
            path = folder / name
            if not path.exists() or path.stat().st_size == 0:
                print(who, ":", line[:60])
                part = path.with_suffix(".part")
                await edge_tts.Communicate(for_speech(line), voice).save(str(part))
                part.replace(path)
            manifest[who][line] = f"audio/{who}/{name}"
    (HERE / "audio" / "manifest.js").write_text("window.VOICE_FILES = " + json.dumps(manifest) + ";\n", encoding="utf-8")
    print("Done. Commit the audio folder and push.")


asyncio.run(main())
