"""Extract only the approved takes. No synthesis, network, pitch or speed edits.

Run from the project root after rebuilding the films. The dialogue reader and
the HTTP route share the same individual extracts. The previous audition bank
stays untouched so a rehearsal export cannot silently replace these takes.
"""
from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path
import subprocess

ROOT = Path("media/reels")
OUT = ROOT / "voices/original"
RATE = 44100
NATIVE = "c5265fafcfd1fd88dfcb0a2875041835a0ada276cd6cf6b33ec74e7c2f703a0d"
# Hand checked boundaries in the *released 15s edit*. Keep the small intake of
# breath before 我想. Leave the 5.28 and 8.08 onsets out of the preceding cue.
RANGES = [(0.045, 2.415), (2.415, 3.395), (3.395, 5.205), (5.205, 7.985),
          (7.985, 9.155), (9.460, 12.295)]
# Reuse the short quiet lead-in for Chen's louder second line in his audition.
# No repeated speech or time stretching to meet a service minimum.
REFERENCES = {
    "林夏": [(0.045, 2.415), (3.395, 5.205), (7.985, 9.155)],
    "陈屿": [(2.16, 3.395), (8.97, 12.82)],
    "同学": [(5.205, 7.985)]
}


def digest(file):
    return sha256(file.read_bytes()).hexdigest()


def dump(file, obj):
    file.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def read(file):
    return json.loads(file.read_text(encoding="utf-8"))


def extract(ffmpeg, film, cuts, target):
    parts = []
    for index, (a, b) in enumerate(cuts):
        start, end = round(a * RATE), round(b * RATE)
        parts.append(f"[0:a]aresample={RATE},atrim=start_sample={start}:end_sample={end},"
                     f"asetpts=PTS-STARTPTS,afade=t=in:d=0.008,"
                     f"afade=t=out:st={(end-start)/RATE-0.012:.6f}:d=0.012[p{index}]")
    parts.append("".join(f"[p{i}]" for i in range(len(cuts))) +
                 f"concat=n={len(cuts)}:v=0:a=1[out]")
    subprocess.run([ffmpeg, "-v", "error", "-y", "-i", film, "-filter_complex", ";".join(parts),
                    "-map", "[out]", "-map_metadata", "-1", "-ac", "1", "-ar", str(RATE),
                    "-c:a", "libmp3lame", "-b:a", "192k", "-bitexact", target], check=True)
    return {"file": target.name, "sha256": digest(target), "ranges": cuts,
            "duration": round(sum(b-a for a, b in cuts), 3)}


def audio_hash(ffmpeg, film):
    return subprocess.check_output([ffmpeg, "-v", "error", "-i", film, "-map", "0:a:0",
                                    "-c", "copy", "-f", "hash", "-hash", "sha256", "-"],
                                   text=True).strip().split("=")[-1]


def main():
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("--ffmpeg", default="ffmpeg")
    cli.add_argument("--reference", type=Path, default=Path("dist/剧场制片/成片/差一点·15秒·480p.mp4"))
    args = cli.parse_args()
    film = ROOT / "A01-15-480.mp4"
    for movie in [film, args.reference]:
        if audio_hash(args.ffmpeg, movie) != NATIVE:
            raise ValueError(f"{movie} 与选定的 15 秒声轨不一致，请核对原件")
    cues = read(ROOT / "edit-15.json")["cues"]
    if len(cues) != len(RANGES):
        raise ValueError("六句原声和剪辑表不符")
    OUT.mkdir(parents=True, exist_ok=True)
    entries = []
    for (_, _, speaker, text, position), span in zip(cues, RANGES):
        name = "A01-" + str(position + 1)
        piece = extract(args.ffmpeg, args.reference, [span], OUT / (name + ".mp3"))
        entries.append(dict(piece, cue=name, speaker=speaker, text=text))
    samples = {}
    for speaker, spans in REFERENCES.items():
        item = extract(args.ffmpeg, args.reference, spans, OUT / (speaker + ".mp3"))
        samples[speaker] = dict(item, usableAsReference=item["duration"] >= 5)
        print(speaker, item["duration"], "s", "可作单人参考" if item["duration"] >= 5 else "只作听审")
    dump(OUT / "index.json", dict(source="kling-native", film=film.name, sha256=digest(film),
         reference=args.reference.name, audioSha256=NATIVE, samples=samples, lines=entries))


if __name__ == "__main__":
    main()
