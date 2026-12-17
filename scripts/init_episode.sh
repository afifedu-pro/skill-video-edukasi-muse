#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 1 ]; then
  echo "Pemakaian: bash scripts/init_episode.sh <slug-episode> [target-parent-dir]"
  echo "Contoh   : bash scripts/init_episode.sh ep12-kalor"
  exit 1
fi

EP_SLUG="$1"
PARENT_DIR="${2:-$HOME/workspace}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
STARTER_DIR="$SKILL_ROOT/starter-project"
DEST_DIR="$PARENT_DIR/$EP_SLUG"

mkdir -p "$HOME/workspace/.tmp"
export TMPDIR="$HOME/workspace/.tmp"
mkdir -p "$PARENT_DIR"

if [ -e "$DEST_DIR" ]; then
  echo "[INFO] Folder $DEST_DIR sudah ada — file yang ada tidak ditimpa."
else
  cp -R "$STARTER_DIR" "$DEST_DIR"
  mkdir -p "$DEST_DIR/public/audio/vo" "$DEST_DIR/out/qc"
  echo "[OK] Proyek bersih disiapkan di: $DEST_DIR"
fi

python3 "$SCRIPT_DIR/generate_sfx_bgm.py" --out-dir "$DEST_DIR/public/audio"
echo "[OK] BGM & SFX ringan siap di $DEST_DIR/public/audio"
echo "Langkah berikutnya:"
echo "  cd \"$DEST_DIR\""
echo "  export TMPDIR=\"\$HOME/workspace/.tmp\""
echo "  npm ci --ignore-scripts --no-audit --no-fund"
