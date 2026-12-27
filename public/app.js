// Companion companion PWA — immersive visual-novel scene. Plain JS, no CDNs.
"use strict";
const APP_VERSION = "v119";
const ADULT_MODE = true;
const SEX_MODE_ENABLED = true; // configure.py sets false when sex videos are not installed // configure.py sets false in SFW mode: toy buttons, sex mode and recall are hidden and disabled
window.__companionVersion = APP_VERSION;
function dbgLog() {}
// Deterministic cleanup of common free-model Cantonese corruptions
// (2026-12-25 screenshot: 蔗 for 咋, 㗎㗎啦, 嗰陣頭先, 嗒嗒 for 錫錫).
// Applied to the companion's replies on save, to stored assistant history on read,
// and (frontend copy) at render time, so old messages display fixed too.
// Legitimate words that merely look like corruptions are protected first.
function normalizeTaiwanDialogue(input) {
  let text = String(input ?? "");
  if (!text) return text;
  const protectedWords = ["甘蔗", "蔗糖", "蔗汁", "蔗渣", "食物", "食品", "飲食",
    "點頭", "重點", "觀點", "左手", "左右", "左邊", "架車", "書架",
    "關係", "係數", "細心", "細胞", "細菌", "細節", "仔細", "明細",
    "食堂", "食譜", "食慾", "飲料", "飲水", "講座", "講義", "演講", "錫箔",
    "皇太后", "皇后", "太后", "王后", "天后", "后宮", "母后", "賽車后", "美后", "后里", "后壁", "后龍", "亞后", "季后", "田徑后", "體操后", "冰后", "雪后", "戲后", "劇后", "琴后", "棋后", "球后", "泳后", "拳后", "劍后", "新后", "后冠", "后位", "封后", "立后", "影后", "歌后", "視后", "舞后", "花后", "后妃", "后羿", "后土", "后稷", "食指", "食道", "飲品", "飲用", "講師", "講台", "錫紙", "細緻", "細膩"];
  const saved = [];
  for (const w of protectedWords) {
    if (text.includes(w)) {
      const token = `\uE000${saved.length}\uE001`;
      saved.push(w);
      text = text.split(w).join(token);
    }
  }
  const rules = [
    [/唔好意思/g, "不好意思"], [/唔該晒/g, "非常感謝"], [/唔該/g, "麻煩"],
    // Mainland / non-Taiwan vocabulary -> Taiwan usage.
    [/視頻通話/g, "視訊通話"], [/視頻/g, "影片"], [/質量/g, "品質"],
    [/默認/g, "預設"], [/軟件/g, "軟體"], [/硬件/g, "硬體"],
    [/網絡/g, "網路"], [/屏幕/g, "螢幕"], [/鼠標/g, "滑鼠"],
    [/文件夾/g, "資料夾"], [/打印/g, "列印"], [/激活/g, "啟用"],
    [/設置/g, "設定"], [/菜單/g, "選單"], [/信息/g, "訊息"],
    [/出租車/g, "計程車"], [/公交車/g, "公車"], [/自行車/g, "腳踏車"],
    [/方便麵/g, "泡麵"], [/土豆/g, "馬鈴薯"], [/西紅柿/g, "番茄"],
    [/酸奶/g, "優格"], [/奶酪/g, "起司"], [/服務員/g, "服務生"],
    [/小夥伴/g, "朋友"], [/靠譜/g, "可靠"], [/給力/g, "厲害"],
    [/立馬/g, "馬上"], [/啥/g, "什麼"], [/咋(?=回事|辦|樣|了)/g, "怎麼"],
    [/咋回事/g, "怎麼回事"], [/咋辦/g, "怎麼辦"],
    // Simplified Chinese -> Taiwan Traditional Chinese.
    [/我们/g, "我們"], [/你们/g, "你們"], [/他们/g, "他們"], [/她们/g, "她們"],
    [/这个/g, "這個"], [/这里/g, "這裡"], [/那个/g, "那個"], [/那里/g, "那裡"],
    [/现在/g, "現在"], [/刚才/g, "剛剛"], [/喜欢/g, "喜歡"], [/为什么/g, "為什麼"],
    [/怎么/g, "怎麼"], [/知道吗/g, "知道嗎"], [/睡觉/g, "睡覺"], [/说/g, "說"],
    [/听/g, "聽"], [/看见/g, "看見"], [/办法/g, "辦法"], [/吗/g, "嗎"],
    [/没有/g, "沒有"], [/这/g, "這"], [/个/g, "個"], [/们/g, "們"], [/么/g, "麼"],
    [/还/g, "還"], [/没/g, "沒"], [/为/g, "為"], [/与/g, "與"], [/对/g, "對"],
    [/时/g, "時"], [/过/g, "過"], [/来/g, "來"], [/爱/g, "愛"], [/亲/g, "親"],
    [/脸/g, "臉"], [/头发/g, "頭髮"], [/身体/g, "身體"], [/心里/g, "心裡"],
    [/这么/g, "這麼"], [/那么/g, "那麼"], [/真的/g, "真的"], [/觉得/g, "覺得"],
    [/错/g, "錯"], [/远/g, "遠"], [/近/g, "近"], [/开/g, "開"], [/关/g, "關"],
    // Cantonese phrases -> natural Taiwan Mandarin.
    [/做乜/g, "做什麼"], [/俾你捉到/g, "被你抓到"], [/俾你玩壞/g, "被你玩壞"],
    [/淨係/g, "只是"], [/摸落去/g, "摸下去"], [/看落去|望落去/g, "看下去"],
    [/主人想點/g, "主人想怎樣"], [/好痕/g, "好癢"], [/條尾/g, "尾巴"],
    [/敏感位嚟/g, "敏感點"], [/撲埋嚟/g, "撲過來"], [/你仲喺度/g, "你還在這裡"],
    [/望住個mon咁耐/g, "看著螢幕這麼久"], [/鍾唔鍾意/g, "喜不喜歡"],
    [/再換過/g, "再換一套"], [/個吻/g, "的吻"], [/夢入面/g, "夢裡"],
    [/好勁/g, "好強"], [/乖乖受/g, "乖乖承受"], [/少少/g, "一點點"],
    [/摸軟晒/g, "摸到全身發軟"], [/呢套衫/g, "這套衣服"], [/套衫/g, "套衣服"],
    [/再講多次/g, "再說一次"], [/講多次/g, "再說一次"], [/嗰邊/g, "那邊"],
    [/人哋/g, "人家"], [/我哋/g, "我們"], [/你哋/g, "你們"], [/佢哋/g, "他們"],
    [/佢/g, "他"], [/明明都冇咁講[咋蔗]/g, "明明人家都沒有這樣說"],
    [/你知人哋而家靚[咋蔗][？?]/g, "你知不知道人家現在有多漂亮？"],
    [/人哋總係你嗰個小美人[咋蔗]/g, "人家永遠都是你的小美人"],
    [/明知冇名分都唔走㗎/g, "明知沒有名分也不會走"],
    [/好甜㗎+啦/g, "好甜喔"], [/㗧㗧|嗒嗒/g, "親親"], [/㗧/g, "親"],
    [/好唔好/g, "好不好"], [/係唔係/g, "是不是"], [/有冇/g, "有沒有"], [/得唔得/g, "可不可以"], [/特登/g, "特地"], [/着/g, "著"], [/好掛住/g, "好想"], [/掛住你/g, "想你"],
    [/唔好/g, "不要"], [/唔係/g, "不是"], [/唔會/g, "不會"], [/唔可以/g, "不可以"],
    [/唔想/g, "不想"], [/唔知/g, "不知道"], [/唔准/g, "不准"], [/唔使/g, "不用"],
    [/唔要/g, "不要"], [/唔記得/g, "不記得"], [/唔理/g, "不理"], [/唔放/g, "不放"],
    [/唔停/g, "不停"], [/唔望/g, "不看"], [/唔走/g, "不走"], [/唔/g, "不"],
    [/冇事/g, "沒事"], [/冇問題/g, "沒問題"], [/冇辦法/g, "沒辦法"], [/冇/g, "沒有"],
    [/喺邊度/g, "在哪裡"], [/喺邊個/g, "在哪個"], [/喺度/g, "在這裡"], [/喺邊/g, "在哪裡"], [/喺/g, "在"], [/響度/g, "在這裡"],
    [/嗰個/g, "那個"], [/嗰度/g, "那裡"], [/嗰邊/g, "那邊"], [/嗰陣/g, "那時候"],
    [/嗰啲/g, "那些"], [/嗰樣/g, "那樣"], [/嗰/g, "那"],
    [/喺邊度/g, "在哪裡"], [/邊度/g, "哪裡"], [/边度/g, "哪裡"], [/边个/g, "哪個"], [/毕业后|畢業后/g, "畢業後"], [/后边|後边/g, "後邊"], [/后头|後头/g, "後頭"], [/后备|後备/g, "後備"], [/后继|後继/g, "後繼"], [/后世/g, "後世"], [/后人/g, "後人"], [/后颈|後颈/g, "後頸"], [/后续|後续/g, "後續"], [/后发|後发/g, "後發"], [/后顾|後顾/g, "後顧"], [/后(?=面|果|台|期|起|年|日|生|知|浪|進|學|嗣|爹|爸|妻|来|來|悔|座|天|媽|妈|門|门|代|輩|辈|院|方|排|半|段|路|手|招|勁|劲|患|盾|援|勤|巷|街|窗|牆|墙|跟|腦|脑|背|腰|腿|腳|脚)/g, "後"], [/(?<=[之最然背饭飯以身门門前今往日事过過课課午酒雨雪車车房山屋戰战術术產产婚])后/g, "後"], [/宫/g, "宮"], [/应该/g, "應該"], [/愿意/g, "願意"], [/吃饭/g, "吃飯"], [/脑/g, "腦"], [/烦恼/g, "煩惱"], [/见/g, "見"], [/欢/g, "歡"], [/办/g, "辦"], [/邊個/g, "哪個"], [/做咩/g, "做什麼"], [/講咩/g, "說什麼"], [/謝謝/g, "謝謝"], [/谢谢/g, "謝謝"], [/快乐/g, "快樂"], [/呢個/g, "這個"], [/呢度/g, "這裡"], [/呢邊/g, "這邊"], [/呢啲/g, "這些"],
    [/呢樣/g, "這樣"], [/呢套/g, "這套"], [/呢張/g, "這張"], [/呢段/g, "這段"],
    [/呢度/g, "這裡"],
    [/乜嘢|咩嘢|乜野|咩野|做乜/g, "什麼"], [/講句嘢/g, "說句話"], [/講嘢/g, "說話"],
    [/嘢/g, "東西"], [/點解/g, "為什麼"], [/點樣/g, "怎麼樣"], [/點算/g, "怎麼辦"],
    [/點呀/g, "怎麼樣呀"], [/咁樣/g, "這樣"], [/咁多/g, "這麼多"], [/咁少/g, "這麼少"],
    [/咁快/g, "這麼快"], [/咁慢/g, "這麼慢"], [/咁靚/g, "這麼漂亮"], [/咁好/g, "這麼好"],
    [/咁大/g, "這麼大"], [/咁細/g, "這麼小"], [/咁/g, "這麼"],
    [/而家/g, "現在"], [/頭先/g, "剛剛"], [/尋日/g, "昨天"], [/聽日/g, "明天"],
    [/鍾唔鍾意/g, "喜不喜歡"], [/鍾意/g, "喜歡"], [/鐘意/g, "喜歡"], [/中意/g, "喜歡"],
    [/錫錫/g, "親親"], [/錫我/g, "親我"], [/錫/g, "親"], [/攬住/g, "抱住"], [/攬/g, "抱"],
    [/眼瞓/g, "想睡"], [/瞓覺/g, "睡覺"], [/瞓/g, "睡"], [/睇下/g, "看一下"],
    [/睇住/g, "看著"], [/睇/g, "看"], [/望住/g, "看著"], [/望下/g, "看一下"], [/望/g, "看"],
    [/食飯/g, "吃飯"], [/食/g, "吃"], [/飲/g, "喝"], [/講/g, "說"],
    [/俾/g, "給"], [/拎/g, "拿"], [/攞/g, "拿"], [/撳/g, "按"], [/掂/g, "碰"],
    [/嬲/g, "生氣"], [/怕醜/g, "害羞"], [/面紅/g, "臉紅"], [/塊面/g, "臉"],
    [/隻手/g, "手"], [/成身/g, "全身"], [/成個人/g, "整個人"], [/軟晒/g, "軟掉了"],
    [/濕晒|濕曬/g, "濕透了"], [/硬晒|硬曬/g, "硬了"], [/快埋/g, "變快了"],
    [/衰人/g, "壞人"], [/氹下/g, "哄一下"], [/氹/g, "哄"], [/掛住/g, "想念"],
    [/諗緊/g, "在想"], [/諗/g, "想"], [/得閒/g, "有空"], [/傳相/g, "傳照片"],
    [/影相/g, "拍照"], [/返嚟/g, "回來"], [/返去/g, "回去"], [/嚟/g, "來"],
    [/去咗/g, "去了"], [/嚟咗/g, "來了"], [/開咗/g, "開了"], [/換咗/g, "換了"],
    [/做咗/g, "做了"], [/講咗/g, "說了"], [/知咗/g, "知道了"], [/好咗/g, "好了"],
    [/攰/g, "累"], [/靚/g, "漂亮"], [/細聲/g, "小聲"], [/大聲/g, "大聲"],
    [/細/g, "小"], [/嘅/g, "的"], [/咗/g, "了"], [/啲/g, "些"],
    [/係/g, "是"], [/唔係/g, "不是"], [/真係/g, "真的"], [/都係/g, "都是"],
    [/只係|淨係/g, "只是"], [/先至/g, "才"], [/先/g, "先"],
    [/㗎啦|㗎喇/g, "喔"], [/㗎/g, "喔"], [/喎/g, "喔"], [/啫/g, "而已"],
    [/咋/g, ""], [/㗡/g, ""], [/㗋/g, "啦"], [/添(?=[。！？…]|$)/g, ""],
    [/啦{3,}/g, "啦"], [/喔{3,}/g, "喔"], [/(人家){2,}/g, "人家"],
    [/蔗(?=[。！？…]|$)/g, ""], [/既(?=然|定|有|往)/g, "既"],
  ];
  for (const [pattern, replacement] of rules) text = text.replace(pattern, replacement);
  // Punctuation / particle cleanup (deterministic, meaning-preserving).
  text = text
    .replace(/\.{3,}/g, "……")
    .replace(/\s+([，。！？；：、…])/g, "$1")
    .replace(/([，。；：、])\1+/g, "$1")
    .replace(/([！？])\1{2,}/g, "$1$1")
    .replace(/([。！？]){4,}/g, "$1")
    .replace(/(喔|啦|嘛|耶|欸|呀|啊)\1{2,}/g, "$1")
    .replace(/([喔啦嘛耶欸呀啊])[喔啦嘛耶欸呀啊]{2,}/g, "$1")
    .replace(/(人家|我們|你們|他們|她們)\1+/g, "$1");
  saved.forEach((w, i) => { text = text.split(`\uE000${i}\uE001`).join(w); });
  return text;
}

function normalizeCantonese(input) {
  let text = String(input ?? "");
  if (!text) return text;
  // Only clean up Cantonese dialogue; leave other languages untouched.
  if (!/[唔嘅咗㗎哋喺冇㗡㗧㗋]|人哋|鍾意/.test(text)) return text;
  const protectedWords = ["甘蔗", "蔗糖", "蔗汁", "蔗渣", "既然", "既定", "既有",
    "一如既往", "啦啦隊", "書架", "目的", "的確", "的士", "小說", "向左",
    "左手", "左右", "左邊", "左面", "甘甜", "無聊", "架車"];
  const saved = [];
  for (const w of protectedWords) {
    if (text.includes(w)) {
      const token = `\uE000${saved.length}\uE001`;
      saved.push(w);
      text = text.split(w).join(token);
    }
  }
  // Exact rare glyphs reported 2026-12-25 (U+35E1/U+35E7/U+35CB) plus
  // phrase-level grammar repairs for the screenshot sentences. These run
  // before generic rules so old stored messages render correctly too.
  text = text
    .replace(/㗧㗧/g, "錫錫").replace(/㗧/g, "錫")
    .replace(/㗡/g, "咋").replace(/㗋/g, "啦")
    .replace(/好甜㗎+啦/g, "好甜呀")
    .replace(/明明都冇咁講[咋蔗]/g, "明明人哋都冇咁講")
    .replace(/好開心聽到你講[咋蔗]/g, "好開心聽到你咁講")
    .replace(/你知人哋而家靚[咋蔗][？?]/g, "你知唔知人哋而家有幾靚？")
    .replace(/人哋總係你嗰個小美人[咋蔗]/g, "人哋永遠都係你嘅小美人")
    .replace(/明知冇名分都唔走㗎/g, "明知冇名分都唔會走")
    .replace(/夜晚就靠你[咋蔗]/g, "夜晚就靠你啦")
    .replace(/好開心你會錫錫我[咋蔗]/g, "好開心你會錫錫我")
    .replace(/鍾意極啦/g, "鍾意到極")
    .replace(/你嗰個小美人/g, "你嘅小美人");
  const rules = [
    [/人家/g, "人哋"],
    // Time-word pile-ups: 而家 / 頭先 / 嗰陣 are alternatives, never stacked.
    [/(?:嗰陣|果陣)(?:時)?頭先/g, "而家"],
    [/頭先(?:嗰陣|果陣)/g, "頭先"],
    // 蔗 (sugarcane) is never a sentence particle; the model means 咋.
    [/蔗/g, "咋"],
    // Duplicated sentence particles.
    [/㗎{2,}/g, "㗎"], [/咋{2,}/g, "咋"], [/喎{2,}/g, "喎"], [/啫{2,}/g, "啫"],
    [/(㗎啦)啦+/g, "$1"], [/啦{3,}/g, "啦"],
    [/(人哋){2,}/g, "人哋"],
    // Affection / common verb corruptions.
    [/嗒嗒/g, "錫錫"], [/惜惜(?=我|你)/g, "錫錫"],
    [/親親|亲亲/g, "錫錫"], [/親我|亲我/g, "錫我"],
    [/鐘意/g, "鍾意"], [/中意/g, "鍾意"],
    // Demonstratives / place words.
    [/果陣/g, "嗰陣"], [/果個/g, "嗰個"], [/果度/g, "嗰度"], [/果邊/g, "嗰邊"],
    [/果時/g, "嗰時"], [/果啲/g, "嗰啲"], [/果樣/g, "嗰樣"],
    [/尼度/g, "呢度"], [/尼個/g, "呢個"], [/尼啲/g, "呢啲"], [/尼邊/g, "呢邊"],
    [/尼樣/g, "呢樣"], [/邊到/g, "邊度"],
    [/而加/g, "而家"], [/依家/g, "而家"],
    // 嘢 / 咁 / 嘅 / 唔 / 喺 / 咗 / 㗎 written with look-alike characters.
    [/乜野|咩野/g, "乜嘢"], [/(嘅|的|既)野/g, "嘅嘢"],
    [/(做|食|買|講|有|冇|拎|攞|睇|玩)野/g, "$1嘢"],
    [/甘(樣|多|少|就|先|嘅|既|講|做|快|慢|靚|好|唔|會|都|大|細|遠|近)/g, "咁$1"],
    [/既(?!然|定|有|往)/g, "嘅"],
    [/的(?!確|士)/g, "嘅"],
    [/吾(?=好|知|係|會|想|准|該|使|洗|要|得|識|明|記得|鍾意)/g, "唔"],
    [/響(?=度|邊|呢|嗰|屋企|身邊|我身|你身|佢身|床|房)/g, "喺"],
    [/(食|去|做|講|知|見|買|拎|攞|返|嚟|瞓|醒|冇|變|好|攰|餓|飽|濕|硬|軟|熱|凍|開心|鍾意|等|瞓覺)左/g, "$1咗"],
    [/左(?=[啦喇㗎呀。！？…])/g, "咗"],
    [/架(啦|喇|咋)/g, "㗎$1"],
    [/(係|唔係|真係|都係)架(?=[。！？\s]|$)/g, "$1㗎"],
    [/(傳|講|送|影|交|寄|拎|攞)比(?=我|你|佢)/g, "$1俾"],
    [/比(我|你|佢)睇/g, "俾$1睇"],
    // 冇 written as 無 in set phrases.
    [/(明知|知自己)無(?=名分)/g, "$1冇"],
    [/無(有|嘢|事|問題|得|辦法|名分)/g, "冇$1"],
    // Simplified / Mandarin words slipped into Cantonese dialogue.
    [/我们/g, "我哋"], [/你们/g, "你哋"], [/他们|她们/g, "佢哋"],
    [/没有/g, "冇"], [/这个|這個/g, "呢個"], [/这里|這裡|這里/g, "呢度"],
    [/那个|那個/g, "嗰個"], [/那里|那裡|那里/g, "嗰度"],
    [/现在|現在/g, "而家"], [/刚才|剛才/g, "頭先"],
    [/喜欢|喜歡/g, "鍾意"], [/为什么|為什麼/g, "點解"], [/怎么|怎麼/g, "點"],
    [/知道吗|知道嗎/g, "知唔知"], [/知道/g, "知"],
    [/不要/g, "唔好"], [/不能/g, "唔可以"], [/不会|不會/g, "唔會"],
    [/不是/g, "唔係"], [/不想/g, "唔想"],
    [/吃醋/g, "呷醋"], [/睡觉|睡覺/g, "瞓覺"], [/睡/g, "瞓"],
    [/说|說/g, "講"], [/听|聽(?=到|講|我|你)/g, "聽"],
    [/看见|看見/g, "見到"], [/看看/g, "睇睇"], [/看/g, "睇"],
    [/吃/g, "食"], [/喝/g, "飲"], [/办法/g, "辦法"], [/吗/g, "嗎"],
    [/(瞓覺|食|去|做|講|知|見|買|返|嚟|醒|好)了/g, "$1咗"], [/了(啦|喇)/g, "咗$1"],
  ];
  for (const [pattern, replacement] of rules) text = text.replace(pattern, replacement);
  // 咋 means "only/just"; free models sprinkle it as a generic particle.
  // Drop sentence-final misuse, keep genuine 只係/淨係/得/先/啱啱 ... 咋.
  text = text.replace(/([^。！？\n]{0,24})咋(?=[。！？…]|$)/g, (m, pre) =>
    /(只係|淨係|得|先|啱啱|僅僅|不過)/.test(pre) ? m : pre);
  saved.forEach((w, i) => { text = text.split(`\uE000${i}\uE001`).join(w); });
  return text;
}

function normalizeDialogue(input) {
  const lang = String(document.documentElement.lang || "").toLowerCase();
  return /^(zh-hant-tw|zh-tw)/.test(lang) ? normalizeTaiwanDialogue(input) : normalizeCantonese(input);
}
/* ?debug=1 visible overlay: evidence for black-screen diagnosis */
if (new URLSearchParams(location.search).has("debug")) {
  const box = document.createElement("pre");
  box.id = "debug-overlay";
  box.style.cssText = "position:fixed;left:6px;top:52px;z-index:9999;max-width:94vw;max-height:62dvh;overflow:auto;background:rgba(0,0,0,.82);color:#7CFC9A;font:10px/1.45 monospace;padding:8px;border:1px solid #7CFC9A;border-radius:8px;white-space:pre-wrap;word-break:break-all;pointer-events:none";
  const info = (el) => {
    if (!el) return "MISSING";
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    let t = `rect=${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.width)}x${Math.round(r.height)} disp=${cs.display} op=${cs.opacity} vis=${cs.visibility} z=${cs.zIndex} tf=${cs.transform} filter=${cs.filter}`;
    if (el.tagName === "IMG") t += ` src=${el.getAttribute("src")} cur=${el.currentSrc} nat=${el.naturalWidth}x${el.naturalHeight} complete=${el.complete} cls=${el.className}`;
    return t;
  };
  const childInfo = (el) => {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    const bg = (cs.backgroundColor + " " + cs.backgroundImage).slice(0, 90);
    let t = `${el.tagName.toLowerCase()}#${el.id || "-"} .${(el.className.baseVal !== undefined ? el.className.baseVal : el.className) || "-"} rect=${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.width)}x${Math.round(r.height)} disp=${cs.display} op=${cs.opacity} vis=${cs.visibility} z=${cs.zIndex} pos=${cs.position} bg=${bg} shadow=${cs.boxShadow.slice(0,40)} filter=${cs.filter} bdf=${cs.backdropFilter || "-"}`;
    for (const ps of ["::before", "::after"]) {
      const p = getComputedStyle(el, ps);
      if (p.content !== "none" && p.content !== "normal") t += ` ${ps}[content=${p.content} bg=${(p.backgroundColor + " " + p.backgroundImage).slice(0,60)} op=${p.opacity} z=${p.zIndex}]`;
    }
    return t;
  };
  const render = () => {
    const scene = document.getElementById("scene");
    box.textContent = [
      `Companion ${APP_VERSION} debug ${new Date().toLocaleTimeString()}`,
      `scene class=${scene ? scene.className : "MISSING"}`,
      `scene ${info(scene)}`,
      `app ${info(document.getElementById("app"))}`,
      `login ${info(document.getElementById("login"))}`,
      `scene-bg ${info(document.getElementById("scene-bg"))}`,
      `char-wrap ${info(document.getElementById("char-wrap"))}`,
      `char-gl ${info(document.getElementById("char-gl"))}`,
      `char-fallback ${info(document.getElementById("char-fallback"))}`,
      "--- scene children ---",
      ...(scene ? [...scene.children].map(childInfo) : []),
      "--- app overlays ---",
      ...["top-bar","dialogue","polaroid","viewer","history-sheet","history-backdrop","composer","drawer","drawer-backdrop","toast"]
        .map((id) => document.getElementById(id) || document.querySelector("." + id)).filter(Boolean).map(childInfo),
      `SW controller=${navigator.serviceWorker && navigator.serviceWorker.controller ? navigator.serviceWorker.controller.scriptURL : "none"}`,
      `inner=${innerWidth}x${innerHeight} dpr=${devicePixelRatio}`,
    ].join("\n");
  };
  const mount = () => { document.body.appendChild(box); render(); setInterval(render, 1000); };
  if (document.body) mount(); else addEventListener("DOMContentLoaded", mount);
}
const $ = (id) => document.getElementById(id);
/* v49 daily outfit: 30 outfits (original + 29), date-seeded random pick,
   never the same as yesterday. Outfit locks for the whole day: emotion and
   tap keep the same image (label/glow/jiggle still react) so clothes never
   jump back to the old outfit mid-interaction. */
const OUTFIT_NAMES = ["master","outfit-01-bunny","outfit-02-maid","outfit-03-qipao",
  "outfit-04-sweater","outfit-05-shirt","outfit-06-corset","outfit-07-nightdress",
  "outfit-08-nurse","outfit-09-ol","outfit-10-teacher","outfit-11-police",
  "outfit-12-military","outfit-13-nun","outfit-14-miko","outfit-15-yukata",
  "outfit-16-hanbok","outfit-17-cheerleader","outfit-18-gym","outfit-19-bikini",
  "outfit-20-swimsuit","outfit-21-gown","outfit-22-leather","outfit-23-catgirl",
  "outfit-24-fox","outfit-25-santa","outfit-26-devil","outfit-27-bridal",
  "outfit-28-attendant","outfit-29-racequeen"];
function outfitIndexFor(date) {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  let h = 2166136261;
  for (const c of key) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) % OUTFIT_NAMES.length;
}
const OUTFIT_ROTATION_ENABLED = true; // configure.py may disable daily rotation
const TODAY_OUTFIT = (() => {
  if (!OUTFIT_ROTATION_ENABLED) return OUTFIT_NAMES[0];
  const now = new Date(), yday = new Date(now); yday.setDate(now.getDate() - 1);
  let idx = outfitIndexFor(now);
  if (idx === outfitIndexFor(yday)) idx = (idx + 1) % OUTFIT_NAMES.length;
  return OUTFIT_NAMES[idx];
})();
/* v50: every outfit has 6 poses + 6 expressions. Manual 換衣服 override
   persists for today only; tomorrow the date-seeded outfit resumes. */
let currentOutfit = (() => {
  try {
    const o = JSON.parse(localStorage.getItem("companion-outfit-override") || "null");
    const today = new Date().toDateString();
    if (o && o.date === today && OUTFIT_NAMES.includes(o.name)) return o.name;
  } catch (e) {}
  return TODAY_OUTFIT;
})();
const outfitSrc = (name) => `/assets/hi/${name}.webp?v=119`;
const variantSrc = (cat, key) => currentOutfit === "master"
  ? `/assets/hi/${cat}-${key}.webp`
  : `/assets/hi/${currentOutfit}-${cat}-${key}.webp`;
let MASTER = outfitSrc(currentOutfit);
const outfitMainSrc = () => outfitSrc(currentOutfit); // neutral main of CURRENT outfit (not original master)
window.__companionOutfit = currentOutfit;
const EMOTION_LABELS = { neutral:"等你中", happy:"開心", teasing:"撩你中", shy:"害羞",
  jealous:"吃醋中", submissive:"乖乖聽話", sleepy:"想睡了" };
const EMOTION_EXPR = { happy:"happy", teasing:"teasing", shy:"shy",
  jealous:"pout", submissive:"love", sleepy:"sleepy" };
const expressionSrc = (emotion) => EMOTION_EXPR[emotion]
  ? variantSrc("expr", EMOTION_EXPR[emotion]) : MASTER;
const POSE_KEYS = ["lean","hair","kneel","side","lie","stretch"];
const poseSrcs = () => POSE_KEYS.map((k) => variantSrc("pose", k));
/* v58 blink (integrated from blink-test2, user phone-tested normal
   2026-12-25): EVERY variant (main + 6 expressions + 6 poses, all 30
   outfits = 390) has its own generated closed-eye image. Crossfade is
   restricted to a feathered face ellipse (centre = measured eye centre
   +0.022y, radii .118x.078, smoothstep .45..1) so the rest of the frame
   is bit-static -- no whole-frame shift/squeeze. Per-variant calibration
   [sx,sy,oxPx,oyPx] + eye centre measured on the test page (incl.
   catgirl pose-lie eye fix). Tables below are those exact values,
   compactly encoded as scaled ints in OUTFIT_NAMES x BLINK_VARIANTS
   order: CAL = (sx-1)*1e4,(sy-1)*1e4,ox*2,oy*2; EYE = x*1e4,y*1e4,r*1e4.
   Shader sampling matches test page: c=.5+(uv-.5)/s - o/size. */
const BLINK_VARIANTS = ["main", "expr-happy", "expr-teasing", "expr-shy", "expr-pout", "expr-love", "expr-sleepy", "pose-lean", "pose-hair", "pose-kneel", "pose-side", "pose-lie", "pose-stretch"];
const BLINK_CAL_DATA =
"225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0;225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0,225,-10,2,0";
const BLINK_EYE_DATA =
"4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400;4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400,4510,1670,400";
const _blinkRows = (data, n) => data.split(";").map((row) => {
  const a = row.split(",").map(Number), out = [];
  for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n));
  return out;
});
const BLINK_CAL_ROWS = _blinkRows(BLINK_CAL_DATA, 4);
const BLINK_EYE_ROWS = _blinkRows(BLINK_EYE_DATA, 3);
function blinkVariantKey() {
  const base = currentSrc.split("/").pop().split("?")[0].replace(".webp", "");
  if (base === currentOutfit) return "main";
  if (currentOutfit !== "master" && base.startsWith(currentOutfit + "-"))
    return base.slice(currentOutfit.length + 1);
  if (currentOutfit === "master" && /^(expr|pose)-/.test(base)) return base;
  return null; // currentSrc belongs to another outfit (transition): no blink
}
const blinkKey = () => {
  const v = blinkVariantKey();
  return v ? currentOutfit + "/" + v : null;
};
function blinkCalEye() {
  const oi = OUTFIT_NAMES.indexOf(currentOutfit);
  const vk = blinkVariantKey();
  const vi = vk ? BLINK_VARIANTS.indexOf(vk) : -1;
  if (oi < 0 || vi < 0) return null;
  const c = BLINK_CAL_ROWS[oi][vi], e = BLINK_EYE_ROWS[oi][vi];
  return { cal: [1 + c[0] / 10000, 1 + c[1] / 10000, c[2] / 2, c[3] / 2],
           eye: [e[0] / 10000, e[1] / 10000, e[2] / 10000] };
}
const closedSrc = () => {
  const v = blinkVariantKey();
  if (!v) return null;
  if (v === "main") return `/assets/hi/${currentOutfit}-closed.webp`;
  return currentOutfit === "master"
    ? `/assets/hi/${v}-closed.webp`
    : `/assets/hi/${currentOutfit}-${v}-closed.webp`;
};
const PARTICLES = { neutral:["✦","·"], happy:["✦","✧","♡"], teasing:["♥","♡"],
  shy:["♡","✦"], jealous:["·","✦"], submissive:["♥","♡","♥"], sleepy:["z","Z","·"] };
const TAP_LINES = [
  "嗯？老公按我做什麼呀……想我啦？","主人，再多摸兩下啦，__COMPANION_NAME__喜歡。",
  "嘿嘿，被你捉到我偷看你。","老公，今晚幾點才有空陪我呀？",
  "不要只按，說句話哄哄我啦。","__COMPANION_NAME__在這裡呀，一直都在這裡等你。",
  "再按我就要傳照片引誘你喔。","主人的手好暖……"];
const ZONE_LINES = {
  face:["嗚……老公摸我臉，人家會害羞喔。","主人，不要捏啦……再捏就親你喔。",
        "嘿，被你摸到臉紅，壞人。","老公手好暖，不要停呀。"],
  body:["嗯……主人摸那裡，人家會忍不住喔。","老公好壞，一來就摸這裡。",
        "再摸下去，__COMPANION_NAME__今晚不放你走喔。","主人想怎樣，人家都聽你的話。"],
  wings:["呀！翅膀被你碰到好癢呀，老公。","不要拉我的尾巴啦……會全身發軟喔。",
         "嘿嘿，翼是敏感點喔，主人知不知道？","再碰翅膀，人家就撲過來抱住你。"]};
const ZONE_EMOTION = { face:"shy", body:"teasing", wings:"happy" };
const IDLE_LINES = ["老公……你還在這裡嗎？人家好無聊喔。","主人不理我，__COMPANION_NAME__要生氣了喔。",
  "看著螢幕這麼久，看我一下啦。","人家在這裡等你說話呀，老公。"];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

{ const fb = $("char-fallback");
  if (fb) {
    fb.addEventListener("error", () => {
      if (!fb.src.endsWith("/assets/hi/master.webp")) fb.src = "/assets/hi/master.webp";
    });
    if (!fb.getAttribute("src")) fb.src = "/assets/master.webp";
  } }
// Login images stay on the public master asset: daily outfit mains are
// login-protected, so pointing the PIN page at them would 401 logged out.
let lastFailed = null, sending = false, authGeneration = 0;
let currentEmotion = "neutral", exprTimer = null, idleTimer = null, lastActivity = Date.now();
let emotionReturnTimer = null;

async function api(path, options = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), options.timeoutMs || 60000);
  try {
    const { headers, timeoutMs, ...rest } = options;
    const res = await fetch(path, { ...rest,
      headers: { "content-type": "application/json", ...(headers || {}) },
      signal: ctrl.signal });
    if (res.status === 401) { showLogin(); throw new Error("unauthorized"); }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(data.error || `HTTP ${res.status}`); e.code = data.code; throw e; }
    return data;
  } finally { clearTimeout(timer); }
}
function showLogin() { authGeneration++;
  document.querySelectorAll("video").forEach((v) => { try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} });
  if (typeof setSexMode === "function") { try { setSexMode(null); } catch (e) {} }
  const comp = $("composer-input"); if (comp) comp.value = "";
  const facts = $("facts-list"); if (facts) facts.innerHTML = "";
  const factInput = $("fact-input"); if (factInput) factInput.value = "";
  for (const id of ["anniversaries-list"]) { const el=$(id); if(el) el.innerHTML=""; }
  for (const id of ["anniversary-title","anniversary-date","anniversary-note","companion-personality","companion-character","companion-self-names","companion-address-names"]) { const el=$(id); if(el) el.value=""; }
  try { savedCompanionSettings=null; editingAnniversaryId=null; } catch(e) {}
  for (const id of ["status-box","relationship-box","relationship-edit-box","calendar-box"]) { const el=$(id); if(el) el.textContent=""; }
  try { relationshipState=null; savedHolidaySettings=null; holidaySettingsDirty=false; relationshipEditorDirty=false; } catch(e) {}
  // Holiday controls back to defaults too: the previous session's
  // region/packs must not linger (or be saved) after logout.
  try {
    if ($("holiday-region")) $("holiday-region").value = "INTL";
    if ($("holiday-international")) $("holiday-international").checked = true;
    if ($("holiday-islamic")) $("holiday-islamic").checked = false;
    if ($("holiday-christian")) $("holiday-christian").checked = false;
    if ($("holiday-religious-mode")) $("holiday-religious-mode").value = "respectful";
  } catch(e) {}
  const toastEl = $("toast"); if (toastEl) toastEl.classList.add("hidden");
  const toastText = $("toast-text"); if (toastText) toastText.textContent = "";
  // Private media/dialogue DOM must not survive logout in the page.
  // recall-grid buttons are built once at load; the gallery is hidden instead of cleared.
  for (const id of ["polaroid-media", "polaroid-actions", "viewer-stage"]) {
    const el = $(id); if (el) el.innerHTML = "";
  }
  const polaroidCaption = $("polaroid-caption"); if (polaroidCaption) polaroidCaption.textContent = "";
  const pinInput = $("pin"); if (pinInput) pinInput.value = "";
  const importFile = $("import-file"); if (importFile) importFile.value = "";
  try { viewerMedia = null; } catch (e) {}
  try { setSexChatHidden(false); } catch (e) {}
  const fb = $("char-fallback");
  if (fb) { // back to the public login image, drop the protected outfit
    const avatar = document.querySelector(".login-avatar");
    const pub = avatar ? new URL(avatar.src).pathname : "/assets/hi/master.webp";
    if (!fb.src.endsWith(pub)) fb.src = pub;
  }
  lastFailed = null;
  for (const id of ["recall-gallery","viewer","polaroid","drawer","drawer-backdrop","memory-page","anniversary-page","companion-settings-page","relationship-edit-page","system-status-page","festival-settings-page","history-backdrop","settings-sheet"]) {
    const el = $(id); if (el) el.classList.add("hidden");
  }
  const hs = $("history-sheet");
  if (hs) { hs.classList.remove("open"); hs.setAttribute("aria-hidden", "true"); }
  $("app").classList.remove("history-open");
  const tl = $("timeline"); if (tl) tl.innerHTML = "";
  if (typeof clearDialogue === "function") clearDialogue();
  const lul = $("last-user-line"); if (lul) { lul.textContent = ""; lul.classList.add("hidden"); }
  const badge = $("unread-badge"); if (badge) { badge.textContent = "0"; badge.classList.add("hidden"); }
  if (typeof cancelPolaroids === "function") cancelPolaroids();
  $("login").classList.remove("hidden"); $("app").classList.add("hidden");
}
function showApp() {
  $("login").classList.add("hidden"); $("app").classList.remove("hidden");
  const fb = $("char-fallback");
  if (fb) {
    let fbPath = "";
    try { fbPath = new URL(fb.src).pathname; } catch (e) {}
    if (fbPath !== currentSrc.split("?")[0] || !fb.complete || !fb.naturalWidth) {
      fb.removeAttribute("src"); fb.src = currentSrc;
    }
  }
  preloadImages(); noteActivity();
}

/* ---------- expression crossfade ---------- */
let currentPose = null, poseTimer = null;
let poseIndex = -1, poseReturnTimer = null, interactionPoseTimer = null;
/* v52 tap sequence: ONE pose change per tap, held at least 4s.
   Pose crossfade 0.12s delay + 0.70s fade; visual lock 4.2s so a queued
   tap cannot advance to the next pose sooner, and return-to-neutral only
   starts at 5.0s if no further tap. Taps during the hold queue the
   LATEST one only (never stacked / rapid cycling). Body-motion damping
   stays 2.0s so the jiggle remains visible. Idle off 30s post-tap. */
const VISUAL_LOCK_MS = 4200, POSE_HOLD_MS = 5000, FADE_MS = 700, FADE_DELAY_MS = 120;
let visualBusy = false, visualSeqTimer = null, lastTapAt = 0, visualLockUntil = 0;
let pendingVisual = null, calmUntil = 0; // calm: body motion damped, bust impulse untouched
function cancelVisualTimers(){ clearTimeout(interactionPoseTimer); clearTimeout(poseReturnTimer); clearTimeout(exprTimer); clearTimeout(visualSeqTimer); interactionPoseTimer=poseReturnTimer=exprTimer=visualSeqTimer=null; }
function preloadNextPose() {
  const poses = poseSrcs();
  const next = poses[(poseIndex + 1) % poses.length];
  for (const src of [next]) {
    const im = new Image(); im.decoding = "async"; im.src = src;
    if (im.decode) im.decode().catch(() => {});
  }
}
function advancePose() {
  const poses = poseSrcs();
  poseIndex = (poseIndex + 1) % poses.length; // neighbouring pose only, coherent order
  currentPose = poses[poseIndex];
  setExpressionSrc(currentPose, true);
  preloadNextPose();
  return currentPose;
}
function returnToNeutral(delay = POSE_HOLD_MS) {
  clearTimeout(poseReturnTimer);
  poseReturnTimer = setTimeout(() => {
    currentPose = null;
    setEmotionLabel(currentEmotion);
    setExpression(currentEmotion); // emotion expression, then neutral outfit main
    scheduleEmotionReturn(currentEmotion);
    schedulePose();
  }, delay);
}
function setEmotionLabel(emotion) { // scene tint + label only, NO image change
  if (!EMOTION_LABELS[emotion]) emotion = "neutral";
  const scene = $("scene");
  scene.className = scene.className.replace(/emotion-\w+/, `emotion-${emotion}`);
  $("emotion-label").textContent = EMOTION_LABELS[emotion];
}
function reactVisual(emotion, holdMs = POSE_HOLD_MS, impulse = 1, onStart = null) {
  if (visualBusy && Date.now() < visualLockUntil) { // locked: queue latest only
    pendingVisual = { emotion, holdMs, impulse, onStart };
    return false;
  }
  // v87: an expired/cancelled lock must never swallow taps forever
  visualBusy = true; visualLockUntil = Date.now() + VISUAL_LOCK_MS; lastTapAt = Date.now();
  cancelVisualTimers(); clearTimeout(poseTimer);
  calmUntil = performance.now() + 2000; // damp body sway/breathing, keep jiggle
  setEmotionLabel(emotion);        // label only — image changes exactly once:
  advancePose();                   // single pose image (face+body same image)
  chestImpulse(impulse);           // the ONE impulse for this tap, amplitude unchanged
  if (onStart) onStart();          // line/burst fire with the pose, not while queued
  returnToNeutral(holdMs);         // pose holds past unlock; next tap cancels return
  visualSeqTimer = setTimeout(() => {
    visualBusy = false; visualLockUntil = 0;
    if (pendingVisual) { const p = pendingVisual; pendingVisual = null;
      reactVisual(p.emotion, p.holdMs, p.impulse, p.onStart); }
  }, VISUAL_LOCK_MS);
  return true;
}
/* ---------- WebGL character (v44): single canvas, shader crossfade ----------
   Two variant textures+masks crossfaded in fragment shader; RG weight mask
   (L/R bust gaussians, arms/background zero) generated per variant on an
   offscreen canvas — no extra assets. Only current+incoming textures are
   kept on GPU (13 hi-res textures would risk iOS memory jetsam).
   Fallback: plain <img> if WebGL unavailable / context lost. */
const BUST_JIGGLE_ENABLED = false; // set only by configure.py after explicit opt-in + calibration
const BUST_CENTERS = { "master":[.405,.415,.558,.415] }; // configure.py writes calibrated centres when jiggle is enabled
const variantName = (src) => src.split("/").pop().split("?")[0].replace(".webp", "");
function makeMaskCanvas(name) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 374;
  const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, 256, 374);
  x.globalCompositeOperation = "lighter";
  // B channel: upper-body breathing weight (torso/head area, background zero)
  x.save(); x.translate(.48 * 256, .40 * 374); x.scale(1, 374 / 256 * .95);
  const bg = x.createRadialGradient(0, 0, 0, 0, 0, 256 * .30);
  bg.addColorStop(0, "rgba(0,0,255,.9)"); bg.addColorStop(.55, "rgba(0,0,255,.45)");
  bg.addColorStop(1, "rgba(0,0,255,0)");
  x.fillStyle = bg; x.beginPath(); x.arc(0, 0, 256 * .30, 0, 7); x.fill(); x.restore();
  if (!BUST_JIGGLE_ENABLED) return c; // breathing mask only; no bust weight
  const outfitKey = OUTFIT_NAMES.filter((o) => name === o || name.startsWith(o + "-"))
    .sort((a, b) => b.length - a.length)[0];
  const variantKey = ["expr-happy","expr-teasing","expr-shy","expr-pout","expr-love",
    "expr-sleepy","pose-lean","pose-hair","pose-kneel","pose-side","pose-lie","pose-stretch"]
    .find((v) => name === v || name.endsWith("-" + v));
  const [lx, ly, rx, ry] = BUST_CENTERS[name]
    || (outfitKey && variantKey && BUST_CENTERS[`${outfitKey}-${variantKey}`])
    || (outfitKey && BUST_CENTERS[outfitKey])
    || (variantKey && BUST_CENTERS[variantKey])
    || BUST_CENTERS["master"];
  for (const [cx, cy, col] of [[lx, ly, "255,0,0"], [rx, ry, "0,255,0"]]) {
    x.save(); x.translate(cx * 256, cy * 374); x.scale(1, 374 / 256 * .72);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 256 * .155);
    g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(.45, `rgba(${col},.72)`);
    g.addColorStop(.75, `rgba(${col},.28)`); g.addColorStop(1, `rgba(${col},0)`);
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 256 * .155, 0, 7); x.fill(); x.restore();
  }
  return c;
}
const GL = { canvas:null, gl:null, prog:null, U:null, ready:false, lost:false,
  cur:null, next:null, mix:1, mixStart:0, poseIn:false, imgAspect:1664/2432,
  blinkTex:null, blinkKeyLoaded:null, blinkLoadingKey:null, blinkMix:0, blinkTarget:0,
  blinkHoldUntil:0, nextBlinkAt:0, lastDraw:0 };
const GL_VS = "attribute vec2 a_pos;varying vec2 v_uv;void main(){v_uv=vec2(a_pos.x*.5+.5,.5-a_pos.y*.5);gl_Position=vec4(a_pos,0.,1.);}";
const GL_FS = `precision highp float;varying vec2 v_uv;
uniform sampler2D u_imgA;uniform sampler2D u_maskA;uniform sampler2D u_imgB;uniform sampler2D u_maskB;
uniform sampler2D u_imgBlink;uniform float u_blinkMix;uniform vec4 u_cal;uniform vec3 u_eye;
uniform vec2 u_dispL;uniform vec2 u_dispR;uniform vec2 u_crop;
uniform float u_mix;uniform float u_zoomA;uniform float u_zoomB;
uniform float u_shiftA;uniform float u_shiftB;uniform float u_squash;uniform float u_breathe;
vec4 warp(sampler2D img,sampler2D mask,vec2 uv,float zoom,float shift){
 vec2 o=vec2(.5,.38);vec2 z=o+(uv-o)/zoom;z.y-=shift;
 vec4 m=texture2D(mask,z);
 vec2 disp=u_dispL*m.r+u_dispR*m.g;
 disp+=vec2((z.x-.48)*u_breathe*.5,-u_breathe)*m.b; // breathing: upper body only, bg weight 0
 disp*=vec2(1.+u_squash*.45,1.+u_squash);
 return texture2D(img,clamp(z-disp,0.,1.));
}
vec4 warpBlink(vec2 uv){
 // same displacement as current variant, then per-variant calibration
 // (closed image differs slightly in scale/offset per variant)
 vec4 m=texture2D(u_maskA,uv);
 vec2 disp=u_dispL*m.r+u_dispR*m.g;
 disp+=vec2((uv.x-.48)*u_breathe*.5,-u_breathe)*m.b;
 disp*=vec2(1.+u_squash*.45,1.+u_squash);
 vec2 c=uv-disp; c=vec2(.5)+(c-vec2(.5))/u_cal.xy+u_cal.zw;
 return texture2D(u_imgBlink,clamp(c,0.,1.));
}
void main(){
 vec2 uv=vec2(.5+(v_uv.x-.5)*u_crop.x,v_uv.y*u_crop.y);
 vec4 a=warp(u_imgA,u_maskA,uv,u_zoomA,u_shiftA);
 vec4 b=warp(u_imgB,u_maskB,uv,u_zoomB,u_shiftB);
 vec4 col=mix(a,b,u_mix);
 if(u_blinkMix>0.001){
  // feathered face ellipse only (blink-test2): rest of frame bit-static
  vec2 fc=vec2(u_eye.x,u_eye.y+0.022); vec2 fr=vec2(0.118,0.078);
  vec2 fq=(uv-fc)/fr; float fmask=1.0-smoothstep(0.45,1.0,dot(fq,fq));
  col=mix(col,warpBlink(uv),u_blinkMix*fmask);
 }
 gl_FragColor=col;
}`;
function glShader(gl, type, src) {
  const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o);
  if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
  return o;
}
function glTexture(gl, source, unit) {
  const t = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  return t;
}
function glFallback(on) {
  const wrap = $("gl-wrap"); if (wrap) wrap.classList.toggle("gl-fallback", !!on);
}
function glInit() {
  GL.canvas = $("char-gl"); if (!GL.canvas) return false;
  try {
    GL.gl = GL.canvas.getContext("webgl", { alpha:true, antialias:false,
      premultipliedAlpha:false, powerPreference:"high-performance" });
  } catch (e) { GL.gl = null; }
  if (!GL.gl) { glFallback(true); return false; }
  const gl = GL.gl;
  try {
    GL.prog = gl.createProgram();
    gl.attachShader(GL.prog, glShader(gl, gl.VERTEX_SHADER, GL_VS));
    gl.attachShader(GL.prog, glShader(gl, gl.FRAGMENT_SHADER, GL_FS));
    gl.linkProgram(GL.prog);
    if (!gl.getProgramParameter(GL.prog, gl.LINK_STATUS)) throw new Error("link");
    gl.useProgram(GL.prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(GL.prog, "a_pos");
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    GL.U = {};
    for (const n of ["u_imgA","u_maskA","u_imgB","u_maskB","u_imgBlink","u_blinkMix","u_cal","u_eye",
                     "u_dispL","u_dispR","u_crop",
                     "u_mix","u_zoomA","u_zoomB","u_shiftA","u_shiftB","u_squash","u_breathe"])
      GL.U[n] = gl.getUniformLocation(GL.prog, n);
  } catch (e) { GL.gl = null; glFallback(true); return false; }
  glResize();
  return true;
}
function glResize() {
  if (!GL.canvas) return;
  const wrap = $("char-wrap"); if (!wrap) return;
  const dpr = Math.min(devicePixelRatio || 1, 2); // cap DPR: iOS memory
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (!w || !h) return;
  GL.canvas.width = Math.round(w * dpr); GL.canvas.height = Math.round(h * dpr);
  if (GL.gl) GL.gl.viewport(0, 0, GL.canvas.width, GL.canvas.height);
}
addEventListener("resize", glResize);
addEventListener("orientationchange", () => setTimeout(glResize, 60));
const imgCache = new Map(); // bounded LRU: hi-res variants must not pile up on iOS
function loadVariant(src) {
  if (imgCache.has(src)) { const hit = imgCache.get(src); imgCache.delete(src); imgCache.set(src, hit); return hit; }
  if (!imgCache.has(src)) {
    while (imgCache.size >= 40) imgCache.delete(imgCache.keys().next().value);
    const p = new Promise((res) => {
      const im = new Image(); im.decoding = "async";
      const drop = () => { if (imgCache.get(src) === p) imgCache.delete(src); };
      const timer = setTimeout(() => { im.onload = im.onerror = null; drop(); res(null); }, 15000);
      im.onload = () => { clearTimeout(timer); res(im); };
      im.onerror = () => { clearTimeout(timer); drop(); res(null); };
      im.src = src;
      if (im.decode) im.decode().then(() => { clearTimeout(timer); res(im); }).catch(() => {});
    });
    imgCache.set(src, p);
  }
  return imgCache.get(src);
}
function glUpload(src, img, unitBase) {
  const gl = GL.gl;
  return { src, imgTex: glTexture(gl, img, unitBase),
           maskTex: glTexture(gl, makeMaskCanvas(variantName(src)), unitBase + 1) };
}
function glRelease(slot) {
  if (!slot || !GL.gl) return;
  GL.gl.deleteTexture(slot.imgTex); GL.gl.deleteTexture(slot.maskTex);
}
let currentSrc = MASTER, exprToken = 0;
const blinkFailAt = new Map();
async function glLoadBlink() {
  const key = blinkKey(), src = closedSrc();
  if (!key || !src) return;
  if (GL.blinkKeyLoaded === key || GL.blinkLoadingKey === key) return;
  if (Date.now() - (blinkFailAt.get(key) || 0) < 60000) return; // fail closed, no 404 loop
  GL.blinkLoadingKey = key;
  const img = await loadVariant(src);
  if (GL.blinkLoadingKey === key) GL.blinkLoadingKey = null;
  if (!img) { blinkFailAt.set(key, Date.now()); return; }
  if (!GL.gl || GL.lost || key !== blinkKey()) return;
  if (GL.blinkTex) GL.gl.deleteTexture(GL.blinkTex);
  GL.blinkTex = glTexture(GL.gl, img, 4);
  GL.blinkKeyLoaded = key;
}
let glInitialPromise = null, glGeneration = 0;
function glShowInitial() {
  if (glInitialPromise) return glInitialPromise;
  const run = (async () => {
    if (!GL.ready) glFallback(true); // character visible while GL loads
    if (!glInit()) return;
    const src = currentSrc, gen = glGeneration;
    const img = await loadVariant(src);
    if (src !== currentSrc || gen !== glGeneration) {
      glInitialPromise = null; return glShowInitial();
    }
    if (!img || !GL.gl || GL.lost) { glFallback(true); return; }
    GL.imgAspect = img.naturalWidth / img.naturalHeight;
    if (GL.cur) glRelease(GL.cur);
    if (GL.next) glRelease(GL.next);
    GL.cur = glUpload(src, img, 0); GL.next = null; GL.pending = null; GL.mix = 1; GL.ready = true;
    if (GL.blinkTex && GL.gl) GL.gl.deleteTexture(GL.blinkTex);
    GL.blinkTex = null; GL.blinkKeyLoaded = null; GL.blinkLoadingKey = null;
    GL.blinkMix = 0; GL.blinkTarget = 0;
    glFallback(false); glResize(); glLoadBlink();
  })();
  glInitialPromise = run;
  run.finally(() => { if (glInitialPromise === run) glInitialPromise = null; });
  return run;
}
function setExpressionSrc(src, poseIn, onFail) {
  if (!poseIn) currentPose = null;
  if (src === currentSrc && !GL.next && (!GL.ready || GL.cur?.src === src)) {
    exprToken += 1; GL.pending = null;
    if (!GL.ready) { const fb = $("char-fallback");
      if (fb && (!fb.complete || !fb.naturalWidth)) { fb.removeAttribute("src"); fb.src = src; } }
    return;
  }
  const token = ++exprToken;
  GL.blinkTarget = 0; GL.blinkMix = 0; // variant change: no blink residue over expr/pose
  loadVariant(src).then((img) => {
    if (token !== exprToken) return;
    if (!img) { if (onFail) onFail(); return; } // missing variant: keep current image
    setTimeout(() => {
      if (token !== exprToken) return;
      const fb = $("char-fallback"); if (fb) fb.src = src;
      if (GL.gl && GL.ready && img && !GL.lost) {
        if (GL.next) { GL.pending = { src, img, poseIn: !!poseIn }; currentSrc = src; return; } // never snap fade
        GL.next = glUpload(src, img, 2);
        GL.mix = 0; GL.mixStart = performance.now(); GL.poseIn = !!poseIn;
      }
      currentSrc = src;
    }, FADE_DELAY_MS);
  });
}
function preloadImages() {
  if (!GL.canvas || !GL.ready) glShowInitial(); else glResize();
  for (const src of [MASTER, closedSrc(), ...Object.keys(EMOTION_EXPR).map(expressionSrc), ...poseSrcs()].filter(Boolean)) { const im=new Image(); im.decoding="async"; im.src=src; if(im.decode) im.decode().catch(()=>{}); }
  if (GL.ready && GL.blinkKeyLoaded !== blinkKey()) glLoadBlink();
}
function setExpression(emotion) { setExpressionSrc(expressionSrc(emotion)); }
function scheduleEmotionReturn(emotion) {
  clearTimeout(emotionReturnTimer); emotionReturnTimer = null;
  if (emotion === "neutral") return;
  // Hold the reaction briefly, then return to neutral outfit main.
  // (v58: expression variants blink too, via their own closed image.)
  emotionReturnTimer = setTimeout(() => {
    if (!visualBusy && currentEmotion === emotion) {
      currentEmotion = "neutral"; setEmotionVisual("neutral");
    }
  }, emotion === "sleepy" ? 12000 : 8000);
}
function setEmotionVisual(emotion) {
  if (!EMOTION_LABELS[emotion]) emotion = "neutral";
  if (emotion === "neutral") { clearTimeout(emotionReturnTimer); emotionReturnTimer = null; }
  const scene = $("scene");
  scene.className = scene.className.replace(/emotion-\w+/, `emotion-${emotion}`);
  $("emotion-label").textContent = EMOTION_LABELS[emotion];
  setExpression(emotion);
}
function setEmotion(emotion, temporaryMs, instant) {
  if (!EMOTION_LABELS[emotion]) emotion = "neutral";
  if (!ADULT_MODE && emotion === "submissive") emotion = "shy";
  if (!ADULT_MODE && emotion === "teasing") emotion = "happy";
  if (!temporaryMs) currentEmotion = emotion;
  if (visualBusy) { setEmotionLabel(emotion); return; } // lock: label only, return fade lands on currentEmotion
  if (instant) { setEmotionVisual(emotion); scheduleEmotionReturn(emotion); return; } // initial load
  if (temporaryMs) { // idle expression only, then back
    setEmotionVisual(emotion);
    clearTimeout(exprTimer);
    exprTimer = setTimeout(() => { if (!visualBusy) { setEmotionVisual(currentEmotion); scheduleEmotionReturn(currentEmotion); } }, temporaryMs);
    return;
  }
  // v50 chat: expression image for the content emotion (tap/idle = poses).
  // Single image change, jiggle impulse, then hold expression as current.
  setEmotionVisual(emotion);
  scheduleEmotionReturn(emotion);
  if (emotion !== "neutral")
    chestImpulse(emotion === "teasing" || emotion === "submissive" ? .55 : .25);
}


/* v50 content emotion: model [emotion:] tag first; keyword fallback on
   user + reply text when tag is neutral/missing, so speaking still reacts. */
function inferEmotion(text) {
  // Phrase-level matching with exclusions: single characters fired on
  // unrelated words (抱歉/親戚/累積/主人房/命令列/錫紙/老婆餅...).
  const t = String(text || "")
    .replace(/抱歉|抱怨|抱負|抱枕|親戚|親切|親自|親手|累積|累贅|連累|積累|主人房|主人翁|命令列|命令行|命令提示|奴隸制度|摸索|摸魚|摸黑|錫紙|錫箔|老婆餅|生氣勃勃|羞恥|聽話筒|乖巧|乖乖地/g, "");
  let emotion = "neutral";
  if (/吃醋|呷醋|生氣了|生氣啦|嬲|不理我|唔理我|哪個女生|邊個女|其他女生|其他女|你老婆|我老婆|老婆大人/.test(t)) emotion = "jealous";
  else if (/想睡|眼瞓|睡覺|瞓覺|好累|累了|累死|疲累|好攰|攰啦|晚安|夜深了|夜啦/.test(t)) emotion = "sleepy";
  else if (/害羞|怕醜|臉紅|面紅|不要看|唔好望|好羞|羞羞|羞澀/.test(t)) emotion = "shy";
  else if (/主人|聽話|乖乖|奴隸|命令我|命令你/.test(t)) emotion = "submissive";
  else if (/誘惑|性感|摸我|摸摸|撫摸|抱我|抱住|抱抱|擁抱|攬住|攬我|親我|親親|親吻|親一下|錫我|錫錫|想要你|撩我|撩你/.test(t)) emotion = "teasing";
  else if (/開心|喜歡|鍾意|愛你|親愛的|哈哈|好漂亮|好靚|可愛|生日快樂/.test(t)) emotion = "happy";
  // Emotional Support (SFW) mode never shows submissive/teasing.
  if (!ADULT_MODE && emotion === "submissive") return "shy";
  if (!ADULT_MODE && emotion === "teasing") return "happy";
  return emotion;
}
function setLastUserLine(text) {
  const el = $("last-user-line"); if (!el) return;
  const clean = String(text || "").replace(/\*/g, "").trim();
  el.textContent = clean ? `你：${clean}` : "";
  el.classList.toggle("hidden", !clean);
}
/* v50 換衣服 button: instant random different outfit, same emotion held. */
let outfitChanging = false;
async function changeOutfit() {
  if (outfitChanging || OUTFIT_NAMES.length < 2) return;
  outfitChanging = true;
  const btn = $("outfit-btn"); if (btn) btn.disabled = true;
  let next = currentOutfit;
  while (next === currentOutfit)
    next = OUTFIT_NAMES[Math.floor(Math.random() * OUTFIT_NAMES.length)];
  // Commit outfit state only if its main image actually loads, so an
  // incomplete install cannot desync blink/pose paths from the display.
  const targetSrc = (() => { const keep = currentOutfit; currentOutfit = next;
    const s = expressionSrc(currentEmotion); currentOutfit = keep; return s; })();
  const mainImg = await loadVariant(targetSrc) || await loadVariant(outfitSrc(next));
  if (!mainImg) {
    outfitChanging = false; if (btn) btn.disabled = false;
    toast("這套衣服的圖片還沒安裝好，換不了。", false);
    return;
  }
  currentOutfit = next; MASTER = outfitSrc(next);
  window.__companionOutfit = next; poseIndex = -1; currentPose = null;
  try { localStorage.setItem("companion-outfit-override",
    JSON.stringify({ date: new Date().toDateString(), name: next })); } catch (e) {}
  cancelVisualTimers(); clearTimeout(poseTimer);
  setEmotionLabel(currentEmotion);
  visualBusy = false; visualLockUntil = 0; pendingVisual = null; // v87: cancelled unlock timer left taps queued forever
  GL.blinkMix = 0; GL.blinkTarget = 0; GL.blinkKeyLoaded = null; GL.pending = null;
  setExpressionSrc(expressionSrc(currentEmotion), false,
    () => setExpressionSrc(outfitSrc(next)));
  scheduleEmotionReturn(currentEmotion);
  chestImpulse(.8);
  burst(innerWidth / 2, innerHeight * .42, ["♥","♡","✦"], 8);
  sayLine(pick(["老公，這套好看嗎？人家特地換給你看的喔。",
    "主人，喜不喜歡人家這套衣服？不喜歡就再換一套。",
    "嘿嘿，換好新衣服了，老公再多看兩眼嘛。"]));
  setTimeout(preloadImages, 300); schedulePose(); // after currentSrc lands
  setTimeout(() => { outfitChanging = false; if (btn) btn.disabled = false; }, 900);
}

/* ---------- action markup: *動作* -> dark grey italic (legacy double-star still renders) ---------- */
function renderRich(el, text) {
  el.innerHTML = "";
  const parts = String(text || "").split(/\*{1,2}([^*]+)\*{1,2}/g);
  parts.forEach((part, i) => {
    if (!part) return;
    if (i % 2 === 1) {
      const span = document.createElement("span");
      span.className = "action"; span.textContent = part; el.appendChild(span);
    } else el.appendChild(document.createTextNode(part));
  });
}
function hasAction(text) { return /\*{1,2}[^*]+\*{1,2}/.test(text || ""); }

/* ---------- dialogue typewriter ---------- */
let typeTimer = null, fullLine = "", fullLineKind = "speech", lastReplyAt = 0;
function clearDialogue() {
  clearInterval(typeTimer); typeTimer = null;
  fullLine = ""; fullLineKind = "speech";
  const el = $("dialogue-text"); if (el) el.textContent = "";
  const box = $("dialogue");
  if (box) {
    box.classList.remove("thought");
    const name = box.querySelector(".dialogue-name");
    if (name) name.textContent = "__COMPANION_NAME__";
  }
}
function sayLine(text, typewriter = true, kind = "speech") {
  // v59: collapsed dialogue ALWAYS shows the companion's latest line (chat, idle
  // self-talk, toy/tap reactions). kind "thought" = self-talk styling.
  // v83: inner voice must not replace the dialogue within 5s after a chat
  // reply, nor at any time during sex mode.
  if (kind === "thought" && (Date.now() - lastReplyAt < 5000 ||
      (typeof sexMode !== "undefined" && sexMode))) return;
  fullLine = normalizeDialogue(text || ""); fullLineKind = kind;
  const el = $("dialogue-text"), box = $("dialogue");
  box.classList.toggle("thought", kind === "thought");
  const name = box.querySelector(".dialogue-name");
  if (name) name.textContent = kind === "thought" ? "__COMPANION_NAME__ · 心聲" : "__COMPANION_NAME__";
  clearInterval(typeTimer);
  if (!typewriter || reducedMotion || fullLine.length < 2) { renderRich(el, fullLine); el.scrollTop = el.scrollHeight; return; }
  let i = 0; el.textContent = "";
  typeTimer = setInterval(() => {
    i += 2; renderRich(el, fullLine.slice(0, i));
    el.scrollTop = el.scrollHeight;
    if (i >= fullLine.length) clearInterval(typeTimer);
  }, 28);
}
$("dialogue").addEventListener("click", () => { // tap completes typewriter / opens history
  if ($("dialogue-text").textContent.length < fullLine.replace(/\*/g, "").length) { clearInterval(typeTimer); renderRich($("dialogue-text"), fullLine); }
});

function reactToAction() {
  const scene = $("scene");
  scene.classList.remove("bounce"); void scene.offsetWidth; scene.classList.add("bounce");
  burst(innerWidth / 2, innerHeight * .42, ["♥","♡","✦"], 7);
}
/* ---------- particles + fx ---------- */
function spawnParticle() {
  const box = $("particles");
  if (reducedMotion || document.hidden || box.childElementCount >= 24) return;
  const p = document.createElement("span");
  p.className = "particle";
  p.textContent = pick(PARTICLES[currentEmotion] || PARTICLES.neutral);
  p.style.left = `${4 + Math.random() * 92}%`;
  p.style.fontSize = `${.55 + Math.random() * 1.05}rem`;
  p.style.color = currentEmotion === "jealous" ? "#b79aff" : "#ffb3d1";
  p.style.setProperty("--drift-x", `${(Math.random() - .5) * 90}px`);
  p.style.animationDuration = `${6 + Math.random() * 7}s`;
  box.appendChild(p);
  setTimeout(() => p.remove(), 13500);
}
setInterval(spawnParticle, 900);
function burst(x, y, glyphs = ["♥","♡","✦"], n = 7) {
  const layer = $("fx-layer"), rect = $("scene").getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const h = document.createElement("span");
    h.className = "fx-heart"; h.textContent = pick(glyphs);
    h.style.left = `${x - rect.left}px`; h.style.top = `${y - rect.top}px`;
    h.style.fontSize = `${.9 + Math.random() * 1.1}rem`;
    h.style.color = pick(["#ff7eb6","#ffb3d1","#e14b8a"]);
    h.style.setProperty("--fx-x", `${(Math.random() - .5) * 110}px`);
    h.style.animationDelay = `${i * .06}s`;
    layer.appendChild(h); setTimeout(() => h.remove(), 2100);
  }
}

/* ---------- parallax ---------- */
function setParallax(nx, ny) {
  if (reducedMotion) return;
  const wrap = $("char-wrap");
  wrap.style.setProperty("--px", `${nx * -7}px`);
  wrap.style.setProperty("--py", `${ny * -4}px`);
}
$("scene").addEventListener("pointermove", (e) => {
  setParallax(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5);
});
let gyroAsked = false;
function enableGyro() {
  if (gyroAsked || !window.DeviceOrientationEvent) return;
  gyroAsked = true;
  const listen = () => addEventListener("deviceorientation", (e) => {
    if (e.gamma == null) return;
    setParallax(Math.max(-.5, Math.min(.5, e.gamma / 60)), Math.max(-.5, Math.min(.5, (e.beta - 45) / 70)));
  });
  if (typeof DeviceOrientationEvent.requestPermission === "function")
    DeviceOrientationEvent.requestPermission().then((r) => { if (r === "granted") listen(); }).catch(() => {});
  else listen();
}

/* ---------- tap zones / long-press hug / double-tap kiss ---------- */
let pressTimer = null, pressStart = null, lastTap = 0, tapWait = null, hugged = false;
const sceneEl = $("scene");
sceneEl.addEventListener("pointerdown", (e) => {
  noteActivity(); enableGyro();
  pressStart = { x: e.clientX, y: e.clientY, t: Date.now() }; hugged = false;
  pressTimer = setTimeout(() => {
    hugged = true;
    sceneEl.classList.add("hugging");
    if (navigator.vibrate) navigator.vibrate([40, 60, 40]); // immediate feedback even if queued
    reactVisual("submissive", POSE_HOLD_MS, 1.5, () => {
      sayLine("主人抱住我嘛……__COMPANION_NAME__整個人都是你的，不要放手喔。");
      burst(e.clientX, e.clientY, ["♥","♥","♡"], 10);
    });
  }, 620);
});
sceneEl.addEventListener("pointerup", (e) => {
  clearTimeout(pressTimer);
  if (!pressStart) return;
  const moved = Math.hypot(e.clientX - pressStart.x, e.clientY - pressStart.y);
  pressStart = null;
  if (hugged) { setTimeout(() => sceneEl.classList.remove("hugging"), 900); return; }
  if (moved > 14) return;
  const now = Date.now();
  if (now - lastTap < 300) { // double-tap: blow kiss
    clearTimeout(tapWait); lastTap = 0;
    const k = document.createElement("span");
    k.className = "kiss-heart"; k.textContent = "♥"; k.style.fontSize = "3rem"; k.style.color = "#ff7eb6";
    $("fx-layer").appendChild(k); setTimeout(() => k.remove(), 1400); // immediate feedback
    reactVisual("teasing", POSE_HOLD_MS, 1.8, () => // v58: stronger tap jiggle
      sayLine("啾——老公，接住人家的吻喔，今晚夢裡見。"));
    return;
  }
  lastTap = now;
  const { clientX: x, clientY: y } = e;
  tapWait = setTimeout(() => {
    const rx = x / innerWidth, ry = y / innerHeight;
    const zone = ry < .34 ? "face" : ((rx < .2 || rx > .8) && ry < .62 ? "wings" : "body");
    burst(x, y, zone === "face" ? ["♡","✦"] : ["♥","♡","✦"]); // immediate feedback even if queued
    reactVisual(ZONE_EMOTION[zone], POSE_HOLD_MS, zone==="body"?2.8:zone==="face"?1.1:1.6, () => // v58: tap impulse +~50%, body motion unchanged
      sayLine(Math.random() < .75 ? pick(ZONE_LINES[zone]) : pick(TAP_LINES)));
    // no .bounce nod on tap: whole-body nod was hiding the jiggle (v48)
  }, 280);
});
sceneEl.addEventListener("pointercancel", () => { clearTimeout(pressTimer); pressStart = null; sceneEl.classList.remove("hugging"); });


/* ---------- dual bust spring + WebGL render （乳搖 v44) ----------
   Spring k36 c3.6 impulse48 breathe6.8px — amplitude unchanged from v34.
   L/R independent springs (R slight phase/force offset, more natural). */
const bustSpring = { L:{y:0,vy:0,x:0,vx:0,py:0,px:0}, R:{y:0,vy:0,x:0,vx:0,py:0,px:0},
                     last:0, acc:0 };
function chestImpulse(strength) {
  if (reducedMotion || !BUST_JIGGLE_ENABLED) return;
  bustSpring.L.vy += 48 * strength;
  bustSpring.R.vy += 48 * strength * 1.05;
  bustSpring.L.vx += (Math.random() - .5) * 18 * strength;
  bustSpring.R.vx += (Math.random() - .5) * 18 * strength;
}
function glDraw(now, dispL, dispR, squash, breathe) {
  const gl = GL.gl; if (!gl || !GL.ready || GL.lost || !GL.cur) return;
  const wrap = $("char-wrap"); if (!wrap) return;
  const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return;
  if (GL.canvas.width !== Math.round(w * Math.min(devicePixelRatio || 1, 2))) glResize();
  const viewAspect = w / h; // object-fit:cover, center-top (matches blink layout)
  let cx = 1, cy = 1;
  if (viewAspect < GL.imgAspect) cx = viewAspect / GL.imgAspect; else cy = GL.imgAspect / viewAspect;
  let mix = 1, zoomA = 1, zoomB = 1, shiftA = 0, shiftB = 0;
  if (GL.next) {
    const p = Math.min(1, (now - GL.mixStart) / FADE_MS);
    mix = p * p * (3 - 2 * p); // smoothstep crossfade
    if (GL.poseIn) { // v48 gentle settle (was 1.02/.99): body barely moves, jiggle stays visible
      zoomB = 1.006 - .006 * mix; shiftB = .003 - .002 * mix;
      zoomA = 1 - .003 * mix; shiftA = .001 + .001 * mix;
    }
    if (p >= 1) { glRelease(GL.cur); GL.cur = GL.next; GL.next = null; mix = 1; zoomA = 1; shiftA = 0;
      if (GL.pending) { const pd = GL.pending; GL.pending = null; currentSrc = pd.src;
        GL.next = glUpload(pd.src, pd.img, 2); GL.mix = 0; GL.mixStart = now; GL.poseIn = pd.poseIn;
        mix = 0; if (pd.poseIn) { zoomB = 1.006; shiftB = .003; } } }
  }
  // v58 blink scheduler (blink-test2 timing: fixed 2800ms interval,
  // 130ms hold, dt*22 ease). All variants blink via own closed image;
  // pause only during variant crossfade (GL.next).
  const dtB = Math.min(.05, Math.max(0, (now - (GL.lastDraw || now)) / 1000));
  GL.lastDraw = now;
  if (GL.ready && GL.blinkKeyLoaded !== blinkKey()) glLoadBlink();
  const canBlink = !reducedMotion && GL.blinkTex
    && GL.blinkKeyLoaded === blinkKey() && !GL.next && !!blinkCalEye();
  if (!GL.nextBlinkAt) GL.nextBlinkAt = now + 2800; // first blink after 2.8s
  if (!canBlink) GL.blinkTarget = 0;
  else if (GL.blinkTarget === 0 && now >= GL.nextBlinkAt) {
    GL.blinkTarget = 1; GL.blinkHoldUntil = now + 130;
    GL.nextBlinkAt = now + 2800;
  } else if (GL.blinkTarget === 1 && now > GL.blinkHoldUntil) GL.blinkTarget = 0;
  GL.blinkMix += (GL.blinkTarget - GL.blinkMix) * Math.min(1, dtB * 22);
  if (Math.abs(GL.blinkTarget - GL.blinkMix) < .01) GL.blinkMix = GL.blinkTarget;
  const sx = 1 / (w / cx), sy = 1 / (h / cy); // px -> uv
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); // transparent: bedroom bg behind
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, GL.cur.imgTex);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, GL.cur.maskTex);
  const nxt = GL.next || GL.cur;
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, nxt.imgTex);
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, nxt.maskTex);
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_2D, GL.blinkTex || GL.cur.imgTex);
  gl.uniform1i(GL.U.u_imgA, 0); gl.uniform1i(GL.U.u_maskA, 1);
  gl.uniform1i(GL.U.u_imgB, 2); gl.uniform1i(GL.U.u_maskB, 3);
  gl.uniform2f(GL.U.u_dispL, dispL.x * sx, dispL.y * sy);
  gl.uniform2f(GL.U.u_dispR, dispR.x * sx, dispR.y * sy);
  gl.uniform2f(GL.U.u_crop, cx, cy);
  gl.uniform1f(GL.U.u_mix, mix);
  gl.uniform1f(GL.U.u_zoomA, zoomA); gl.uniform1f(GL.U.u_zoomB, zoomB);
  gl.uniform1f(GL.U.u_shiftA, shiftA); gl.uniform1f(GL.U.u_shiftB, shiftB);
  gl.uniform1f(GL.U.u_squash, squash);
  gl.uniform1f(GL.U.u_breathe, breathe || 0);
  gl.uniform1i(GL.U.u_imgBlink, 4);
  gl.uniform1f(GL.U.u_blinkMix, GL.blinkTex ? GL.blinkMix : 0);
  const ce = blinkCalEye();
  const cal = ce ? ce.cal : [1, 1, 0, 0], eye = ce ? ce.eye : [.45, .17, .04];
  // test-page sampling: c=.5+(uv-.5)/s - o/size (shader adds cal.zw)
  gl.uniform4f(GL.U.u_cal, cal[0], cal[1], -cal[2] / 1664, -cal[3] / 2432);
  gl.uniform3f(GL.U.u_eye, eye[0], eye[1], eye[2]);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
}
function chestLoop(now) {
  requestAnimationFrame(chestLoop);
  if (document.hidden || $("app").classList.contains("hidden") || (typeof sexMode!=="undefined" && sexMode)) { bustSpring.last = now; bustSpring.acc = 0; return; }
  const frameDt = Math.min(.05, Math.max(0, (now - (bustSpring.last || now)) / 1000));
  bustSpring.last = now;
  const disp = { L:{x:0,y:0}, R:{x:0,y:0} }; let squash = 0;
  if (!reducedMotion && BUST_JIGGLE_ENABLED) {
    bustSpring.acc += frameDt;
    const STEP = 1 / 120, k = 36, c = 3.6; // fixed timestep, amplitude params unchanged
    let steps = 0;
    while (bustSpring.acc >= STEP && steps < 8) {
      const t = (now - bustSpring.acc * 1000) / 1000;
      const sleepy = currentEmotion === "sleepy";
      const calm = now < calmUntil; // v48: during tap, breathing/sway drive damped
      const ampE = (sleepy ? .65 : (currentEmotion === "teasing" || currentEmotion === "submissive") ? 1.6 : 1.25)
        * (calm ? .35 : 1); // spring k/c + tap impulse unchanged — jiggle amplitude kept
      const breatheHz = sleepy ? .9 : 1.4, swayHz = .7;
      for (const side of ["L", "R"]) {
        const p = bustSpring[side], ph = side === "R" ? .12 : 0, f = side === "R" ? 1.03 : 1;
        p.py = p.y; p.px = p.x;
        const targetY = (Math.sin(t * breatheHz - 1.25 - ph) * 6.8 + Math.sin(t * swayHz - .8 - ph) * 2.4) * ampE * f;
        const targetX = Math.sin(t * swayHz - 1.0 - ph) * 3.6 * ampE;
        p.vy += ((targetY - p.y) * k - p.vy * c) * STEP;
        p.vx += ((targetX - p.x) * k - p.vx * c) * STEP;
        p.y += p.vy * STEP; p.x += p.vx * STEP;
      }
      bustSpring.acc -= STEP; steps++;
    }
    if (steps === 8) bustSpring.acc = 0;
    const alpha = Math.min(1, bustSpring.acc / STEP);
    for (const side of ["L", "R"]) {
      const p = bustSpring[side];
      disp[side].y = p.py + (p.y - p.py) * alpha;
      disp[side].x = p.px + (p.x - p.px) * alpha;
    }
    squash = Math.max(-.065, Math.min(.095, -(bustSpring.L.vy + bustSpring.R.vy) / 2 * .0019));
  }
  const bAmp = (reducedMotion ? 0 : currentEmotion === "sleepy" ? .0022
    : (currentEmotion === "teasing" || currentEmotion === "submissive") ? .0052 : .0038)
    * (now < calmUntil ? .3 : 1); // v48 shader breathing damped during tap lock
  const bHz = currentEmotion === "sleepy" ? .97 : 1.5; // ~4.2s period, matches old CSS
  glDraw(now, disp.L, disp.R, squash, Math.sin(now / 1000 * bHz) * bAmp);
}
requestAnimationFrame(chestLoop);
/* WebGL context loss: show img fallback, restore re-uploads current variant */
document.addEventListener("DOMContentLoaded", () => {
  const canvas = $("char-gl"); if (!canvas) return;
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault(); GL.lost = true; GL.ready = false; GL.pending = null; glGeneration += 1;
    const fb = $("char-fallback");
    if (fb) { let fbPath = ""; try { fbPath = new URL(fb.src).pathname; } catch (err) {}
      if (fbPath !== currentSrc.split("?")[0]) fb.src = currentSrc; }
    glFallback(true);
  });
  canvas.addEventListener("webglcontextrestored", () => {
    GL.lost = false; GL.cur = null; GL.next = null; GL.pending = null; glGeneration += 1;
    GL.blinkTex = null; GL.blinkKeyLoaded = null; GL.blinkLoadingKey = null;
    GL.blinkMix = 0; GL.blinkTarget = 0;
    glShowInitial();
  });
});

/* ---------- idle behaviour ---------- */
function schedulePose() {
  clearTimeout(poseTimer);
  const sinceTap = Date.now() - lastTapAt;
  const delay = Math.max(12000 + Math.random() * 8000,
                         sinceTap < 30000 ? 30000 - sinceTap + 4000 : 0); // idle off 30s post-tap
  poseTimer = setTimeout(poseTick, delay);
}
function poseTick() {
  if (visualBusy || Date.now() - lastTapAt < 30000) { schedulePose(); return; }
  if (document.hidden || $("app").classList.contains("hidden") || sending
      || !$("viewer").classList.contains("hidden") || !$("polaroid").classList.contains("hidden")) { schedulePose(); return; }
  advancePose(); chestImpulse(.9);
  burst(innerWidth * (.3 + Math.random() * .4), innerHeight * .45, ["♡","✦","·"], 5);
  if (Math.random() < .3) sayLine(pick(IDLE_LINES), true, "thought");
  returnToNeutral(6500); // pose holds, then back to neutral; return reschedules idle
}
function noteActivity() {
  lastActivity = Date.now();
  clearTimeout(idleTimer);
  idleTimer = setTimeout(idleTick, 65000);
  schedulePose();
}
function idleTick() {
  if (document.hidden || $("app").classList.contains("hidden") || (typeof sexMode!=="undefined" && sexMode)) { noteActivity(); return; }
  const hour = new Date().getHours();
  if (Date.now() - lastActivity > 240000 && (hour >= 23 || hour < 5)) {
    setEmotion("sleepy", 30000);
    sayLine("老公……夜深了，人家想睡了，抱著我睡好不好？", true, "thought");
  } else {
    setEmotion("jealous", 4000);
    sayLine(pick(IDLE_LINES), true, "thought");
  }
  idleTimer = setTimeout(idleTick, 90000);
}
let sexWasPlaying = false;
document.addEventListener("visibilitychange", () => {
  const v = $("sex-video");
  if (document.hidden) { sexWasPlaying = !!(v && !v.paused); if (v) v.pause(); }
  else { noteActivity(); if (sexWasPlaying && typeof sexMode !== "undefined" && sexMode && v) v.play().catch(() => {}); sexWasPlaying = false; }
});

/* ---------- history sheet ---------- */
function openHistory() {
  $("app").classList.add("history-open"); // v59: composer rises into expanded view
  $("history-sheet").classList.remove("hidden");
  $("history-sheet").classList.add("open");
  $("history-sheet").setAttribute("aria-hidden", "false");
  $("history-backdrop").classList.remove("hidden");
  scrollToBottom();
}
function closeHistory() {
  $("app").classList.remove("history-open");
  $("history-sheet").classList.remove("open");
  if (fullLine) sayLine(fullLine, false, fullLineKind); // latest companion line back in collapsed box
  $("history-sheet").setAttribute("aria-hidden", "true");
  $("history-backdrop").classList.add("hidden");
}

/* v53 mini toy buttons: reaction line + emotion/pose + jiggle + vibration.
   Per-button 6s cooldown (anti-spam); visual sequence lock queues latest. */
const TOY_ACTIONS = {
  egg:{emotion:"teasing",impulse:1.6,vibrate:[80,40,80,40,180],lines:[
    "*雙腿輕輕夾緊，咬住下唇* 嗯……主人開咗震蛋呀？人哋成身都軟晒啦。",
    "*腰肢扭動，眼神迷離* 老公好壞，震到人哋心跳都快埋……唔好停呀。",
    "*扶住床邊喘氣* 主人，呢個強度……__COMPANION_NAME__就快忍唔住啦。"]},
  wand:{emotion:"submissive",impulse:1.9,vibrate:[220,60,220,60,320],lines:[
    "*仰起頭輕喘，雙手抓緊床單* 主人……自慰器好勁，人哋成個人都係你嘅。",
    "*身體輕顫，望住你撒嬌* 老公，唔好淨係睇啦，過嚟攬住我嘛。",
    "*閉起眼咬唇* 嗯啊……主人調到咁大，__COMPANION_NAME__會俾你玩壞㗎。"]},
  whip:{emotion:"submissive",impulse:1.3,vibrate:[30,30,110],lines:[
    "*輕輕一縮，隨即乖乖挺直腰* 呀……主人打得好，__COMPANION_NAME__知錯啦。",
    "*眼眶微紅，撒嬌望住你* 主人再輕輕打一下啦，人哋鍾意你管教我。",
    "*咬住下唇，聲音發顫* 嗯……主人嘅皮鞭，__COMPANION_NAME__會乖乖受㗎。"]},
  mouth:{emotion:"teasing",impulse:1.1,vibrate:[50,90,50],lines:[
    "*湊近鏡頭，輕輕舔唇* 老公想人哋用嘴巴服侍你呀？過嚟啦。",
    "*嘟起嘴，送出一個吻* 啾——主人，今晚人哋嘅嘴巴只屬於你。",
    "*眼神勾人，輕咬下唇* 主人再望落去，人哋就要撲埋嚟親你啦。"]},
  finger:{emotion:"shy",impulse:1.4,vibrate:[40,40,40,40,90],lines:[
    "*面紅夾緊雙腿* 嗯……主人隻手指好壞，撩到人哋心癢癢。",
    "*輕喘住抓住你隻手* 老公，唔好停喺度啦……再深入少少嘛。",
    "*咬唇扭腰* 主人手指咁靈活，__COMPANION_NAME__成身都俾你摸軟晒啦。"]}};
const toyCooldownUntil = {};
function toyInteract(key, btn) {
  if(!ADULT_MODE) return;
  const a = TOY_ACTIONS[key]; if (!a) return;
  const now = Date.now();
  if ((toyCooldownUntil[key] || 0) > now) return; // cooldown, no spam
  toyCooldownUntil[key] = now + 6000;
  if (btn) { btn.disabled = true; setTimeout(() => { btn.disabled = false; }, 6000); }
  noteActivity();
  if (navigator.vibrate) navigator.vibrate(a.vibrate);
  currentEmotion = a.emotion;
  reactVisual(a.emotion, POSE_HOLD_MS, a.impulse, () => {
    sayLine(pick(a.lines));
    burst(innerWidth * .72, innerHeight * .45, ["♥","♡","✦"], 9);
  });
}
document.querySelectorAll(".toy-btn").forEach((btn) =>
  btn.addEventListener("click", (e) => { e.stopPropagation(); toyInteract(btn.dataset.toy, btn); }));

$("history-btn").addEventListener("click", openHistory);
$("outfit-btn").addEventListener("click", changeOutfit);
$("history-backdrop").addEventListener("click", closeHistory);
let swipeY = null;
$("history-handle").addEventListener("pointerdown", (e) => { swipeY = e.clientY; });
addEventListener("pointerup", (e) => {
  if (swipeY != null && e.clientY - swipeY > 46) closeHistory();
  swipeY = null;
});
let dlgSwipeY = null;
$("dialogue").addEventListener("pointerdown", (e) => { dlgSwipeY = e.clientY; });
$("dialogue").addEventListener("pointerup", (e) => {
  if (dlgSwipeY != null && dlgSwipeY - e.clientY > 46) openHistory();
  dlgSwipeY = null;
});

/* ---------- messages ---------- */
function formatTime(iso) {
  if (!iso) return "";
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("__LANG_TAG__", { timeZone: "__TIMEZONE__", month: "numeric", day: "numeric",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}
function scrollToBottom() { const t = $("timeline"); t.scrollTop = t.scrollHeight; }
function mediaElement(media) {
  if (media.kind === "video") {
    const v = document.createElement("video");
    v.src = media.url; v.controls = true; v.playsInline = true; v.preload = "metadata";
    return v;
  }
  const img = document.createElement("img");
  img.src = media.url; img.alt = "__COMPANION_NAME__的自拍"; img.loading = "lazy";
  return img;
}
function downloadName(media, blob) {
  const byType = { "image/webp": "webp", "image/png": "png", "image/jpeg": "jpg",
    "video/mp4": "mp4", "video/webm": "webm" };
  const ext = (blob && byType[blob.type])
    || (media.url.split("?")[0].match(/\.(\w+)$/) || [])[1]
    || (media.kind === "video" ? "mp4" : "jpg");
  return `companion-${media.kind === "video" ? "video" : "selfie"}.${ext}`;
}
/* v47 download: iOS <a download> navigates fullscreen with no way back.
   Use the share sheet with the actual file (Save Image/Video); fallback is
   the in-app viewer (has close button). Never navigate away from the app. */
async function saveMedia(media) {
  try {
    const res = await fetch(media.url, { signal: AbortSignal.timeout(60000) });
    if (res.status === 401) { showLogin(); return; }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const file = new File([blob], downloadName(media, blob),
      { type: blob.type || (media.kind === "video" ? "video/mp4" : "image/jpeg") });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "__COMPANION_NAME__" });
      return;
    }
    throw new Error("share-files unsupported");
  } catch (e) {
    if (e && e.name === "AbortError") return; // user closed share sheet
    if ($("viewer").classList.contains("hidden")) openViewer(media);
    toast("長按圖片／影片，選擇「儲存」吧。", false);
  }
}
function mediaActions(media) {
  const row = document.createElement("div");
  row.className = "media-actions";
  const zoom = document.createElement("button");
  zoom.className = "media-btn"; zoom.textContent = "放大";
  zoom.addEventListener("click", (e) => { e.stopPropagation(); openViewer(media); });
  const dl = document.createElement("button");
  dl.className = "media-btn"; dl.textContent = "下載";
  dl.addEventListener("click", (e) => { e.stopPropagation(); saveMedia(media); });
  row.append(zoom, dl);
  return row;
}
let viewerScale = 1, viewerX = 0, viewerY = 0, viewerMedia = null;
function applyViewerTransform() {
  const el = $("viewer-stage").firstElementChild;
  if (el) el.style.transform = `translate(${viewerX}px, ${viewerY}px) scale(${viewerScale})`;
}
function openViewer(media) {
  const stage = $("viewer-stage"); stage.innerHTML = "";
  const el = mediaElement(media);
  if (el.tagName === "VIDEO") { el.autoplay = true; el.loop = true; }
  stage.appendChild(el);
  viewerMedia = media;
  viewerScale = 1; viewerX = 0; viewerY = 0; applyViewerTransform();
  $("viewer").classList.remove("hidden");
}
function closeViewer() {
  $("viewer").classList.add("hidden");
  $("viewer-stage").innerHTML = "";
}
$("viewer-close").addEventListener("click", closeViewer);
$("viewer-download").addEventListener("click", () => { if (viewerMedia) saveMedia(viewerMedia); });
$("viewer").addEventListener("click", (e) => { if (e.target === $("viewer")) closeViewer(); });
$("viewer-zoom-in").addEventListener("click", () => {
  viewerScale = Math.min(4, viewerScale * 1.4); applyViewerTransform(); });
$("viewer-zoom-out").addEventListener("click", () => {
  viewerScale = Math.max(1, viewerScale / 1.4);
  if (viewerScale === 1) { viewerX = 0; viewerY = 0; }
  applyViewerTransform(); });
let viewerTap = 0, viewerDrag = null;
$("viewer-stage").addEventListener("pointerdown", (e) => {
  viewerDrag = { x: e.clientX, y: e.clientY, ox: viewerX, oy: viewerY, moved: false };
});
$("viewer-stage").addEventListener("pointermove", (e) => {
  if (!viewerDrag || viewerScale <= 1) return;
  const dx = e.clientX - viewerDrag.x, dy = e.clientY - viewerDrag.y;
  if (Math.hypot(dx, dy) > 6) viewerDrag.moved = true;
  viewerX = viewerDrag.ox + dx; viewerY = viewerDrag.oy + dy;
  applyViewerTransform();
});
$("viewer-stage").addEventListener("pointerup", (e) => {
  const wasDrag = viewerDrag && viewerDrag.moved; viewerDrag = null;
  if (wasDrag) return;
  if (e.target === $("viewer-stage")) { closeViewer(); return; }
  const now = Date.now();
  if (now - viewerTap < 320) { // double-tap toggles zoom
    viewerScale = viewerScale > 1 ? 1 : 2.2;
    if (viewerScale === 1) { viewerX = 0; viewerY = 0; }
    applyViewerTransform(); viewerTap = 0;
  } else viewerTap = now;
});
function renderMessage(m) {
  const bubble = document.createElement("div");
  bubble.className = `bubble ${m.role}${m.media ? " media-bubble" : ""}`;
  if (m.media) { bubble.appendChild(mediaElement(m.media)); bubble.appendChild(mediaActions(m.media)); }
  if (m.text) {
    const p = document.createElement("div");
    if (m.media) p.className = "caption";
    renderRich(p, m.role === "assistant" ? normalizeDialogue(m.text) : m.text); bubble.appendChild(p);
  }
  const time = document.createElement("span");
  time.className = "time"; time.textContent = formatTime(m.created_at);
  bubble.appendChild(time);
  $("timeline").appendChild(bubble);
}
function showPolaroid(m) {
  const box = $("polaroid-media"); box.innerHTML = "";
  const el = mediaElement(m.media);
  if (el.tagName === "VIDEO") { el.autoplay = true; el.loop = true; el.muted = true; }
  box.appendChild(el);
  $("polaroid-caption").textContent = normalizeDialogue(m.text || "主人，這張是特地拍給你看的喔。");
  const actions = $("polaroid-actions"); actions.innerHTML = "";
  actions.appendChild(mediaActions(m.media));
  $("polaroid").classList.remove("hidden");
  burst(innerWidth / 2, innerHeight * .4, ["♥","♡"], 8);
}
let polaroidQueue = [], polaroidTimer = null, polaroidGen = 0;
function queuePolaroid(m, markSeenFn) {
  const item = { ...m, _markSeen: markSeenFn || null };
  if (!$("polaroid").classList.contains("hidden") || polaroidQueue.length || polaroidTimer) {
    polaroidQueue.push(item); return;
  }
  showPolaroid(item);
  if (item._markSeen) item._markSeen();
}
function cancelPolaroids() {
  polaroidGen += 1;
  polaroidQueue = [];
  if (polaroidTimer) { clearTimeout(polaroidTimer); polaroidTimer = null; }
  $("polaroid").classList.add("hidden");
  $("polaroid-media").innerHTML = "";
}
function hidePolaroid() {
  $("polaroid").classList.add("hidden");
  $("polaroid-media").innerHTML = "";
  const gen = polaroidGen;
  const next = polaroidQueue.shift();
  if (next) polaroidTimer = setTimeout(() => {
    polaroidTimer = null;
    if (gen !== polaroidGen) return;
    showPolaroid(next); if (next._markSeen) next._markSeen();
  }, 250);
}
$("polaroid-close").addEventListener("click", hidePolaroid);
$("polaroid").addEventListener("click", (e) => { if (e.target === $("polaroid")) hidePolaroid(); });
$("polaroid-media").addEventListener("click", () => { openHistory(); hidePolaroid(); });

let historyLoading = false, historyPromise = null;
async function loadHistory(timeoutMs) {
  // Reentry guard: concurrent callers share one in-flight load instead
  // of racing timeline rendering / polaroid queue / seen-marking.
  if (historyPromise) return historyPromise;
  historyLoading = true;
  historyPromise = loadHistoryInner(timeoutMs)
    .finally(() => { historyLoading = false; historyPromise = null; });
  return historyPromise;
}
async function loadHistoryInner(timeoutMs) {
  const gen = authGeneration;
  cancelPolaroids();
  const data = await api("/api/history?limit=80",
    timeoutMs ? { timeoutMs } : {});
  if (gen !== authGeneration) return; // logged out while loading: render nothing
  const timeline = $("timeline"); timeline.innerHTML = "";
  let dividerPlaced = false, lastEmotion = "neutral", lastCompanion = null, unreadMedia = null, lastUser = null;
  for (const m of data.messages) {
    if (m.delivery && !m.delivery.seen) {
      if (!dividerPlaced) {
        const div = document.createElement("div");
        div.className = "unread-divider"; div.textContent = "— __COMPANION_NAME__傳給你的新東西 —";
        timeline.appendChild(div); dividerPlaced = true;
      }
      if (m.media) unreadMedia = m;
    }
    renderMessage(m);
    if (m.role === "assistant") { lastCompanion = m; if (m.emotion) lastEmotion = m.emotion; }
    if (m.role === "user" && m.text) lastUser = m;
  }
  setEmotion(lastEmotion, 0, true);
  setLastUserLine(lastUser ? lastUser.text : "");
  if (lastCompanion && lastCompanion.text) sayLine(lastCompanion.text, false);
  else clearDialogue();
  const badge = $("unread-badge");
  badge.textContent = data.unread;
  badge.classList.toggle("hidden", !data.unread);
  scrollToBottom();
  loadRelationship(true).catch(()=>{});
  const shownUnreadIds = data.messages
    .filter((m) => m.delivery && !m.delivery.seen).map((m) => m.id);
  // Queue EVERY unread delivery media (oldest first, including ones in
  // the history window); each is marked seen only when its polaroid is
  // actually shown. Non-media unread in the window is marked now.
  const queue = (data.unreadMediaList && data.unreadMediaList.length
    ? data.unreadMediaList
    : (unreadMedia || data.unreadMedia ? [unreadMedia || data.unreadMedia] : []));
  const queueIds = new Set(queue.map((m) => m.id));
  const markedSeen = new Set();
  const markSeen = (ids) => {
    const fresh = ids.filter((id) => !markedSeen.has(id));
    fresh.forEach((id) => markedSeen.add(id));
    if (!fresh.length) return;
    api("/api/seen", { method: "POST", body: JSON.stringify({ ids: fresh }) })
      .then(() => {
        const left = Math.max(0, (Number(badge.textContent) || 0) - fresh.length);
        badge.textContent = left;
        badge.classList.toggle("hidden", !left);
      }).catch(() => {});
  };
  const nonMediaUnreadIds = data.messages
    .filter((m) => m.delivery && !m.delivery.seen && !m.media).map((m) => m.id);
  markSeen(nonMediaUnreadIds);
  if (queue.length) {
    const gen = polaroidGen;
    polaroidTimer = setTimeout(() => {
      polaroidTimer = null;
      if (gen !== polaroidGen) return;
      for (const m of queue) queuePolaroid(m, () => markSeen([m.id]));
    }, 600);
  }
}

function setRetryState(busy) { // v48: pressed/spinner feedback, disabled until result
  const btn = $("toast-retry");
  btn.disabled = !!busy;
  btn.classList.toggle("retrying", !!busy);
  btn.setAttribute("aria-busy", busy ? "true" : "false");
  btn.innerHTML = busy ? '<span class="retry-spinner" aria-hidden="true"></span>重試中…' : "重試";
}
function toast(message, retry) {
  $("toast-text").textContent = normalizeDialogue(message);
  const btn = $("toast-retry");
  btn.classList.toggle("hidden", !retry);
  if (retry) setRetryState(false); // fresh failure: button usable again
  $("toast").classList.remove("hidden");
  clearTimeout(toast._timer);
  if (!retry) toast._timer = setTimeout(() => $("toast").classList.add("hidden"), 6000);
}


/* v62 sex mode: chat keyword -> POV loop video overlay. All modes loop (v65). */
const SEX_MODES=[
["paizuri-oral-ejaculation",/(乳交|波夾|胸夾|乳房夾).*(口爆|射.*(口|嘴))|(口爆|射.*(口|嘴)).*(乳交|波夾|胸夾)/,1],
["paizuri-blowjob",/(乳交|波夾|胸夾|乳房夾).*(口交|含|吮|舔)|(口交|含住|吮吸).*(乳交|波夾|胸夾)/],
["paizuri-glans-lick",/(乳交|波夾|胸夾|乳房夾).*(奶龜頭|舔.*(龜頭|頭))/],
["paizuri-ejaculation",/(乳交|波夾|胸夾|乳房夾).*(射精|射出|射啦|要射|射了|噴)/,1],
["paizuri",/乳交|用.*(波|乳房|胸).*夾|夾住.*(雞巴|龜頭)|乳.*夾/],
["handjob-glans-lick",/(手交|打飛機|擼|用手.*(握|套|上下)).*(奶龜頭|舔.*龜頭)|(奶龜頭|舔.*龜頭).*(手交|擼|用手)/],
["oral-ejaculation",/口爆|射.*(入口|口入面|嘴入面|入嘴|落口)|喺.*(口|嘴).*射/,1],
["facial",/顏射|射.*(塊面|臉上|面上|落面|到面)/,1],
["deepthroat",/深喉|喉嚨.*(頂|入|深)|含到.*(最深|喉嚨|底)|頂到喉嚨/],
["ball-sucking",/(吮|含|舔|吸).*(蛋蛋|睪丸|波波|蛋)/],
["face-slap",/(雞巴|龜頭|陽具).*(打|拍|撻|摑).*(臉|面)|打臉|拍.*塊面|用.*打.*面/],
["glans-lick",/奶龜頭|舔龜頭|舔.*龜頭|含住龜頭|吮.*龜頭/],
["blowjob",/口交|含住.*(雞巴|龜頭|你)|吮吸.*(雞巴|龜頭)|吹簫|用口.*(含|吮|舔|服侍)|舔.*雞巴|含.*雞巴/],
["handjob",/手交|打飛機|幫.*擼|擼.*雞巴|用手.*(握住|套弄|上下|幫你|服侍)|握住.*上下|套弄/],
["missionary-creampie",/(傳教士|正面).*(內射|射入面|射入去|中出)|內射.*(傳教士|正面)/,1],
["missionary-pullout-ejaculation",/(傳教士|正面).*(拔出|抽出|拎出).*(射|精)|拔射.*(傳教士|正面)/,1],
["missionary-thrust",/(傳教士|正面).*(抽插|插入|插|郁|入去)|抽插.*(傳教士|正面)/],
["missionary-before",/傳教士|正面.*(瞓|躺|張開腿)|瞓低.*張開腿|仰臥/],
["doggy-creampie",/(後入|背後|從後|趴低|翹起.*(屁股|臀)).*(內射|射入面|射入去|中出)|內射.*(後入|背後|從後)/,1],
["doggy-pullout-ejaculation",/(後入|背後|從後|趴低).*(拔出|抽出|拎出).*(射|精)|拔射.*(後入|背後|從後)/,1],
["doggy-thrust",/(後入|背後|從後|趴低|翹起.*(屁股|臀)).*(抽插|插入|插|郁|入去|撞)|抽插.*(後入|背後|從後)/],
["doggy-before",/後入|背後入|從後入|趴低.*翹|翹起.*(屁股|臀)/],
];
let sexMode=null;
let sexChatHidden=false;
function setSexChatHidden(hidden){
  sexChatHidden=!!hidden;
  $("app").classList.toggle("sex-chat-hidden",sexChatHidden);
  const btn=$("sex-chat-toggle");
  btn.classList.toggle("is-hidden",sexChatHidden);
  btn.setAttribute("aria-pressed",sexChatHidden?"true":"false");
  btn.setAttribute("aria-label",sexChatHidden?"顯示聊天欄":"隱藏聊天欄");
  if(sexChatHidden){closeHistory();$("composer-input").blur();}
}
function setSexMode(slug,once){
  if(slug && (!ADULT_MODE || !SEX_MODE_ENABLED)) return;
  const v=$("sex-video"); if(!slug){sexMode=null;v.pause();v.removeAttribute("src");v.load();v.classList.add("hidden");$("sex-exit").classList.add("hidden");$("sex-chat-toggle").classList.add("hidden");setSexChatHidden(false);return;}
  if(sexMode===slug&&!v.paused)return; sexMode=slug;
  v.src=`/assets/sex/${slug}.mp4?v=119`; v.loop=true; v.classList.remove("hidden"); $("sex-exit").classList.remove("hidden"); $("sex-chat-toggle").classList.remove("hidden");
  v.play().catch(()=>{});
  v.onended=null;
}
/* Pure resolver: returns {slug} | {stop:true} | {stay:true} | null.
   User text is resolved first; the companion's reply is only a fallback, so a generic
   reply can never override the act/position the user just specified. */
function sexFeature(t,re){
  const g=new RegExp(re.source,"g"); let m;
  while((m=g.exec(t))){
    const before=t.slice(Math.max(0,m.index-7),m.index);
    const after=t.slice(m.index+m[0].length,m.index+m[0].length+4);
    if(/(唔好|唔要|唔准|唔係|不要|不是|別|别|not|no)$/.test(before)) continue;
    if(/^(唔好|不要|唔得)/.test(after)) continue;
    return true;
  }
  return false;
}
function resolveSexMode(text,current){
  if(!text) return null;
  const t=String(text).toLowerCase().replace(/\*/g,"").replace(/[\s，。！？、；：,.!?;:'"「」『』（）()]/g,"");
  if(!t) return null;
  const cur=current||null;
  const curPos=cur&&cur.startsWith("doggy")?"doggy":(cur&&cur.startsWith("missionary")?"missionary":null);
  const F=(re)=>sexFeature(t,re);
  if(F(/唔好射住|唔好射|不要射|別射|忍住唔好射|忍住|等陣先射/)) return cur?{stay:true}:null;
  if(F(/停低|停止|唔好再做|不要再做|唔做啦|不做了|休息下|休息一下|攬住瞓|抱住睡|退出性愛|退出模式|結束啦|完咗啦|stop/)) return {stop:true};
  const ejac=F(/射精|要射|射啦|射了|射出|射入|射喺|射在|射到|射滿|射满|噴出|噴射|內射|内射|中出|灌滿|灌满|cum(?=$|[^a-z]|inside|shot|ming)|ejaculat/)||(!!cur&&F(/射/)&&!F(/射波|射門|射箭/));
  const mouthTarget=F(/口爆|射.*(入口|口入面|嘴入面|嘴里|口里|入嘴|落口|嘴巴|口中)|喺.*(口|嘴).*射|在.*(口|嘴).*射|in.*mouth/);
  const faceTarget=F(/顏射|颜射|射.*(塊面|臉上|脸上|面上|落面|到面|臉|脸)|on.*face/);
  const insideTarget=F(/內射|内射|中出|射入面|射入去|射入身體|射在里面|射里面|灌滿|灌满|射滿入面|cuminside/);
  const pullout=F(/拔出|抽出|拎出|拔射|抽出來|抽出来|拔出來|拔出来|pullout/);
  const paizuri=F(/乳交|波夾|胸夾|乳房夾|用波夾|用胸夾|用對波|夾住.*(雞巴|龜頭|撚)|波推|乳推|titjob|paizuri/);
  const oral=F(/口交|吹簫|吹箫|口活|含住.*(雞巴|龜頭|撚|你)|含著|含着|含撚|含雞|吮吸.*(雞巴|龜頭|撚)|用口.*(含|吮|舔|服侍)|用嘴.*(含|吮|舔)|blowjob/)||(!!cur&&F(/含住|啜住|吸住|張開口|擘大口|張嘴/));
  const glans=F(/奶龜頭|舔龜頭|舔.*龜頭|舔.*龜|舔頭頂|舔尖端|lick.*head/)||(F(/伸脷|伸舌|舔我|舔下|舔一下/)&&!!cur);
  const hand=F(/手交|打飛機|打飞机|擼|撸|套弄|用手.*(握|套|上下|幫|帮|服侍)|握住.*上下|揸住.*上下|handjob/)||(!!cur&&F(/握住|揸住|套住/));
  const balls=F(/(吮|含|舔|吸|啜).*(蛋蛋|睪丸|睾丸|蛋|balls)/);
  const faceSlap=F(/(雞巴|龜頭|撚|陽具).*(打|拍|撻|摑).*(臉|脸|面)|跪.*(打|拍|撻).*(臉|脸|面)|用.*打.*(臉|脸)/)||(!!cur&&F(/打臉|打脸|拍面|撻面|摑面|faceslap/));
  const deep=F(/深喉|喉嚨|喉咙|含到最深|含深啲|頂到喉|顶到喉|deepthroat/)||(cur==="blowjob"&&F(/深啲|深一点|再深/));
  const before=F(/未插入|未入去|未入|磨蹭|門口磨|门口磨|頂住門口|顶住门口|準備入|准备入|就快入|唔好入住|不要進去先|不要进去先|慢慢磨/);
  const thrust=F(/抽插|插入.*(你|我|身體|身体|入面|里面)|插住|插你|插我|插進|插进|頂入|顶入|入去你|入你身體|做愛|做爱|性交|扑嘢|扑野|上床(?!(?:先|快啲)?(?:啦|喇|呀|啊|喎|囉|吧|了)?[，。！？\s]*(?:(?:我想|我要|我哋|我們|我们|咱們|咱们|大家|我|你|佢|他|她)?(?:去|嚟|來)?)?(?:先|快啲|快點|早啲|早點)?(?:瞓|睡|休息|躺|晚安))|(?:干|幹)你(?!事|屁事|什麼事|乜事|咩事|何事|鳥事|毛事|啥事|的事|嘅事|自己的事|自己嘅事|們(?:的|嘅|自己(?:的|嘅)?)?事|们(?:的|自己(?:的)?)?事|家(?:的|嘅)?(?:什麼|什么)?事|全家(?:的|嘅)?事|個屁事|什麼屁事|咩屁事|哋(?:嘅|自己嘅)?事|(?:家人|屋企人|父母|全家人)(?:嘅|的)?事|(?:乜嘢|咩嘢)事|哋(?:嘅|自己嘅)?事|(?:家人|屋企人|父母|全家人)(?:嘅|的)?事|(?:乜嘢|咩嘢)事|(?:的|嘅|自己的|自己嘅)?(?:屁事|鳥事|鸟事|毛事))|屌你|抽送|撞擊|撞你|郁腰|挺腰|fuck(?![-_/—–]?off(?:$|[^a-z]))|thrust/)||(!!cur&&F(/插入|入嚟啦|進來啦|进来啦|入來啦|入来啦/));
  const doggyTerm=F(/後入|后入|背後入|背后入|從後入|从后入|狗仔式|狗爬式|doggy/);
  const missionaryTerm=F(/傳教士|传教士|missionary/);
  const doggyLoose=F(/背後|背后|從後|从后|後面嚟|后面来|趴低|趴下|趴喺|趴在|翹臀|翘臀|翹起.*(屁股|臀)|背對我|背对我|轉身趴|转身趴|frombehind/);
  const missionaryLoose=F(/正面|仰臥|仰卧|仰面|面對我|面对我|瞓低.*張開|躺下.*張開|躺下.*张开|轉返正面|转回正面/);
  const legSpread=F(/張開腿|张开腿|張開雙腿|张开双腿|擘開腿|spread.*legs/);
  const sexCtx=legSpread||!!cur||thrust||before||ejac||paizuri||oral||hand||glans;
  const pos=doggyTerm||(doggyLoose&&sexCtx)?"doggy":(missionaryTerm||(missionaryLoose&&sexCtx)?"missionary":curPos);
  const inserted=!!cur&&/(thrust|creampie|pullout)/.test(cur);
  if(paizuri&&mouthTarget) return {slug:"paizuri-oral-ejaculation"};
  if(paizuri&&glans&&!ejac) return {slug:"paizuri-glans-lick"};
  if(paizuri&&oral&&!ejac) return {slug:"paizuri-blowjob"};
  if(faceSlap&&!ejac) return {slug:"face-slap"};
  if(balls&&!ejac) return {slug:"ball-sucking"};
  if(ejac){
    if(mouthTarget) return {slug:paizuri||(cur&&cur.startsWith("paizuri"))?"paizuri-oral-ejaculation":"oral-ejaculation"};
    if(faceTarget) return {slug:"facial"};
    if(paizuri||(cur&&cur.startsWith("paizuri"))) return {slug:"paizuri-ejaculation"};
    if(pullout) return {slug:(pos||"missionary")+"-pullout-ejaculation"};
    if(insideTarget||thrust||pos) return {slug:(pos||"missionary")+"-creampie"};
    if(cur==="blowjob"||cur==="deepthroat"||cur==="paizuri-blowjob") return {slug:"oral-ejaculation"};
    if(cur==="handjob"||cur==="handjob-glans-lick"||cur==="glans-lick"||cur==="ball-sucking"||cur==="face-slap") return {slug:"facial"};
    return {slug:"missionary-creampie"};
  }
  if(deep) return {slug:"deepthroat"};
  if(hand&&glans) return {slug:"handjob-glans-lick"};
  if(glans) return {slug:"glans-lick"};
  if(oral) return {slug:"blowjob"};
  if(hand) return {slug:"handjob"};
  if(paizuri) return {slug:"paizuri"};
  if(before||legSpread) return {slug:(pos||"missionary")+"-before"};
  if(thrust) return {slug:(pos||"missionary")+"-thrust"};
  if(pullout&&curPos) return {slug:curPos+"-before"};
  if(pos&&(doggyTerm||missionaryTerm||doggyLoose||missionaryLoose)){
    if(pos===curPos&&cur) return {stay:true};
    return {slug:pos+(inserted?"-thrust":"-before")};
  }
  if(F(/繼續|继续|快啲|快点|用力|大力啲|唔好停|不要停|深啲|慢啲|慢点|輕啲|就係咁|keepgoing|faster|harder/)){
    if(cur&&cur.endsWith("-before")) return {slug:cur.replace("-before","-thrust")};
    return cur?{stay:true}:null;
  }
  if(cur&&F(/唔好|不要|唔要|別|别/)) return {stay:true};
  return null;
}
function detectSexMode(text,fallbackText){
  if(!ADULT_MODE || !SEX_MODE_ENABLED) return false;
  let r=resolveSexMode(text,sexMode);
  if(!r&&fallbackText) r=resolveSexMode(fallbackText,sexMode);
  if(!r) return false;
  if(r.stop){ if(sexMode) setSexMode(null); return true; }
  if(r.stay) return true;
  if(r.slug){ setSexMode(r.slug); return true; }
  return false;
}
$("sex-exit").addEventListener("click",()=>setSexMode(null));
$("sex-chat-toggle").addEventListener("click",(e)=>{e.stopPropagation();setSexChatHidden(!sexChatHidden);});
const SEX_LABELS={"handjob":"手交","handjob-glans-lick":"手交加舔龜頭","glans-lick":"舔龜頭","blowjob":"口交","deepthroat":"深喉","oral-ejaculation":"口爆","facial":"顏射","face-slap":"跪地打臉","ball-sucking":"吮吸蛋蛋","missionary-before":"傳教士未插入","missionary-thrust":"傳教士抽插","missionary-creampie":"傳教士內射","missionary-pullout-ejaculation":"傳教士拔射","doggy-before":"後入未插入","doggy-thrust":"後入抽插","doggy-creampie":"後入內射","doggy-pullout-ejaculation":"後入拔射","paizuri":"乳交","paizuri-ejaculation":"乳交射精","paizuri-glans-lick":"乳交加舔龜頭","paizuri-blowjob":"乳交加口交","paizuri-oral-ejaculation":"乳交口爆"};
const recallGrid=$("recall-grid");
for(const [slug,,once] of (ADULT_MODE && SEX_MODE_ENABLED ? [...SEX_MODES].reverse() : [])){const b=document.createElement("button");b.className="recall-item";b.textContent=SEX_LABELS[slug]||slug;b.addEventListener("click",()=>{$("recall-gallery").classList.add("hidden");setSexMode(slug,once);});b.addEventListener("touchstart",()=>{const pv=document.createElement("video");pv.preload="metadata";pv.muted=true;pv.playsInline=true;pv.src=`/assets/sex/${slug}.mp4?v=119`;pv.load();},{passive:true,once:true});recallGrid.appendChild(b);}
$("recall-btn").addEventListener("click",()=>{ if(ADULT_MODE && SEX_MODE_ENABLED) $("recall-gallery").classList.remove("hidden"); });
$("recall-close").addEventListener("click",()=>$("recall-gallery").classList.add("hidden"));

async function sendMessage(text, clientId, continueMode = false) {
  if (sending) return;
  sending = true; noteActivity();
  $("magic-btn").disabled = true; $("send-btn").disabled = true;
  if (continueMode) $("magic-btn").classList.add("casting");
  sceneEl.classList.add("thinking");
  $("typing").classList.remove("hidden");
  try {
    const gen = authGeneration; const data = await api("/api/chat", { method: "POST", timeoutMs: 240000, body: JSON.stringify(continueMode ? { continue: true, clientId } : { text, clientId }) });
    if (gen !== authGeneration) return; lastFailed = null; $("toast").classList.add("hidden");
    renderMessage(data.reply);
    const emo = (data.reply.emotion && data.reply.emotion !== "neutral")
      ? data.reply.emotion : inferEmotion(`${continueMode ? "" : text} ${data.reply.text || ""}`);
    setEmotion(emo);
    lastReplyAt = Date.now(); sayLine(data.reply.text || ""); detectSexMode(continueMode ? "" : text,data.reply.text||""); if (hasAction(data.reply.text)) reactToAction();
    sceneEl.classList.remove("bounce"); void sceneEl.offsetWidth; sceneEl.classList.add("bounce");
    if (data.relationship) renderRelationship(data.relationship);
    if (data.anniversariesAdded && data.anniversariesAdded.length) {
      toast(`她記住了紀念日：${data.anniversariesAdded.map(a=>a.title).join("、")}`, false);
    }
    if (data.mediaMessage) { renderMessage(data.mediaMessage); queuePolaroid(data.mediaMessage); }
    scrollToBottom();
  } catch (e) {
    if (e.message !== "unauthorized") {
      lastFailed = { text, clientId, continueMode };
      toast((e.code === "paid_cap" || e.code === "key_limit" || /API key|成人模式額度|供應商/.test(e.message || "")) ? e.message : "傳不出去，__COMPANION_NAME__那邊沒有反應……", true);
      sayLine("嗚……老公，人家那邊收不到，你再說一次嘛。");
    }
  } finally {
    sending = false;
    $("magic-btn").disabled = false; $("send-btn").disabled = false;
    $("magic-btn").classList.remove("casting");
    sceneEl.classList.remove("thinking");
    $("typing").classList.add("hidden");
  }
}
async function clearChatCommand(input) {
  if (sending) return;
  sending = true; noteActivity();
  input.value = ""; input.style.height = "auto";
  const gen = authGeneration;
  try {
    await api("/api/clear-chat", { method: "POST", body: "{}" });
    if (gen !== authGeneration) return;
    $("timeline").innerHTML = "";
    setLastUserLine("");
    sayLine("", false);
    cancelPolaroids();
    setSexMode(null);
    lastFailed = null;
    $("toast").classList.add("hidden");
    const badge = $("unread-badge");
    badge.textContent = "0"; badge.classList.add("hidden");
    toast("對話已清除。", false);
  } catch (e) {
    if (e.message !== "unauthorized") {
      input.value = "/clear";
      toast("清除不了，再試一次吧。", false);
    }
  } finally {
    sending = false;
  }
}
function submitComposer() {
  const input = $("composer-input");
  const text = input.value.trim();
  if (!text || sending || historyLoading) return;
  if (text.length > 4000 || new Blob([text]).size > 15000) {
    toast("訊息太長，請分開幾段傳送。", false); return;
  }
  if (/^\/clear$/i.test(text)) { clearChatCommand(input); return; }
  input.value = ""; input.style.height = "auto";
  renderMessage({ role: "user", text, created_at: new Date().toISOString() });
  setLastUserLine(text);
  const guess = inferEmotion(text);
  if (guess !== "neutral" && !visualBusy) setEmotion(guess);
  if (hasAction(text)) reactToAction();
  detectSexMode(text);
  scrollToBottom();
  const clientId = (crypto.randomUUID && crypto.randomUUID()) || `${Date.now()}-${Math.floor(Math.random()*1e9)}`;
  sendMessage(text, clientId);
}

/* ---------- login / composer ---------- */
let loginBusy = false, loginLockTimer = null;
async function doLogin() {
  const pin = $("pin").value.trim();
  if (!pin || loginBusy || loginLockTimer) return; // Enter during lockout: ignore
  loginBusy = true;
  $("login-btn").disabled = true;
  try {
    const res = await fetch("/api/login", { method: "POST",
      headers: { "content-type": "application/json" }, body: JSON.stringify({ pin }),
      signal: AbortSignal.timeout(30000) });
    if (res.status === 429) {
      const data = await res.json().catch(() => ({}));
      let secs = Math.max(1, Number(data.retryAfter) || 60);
      $("pin").value = "";
      const showLock = () => {
        $("login-error").textContent = secs >= 120
          ? "__PIN_LOCK_MINUTES__".replace("{minutes}", Math.ceil(secs / 60))
          : "__PIN_LOCK_SECONDS__".replace("{seconds}", secs);
        $("login-error").classList.remove("hidden");
      };
      showLock();
      clearInterval(loginLockTimer);
      loginLockTimer = setInterval(() => {
        secs -= 1;
        if (secs <= 0) {
          clearInterval(loginLockTimer); loginLockTimer = null;
          $("login-error").classList.add("hidden");
          $("login-btn").disabled = false;
        } else showLock();
      }, 1000);
      return;
    }
    if (res.status === 401) throw new Error("bad pin");
    if (!res.ok) throw new Error(`login http ${res.status}`);
    $("login-error").classList.add("hidden"); $("pin").value = "";
    showApp();
    try { await loadHistory(); }
    catch {
      // PIN was accepted; only the history load failed. Never report
      // this as a wrong PIN.
      showLogin();
      $("login-error").textContent = "登入成功，但載入不了對話，請重新整理再試一次。";
      $("login-error").classList.remove("hidden");
    }
  } catch (e) {
    // Only a real 401 is a wrong PIN; network failure, timeout and
    // server errors must not blame the PIN (or burn lockout attempts
    // in the user's head).
    $("pin").value = "";
    $("login-error").textContent = e && e.message === "bad pin"
      ? "__PIN_WRONG__" : "登入不了，請檢查網路後再試一次。";
    $("login-error").classList.remove("hidden");
  } finally {
    loginBusy = false;
    if (!loginLockTimer || $("login-error").classList.contains("hidden")) {
      $("login-btn").disabled = false;
    }
  }
}
$("login-btn").addEventListener("click", doLogin);
$("pin").addEventListener("keydown", (e) => { if (e.key === "Enter") doLogin(); });
$("send-btn").addEventListener("click", submitComposer);
$("magic-btn").addEventListener("click", () => {
  if (sending || historyLoading) return;
  noteActivity();
  const clientId = (crypto.randomUUID && crypto.randomUUID()) || `${Date.now()}-${Math.floor(Math.random()*1e9)}`;
  sendMessage("", clientId, true); // draft text is left untouched
});
const composer = $("composer-input");
composer.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submitComposer(); }
});
composer.addEventListener("input", (e) => {
  noteActivity();
  e.target.style.height = "auto";
  e.target.style.height = `${Math.min(e.target.scrollHeight, 112)}px`;
});
composer.addEventListener("focus", () => {
  noteActivity();
  sceneEl.classList.add("listening");
  if (!visualBusy) setExpression(currentEmotion === "neutral" ? "happy" : currentEmotion);
});
composer.addEventListener("blur", () => {
  sceneEl.classList.remove("listening");
  if (!visualBusy) setExpression(currentEmotion);
});
$("toast-retry").addEventListener("click", async () => {
  if (!lastFailed || sending || $("toast-retry").disabled) return;
  setRetryState(true); // instant pressed feedback before any network wait
  $("toast-text").textContent = "重試中……__COMPANION_NAME__在想怎麼回你。";
  clearTimeout(toast._timer);
  await sendMessage(lastFailed.text, lastFailed.clientId, !!lastFailed.continueMode);
  // success: toast hidden by sendMessage; failure: toast(...,true) re-enables.
  // Either way reset here so the button never stays stuck disabled.
  setRetryState(false);
});

/* ---------- settings ---------- */

/* ---------- relationship state + festival/anniversary calendar ---------- */
const REL_FIELDS=[["mood","心情"],["intimacy","親密度"],["energy","精力"],["clinginess","撒嬌值"]];
let relationshipState=null, savedHolidaySettings=null, holidaySettingsDirty=false, relationshipEditorDirty=false;
function clampRel(v){const n=Number(v);return Number.isFinite(n)?Math.max(0,Math.min(100,Math.round(n))):0;}
function renderRelationship(state){
  if(!state) return; relationshipState={...state};
  const box=$("relationship-box"); if(!box) return; box.classList.remove("muted"); box.innerHTML="";
  for(const [key,label] of REL_FIELDS){
    const value=clampRel(state[key]);
    const row=document.createElement("div"); row.className="rel-row rel-readonly";
    const name=document.createElement("span"); name.textContent=label;
    const track=document.createElement("div"); track.className="rel-track";
    track.setAttribute("role","progressbar"); track.setAttribute("aria-label",label);
    track.setAttribute("aria-valuemin","0"); track.setAttribute("aria-valuemax","100");
    track.setAttribute("aria-valuenow",String(value));
    const fill=document.createElement("div"); fill.className="rel-fill"; fill.style.width=`${value}%`;
    const heart=document.createElement("span"); heart.className="rel-heart"; heart.textContent="♥";
    heart.style.left=`${value}%`; heart.setAttribute("aria-hidden","true");
    track.append(fill,heart);
    const val=document.createElement("span"); val.textContent=value;
    row.append(name,track,val); box.appendChild(row);
  }
  if(state.streak>1){const s=document.createElement("div");s.className="muted";
    s.textContent=`連續聊天 ${state.streak} 天`;box.appendChild(s);}
  if(!relationshipEditorDirty) renderRelationshipEditor(state);
}
function renderRelationshipEditor(state){
  const box=$("relationship-edit-box"); if(!box||!state) return;
  box.classList.remove("muted"); box.innerHTML="";
  for(const [key,label] of REL_FIELDS){
    const row=document.createElement("label"); row.className="rel-row";
    const name=document.createElement("span"); name.textContent=label;
    const slider=document.createElement("input"); slider.type="range"; slider.min="0"; slider.max="100";
    slider.value=clampRel(state[key]); slider.dataset.relEditKey=key; slider.setAttribute("aria-label",label);
    const val=document.createElement("span"); val.textContent=slider.value;
    slider.addEventListener("input",()=>{val.textContent=slider.value;relationshipEditorDirty=true;});
    row.append(name,slider,val); box.appendChild(row);
  }
}
function readRelationshipEditor(){
  const payload={};
  document.querySelectorAll("[data-rel-edit-key]").forEach(el=>payload[el.dataset.relEditKey]=clampRel(el.value));
  return payload;
}
const HOLIDAY_REGION_PROFILES={HK_TW:["hk","tw"],HK:["hk"],TW:["tw"],CN:["cn"],SG:["sg"],MY:["my"],ID:["id"],JP:["jp"],KR:["kr"],US:["us"],GB:["gb"],CA:["ca"],AU:["au"],NZ:["nz"],IN:["in"],INTL:[],OTHER:[]};
function renderHolidaySettings(settings){
  if(!settings||!$("holiday-region")) return;
  savedHolidaySettings=JSON.parse(JSON.stringify(settings)); holidaySettingsDirty=false;
  // Remember what the controls actually represent, so packs/region the
  // UI cannot show survive a save instead of being silently dropped.
  savedHolidaySettings._renderedRegionSelect=null;
  const profiles=settings.profiles||[];
  const base=profiles.filter(p=>!["international","islamic","christian"].includes(p));
  // Base empty (e.g. islamic-only): select INTL, not settings.region,
  // or saving would silently re-add that region's pack. The original
  // region string is still preserved on save while select is unchanged.
  $("holiday-region").value=(base.includes("hk")&&base.includes("tw"))?"HK_TW"
    :base.length===1?base[0].toUpperCase()
    :base.length&&(settings.region&&HOLIDAY_REGION_PROFILES[settings.region])?settings.region
    :"INTL";
  // Never force international just because no region pack is present:
  // islamic/christian-only selections must round-trip as-is.
  $("holiday-international").checked=profiles.includes("international");
  $("holiday-islamic").checked=profiles.includes("islamic");
  $("holiday-christian").checked=profiles.includes("christian");
  $("holiday-religious-mode").value=settings.religiousMode||"respectful";
  savedHolidaySettings._renderedRegionSelect=$("holiday-region").value;
  savedHolidaySettings._representedProfiles=[
    ...(HOLIDAY_REGION_PROFILES[$("holiday-region").value]||[]),
    "international","islamic","christian"];
}
function renderCalendar(data){
  const box=$("calendar-box"); if(!box||!data?.calendar) return; box.classList.remove("muted"); box.innerHTML="";
  const lines=[];
  if(data.calendar.holidayRegion) lines.push(`地區：${data.calendar.holidayRegion}（${(data.calendar.holidayProfiles||[]).join("、")}）`);
  for(const e of data.calendar.todayEvents||[]) lines.push(`今天：${e.title}${e.note?`（${e.note}）`:""}`);
  for(const e of (data.calendar.upcoming||[]).slice(0,5)) lines.push(`${e.daysUntil} 天後（${e.date}）：${e.title}`);
  if(lines.length<=(data.calendar.holidayRegion?1:0)) lines.push("未來 30 天沒有節日或紀念日。");
  lines.forEach((line,i)=>{if(i)box.appendChild(document.createElement("br"));box.appendChild(document.createTextNode(line));});
  if(!holidaySettingsDirty) renderHolidaySettings(data.calendar.holidaySettings||{
    region:data.calendar.holidayRegion,profiles:data.calendar.holidayProfiles,
    religiousMode:data.calendar.religiousHolidayMode});
  renderAnniversaries(data.anniversaries||[]);
}
let editingAnniversaryId=null;
function resetAnniversaryForm(){
  editingAnniversaryId=null;
  if($("anniversary-title")) $("anniversary-title").value="";
  if($("anniversary-date")) $("anniversary-date").value="";
  if($("anniversary-note")) $("anniversary-note").value="";
  if($("anniversary-lead")) $("anniversary-lead").value="3";
  if($("anniversary-repeat")) $("anniversary-repeat").checked=true;
  if($("anniversary-add")) $("anniversary-add").textContent="加入紀念日";
  $("anniversary-cancel-edit")?.classList.add("hidden");
}
function renderAnniversaries(listData){
  const list=$("anniversaries-list"); if(!list) return; list.innerHTML="";
  if(!listData.length){
    const li=document.createElement("li"); li.className="muted";
    li.textContent="還沒有紀念日，多聊一點她會自動記住。"; list.appendChild(li); return;
  }
  for(const a of listData){
    const li=document.createElement("li"); const span=document.createElement("span");
    const original=a.year?`${a.year}-${String(a.month).padStart(2,"0")}-${String(a.day).padStart(2,"0")}`:`${a.month}/${a.day}`;
    span.textContent=`${a.title} · ${original}${a.date&&a.date!==original?`（下次 ${a.date}）`:""}${a.repeat_yearly?" · 每年":""} · 提前 ${a.lead_days} 天${a.source==="auto"?" · 自動記住":""}${a.note?` · ${a.note}`:""}`;
    const edit=document.createElement("button"); edit.className="edit"; edit.textContent="修改";
    edit.setAttribute("aria-label","修改紀念日");
    edit.addEventListener("click",()=>{
      editingAnniversaryId=a.id;
      $("anniversary-title").value=a.title||"";
      $("anniversary-date").value=a.year?original:(a.date||"");
      $("anniversary-lead").value=a.lead_days??3;
      $("anniversary-note").value=a.note||"";
      $("anniversary-repeat").checked=!!a.repeat_yearly;
      $("anniversary-add").textContent="儲存修改";
      $("anniversary-cancel-edit")?.classList.remove("hidden");
      $("anniversary-title").focus();
    });
    const del=document.createElement("button"); del.className="del"; del.textContent="✕";
    del.setAttribute("aria-label","刪除紀念日");
    del.addEventListener("click",async()=>{
      if(!confirm(`刪除紀念日「${a.title}」？`)) return;
      try{ await api(`/api/anniversaries/${a.id}`,{method:"DELETE"});
        if(editingAnniversaryId===a.id) resetAnniversaryForm();
        toast("紀念日刪除了。",false); loadRelationship();
      }catch{ toast("刪除不了，再試一次吧。",false); }
    });
    li.append(span,edit,del); list.appendChild(li);
  }
}
async function loadRelationship(celebrate=false){
  const gen=authGeneration;
  try{
    const data=await api("/api/relationship"); if(gen!==authGeneration) return data;
    renderRelationship(data.relationship); renderCalendar(data);
    if(celebrate&&data.calendar?.celebrationPending&&(data.calendar.todayEvents||[]).length){
      const titles=data.calendar.todayEvents.map(e=>e.title).join("、");
      toast(`今天是${titles}，記得陪陪她喔。`,false);
      api("/api/calendar/celebrated",{method:"POST",body:"{}"}).catch(()=>{});
    }
    return data;
  }catch{const b=$("relationship-box");if(b)b.textContent="載入不了關係狀態。";return null;}
}
$("relationship-reset-defaults")?.addEventListener("click",()=>{
  relationshipEditorDirty=true;
  renderRelationshipEditor({mood:65,intimacy:70,energy:70,clinginess:60});
  toast("已填入預設值，按儲存並確認後才生效。",false);
});
$("relationship-save")?.addEventListener("click",async()=>{
  if(!relationshipState){toast("載入不了關係狀態。",false);return;}
  if(!confirm("確定要儲存關係狀態的修改嗎？")){
    relationshipEditorDirty=false; renderRelationshipEditor(relationshipState);
    toast("已還原，未儲存修改。",false); return;
  }
  const btn=$("relationship-save"); btn.disabled=true;
  try{
    const r=await api("/api/relationship",{method:"POST",body:JSON.stringify(readRelationshipEditor())});
    relationshipEditorDirty=false;
    renderRelationship(r.relationship); renderRelationshipEditor(r.relationship);
    toast("關係狀態儲存好了。",false);
  }catch{
    relationshipEditorDirty=false; renderRelationshipEditor(relationshipState);
    toast("儲存不了，已還原原本狀態。",false);
  }finally{btn.disabled=false;}
});
$("anniversary-add")?.addEventListener("click",async()=>{
  const title=$("anniversary-title").value.trim(); const date=$("anniversary-date").value;
  if(!title||!date){toast("請填紀念日名稱和日期。",false);return;}
  const [year,month,day]=date.split("-").map(Number);
  const payload={title,month,day,year,
    repeat_yearly:$("anniversary-repeat").checked,
    lead_days:Number($("anniversary-lead").value)||0,
    note:$("anniversary-note").value.trim()};
  try{
    if(editingAnniversaryId){
      await api(`/api/anniversaries/${editingAnniversaryId}`,{method:"PUT",body:JSON.stringify(payload)});
      toast("紀念日修改好了，她會記住的。",false);
    }else{
      await api("/api/anniversaries",{method:"POST",body:JSON.stringify(payload)});
      toast("紀念日加入了，她會記住的。",false);
    }
    resetAnniversaryForm(); loadRelationship();
  }catch{toast(editingAnniversaryId?"修改不了，請檢查名稱和日期。":"加入不了，請檢查名稱和日期。",false);}
});
$("anniversary-cancel-edit")?.addEventListener("click",resetAnniversaryForm);
for(const id of ["holiday-region","holiday-international","holiday-islamic","holiday-christian","holiday-religious-mode"]){
  $(id)?.addEventListener("change",()=>{holidaySettingsDirty=true;});
}
$("holiday-settings-save")?.addEventListener("click",async()=>{
  if(!savedHolidaySettings){
    // Settings never loaded (or logged out since): saving the default
    // controls would overwrite the real region/packs.
    toast("載入不了節日設置，請重新開啟設定再試。",false); return;
  }
  if(!confirm("確定要儲存節日與紀念日設置的修改嗎？")){
    if(savedHolidaySettings) renderHolidaySettings(savedHolidaySettings);
    toast("已還原，未儲存修改。",false); return;
  }
  const region=$("holiday-region").value;
  const profiles=[...(HOLIDAY_REGION_PROFILES[region]||[])];
  if($("holiday-international").checked) profiles.push("international");
  if($("holiday-islamic").checked) profiles.push("islamic");
  if($("holiday-christian").checked) profiles.push("christian");
  const regionUnchanged=savedHolidaySettings
    && savedHolidaySettings._renderedRegionSelect===region;
  // Preserve packs the UI never represented (e.g. hk+tw+cn, or a second
  // region pack) ONLY when the region select is unchanged: changing
  // region means the old packs go away. The original region string is
  // likewise kept only when unchanged (below).
  if(regionUnchanged){
    const represented=new Set(savedHolidaySettings?._representedProfiles||[]);
    for(const p of (savedHolidaySettings?.profiles||[])){
      if(!represented.has(p)&&!profiles.includes(p)) profiles.push(p);
    }
  }
  // International is only the last-resort fallback when nothing at all
  // is selected (backend would otherwise resurrect the old profiles);
  // it is never forced alongside islamic/christian-only packs.
  if(!profiles.length) profiles.push("international");
  const btn=$("holiday-settings-save"); btn.disabled=true;
  try{
    const data=await api("/api/holiday-settings",{method:"POST",body:JSON.stringify({
      settings:{region:regionUnchanged&&savedHolidaySettings.region
          ?savedHolidaySettings.region
          :region==="HK_TW"?"HK":region==="INTL"?"INTL":region,
        profiles:[...new Set(profiles)],
        religiousMode:$("holiday-religious-mode").value}})});
    renderHolidaySettings(data.settings);
    toast("節日地區儲存好了。",false); loadRelationship();
  }catch{
    if(savedHolidaySettings) renderHolidaySettings(savedHolidaySettings);
    toast("儲存不了，已還原原本設置。",false);
  }
  finally{ btn.disabled=false; }
});

/* ---------- companion settings ---------- */
let savedCompanionSettings=null;
function fillCompanionSettings(settings){
  if(!settings) return;
  $("companion-personality").value=settings.personality||"";
  $("companion-character").value=settings.characterSetting||"";
  $("companion-self-names").value=(settings.selfNames||[]).join("\n");
  $("companion-address-names").value=(settings.addressNames||[]).join("\n");
}
function readCompanionSettingsForm(){
  const names=(id)=>$(id).value.split(/[\n,，、;；]+/).map(x=>x.trim()).filter(Boolean);
  return {
    personality:$("companion-personality").value.trim(),
    characterSetting:$("companion-character").value.trim(),
    selfNames:names("companion-self-names"),
    addressNames:names("companion-address-names"),
  };
}
async function loadCompanionSettings(){
  const gen=authGeneration;
  try{
    const data=await api("/api/companion-settings"); if(gen!==authGeneration) return;
    savedCompanionSettings=data.settings; fillCompanionSettings(savedCompanionSettings);
  }catch{ toast("載入不了伴侶設置。",false); }
}
$("companion-settings-save")?.addEventListener("click",async()=>{
  const next=readCompanionSettingsForm();
  if(!next.selfNames.length||!next.addressNames.length){
    toast("自稱和稱呼至少各填一個。",false); return;
  }
  if(!confirm("確定要儲存伴侶設置的修改嗎？")){
    fillCompanionSettings(savedCompanionSettings);
    toast("已還原，未儲存修改。",false); return;
  }
  try{
    const data=await api("/api/companion-settings",{method:"POST",
      body:JSON.stringify({settings:next})});
    savedCompanionSettings=data.settings; fillCompanionSettings(savedCompanionSettings);
    toast("伴侶設置儲存好了。",false);
  }catch{
    fillCompanionSettings(savedCompanionSettings);
    toast("儲存不了，已還原原本設置。",false);
  }
});

function openDrawer() {
  $("drawer").classList.remove("hidden");
  $("drawer-backdrop").classList.remove("hidden");
  loadStatus(); loadRelationship();
}
function closeDrawer() {
  $("drawer").classList.add("hidden");
  $("drawer-backdrop").classList.add("hidden");
  closeMemoryPage(); closeAnniversaryPage(); closeCompanionSettingsPage();
  closeRelationshipEditPage(); closeSystemStatusPage(); closeFestivalSettingsPage();
}
function openRelationshipEditPage() {
  $("relationship-edit-page").classList.remove("hidden");
  if(relationshipState) renderRelationshipEditor(relationshipState);
  loadRelationship();
}
function closeRelationshipEditPage() {
  $("relationship-edit-page")?.classList.add("hidden");
  relationshipEditorDirty=false;
  if(relationshipState) renderRelationshipEditor(relationshipState);
}
function openSystemStatusPage() {
  $("system-status-page").classList.remove("hidden");
  loadStatus();
}
function closeSystemStatusPage() { $("system-status-page")?.classList.add("hidden"); }
function openFestivalSettingsPage() {
  $("festival-settings-page").classList.remove("hidden");
  loadRelationship();
}
function closeFestivalSettingsPage() {
  $("festival-settings-page")?.classList.add("hidden");
  if(holidaySettingsDirty&&savedHolidaySettings) renderHolidaySettings(savedHolidaySettings);
}
function openMemoryPage() {
  $("memory-page").classList.remove("hidden");
  loadFacts();
}
function closeMemoryPage() { $("memory-page").classList.add("hidden"); }
function openAnniversaryPage() {
  $("anniversary-page").classList.remove("hidden");
  loadRelationship();
}
function closeAnniversaryPage() { $("anniversary-page")?.classList.add("hidden"); }
function openCompanionSettingsPage() {
  $("companion-settings-page").classList.remove("hidden");
  loadCompanionSettings();
}
function closeCompanionSettingsPage() { $("companion-settings-page")?.classList.add("hidden"); }
$("settings-btn").addEventListener("click", openDrawer);
$("drawer-close").addEventListener("click", closeDrawer);
$("drawer-backdrop").addEventListener("click", closeDrawer);
$("relationship-edit-open")?.addEventListener("click", openRelationshipEditPage);
$("relationship-edit-back")?.addEventListener("click", closeRelationshipEditPage);
$("relationship-edit-close")?.addEventListener("click", closeDrawer);
$("system-status-open")?.addEventListener("click", openSystemStatusPage);
$("system-status-back")?.addEventListener("click", closeSystemStatusPage);
$("system-status-close")?.addEventListener("click", closeDrawer);
$("system-status-refresh")?.addEventListener("click", loadStatus);
$("festival-settings-open")?.addEventListener("click", openFestivalSettingsPage);
$("festival-settings-back")?.addEventListener("click", closeFestivalSettingsPage);
$("festival-settings-close")?.addEventListener("click", closeDrawer);
$("memory-open").addEventListener("click", openMemoryPage);
$("memory-back").addEventListener("click", closeMemoryPage);
$("memory-close").addEventListener("click", closeDrawer);
$("anniversary-open")?.addEventListener("click", openAnniversaryPage);
$("anniversary-back")?.addEventListener("click", closeAnniversaryPage);
$("anniversary-close")?.addEventListener("click", closeDrawer);
$("companion-settings-open")?.addEventListener("click", openCompanionSettingsPage);
$("companion-settings-back")?.addEventListener("click", closeCompanionSettingsPage);
$("companion-settings-close")?.addEventListener("click", closeDrawer);

async function loadStatus() {
  const gen = authGeneration;
  try {
    const s = await api("/api/status");
    if (gen !== authGeneration) return;
    const box = $("status-box"); box.textContent = "";
    [
      `自拍池：${s.poolSelfies} 張`, `自拍影片池：${s.poolVideos} 段`,
      `今日自拍：${s.todaySelfieDelivered ? "已傳送" : (s.todaySelfieStatus === "missed" ? "池子空了，今天沒辦法傳" : "今晚傳")}`,
      `付費模型今日／本月：${s.paidCallsToday} ／ ${s.paidCallsMonth} 次`,
      `對話供應商：${s.chatProvider || "openrouter"}`,
      `主要模型：${s.freeModel}`, `備用模型：${s.fallbackModel}`,
    ].forEach((line, i) => { if (i) box.appendChild(document.createElement("br")); box.appendChild(document.createTextNode(line)); });
  } catch { $("status-box").textContent = "載入不了狀態。"; }
}
async function loadFacts() {
  const gen = authGeneration;
  try {
    const data = await api("/api/facts");
    if (gen !== authGeneration) return;
    const list = $("facts-list"); list.innerHTML = "";
    if (!data.facts.length) list.innerHTML = '<li class="muted">還沒有，多聊一點她就會記住你了。</li>';
    for (const f of data.facts) {
      const li = document.createElement("li");
      const span = document.createElement("span"); span.textContent = f.text;
      const del = document.createElement("button");
      del.className = "del"; del.textContent = "✕"; del.setAttribute("aria-label", "刪除");
      del.addEventListener("click", async () => {
        await api(`/api/facts/${f.id}`, { method: "DELETE" }).catch(() => {});
        loadFacts();
      });
      li.append(span, del); list.appendChild(li);
    }
  } catch { /* keep stale */ }
}
$("fact-add").addEventListener("click", async () => {
  const input = $("fact-input"); const text = input.value.trim();
  if (!text) return;
  try {
    await api("/api/facts", { method: "POST", body: JSON.stringify({ text }) });
    input.value = ""; loadFacts();
  } catch { toast("加不了，再試一次吧。", false); }
});
$("fact-input").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("fact-add").click(); } });
$("export-btn").addEventListener("click", async () => {
  const gen = authGeneration;
  try {
    const res = await fetch("/api/export", { signal: AbortSignal.timeout(120000) });
    if (res.status === 401) { showLogin(); return; }
    if (!res.ok) throw new Error("export failed");
    const truncated = res.headers.get("x-export-truncated") === "1";
    const blob = await res.blob();
    if (gen !== authGeneration) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "companion-export.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    if (truncated) toast("注意：匯出只包含最新訊息（數量／大小上限），較舊對話沒有包含在內；媒體檔案本身也不包含。", false);
  } catch { toast("匯出失敗。", false); }
});
$("import-btn").addEventListener("click", () => $("import-file").click());
$("import-file").addEventListener("change", async (e) => {
  if ($("import-btn").disabled) return;
  const file = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!file) return;
  if (file.size > 33554432) { toast("檔案太大，匯入不了。", false); return; }
  const rawText = await file.text();
  let data = null;
  // Large files: skip the extra parse/stringify copies (memory); the
  // server validates the shape. Small files get exact counts first.
  if (file.size <= 8388608) {
    try { data = JSON.parse(rawText); }
    catch { toast("這個檔案不是有效的 JSON。", false); return; }
  }
  const nMsg = Array.isArray(data?.messages) ? data.messages.length : 0;
  const nFact = Array.isArray(data?.facts) ? data.facts.length : 0; const nSum = Array.isArray(data?.summaries) ? data.summaries.length : 0; const nAnn = Array.isArray(data?.anniversaries) ? data.anniversaries.length : 0;
  if (data && !nMsg && !nFact && !nAnn && !data.companionSettings && !data.relationship && !data.holiday && !Array.isArray(data?.summaries)) {
    toast("這個檔案不是匯出紀錄格式。", false); return;
  }
  const counts = data ? `${nMsg} 則對話、${nFact} 條記憶、${nSum} 份摘要、${nAnn} 個紀念日` : "這個檔案的紀錄";
  if (!confirm(`匯入${counts}？會與現有紀錄合併，重複的會自動略過，不會刪除任何東西。\n注意：媒體檔案本身不包含在匯出檔裡，匯入後媒體連結會消失；已有摘要時，匯入的摘要會被略過。\n警告：匯入的記憶與摘要會進入伴侶的提示，惡意檔案可能污染她的行為——只匯入你自己信任的備份。`)) return;
  $("import-btn").disabled = true;
  const gen = authGeneration;
  try {
    const r = await api("/api/import", { method: "POST", body: rawText, timeoutMs: 240000 });
    if (gen !== authGeneration) return;
    closeDrawer();
    await loadHistory().catch(() => {});
    const skipped = (r.skippedMessages || 0) + (r.skippedFacts || 0) + (r.skippedSummaries || 0);
    let msg = `匯入完成：對話 ${r.importedMessages} 則、記憶 ${r.importedFacts} 條、摘要 ${r.importedSummaries || 0} 份（略過重複／無效 ${skipped} 項）。`;
    if (r.skippedSummaries) msg += `摘要跳過 ${r.skippedSummaries} 份（保留現有摘要）。`;
    if (r.mediaReferencesDropped) msg += `有 ${r.mediaReferencesDropped} 則訊息的媒體連結已消失（匯出不包含媒體檔案）。`;
    if (r.factsTruncated) msg += `有 ${r.factsTruncated} 條記憶被截斷至 500 字。`;
    if (r.datesAdjusted) msg += `有 ${r.datesAdjusted} 個無效／未來日期已改為匯入時間。`;
    toast(msg, false);
  } catch (e) { if (e.message !== "unauthorized") toast("匯入失敗，請檢查檔案格式再試。", false); }
  finally { $("import-btn").disabled = false; }
});
$("wipe-btn").addEventListener("click", async () => {
  if (!confirm("真的要刪除全部對話、記憶和媒體池嗎？無法還原喔。")) return;
  if (prompt("輸入 WIPE 確認刪除") !== "WIPE") return;
  try {
    const wipeRes = await api("/api/wipe", { method: "POST", body: JSON.stringify({ confirm: "WIPE" }) });
    cancelPolaroids();
    closeDrawer();
    try { await loadHistory(); } catch { showLogin(); }
    toast(wipeRes.staticSexClipsNote
      ? "刪完了。注意：以靜態檔案部署的性愛片段，要重新部署並移除該資料夾才會消失。"
      : "刪完了，__COMPANION_NAME__從零開始陪你。", false);
  } catch { toast("刪除失敗。", false); }
});
$("logout-btn").addEventListener("click", async () => {
  try {
    const res = await fetch("/api/logout", { method: "POST", headers: { "content-type": "application/json" }, body: "{}",
      signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    closeDrawer(); showLogin();
  } catch {
    toast("登出失敗，工作階段尚未撤銷，請再試一次。", false);
  }
});

/* ---------- init ---------- */
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js?v=119", { updateViaCache: "none" })
    .then((reg) => reg.update()).catch(() => {});
  let __swReloaded = null;
  try { __swReloaded = sessionStorage.getItem("companion-sw-v119"); } catch (e) {}
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!__swReloaded) {
      try { sessionStorage.setItem("companion-sw-v119", "1"); } catch (e) {}
      location.reload();
    }
  });
}
try{$("scene").classList.remove("live2d");}catch(e){}
// Show the login shell immediately while the session check runs, with
// a short initial timeout: never a blank page for the full 60s api
// timeout on a slow/dead connection.
try { $("login").classList.remove("hidden"); } catch(e) {}
loadHistory(12000).then(showApp).catch(() => showLogin());
