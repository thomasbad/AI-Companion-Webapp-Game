# 手動安裝說明 Manual Installation Guide

本文件供**不使用 AI Agent、自行手動安裝**的用戶使用。內容包括完整步驟、
`config.json` 設定、對話模型供應商選擇（OpenRouter 或其他供應商），以及
**所有媒體檔案的放置位置、檔案名稱與對應功能**。

This guide is for installing by hand, without an AI agent. An English
summary is at the end; the file-name tables apply to both languages.

> 安全原則：所有帳戶、資料庫與 API key 均屬於你本人。密碼、OTP、信用卡
> 與 API key 只在供應商頁面或 `wrangler secret put` 提示中親自輸入，
> 切勿寫入 `config.json`、程式碼或聊天訊息。

---

## 0. 你需要準備甚麼

| 項目 | 用途 | 費用 |
| --- | --- | --- |
| Cloudflare 帳戶 | Workers（程式）+ D1（資料庫） | 免費層，個人用量 US$0 |
| 對話模型供應商帳戶 | 聊天回覆（見第 3 節，可選 OpenRouter 以外） | 視供應商；OpenRouter 有免費模型 |
| 電腦：Node.js LTS、Python 3 | 執行 `configure.py` 與 Wrangler | 免費 |
| 角色圖片（自行生成或繪製） | 主畫面角色、表情、姿勢、眨眼、服裝 | 視你的生成工具 |
| 可選：自拍圖／短片 | 每日自拍、每週影片媒體池 | 視你的生成工具 |
| 可選（秘密情人模式）：POV 影片 | 性愛模式／回想模式 | 視你的生成工具 |

安裝工具：

```bash
node --version
python3 --version
npm install -g wrangler      # 或每次使用 npx wrangler
wrangler login               # 瀏覽器登入你的 Cloudflare 帳戶
```

下載本儲存庫（GitHub 頁面 Code → Download ZIP，或 `git clone`），
解壓後在該目錄內操作。以下所有路徑均以儲存庫根目錄為起點。

## 1. 先決定四件事

1. **模式**：情感支援模式（`mode: "sfw"`，隱藏動作按鈕、性愛模式、
   回想模式）或秘密情人模式（`mode: "nsfw"`，只限成人）。
2. **表情＋姿勢套裝**：要（每套服裝 26 張圖）或不要（每套服裝 2 張，
   其餘以主圖代替）。見第 6 節。
3. **額外服裝**：除預設服裝外要幾套、甚麼款式。每日隨機換裝與
   「換衣」按鈕只會在你提供的服裝之間切換。
4. **乳搖**：預設關閉；開啟必須按你的圖片校準胸部位置（第 6.5 節），
   否則 `configure.py` 會拒絕執行。呼吸與眨眼不受影響。

## 2. 填寫 config.json

```bash
cp config.example.json config.json
```

用文字編輯器填寫。重要欄位：

| 欄位 | 說明 |
| --- | --- |
| `companion_name` / `app_name` | 伴侶名稱／主畫面應用程式名稱 |
| `mode` | `"sfw"`（情感支援）或 `"nsfw"`（秘密情人） |
| `dialogue_language` / `lang_tag` | 對話語言與 BCP-47 標籤，如 `zh-Hant-HK`、`ja`、`en` |
| `system_prompt` | 完整角色設定（身份、性格、關係、稱呼、自稱、內容尺度、安全詞、`*動作*` 規則）。**必須以輸出格式規則結尾**：先回覆，最後一行 `[emotion:X]`（X 為 neutral/happy/teasing/shy/jealous/submissive/sleepy）；值得長期記住的事實加一行 `[fact:簡短事實]` |
| `pin_text` | PIN 登入頁五句文字，翻譯成你使用的語言體系；`lock_minutes`／`lock_seconds` 保留 `{minutes}`／`{seconds}` |
| `ui_translations` | 介面文字對照表（原文 → 你的語言）。模板介面為粵語；使用粵語可留 `{}`，其他語言請搜尋 `public/index.html` 與 `public/app.js` 的可見文字逐一翻譯 |
| `tap_lines` / `zone_lines` / `idle_lines` / `emotion_labels` | 點擊、身體部位、閒置自言自語與情緒標籤台詞，建議各 4–8 句 |
| `selfie_captions` / `video_captions` | 派送自拍／影片時的說明文字 |
| `media_keywords` | 你語言中「傳自拍／傳影片」的關鍵字 |
| `outfits` | `["master"]` 加每套額外服裝的 slug（小寫英文字母、數字、連字號），例如 `["master","outfit-01-maid"]`。**第一項必須是 `master`** |
| `asset_plan` | `{"expressions_and_poses": true/false, "extra_outfits": 數量}` |
| `bust_jiggle_enabled` / `bust_centers` | 乳搖開關與校準中心（第 6.5 節）；關閉時填 `false` 與 `{}` |
| `sex_mode_enabled` / `toy_buttons_enabled` | 只限秘密情人模式；情感支援模式會被強制關閉 |
| `sex_labels` | 性愛模式 22 個模式在回想畫廊的顯示名稱（slug 見第 6.4 節）；不啟用填 `null` |
| `toy_actions` | 右側動作按鈕台詞（egg/wand/whip/mouth/finger）；不啟用填 `null` |
| `timezone` / `selfie_time` / `video_days` | 時區、自拍派送時間（如 `22:00`）、影片派送星期（如 `"3,6"` = 星期三、六） |
| `worker_name` / `database_name` / `database_id` | Worker 與 D1 名稱；`database_id` 在第 4 節建立 D1 後填入 |
| 對話模型欄位 | 見第 3 節 |

注意：`configure.py` 設計為在**全新副本上只執行一次**。填好並準備好
圖片（第 6 節）後才執行；改名或改語言請從新解壓的副本重新開始，
不要在已設定副本上重複執行。

## 3. 選擇對話模型供應商（OpenRouter 或其他）

兩種安裝方式（AI Agent／手動）都可自行選擇供應商。程式支援：

- **`openrouter`（預設）**：免費模型優先路由，付費後備有每日／每月
  上限；摘要永遠只用免費模型。
- **`openai-compatible`**：任何提供 OpenAI 相容
  `POST {base_url}/chat/completions` 接口的供應商。

在 `config.json` 設定：

| 欄位 | 說明 |
| --- | --- |
| `chat_provider` | `"openrouter"` 或 `"openai-compatible"` |
| `chat_base_url` | 供應商 API 基礎網址，**https**，不要加 `/chat/completions` |
| `primary_models` | 主要模型清單，逗號分隔，按次序嘗試（拒絕／錯誤自動試下一個） |
| `nsfw_models` | 秘密情人模式露骨對話優先嘗試的模型清單；不用可與主要清單相同 |
| `fallback_models` | 後備模型清單，受 `paid_daily_cap`／`paid_monthly_cap` 次數上限保護 |
| `paid_daily_cap` / `paid_monthly_cap` | 後備模型每日／每月呼叫上限 |
| `chat_auth_header` / `chat_auth_prefix` | 預設 `authorization` + `Bearer `；供應商要求其他標頭（如 `api-key`、無前綴）時才改 |
| `chat_extra_headers` | 可選的非秘密額外標頭物件，如版本標頭；不可放 key |

API key 本身**不寫入 config**，在第 5 節以 secret 名稱 `CHAT_API_KEY`
設定（舊安裝的 `OPENROUTER_API_KEY` 仍可使用）。

常見供應商基礎網址範例（模型名稱請查供應商文件，填你帳戶可用的型號）：

| 供應商 | `chat_provider` | `chat_base_url` |
| --- | --- | --- |
| OpenRouter | `openrouter` | `https://openrouter.ai/api/v1` |
| OpenAI | `openai-compatible` | `https://api.openai.com/v1` |
| Groq | `openai-compatible` | `https://api.groq.com/openai/v1` |
| DeepSeek | `openai-compatible` | `https://api.deepseek.com/v1` |
| Together AI | `openai-compatible` | `https://api.together.xyz/v1` |
| Mistral AI | `openai-compatible` | `https://api.mistral.ai/v1` |
| xAI | `openai-compatible` | `https://api.x.ai/v1` |
| Google Gemini（OpenAI 相容接口） | `openai-compatible` | `https://generativelanguage.googleapis.com/v1beta/openai` |
| 自架閘道／代理 | `openai-compatible` | 你的 https 閘道網址（Worker 在雲端執行，`localhost` 無法連接，須用公開 https 或隧道） |

注意事項：

- 只有原生專有接口、沒有 OpenAI 相容 `/chat/completions` 的供應商，
  本套件未內置轉接器，不能直接填入。
- 主要模型若為付費模型，每次聊天（包括摘要與魔法棒延續）都會收費；
  次數上限只保護後備模型。請同時在供應商後台為 key 設定消費上限。
- 秘密情人模式須選用條款容許成人內容、且不會拒絕露骨對話的模型；
  若供應商拒絕，程式會按清單試下一個模型，全部失敗才報錯。
- 模型回覆須能遵守 `system_prompt` 的 `[emotion:X]`／`[fact:...]`
  格式；太弱的模型會令表情切換與長期記憶不穩定。
- 舊欄位 `free_models`／`nsfw_free_models`／`fallback_model`／
  `fallback_model_2` 仍可使用；新欄位存在時以新欄位為準。

## 4. 建立資料庫

```bash
wrangler d1 create ai-companion
```

記下輸出中的 `database_id`，填入 `config.json` 的 `database_id`
（名稱不同時，指令與 config 須一致）。然後套用結構：

```bash
wrangler d1 execute ai-companion --remote --file=./schema.sql
```

## 5. 執行 configure、設定 secrets、部署

先完成第 6 節圖片並放入指定位置（或部署後以直傳方式補上），然後：

```bash
python3 scripts/configure.py
node --check public/app.js
node --check src/index.js
```

設定四個 secrets（逐一執行，在提示中親自貼上／輸入）：

```bash
wrangler secret put CHAT_API_KEY     # 你的對話模型供應商 API key
wrangler secret put APP_PIN          # 你選擇的 PIN（建議 4–8 位數字或更長）
wrangler secret put SESSION_SECRET   # 長隨機字串，如 openssl rand -hex 32
wrangler secret put UPLOAD_TOKEN     # 長隨機字串，用於媒體直傳
wrangler deploy
```

部署完成會顯示你的網址：
`https://<worker_name>.<你的子網域>.workers.dev`。

## 6. 媒體檔案：位置、名稱與功能

### 6.0 兩種放置方式（任選其一，可混用）

1. **部署前放入檔案**：把檔案放進下表「本機位置」，再 `wrangler deploy`。
   `public/` 之下的路徑即網頁路徑，例如
   `public/assets/hi/master.webp` → `/assets/hi/master.webp`。
2. **部署後批量直傳到 D1**：檔案仍按同樣目錄結構放好，然後執行

   ```bash
   COMPANION_URL=https://<你的網址> UPLOAD_TOKEN=<你的token> \
     python3 scripts/seed-assets.py public/assets/hi \
       public/assets/bedroom-bg.webp public/assets/icon-192.png \
       public/assets/icon-512.png public/assets/apple-touch-icon.png
   # 有性愛模式影片時再加 public/assets/sex
   ```

   每個檔案一個請求直傳到受 token 保護的 `/api/asset-upload`，
   逐檔顯示結果；失敗可重跑（同路徑覆寫）。靜態檔案不存在時，
   程式會自動改讀 D1 中的同路徑資產。

共通規格：角色圖直式，建議 832×1216 或更高（高清版約 1664×2432），
WebP 質素約 80；所有變體保持同一構圖、背景、身份與服裝，只改表情／
姿勢／眼睛開合。生成後逐張檢查手臂、手、腿、腳的數量與連接；
多手、缺肢或手指變形應重新生成。資產上傳只接受內容與副檔名相符的
WebP/PNG/JPG/MP4，每件上限約 1,000,000 base64 字元（約 750KB），
請先壓縮。

### 6.1 必備檔案

| 本機位置 | 功能 |
| --- | --- |
| `public/assets/hi/master.webp` | 預設服裝主圖：主畫面角色、登入頁頭像與背景、無變體時的後備圖 |
| `public/assets/hi/master-closed.webp` | 主圖閉眼版：主圖眨眼時交叉淡入（只淡入臉部橢圓範圍） |
| `public/assets/bedroom-bg.webp` | 場景背景（角色圖背後；建議直式約 900×1950） |
| `public/assets/icon-192.png` | 主畫面／PWA 圖示 192×192 |
| `public/assets/icon-512.png` | 主畫面／PWA 圖示 512×512（any + maskable） |
| `public/assets/apple-touch-icon.png` | iPhone 主畫面圖示 180×180 |

除主圖、背景與圖示外，其餘 `/assets/` 檔案均需登入後才可讀取。

### 6.2 表情與姿勢（預設服裝）

啟用表情＋姿勢套裝時，每張都要有自己的閉眼版（由該張圖改眼睛閉合，
不可重用主圖閉眼版，否則眨眼會移位）：

| 檔案（`public/assets/hi/` 之下） | 功能 |
| --- | --- |
| `expr-happy.webp` / `expr-happy-closed.webp` | 開心情緒 |
| `expr-teasing.webp` / `expr-teasing-closed.webp` | 挑逗情緒、點擊身體反應 |
| `expr-shy.webp` / `expr-shy-closed.webp` | 害羞情緒、點擊臉部反應 |
| `expr-pout.webp` / `expr-pout-closed.webp` | 嘟嘴／吃醋情緒 |
| `expr-love.webp` / `expr-love-closed.webp` | 愛意／服從情緒、擁抱 |
| `expr-sleepy.webp` / `expr-sleepy-closed.webp` | 睏倦情緒、深夜閒置 |
| `pose-lean.webp` / `pose-lean-closed.webp` | 前傾姿勢（聆聽、輸入中） |
| `pose-hair.webp` / `pose-hair-closed.webp` | 撥頭髮姿勢 |
| `pose-kneel.webp` / `pose-kneel-closed.webp` | 跪姿 |
| `pose-side.webp` / `pose-side-closed.webp` | 側身姿勢 |
| `pose-lie.webp` / `pose-lie-closed.webp` | 躺臥姿勢 |
| `pose-stretch.webp` / `pose-stretch-closed.webp` | 伸展姿勢 |

連主圖與主圖閉眼版共 **26 張**。不啟用套裝時，把 `master.webp`
複製成以上每個開眼檔名、`master-closed.webp` 複製成每個 `-closed`
檔名，避免請求 404；表情／姿勢切換時畫面不變，只有眨眼動畫。

### 6.3 額外服裝

`config.json` 的 `outfits` 中每個 slug（例如 `outfit-01-maid`）對應
一整套檔案，全部放在 `public/assets/hi/`：

| 檔案模式 | 功能 |
| --- | --- |
| `<slug>.webp` / `<slug>-closed.webp` | 該服裝主圖與閉眼版（每日隨機服裝、「換衣」按鈕） |
| `<slug>-expr-happy.webp`（+`-closed`）等六種表情 | 該服裝的表情切換 |
| `<slug>-pose-lean.webp`（+`-closed`）等六種姿勢 | 該服裝的姿勢切換 |

即啟用套裝時每套額外服裝 26 張；不啟用時每套只需主圖＋閉眼版 2 張，
其餘檔名以該服裝主圖／閉眼版複製代替。slug 必須與 `outfits` 完全
一致，否則換裝或眨眼會找不到圖。

### 6.4 性愛模式影片（只限秘密情人模式，可選）

放在 `public/assets/sex/`，MP4（H.264 或 HEVC、faststart、正確
長寬比），建議每段約 5 秒、無縫循環、壓縮至約 700KB 以下。
檔名 slug 固定，程式按對話／動作關鍵字切換片段，「回想」畫廊
亦按此清單顯示（顯示名稱由 `sex_labels` 決定）：

| 檔案（`public/assets/sex/` 之下） | 模式 |
| --- | --- |
| `handjob.mp4` | 手交 |
| `handjob-glans-lick.mp4` | 手交加舔龜頭 |
| `glans-lick.mp4` | 舔龜頭 |
| `blowjob.mp4` | 口交 |
| `deepthroat.mp4` | 深喉 |
| `oral-ejaculation.mp4` | 口爆 |
| `facial.mp4` | 顏射 |
| `face-slap.mp4` | 跪地打臉 |
| `ball-sucking.mp4` | 吮吸睪丸 |
| `missionary-before.mp4` | 傳教士式未插入 |
| `missionary-thrust.mp4` | 傳教士式抽插 |
| `missionary-creampie.mp4` | 傳教士式內射 |
| `missionary-pullout-ejaculation.mp4` | 傳教士式拔出射精 |
| `doggy-before.mp4` | 後入式未插入 |
| `doggy-thrust.mp4` | 後入式抽插 |
| `doggy-creampie.mp4` | 後入式內射 |
| `doggy-pullout-ejaculation.mp4` | 後入式拔出射精 |
| `paizuri.mp4` | 乳交 |
| `paizuri-ejaculation.mp4` | 乳交射精 |
| `paizuri-glans-lick.mp4` | 乳交加舔龜頭 |
| `paizuri-blowjob.mp4` | 乳交加口交 |
| `paizuri-oral-ejaculation.mp4` | 乳交口爆 |

不啟用性愛模式時，把 `sex_mode_enabled` 設為 `false`，無須提供
任何影片；情感支援模式會自動隱藏性愛模式與回想模式。缺少個別
影片只會令該模式無法播放，不影響聊天。

### 6.5 乳搖校準（只在開啟乳搖時）

```bash
python3 scripts/calibrate-bust.py grid public/assets/hi/*.webp
```

產生的格仔圖逐張查看，讀出每張圖左右胸部中心 `[Lx, Ly, Rx, Ry]`
（0–1 圖片座標），以檔名（不含副檔名）為鍵寫入 `config.json` 的
`bust_centers`，例如 `master`、`expr-happy`、`pose-side`、
`outfit-01-maid-pose-lean`。姿勢與服裝會令胸部移位，須逐張校準，
不可全部套用主圖中心。然後驗證：

```bash
python3 scripts/calibrate-bust.py check config.json public/assets/hi
```

檢查十字標記是否落在胸部中心、橢圓只覆蓋胸部（不包手臂、腰部、
背景）。全部通過後才執行 `configure.py`。

眨眼校準：預設假設眼睛約在 (0.451, 0.167)。若眨眼時臉部移位，
量度每張變體的眼部中心，修改 `public/app.js` 中 `BLINK_EYE_DATA`／
`BLINK_CAL_DATA` 對應行（格式見該常數上方註解），再重新部署並在
手機實測。

### 6.6 自拍／影片媒體池（每日自拍、每週影片）

媒體池與角色資產不同：檔案**不放進 `public/assets/`**，而是上傳到
資料庫媒體池，派送後標記已用、不重複派送。目標存量：自拍 12 張、
影片 5 段；每件必須小於 700KB（自拍建議 WebP 直式、影片 MP4
約 5 秒）。

```bash
COMPANION_URL=https://<你的網址> UPLOAD_TOKEN=<你的token> \
  python3 scripts/seed-pool.py selfie selfie-01.webp selfie-02.webp
COMPANION_URL=https://<你的網址> UPLOAD_TOKEN=<你的token> \
  python3 scripts/seed-pool.py video clip-01.mp4 clip-02.mp4
```

可選：在檔案同一目錄放 `manifest.json` 標記多樣性，避免連續派送
感覺重複：

```json
[{"name": "selfie-01.webp",
  "variety": {"outfit": "maid", "scene": "bedroom", "action": "blow-kiss"}}]
```

派送時間由 `selfie_time`／`video_days` 控制（每小時排程檢查，
到時派送；開啟應用程式時亦會補派）。存量不足時不會派送假媒體；
請定期補充。

## 7. 驗證與加入主畫面

1. 手機開啟部署網址 → PIN 登入 → 角色顯示、呼吸、眨眼正常。
2. 傳送一則訊息：回覆語言、名稱、稱呼正確；試魔法棒按鈕延續對話。
3. 點擊角色（表情／姿勢／乳搖）、「換衣」、對話紀錄、記憶抽屜。
4. 秘密情人模式：動作按鈕、性愛模式、回想畫廊。
5. 加入主畫面：iPhone Safari 分享 → 加入主畫面；Android Chrome
   選單 → 安裝應用程式。舊捷徑須刪除再加，才會更新名稱與圖示。
6. 更新後若畫面未變，完全關閉主畫面捷徑再重開（清除舊快取）。

## 8. 常見問題

| 症狀 | 檢查 |
| --- | --- |
| 登入後角色空白／圖片 404 | 檔名與位置是否與第 6 節完全一致；部署前放檔或已直傳 D1；`outfits` slug 是否對應 |
| 聊天無回覆 | `CHAT_API_KEY` secret 是否已設定；`chat_base_url` 是否 https 且無 `/chat/completions` 後綴；模型名稱是否為供應商可用型號；供應商餘額／key 上限；登入後查看 `/api/debug-log` |
| 供應商回覆但表情不切換 | 模型是否遵守 `[emotion:X]` 格式；換用較強模型或在 `system_prompt` 強調格式 |
| 露骨對話被拒絕 | 供應商／模型條款；把容許成人內容的模型放進 `nsfw_models` 首位 |
| 眨眼移位 | 每張變體是否用自己的閉眼版；需要時校準 `BLINK_EYE_DATA` |
| 乳搖位置錯誤 | 逐張重新校準 `bust_centers`（第 6.5 節），不要只加大振幅 |
| PIN 被鎖定 | 等待倒數完成（連續錯誤會逐級延長）；已登入裝置不受影響 |
| 自拍／影片沒有派送 | 媒體池存量、派送時間／星期、時區設定 |

## 9. 之後更新版本

升級是原地更新，不要重新安裝覆蓋：先在應用程式內匯出資料 JSON
備份，保留現有 `config.json` 與已設定程式碼，重用同一 Worker、D1、
secrets 與資產，只套用新程式碼與 additive 資料庫變更，對話、長期
記憶、媒體池與 PIN 均會保留。新功能若需要新圖片／影片，補齊後
按第 6 節位置放入或直傳；不補齊則應關閉該功能，避免缺圖造成錯誤。

---

## English summary

1. Create your own Cloudflare account; install Node.js LTS, Python 3 and
   Wrangler (`npm install -g wrangler`, `wrangler login`).
2. Copy `config.example.json` to `config.json` and fill it in (mode:
   Emotional Support `"sfw"` or Secret Lover `"nsfw"`; character prompt
   ending with the `[emotion:X]` / `[fact:...]` output rules; PIN-page
   text in your language; outfit slugs starting with `"master"`).
3. **Chat provider — your choice, agent or manual install alike:**
   `chat_provider: "openrouter"` (default, free-first routing) or
   `"openai-compatible"` with any provider exposing
   `POST {chat_base_url}/chat/completions` (OpenAI, Groq, DeepSeek,
   Together, Mistral, xAI, Gemini's OpenAI-compatible endpoint, your
   own https gateway). Set `chat_base_url` (https, no
   `/chat/completions` suffix), `primary_models`, `nsfw_models`,
   `fallback_models` (comma-separated, tried in order; fallback is
   capped by `paid_daily_cap`/`paid_monthly_cap`). The key itself is
   the `CHAT_API_KEY` secret, never config. Native-only APIs without
   an OpenAI-compatible endpoint are not supported. Paid primary
   models charge per reply — set a spending limit on the key too.
4. `wrangler d1 create ai-companion`, put `database_id` in config, then
   `wrangler d1 execute ai-companion --remote --file=./schema.sql`.
5. Prepare media (tables above): required
   `public/assets/hi/master.webp`, `master-closed.webp`,
   `public/assets/bedroom-bg.webp`, `icon-192.png`, `icon-512.png`,
   `apple-touch-icon.png`; optional expression/pose set
   (`expr-<key>`, `pose-<key>`, each with `-closed`, 26 per outfit);
   extra outfits as `<slug>`, `<slug>-expr-<key>`, `<slug>-pose-<key>`
   (each `+ -closed`); optional sex-mode clips
   `public/assets/sex/<slug>.mp4` (22 fixed slugs listed above).
   Either place files under `public/assets/` before `wrangler deploy`,
   or batch direct-upload after deploy with `scripts/seed-assets.py`
   (static 404 falls back to the D1 copy). Selfie/video pool media is
   separate: upload with `scripts/seed-pool.py`, <700KB each.
6. `python3 scripts/configure.py` (once, on a fresh copy), set secrets
   `CHAT_API_KEY`, `APP_PIN`, `SESSION_SECRET`, `UPLOAD_TOKEN` via
   `wrangler secret put`, then `wrangler deploy`.
7. Verify on your phone (PIN, chat, tap, outfit, history) and add to
   home screen. Bust jiggle is off unless you calibrate
   `bust_centers` per image (section 6.5).
