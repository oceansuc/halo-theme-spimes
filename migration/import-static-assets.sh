#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE="$ROOT/original-source/typecho-theme/spimes/spimes"
DEST="$ROOT/halo-theme/templates/assets/spimes-original"

if [[ ! -f "$SOURCE/style.css" || ! -d "$SOURCE/src/css" || ! -d "$SOURCE/src/js" || ! -d "$SOURCE/src/images" ]]; then
  echo "ERROR: 原始 Spimes 源码目录不完整：$SOURCE" >&2
  exit 1
fi

mkdir -p "$DEST/src"
cp -a "$SOURCE/style.css" "$DEST/style.css"
for directory in css js images icon owo; do
  if [[ -d "$SOURCE/src/$directory" ]]; then
    cp -a "$SOURCE/src/$directory" "$DEST/src/"
  fi
done

echo "静态资源归档完成：$DEST"
echo "文件统计："
for directory in style.css src/css src/js src/images src/icon src/owo; do
  target="$DEST/$directory"
  if [[ -d "$target" ]]; then
    printf '%-12s %s files\n' "$directory" "$(find "$target" -type f | wc -l | tr -d ' ')"
  elif [[ -f "$target" ]]; then
    printf '%-12s %s file\n' "$directory" "1"
  fi
done
echo
echo "注意：这些是原始资源归档，旧 JS 不会自动加载。"
echo "Typecho 专用 AJAX/PJAX、会员、投稿、上传、旧统计及旧评论脚本不得直接启用。"
