#!/usr/bin/env python3
"""Apply config.json to this template. Run ONCE on a fresh copy:
   cp config.example.json config.json   # agent fills it from the questionnaire
   python3 scripts/configure.py
Re-running with a changed name/language is not supported; start from a fresh
unzip instead. No secrets belong in config.json."""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
cfg_path = ROOT / "config.json"
if not cfg_path.exists():
    sys.exit("config.json not found - copy config.example.json and fill it first")
cfg = json.loads(cfg_path.read_text(encoding="utf-8"))

mode = str(cfg.get("mode", "sfw")).lower()
assert mode in ("sfw", "nsfw"), "mode must be 'sfw' or 'nsfw'"
if mode == "sfw":
    # SFW mode: adult features off and hidden (toy buttons, sex mode, recall)
    cfg["sex_mode_enabled"] = False
    cfg["toy_buttons_enabled"] = False
    cfg["toy_actions"] = None
    cfg["sex_labels"] = None
# ---- chat provider: OpenRouter (default) or any OpenAI-compatible API
chat_provider = str(cfg.get("chat_provider", "openrouter")).lower()
assert chat_provider in ("openrouter", "openai-compatible"), \
    "chat_provider must be 'openrouter' or 'openai-compatible'"
chat_base_url = str(cfg.get("chat_base_url") or
                    ("https://openrouter.ai/api/v1" if chat_provider == "openrouter" else "")).rstrip("/")
assert chat_base_url.startswith("https://"), \
    "chat_base_url must be an https:// OpenAI-compatible base URL (no trailing /chat/completions)"
_primary_cfg = cfg.get("primary_models") or cfg.get("free_models")
if chat_provider == "openai-compatible":
    assert _primary_cfg and str(_primary_cfg).strip(), \
        "primary_models required for openai-compatible provider (OpenRouter defaults do not apply)"
primary_models = _primary_cfg or \
    "particle-ai/particle-1:free,openrouter/free,google/gemma-4-26b-a4b-it:free,z-ai/glm-5.3:free,nvidia/nemotron-3.5-lightning:free"
nsfw_models = cfg.get("nsfw_models") or cfg.get("nsfw_free_models") or primary_models
if cfg.get("fallback_models") is not None:
    fallback_models = str(cfg["fallback_models"])  # explicit "" = no paid fallback
elif chat_provider == "openai-compatible":
    fallback_models = ",".join(filter(None, [cfg.get("fallback_model"), cfg.get("fallback_model_2")]))
else:
    fallback_models = ",".join(filter(None, [
        cfg.get("fallback_model", "cognitivecomputations/dolphin-mistral-24b-venice-edition"),
        cfg.get("fallback_model_2", "thedrummer/cydonia-24b-v4.1")]))
assert primary_models.strip(), "primary_models must list at least one model"
if chat_provider == "openai-compatible":
    _or_defaults = ("cognitivecomputations/dolphin-mistral-24b-venice-edition", "thedrummer/cydonia-24b-v4.1")
    for _label, _models in (("primary_models", primary_models), ("nsfw_models", nsfw_models),
                            ("fallback_models", fallback_models)):
        assert ":free" not in _models and "openrouter/" not in _models and \
            not any(d in _models for d in _or_defaults), \
            f"{_label} still contains OpenRouter model ids; set models for your provider (or fallback_models to \"\" for none)"
chat_extra_headers = cfg.get("chat_extra_headers") or {}
assert isinstance(chat_extra_headers, dict), "chat_extra_headers must be an object"

# Fail before mutating any template file if key fields are still placeholders.
assert cfg.get("database_id") and "REPLACE" not in str(cfg["database_id"]), \
    "database_id missing: create the D1 database first and put its id in config.json"
assert cfg.get("system_prompt") and not str(cfg["system_prompt"]).startswith("REPLACE"), \
    "system_prompt missing: write the full character prompt in config.json first"
for _k in ("worker_name", "database_name"):
    assert re.fullmatch(r"[a-z0-9][a-z0-9-]*", str(cfg.get(_k, "ai-companion"))), f"bad {_k}: use lowercase letters, digits and hyphens"
if cfg.get("bust_jiggle_enabled"):
    _centers = cfg.get("bust_centers") or {}
    assert _centers.get("master"), "bust_jiggle_enabled requires calibrated bust_centers.master (AGENT-INSTALL.md Step 6)"
    for _key, _vals in _centers.items():
        assert isinstance(_vals, list) and len(_vals) == 4 and all(isinstance(v,(int,float)) and 0 <= v <= 1 for v in _vals), f"bad bust center {_key}: {_vals}"
if (ROOT / "src/character.js").exists() or "__COMPANION_NAME__" not in (ROOT / "public/app.js").read_text(encoding="utf-8"):
    raise SystemExit("configure.py has already run on this copy: start from a fresh unzip/clone and re-apply config.json (see upgrade guide)")

name = cfg["companion_name"]
app_name = cfg.get("app_name") or name
outfits = cfg.get("outfits") or ["master"]
assert outfits[0] == "master", "outfits[0] must be 'master'"
for o in outfits:
    assert re.fullmatch(r"[a-z0-9-]+", o), f"bad outfit slug: {o}"

def patch(rel, fn):
    p = ROOT / rel
    t = p.read_text(encoding="utf-8")
    p.write_text(fn(t), encoding="utf-8")

def js(v):
    return json.dumps(v, ensure_ascii=False)

# ---- PIN page text: auto-translated by the installing agent into the
# user's language system (script/variant included); see AGENT-INSTALL.md.
PIN_DEFAULTS = {
    "prompt": "主人，入 PIN 先入得嚟㗎。",
    "button": "入去陪我",
    "wrong": "PIN 唔啱，再試下啦。",
    "lock_minutes": "試太多次啦，約 {minutes} 分鐘後再試。",
    "lock_seconds": "試太多次啦，{seconds} 秒後再試。",
}
pin_text = {**PIN_DEFAULTS, **(cfg.get("pin_text") or {})}
_lang = str(cfg.get("dialogue_language", "")).lower()
if not cfg.get("pin_text") and not any(k in _lang for k in ("cantonese", "粵", "廣東", "广东")):
    raise SystemExit("pin_text missing: translate the PIN page into the user's language system first (AGENT-INSTALL.md Step 3)")
def pin_replace(t, js_strings=False):
    # app.js placeholders sit inside double-quoted JS strings: escape them.
    # index.html placeholders are HTML text / attribute: HTML-escape them.
    esc = (lambda v: json.dumps(str(v), ensure_ascii=False)[1:-1]) if js_strings \
        else (lambda v: html.escape(str(v), quote=True))
    return (t.replace("__PIN_PROMPT__", esc(pin_text["prompt"]))
             .replace("__PIN_BUTTON__", esc(pin_text["button"]))
             .replace("__PIN_WRONG__", esc(pin_text["wrong"]))
             .replace("__PIN_LOCK_MINUTES__", esc(pin_text["lock_minutes"]))
             .replace("__PIN_LOCK_SECONDS__", esc(pin_text["lock_seconds"]))
             .replace("__LANG_TAG__", html.escape(str(cfg.get("lang_tag", "en")), quote=True)))

# ---- src/character.js : generated from config (agent writes the prompt in
# the user's dialogue language; see AGENT-INSTALL.md step 3)
(ROOT / "src/character.js").write_text(
    "// Character card generated by scripts/configure.py from config.json.\n"
    'export const EMOTIONS = ["neutral","happy","teasing","shy","jealous","submissive","sleepy"];\n'
    f"export const CHARACTER_SYSTEM_PROMPT = {js(cfg['system_prompt'])};\n"
    f"export const SELFIE_CAPTIONS = {js(cfg['selfie_captions'])};\n"
    f"export const VIDEO_CAPTIONS = {js(cfg['video_captions'])};\n"
    "export function pickCaption(list, seedText) {\n"
    "  let h = 0;\n"
    '  for (const ch of String(seedText || "")) h = (h * 31 + ch.codePointAt(0)) >>> 0;\n'
    "  return list[h % list.length];\n}\n", encoding="utf-8")

# ---- src/static.js : empty (wrangler assets binding serves public/)
(ROOT / "src/static.js").write_text(
    "// Empty in the share kit: wrangler's [assets] binding serves public/.\n"
    "export const STATIC_FILES = {};\n", encoding="utf-8")

# ---- src/index.js
def fix_index(t):
    t = t.replace('"Asia/Hong_Kong"', js(cfg.get("timezone", "Asia/Hong_Kong")))
    t = t.replace("companion_session", "companion_session")
    t = t.replace('"__APP_NAME__"', js(app_name))
    t = t.replace("companion-export.json", "companion-export.json")
    t = t.replace("__COMPANION_NAME__", name).replace("__APP_NAME__", app_name)
    # drop the Cantonese-specific self-reference rewrite
    t = re.sub(r"\n  // Companion's self-reference.*?\n  text = text\.replaceAll.*?\n", "\n", t, flags=re.S)
    t = t.replace('.replaceAll("人家", "人哋")', "")
    t = t.replace('text || raw.trim().replaceAll("人家", "人哋")', "text || raw.trim()")
    # summary prompt + labels in the dialogue language (agent may refine)
    t = t.replace("你係對話摘要助手。用繁體中文將對話濃縮成300字內摘要，保留重要事實、情感狀態、承諾同未完話題。只輸出摘要，唔好加任何標籤。",
                  cfg.get("summary_prompt",
                          f"You are a conversation summariser. Summarise in {cfg.get('dialogue_language','the user language')} within 300 words, keeping facts, feelings, promises and open threads. Output only the summary."))
    t = t.replace("【你記得關於佢嘅事】", cfg.get("memory_heading", "[What you remember about them]"))
    t = t.replace("【之前對話摘要】", cfg.get("summary_heading", "[Earlier conversation summary]"))
    t = t.replace("舊摘要：", cfg.get("old_summary_label", "Old summary:"))
    t = t.replace("最近對話：", cfg.get("recent_label", "Recent conversation:"))
    t = t.replace('"用戶"', js(cfg.get("user_label", "User")))
    # on-demand media keywords: keep English + add user's words from config
    extra = cfg.get("media_keywords", {})
    if extra.get("video"):
        t = t.replace("/(自拍片|傳片|拍片|video)/i", "/(" + "|".join(extra["video"] + ["video"]) + ")/i")
    if extra.get("selfie"):
        t = t.replace("/(自拍|傳相|影相|selfie|photo)/i", "/(" + "|".join(extra["selfie"] + ["selfie", "photo"]) + ")/i")
    t = t.replace("// Companion AI companion MVP", "// AI companion (share kit)")
    return t
patch("src/index.js", fix_index)

# ---- public/app.js
def fix_app(t):
    t = re.sub(r"const OUTFIT_NAMES = \[.*?\];",
               lambda _: f"const OUTFIT_NAMES = {js(outfits)};", t, flags=re.S)
    # blink tables: one default row per outfit (agent calibrates, step 6)
    cal_row = ",".join(["225,-10,2,0"] * 13)
    eye_row = ",".join(["4510,1670,400"] * 13)
    t = re.sub(r'const BLINK_CAL_DATA =\n(?:".*?"\+?\n?)+;',
               lambda _: f'const BLINK_CAL_DATA = {js(";".join([cal_row]*len(outfits)))};', t)
    t = re.sub(r'const BLINK_EYE_DATA =\n(?:".*?"\+?\n?)+;',
               lambda _: f'const BLINK_EYE_DATA = {js(";".join([eye_row]*len(outfits)))};', t)
    t = t
    t = t
    t = t
    t = t
    t = re.sub(r"const TAP_LINES = \[.*?\];",
               lambda _: f"const TAP_LINES = {js(cfg['tap_lines'])};", t, flags=re.S)
    t = re.sub(r"const ZONE_LINES = \{.*?\};",
               lambda _: f"const ZONE_LINES = {js(cfg['zone_lines'])};", t, flags=re.S)
    t = re.sub(r"const IDLE_LINES = \[.*?\];",
               lambda _: f"const IDLE_LINES = {js(cfg['idle_lines'])};", t, flags=re.S)
    if cfg.get("emotion_labels"):
        t = re.sub(r"const EMOTION_LABELS = \{.*?\};",
                   lambda _: f"const EMOTION_LABELS = {js(cfg['emotion_labels'])};", t, flags=re.S)
    if mode == "sfw" or not cfg.get("toy_buttons_enabled", True):
        i = t.index("const TOY_ACTIONS"); j = t.index("{", i); depth = 0; k = j
        while True:
            if t[k] == "{": depth += 1
            elif t[k] == "}":
                depth -= 1
                if depth == 0: break
            k += 1
        t = t[:j] + "{}" + t[k+1:]
    elif cfg.get("toy_actions"):
        # TOY_LINES block: replace whole object literal by brace matching
        i = t.index("const TOY_ACTIONS")
        j = t.index("{", i); depth = 0; k = j
        while True:
            if t[k] == "{": depth += 1
            elif t[k] == "}":
                depth -= 1
                if depth == 0: break
            k += 1
        t = t[:j] + js(cfg["toy_actions"]) + t[k+1:]
    if cfg.get("bust_jiggle_enabled"):
        centers = cfg.get("bust_centers") or {}
        assert centers.get("master"), "bust_jiggle_enabled requires calibrated bust_centers.master (AGENT-INSTALL.md Step 6)"
        for key, vals in centers.items():
            assert isinstance(vals, list) and len(vals) == 4 and all(isinstance(v,(int,float)) and 0 <= v <= 1 for v in vals), f"bad bust center {key}: {vals}"
        t = t.replace("const BUST_JIGGLE_ENABLED = false;", "const BUST_JIGGLE_ENABLED = true;")
        t = re.sub(r"const BUST_CENTERS = \{.*?\};", lambda _: f"const BUST_CENTERS = {js(centers)};", t, flags=re.S)
    if mode == "sfw":
        t = t.replace("const ADULT_MODE = true;", "const ADULT_MODE = false;")
    if not cfg.get("sex_mode_enabled"):
        t = re.sub(r"const SEX_MODES=\[.*?\];", "const SEX_MODES=[];", t, flags=re.S)
        t = re.sub(r"const SEX_LABELS=\{.*?\};", "const SEX_LABELS={};", t, flags=re.S)
    elif cfg.get("sex_labels"):
        t = re.sub(r"const SEX_LABELS=\{.*?\};",
                   lambda _: f"const SEX_LABELS={js(cfg['sex_labels'])};", t, flags=re.S)
    t = t.replace("__COMPANION_NAME__", name).replace("__APP_NAME__", app_name)
    for src, dst in (cfg.get("ui_translations") or {}).items():
        t = t.replace(src, dst)
    return pin_replace(t, js_strings=True)
patch("public/app.js", fix_app)

# ---- public/index.html / sw.js
def fix_html(t):
    t = t.replace("__APP_NAME__", app_name).replace("__COMPANION_NAME__", name)
    t = t
    t = re.sub(r"<script>try\{Object\.keys\(localStorage\).*?</script>\n", "", t)
    if not cfg.get("sex_mode_enabled"):
        t = t.replace('id="recall-btn"', 'id="recall-btn" style="display:none"')
        t = t.replace('id="recall-gallery"', 'id="recall-gallery" style="display:none"')
        t = t.replace('id="sex-video"', 'id="sex-video" style="display:none"')
        t = t.replace('id="sex-exit"', 'id="sex-exit" style="display:none"')
        t = t.replace('id="sex-chat-toggle"', 'id="sex-chat-toggle" style="display:none"')
    if not cfg.get("toy_buttons_enabled", True):
        t = t.replace('id="toy-bar"', 'id="toy-bar" style="display:none"')
    if len(outfits) < 2:
        t = t.replace('id="outfit-btn"', 'id="outfit-btn" style="display:none"')
    for src, dst in (cfg.get("ui_translations") or {}).items():
        t = t.replace(src, dst)
    return pin_replace(t)
patch("public/index.html", fix_html)
# Keep the kit shell cache version: resetting it would defeat upgrade cache-busting.

# ---- manifest + wrangler
(ROOT / "public/manifest.webmanifest").write_text(json.dumps({
    "name": app_name, "short_name": app_name, "description": app_name,
    "lang": cfg.get("lang_tag", "en"), "start_url": "/", "scope": "/",
    "display": "standalone", "orientation": "portrait",
    "background_color": "#232327", "theme_color": "#232327",
    "icons": [
        {"src": "/assets/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "/assets/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "/assets/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]},
    ensure_ascii=False), encoding="utf-8")

worker = cfg.get("worker_name", "ai-companion")
db = cfg.get("database_name", "ai-companion")
(ROOT / "wrangler.toml").write_text(f'''# AI companion - Cloudflare Worker (your own account; see AGENT-INSTALL.md)
name = "{worker}"
main = "src/index.js"
compatibility_date = "2025-12-01"
workers_dev = true

[assets]
directory = "./public"
binding = "ASSETS"
run_worker_first = ["/api/*", "/assets/*"]

[triggers]
crons = ["0 * * * *"]

[[d1_databases]]
binding = "DB"
database_name = "{db}"
database_id = "{cfg.get('database_id', 'REPLACE_WITH_YOUR_D1_DATABASE_ID')}"

# Secrets (wrangler secret put): CHAT_API_KEY (your chat provider key;
# OPENROUTER_API_KEY also accepted), APP_PIN, SESSION_SECRET, UPLOAD_TOKEN.
# Never put secret values in this file.
[vars]
CONTENT_MODE = {json.dumps(mode)}
CHAT_PROVIDER = {json.dumps(chat_provider)}
CHAT_BASE_URL = {json.dumps(chat_base_url)}
PRIMARY_MODELS = {json.dumps(primary_models)}
NSFW_MODELS = {json.dumps(nsfw_models)}
FALLBACK_MODELS = {json.dumps(fallback_models)}
CHAT_AUTH_HEADER = {json.dumps(cfg.get('chat_auth_header', 'authorization'))}
CHAT_AUTH_PREFIX = {json.dumps(cfg.get('chat_auth_prefix', 'Bearer '))}
CHAT_EXTRA_HEADERS = {json.dumps(json.dumps(chat_extra_headers, ensure_ascii=False))}
FREE_MODELS = {json.dumps(primary_models)}
NSFW_FREE_MODELS = {json.dumps(nsfw_models)}
FALLBACK_MODEL = {json.dumps(fallback_models.split(',')[0])}
FALLBACK_MODEL_2 = {json.dumps(fallback_models.split(',')[1] if ',' in fallback_models else '')}
PAID_DAILY_CAP = "{cfg.get('paid_daily_cap', 50)}"
PAID_MONTHLY_CAP = "{cfg.get('paid_monthly_cap', 500)}"
SELFIE_TIME = {json.dumps(cfg.get('selfie_time', '22:00'))}
VIDEO_DAYS = {json.dumps(cfg.get('video_days', '3,6'))}
''', encoding="utf-8")

print(f"Configured '{name}' ({app_name}), mode={mode}, outfits={outfits}, "
      f"sex_mode={bool(cfg.get('sex_mode_enabled'))}. Next: AGENT-INSTALL.md step 6 (assets) then deploy.")
