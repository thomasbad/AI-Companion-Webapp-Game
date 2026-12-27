<p align="center">
  <img src="sample/banner.svg" alt="AI Companion Webapp Game — your private AI companion, in your language" width="100%">
</p>

# AI Companion Kit — your own private AI companion web app

[English](#english) · [中文](#中文) · [For AI agents](#for-ai-agents--給-ai-agent-的指引)

## English

A phone-first, private AI-companion web app (PWA) that you install on
**your own** Cloudflare account and a chat-model provider you choose
(OpenRouter by default, or any OpenAI-compatible provider). Your companion — name, personality, appearance, language — is
created fresh from your answers, guided by your own AI agent.

**Your companion, your language, your style** — a few Emotional Support
mode examples of what the app looks like on your phone:

<p align="center">
  <img src="sample/sample-korean.svg" alt="Korean interface — handsome Korean-style companion" width="32%">
  <img src="sample/sample-english.svg" alt="English interface — fluffy alpaca companion" width="32%">
  <img src="sample/sample-japanese.svg" alt="Japanese interface — gentle kindergarten-teacher companion" width="32%">
</p>
<p align="center">
  <em>Korean · English · Japanese — name, personality, appearance and
  language are all yours to choose.</em>
</p>

<p align="center">
  <img src="sample/demo-anim.svg" alt="Animated demo — companion outfit changes, breathing and reactions on the phone interface" width="216">
</p>
<p align="center">
  <em>Animated demo: daily outfit changes and live reactions.</em>
</p>

### Features

- Animated character on a full-screen scene: breathing, bust physics
  (WebGL weight-mask warp, no ghosting, background stays still), natural
  blinking, expressions and poses that react to the conversation.
- Chat in your language with long-term memory (facts + rolling summary),
  emotion tags, `*action*` descriptions, tap/hug interactions, idle
  self-talk, `/clear` to wipe the conversation, and a magic-wand button
  beside Send — tap it instead of typing and your companion continues
  from context, saying more and taking further actions.
- Relationship state (mood, intimacy, energy, clinginess) pinned at the
  top of Settings as read-only heart-tipped bars; editing happens on its
  own page with a save confirmation. It drifts gently with conversation
  and time and colours replies without guilt-tripping. System status and
  festival settings likewise live behind their own Settings buttons; plus a
  region-based festival & anniversary calendar (install asks your
  country/region and which cultural/religious observances to include or
  avoid — never inferred, and the region table can be changed any time
  in Settings; Islamic holidays are handled respectfully,
  including Ramadan fasting), anniversaries auto-remembered from
  dialogue (first install, first intimate moment, dates you ask her to
  remember) plus your own, all viewable/addable/editable/deletable
  beside Memory, and a Companion settings page for personality,
  character setting and multiple self/address names chosen
  contextually.
- Daily outfit rotation (random each day, change-outfit button), optional
  daily selfie and twice-weekly video deliveries from a media pool.
- **Emotional Support mode or Secret Lover mode — you choose at install
  time.** Emotional Support mode hides the toy interaction buttons, sex
  mode and recall gallery. Secret Lover mode (adults only) enables
  explicit chat with free-model-first routing, toy
  buttons, dialogue/action-triggered POV sex-mode videos (all loop, with
  a recall gallery and a hide-chat toggle).
- PIN login, export/import your records as JSON (import merges and
  deduplicates, so re-importing the same file is a no-op), wipe your
  data, bounded backend debug log
  (300 rows max, never logs chat text or secrets).
  Changing the PIN revokes all sessions; PIN guessing is throttled per-IP
  plus a global lock bucket (an attacker can temporarily lock PIN login
  for everyone — a deliberate tradeoff for short PINs; signed-in devices
  are unaffected). Exports are size-bounded so they can always be
  re-imported, and never include media files; only import backups you
  trust, because imported facts/summaries enter the companion's prompt.
- Cost: Cloudflare Workers + D1 free tier (US$0 at personal scale);
  chat via OpenRouter free models first with optional capped paid
  fallback — or connect another OpenAI-compatible provider instead
  (OpenAI, Groq, DeepSeek, Together, Mistral, xAI, Gemini's
  OpenAI-compatible endpoint, your own https gateway).

### How to install

You don't install this by hand — give this repository link to your AI
agent and say:

> Please install this AI companion for me. Read the README and
> AGENT-INSTALL.md first, ask me Emotional Support mode or Secret Lover
> mode, then guide me step by
> step in my language.

Your agent will: ask the mode first, then your companion's name,
personality, appearance and language; hand-hold you through registering
your own Cloudflare and chat-provider accounts (you always type passwords,
OTP and keys yourself); generate the character images; deploy to your
account; and verify with you on your phone (add to home screen).
If Secret Lover mode turns out to be impossible with the available
models/tools, the agent will explain and recommend switching to
Emotional Support mode instead of
shipping a broken install.

Manual install (if you prefer, no AI agent): follow the
[Manual Installation Guide (English)](MANUAL-INSTALL.md) ·
[手動安裝說明（繁體中文）](MANUAL-INSTALL.zh-TW.md) — detailed
step-by-step guide including every media file's location, name and
function, and how to choose OpenRouter or another OpenAI-compatible
chat provider.

---

## 中文

一個以手機為優先的私人 AI 伴侶網頁應用程式（PWA），安裝在**你自己的**
Cloudflare 帳戶與你自行選擇的對話模型供應商（預設 OpenRouter，或任何
OpenAI 相容供應商）。你的伴侶——名稱、性格、外貌、語言——
全部依照你的答案重新建立，並由你自己的 AI Agent 全程逐步引導完成。

### 功能

- 全屏場景動畫角色：呼吸、可選乳搖（安裝時詢問，啟用先校準位置；WebGL 權重遮罩，無殘影、背景靜止）、
  自然眨眼，表情與姿勢會隨對話內容作出反應。
- 以你的語言聊天，具備長期記憶（事實與滾動摘要）、情緒標籤、
  `*動作*` 描寫、點擊／擁抱互動、自言自語、可輸入 `/clear` 清除對話，
  以及傳送按鈕旁的魔法棒按鈕——無須打字，點擊後伴侶會按上文下理自行
  延續對話並作出更多後續動作。
- 關係狀態（心情、親密度、精力、撒嬌值）置於設定頁頂部，以唯讀心形
  進度條顯示；修改須進入專頁並在儲存時確認。狀態隨對話與時間溫和
  變化，影響回覆語氣但不會情緒勒索。系統狀態與節日設置亦分別收藏
  於設定頁按鈕內；另有地區節日與紀念日系統
  （安裝時詢問所在國家／地區與希望記住或避免的文化／宗教節日，絕不推測
  宗教；伊斯蘭節日以尊重方式處理，包括齋戒月），紀念日會由對話自動
  記住（首次安裝、首次親密、你明說要記住的日子），亦可自訂，全部可在
  「記憶」旁的「紀念日」查看、增加、修改與刪除；設定另有「伴侶設置」
  長按鈕，可修改性格、人物設定及多個自稱／稱呼，依上下文隨機選用。
- 每日隨機更換服裝（附換衣按鈕），可選由媒體池派送每日自拍與每週兩段影片。
- **安裝時選擇情感支援模式或秘密情人模式。** 情感支援模式會隱藏右側動作
  按鈕、性愛模式與回想模式。秘密情人模式（只限成人）提供露骨對話（免費模型優先
  路由）、動作按鈕，以及由對話／動作觸發的 POV 性愛模式影片（全部循環
  播放，附回想畫廊與隱藏聊天欄按鈕）。
- PIN 登入、以 JSON 匯出／匯入紀錄（匯入會合併並自動跳過重覆項目，
  重覆匯入同一檔案不會產生副本）、清除資料、後端有限大小的除錯記錄（最多 300 行，
  永不記錄聊天內容或密鑰）。
- 成本：Cloudflare Workers 與 D1 免費層（個人用量為 US$0）；對話預設
  以 OpenRouter 免費模型優先、可選設有上限的付費後備，亦可改連其他
  OpenAI 相容供應商（OpenAI、Groq、DeepSeek、Together、Mistral、xAI、
  Gemini 的 OpenAI 相容接口，或自架 https 閘道）。

### 安裝方法

無須自行手動安裝——將此儲存庫連結交給你的 AI Agent，並告訴它：

> 請協助我安裝這個 AI 伴侶。先閱讀 README 與 AGENT-INSTALL.md，詢問我
> 選擇情感支援模式還是秘密情人模式，然後以我的語言逐步引導我完成。

你的 Agent 會：先詢問模式，再詢問伴侶的名稱、性格、外貌與語言；逐步帶領
你註冊自己的 Cloudflare 與對話模型供應商帳戶（密碼、OTP 與密鑰永遠由你
親自輸入）；生成角色圖片；部署至你的帳戶；最後與你在手機上驗證（加入
主畫面）。如果現有模型或工具無法實現秘密情人模式，Agent 會解釋原因並建議
改用情感支援模式，不會交付一個損壞的安裝。

手動安裝（不使用 AI Agent）：請參閱
[Manual Installation Guide (English)](MANUAL-INSTALL.md) ·
[手動安裝說明（繁體中文）](MANUAL-INSTALL.zh-TW.md)，內有詳細步驟、
所有媒體檔案的放置位置、名稱與對應功能，以及如何選擇 OpenRouter
或其他 OpenAI 相容對話模型供應商。

---

## For AI agents — 給 AI Agent 的指引

**Installing agent: read this section, then read
[AGENT-INSTALL.md](AGENT-INSTALL.md) in full before doing anything.**
Do not stop at this README; the complete hand-holding procedure,
questionnaire, config format, asset specs and troubleshooting are in
`AGENT-INSTALL.md`, and the template code is in `src/`, `public/`,
`scripts/` and `schema.sql` in this repository.

1. Clone or download this repository. Key files: `AGENT-INSTALL.md`
   (your procedure), `config.example.json` (fill a copy as
   `config.json`), `scripts/configure.py` (applies config once),
   `scripts/seed-pool.py` (media-pool upload), `src/index.js` (Worker),
   `public/` (PWA), `schema.sql` (D1 schema).
2. Detect the language your user normally writes in and conduct the
   **entire** installation in that language. The companion's dialogue
   language defaults to the same; ask if they want a different one.
3. **Ask Emotional Support mode （情感支援模式） or Secret Lover mode
   （秘密情人模式） first**, before name/personality/appearance, using
   those names with the user (translated into their language), never
   "SFW/NSFW mode". Emotional Support mode hides and disables the toy
   buttons, sex mode and recall gallery (`"mode": "sfw"`). Secret Lover
   mode is the adults-only explicit mode (`"mode": "nsfw"`). Then work through the questionnaire in
   AGENT-INSTALL.md Step 2 in small batches, summarise the character
   sheet, and get explicit confirmation before generating anything.
4. Hand-hold registration of the **user's own** Cloudflare account and
   the chat provider **they choose** (ask explicitly — OpenRouter
   default, or another OpenAI-compatible provider; AGENT-INSTALL.md
   question 12a). Manual installers use MANUAL-INSTALL.md (English, the default) or MANUAL-INSTALL.zh-TW.md (Traditional Chinese). Never ask for passwords, OTPs, card numbers or
   API keys in chat; the user types them into the providers' pages and
   `wrangler secret put` prompts themselves. Never deploy to
   anyone else's accounts.
5. Quote image/video generation counts and cost with a hard cap before
   generating; QA every image (count arms/hands/legs/feet); deliver
   every result for the user's inspection, even flawed ones.
6. If Secret Lover mode proves impossible during installation (models
   refuse in their language, generation tools block the assets, provider
   terms), explain what is blocked, **recommend switching to Emotional
   Support mode**, and only continue in Secret Lover mode if the user
   declines and the blocker can be resolved.
   Never silently ship a companion that refuses them.
7. **Updating an existing companion is an in-place upgrade, never a
   reinstall**: follow "Updating an existing installation" in
   AGENT-INSTALL.md — back up first, apply the new version and its new
   features directly (no asking permission to enable them), then audit
   what each new feature still needs from the user — extra images/videos
   to generate, calibration, a choice the old version never asked,
   secrets/permissions or paid generation — ask only those questions in
   the user's language, and do any agreed setup yourself. If a new
   feature needs new images/videos and the user declines generating
   them, re-confirm once warning that the feature then cannot be used;
   if they still decline, automatically disable that feature (hidden,
   untriggerable) instead of leaving it broken on missing media, and
   record it so it can be enabled later once the media exists. Reuse the same
   Worker/D1/secrets/assets with additive-only schema changes, and verify
   conversation history, memory and media pool survived alongside the
   new features.
8. Deploy with `wrangler deploy`, verify together on the user's phone
   (PIN login, chat in their language, tap, outfit, history; adult
   features only in Secret Lover mode), and help them add it to the home screen.
   For later bugs, check the bounded debug log (`GET /api/debug-log`)
   before guessing.
