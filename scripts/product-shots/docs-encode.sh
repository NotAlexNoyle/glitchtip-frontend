#!/bin/sh
# 2x png dir -> <name>@1x.webp and <name>@2x.webp for the docs pages, which
# use them as <img src="…@1x.webp" srcset="…@2x.webp 2x" width height>.
# Prints each 1x size for those width/height attributes.
set -e
I="$1"; O="$2"
mkdir -p "$O"
for f in "$I"/*.png; do
  n=$(basename "$f" .png)
  cwebp -quiet -q 86 -m 6 "$f" -o "$O/$n@2x.webp"
  magick "$f" -filter Lanczos -resize 50% -strip "$I/$n.1x.tmp.png"
  cwebp -quiet -q 88 -m 6 "$I/$n.1x.tmp.png" -o "$O/$n@1x.webp"
  echo "$n $(magick identify -format '%wx%h' "$I/$n.1x.tmp.png")"
  rm "$I/$n.1x.tmp.png"
done
