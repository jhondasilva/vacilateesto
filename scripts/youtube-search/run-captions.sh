#!/usr/bin/env bash
# run-captions.sh — respaldo diario: sube subtítulos reales de videos sin transcripción.
# Programable con cron o launchd, por ejemplo cada día a las 7:30:
#   30 7 * * * cd /ruta/al/proyecto/scripts/youtube-search && bash run-captions.sh >> captions.log 2>&1
set -euo pipefail
cd "$(dirname "$0")"
[ -d .venv ] && source .venv/bin/activate
python3 captions_worker.py --fetch --limit "${CAPTIONS_LIMIT:-40}"
