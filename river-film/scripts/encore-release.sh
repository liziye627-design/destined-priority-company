#!/bin/sh
# Regenerate the two new films from local captures, preserving the old release.
set -eu
cd "$(dirname "$0")/.."
npm run lint
node scripts/encore-media.mjs
node scripts/encore-labels.mjs
for edit in Encore EncoreLong; do
  node_modules/.bin/remotion render "$edit" "out/encore/$edit-picture.mp4" \
    --codec=h264 --pixel-format=yuv420p --x264-preset=veryfast --crf=16 \
    --color-space=bt709 --jpeg-quality=97 --audio-codec=pcm-16 \
    --separate-audio-to="$PWD/out/encore/$edit-mix.wav" \
    --concurrency="${FILM_JOBS:-5}" --overwrite
  python3 scripts/encore-master.py "$edit" --video "out/encore/$edit-picture.mp4" \
    --audio "out/encore/$edit-mix.wav" --overview --excerpt --scan
done
node scripts/encore-screening.mjs
node scripts/encore-check.mjs
