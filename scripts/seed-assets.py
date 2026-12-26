#!/usr/bin/env python3
"""Batch direct-upload character assets to YOUR companion's D1 asset store.

Usage:
  COMPANION_URL=https://<worker>.<subdomain>.workers.dev \
  UPLOAD_TOKEN=<your token> \
  python3 scripts/seed-assets.py public/assets/hi public/assets/bedroom-bg.webp

Every file under a given directory is uploaded; its path relative to
public/ becomes the served path (public/assets/hi/master.webp ->
/assets/hi/master.webp). A single file argument is treated the same way
when it lives under a public/ directory; otherwise it is uploaded as
/assets/<filename>. Supported: .webp .png .jpg .mp4.

Uploads go direct to the token-guarded /api/asset-upload endpoint (never
chunked through a chat/connector write). Files whose base64 exceeds the
endpoint limit are sent as append chunks to a temp path, then atomically
renamed over the target. Exits non-zero if any file fails.
"""
import base64, json, os, re, sys, urllib.request, urllib.error
from pathlib import Path

BASE = os.environ.get("COMPANION_URL", "").rstrip("/")
TOKEN = os.environ.get("UPLOAD_TOKEN", "")
EXTS = {".webp", ".png", ".jpg", ".mp4"}
CHUNK = 600_000  # base64 chars per request, under the 900k endpoint cap

if not BASE or not TOKEN:
    sys.exit("set COMPANION_URL and UPLOAD_TOKEN env vars (your own deployment)")

def served_path(path):
    parts = path.resolve().parts
    if "public" in parts:
        # Last occurrence: the kit may itself live under a folder named public.
        idx = len(parts) - 1 - parts[::-1].index("public")
        rel = Path(*parts[idx + 1:])
        return "/" + rel.as_posix()
    return "/assets/" + path.name

def post(payload):
    req = urllib.request.Request(
        BASE + "/api/asset-upload",
        data=json.dumps(payload).encode(), method="POST",
        headers={"content-type": "application/json", "x-upload-token": TOKEN})
    try:
        with urllib.request.urlopen(req) as r:
            return r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()

def upload(path):
    target = served_path(path)
    if not re.fullmatch(r"/assets/[a-z0-9/_.-]+\.(webp|png|jpg|mp4)", target):
        return target, 0, "bad served path: use lowercase letters/digits/-/_/. only"
    if path.stat().st_size == 0:
        return target, 0, "empty file"
    data = base64.b64encode(path.read_bytes()).decode()
    if len(data) > 1000000:
        return target, 0, "too large: base64 exceeds 1,000,000 chars, compress first"
    chunks = [data[i:i + CHUNK] for i in range(0, len(data), CHUNK)] or [""]
    # Atomic replace: chunks land on a temp path first; one rename request
    # swaps it in. A failed chunk leaves the previous good asset untouched.
    stem, dot, ext = target.rpartition(".")
    temp = f"{stem}.tmp.{ext}"
    for i, chunk in enumerate(chunks):
        status, text = post({"path": temp, "data": chunk,
                             "append": i > 0})
        if status != 200:
            return target, status, text
    status, text = post({"path": target, "data": "", "rename_from": temp})
    if status != 200:
        return target, status, text
    return target, 200, f"{path.stat().st_size} bytes, {len(chunks)} chunk(s) + rename"

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    files = []
    for arg in sys.argv[1:]:
        p = Path(arg)
        if p.is_dir():
            files += sorted(f for f in p.rglob("*")
                            if f.is_file() and f.suffix.lower() in EXTS)
        elif p.is_file() and p.suffix.lower() in EXTS:
            files.append(p)
        else:
            print(f"SKIP {arg}: not a supported file/dir")
    if not files:
        sys.exit("no supported asset files found")
    failed = 0
    for f in files:
        target, status, text = upload(f)
        print(f"{target}: HTTP {status} {text[:120]}")
        failed += status != 200
    print(f"done: {len(files) - failed}/{len(files)} uploaded")
    sys.exit(1 if failed else 0)

if __name__ == "__main__":
    main()
