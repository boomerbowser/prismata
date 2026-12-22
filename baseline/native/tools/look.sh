#!/bin/zsh
# zsh tools/look.sh "<document>" "<page>" [scale]: draws one page and puts its pictures in exports/look
cd "${0:A:h}/.."; mkdir -p exports/look
PAGE="$2" SCALE="${3:-1}" zsh tools/build.sh "$1" | head -4
find exports/quick -name '*.png' | while read f; do n=$(echo "$f" | sed 's#exports/quick/##; s# / #-#g; s#/#-#g; s# #_#g; s#,##g'); mv "$f" "exports/look/$n"; echo "$n"; done
