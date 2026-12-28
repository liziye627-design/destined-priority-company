"""Master a rendered Encore composition, or review and export frames from its MP4."""

import argparse
import json
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
work = root / "out/encore"
dest = root.parent / "dist/晚风镇·剧情实机版"
dest.mkdir(exist_ok=True, parents=True)
ff = os.environ.get("FFMPEG_PATH", "ffmpeg")
probe = os.environ.get("FFPROBE_PATH", "ffprobe")
env = os.environ.copy()
if "compositor-darwin" in probe:
    env["DYLD_LIBRARY_PATH"] = str(Path(probe).resolve().parent)


def run(*args, report=False):
    return subprocess.run(
        [
            ff,
            "-hide_banner",
            "-nostdin",
            "-nostats",
            "-v",
            "info" if report else "error",
            "-xerror",
            "-y",
            *map(str, args),
        ],
        text=True,
        check=True,
        stderr=subprocess.PIPE if report else None,
    ).stderr


def inspect(path, info):
    data = json.loads(
        subprocess.check_output(
            [
                probe,
                "-v",
                "error",
                "-show_streams",
                "-show_chapters",
                "-show_format",
                "-of",
                "json",
                path,
            ],
            env=env,
        )
    )
    v = next(s for s in data["streams"] if s["codec_type"] == "video")
    a = next(s for s in data["streams"] if s["codec_type"] == "audio")
    assert (v["width"], v["height"], v["codec_name"], v["pix_fmt"]) == (
        1920,
        1080,
        "h264",
        "yuv420p",
    )
    assert v["r_frame_rate"] == "30/1" and int(v["nb_frames"]) == info["length"]
    assert (a["codec_name"], a["sample_rate"], a["channels"]) == ("aac", "48000", 2)
    stamps = subprocess.check_output(
        [
            probe,
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-show_entries",
            "packet=pts_time",
            "-of",
            "csv=p=0",
            path,
        ],
        text=True,
        env=env,
    )
    pts = sorted(float(row) for row in stamps.splitlines())
    assert len(pts) == info["length"]
    assert max(abs(t - i / 30) for i, t in enumerate(pts)) < 0.001
    for stream in [v, a, data["format"]]:
        assert abs(float(stream["duration"]) - info["length"] / 30) < 0.002
        assert abs(float(stream["start_time"])) < 0.002
    assert len(data["chapters"]) == len(info["chapters"])
    for chapter, (at, title) in zip(data["chapters"], info["chapters"]):
        assert abs(float(chapter["start_time"]) - at / 30) < 0.002
        assert title == chapter["tags"]["title"]
    print(
        path.name,
        v["nb_frames"],
        "frames,",
        a["duration"],
        "seconds,",
        len(data["chapters"]),
        "chapters",
        flush=True,
    )
    (work / (info["id"] + "-probe.json")).write_text(json.dumps(data, ensure_ascii=False, indent=2))


def overview(path, info):
    times = {
        "Encore": [5.9, 17.6, 22.9, 29.6, 39.96, 58.88, 76, 103.1, 119.7, 139.4, 158.3, 173.8],
        "EncoreLong": [6, 25, 46.55, 77.6, 94.7, 121.3, 149, 157.35, 178.7, 212.3, 251.5, 273.8],
    }
    with tempfile.TemporaryDirectory(dir=work) as temp:
        for i, at in enumerate(times[info["id"]]):
            run(
                "-threads",
                2,
                "-ss",
                at,
                "-i",
                path,
                "-map",
                "0:v:0",
                "-vf",
                "scale=576:324:flags=lanczos",
                "-frames:v",
                1,
                "-threads",
                1,
                Path(temp) / f"{i:02d}.png",
            )
        run(
            "-i",
            Path(temp) / "%02d.png",
            "-vf",
            "tile=3x4:padding=6:margin=6:color=0x142328",
            "-frames:v",
            1,
            "-q:v",
            2,
            Path(temp) / "overview.jpg",
        )
        (Path(temp) / "overview.jpg").replace(dest / (info["name"] + "·分镜.jpg"))


def excerpt(path, info):
    # Start on the handoff and finish after the first full sentence at sunset.
    start = info["chapters"][2][0] - 74
    end = next(c["end"] for c in info["cues"] if c["start"] >= info["chapters"][4][0])
    seconds = (end - start) / 30
    tmp = work / "Encore-excerpt.mp4"
    run(
        "-threads",
        2,
        "-ss",
        start / 30,
        "-i",
        path,
        "-map",
        "0:v:0",
        "-map",
        "0:a:0",
        "-map_chapters",
        -1,
        "-map_metadata",
        -1,
        "-metadata",
        "title=晚风镇 · 从心愿球到《差一点》",
        "-metadata",
        "artist=命中注定有限公司",
        "-vf",
        f"scale=1280:720:flags=bicubic,fade=t=out:st={seconds - 0.25}:d=0.25",
        "-af",
        f"afade=t=in:st=0:d=0.02,afade=t=out:st={seconds - 0.3}:d=0.3",
        "-t",
        seconds,
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-b:v",
        "1670k",
        "-pix_fmt",
        "yuv420p",
        "-colorspace",
        "bt709",
        "-color_trc",
        "bt709",
        "-color_primaries",
        "bt709",
        "-c:a",
        "aac",
        "-b:a",
        "160k",
        "-movflags",
        "+faststart",
        "-video_track_timescale",
        30000,
        tmp,
    )
    run("-i", tmp, "-f", "null", "-")
    tmp.replace(dest / "从心愿球到《差一点》·衔接预览.mp4")


def scan(path, info):
    log = run(
        "-threads",
        5,
        "-i",
        path,
        "-map",
        "0:v:0",
        "-map",
        "0:a:0",
        "-vf",
        "scale=320:-2:flags=fast_bilinear,blackdetect=d=0.025:pix_th=0.10:pic_th=0.98,freezedetect=n=-55dB:d=2",
        "-af",
        "ebur128=peak=true:framelog=verbose,silencedetect=n=-57dB:d=1.8",
        "-f",
        "null",
        "-",
        report=True,
    )
    (work / (info["id"] + "-decode.log")).write_text(log)
    frames = int(re.findall(r"frame=\s*(\d+)", log)[-1])
    loudness = float(re.findall(r"I:\s*(-?[\d.]+) LUFS", log)[-1])
    peak = float(re.findall(r"Peak:\s*(-?[\d.]+) dBFS", log)[-1])
    review = [
        line
        for line in log.splitlines()
        if any(key in line for key in ("black_start:", "silence_start:", "freeze_start:"))
    ]
    print("Decoded", frames, "frames,", loudness, "LUFS,", peak, "dBTP.", flush=True)
    assert frames == info["length"] and abs(loudness + 16.9) < 1 and peak < 0
    if review:
        raise ValueError("Review these intervals before distribution: " + str(review))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("composition", choices=["Encore", "EncoreLong"])
    parser.add_argument("--video", type=Path, help="optional corrected picture")
    parser.add_argument("--audio", type=Path, help="optional lossless production mix")
    parser.add_argument(
        "--review", action="store_true", help="inspect the existing final file only"
    )
    parser.add_argument("--overview", action="store_true", help="export a 12-frame visual index")
    parser.add_argument(
        "--scan",
        action="store_true",
        help="decode the full master and measure audio, black frames and freezes",
    )
    parser.add_argument(
        "--excerpt", action="store_true", help="export the handoff and projection from Encore"
    )
    args = parser.parse_args()
    id_ = args.composition
    info = json.loads((work / (id_ + ".json")).read_text())
    final = dest / (info["name"] + ".mp4")
    if args.review:
        inspect(final, info)
    else:
        video = args.video or work / (id_ + ".mp4")
        audio = args.audio or work / (id_ + ".mp4")
        raw = run(
            "-i",
            audio,
            "-vn",
            "-af",
            "ebur128=peak=true:framelog=verbose",
            "-f",
            "null",
            "-",
            report=True,
        )
        measured = float(re.findall(r"I:\s*(-?[\d.]+) LUFS", raw)[-1])
        gain = round(-16.9 - measured, 2)
        print("Measured", measured, "LUFS. Applying", gain, "dB before limiting.", flush=True)
        seconds = info["length"] / 30
        samples = info["length"] * 1600
        chain = ",".join(
            [
                "aresample=48000",
                f"atrim=end_sample={samples}",
                "asetpts=PTS-STARTPTS",
                "aresample=192000",
                f"volume={gain}dB",
                "alimiter=limit=0.77:attack=5:release=75:level=false:latency=true",
                "aresample=48000",
                f"apad=whole_len={samples}",
                f"atrim=end_sample={samples}",
                "afade=t=in:d=0.004",
                f"afade=t=out:st={seconds - 0.04}:d=0.04",
            ]
        )
        pending = work / (id_ + ".master.mp4")
        run(
            "-i",
            video,
            "-i",
            audio,
            "-f",
            "ffmetadata",
            "-i",
            work / (id_ + ".ini"),
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            "-map_metadata",
            2,
            "-map_chapters",
            2,
            "-metadata:s:a:0",
            "language=zho",
            "-c:v",
            "copy",
            "-video_track_timescale",
            30000,
            "-af",
            chain,
            "-ar",
            48000,
            "-c:a",
            "aac",
            "-b:a",
            "256k",
            "-movflags",
            "+faststart",
            "-t",
            seconds,
            pending,
        )
        inspect(pending, info)
        pending.replace(final)
        shutil.copyfile(work / (id_ + ".srt"), final.with_suffix(".srt"))
        print(final, flush=True)
    if args.overview:
        overview(final, info)
    if args.excerpt and id_ == "Encore":
        excerpt(final, info)
    if args.scan:
        scan(final, info)


if __name__ == "__main__":
    main()
