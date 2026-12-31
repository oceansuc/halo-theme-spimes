#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
THEME="$ROOT/halo-theme"
VERSION="$(sed -n 's/^  version: *//p' "$THEME/theme.yaml" | head -n1 | tr -d '"')"
if [[ -z "$VERSION" ]]; then
  echo "ERROR: 无法从 theme.yaml 读取版本号" >&2
  exit 1
fi

mkdir -p "$ROOT/dist"
OUTPUT="$ROOT/dist/theme-spimes-$VERSION.zip"
python3 - "$THEME" "$OUTPUT" <<'PY'
import os, sys, zipfile
theme, output = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for current, dirs, files in os.walk(theme):
        dirs[:] = sorted(d for d in dirs if d not in {".git", "__pycache__"})
        for name in sorted(files):
            if name in {".DS_Store"} or name.endswith((".pyc", ".swp")):
                continue
            full = os.path.join(current, name)
            archive.write(full, os.path.relpath(full, theme))
with zipfile.ZipFile(output) as archive:
    names = set(archive.namelist())
    required = {"theme.yaml", "settings.yaml", "templates/layout.html", "templates/index.html"}
    missing = required - names
    if missing:
        raise SystemExit("ZIP 校验失败，缺少：" + ", ".join(sorted(missing)))
    if any(name.startswith(("original-source/", "migration/")) for name in names):
        raise SystemExit("ZIP 校验失败：混入了原始源码或迁移文件")
print("ZIP 文件校验通过：", output)
print("文件数：", len(names))
PY
ls -lh "$OUTPUT"
