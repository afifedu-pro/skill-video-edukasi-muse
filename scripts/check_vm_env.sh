#!/usr/bin/env bash
set -euo pipefail

echo "=== Cek Kesiapan VM Linux Muse — Video Edukasi 3D Afif Edu ==="

mkdir -p "$HOME/workspace/.tmp"
export TMPDIR="$HOME/workspace/.tmp"

check_cmd() {
  local name="$1"
  if command -v "$name" >/dev/null 2>&1; then
    printf "[OK]   %-12s : %s\n" "$name" "$(command -v "$name")"
  else
    printf "[WARN] %-12s : belum ditemukan di PATH\n" "$name"
  fi
}

check_cmd node
check_cmd npm
check_cmd npx
check_cmd ffmpeg
check_cmd ffprobe
check_cmd python3

if command -v node >/dev/null 2>&1; then
  printf "       Versi Node   : %s\n" "$(node -v)"
fi

if command -v free >/dev/null 2>&1; then
  echo "--- Status Memori VM (free -m) ---"
  free -m
fi

echo "--- Ruang Disk ~/workspace (df -h) ---"
df -h "$HOME/workspace"

PYTHON_BIN="${WHISPER_PYTHON:-python3}"
if "$PYTHON_BIN" -c "import faster_whisper" >/dev/null 2>&1; then
  echo "[OK]   faster-whisper tersedia di $PYTHON_BIN"
else
  echo "[INFO] faster-whisper belum terpasang di $PYTHON_BIN (lihat references/audio-tts-muse-whisper.md untuk instalasi hemat RAM di ~/workspace/.whisper-venv)"
fi

echo "=== Pemeriksaan VM Selesai (TMPDIR=$TMPDIR) ==="
