# MerryMe 開發進度

最後更新 2026-12-17（台北）。P0 核心流程已可本機驗收，尚未連線正式服務或部署。使用者指定暫名 MerryMe，已更新 PROJECT_SPEC.md。原目錄只有 CardExchangeSpec.md，已初始化 Git，未提交。

## 已完成

- [x] 2026-12-18 「⋯」選單：檢舉右邊加旗子圖示，「封鎖寄件人」改為紅字「封鎖」（確認框按鈕同）。截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 寫信頁「寫給 X」標籤去掉粉紅（使用者要求）：改用與底部面板、工具列相同的深色半透明底 rgba(20,22,30,.22)、米白字。全站 CSS 已查無其他粉紅色。截圖確認。

- [x] 2026-12-18 信紙預設改為「一般」白紙並排到最左（使用者要求；順序 一般、棉紙、牛皮、直紋），信封預設不變。寄出時寫入 paper／font／ink 預設值。注意：先前沒選過信紙、沒存 paper 的卡片，內頁會從棉紙變成白紙（目前只有測試資料）。截圖確認，tsc、瀏覽器流程通過。

- [x] 2026-12-18 （使用者要求）卡片右上「⋯」選單改為與網站對話框一致的霧面象牙（rgba(251,247,239,.68)＋模糊、深色字）；卡片堆改為自然疊放（不規則的小位移與 -8～11° 角度，不再左右交錯）；漢堡選單紅點拿掉外圈、側邊欄未讀數字與卡片紅點同為 #e05a48。截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 卡片堆再調整（使用者要求）：改為左右展開的錯落（x 位移到 ±22%、角度 ±5～15° 左右交錯，邊角伸向兩側），整體下移（top 56%）；未讀紅點拿掉深色外圈，保留 12px 紅點與柔光。截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 下載卡片附上卡面（使用者要求）：card.png 改為上方卡面插圖（600:380）、下方直接接內頁，寬 1200。實際下載確認 1200×2440，瀏覽器流程通過。

- [x] 2026-12-18 主頁卡片堆改為集中中間的錯落疊放（使用者要求）：scatter 位移由最大約 ±64% 縮到 ±14%，已讀信封以本體置中（.pile .letter.read 上移 19.4%）。本機 test 帳號另寄 4 張新卡（共 13 張、4 張未讀）供檢視未讀紅點。截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 讀收到的卡片：移除下方「檢舉／封鎖寄件人」文字，改放信紙右上角「⋯」選單（CardMenu，經 Unseal 的 menu 插槽放在 card-inner、畫布外）。修正打開後透明的封面仍擋住點擊（.card-cover pointer-events: none）。截圖確認選單、檢舉確認對話框；下載的 card.png 沒有「⋯」。tsc、npm test、瀏覽器流程通過。

- [x] 2026-12-18 已讀卡片改畫成預覽動畫打開後的樣子（使用者指出不該另畫新圖）：art.tsx opened 依 Unseal 的圖層順序在畫布上重畫——封口內側（上翻 228）、信封內側加深、卡片封面（同預覽的 0.93 寬）、V 形開口的信封前片與摺線、郵戳；依卡片 id 約三分之一的卡片往上抽出 120。Chrome 截圖確認。

- [x] 2026-12-18 讀收到的卡片頁（使用者要求，先前已要求過不用捲動）：移除房子，Logo 回主頁；套用寄出步驟的 fit 版面，信紙縮放到按鈕上方的空間，長信在信紙內捲動。390×844 與 375×667 量測頁面高度等於視窗（不需捲動），兩顆按鈕都在畫面內。讀寄出的信維持原版面（有私人連結面板）。

- [x] 2026-12-18 用語與卡片堆（使用者要求）：成功頁「信件已投遞」→「卡片已寄出」、「回到書桌」→「回到主頁」（房子連結的預設文字同）、寫給朋友信箱的按鈕「確認投遞」→「寄出」、「收回桌上」→「收起來」、登入頁「在桌面收信」→「在主頁收卡片」、找不到卡片的提示改字；伺服器「無法投遞」畫面顯示「無法寄出」。成功頁、寄出相關字串補上英日翻譯（原本缺）。主頁卡片堆：已讀卡片排到未讀下面，畫成封口打開、露出卡片的信封（art.tsx opened，畫布加高 130，陰影改 drop-shadow）。Chrome 390×844 截圖確認、tsc、瀏覽器流程通過（測試的寄出按鈕改用 role 點擊，避免點到步驟標籤「寄出」）。

- [x] 2026-12-18 回信不再預設「Dear 對方名字」（使用者要求），與私人卡片相同；寫給朋友信箱仍有。卡片圖（art.tsx）遇到有 parent 的信也不畫 Dear，已寄出的回信一併生效。截圖確認書寫與寄出預覽，瀏覽器流程通過。

- [x] 2026-12-18 投遞成功頁（回信、寫給朋友信箱）：「回到我的書桌」文字連結改為紅色主按鈕「回到書桌」＋房子圖示，「開啟回信通知」維持文字連結，移除「返回」（信已寄出，返回只會重複寄送）；私人卡片的「卡片準備好了！」頁不變。Chrome 390×844 截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 回信的寄出按鈕改為「回信」＋紙飛機（使用者要求）；寫給朋友信箱仍為「確認投遞」。tsc、node tests/browser.mjs 通過。本機另以腳本在 test 帳號放 7 封收到、2 封寄出的範例信供使用者檢視（scratchpad seed.mjs，不在 repo）。

- [x] 2026-12-17 登入閘門與訪客資料帶入（使用者決定：收信、讀信、回信、寫信不需登入；進書桌要 Google 登入；登入頁同時有「在外部瀏覽器開啟」）。
  - supabase/migrations/20261217130000_carry.sql：post.carries（只存權杖雜湊、15 分鐘、單次）、public.mail 新增 carry／merge。merge 只接受已登入帳號兌換訪客信箱：移動寄出卡片、收藏、推播訂閱、封鎖、檢舉，帳號沒名字／未開放時沿用訪客名字與 /u 連結，然後刪除訪客信箱。2026-12-17 使用者已在正式環境套用；推上 main（54892cb）部署後，正式網站 /desk 顯示登入頁，訪客按「在外部瀏覽器開啟」成功取得帶入權杖（證明 migration 生效）。
  - 前端：src/account.tsx SignIn（Google、外部瀏覽器：LINE openExternalBrowser、Android intent、iOS x-safari-https，失敗顯示可複製連結）、帳號頁改為 email＋登出；src/google.tsx 改為 signInWithOAuth＋帶入權杖（localStorage carry、網址 ?carry=）；書桌歡迎框只剩輸入名字（不用 Google 名稱）；讀信頁訪客顯示「登入保存這張卡片」。移除舊的連結／切換帳號流程與「已有三封信」提醒。
  - 本機：dev server 以 devlogin／devlogout／devwho 模擬 Google（localStorage devAccount 指定測試帳號名）。
  - 驗證：npm test 6 項通過（新增帶入測試：未登入不能兌換、單次、名字與 slug 帶入、舊 /u 連結寄到帳號、推播訂閱移轉、帳號不會被併入）；node tests/browser.mjs 通過（A 登入後命名；B 以訪客收信回信後登入，名字 B 與兩封寄出信帶入）；Playwright 以 iPhone Instagram UA 截圖登入頁與複製連結備援，另一個瀏覽器打開 ?carry= 網址後權杖已保存、網址清除。正式 Google OAuth、IG／LINE 實機外開尚未測試。

- [x] 2026-12-17 草稿（簡單版 A）與新信自動更新（使用者要求）。草稿存 localStorage 的 draft:card／draft:u:<slug>／draft:re:<id>，有內容才存，回來時還原內容與步驟（最多到書寫），寄出後刪除。App 在 visibilitychange 回到前景時與每 60 秒（僅前景）重新讀取 home。Playwright 實測：寫到一半離開再回來、重新整理皆還原（封面 cover:4、內文、署名），寄出後草稿清空、再寫為第 1 步；朋友連結的草稿與私人卡片分開；B 投遞後 A 觸發回到前景立即出現信與未讀點，不動作時 52 秒內自動出現。prettier、tsc、npm test（5 pass）、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 依使用者決定：① 移除 Email 通知（通知頁只留推播，相關字串一併刪除；資料庫的 notify 欄位與 worker/notify.mjs 保留未用）；② 所有瀏覽器原生 alert／confirm／prompt 改為 App 對話框 say()（切換帳號、撤銷連結、檢舉／封鎖確認與完成、按鈕錯誤、對話框內錯誤、複製失敗備援）；③ 讀信頁拿掉「From ○○」小標；④ 點推播通知維持打開書桌（曾改為直接開最新未拆的信，使用者表示只要看到書桌即可，已還原）。Playwright 實測：B 經分享連結投遞給 A → A 開讀信頁無小標 → 拆信 → 檢舉確認框與「已完成」皆為 App 對話框、全程無原生對話框 → 再開 /desk?from-push 回到 /desk。prettier、tsc、npm test（5 pass）、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 側邊欄底色改為 rgba(31,61,53,.8) 並加 18px 背景模糊（使用者要求加透明度），截圖確認文字清楚；prettier、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 推上 main（f3873c7，含 fc4de99 之後所有 UI 改版、語言、通知、PWA 與推播），Cloudflare Workers Builds 建置成功並上線（約 5 分鐘後生效）。正式網站驗證：/sw.js、/manifest.webmanifest、/icon-192.png 以正確類型回應，首頁帶 manifest 連結；/notify 顯示推播與 Email 兩區塊、/language 顯示三種語言，無頁面錯誤。此次檢查在雲端多留一個訪客帳號。Worker 已不是純靜態，可在 Cloudflare 新增 Secret。
- [x] 2026-12-17 側邊欄「設定」移除（與連結帳號重複，使用者要求），改為「開啟通知」（/notify）與「語言設定」（/language）；/settings 保留為「連結帳號」頁。寄出成功頁連結改為「開啟回信通知」→ /notify。
  - 語言：新增 src/i18n.ts（以中文原文為 key 的英日字典，t() 支援 {變數}），全站介面文字、日期、選項名稱、伺服器錯誤訊息接上；切換即時重繪、存 localStorage、預設依瀏覽器語言。tests/browser.mjs 固定 zh-TW。截圖確認中／英／日的側邊欄、書桌、寫信、通知頁。
  - 通知頁：推播區塊依裝置顯示開啟／關閉按鈕、iPhone 加到主畫面四步教學、權限被拒或不支援的說明；Email 區塊已綁定可開關、訪客引導連結 Google（回到 /notify）。
  - PWA 與推播：public/manifest.webmanifest、圖示三張、public/sw.js（只顯示推播與點擊開書桌，不快取）；src/push.ts 訂閱並存入資料庫。新 migration supabase/migrations/20261217120000_push.sql：post.pushes（只接受 FCM／Apple／Mozilla／Windows 推播網址，每信箱最多 10 個）、items.push_pending（有訂閱才標記，開信即清除）、public.mail 加 push／unpush、service_role 專用 claim_pushes／drop_push。worker/site.js：Cloudflare Worker 每分鐘領取並送出無內容的 VAPID 推播，404／410 清掉訂閱；wrangler.jsonc 加 main、ASSETS 綁定、cron 與公開變數。VAPID 私鑰存在本機 .vapid-private.json（已加入 .gitignore）。
  - 驗證：npm test 5 pass（新增推播資料庫測試與 Worker 簽名測試，簽名以公鑰驗證成功）；prettier、tsc、build、tests/browser.mjs 通過；wrangler deploy --dry-run 打包成功並帶出 ASSETS 與三個變數；Playwright 以模擬訂閱測試開啟 → 重新整理仍為已開啟 → 關閉（headless Chrome 無法真的訂閱推播服務）。為套用新 migration，重啟了本機開發伺服器（原本也是 Claude 啟動的）。
  - 尚未驗證：真實 iPhone 加到主畫面後的推播、正式環境送達。尚未推上正式網站。
- [x] 2026-12-17 空書桌標題改為「⋆⁺﹡信箱裡只有雪⋆⁺ ₊」（使用者要求），符號以 aria-hidden 包住。截圖確認可正常顯示；prettier、tsc、npm test、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 文案：空書桌小字改「分享連結 邀請朋友一起寫卡片吧！」；設定頁訪客區塊標題「訪客」→「登入」；選項面板「信封紙質」→「信封」。信封步驟的固定標題在列表「郵戳」小標滑到頂端時換成「郵戳」並隱藏列表那個（此步最多只能捲 96px，小標無法完全滑出，所以採隱藏接手），換步驟重設。Playwright 實測捲動 0／60／80 為信封、90／96 為郵戳、回 0 為信封、上一步再下一步為信封；截圖確認無重複標題。prettier、tsc、npm test、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 側邊欄頁面（收到的信、寄出的信、設定）頁首返回改回左箭頭（使用者要求，這裡不會混淆），回上一頁、直接開啟時回書桌；寫信頁與讀收到的信仍為房子。
- [x] 2026-12-17 寄出成功頁：拿掉標題旁紙飛機與其動畫（含 plane-in／plane-drift），改為「分享」按鈕圖示（取代 Share2，讀信頁私人連結同步）；文案改為「卡片準備好了！」／「持有連結的人可以查看並收藏卡片」。房子圖示改為自繪 SVG，底線在門口斷開成ㄇ字型（使用者要求）。截圖確認，標題頂端仍為 246.6px；prettier、tsc、npm test、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 回主頁的按鈕改為房子圖示並一律直接到 /desk（使用者要求，避免與上一步混淆）：寫信／收到的信／寄出的信／設定頁首、讀收到的信、錯誤頁；寄出的信讀信頁仍為箭頭回列表。寄出成功頁下方「返回」改為回到寄出預覽且信件內容保留（信件一併存進 history.state，從設定返回後也能還原）。刪掉圓形圖示與小標後標題上方補回 114px，實測 h1 頂端 246.6px 與原本相同。Playwright 實測：寄出→下方返回到第 3 步、內容保留→再寄→設定→瀏覽器返回到成功頁→返回→內容保留→房子到 /desk；重新開 /write 從第 1 步開始。prettier、tsc、npm test、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 寄出成功頁拿掉深綠圓形紙飛機與「DELIVERED」小標（使用者要求），紙飛機改為標題右側金色小圖示，飛入後緩慢飄動；移除不再使用的 .sent-mark 樣式與 fly 動畫。已截圖確認飛入中與停定畫面；prettier、tsc、npm test、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 寄出成功頁 →「設定回信通知」→ 設定頁按返回，原本因寫信頁重新掛載而成功頁消失；改為寄出時把結果存進該筆 history.state，返回時還原成功頁（使用者要求）。Playwright 實測：寄出→設定→頁首返回回到「卡片準備好了」且有複製連結，再返回到 /desk；prettier、tsc、npm test、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 側邊欄進入的頁面（收到的信、寄出的信、設定）改成與主畫面／寫信頁一致（使用者要求）：模糊書桌插畫背景、淺色文字、頁首返回箭頭取代 Logo（頁內返回鍵移除）、拿掉英文小標與封數；卡片與信件列表改用選項面板的 22% 帶黑半透明底；讀信頁的私人連結面板同步。書寫工具列展開的選單改為深色毛玻璃，原本與信紙同色看不出來。已截圖確認設定、收到（空）、寄出（兩封）與展開選單；prettier、tsc、npm test（2 pass）、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 書寫頁頂部工具列改用與底部選項面板相同的底色 rgba(20,22,30,.22)（使用者要求），圖示改米白，選中時米白底配深綠圖示；展開的選單不變。已截圖確認；prettier、npm test、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 底部選項面板底色加深（使用者要求與背景對比強一點）：rgba(20,22,30,.08) → .22，仍無毛玻璃、外框、陰影。已截圖確認封面與信封兩步；prettier、npm test、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 紅色按鈕透明度改取上次調整前後的中間值（使用者要求）：rgba(180,32,48,.92) → .86，hover .95 → .92，色調維持。prettier、npm test、tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 底部選項面板：選項捲到固定標題下方時加約 5px 短漸層，不再一刀切；底部仍無漸層。已截圖確認，prettier、tsc、npm test（2 pass）、tests/browser.mjs 通過。
- [x] 2026-12-17 歡迎輸入框文案（使用者決定）：說明只留「朋友寫卡片給你時，會看到這個名字。」，輸入框內提示「名字（暱稱）」；「開始」不變。
- [x] 2026-12-17 選項面板：標題固定、按鈕懸浮（使用者要求）：letters.tsx 把每步第一個標題（選一張封面／信封紙質）移出捲動區（.pin），「郵戳」仍在捲動區內；捲動區 key={at}，換步從頂端開始（修正沿用上一步捲動位置、信封紙質被捲走）。CSS：移除捲動區底部漸層 mask；.fit > .drawer 的 .row 改 absolute 懸浮在選項上，捲動區延伸到面板底並預留 46+28px。量測按鈕位置與改前完全相同（390×844 y=782、375×667 y=605，各步驟一致）。
- [x] 2026-12-17 主按鈕與同色按鈕更紅、更不透明（使用者要求）：rgba(165,43,64,.8/.82) → rgba(180,32,48,.92)，hover rgba(156,24,38,.95)，保留背景模糊。截圖確認書桌寫信鈕與選項面板下一步；prettier、npm test、node tests/browser.mjs 通過。以上皆尚未推上正式網站。
- [x] 2026-12-17 拿掉空書桌的信封圖示；寫信選項面板捲動區（.scroller）底部漸層淡出由 24px 減半為 12px（使用者要求）。截圖確認；tsc、prettier、npm test、node tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 空書桌文字質感（使用者：文字很土，但不要外框／卡片）：曾試做煙燻玻璃卡片，使用者表示不要，已移除。改為文字直接浮在畫面上：拿掉厚重黑色光暈（0 0 12px #152320），換成淡而擴散的陰影（0 1px 2px .22、0 2px 18px .32）；標題 19px 600、字距 .06em；說明 14px、90% 白；「分享連結」金色 600；信封圖示 34px 加柔和 drop-shadow。截圖確認；prettier、npm test、node tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 本機開發也顯示 Google 按鈕（使用者要確認位置）：歡迎框與設定頁不再依 Supabase 有無隱藏 Google；本機按下會提示「本機測試模式無法使用 Google 登入，請在正式網站測試。」且不存名字、框不關閉；設定頁最下方加一行本機測試模式說明。Playwright 本機截圖確認位置與提示；tsc、prettier、npm test、node tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 對話框文字置中、點輸入框後提示消失（使用者要求）：.ask 與其 input 置中，input:focus::placeholder 透明。ui.tsx ask() 空白欄位開啟時不自動聚焦（showModal 後 blur），讓「名字（暱稱）」先顯示；有預設值（改名）時照舊自動聚焦。Playwright：開啟時焦點在 body、點擊後提示隱藏、Esc 仍關不掉歡迎框；prettier、npm test、node tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 按鈕與輸入框改圓長條、拿掉輸入框外圈（使用者要求）：--btn-radius 14px → 999px（動作按鈕、對話框按鈕、Google 按鈕），分享膠囊 12px → 999px；input 全站改全圓角、無外框，focus 不再有金色邊、光暈與 focus-visible 外圈（信紙署名欄以自身規則維持直角底線）。截圖確認歡迎框（雲端設定預覽，含 Google）、寫信書寫頁；prettier、tsc、npm test、node tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 毛玻璃拿掉外框（使用者：外框很醜）：玻璃區塊內所有 border 與上緣 inset 亮線移除，只留模糊、半透明與陰影；Google 按鈕改官方 neutral 樣式（#f2f2f2、無外框），停用時同色降透明度。截圖確認歡迎框（含 Google，雲端設定預覽）、寄出步驟、設定頁；prettier、npm test、node tests/browser.mjs 通過。尚未推上正式網站。
- [x] 2026-12-17 按鈕與卡片改毛玻璃試作（使用者要求）＋歡迎框底部文字簡化為「已有帳號？登入」：style.css 末端新增 @supports(backdrop-filter) 區塊，套用於 .action（Google 除外）、.primary、.panel、.notice、.link-pill、.ask 與其按鈕；深色頁次要按鈕／膠囊初版白玻璃白字對比不足，改為深色煙燻玻璃 rgba(24,32,30,.28)，主按鈕莓紅玻璃 .8。本機截圖確認歡迎框、書桌、設定、寄出步驟；tsc、prettier、build、npm test（2 pass）、node tests/browser.mjs 通過。尚未推上正式網站（試作，待使用者看過）。未套用：寫信的底部選項面板、側邊欄、工具列。
- [x] 2026-12-17 Google 移到第一次進站的歡迎框、拿掉自行輸入 Email（使用者要求）：歡迎框在「開始」下方加「透過 Google 繼續」，與「開始」一樣要先填名字才能按（填了也可只按開始）；按 Google 先存名字並開放收信，再 linkIdentity 回 /desk；底部「已有帳號？使用 Google 帳戶登入」直接 signInWithOAuth。ui.tsx ask() 新增 alt（第二顆需文字的按鈕）與 aside.run。Google 相關抽到 src/google.tsx（google()、GoogleMark、returned()）；書桌讀取網址上的 Google 錯誤並以提醒列顯示。設定頁移除 Email 輸入、Email 連結與 Email 恢復，只留 Google 連結／登入；書桌三封信提醒改「連結 Google 保存它們」。修正書桌停用按鈕樣式蓋掉 Google 按鈕（.desk-mode .action:not(.google):disabled）。本機開發（無 Supabase）不顯示 Google。驗證：雲端設定 build + preview，未填名字 Google 停用、填名後可按，兩條路線都導向 accounts.google.com 且 redirect_uri 正確；截圖確認停用與啟用外觀；tsc、prettier、npm test（2 pass）、node tests/browser.mjs 通過。
- [x] 2026-12-17 Google 按鈕改為 Google 官方樣式（使用者要求）：白底、灰色外框 #747775、左側四色 G 標誌、文字 #1f1f1f；訪客連結為「透過 Google 繼續」，找回信箱為「使用 Google 帳戶登入」。預覽截圖確認，點擊仍導向 accounts.google.com。另：使用者看到的舊設定頁是部署前就開著的分頁（站內換頁不重新載入），重新整理即為新版。
- [x] 2026-12-17 Google 登入：使用者已建立 Google OAuth 用戶端（JS 來源為正式網址，重新導向 URI 為 Supabase /auth/v1/callback）、在 Supabase 開啟 Google provider 與 Allow manual linking。設定頁（account.tsx）訪客主按鈕「用 Google 連結」＝ linkIdentity（回 /settings，保留信箱）；新增「已經有帳號？」區塊：「用 Google 登入」＝ signInWithOAuth（回 /desk，先 confirm 切換身分）與原 Email 恢復。從 Google 回來帶 error_code 時在頁面顯示中文說明（identity_already_exists → 請改用「用 Google 登入」），並清掉網址參數。驗證：以雲端設定 build + vite preview，錯誤訊息正確、網址已清除；按「用 Google 連結」導向 accounts.google.com，client_id 與 redirect_uri 正確（未實際完成登入）。tsc、prettier、npm test（2 pass）、node tests/browser.mjs 通過。待使用者在正式網站用真實 Google 帳號測：連結後重新整理仍為已綁定、在無痕視窗用 Google 登入找回同一信箱。Google 登入頁顯示「繼續使用 hmktktkakciassfigicv.supabase.co」，要顯示自己的網域需 Supabase 自訂網域（付費）。
- [ ] Supabase 建議為匿名登入加 CAPTCHA（防大量建立訪客灌爆資料庫與 MAU），上線推廣前處理。
- [x] 2026-12-17 署名不自動帶入（使用者決定：每個朋友可能用不同綽號）：Editor 的署名初始為空白，移除名字晚到時自動補上的邏輯；第一張卡片署名仍會在信箱沒有名字時存為名字。
- [x] 2026-12-17 正式環境上線：https://project-002.fynx-projects.workers.dev （Cloudflare Workers，main 推送即自動部署）＋ Supabase 專案 hmktktkakciassfigicv。驗證：publishable key 訪客登入成功、mail home 成功、finish_notice 回 42501（第二份 migration 已套用且僅 service_role 可呼叫）；Playwright 在正式網站完成歡迎框填名 → 寫信 → 取得 /c 連結、重新整理 /desk 200、側邊欄顯示名字；回應帶 _headers（private, no-store）。測試在雲端留下訪客帳號「測試」×2、「快手」與一張「部署測試」卡片，可於 Supabase Authentication → Users 刪除。
- [x] 2026-12-17 修正：首次進站填完名字後馬上按寫信，署名沒有帶入（正式網站重現：立即按為空、等 2.5 秒則正確）。原因是較早發出的 home 讀取晚回來，蓋掉已有名字的資料。main.tsx 只採用最新一次 home 讀取的結果（保留）。之後使用者決定署名不自動帶入（見下一則），Editor 的補上邏輯已移除。tsc、prettier、build、npm test（2 pass）通過；node tests/browser.mjs 未執行（見下）。尚未部署到正式網站。
- [x] 2026-12-17 本機開發改回 PGlite：.env.local 改名為 .env.production.local（git 忽略），vite 開發模式不讀，npm run build 才帶入雲端 Supabase。驗證：開 /desk 只有本機 /api/mail 請求、無 supabase.co 請求；node tests/browser.mjs 通過（含署名修正）；build 產物含雲端專案網址。Cloudflare 使用自己的建置變數，不受影響。
- [x] 2026-12-17 使用者已在 Supabase URL Configuration 加入正式網址與 127.0.0.1:5173 的 /settings、/desk 回呼。
- [ ] 推播上線前（使用者操作）：① Supabase SQL Editor 執行 supabase/migrations/20261217120000_push.sql；② Cloudflare Worker → Settings → Variables and Secrets 新增 Secret：SUPABASE_SECRET_KEY（Supabase 的 secret／service_role key）與 VAPID_PRIVATE_JWK（.vapid-private.json 的整段內容）；④ iPhone 實測加到主畫面 → 開啟推播 → 另一帳號寄信 → 約 1 分鐘內收到通知。
- [ ] README 的部署段落與 /inbox、/account 等舊路徑待更新（Email 通知已取消，不再需要 SMTP／Resend）。
- [x] 2026-12-17 部署改用 Cloudflare Workers（使用者帳號找不到 Pages 入口）：新增 wrangler.jsonc（name project-002、assets 目錄 ./dist、not_found_handling single-page-application，讓 /desk、/u/…、/c/… 直接開啟或重新整理都回 index.html；public/_headers 一併生效）。本機 npm run build 後 npx wrangler@4 deploy --dry-run 讀到 dist 22 個檔案、無錯誤。建置變數 NODE_VERSION、VITE_SUPABASE_URL、VITE_SUPABASE_PUBLISHABLE_KEY 需在 Cloudflare 的 Build variables 設定。本機 .env.local 已填入 Supabase 專案（git 忽略）。
- [x] 2026-12-17 程式碼推上 GitHub（使用者建立的私人 repo fynx001/Project-002）：分支 master 改名 main，第一次 commit f12140d（119 個檔案，上傳前掃描無金鑰與個人 email；根目錄 pp-*.png 驗證截圖未納入，仍在本機）。本機登入帳號無該 repo 權限，改用只限此 repo 的 SSH deploy key（~/.ssh/merryme_deploy，repo 內 core.sshCommand 指定，未改 ~/.ssh/config）。git ls-remote 確認遠端 main 為 f12140d。
- [x] 2026-12-17 歡迎框說明句改小、改淡（使用者要求）：.ask p.lead 由 17px 粗 500 深色改為 15px 一般字重、灰色 #525956（與其他對話框說明同色）。截圖確認；prettier、build、node tests/browser.mjs 通過。
- [x] 2026-12-17 介面字體統一為無襯線（使用者要求「整個系統都用這個，除了寫信的部分」）：style.css 13 處 var(--serif) 改 var(--sans)（h1、h2、主按鈕、.loading、.hint、.note、書桌信封標籤、進度數字、分享膠囊、側邊欄名字、對話框標題／說明／按鈕），按鈕字距 0.14em 改 0.08em；Logo（Parisienne + 襯線斜體 Me）保留。寫信內容不變：信紙字體由信件字體選項（letters.tsx fonts）決定，卡片圖讀 --serif／--sans 變數本身未改。截圖確認歡迎框、書桌、側邊欄、設定、寫信樣式與書寫頁；tsc、prettier、build、npm test（2 pass）、node tests/browser.mjs 通過。
- [x] 2026-12-17 歡迎輸入框拿掉標題「歡迎來到 MerryMe」（使用者決定）：ask() 的 title 改為可省略，省略時說明句以 .lead（17px 襯線、深色）作為第一行，對話框無障礙名稱改用說明句。截圖確認；tsc、prettier、build、npm test（2 pass）、node tests/browser.mjs 通過。
- [x] 2026-12-17 直接進站即註冊（使用者決定）：書桌在信箱沒有名字時跳出歡迎輸入框「歡迎來到 MerryMe」，按「開始」存名字並開放收信，不能取消（Esc／點背景無效），下方「已有帳號？登入」關閉輸入框並前往 /settings。ui.tsx ask() 新增 cancel:false 與 aside 選項。側邊欄：「訪客」改為名字旁的小標籤（拿掉圓點）；名字、標籤、筆形圖示以行內排列，窄時標籤換行、名字不截斷；底部 logo 改為與頁首相同的 Parisienne／莓紅 Me。tests/browser.mjs：A 直接進站時歡迎框沒有取消鈕、Esc 關不掉，填 Alice 後寄出署名 A 名字仍為 Alice，側邊欄改名「愛麗絲」，B 從連結寄信後進書桌不跳歡迎框、名字為 B。Playwright 390×844 截圖確認「小雪」「王小明」「Christina」三種長度、登入連結導到 /settings 且輸入框關閉、無 console 錯誤；tsc、prettier、build、npm test（2 pass）、node tests/browser.mjs 通過。
- [x] 2026-12-17 名字時機（使用者確認）：信箱還沒有名字時，寄出第一張卡片後以署名作為名字（letters.tsx 寄出成功後 save）。分享連結：已有名字就直接開放收信並複製，不再跳輸入框；只有從未寄過卡又沒名字時才問。mailbox.tsx 抽出 keep()（存檔並就地更新 + refresh）供 rename／publish 共用。用語：「訪客信箱」改「訪客」，「保存我的信箱」改「連結帳號」（側邊欄、設定頁按鈕、讀信頁連結；書桌提醒改「已有三封信，連結帳號保存它們」）。tests/browser.mjs 改為：A 寄出署名 A 後分享不跳對話框、側邊欄名字為 A、改名 Alice；B 從連結寄信後側邊欄名字為 B、顯示「訪客／連結帳號」。tsc、prettier、build、npm test（2 pass）、node tests/browser.mjs 通過。
- [x] 2026-12-17 個人資料併入側邊欄（使用者要求「直接攤在側邊欄」）：拿掉「個人資料」選單項與 /account 頁（舊網址導回 /desk）。側邊欄頂部名字可點擊（筆形圖示）開「你的名字」輸入框，按「儲存」後立即更新、不重新載入；未設定顯示「設定名字」。訪客顯示「訪客信箱」狀態列與金色「保存我的信箱 ›」（連到設定）；已綁定顯示「已綁定 email」。選單剩收到的信、寄出的信、設定。Playwright 390×844：/account 轉到 /desk、選單項正確、改名即時更新且重新整理後保留、無 console 錯誤；tsc（--noUnusedLocals）、prettier、build、npm test（2 pass）、node tests/browser.mjs 通過。
- [x] 2026-12-17 修正：分享連結填完名字後，同一頁再按仍會再問名字（使用者回饋「不會記住」）。原因是資料庫已存，但畫面上的 box 物件仍是開頁時的「未命名／未開放」。rename 成功後就地更新 box（name、published）並發出 refresh 事件，main.tsx 收到後背景重新取得 home。Playwright：第一次按會問、第二次不問、重新整理後不問；build、npm test、node tests/browser.mjs 通過。

- [x] 2026-12-17 名字輸入框移除「例如：小明」提示文字（使用者要求），輸入框留空。

- [x] 2026-12-17 問名字改用網站自己的輸入框（使用者：不要瀏覽器的 prompt）：ui.tsx 新增 ask()（原生 <dialog> showModal，Esc／點背景／取消關閉、Enter 確定、空白時確定停用、最多 30 字），樣式為固定象牙色卡片，在書桌與淺色頁一致；mailbox.tsx rename 改用 ask（標題「你的名字」），個人資料「顯示名稱」按鈕為「儲存」。tests/browser.mjs 改為在對話框填名字再按確定。Playwright 確認書桌句中連結、頁首膠囊與個人資料皆顯示新輸入框、無原生 dialog，Esc 關閉、填名後複製 /u 連結；Prettier、build、npm test、node tests/browser.mjs 通過。尚存：剪貼簿無法寫入時的備援（ui.tsx copy）仍用瀏覽器 prompt 顯示網址。

- [x] 2026-12-17 空書桌文案（使用者挑選）：標題「信箱裡只有雪」，小字「分享連結，邀朋友寫一張卡片給你吧。」。「分享連結」為句中文字按鈕（.inline-link：金色 --gold、粗體、無底線），與頁首膠囊共用 mailbox.tsx 的 useShare（第一次 rename 問名字，之後複製 /u 連結，1.8 秒內顯示「已複製」）。tests/browser.mjs 的空書桌檢查文字同步更新。Playwright 點擊後剪貼簿為 /u 連結；Prettier、build、npm test、node tests/browser.mjs 通過。

- [x] 2026-12-17 站內換頁改為同頁切換（使用者：返回仍會閃，要一次完成）：原本每次換頁都是整頁載入，返回時還會先還原舊頁（bfcache）再 reload，等於載入兩次。ui.tsx 新增 go() 以 pushState 切換並發出 nav 事件、監聽 popstate、全域攔截站內 <a href> 點擊（/u、/c 與站外仍整頁載入）；Back 在本頁已切換過時用 history.back()。main.tsx App 收到 nav 立即重畫，並在背景重新取得 home；<main> 的 key 改為完整路徑（同類頁面互換也會重建）。Playwright：書桌 → 選單 → 寄出的信 → 箭頭返回 → 寫信 → 瀏覽器上一頁，全程只載入 1 次、同一個 document，返回後 16ms 截圖已是書桌；Prettier、build、npm test、node tests/browser.mjs 通過。

- [x] 2026-12-17 返回書桌不再卡在側邊欄（使用者回饋）：原因是從側邊欄換頁時側邊欄仍開著，按返回時瀏覽器先還原那張畫面（bfcache），main.tsx 的 pageshow 才重新整理。account.tsx Menu 點選項時加 html.instant（停用側邊欄與遮罩轉場）並立即關閉；pageshow persisted 也立即關閉；再開選單時移除 instant。個人資料、收到／寄出的信、設定、讀信頁的返回鍵改為只有箭頭（Back bare；頁面內靠左，頁首內置中）。Playwright 走書桌 → 選單 → 寄出的信 → 返回，返回後 30ms 截圖已是無側邊欄的書桌；Prettier、build、npm test、node tests/browser.mjs 通過。iOS Safari 的 bfcache 實機待驗證。

- [x] 2026-12-17 深色頁 Logo 的「Me」改為深紅（使用者要求試看）：color var(--berry) #a52b40（與主按鈕同色，呼應畫中紅信箱），加極淡的亮色陰影讓它在灰藍天空上不糊。金色仍用於信封圖示與進度條。Chrome 截圖確認；build、node tests/browser.mjs 通過。

- [x] 2026-12-17 金色統一與 Logo（使用者要求）：書桌空狀態的信封圖示原本是 --gold #ffdfa5，與進度條 #f0cf8a 不同；深色頁面 --gold 改為 #f0cf8a，進度條、目前步驟文字、Logo 的 Me 皆改用 var(--gold)。Logo「Merry」改為手寫體 Parisienne（impeccable font-fetch 下載，只保留 latin 子集 src/assets/fonts/parisienne-400-latin.woff2，約 22 KB，build 已打包），「Me」為粗襯線斜體（淺色頁維持深酒紅 --oxblood，深色頁改金色，取代原本粉色 #e8a38f），深色頁 Logo 加淡陰影提高在淺色天空上的可讀性。比較過 Pinyon Script、Allura、Dancing Script（未採用，檔案已刪）。Chrome 截圖確認書桌與個人資料頁；Prettier、build、npm test、node tests/browser.mjs 通過。

- [x] 2026-12-17 進度條文字跟隨進度條顏色（使用者要求）：目前步驟標籤（含數字）改為與進度條同色金 #f0cf8a；已完成與未到的標籤維持淡象牙白 55%，與其淡白進度條一致。Chrome 截圖確認；build、node tests/browser.mjs 通過。

- [x] 2026-12-17 進度條再調（使用者：很不明顯）：原本進入新步驟時目前格填色為 0，只剩 30% 淡金，反而比亮白的已完成格暗。改為目前格一定最亮：軌道 3px；目前格軌道金 75%、填色實心 #f0cf8a；已完成格降為白 50%；未到格白 18%；標籤目前為全白，其餘 55%。四個畫面（封面、信封、書寫、寄出）截圖確認；build、node tests/browser.mjs 通過。

- [x] 2026-12-17 寫信頁進度條配色（使用者：粉色很醜，用 impeccable 挑）：改為燭光配色，與象牙信紙、莓紅主按鈕搭配。軌道白 20%、已完成象牙白 85%、目前步驟暖金 #e8c580（軌道同色 30%）；標籤一律象牙白，只以濃淡區分：目前 100%、已完成 85%、未到 62%。原本的粉紅（#f2b1ab、#e07a86）與淺綠（#cfe3da）移除。Chrome 390×844 截圖確認；build、node tests/browser.mjs 通過。

- [x] 2026-12-17 寫信頁按鈕統一（使用者要求配合寄出步驟縮小後的按鈕）：.send .action 改為 .editor.fit .action，樣式（封面、信封）、書寫、寄出的按鈕皆 46px。Playwright 量測 390×844、375×667、430×932：四個畫面底列按鈕 y、高、x、寬完全一致（如 390×844 皆 y=782、高 46），頁面皆無捲動；build、npm test、node tests/browser.mjs 通過。

- [x] 2026-12-17 寄出步驟信紙改為剛好放進可用空間（使用者要求）：寄出步驟時 Unseal 寬度設為 min(框寬, (框高 − 16) × 5/7)，整段動畫連同 5:7 內頁等比縮放，字級與換行跟著寬度走（與書寫頁同規則）；只有內容超過 5:7 時才在框內滑動。信封落下動畫結束後移除（display none），否則看不見的信封仍會讓框可以多滑幾 px。Playwright 量測：390×844、375×667 短信件框內不可捲動，375×667 長信件可捲動，頁面高度皆等於視窗；build、npm test、node tests/browser.mjs 通過。

- [x] 2026-12-17 寄出步驟改為不需捲動頁面（使用者要求）：editor 第 3 步加 fit fill send，Unseal 外包 .unseal-view，在寄出步驟為固定高度、只在框內上下滑動（隱藏捲軸、overscroll contain），重播時捲回頂部；信封上緣依框高往上收（不低於 0.45W），短信件停在框中央。寄出步驟按鈕高 52 → 46px，底緣與前兩步對齊。讀信頁的 .unseal-view 不設高度，行為不變。Playwright 量測 390×844、375×667、長信：頁面高度皆等於視窗，375×667 時信紙框可滑動；build、npm test、node tests/browser.mjs 通過。

- [x] 2026-12-17 寄出步驟按鈕重排（使用者要求）：「取得連結／確認投遞」放在預覽正下方；下一列左右對半為「繼續編輯」（左）與「再看一次」（右，次要按鈕，原本的文字連結移除）。Unseal 改由外部傳入 run 重播；讀信頁不再顯示「再看一次」。Chrome 390×844 截圖確認，點「再看一次」動畫重新播放；build、npm test、node tests/browser.mjs 通過。

- [x] 2026-12-17 拆信動畫順暢度（使用者回饋：落下時突然加速）：原本上滑用減速曲線、停 50ms 後落下用起步極快的曲線；改為上滑與落下同一條緩入緩出曲線、各 800ms（兩段距離約相同），中間不停頓，總長 4.2 秒。Playwright 量測卡片中心每 100ms 位移：上下兩段對稱（2→46→1 px），無突增。build、npm test、node tests/browser.mjs 通過。

- [x] 2026-12-17 拆信動畫修正（使用者回饋）：1. 卡片原本只滑出約七成就換到信封前方，下半部看起來穿過信封；改為完全滑出信封口（底邊高於信封上緣）後才換層，再從前方落下。2. 卡片改為先停在原信封位置（畫面中間偏下）再翻開封面，內頁展開時同步上移到定位；總長約 4.3 秒。Playwright 暫停動畫逐格截圖確認；build、npm test、node tests/browser.mjs 通過。

- [x] 2026-12-17 書寫與寄出內頁統一（使用者確認，署名在預覽與寄出不加底線）：書寫信紙改為固定 5:7（.sheet-slot 以 container size 計算最大尺寸並置中，工具列寬度跟著信紙），信紙內所有尺寸改為 --u（信紙寬的 1/350）；art.tsx letter() 改為只畫直式內頁，尺寸皆為書寫頁 × 600/350，字體讀取 --serif/--sans，換行改為英文整字、中文逐字（Intl.Segmenter），移除封面長條、「Dear」置中與無收件人時的 ✦，署名靠右無底線；至少 5:7，字多往下延長。讀信頁（/c、/read）拆信後也改用同一段 Unseal 動畫並停在內頁，下載卡片即該內頁（id=card）。移除舊 .paper-card 樣式。Playwright 在 390×844、375×667 比對書寫頁與預覽換行與署名位置一致，並走過寄出 → 私人連結拆信；tsc、Prettier、build、npm test、node tests/browser.mjs 通過。注意：已寄出的舊信也會用新版內頁呈現（資料不變，只是繪製方式）。

- [x] 2026-12-17 預覽動畫結尾再改（使用者：直接從封面翻開，只看內頁文字）：卡片 = 內頁（art.tsx 新增 inner 模式：不畫封面、至少一張卡片高）＋封面；封面沿上緣翻開（cover-rotor 轉動，外層 card-cover 另做淡出，同一元素同時 3D 旋轉與改透明度會被壓平、背面露出反向插畫），背面為信紙。舞台高度從頭固定，短信件停在中間，按鈕不跳動。信件圖（讀信頁、下載 PNG）還原為原本的 250 高封面長條，取消上一版改成完整封面的變更。Playwright 逐格截圖確認；build、npm test、node tests/browser.mjs 通過。

- [x] 2026-12-17 修正預覽動畫最後一段（使用者回饋：信件本身很怪）：信件圖（art.tsx letter）原本把封面裁成 600×250 長條，插畫上下被切掉；改為完整 600:380 封面，內文、署名位置順移 130。打開方式由「封面上翻淡出＋裁切展開」改為真正的對摺卡片：同一張信件圖分成封面半與書寫半，書寫半從 rotateX(-90°) 沿封面下緣摺線翻下到 0°，帶陰影漸淡。此變更也影響讀信頁與下載 PNG 的版面（封面完整、圖變高）。Playwright 逐格截圖確認；build、npm test、node tests/browser.mjs 通過。

- [x] 2026-12-17 寄出步驟預覽改為拆信動畫（letters.tsx 的 Unseal，Web Animations API，無新套件）：封口沿上緣翻開並收到卡片後方 → 卡片從信封口滑出 → 信封各部件落下淡出、卡片放大到中央 → 封面往上掀開、信紙由上往下展開成完整內容。art.tsx 新增 open 參數畫出沒有封口的信封身。點擊動畫跳到結尾，「再看一次」重播，prefers-reduced-motion 只淡入。注意：信封要逐一動畫各部件，整個 .env 加位移動畫（含等待中的 delay）會讓 Chrome 把它變成獨立圖層，卡片就跑到信封上面。移除舊 .confirm 樣式。Playwright 逐格截圖（390×844）確認各階段，另測減少動態與點擊跳過；tsc、Prettier、build、npm test（2 pass）、node tests/browser.mjs 通過。iOS Safari 實機流暢度待驗證；讀信頁（/c、/read）尚未套用同一動畫。

- [x] 2026-12-17 書桌與讀信頁遮罩也由 40% 改為 30%（與寫信頁一致）；樣式步驟的立體預覽（卡片、信封）改為在進度條與底部面板之間的空白處垂直置中（.fit .table3d 改為 flex 填滿並置中）。390×844、375×667 截圖確認，build、node tests/browser.mjs 通過。

- [x] 2026-12-17 寫信頁遮罩由 40% 改為 30%（書桌維持 40%）；書寫步驟改為固定整頁高度（editor 加 fit fill），信紙伸縮填滿，按鈕列下移 22px 與樣式步驟底部面板內的按鈕同一位置。暗底停用按鈕改為淡白。Playwright 量測 390×844、375×667、430×932 兩步驟「上一步」的 y 座標完全相同、頁面無捲動；build、node tests/browser.mjs 通過。

- [x] 2026-12-17 寫信頁背景太亮（使用者回饋）：/write、/reply、/u 的模糊雪景加上與書桌相同的 40% 黑色遮罩，並套用 desk-mode 淺色文字主題（main.tsx 讓寫信頁同時帶 desk-mode 與 write-mode）；進度條、封面／紙質／郵戳名稱、選取外框與「寫給 A」標籤改為暗底可讀的淺色。build、node tests/browser.mjs 通過；Chrome 390×844 截圖確認樣式、書寫、寄出三步。

- [x] 2026-12-17 使用 impeccable 重做按鈕形狀（使用者要求）：所有按鈕移除外框；主要／次要動作按鈕由全圓膠囊改為 14px 圓角矩形（新增 --btn-radius，與輸入框、卡片同一圓角家族），標籤改用襯線字並加字距；次要按鈕改為松綠淡色填底（書桌深色背景改為白色淡填底），危險按鈕改為莓紅淡填底；書桌「分享連結」改為 12px 圓角、無框；切換鈕移除外框；刪除不再使用的 --secondary-line。小型控制（工具列、分段切換）維持膠囊。build、node tests/browser.mjs 通過；Chrome 390×844 截圖確認書桌、寫信樣式與書寫步驟。iOS Safari 襯線字（Songti TC）實機外觀待驗證。

- [x] 2026-12-17 使用 frontend-design 調整 src/style.css、src/ui.tsx。主按鈕用莓紅，次按鈕用象牙白與松綠細框，區分停用、處理中、滑鼠停留與鍵盤焦點。修正信紙陰影蓋住按鈕、空書桌提示及淺底小字對比。保留背景、插畫、紙張、郵戳與素材選項。build、Prettier、npm test（2 組）、node tests/browser.mjs 通過。Chrome 375×667 截圖確認書桌、寫信、個人資料與設定，書寫頁 320、390、1280px 寬無水平溢出，按鈕高 52px。iOS Safari、LINE／IG 實機及原生分享仍待驗證。

- [x] 2026-12-17 本機 Codex 個人技能目錄已安裝 anthropics/skills 的 frontend-design 與 pbakaus/impeccable 的 impeccable。已核對兩份 SKILL.md 名稱，下一輪可用，尚未套用於介面。

- [x] 2026-12-17 移除實體信箱首頁 /inbox 與裝飾信箱頁 /design（以及含信箱圖的 /share 分享頁與限動分享圖）：/、/inbox、/design、/share 都導向 /desk；logo、返回預設、Email 驗證導回與通知信連結改為 /desk。書桌「分享連結」第一次按時以 prompt 詢問名字並開放收信，之後直接複製 /u/:slug；/u 連結直接進入寫信流程（寫給該使用者，背景同為模糊雪景）。個人資料頁「顯示名稱與裝飾信箱／限動分享圖」改為「顯示名稱」。寄出成功頁與讀信頁移除「建立／分享公開信箱」「設定公開信箱」連結。順帶修正：紋理尚未解碼時 createPattern 回傳 null 會讓書桌信封繪製當掉，已加防護。瀏覽器測試改為：/inbox 導向書桌、經分享連結命名並取得網址、B 開連結直接寫信投遞、A 書桌出現兩封。tsc、build、npm test（2 pass）、瀏覽器流程通過。
- [ ] 待清理：art.tsx 的信箱繪圖（box、story）、ui.tsx 的 options、style.css 的 .home/.stage/.halo/.rays 等信箱樣式已無頁面使用，可再刪除。

- [x] 2026-12-17 全站按鍵配色（src/style.css）改莓果紅主按鍵、暖象牙與深松綠次要操作，選取狀態與導覽圖示同步調整，保留素材色票。npm run build、node tests/browser.mjs 通過，Chrome 390×844 截圖確認首頁、雪景書桌與寫信信封步驟。手機實機仍待驗證，空書桌副標對比偏弱仍待處理。

- [x] 2026-12-17 樣式步驟的選取框（封面、信封紙質、郵戳）改柔和：外框由 2px 墨色改為 1.5px、40% 墨色，內側間隙改半透明白；截圖確認、build 與瀏覽器流程通過。

- [x] 2026-12-17 樣式步驟底部選項區底色由半透明白改為帶黑的半透明 rgba(20,22,30,0.08)，在模糊背景上邊界較明顯；截圖確認、build 與瀏覽器流程通過。

- [x] 2026-12-17 寫卡片流程（/write、回信、公開信箱寫信）背景改為書桌雪景水彩大幅模糊（blur 36px，html 加 write-mode）；樣式與書寫步驟截圖確認、tsc、build、瀏覽器流程通過。試用中，待使用者決定是否保留。

- [x] 2026-12-17 書寫頁工具列改靠右（右緣對齊信紙），展開的選單也由右緣往下展開；截圖確認、build 與瀏覽器流程通過。

- [x] 2026-12-17 書寫頁頂部工具列（信紙／字體／墨水）底色改為同樣的純半透明白；展開的選單維持不透明以免透出信紙文字；截圖確認、build 與瀏覽器流程通過。

- [x] 2026-12-17 樣式步驟底部選項區改為純半透明白（rgba 255,255,255,0.42），無模糊、無外框、無陰影；截圖確認、build 與瀏覽器流程通過。


- [x] 2026-12-17 書寫頁署名移除前面的「—」，底線只留右側 3/4；截圖確認、tsc、build、瀏覽器流程通過。

- [x] 2026-12-17 信紙的牛皮改用使用者提供的較淺書寫用牛皮紋理（src/assets/letter-kraft.jpg），信封牛皮維持原圖；書寫頁截圖確認、tsc、build、瀏覽器流程通過。

- [x] 2026-12-17 信紙改用信封的四種紙質紋理（棉紙預設、牛皮、直紋、一般），套用到書寫頁信紙、信紙選色點、樣式步驟卡片內頁與 canvas 信件（依寬度縮放、往下重複）；移除橫線信紙；未指定信紙的舊信改顯示為棉紙。截圖確認棉紙、牛皮書寫頁與牛皮預覽；tsc、build、瀏覽器流程通過。

- [x] 2026-12-17 寫信頁頂端不顯示 MerryMe，改由返回箭頭（24px、墨色、aria-label「回到書桌」）放在同一列、與漢堡同高；步驟條緊接頂列，樣式步驟高度同步調整，三種尺寸抽屜仍為半屏無多餘捲動；tsc、build、瀏覽器流程通過。

- [x] 2026-12-17 寫信頁頂端「← 回到書桌」改為只剩箭頭（保留 aria-label「回到書桌」，點擊範圍 36px），整段往上收：標題到箭頭 22→16px、箭頭到步驟條約 11px；樣式步驟高度同步調整，390×844、360×740、375×600 抽屜仍為半屏且無多餘捲動；tsc、build、瀏覽器流程通過。

- [x] 2026-12-17 桌面背景換成使用者更新版（左下兔子改松鼠），遮罩由 45% 調為 40%；截圖確認、build 與瀏覽器流程通過。

- [x] 2026-12-17 桌面背景改為使用者提供的雪地紅信箱水彩圖（src/assets/desk-snow.jpg，941×1672，約 300KB），上面疊 45% 黑色遮罩，取代原本胡桃木紋；390×844 截圖確認、build 與瀏覽器流程通過。待確認：空桌面副標在亮雪地上對比偏弱。

- [x] 2026-12-17 封面選單「胡桃鉗」移到「薑餅人」前面（只改顯示順序，儲存編號不變）；tsc、build、瀏覽器流程通過。

- [x] 2026-12-17 封面「泡湯雪人」「薑餅人」換成使用者更新版（1576×998 轉 1200 寬 JPEG，檔名不變）；build 通過。

- [x] 2026-12-17 分享連結區的「複製連結」和「分享」互換顏色（分享改深綠主色，複製改淺色）。除了上一步、下一步與返回連結，按鈕圖示一律放到文字右邊：複製連結、分享、分享連結膠囊、拆信、回信給、下載卡片、下載限動分享圖、寫信給。個人資料頁的列表列與側邊選單項目維持左側圖示。驗證：tsc、build、瀏覽器完整流程通過，手機截圖確認分享按鈕。
- [x] 2026-12-17 寄出步驟的確認按鈕：不寄到別人信箱時文字從「確認寄出並建立連結」改成「取得連結」；紙飛機圖示改放文字右邊（寄到別人信箱時的「確認投遞」也一樣）。瀏覽器測試同步更新。驗證：tsc、build、瀏覽器完整流程通過，手機截圖確認按鈕。
- [x] 2026-12-17 信封步驟下方兩顆按鈕改成「上一步」（原「封面」）和「下一步」（原「開始寫信」），書寫步驟的返回按鈕也從「信封」改成「上一步」，箭頭保留；封面和信封步驟的主要按鈕現在都叫「下一步」。瀏覽器測試同步更新。驗證：tsc、build、瀏覽器完整流程通過，手機模擬確認可從封面連按兩次下一步進到書寫步驟。
- [x] 2026-12-17 封面步驟的按鈕文字從「下一步：信封」改成「下一步」，保留右側箭頭；瀏覽器測試同步更新。驗證：tsc、build、瀏覽器完整流程通過。
- [x] 2026-12-17 書寫步驟下方按鈕文字從「預覽信件」改成「預覽」，瀏覽器測試同步更新。驗證：tsc、build、瀏覽器完整流程通過。
- [x] 2026-12-17 書寫步驟內文的提示文字從「想對你說的話…」改成「想說的話…」，空白信件預覽圖上的提示文字同步更改。驗證：tsc、build、瀏覽器完整流程通過。
- [x] 2026-12-17 樣式步驟的底部面板固定為螢幕高度的一半（50svh），貼齊底部，上方留給 3D 預覽。驗證：build、瀏覽器完整流程通過；在 390×844、390×664、360×740、375×600 四種尺寸量測，封面與信封兩步驟的面板高度都剛好是螢幕一半、底部等於螢幕底，3D 預覽不會被面板蓋到，頁面沒有多出捲動。
- [x] 2026-12-17 寫信「樣式」步驟的選項面板改成底部面板：左右貼齊螢幕（窄螢幕同樣），下方貼齊螢幕底部，只有上方兩個圓角，陰影改往上；底部內距加上 iPhone 安全區域，按鈕不會壓到 Home 指示條。驗證：build、瀏覽器完整流程通過；手機模擬 390×664 與 360×740 量測面板左右為 0 到螢幕寬、底部等於螢幕高，頁面沒有變寬或多出捲動。
- [x] 2026-12-17 信封紙質選項把「一般」移到最右，順序為棉紙、牛皮、直紋、一般（儲存編號不變）。驗證：tsc、build、瀏覽器完整流程通過，手機模擬確認順序與預設棉紙。
- [x] 2026-12-17 牛皮紙信封換成使用者提供的新紋理（較淺），封口三角用同一張圖旋轉 180 度（src/assets/paper-kraft.jpg、flap-kraft.jpg，各約 410KB）；圖片載入前的替代色改為新紋理的平均色 #e8bd85。驗證：tsc、build、瀏覽器完整流程通過，手機截圖確認。
- [x] 2026-12-17 書寫工具列的信紙、字體、墨水選單：點工具列以外的任何地方（例如信紙內文）或按 Esc 就收起，不用再點原本的按鈕；在選單內挑選項目不會收起，點另一個工具會直接切換。驗證：tsc、build、瀏覽器完整流程通過，手機模擬逐一測三個選單的開啟、切換、選取、點外面收起與 Esc。
- [x] 2026-12-17 書寫工具列的墨水預設改為炭黑，並和墨綠交換位置（順序：炭黑、墨綠、酒紅、深藍）。儲存的編號不變，沒設定過墨水的舊信改顯示炭黑。驗證：tsc、build、npm test（2 pass）、瀏覽器完整流程通過，手機模擬確認選項順序、預設勾選與文字顏色 rgb(52,53,68)。
- [x] 2026-12-17 「薑餅人」封面換成使用者修改過的新版（顆粒較少，1200 寬約 215KB），並新增第六張封面「泡湯雪人」（src/assets/cover-snowman.jpg，約 135KB）。驗證：tsc、build、瀏覽器完整流程通過，手機截圖確認六張封面與選取後預覽。
- [x] 2026-12-17 信封紙質預設改為棉紙（沒設定過紙質的舊信也顯示棉紙）。所有選項的預設值都排到最左或最上：紙質順序為棉紙、一般、牛皮、直紋，郵戳為無、日戳、波浪、節慶；儲存的編號不變，舊信不受影響。封面和書寫工具列（信紙、字體、墨水）的預設本來就在第一個。紙質圓點加內距，避免第一個的選取外框被面板切掉。驗證：tsc、build、npm test（2 pass）、瀏覽器完整流程通過，手機截圖確認預設選取與順序。
- [x] 2026-12-17 依使用者截圖圈選位置再調郵戳：波浪整組縮小（0.9 倍）移到中間偏左、跨過封口下緣（約 x 62–310、y 128–252），節慶移到封口尖端右下方（中心約 362, 215）。驗證：tsc、build、瀏覽器完整流程通過，手機截圖比對圈選範圍。
- [x] 2026-12-17 依使用者指定調整郵戳位置：波浪移到下半部中間偏左，節慶縮小並移進封口倒三角內偏右下。驗證：tsc、build、瀏覽器完整流程通過，手機截圖確認。
- [x] 2026-12-17 郵戳預設改為「無」（沒設定過郵戳的舊信也會顯示無）。「波浪」和「節慶」移到信封下半部、封口尖端下方，不再壓在封口尖端和邊線上；日戳維持在右上。驗證：tsc、build、npm test（2 pass）、瀏覽器完整流程通過，手機截圖確認四種郵戳位置與預設選取。
- [x] 2026-12-17 信封封口三角改用使用者另外提供的四張同紙質紋理（src/assets/flap-*.jpg，各約 150–550KB），信封本體繼續用 paper-*.jpg，兩片紙看起來像不同裁片。封口圖未載入時先用本體紋理，載入後重畫。驗證：tsc、build、npm test（2 pass）、瀏覽器完整流程通過，手機截圖確認四種紙質。
- [x] 2026-12-17 信封改用使用者提供的四張紙紋理（src/assets/paper-plain/kraft/laid/cotton.jpg，各約 120–520KB）。四種信封顏色（奶油、牛皮、霧藍、粉紅）換成四種紙質「一般、牛皮、直紋、棉紙」，選項顯示紋理圓點和名稱。信封本體直接畫紋理圖，封口三角用同一張紋理加柔和陰影，看起來像疊在上面。圖片未載入時先用相近底色，載入後重畫。舊信編號照順序對應（0→一般、1→牛皮、2→直紋、3→棉紙）。驗證：tsc、build、npm test（2 pass）、瀏覽器完整流程通過，手機截圖確認四種紙質。
- [x] 2026-12-17 新增手繪封面「薑餅人」（縮成 1200 寬，約 510KB，顆粒多所以檔案較大）與「胡桃鉗」（約 340KB），共五張。後端樣式檢查從只接受 0–3 放寬為 0–9（未部署的 post migration 直接修改），本機開發資料庫改用 .local/merryme-v3 重建。瀏覽器測試改選第五張「胡桃鉗」寄信，確認新編號可通過後端。驗證：tsc、build、npm test（2 pass）、瀏覽器完整流程通過，手機截圖確認。
- [x] 2026-12-17 新增第三張手繪封面「星星貓」（src/assets/cover-cat.jpg，1575×998 轉 JPEG 約 300KB）。驗證：tsc、build、瀏覽器完整流程通過，手機模擬截圖確認三張封面在面板內捲動、選取後 3D 預覽正確。
- [x] 2026-12-17 新增第二張手繪封面「小狗燈串」（src/assets/cover-dog.jpg，1575×999 轉 JPEG 約 200KB），列在聖誕樹之後。驗證：tsc、build、瀏覽器完整流程通過，手機模擬截圖確認選取後 3D 預覽換成小狗。
- [x] 2026-12-16 封面改用使用者提供的手繪聖誕樹插畫（src/assets/cover-tree.jpg，1576×998 轉 JPEG 約 260KB），移除山日、聖誕、星夜、花語四種程式繪製封面與封面標題；舊信件的封面編號一律顯示這張。信件內頁上方的封面帶從中間裁切。圖片尚未載入時，畫布會在載入後重畫。驗證：tsc、build、npm test（2 pass）、瀏覽器完整流程通過，手機模擬截圖確認 3D 預覽與選項顯示正確。

- [x] 2026-12-16 修正首頁比其他頁寬：信箱光暈超出螢幕（390 寬時頁面變 402），手機瀏覽器因此縮小整頁。首頁區塊改為左右貼齊螢幕並裁切，關閉中的側邊欄改為 visibility hidden。已在 360、390 寬的行動裝置模擬確認 /inbox、/desk、/write、/account 寬度一致。地面橢圓改為不超出畫布。

- [x] 2026-12-16 返回按鈕改為回上一頁（以 sessionStorage 判斷是否從站內進入，否則回預設頁）；裝飾信箱兩個儲存按鈕都回到 /inbox；首頁與裝飾頁的信箱插畫加入場景元素（花園、初雪、星空、黃昏），頁面底色依場景加深。限動分享圖仍在 /share。

- [x] 2026-12-16 全站移除 Liquid Glass 與立體按鈕：按鈕、切換、工具列、分享連結、側邊欄改為純色扁平幾何（無漸層、高光、陰影、毛玻璃與呼吸光效果）；CSS 的 .glass 改名為 .surface，新增 --fill、--line-strong 色票。信箱插畫光暈與卡片陰影保留。

- [x] 2026-12-16 側邊欄加回頂部：信箱名稱、綁定 Email 時的狀態列與關閉鈕（參考使用者提供的側邊選單版型）；設定前加分隔線；漢堡圖示移除圓形外框。

- [x] 2026-12-16 側邊欄改為半個螢幕寬（上限 360px）、無圓角，移除頂部關閉鈕與名稱狀態，只留選單項目；點遮罩或 Esc 收回。

- [x] 2026-12-16 側邊欄寬度改為約三分之一螢幕（最小 150px、最大 300px），內容精簡；書桌「寫信」按鈕改為文字在前、圖示在後。

- [x] 2026-12-16 漢堡選單改為從右側推出的全高側邊欄（遮罩模糊，點遮罩、關閉鈕或 Esc 收回，開啟時鎖定頁面捲動）；空書桌提示文字垂直置中。

- [x] 2026-12-16 頭像改為漢堡選單（個人資料 /account、收到的信 /mail/in、寄出的信 /mail/out、設定 /settings），原個人頁拆成這四頁；信箱畫面的「分享連結」移到下方大按鈕，書桌頁仍在選單左側。瀏覽器測試已涵蓋。

- [x] 2026-12-16 信箱畫面移除寫信按鈕；頂部按鈕固定為「分享連結」（沒有公開信箱時先導向建立）；書桌只放收到的信，收到／寄出列表移到個人頁（寄出的信由個人頁進入，可複製或撤銷連結）。瀏覽器測試已涵蓋。

- [x] 2026-12-16 改為單一頁面（使用者線框）：移除底部導覽列；/inbox 發光信箱點擊後於同頁切換到 /desk，信件錯落疊放在中央（最多 7 封，更多可攤開全部），下方「寫信」按鈕；信箱連結移到頭像左側；限動分享圖入口移到個人選單；寫信頁上方加「回到書桌」。瀏覽器測試已更新並通過。

- [x] 2026-12-16 微調：選項選取改為單線外框（同顏色圓點），移除郵票齒孔框；切換分頁時內容只淡入不位移，選取區塊不再超出導覽列邊緣；樣式步驟高度改用 svh 且不超過螢幕高度，避免手機瀏覽器工具列伸縮造成導覽列移動。375 × 667 已確認不需捲動頁面。iOS Safari 實機仍待驗證。

- [x] 2026-12-16 第四輪 UI（使用者確認）：底部導覽縮小並改淺色玻璃；寫信與信箱分頁改為頁內切換（history.pushState，ui.tsx 的 route 改為可更新），導覽列不重載、位置固定，切回信箱時重新取得信件；樣式步驟改為上方預覽加下方外框面板，選項以郵票圖示呈現；移除編輯器大標題。其他頁面之間仍是整頁載入。

- [x] 2026-12-16 第三輪 UI（使用者確認）：底部導覽改為深色、只有圖示的 Liquid Glass 分頁列；封面改由上緣垂直掀開；樣式步驟固定在一個畫面內，只有選項區捲動；信封移除郵票、To/From 文字與火漆，改為客製郵戳（design.mark：0 日戳、1 波浪、2 節慶、3 無，原本 1 代表隱藏，因尚未上線直接改義）。stamp、seal 欄位保留在資料中但不再繪製。

- [x] 2026-12-16 寫信樣式步驟再調整（使用者確認）：封面改為圖片選擇並有立體卡片預覽；信封併入「樣式」進度（封面完成跑一半，信封完成進入書寫），只保留信封與火漆，郵票與郵戳不再提供選項；信紙、字體、墨水移到書寫步驟的小型 Liquid Glass 工具列。瀏覽器測試已涵蓋。

- [x] 2026-12-16 依使用者確認改版 UI：/inbox 只顯示發光信箱，點擊進入 /desk 書桌攤開信件並有分享信箱連結按鈕；寫信改三步（樣式 → 書寫 → 確認），移除收件人與封面標題欄位；底部導覽與分段切換採 Liquid Glass；全站改為象牙紙與胡桃木書桌的高質感風格。cards.addressed 改為可空字串、title 預設空字串（直接修改尚未部署的 post migration，已在本機 PGlite 套用並通過測試）。本機開發資料庫路徑改為 .local/merryme-v2。

- [x] React + TypeScript + Vite、手機版雙項導覽、紙色介面和原創信箱插畫。使用一般 CSS 減少建置依賴。
- [x] src/mailbox.tsx 管理造型、公開開關、分享、收寄分類及未讀。src/letters.tsx 共用編輯、預覽、拆信、收藏、回信及撤銷。src/art.tsx 用 Canvas 共用預覽與 PNG 輸出。本文上限 800 字元、100 次換行。
- [x] supabase/migrations/20261216113630_post.sql 建立私人 post schema、RLS、限制角色的 RPC、隨機連結、檢舉、封鎖及寄信限制。從私有隨機種子重建寄件人的連結，以摘要查找。收件人由資料庫依公開 slug 或收藏關係決定。
- [x] supabase/migrations/20261216114256_notifications.sql 和 worker/notify.mjs 提供摘要領取與重試。僅資料庫流程已驗證。
- [x] src/api.ts、src/account.tsx 接好 Supabase 匿名登入、Email 綁定、恢復和通知偏好程式。dev/db.mjs 搭配 Vite 以 PGlite 跑同份 SQL，本機身分為測試替身，不能驗證 Supabase Auth。

## 啟動與部署

詳見 README.md。Node 24，npm ci 後 npm run dev -- --host 127.0.0.1 --strictPort。正式環境先套用上述兩份 migration，設定匿名與 Email Auth，指定 VITE_SUPABASE_URL、VITE_SUPABASE_PUBLISHABLE_KEY，npm run build 後部署 dist 至 Pages。排程另需 SUPABASE_URL、SUPABASE_SERVICE_ROLE_KEY、RESEND_API_KEY、MAIL_FROM、SITE_URL。

## 測試

|項目|結果|
|---|---|
|npm run build、tsc --noUnusedLocals|通過。打包有 lucide-react 的 use client 指示警告|
|npm test|兩組通過。三身分收寄、重複收藏、權限、偽造回信、撤銷、封鎖、長度限制、通知資格與合併確認|
|node tests/browser.mjs|桌面無頭 Chrome 390 × 844 通過（2026-12-16 改版後重跑）。三步寫信、私人寄送、下載、回信、信箱 → 書桌、公開投遞、未讀數、書桌複製信箱連結與 1080 × 1920 限動圖|
|Liquid Glass、光暈動畫|僅在桌面 Chrome 截圖確認。iOS Safari、IG／LINE 內建瀏覽器的 backdrop-filter 效果與效能待實機驗證|
|IG → IG、LINE → LINE|待實機驗證|
|Safari → Safari、Chrome → Chrome|待手機實機驗證|
|IG → Safari／Chrome、LINE → Safari／Chrome|待實機驗證，含原生外部開啟、手動複製及 Email 恢復|
|Supabase Auth、RLS Advisor、Resend、Pages|未驗證。沒有指定雲端專案與密鑰，本機沒有 Docker，supabase db advisors --local 無法連線 54322|

## 下一步與已知限制

- [ ] 收件人讀信頁（/c、/read）拆信後的操作與按鈕設計：使用者之後再決定（2026-12-17）。開啟動畫已確定與寄件人預覽相同（已套用同一個 Unseal），目前暫留回信、下載卡片、保存我的信箱、檢舉、封鎖，讀信頁不提供「再看一次」。

- [ ] 實測：Safari／Chrome Google 登入與訪客資料帶入；IG、LINE 內按 Google 的結果與「在外部瀏覽器開啟」（iOS x-safari-https、Android intent、LINE openExternalBrowser）是否真的跳出並帶入。
- [x] ~~設定 SMTP、Resend~~：2026-12-17 使用者決定不做 Email 通知，改用 Web Push。
- [ ] 完成上表實機矩陣、外部連結與下載相容性，確認超長文字、不同系統字型與 Emoji。
- [ ] 公開前補入口防濫用、檢舉處理、資料刪除介面、帳號衝突安全合併及大量信件分頁。核對服務額度與私人網址日誌政策。
