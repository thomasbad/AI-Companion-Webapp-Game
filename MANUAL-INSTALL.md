# Manual Installation Guide

[English](MANUAL-INSTALL.md) · [繁體中文](MANUAL-INSTALL.zh-TW.md)

This guide is for users who prefer to **install by hand, without an AI
agent**. It covers the complete steps, `config.json` settings, choosing a
chat-model provider (OpenRouter or another provider), and **the location,
file name and function of every media file**.

> Safety rule: every account, database and API key belongs to you.
> Passwords, one-time codes, card numbers and API keys are entered only on
> the provider's own pages or at `wrangler secret put` prompts — never in
> `config.json`, source code, or chat messages.

---

## 0. What you need

| Item | Purpose | Cost |
| --- | --- | --- |
| Cloudflare account | Workers (program) + D1 (database) | Free tier; US$0 at personal scale |
| Chat-model provider account | Chat replies (section 3; OpenRouter or another provider) | Depends on provider; OpenRouter has free models |
| Computer with Node.js LTS and Python 3 (Windows: `pip install tzdata pillow`; macOS/Linux: `pip install pillow` if using bust calibration. Shell examples are Bash — on Windows use WSL/Git Bash, or translate `VAR=value command` to PowerShell `$env:VAR='value'; command`) | Runs `configure.py`, bust calibration and Wrangler | Free |
| Character images (generated or drawn by you) | Main-screen character, expressions, poses, blinking, outfits | Depends on your image tool |
| Optional: selfie images / short videos | Daily selfie and weekly video media pool | Depends on your generation tool |
| Optional (Secret Lover mode): POV videos | Sex mode / recall gallery | Depends on your generation tool |

Install the tools:

```bash
node --version
python3 --version
npm install -g wrangler      # or use npx wrangler each time
wrangler login               # sign in to your Cloudflare account in the browser
```

Download this repository (GitHub page: Code → Download ZIP, or
`git clone`), unzip it, and work inside that directory. All paths below
start from the repository root.

## 1. Decide four things first

1. **Mode**: Emotional Support mode (`mode: "sfw"`; hides the toy
   buttons, sex mode and recall gallery) or Secret Lover mode
   (`mode: "nsfw"`; adults only).
2. **Expression + pose set**: yes (26 images per outfit) or no (2 images
   per outfit, the main image stands in for the rest). See section 6.
3. **Extra outfits**: how many beyond the default outfit, and which
   styles. Daily random outfits and the change-outfit button only switch
   among outfits you provide.
4. **Bust jiggle**: off by default. Turning it on requires calibrating
   the bust position on your own images (section 6.5); otherwise
   `configure.py` refuses to run. Breathing and blinking are unaffected.

## 2. Fill in config.json

```bash
cp config.example.json config.json
```

Fill it in with a text editor. Important fields:

| Field | Meaning |
| --- | --- |
| `companion_name` / `app_name` | Companion name / home-screen app name |
| `mode` | `"sfw"` (Emotional Support) or `"nsfw"` (Secret Lover) |
| `dialogue_language` / `lang_tag` | Dialogue language and BCP-47 tag, e.g. `en`, `ja`, `zh-Hant-TW` |
| `system_prompt` | Full character setup (identity, personality, relationship, forms of address, self-reference, content level, safe word, `*action*` rule). **It must end with the output-format rules**: reply first, last line `[emotion:X]` (X is neutral/happy/teasing/shy/jealous/submissive/sleepy); add a `[fact:short fact]` line for anything worth remembering long-term |
| `pin_text` | The five PIN-login lines, translated into your language; keep `{minutes}` / `{seconds}` in `lock_minutes` / `lock_seconds` |
| `ui_translations` | UI text map (original → your language). The template UI is Taiwan Traditional Chinese; leave `{}` for Taiwan Traditional Chinese, otherwise search the visible text in `public/index.html` and `public/app.js` and translate each string |
| `tap_lines` / `zone_lines` / `idle_lines` / `emotion_labels` | Tap, body-zone, idle self-talk and emotion-label lines; 4–8 of each is a good start |
| `selfie_captions` / `video_captions` | Caption text sent with delivered selfies / videos |
| `media_keywords (exact phrases — include pronoun variants such as "send me a picture")` | Words in your language that mean "send a selfie / send a video" |
| `outfits` | `["master"]` plus each extra outfit's slug (lowercase letters, digits, hyphens), e.g. `["master","outfit-01-maid"]`. **The first entry must be `master`** |
| `asset_plan` | `{"expressions_and_poses": true/false, "extra_outfits": count}` |
| `bust_jiggle_enabled` / `bust_centers` | Bust-jiggle switch and calibrated centers (section 6.5); use `false` and `{}` when off |
| `sex_mode_enabled` / `toy_buttons_enabled` | Secret Lover mode only, both opt-in (omitted/`false` = off); forced off in Emotional Support mode |
| `sex_labels` | Display names for the 22 sex modes in the recall gallery (slugs in section 6.4); `null` if unused |
| `toy_actions` | Right-side toy buttons (egg/wand/whip/mouth/finger); each value is `{"emotion":"teasing","impulse":1,"vibrate":[30],"lines":["...","...","..."]}`; `null` if unused |
| `daily_selfie_enabled` / `weekly_video_enabled` / `outfit_rotation_enabled` / `sfw_paid_fallback` | JSON booleans (`true`/`false`, not strings): daily selfie delivery, weekly video delivery, daily outfit rotation (defaults: selfie/video/rotation on, paid fallback off when omitted). Turning delivery off does not disable on-demand media requests in chat |
| `summary_prompt` / `memory_heading` / `summary_heading` / `old_summary_label` / `recent_label` / `user_label` / `key_limit_error` / `paid_cap_error` | Optional localisation strings for summaries, memory headings and paid-fallback errors; set them in your dialogue language (English defaults otherwise) |
| `timezone` / `selfie_time` / `video_days` | Time zone, selfie delivery time (e.g. `22:00`), video delivery weekdays (e.g. `"3,6"` = Wednesday, Saturday) |
| `worker_name` / `database_name` / `database_id` | Worker and D1 names; fill in `database_id` after creating D1 in section 4 |
| `region_country` / `region_subdivision` / `holiday_profiles` | **Required.** Ask the user their country/region (ISO alpha-2, e.g. `HK`, `MY`, `US`), state/province/city when holidays differ locally, and which cultural/religious observances to include or avoid — never infer religion. Packs: international, hk, tw, cn, sg, my, id, jp, kr, us, gb, ca, au, nz, in, islamic, christian After install, the region holiday table can be changed in Settings (region presets, optional international/Islamic/Christian packs, religious-holiday mode); the saved choice overrides these install defaults. |
| `religious_holiday_mode` / `custom_holidays` | `respectful` (default) / `celebrate` / `off`. Islamic holidays are greeted respectfully only: no sexualising/mocking, no food/drink/alcohol/pork/sex temptation while fasting in Ramadan, no religious-authority claims, moon-sighting may shift dates by a day. `custom_holidays` (max 100) covers unsupported places/local observances: `{title, month, day}` yearly or `{title, date:"YYYY-MM-DD"}`, plus optional `category`/`religion`/`lead_days`/`note` — from an official local calendar, never guessed |
| `personality` / `character_setting` / `self_names` / `address_names` | Companion-settings defaults (editable in Settings → Companion settings; saving asks to confirm, declining reverts). `self_names`/`address_names` accept 1–8 names each; multiple names are chosen contextually at random |
| `auto_anniversary_titles` | `{first_install, first_sex}` titles in the dialogue language. Anniversaries auto-detected from dialogue (first install, first intimate moment, explicit dates) appear in Settings → Anniversaries beside Memory, where they can be viewed/added/edited/deleted |
| Chat-model fields | See section 3 |

Note: `configure.py` is designed to run **once, on a fresh copy**. Run it
only after the config is filled in and the images (section 6) are ready.
To rename or change language, start again from a freshly unzipped copy;
do not re-run it on an already-configured copy.

**Privacy:** never push a configured copy to a public repository — it contains personalised lines and private character/adult assets. Use a private repo for backups.

## 3. Choose a chat-model provider (OpenRouter or another)

Both installation routes (AI agent or manual) may choose any provider.
The program supports:

- **`openrouter` (default if you do not know how to choose)**:
  daily Particle free -> Venice Uncensored free -> other free models ->
  paid Venice; intimate Venice free -> Nemotron Ultra free -> paid Venice
  -> Cydonia. Intimate affinity lasts 30 minutes unless you explicitly
  return to daily chat. Each attempt gets about 12 seconds, the whole
  reply about 35 seconds; HTTP 429 cools a model down for 10 minutes.
  Emotional Support mode filters uncensored models out entirely (so `sfw_paid_fallback` needs an SFW-safe paid model named in `fallback_models`; configure rejects it otherwise).
  Summaries are free-only; paid caps default to 10/day and 100/month.
  Set a low OpenRouter key limit such as US$1 to preserve credit.
  For Taiwan Traditional Chinese (`zh-TW`/`zh-Hant-TW`), the default
  also adds Taiwan style examples to the prompt, runs Particle at
  temperature 0.6, quality-gates drift/repetition/punctuation, rewrites
  a style-flagged free chat reply at most once per reply with Venice
  free (empty/refusal/too-long drafts and summaries are never
  rewritten; Secret
  Lover mode + OpenRouter only; skipped in Emotional Support mode, other
  providers, when the draft already came from Venice free, or during
  Venice cooldown/deadline reserve), and
  Taiwan-normalizes old
  assistant context and summaries with a mainland-to-Taiwan glossary.
- **`openai-compatible`**: any provider exposing an OpenAI-compatible
  `POST {base_url}/chat/completions` endpoint.

Set these in `config.json`:

| Field | Meaning |
| --- | --- |
| `chat_provider` | `"openrouter"` or `"openai-compatible"` |
| `chat_base_url` | Provider API base URL, **https**, without `/chat/completions` |
| `primary_models` | Main model list, comma-separated, tried in order (refusal/error moves to the next) |
| `nsfw_models` | Models tried first for explicit Secret Lover dialogue; may match the main list |
| `fallback_models` | Fallback model list, protected by the `paid_daily_cap` / `paid_monthly_cap` call limits. Daily chat uses only the first fallback; intimate chat tries `nsfw_models` then all fallbacks (primary list not tried) |
| `extra_nsfw_keywords` / `extra_refusal_phrases` | Secret Lover mode: dialogue-language explicit keywords and refusal phrases for backend routing. Refusal phrases must name the refused object (e.g. "explicit sexual content"), never a bare "can't help". Negation/daily-exit/continuation, on-demand-media negation and refusal-guard phrases themselves remain Cantonese/Mandarin/English only |
| `paid_daily_cap` / `paid_monthly_cap` | Daily / monthly call limits for fallback models |
| `chat_auth_header` / `chat_auth_prefix` | Default `authorization` + `Bearer `; change only if your provider needs another header (e.g. `api-key`, no prefix) |
| `chat_extra_headers` | Optional non-secret extra headers object, e.g. a version header; never put keys here |

The API key itself **never goes in config**; it is set in section 5 as the
secret `CHAT_API_KEY` (the legacy `OPENROUTER_API_KEY` still works).

Common provider base URLs (check the provider's docs for model names
available on your account):

| Provider | `chat_provider` | `chat_base_url` |
| --- | --- | --- |
| OpenRouter | `openrouter` | `https://openrouter.ai/api/v1` |
| OpenAI | `openai-compatible` | `https://api.openai.com/v1` |
| Groq | `openai-compatible` | `https://api.groq.com/openai/v1` |
| DeepSeek | `openai-compatible` | `https://api.deepseek.com/v1` |
| Together AI | `openai-compatible` | `https://api.together.xyz/v1` |
| Mistral AI | `openai-compatible` | `https://api.mistral.ai/v1` |
| xAI | `openai-compatible` | `https://api.x.ai/v1` |
| Google Gemini (OpenAI-compatible endpoint) | `openai-compatible` | `https://generativelanguage.googleapis.com/v1beta/openai` |
| Self-hosted gateway / proxy | `openai-compatible` | Your https gateway URL (the Worker runs in the cloud, so `localhost` is unreachable; use a public https endpoint or tunnel) |

Notes:

- Providers with only a proprietary API and no OpenAI-compatible
  `/chat/completions` endpoint have no built-in adapter in this kit and
  cannot be entered directly.
- If the primary model is a paid model, every chat reply (including
  summaries and magic-wand continuations) is billed; the call caps only
  protect fallback models. Also set a spending limit on the key in the
  provider's dashboard.
- Secret Lover mode needs models whose terms allow adult content and
  that do not refuse explicit dialogue. If a provider refuses, the
  program tries the next model in the list and only errors when all fail.
- Replies must follow the `system_prompt` `[emotion:X]` / `[fact:...]`
  format; very weak models make expression switching and long-term
  memory unreliable.
- Legacy fields `free_models` / `nsfw_free_models` / `fallback_model` /
  `fallback_model_2` still work; new fields take precedence when present.

## 4. Create the database

```bash
wrangler d1 create ai-companion
```

Note the `database_id` in the output and put it in `config.json` as
`database_id` (if you use a different name, the command and the config
must agree). Then apply the schema:

```bash
wrangler d1 execute ai-companion --remote --file=./schema.sql
```

## 5. Run configure, set secrets, deploy

Finish the images in section 6 and place them first (or direct-upload
them after deploying), then:

```bash
python3 scripts/configure.py
node --check public/app.js
node --check public/sw.js
node --check src/index.js
node --check src/character.js
```

Set the four secrets (run each command and type/paste the value at the
prompt yourself):

```bash
wrangler secret put CHAT_API_KEY     # your chat-model provider API key
wrangler secret put APP_PIN          # your chosen PIN (4–8 digits or longer recommended)
wrangler secret put SESSION_SECRET   # long random string, e.g. openssl rand -hex 32
wrangler secret put UPLOAD_TOKEN     # long random string, for media direct upload
wrangler deploy
```

On a brand-new Worker the first `wrangler secret put` may ask whether to
create the Worker — answer yes; `wrangler deploy` then replaces the
placeholder. Deploying prints your URL:
`https://<worker_name>.<your-subdomain>.workers.dev`.

## 6. Media files: location, name and function

### 6.0 Two ways to place files (either, or mixed)

1. **Place files before deploying**: put each file at its "local
   location" in the tables, then `wrangler deploy`. Paths under
   `public/` are the web paths, e.g. `public/assets/hi/master.webp` →
   `/assets/hi/master.webp`.
2. **Batch direct-upload to D1 after deploying**: keep the same
   directory layout, then run

   ```bash
   COMPANION_URL=https://<your-url> UPLOAD_TOKEN_FILE=~/.companion-upload-token \
     python3 scripts/seed-assets.py public/assets/hi \
       public/assets/bedroom-bg.webp public/assets/icon-192.png \
       public/assets/icon-512.png public/assets/apple-touch-icon.png
   # add public/assets/sex if you have sex-mode videos
   ```

   Files go direct to the token-protected `/api/asset-upload` with a
   per-file result (large files chunk to a temp path then atomically
   rename); re-running is safe. D1-seeded assets take precedence over
   stale static copies under `public/assets/`.

Common specs: portrait character images, 832×1216 or higher recommended
(hi-res about 1664×2432), WebP quality about 80. Keep the same
composition, background, identity and outfit across variants; change only
expression / pose / eyes open-closed. Check every generated image: count
arms, hands, legs and feet and their connections; regenerate anything
with extra hands, missing limbs or deformed fingers. Asset upload only
accepts WebP/PNG/JPG/MP4 whose content matches the extension, at most
about 1,000,000 base64 characters (about 750KB) each — compress first.

Private assets under `public/assets/` are still login-protected: configure.py routes `/assets/*` through the Worker first (only the login portrait, background and icons are public).

### 6.1 Required files

| Local location | Function |
| --- | --- |
| `public/assets/hi/master.webp` | Default-outfit main image: main-screen character, login-page portrait and background, fallback when a variant is missing |
| `public/assets/hi/master-closed.webp` | Main image with eyes closed: cross-faded in (face ellipse only) when the main image blinks |
| `public/assets/bedroom-bg.webp` | Scene background behind the character (portrait, about 900×1950 recommended) |
| `public/assets/icon-192.png` | Home-screen / PWA icon, 192×192 |
| `public/assets/icon-512.png` | Home-screen / PWA icon, 512×512 (any + maskable) |
| `public/assets/apple-touch-icon.png` | iPhone home-screen icon, 180×180 |

Except for the main image, background and icons, every `/assets/` file
requires login to read.

### 6.2 Expressions and poses (default outfit)

With the expression + pose set enabled, every image needs its own
closed-eye version (edit that image's eyes closed; never reuse the main
image's closed version, or blinking will shift):

| File (under `public/assets/hi/`) | Function |
| --- | --- |
| `expr-happy.webp` / `expr-happy-closed.webp` | Happy emotion |
| `expr-teasing.webp` / `expr-teasing-closed.webp` | Teasing emotion, body-tap reaction |
| `expr-shy.webp` / `expr-shy-closed.webp` | Shy emotion, face-tap reaction |
| `expr-pout.webp` / `expr-pout-closed.webp` | Pout / jealous emotion |
| `expr-love.webp` / `expr-love-closed.webp` | Love / submissive emotion, hug |
| `expr-sleepy.webp` / `expr-sleepy-closed.webp` | Sleepy emotion, late-night idle |
| `pose-lean.webp` / `pose-lean-closed.webp` | Leaning-in pose (listening, typing) |
| `pose-hair.webp` / `pose-hair-closed.webp` | Hair-play pose |
| `pose-kneel.webp` / `pose-kneel-closed.webp` | Kneeling pose |
| `pose-side.webp` / `pose-side-closed.webp` | Side pose |
| `pose-lie.webp` / `pose-lie-closed.webp` | Lying pose |
| `pose-stretch.webp` / `pose-stretch-closed.webp` | Stretching pose |

Together with the main image and its closed version that is **26
images**. Without the set, copy `master.webp` to every open-eye name
above and `master-closed.webp` to every `-closed` name, so nothing
404s; expression/pose switches then show the same image, with blinking
still animated.

### 6.3 Extra outfits

Each slug in `config.json`'s `outfits` (e.g. `outfit-01-maid`) maps to a
full file set, all under `public/assets/hi/`:

| File pattern | Function |
| --- | --- |
| `<slug>.webp` / `<slug>-closed.webp` | That outfit's main image and closed-eye version (daily random outfit, change-outfit button) |
| `<slug>-expr-happy.webp` (+`-closed`), etc. — six expressions | That outfit's expression switching |
| `<slug>-pose-lean.webp` (+`-closed`), etc. — six poses | That outfit's pose switching |

So each extra outfit is 26 images with the set enabled. Without the set,
each outfit needs only its main + closed images (2), with the remaining
names copied from them. Slugs must match `outfits` exactly, or outfit
changes and blinking will not find their images.

### 6.4 Sex-mode videos (Secret Lover mode only, optional)

Place them in `public/assets/sex/` as MP4 (H.264 or HEVC, faststart,
correct aspect ratio), about 5 seconds each, seamlessly looping,
compressed to about 700KB or less. The slugs are fixed: the program
switches clips by dialogue/action keywords, and the recall gallery lists
the same set (display names come from `sex_labels`):

| File (under `public/assets/sex/`) | Mode |
| --- | --- |
| `handjob.mp4` | Handjob |
| `handjob-glans-lick.mp4` | Handjob + glans licking |
| `glans-lick.mp4` | Glans licking |
| `blowjob.mp4` | Blowjob |
| `deepthroat.mp4` | Deepthroat |
| `oral-ejaculation.mp4` | Oral ejaculation |
| `facial.mp4` | Facial |
| `face-slap.mp4` | Kneeling face slap |
| `ball-sucking.mp4` | Ball sucking |
| `missionary-before.mp4` | Missionary, not inserted |
| `missionary-thrust.mp4` | Missionary thrusting |
| `missionary-creampie.mp4` | Missionary creampie |
| `missionary-pullout-ejaculation.mp4` | Missionary pull-out ejaculation |
| `doggy-before.mp4` | Doggy style, not inserted |
| `doggy-thrust.mp4` | Doggy-style thrusting |
| `doggy-creampie.mp4` | Doggy-style creampie |
| `doggy-pullout-ejaculation.mp4` | Doggy-style pull-out ejaculation |
| `paizuri.mp4` | Paizuri (titjob) |
| `paizuri-ejaculation.mp4` | Paizuri ejaculation |
| `paizuri-glans-lick.mp4` | Paizuri + glans licking |
| `paizuri-blowjob.mp4` | Paizuri + blowjob |
| `paizuri-oral-ejaculation.mp4` | Paizuri oral ejaculation |

If sex mode is off, set `sex_mode_enabled` to `false` and provide no
videos; Emotional Support mode hides sex mode and the recall gallery
automatically. A missing clip only makes that one mode unplayable; chat
is unaffected.

### 6.5 Bust-jiggle calibration (only when enabling bust jiggle)

```bash
python3 scripts/calibrate-bust.py grid public/assets/hi/*.webp
```

View each generated grid image and read off the left/right bust centers
`[Lx, Ly, Rx, Ry]` (0–1 image coordinates) for every image. Write them
into `config.json`'s `bust_centers`, keyed by file name without
extension, e.g. `master`, `expr-happy`, `pose-side`,
`outfit-01-maid-pose-lean`. Poses and outfits move the bust, so calibrate
every image; never apply the main image's centers to all of them. Then
verify:

```bash
python3 scripts/calibrate-bust.py check config.json public/assets/hi
```

Check that the cross markers sit on the bust centers and the ellipses
cover only the bust (not arms, waist or background). Run
`configure.py` only after everything passes.

Blink calibration: eyes are assumed to sit near (0.451, 0.167). If the
face shifts when blinking, measure each variant's eye center and edit
the matching `BLINK_EYE_DATA` / `BLINK_CAL_DATA` rows in
`public/app.js` (format in the comment above those constants), then
redeploy and test on your phone.

### 6.6 Selfie / video media pool (daily selfie, weekly videos)

The media pool is separate from character assets: files do **not** go in
`public/assets/`; they are uploaded to the database media pool, delivered
once and then marked used, never delivered twice. Target stock: 12
selfies, 5 videos. Each item must be under 700KB (portrait WebP selfies
and about-5-second MP4 videos recommended).

```bash
COMPANION_URL=https://<your-url> UPLOAD_TOKEN_FILE=~/.companion-upload-token \
  python3 scripts/seed-pool.py selfie selfie-01.webp selfie-02.webp
COMPANION_URL=https://<your-url> UPLOAD_TOKEN_FILE=~/.companion-upload-token \
  python3 scripts/seed-pool.py video clip-01.mp4 clip-02.mp4
```

Optional: put a `manifest.json` beside the files tagging variety, so
consecutive deliveries do not feel repetitive:

```json
[{"name": "selfie-01.webp",
  "variety": {"outfit": "maid", "scene": "bedroom", "action": "blow-kiss"}}]
```

Delivery timing is controlled by `selfie_time` / `video_days` (an hourly
schedule checks and delivers when due; opening the app also catches up).
When stock runs out, no fake media is sent — top the pool up regularly.

## 7. Verify and add to home screen

1. Open the deployed URL on your phone → PIN login → character,
   breathing and blinking look right.
2. Send a message: reply language, name and forms of address are
   correct; try the magic-wand button to continue the conversation.
3. Tap the character (expression / pose / bust jiggle), change outfit,
   open chat history and the memory drawer.
4. Secret Lover mode: toy buttons, sex mode, recall gallery.
5. Add to home screen: iPhone Safari Share → Add to Home Screen;
   Android Chrome menu → Install app. Delete any old shortcut first, or
   the name and icon will not update.
6. If the screen looks unchanged after an update, fully close the
   home-screen shortcut and reopen it (clears the old cache).

## 8. Troubleshooting

| Symptom | Check |
| --- | --- |
| Blank character / image 404 after login | File names and locations match section 6 exactly; files placed before deploy or direct-uploaded to D1; `outfits` slugs match |
| No chat reply | `CHAT_API_KEY` secret is set; `chat_base_url` is https with no `/chat/completions` suffix; model names exist on your provider account; provider balance / key limit; check `/api/debug-log` after logging in |
| Provider replies but expressions never switch | Model follows the `[emotion:X]` format; use a stronger model or stress the format in `system_prompt` |
| Explicit dialogue is refused | Provider/model terms; put a model that allows adult content first in `nsfw_models` |
| Blinking shifts the face | Every variant uses its own closed-eye version; calibrate `BLINK_EYE_DATA` if needed |
| Bust jiggle in the wrong place | Recalibrate `bust_centers` per image (section 6.5); do not just raise the amplitude |
| PIN locked out | Wait for the countdown (repeated failures lengthen it); already-signed-in devices are unaffected. Note the tradeoff: besides per-IP limits there is a global lock bucket, so an attacker guessing from many IPs can temporarily lock everyone (including you) out of PIN login — this is deliberate, because a short PIN has too few combinations to rely on per-IP limits alone. Changing `APP_PIN` (wrangler secret put) immediately revokes all existing sessions on every device |
| Selfie / video not delivered | Media-pool stock, delivery time/weekdays, time-zone setting |

## 9. Updating to a new version later

Upgrades are in-place — never reinstall over the top. First export your
data JSON from inside the app as a backup (the import button in Settings
accepts that same file back and merges it with deduplication; media pool
files are not part of the export), keep your existing
`config.json` and configured code, reuse the same Worker, D1, secrets and
assets, and apply only the new code plus additive database changes.
Conversation history, long-term memory, media pool and PIN all survive.
If a new feature needs new images/videos, add them at the section 6
locations or direct-upload them; if you do not add them, disable that
feature instead of leaving missing-media errors.
