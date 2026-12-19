#!/usr/bin/env bash
# 확정된 v3 그림체로 캐릭터 한 장을 만든다. Codex CLI(ChatGPT 로그인)가 필요하다.
#
# 사용법 (저장소 맨 위에서):
#   docs/characters/make.sh <파일 이름> <모양> "<무엇을 그릴지, 영어 권장>"
#
#   모양: char (투명 정사각) | sheet (흰 배경 가로) | bg (세로 배경) | wide (투명 가로)
#
# 예:
#   docs/characters/make.sh char-snow-wave char "Snow character waving with its scarf"
#   docs/characters/make.sh couple-snow-orange char "Snow character hugging the Orange character"
#
# 결과: docs/characters/original/<파일 이름>.png (+ Pillow가 있으면 web/<파일 이름>.webp)
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
DIR=docs/characters
name=${1:?파일 이름을 넣어주세요}
shape=${2:?모양을 넣어주세요: char, sheet, bg, wide}
what=${3:?무엇을 그릴지 넣어주세요}

case "$shape" in
  char)  size="Transparent background (real alpha), single subject, centered with margin, square 1024x1024." ;;
  sheet) size="Plain white background, landscape 1536x1024, no text." ;;
  bg)    size="Background only, NO characters, NO text. Portrait 1024x1536." ;;
  wide)  size="Transparent background (real alpha), landscape 1536x1024." ;;
  *) echo "모양은 char, sheet, bg, wide 중 하나예요"; exit 1 ;;
esac

out="$DIR/original/$name.png"
if [ -e "$out" ]; then echo "$out 이 이미 있어요. 다른 이름을 써주세요."; exit 1; fi

prompt="$(cat "$DIR/prompts/common.txt")

ASSETS:
1. $what. $size -> $out"

codex exec -s workspace-write --skip-git-repo-check \
  -i "$DIR/original/00-wireframe-ref.png" \
  -i "$DIR/original/00-master-lineup.png" \
  "$prompt"

if [ ! -e "$out" ]; then echo "그림이 저장되지 않았어요. 위 로그를 확인해주세요."; exit 1; fi

if python3 -c "import PIL" 2>/dev/null; then
  python3 - "$out" "$DIR/web/$name.webp" <<'PY'
import sys
from PIL import Image
im = Image.open(sys.argv[1])
s = 0.5 if im.width == im.height else 0.75
im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS).save(sys.argv[2], "WEBP", quality=84, method=6)
PY
  echo "만들었어요: $out, $DIR/web/$name.webp"
else
  echo "만들었어요: $out (WebP는 Pillow가 없어서 건너뛰었어요)"
fi
