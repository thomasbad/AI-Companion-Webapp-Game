<p align="center">
  <img src="sample/banner.svg" alt="AI Companion Webapp Game — your private AI companion, in your language" width="100%">
</p>

# Not another chatbot. A companion who lives on your phone.

[English](#english) · [中文](#中文) · [For AI agents](#for-ai-agents--給-ai-agent-的指引)

## English

Create a private AI companion with the name, personality, appearance and
language **you** choose — then install her, him or it on **your own**
Cloudflare account, guided step by step by your own AI agent.

No generic chat window. No rented character. Your companion breathes,
blinks, reacts, remembers, changes outfits, celebrates your days and
keeps the conversation going.

<p align="center">
  <img src="sample/sample-korean.svg" alt="Korean interface — handsome Korean-style companion" width="32%">
  <img src="sample/sample-english.svg" alt="English interface — fluffy alpaca companion" width="32%">
  <img src="sample/sample-japanese.svg" alt="Japanese interface — gentle kindergarten-teacher companion" width="32%">
</p>
<p align="center">
  <em>Korean · English · Japanese — every companion is created from your answers.</em>
</p>

<p align="center">
  <img src="sample/demo-anim.svg" alt="Animated demo — outfit changes, breathing and live reactions" width="216">
</p>

### Why this one is different

- **Alive on screen, not a static avatar.** Full-screen character with
  breathing, natural blinking, expressions and poses that react to the
  conversation, tap/hug interactions and idle self-talk. Optional bust
  physics uses a WebGL weight-mask warp: no ghosting, arms and background
  stay still, and the jiggle position is calibrated to your character.
- **A relationship, not just a chat log.** Long-term memory, rolling
  summaries, mood / intimacy / energy / clinginess that drift gently with
  conversation and time, and anniversaries remembered automatically from
  dialogue — first install, first intimate moment, dates you ask to keep.
- **Your region, your festivals.** Installation asks where you live and
  which cultural or religious observances to include or avoid — never
  inferred. Islamic holidays, including Ramadan, are handled respectfully;
  the region table can be changed any time in Settings.
- **Daily life built in.** A new outfit every day, optional daily selfies
  and twice-weekly videos from a media pool, `*action*` descriptions, and
  a magic-wand button: tap instead of typing and your companion continues
  from context, saying and doing more.
- **Two modes, chosen by you.** **Emotional Support mode** for a warm,
  non-explicit companion. **Secret Lover mode** (adults only) adds
  explicit chat with free-model-first routing, toy interaction buttons and
  dialogue-triggered POV videos with a recall gallery. If Secret Lover
  mode cannot work with the available models or tools, your agent explains
  why and recommends Emotional Support mode instead of shipping a broken
  install.
- **Private and yours.** Runs on your own Cloudflare Workers + D1 free
  tier (US$0 hosting at personal scale) with PIN login, JSON export/import
  that merges without duplicates, and a bounded debug log that never
  records chat text or secrets. Chat uses OpenRouter free models first
  with optional capped paid fallback — or any OpenAI-compatible provider
  you prefer.

### Install in one message

Give this repository link to your AI agent and say:

> Please install this AI companion for me. Read the README and
> AGENT-INSTALL.md first, ask me Emotional Support mode or Secret Lover
> mode, then guide me step by step in my language.

Your agent asks who your companion should be, hand-holds registration of
your own Cloudflare and chat-provider accounts (passwords, OTPs and keys
are always typed by you), generates the character images, deploys, and
verifies everything with you on your phone.

Prefer no agent? Follow the
[Manual Installation Guide (English)](MANUAL-INSTALL.md) ·
[手動安裝說明（繁體中文）](MANUAL-INSTALL.zh-TW.md).

---

## 中文

建立一個完全屬於你的私人 AI 伴侶：名稱、性格、外貌與語言全部由你決定，
再由你自己的 AI Agent 逐步引導，安裝到**你自己的** Cloudflare 帳戶。

這不是另一個聊天視窗，也不是租用別人的角色。你的伴侶會呼吸、眨眼、
作出反應、記住你們的關係、每日換裝、陪你過節，並主動延續對話。

### 與眾不同之處

- **在畫面中活著，而非靜態頭像。** 全屏角色具備呼吸、自然眨眼，表情與
  姿勢會隨對話反應，另有點擊／擁抱互動與自言自語。可選乳搖採用 WebGL
  權重遮罩變形：無殘影、手臂與背景保持靜止，位置會按你的角色校準。
- **記住的是一段關係，不只是聊天紀錄。** 長期記憶與滾動摘要之外，心情、
  親密度、精力與撒嬌值會隨對話和時間溫和變化；紀念日會由對話自動記住，
  包括首次安裝、首次親密，以及你明說要保留的日子。
- **你的地區，你的節日。** 安裝時詢問所在地區，以及希望記住或避免的文化
  與宗教節日，絕不推測宗教。伊斯蘭節日（包括齋戒月）以尊重方式處理；
  地區節日表可隨時在設定中更改。
- **日常生活感。** 每日隨機換裝，可選每日自拍與每週兩段影片，支援
  `*動作*` 描寫；傳送按鈕旁的魔法棒一按，伴侶便會按上文下理自行延續
  對話並作出更多後續動作，無須打字。
- **兩種模式，由你選擇。** **情感支援模式**提供溫暖而非露骨的陪伴；
  **秘密情人模式**（只限成人）加入免費模型優先的露骨對話、動作按鈕，
  以及由對話觸發的 POV 影片與回想畫廊。若現有模型或工具無法實現秘密
  情人模式，Agent 會解釋原因並建議改用情感支援模式，不會交付損壞的安裝。
- **私人，而且屬於你。** 在你自己的 Cloudflare Workers 與 D1 免費層運行
  （個人用量主機成本 US$0），具備 PIN 登入、可合併去重的 JSON
  匯出／匯入，以及永不記錄聊天內容或密鑰的有限大小除錯記錄。對話預設
  以 OpenRouter 免費模型優先、可選設有上限的付費後備，亦可改連任何
  OpenAI 相容供應商。

### 一句話開始安裝

將此儲存庫連結交給你的 AI Agent，並告訴它：

> 請協助我安裝這個 AI 伴侶。先閱讀 README 與 AGENT-INSTALL.md，詢問我
> 選擇情感支援模式還是秘密情人模式，然後以我的語言逐步引導我完成。

Agent 會詢問你想要怎樣的伴侶，逐步帶領你註冊自己的 Cloudflare 與對話
模型供應商帳戶（密碼、OTP 與密鑰永遠由你親自輸入），生成角色圖片、
部署，並與你在手機上完成驗證。

不使用 Agent 亦可：請參閱
[Manual Installation Guide (English)](MANUAL-INSTALL.md) ·
[手動安裝說明（繁體中文）](MANUAL-INSTALL.zh-TW.md)。

---

## For AI agents — 給 AI Agent 的指引

**Installing agent: read [AGENT-INSTALL.md](AGENT-INSTALL.md) in full
before doing anything.** This README is the overview; the questionnaire,
config format, asset specs, deployment procedure and troubleshooting are
in `AGENT-INSTALL.md`, with template code in `src/`, `public/`,
`scripts/` and `schema.sql`.

1. Conduct the entire installation in the language your user normally
   writes in; the companion's dialogue language defaults to the same.
2. **Ask Emotional Support mode （情感支援模式） or Secret Lover mode
   （秘密情人模式） first**, using those names (translated), never
   "SFW/NSFW mode". Then work through the AGENT-INSTALL.md questionnaire
   in small batches — companion, region and festivals, expressions,
   outfits, bust jiggle, chat provider — summarise, and get explicit
   confirmation before generating anything.
3. Hand-hold registration of the **user's own** Cloudflare and chosen
   chat-provider accounts. Never ask for passwords, OTPs, card numbers or
   API keys in chat, and never deploy to anyone else's accounts.
4. Quote generation counts and cost with a hard cap first; QA every image
   (count arms/hands/legs/feet); deliver every result for inspection,
   even flawed ones.
5. If Secret Lover mode proves impossible, explain the blocker and
   recommend Emotional Support mode. Never silently ship a companion who
   refuses the user.
6. **Upgrades are in place, never reinstalls.** Back up, apply the new
   version directly, then ask only what new features still need — extra
   media, calibration, new choices, secrets or paid generation. If the
   user declines media a feature requires, re-confirm once that it then
   cannot be used; if they still decline, disable that feature cleanly
   instead of leaving it broken. Verify history, memory and media pool
   survived.
7. Verify together on the user's phone and help add the app to the home
   screen. For later bugs, check the bounded debug log
   (`GET /api/debug-log`) before guessing.
