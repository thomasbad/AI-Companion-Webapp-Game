#!/usr/bin/env python3
"""Upload selfie/video files to YOUR companion's media pool.

Usage:
  COMPANION_URL=https://<worker>.<subdomain>.workers.dev \
  UPLOAD_TOKEN=<your token> \
  python3 scripts/seed-pool.py selfie file1.webp [file2.webp ...]
  python3 scripts/seed-pool.py video clip1.mp4 [...]

Files must be <700KB. Optional variety tags: put manifest.json next to the
files: [{"name": "file1.webp", "variety": {"outfit": "...", "scene": "...",
"action": "..."}}] - used to avoid repeat-feeling deliveries.
"""
import json, os, sys, urllib.error, urllib.parse, urllib.request, uuid
from pathlib import Path

BASE = (os.environ.get("COMPANION_URL") or os.environ.get("SAYA_URL") or "").rstrip("/")
TOKEN = os.environ.get("UPLOAD_TOKEN") or os.environ.get("SAYA_UPLOAD_TOKEN") or ""
if not TOKEN and os.environ.get("UPLOAD_TOKEN_FILE"):
    _tf = Path(os.environ["UPLOAD_TOKEN_FILE"]).expanduser()
    if _tf.is_file():
        TOKEN = _tf.read_text(encoding="utf-8").strip()
if not BASE or not TOKEN:
    sys.exit("set COMPANION_URL and UPLOAD_TOKEN env vars (your own deployment)")
_u = urllib.parse.urlparse(BASE)
if _u.scheme != "https" and _u.hostname not in ("localhost", "127.0.0.1", "::1"):
    sys.exit("COMPANION_URL must be https:// (the upload token must not travel in plaintext)")

MIMES = {".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg",
         ".jpeg": "image/jpeg", ".mp4": "video/mp4", ".webm": "video/webm"}

def upload(kind, path, variety):
    mime = MIMES.get(path.suffix.lower(), "application/octet-stream")
    boundary = uuid.uuid4().hex
    body = b""
    for name, value in (("kind", kind), ("variety", json.dumps(variety, ensure_ascii=False))):
        body += (f"--{boundary}\r\nContent-Disposition: form-data; "
                 f'name="{name}"\r\n\r\n{value}\r\n').encode()
    safe_name = path.name.replace('"', "_").replace("\r", "_").replace("\n", "_")
    body += (f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; "
             f'filename="{safe_name}"\r\nContent-Type: {mime}\r\n\r\n').encode()
    body += path.read_bytes() + f"\r\n--{boundary}--\r\n".encode()
    req = urllib.request.Request(
        BASE + "/api/media/upload", data=body, method="POST",
        headers={"content-type": f"multipart/form-data; boundary={boundary}",
                 "x-upload-token": TOKEN})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        return 0, f"network error: {e}"

def main():
    if len(sys.argv) < 3 or sys.argv[1] not in ("selfie", "video"):
        sys.exit(__doc__)
    kind, files = sys.argv[1], [Path(f) for f in sys.argv[2:]]
    manifests = {}
    _manifest_override = os.environ.get("MANIFEST") or os.environ.get("SAYA_MANIFEST")
    def variety_for(f):
        d = f.resolve().parent
        if d not in manifests:
            mp = Path(_manifest_override).expanduser() if _manifest_override else d / "manifest.json"
            manifests[d] = {}
            if mp.exists():
                try:
                    entries = json.loads(mp.read_text(encoding="utf-8"))
                    manifests[d] = {m["name"]: (m.get("variety") if isinstance(m.get("variety"), dict) else {}) for m in entries
                                    if isinstance(m, dict) and isinstance(m.get("name"), str)}
                except (ValueError, TypeError, AttributeError) as e:
                    sys.exit(f"bad manifest.json in {d}: {e} "
                             '(expected [{"name": "file.webp", "variety": {...}}])')
        entry = manifests[d].get(f.name)
        if entry is None:
            stem = f.name
            for suffix in ("-pool.webp", "-pool.mp4", "-explicit.webp", "-explicit.mp4"):
                if stem.endswith(suffix):
                    stem = stem[: -len(suffix)]
                    break
            entry = manifests[d].get(stem) or manifests[d].get(stem + "-frame") or {}
        return entry
    failed = 0
    for f in files:
        if f.is_symlink():
            print(f"SKIP {f}: symlinks are not uploaded"); failed += 1; continue
        if not f.is_file():
            print(f"SKIP {f}: not a file"); failed += 1; continue
        _exts = {".webp", ".png", ".jpg", ".jpeg"} if kind == "selfie" else {".mp4", ".webm"}
        if f.suffix.lower() not in _exts:
            print(f"SKIP {f.name}: {kind} needs {'/'.join(sorted(_exts))}"); failed += 1; continue
        if f.stat().st_size == 0:
            print(f"SKIP {f.name}: empty file"); failed += 1; continue
        if f.stat().st_size > 700000:
            print(f"SKIP {f.name}: >700KB, compress first"); failed += 1; continue
        status, text = upload(kind, f, variety_for(f))
        print(f"{f.name}: HTTP {status} {text[:120]}")
        # 409 = identical file already pooled; re-running is idempotent.
        failed += status not in (200, 201, 409)
    print(f"done: {len(files) - failed}/{len(files)} uploaded")
    sys.exit(1 if failed else 0)

if __name__ == "__main__":
    main()
