#!/bin/sh
# Build the small web copies from the original, local 1080p MP4 captures.
# Usage: sh scripts/media/video.sh path/to/originals [output-directory]
set -eu
source_dir=${1:?Pass a directory with Location.mp4 and Gameplay.mp4}
target=${2:-docs/media/video}
mkdir -p "$target"
encode() {
  ffmpeg -nostdin -y -hide_banner -loglevel warning -stats -i "$source_dir/$1.mp4" \
    -map 0:v:0 -map 0:a:0 -map_metadata -1 -map_chapters 0 \
    -vf "scale=1280:720:flags=lanczos" -pix_fmt yuv420p \
    -c:v libsvtav1 -preset 4 -b:v "$2" -svtav1-params lp=6:tune=1 -g 150 \
    -c:a libopus -b:a 56k -vbr on -ar 48000 -ac 2 -cues_to_front 1 "$target/$3.webm"
}
encode Location 740k location
encode Gameplay 510k master-video
# Copy only chapter names and boundaries. Do not forward global capture metadata.
ffmpeg -nostdin -y -v error -i "$target/master-video.webm" -i "$source_dir/Gameplay.mp4" \
  -map 0 -map_chapters 1 -c copy -cues_to_front 1 "$target/master.webm"
rm "$target/master-video.webm"
ffmpeg -nostdin -y -loglevel error -i "$source_dir/Gameplay.mp4" -map 0:s:0 -c:s webvtt "$target/master.ru.vtt"
