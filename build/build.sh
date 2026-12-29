#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PLUG="$ROOT/plugin/rcvda-domestic-abuse"
DATA_REF="${RCVDA_DATA_REF:-main}"
SIB="$ROOT/../tees-valley-domestic-abuse/data"
CDN="https://cdn.jsdelivr.net/gh/rcvda/tees-valley-domestic-abuse@${DATA_REF}/data"
f="tees-valley-domestic-abuse.json"; dst="$PLUG/assets/data/$f"
if [ "${RCVDA_SKIP_FETCH:-}" = "1" ]; then echo "skip $f (RCVDA_SKIP_FETCH)";
elif [ -f "$SIB/$f" ] && grep -q '"schema"' "$SIB/$f"; then cp "$SIB/$f" "$dst"; echo "$f from sibling";
elif command -v curl >/dev/null 2>&1 && curl -fsSL "$CDN/$f" -o "$dst.tmp" && grep -q '"schema"' "$dst.tmp"; then mv "$dst.tmp" "$dst"; echo "$f from CDN";
else rm -f "$dst.tmp" 2>/dev/null || true; echo "WARNING: could not refresh $f - keeping bundled copy."; fi
GLOSS="$ROOT/../rcvda-glossary/build/clr.da/glossary.json"
if [ -f "$GLOSS" ] && grep -q '"entries"' "$GLOSS"; then cp "$GLOSS" "$PLUG/assets/data/glossary/clr.da.json"; echo "glossary from sibling"; else echo "glossary: keeping bundled copy"; fi
mkdir -p "$ROOT/dist"
( cd "$ROOT/plugin" && rm -f "$ROOT/dist/rcvda-domestic-abuse.zip" && zip -rq "$ROOT/dist/rcvda-domestic-abuse.zip" rcvda-domestic-abuse )
first="$(unzip -l "$ROOT/dist/rcvda-domestic-abuse.zip" | awk 'NR==4{print $4}')"
case "$first" in rcvda-domestic-abuse/*) echo "zip root OK: $first";; *) echo "ZIP ROOT ERROR: $first"; exit 1;; esac
echo "Build complete: dist/rcvda-domestic-abuse.zip"
