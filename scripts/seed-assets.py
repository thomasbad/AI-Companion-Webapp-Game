#!/usr/bin/env python3
"""Batch direct-upload character assets to YOUR companion's D1 asset store.

Usage:
  COMPANION_URL=https://<worker>.<subdomain>.workers.dev \
  UPLOAD_TOKEN_FILE=~/.companion-upload-token \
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
import base64, json, os, re, sys, urllib.parse, urllib.request, urllib.error, uuid
from pathlib import Path

BASE = (os.environ.get("COMPANION_URL") or os.environ.get("SAYA_URL") or "").strip().rstrip("/")
TOKEN = os.environ.get("UPLOAD_TOKEN") or os.environ.get("SAYA_UPLOAD_TOKEN") or ""
if not TOKEN and os.environ.get("UPLOAD_TOKEN_FILE"):
    _tf = Path(os.environ["UPLOAD_TOKEN_FILE"]).expanduser()
    if _tf.is_file():
        TOKEN = _tf.read_text(encoding="utf-8").strip()
EXTS = {".webp", ".png", ".jpg", ".jpeg", ".mp4"}
CHUNK = 600_000  # base64 chars per request, under the 900k endpoint cap

if not BASE or not TOKEN:
    sys.exit("set COMPANION_URL and UPLOAD_TOKEN_FILE (path to a file containing your upload token; avoid inline UPLOAD_TOKEN in shell history)")
def _validate_base_url(base):
    # Clean exit on any malformed origin instead of a urllib traceback
    # (illegal port raises ValueError on .port access, bad hostnames
    # fail deep inside the request) -- and never send the token to a
    # host that merely looks like the intended one.
    import re as _re
    if (not base or any(ord(c) <= 32 or ord(c) == 127 for c in base)
            or "\\" in base):
        sys.exit("COMPANION_URL must be https://host[:port] with no whitespace, backslashes or control characters")
    u = urllib.parse.urlparse(base)
    try:
        port = u.port  # raises on out-of-range / illegal ports
    except ValueError:
        sys.exit("COMPANION_URL has an illegal port (must be 1-65535)")
    host = u.hostname or ""
    if u.scheme != "https" and host not in ("localhost", "127.0.0.1", "::1"):
        sys.exit("COMPANION_URL must be https:// (the upload token must not travel in plaintext)")
    if u.username or u.password or u.query or u.fragment or u.path not in ("", "/"):
        sys.exit("COMPANION_URL must be origin-only: https://host[:port] with no path, credentials, query or fragment")
    if port is not None and not (1 <= port <= 65535):
        sys.exit("COMPANION_URL has an illegal port (must be 1-65535)")
    if host in ("localhost", "127.0.0.1", "::1"):
        return
    labels = host.split(".")
    if (not host or len(host) > 253 or ".." in host
            or host.startswith((".", "-")) or host.endswith((".", "-"))
            or not _re.fullmatch(r"[A-Za-z0-9.-]+", host)
            or any(not label or label.startswith("-") or label.endswith("-")
                   or len(label) > 63 for label in labels)):
        sys.exit("COMPANION_URL has an invalid hostname: use https://host[:port] with a real DNS hostname")
_validate_base_url(BASE)
class _NoRedirect(urllib.request.HTTPRedirectHandler):
    # Never follow redirects with the upload token: a redirect could
    # send it to another origin. Fix COMPANION_URL instead.
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None
_OPENER = urllib.request.build_opener(_NoRedirect)

def served_path(path):
    # Do NOT resolve symlinks here: mapping follows the path as given,
    # so public/assets/hi/x.webp always serves at /assets/hi/x.webp.
    # (Symlinked files/dirs are rejected in main() instead of silently
    # uploading a target from outside the asset tree.)
    parts = Path(os.path.abspath(path)).parts
    # The public root is the "public" segment followed by "assets";
    # prefer the last such segment so a kit living under a folder named
    # public still maps correctly, while an asset subfolder literally
    # named public (public/assets/public/x.webp) is kept intact.
    candidates = [i for i in range(len(parts) - 1)
                  if parts[i] == "public" and parts[i + 1] == "assets"]
    if candidates:
        rel = Path(*parts[candidates[-1] + 1:])
        suf = ".jpg" if rel.suffix.lower() == ".jpeg" else rel.suffix.lower()
        return "/" + rel.with_suffix(suf).as_posix()
    if "public" in parts:
        idx = len(parts) - 1 - parts[::-1].index("public")
        rel = Path(*parts[idx + 1:])
        suf = ".jpg" if rel.suffix.lower() == ".jpeg" else rel.suffix.lower()
        return "/" + rel.with_suffix(suf).as_posix()
    name = path.name.lower()
    return "/assets/" + (name[:-5] + ".jpg" if name.endswith(".jpeg") else name)

def post(payload, endpoint="/api/asset-upload"):
    req = urllib.request.Request(
        BASE + endpoint,
        data=json.dumps(payload).encode(), method="POST",
        headers={"content-type": "application/json", "x-upload-token": TOKEN})
    try:
        with _OPENER.open(req, timeout=60) as r:
            return r.status, r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()
    except (urllib.error.URLError, TimeoutError, OSError) as e:
        return 0, f"network error: {e}"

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
    temp = f"{stem}.tmp-{uuid.uuid4().hex[:12]}.{ext}"
    for i, chunk in enumerate(chunks):
        status, text = post({"path": temp, "data": chunk,
                             "append": i > 0})
        if status != 200:
            post({"path": temp}, endpoint="/api/asset-delete")  # best-effort cleanup
            return target, status, text
    status, text = post({"path": target, "data": "", "rename_from": temp})
    if status != 200:
        post({"path": temp}, endpoint="/api/asset-delete")
        return target, status, text
    return target, 200, f"{path.stat().st_size} bytes, {len(chunks)} chunk(s) + rename"

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    files = []; skipped = 0
    for arg in sys.argv[1:]:
        p = Path(arg)
        if p.is_symlink():
            print(f"SKIP {arg}: symlinks are not uploaded (copy the real file into the asset tree first)")
            skipped += 1; continue
        if p.is_dir():
            for f in sorted(p.rglob("*")):
                if f.is_symlink():
                    if f.suffix.lower() in EXTS:
                        print(f"SKIP {f}: symlinks are not uploaded"); skipped += 1
                    continue
                # Reject files under a symlinked subdirectory too.
                rel_parts = f.relative_to(p).parts[:-1]
                if any((p.joinpath(*rel_parts[:i + 1])).is_symlink()
                       for i in range(len(rel_parts))):
                    if f.suffix.lower() in EXTS:
                        print(f"SKIP {f}: under a symlinked directory"); skipped += 1
                    continue
                if f.is_file() and f.suffix.lower() in EXTS:
                    files.append(f)
        elif p.is_file() and p.suffix.lower() in EXTS:
            files.append(p)
        else:
            print(f"SKIP {arg}: not a supported file/dir"); skipped += 1
    if not files:
        sys.exit("no supported asset files found")
    seen = {}
    for f in files:
        tgt = served_path(f)
        if tgt in seen:
            sys.exit(f"duplicate target {tgt}: {seen[tgt]} and {f} would overwrite each other; upload them separately")
        seen[tgt] = f
    failed = 0
    for f in files:
        target, status, text = upload(f)
        print(f"{target}: HTTP {status} {text[:120]}")
        failed += status != 200
    print(f"done: {len(files) - failed}/{len(files)} uploaded")
    sys.exit(1 if failed or skipped else 0)

if __name__ == "__main__":
    main()
