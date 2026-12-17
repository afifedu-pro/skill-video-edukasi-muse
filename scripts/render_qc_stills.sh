#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 2 ]; then
  echo "Pemakaian: bash render_qc_stills.sh <CompositionId> \"<daftar_frame_dipisah_spasi>\""
  echo "Contoh   : bash render_qc_stills.sh AfifEduEpisode \"45 240 520 980\""
  exit 1
fi

COMP_ID="$1"
FRAMES="$2"

mkdir -p "$HOME/workspace/.tmp" out/qc
export TMPDIR="$HOME/workspace/.tmp"

npx tsc --noEmit
echo "[OK] TypeScript lulus 0 error"

idx=1
for fr in $FRAMES; do
  out_png=$(printf "out/qc/%02d-f%04d.png" "$idx" "$fr")
  echo "[QC] Merender frame $fr -> $out_png (--concurrency=1 --gl=angle)"
  npx remotion still "$COMP_ID" "$out_png" --frame="$fr" --concurrency=1 --gl=angle
  idx=$((idx + 1))
done

echo "[OK] Seluruh QC still selesai di out/qc/"
