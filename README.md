# AI Companion Kit — your own private AI companion web app

[English](#english) · [中文](#中文) · [For AI agents](#for-ai-agents--給-ai-agent-的指引)

## English

A phone-first, private AI-companion web app (PWA) that you install on
**your own** Cloudflare + OpenRouter accounts. Nothing here belongs to the
person who shared it: no accounts, no PIN, no chat history, no character
images. Your companion — name, personality, appearance, language — is
created fresh from your answers, guided by your own AI agent.

### Features

- Animated character on a full-screen scene: breathing, bust physics
  (WebGL weight-mask warp, no ghosting, background stays still), natural
  blinking, expressions and poses that react to the conversation.
- Chat in your language with long-term memory (facts + rolling summary),
  emotion tags, `**action**` descriptions, tap/hug interactions, idle
  self-talk, and `/clear` to wipe the conversation.
- Daily outfit rotation (random each day, change-outfit button), optional
  daily selfie and twice-weekly video deliveries from a media pool.
- **SFW mode or NSFW mode — you choose at install time.** SFW mode hides
  the toy interaction buttons, sex mode and recall gallery. NSFW mode
  (adults only) enables explicit chat with free-model-first routing, toy
  buttons, dialogue/action-triggered POV sex-mode videos (all loop, with
  a recall gallery and a hide-chat toggle).
- PIN login, export/wipe your data, bounded backend debug log
  (300 rows max, never logs chat text or secrets).
- Cost: Cloudflare Workers + D1 free tier (US$0 at personal scale);
  OpenRouter free models first, optional capped paid fallback.

### How to install

You don't install this by hand — give this repository link to your AI
agent and say:

> Please install this AI companion for me. Read the README and
> AGENT-INSTALL.md first, ask me SFW or NSFW mode, then guide me step by
> step in my language.

Your agent will: ask the mode first, then your companion's name,
personality, appearance and language; hand-hold you through registering
your own Cloudflare and OpenRouter accounts (you always type passwords,
OTP and keys yourself); generate the character images; deploy to your
account; and verify with you on your phone (add to home screen).
If NSFW turns out to be impossible with the available models/tools, the
agent will explain and recommend switching to SFW mode instead of
shipping a broken install.

Manual install (if you prefer): copy `config.example.json` to
`config.json`, fill it in, run `python3 scripts/configure.py`, create a
D1 database and apply `schema.sql`, add your character assets under
`public/assets/`, set the four secrets with `wrangler secret put`, then
`wrangler deploy`. Full details in [AGENT-INSTALL.md](AGENT-INSTALL.md).

---

## 中文

一個手機優先、私人嘅 AI 伴侶網頁 app（PWA），安裝喺**你自己**嘅
Cloudflare + OpenRouter 帳號。呢度冇任何嘢屬於分享者：冇帳號、冇 PIN、
冇聊天紀錄、冇角色圖片。你嘅伴侶——名、性格、樣貌、語言——全部由你嘅
答案重新建立，由你自己嘅 AI Agent 手把手引導。

### 功能

- 全屏場景動畫角色：呼吸、乳搖（WebGL 權重遮罩，冇殘影、背景唔郁）、
  自然眨眼，表情同姿勢會跟對話內容反應。
- 用你嘅語言傾偈，長期記憶（事實 + 滾動摘要）、情緒標籤、
  `**動作**` 描寫、撳／攬互動、自言自語，`/clear` 清除對話。
- 每日隨機換衫（有換衣掣），可選每日自拍、每週兩段片由媒體池派送。
- **安裝時揀 SFW 模式定 NSFW 模式。** SFW 模式會隱藏右排動作鍵、
  性愛模式同回想模式。NSFW 模式（只限成人）有露骨對話（免費模型優先
  路由）、動作鍵、對話／動作觸發嘅 POV 性愛模式片（全部 loop，有回想
  畫廊同隱藏聊天欄掣）。
- PIN 登入、匯出／清除資料、後端有限大小除錯 log（最多 300 行，
  永不記錄聊天內容或密鑰）。
- 成本：Cloudflare Workers + D1 免費層（個人用量 US$0）；OpenRouter
  免費模型優先，可選有上限嘅付費後備。

### 點安裝

唔使自己手動裝——將呢條 repo link 交俾你嘅 AI Agent，同佢講：

> 請幫我安裝呢個 AI 伴侶。先睇 README 同 AGENT-INSTALL.md，問我揀
> SFW 定 NSFW 模式，然後用我嘅語言一步步引導我完成。

你嘅 Agent 會：先問模式，再問伴侶嘅名、性格、樣貌同語言；手把手帶你
註冊自己嘅 Cloudflare 同 OpenRouter 帳號（密碼、OTP、key 永遠由你自己
輸入）；生成角色圖片；部署去你嘅帳號；最後同你喺手機驗證（加到主畫面）。
如果現有模型／工具做唔到 NSFW，Agent 會解釋原因並建議改用 SFW 模式，
唔會交一個壞嘅安裝俾你。

手動安裝（如果你想）：將 `config.example.json` 複製做 `config.json`
填好，行 `python3 scripts/configure.py`，建立 D1 資料庫並套用
`schema.sql`，將角色圖片放 `public/assets/`，用 `wrangler secret put`
設定四個 secret，然後 `wrangler deploy`。詳情見
[AGENT-INSTALL.md](AGENT-INSTALL.md)。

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
3. **Ask SFW mode or NSFW mode first**, before name/personality/appearance.
   SFW hides and disables the toy buttons, sex mode and recall gallery
   (`"mode": "sfw"`). NSFW is adults-only explicit mode
   (`"mode": "nsfw"`). Then work through the questionnaire in
   AGENT-INSTALL.md Step 2 in small batches, summarise the character
   sheet, and get explicit confirmation before generating anything.
4. Hand-hold registration of the **user's own** Cloudflare and
   OpenRouter accounts. Never ask for passwords, OTPs, card numbers or
   API keys in chat; the user types them into the providers' pages and
   `wrangler secret put` prompts themselves. Never deploy to the
   sharer's accounts — this kit contains none of their data.
5. Quote image/video generation counts and cost with a hard cap before
   generating; QA every image (count arms/hands/legs/feet); deliver
   every result for the user's inspection, even flawed ones.
6. If NSFW proves impossible during installation (models refuse in their
   language, generation tools block the assets, provider terms), explain
   what is blocked, **recommend switching to SFW mode**, and only
   continue in NSFW if the user declines and the blocker can be resolved.
   Never silently ship a companion that refuses them.
7. Deploy with `wrangler deploy`, verify together on the user's phone
   (PIN login, chat in their language, tap, outfit, history; adult
   features only in NSFW mode), and help them add it to the home screen.
   For later bugs, check the bounded debug log (`GET /api/debug-log`)
   before guessing.
