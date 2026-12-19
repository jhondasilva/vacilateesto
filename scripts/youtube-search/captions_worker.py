#!/usr/bin/env python3
"""
Worker local de respaldo: sube subtítulos temporizados reales (VTT/SRT) de videos del
canal oficial que todavía no tienen transcripción en el buscador.

Dos modos:
  python captions_worker.py --dir ./subtitulos        # archivos oficiales ya descargados
  python captions_worker.py --fetch --limit 40        # los baja con yt-dlp (solo subtítulos)

Reglas:
  - Solo sube; el servidor decide. Un video con transcripción nunca se reemplaza.
  - Los archivos se identifican por id: «<id>.vtt», «<id>.es.vtt», «<id>.srt».
  - No transcribe audio ni genera texto. No intenta saltar bloqueos de YouTube: si
    yt-dlp recibe una verificación, el worker se detiene.
  - Reintentos acotados: cada video se intenta como máximo MAX_ATTEMPTS veces (estado
    en .captions_state.json) para no repetir descargas inútiles.

Credenciales (archivo .env de esta carpeta, nunca en Git): un usuario administrador
del panel, el mismo con el que entras a /dashboard/login.
  ADMIN_EMAIL=...
  ADMIN_PASSWORD=...
"""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
SUPABASE_URL = "https://dpgvanocynbrmqvgvgvd.supabase.co"
# Clave pública del sitio (la misma que usa el navegador).
ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRwZ3Zhbm9jeW5icm1xdmd2Z3ZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0ODY0NjgsImV4cCI6MjA4MTA2MjQ2OH0.CpeYwNuSRdPHTdkjiQmmVUSvVQPQfhTgqwcLjh9CRSI"
VIDEO_ID = re.compile(r"^([A-Za-z0-9_-]{11})(?=[.\s\[(]|$)")
BATCH = 10
MAX_FILE_BYTES = 1_400_000
MAX_ATTEMPTS = 3
STATE_FILE = HERE / ".captions_state.json"
BLOCK_MARKERS = ("Sign in to confirm", "HTTP Error 429", "confirm you’re not a bot", "confirm you're not a bot")


def load_env():
    env = HERE / ".env"
    if env.exists():
        for line in env.read_text().splitlines():
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def post(path, body, token=None):
    req = urllib.request.Request(
        f"{SUPABASE_URL}{path}",
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", "apikey": ANON_KEY, **({"Authorization": f"Bearer {token}"} if token else {})},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as res:
            return json.loads(res.read())
    except urllib.error.HTTPError as e:
        raise SystemExit(f"El servidor respondió {e.code} en {path}: {e.read().decode(errors='ignore')[:200]}")


def sign_in():
    email, password = os.environ.get("ADMIN_EMAIL"), os.environ.get("ADMIN_PASSWORD")
    if not email or not password:
        raise SystemExit("Faltan ADMIN_EMAIL y ADMIN_PASSWORD en scripts/youtube-search/.env")
    return post("/auth/v1/token?grant_type=password", {"email": email, "password": password})["access_token"]


def captions(token, body):
    return post("/functions/v1/yt-captions", body, token)


def load_state():
    try:
        return json.loads(STATE_FILE.read_text())
    except Exception:
        return {}


def files_in(folder):
    out = {}
    for f in sorted(Path(folder).iterdir()):
        if f.suffix.lower() not in (".vtt", ".srt"):
            continue
        m = VIDEO_ID.match(f.name)
        if not m:
            print(f"  omitido (el nombre no empieza con el id): {f.name}")
            continue
        if f.stat().st_size > MAX_FILE_BYTES:
            print(f"  omitido (demasiado grande): {f.name}")
            continue
        # Un archivo por video; se prefiere el subtítulo subido por el canal al automático.
        cur = out.get(m.group(1))
        if cur is None or (".orig" in cur.name or len(f.name) < len(cur.name)):
            out[m.group(1)] = f
    return out


def upload(token, files, dry_run):
    items = list(files.items())
    totals = {}
    for i in range(0, len(items), BATCH):
        batch = items[i:i + BATCH]
        payload = [{"videoId": vid, "content": f.read_text(encoding="utf-8", errors="ignore"), "source": f.suffix.lower().lstrip(".")} for vid, f in batch]
        res = captions(token, {"action": "import", "dryRun": dry_run, "files": payload})
        for r in res["results"]:
            totals[r["result"]] = totals.get(r["result"], 0) + 1
            print(f"  {r['videoId']}: {r['result']}" + (f" ({r['chunks']} bloques)" if r.get("chunks") else ""))
    return totals


def fetch_with_ytdlp(pending, out_dir, state, pause):
    got = 0
    for v in pending:
        vid = v["video_id"]
        entry = state.setdefault(vid, {"attempts": 0})
        if entry["attempts"] >= MAX_ATTEMPTS:
            continue
        entry["attempts"] += 1
        proc = subprocess.run(
            ["yt-dlp", "--skip-download", "--write-subs", "--write-auto-subs", "--sub-langs", "es.*,es", "--sub-format", "vtt",
             "--no-warnings", "-o", str(Path(out_dir) / "%(id)s"), f"https://www.youtube.com/watch?v={vid}"],
            capture_output=True, text=True,
        )
        STATE_FILE.write_text(json.dumps(state))
        if any(m in proc.stderr for m in BLOCK_MARKERS):
            print("YouTube pidió una verificación. El worker se detiene sin insistir; vuelve a intentar más tarde.")
            entry["attempts"] -= 1
            STATE_FILE.write_text(json.dumps(state))
            break
        if any(Path(out_dir).glob(f"{vid}*.vtt")):
            got += 1
            print(f"  subtítulos descargados: {vid}")
        else:
            print(f"  sin subtítulos en español ({entry['attempts']}/{MAX_ATTEMPTS}): {vid}")
        time.sleep(pause)
    return got


def main():
    ap = argparse.ArgumentParser(description="Sube subtítulos VTT/SRT de videos sin transcripción.")
    ap.add_argument("--dir", help="carpeta con archivos <id>.vtt o <id>.srt")
    ap.add_argument("--fetch", action="store_true", help="descargar subtítulos de los pendientes con yt-dlp")
    ap.add_argument("--kind", choices=["podcast", "short", "all"], default="all")
    ap.add_argument("--limit", type=int, default=40, help="máximo de videos por corrida (1-200)")
    ap.add_argument("--pause", type=float, default=4.0, help="segundos entre descargas")
    ap.add_argument("--dry-run", action="store_true", help="solo revisar, sin guardar")
    args = ap.parse_args()
    if not args.dir and not args.fetch:
        ap.error("indica --dir o --fetch")

    load_env()
    token = sign_in()
    status = captions(token, {"action": "status", "pendingLimit": 2000})
    for c in status["coverage"]:
        print(f"{c['kind']}: {c['with_transcript']} de {c['available']} con transcripción, {c['pending']} pendientes")
    pending = [v for v in status["pending"] if args.kind in ("all", v["kind"])]
    pending_ids = {v["video_id"] for v in pending}

    if args.dir:
        files = {vid: f for vid, f in files_in(args.dir).items() if vid in pending_ids}
        print(f"{len(files)} archivo(s) corresponden a videos pendientes")
        totals = upload(token, files, args.dry_run) if files else {}
    else:
        state = load_state()
        limit = max(1, min(args.limit, 200))
        todo = [v for v in pending if state.get(v["video_id"], {}).get("attempts", 0) < MAX_ATTEMPTS][:limit]
        print(f"{len(todo)} video(s) por intentar en esta corrida")
        with tempfile.TemporaryDirectory() as tmp:
            fetch_with_ytdlp(todo, tmp, state, args.pause)
            files = files_in(tmp)
            totals = upload(token, files, args.dry_run) if files else {}
    print("Resultado:", totals or "nada que subir")


if __name__ == "__main__":
    sys.exit(main())
