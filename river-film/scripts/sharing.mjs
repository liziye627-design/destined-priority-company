import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { root, dest, titles } from "./timeline.mjs";
const where = join(root, "out", "share");
mkdirSync(where, { recursive: true });
for (const id of ["Full", "Trailer"]) {
  const name = titles[id] + ".mp4";
  execFileSync(
    process.env.FFMPEG_PATH || "ffmpeg",
    [
      "-y",
      "-v",
      "error",
      "-xerror",
      "-threads",
      "4",
      "-i",
      join(dest, name),
      "-map",
      "0:v:0",
      "-map",
      "0:a:0",
      "-map_metadata",
      "0",
      "-map_chapters",
      "0",
      "-c:a",
      "copy",
      "-c:v",
      "libx264",
      "-threads",
      "5",
      "-crf",
      "21",
      "-preset",
      "slow",
      "-maxrate",
      "5100k",
      "-bufsize",
      "9M",
      "-pix_fmt",
      "yuv420p",
      "-colorspace",
      "bt709",
      "-color_primaries",
      "bt709",
      "-color_trc",
      "bt709",
      "-force_key_frames",
      "chapters",
      "-movflags",
      "+faststart",
      join(where, name),
    ],
    { stdio: "inherit" },
  );
  console.log("Sharing copy ready", name);
}
