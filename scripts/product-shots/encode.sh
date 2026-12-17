#!/bin/sh
# 3x png dir -> <name>-1000, -1300, -1950 and -2600, as AVIF and WebP. 2600 is about 2x
# the widest the stills show; 1950 serves 3x phones and 2x laptops; 1000 most 2x phones.
# errors-list is skipped: the errors tour reuses hero-list.
set -e
I="$1"; O="$2"
mkdir -p "$O"
for n in hero-list hero-detail errors-detail performance-list performance-detail uptime-list uptime-detail logs; do
  for w in 1000 1300 1950 2600; do
    magick "$I/$n.png" -filter Lanczos -resize "${w}x" -strip "$I/$n-$w.png"
    avifenc -q 72 -s 4 -y 444 "$I/$n-$w.png" "$O/$n-$w.avif" >/dev/null
    cwebp -quiet -q 86 -m 6 "$I/$n-$w.png" -o "$O/$n-$w.webp"
  done
done
ls -la "$O"
