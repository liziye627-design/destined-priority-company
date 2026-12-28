import { execFileSync } from "node:child_process";
import { existsSync, copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { titles, root, dest, metadata, srt, lengths, covers } from "./timeline.mjs";
const ff = process.env.FFMPEG_PATH || "ffmpeg";
const cwd = join(root, "out");
const master = join(cwd, "master");
for (const dir of [dest, master, join(dest, "字幕")]) mkdirSync(dir, { recursive: true });
const apply = (...args) =>
  execFileSync(ff, ["-nostdin", "-y", "-v", "error", "-xerror", ...args], { cwd: master, stdio: "inherit" });

// Loudness offsets measured on the Remotion mixes. Guard peaks at 192 kHz
// before the final conversion to AAC. One video encode, even in the long cut.
const gains = { StoryDemo: 3.4, Trailer: 1.7, BehindTheLetter: 5.1 };
for (const [id, gain] of Object.entries(gains)) {
  const source = join(cwd, id + ".mp4");
  if (!existsSync(source)) throw Error("Render " + id + " first");
  const samples = lengths[id] * 1600;
  apply("-i", source, "-map", "0:v:0", "-an", "-c:v", "copy", "-video_track_timescale", "30000", id + ".mp4");
  apply(
    "-i",
    source,
    "-vn",
    "-af",
    [
      "aresample=48000",
      "atrim=end_sample=" + samples,
      "asetpts=PTS-STARTPTS",
      "aresample=192000",
      "volume=" + gain + "dB",
      "alimiter=limit=0.765:attack=5:release=75:level=false:latency=true",
      "aresample=48000",
      "apad=whole_len=" + samples,
      "atrim=end_sample=" + samples,
      "afade=t=in:d=0.004",
      "afade=t=out:d=0.04:st=" + (lengths[id] / 30 - 0.04),
    ].join(","),
    "-ar",
    "48000",
    "-c:a",
    "pcm_s24le",
    id + ".wav",
  );
}
const concat = (ext) => {
  const list = "join-" + ext + ".ffconcat";
  writeFileSync(
    join(master, list),
    "ffconcat version 1.0\nfile 'StoryDemo." +
      ext +
      "'\nduration 144.000\nfile 'BehindTheLetter." +
      ext +
      "'\nduration 35.000\n",
  );
  apply("-f", "concat", "-safe", "1", "-i", list, "-c", "copy", "Full." + ext);
};
concat("mp4");
concat("wav");
for (const [id, name] of Object.entries(titles)) {
  writeFileSync(join(master, id + ".ini"), metadata(id));
  writeFileSync(join(dest, "字幕", name + ".srt"), srt(id));
  apply(
    "-i",
    id + ".mp4",
    "-i",
    id + ".wav",
    "-f",
    "ffmetadata",
    "-i",
    id + ".ini",
    "-map",
    "0:v:0",
    "-map",
    "1:a:0",
    "-map_metadata",
    "2",
    "-map_chapters",
    "2",
    "-metadata:s:a:0",
    "language=zho",
    "-metadata:s:v:0",
    "language=zho",
    "-c:v",
    "copy",
    "-video_track_timescale",
    "30000",
    "-c:a",
    "aac",
    "-b:a",
    "256k",
    "-ar",
    "48000",
    "-movflags",
    "+faststart",
    "-t",
    String(lengths[id] / 30),
    join(dest, name + ".mp4"),
  );
  console.log("Mastered", name);
}
for (const [key, name] of Object.entries({
  Cover: covers.Full,
  TeaserCover: covers.Trailer,
  BranchCover: covers.BehindTheLetter,
})) {
  copyFileSync(join(cwd, key + ".jpg"), join(dest, name));
}
copyFileSync(join(root, "public/play/family.jpg"), join(dest, "这一局保存的下班照.jpg"));
