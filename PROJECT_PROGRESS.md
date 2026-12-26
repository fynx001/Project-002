# MerryMe 開發進度

最後更新 2026-12-17（台北）。P0 核心流程已可本機驗收，尚未連線正式服務或部署。使用者指定暫名 MerryMe，已更新 PROJECT_SPEC.md。原目錄只有 CardExchangeSpec.md，已初始化 Git，未提交。

## 已完成

- [x] 2026-12-26 新增第 8 張封面「手繪聖誕樹」（使用者提供，src/assets/cover-painted-tree.jpg 1200×760，英日 Painted tree／手描きのツリー），排在選單最後。封面上限 10 張，剩 2 張。本機選取後預覽與選單截圖正常；npm test 6/6、browser.mjs 通過。
- [x] 2026-12-23 新增第 7 張封面「聖誕老人」（使用者提供，src/assets/cover-santa.jpg 1200×760，英日 Santa／サンタクロース），排在封面選單最後。design 數值在資料庫限一位數，封面最多 10 張。本機選取後立體預覽與選單截圖正常；npm test 6/6、browser.mjs 通過。
- [x] 2026-12-19 分享連結在 LINE 只顯示正方形圖示加灰邊：新增 public/og.jpg（1200×630，由信箱水彩原圖全寬、從 y=225 起切，旗子頂端與松鼠都在畫面內），index.html 加 og:title、og:image（絕對網址）與尺寸、twitter:card。LINE 對同一網址的預覽會快取，已傳過的連結可能仍顯示舊圖。待推上後在 LINE 實測。
- [x] 2026-12-19 Safari 打開整頁沒有樣式（使用者回報）：查到正式站對不存在的 /assets/ 檔案回傳 index.html，且套上 /assets/* 的兩週 immutable 快取（curl /assets/nonexistent-XYZ.css 得 200 text/html）。部署更新途中，新頁面向還是舊版的伺服器要新的 CSS，就會拿到 HTML，Safari 把它當成那份 CSS 存兩週。修正：wrangler not_found_handling 改 none，由 worker/site.js 處理找不到的路徑：頁面路徑回 index.html（no-store），/a/、/assets/ 或有副檔名的路徑回 404 no-store；建置檔目錄由 /assets/ 改為 /a/，已存到壞檔的手機會改抓新檔名。本機 wrangler dev 驗證：/desk、/u/abc、/c/x、/ 為 200 HTML no-store；/a/ 下的 CSS 200 immutable；/a/missing.css 與舊 /assets/… 為 404 no-store；圖示 200。
- [x] 2026-12-19 主畫面圖示換成使用者提供的雪地紅信箱水彩（含松鼠）：public/apple-touch-icon.png 180、icon-192、icon-512（manifest 的 any 與 maskable 共用 512）由原圖 1254² 縮製；index.html 與 manifest 的圖示網址加 ?v=2，避免新加入時拿到快取的舊圖。推播通知的小圖示（sw.js 用 icon-192）也跟著換。已加到 iPhone 主畫面的舊圖示不會自動更新，需移除後重新加入；Android Chrome 會在之後檢查 manifest 時自行更新（可能數天）。尚未實機確認。
- [x] 2026-12-19 Logo 換成使用者提供的圖（src/assets/logo-merry.png、logo-me.png）：Merry 原圖周圍有半透明白色雜點，以透明度與純白篩掉後裁邊；兩張都縮成 120px 高。共用 Wordmark 元件用在頁首與側邊欄底部，以 em 決定大小，Me 對齊 Merry 基線，依使用者要求再往左靠 0.14em（y 的尾巴剛好碰到 M 前）。頁首寬約 120×30（原本約 120×30）。本機 390 寬截圖確認頁首與側邊欄；npm test 6/6、browser.mjs 通過。
- [x] 2026-12-19 Google 選帳號畫面原本顯示「繼續使用 hmktktkakciassfigicv.supabase.co」。新增直接向 Google 登入：建置變數 VITE_GOOGLE_CLIENT_ID 有值時，網站自己導去 Google（response_type=id_token、nonce 以 SHA-256 傳給 Google、state 防偽造），回到 /google 後以 signInWithIdToken 交給 Supabase，再回原頁；拒絕或失敗時把原因帶回原頁，登入頁照舊顯示。沒有這個變數就走原本的 Supabase 轉跳（還原只要刪掉變數再重新建置）。本機以 Playwright 模擬 Google 與 Supabase（https 假網域）：Google 收到正確 client_id、redirect_uri https://app.test/google、nonce 雜湊相符；登入後 carry → merge 照常執行並回到 /settings；access_denied 回到 /settings 顯示「Google 登入沒有完成：access_denied」。npm test 6/6、browser.mjs 通過。待使用者在 Google Cloud 加重新導向 URI、在 Cloudflare 加建置變數後，正式站實測（含 IG、LINE 內建瀏覽器）。
- [x] 2026-12-19 加到主畫面時，畫面偶爾縮在上半部（主頁、書寫、寄出步驟下半空白）：鍵盤收起途中或從背景回來時量到的視窗高度偏短，之後就一直沿用。改為同一寬度下保留量過的最大高度，寬度改變（轉向）才重量；另在 pageshow、回到前景、visualViewport 改變時重量。本機以 Playwright 模擬 standalone：844 → 500 → 844 皆維持 844px，轉橫為 390px。npm test 6/6、browser.mjs 通過；iPhone 實機待確認。
- [x] 2026-12-19 登入頁說明換成使用者挑的「登入後，之前寫過、收過的卡片都會一起留著。」英日同步。
- [x] 2026-12-19 卡片字太小、字型套不上的根因：art.tsx 在量完字後才改畫布尺寸，改尺寸會重設 context，實際用預設 10px sans 畫字。改尺寸後重設 font，字約放大 3 倍，三種字型也真的套上（iPhone 上中文明體／等寬仍會退回蘋方，見待辦）。本機截圖確認。
- [x] 2026-12-19 手機下載：觸控裝置改用系統分享面板傳 PNG 檔（可「儲存影像」到相簿）；不支援分享檔案的內建瀏覽器（LINE 等）改顯示整張圖，提示「長按圖片即可儲存」。桌機仍是直接下載。本機以 canShare=false 模擬，備援畫面正常；iPhone 分享面板尚待實機確認。
- [x] 2026-12-19 LINE 打字時畫面被壓扁：部分內建瀏覽器鍵盤彈出時整個視窗（含 svh）會縮小。現在輸入中把 --screen 鎖在鍵盤出現前的高度，離開輸入框再恢復。本機縮小視窗模擬：書寫紙高度維持 484px。待 LINE 實機確認。
- [x] 2026-12-19 補齊 39 條缺的英日翻譯（樣式、書寫、上一步、預覽、封面名稱等）。使用者的 LINE 回報英文語系，才出現「3 Send」和中文混雜。
- [x] 2026-12-19 手機分享的卡片圖改成 JPEG（0.92）：iPhone 實機顯示 PNG 為通用檔案圖示、2.2MB；JPEG 約小 5 倍，希望分享面板顯示縮圖，待實機確認。桌機下載仍為 PNG。
- [x] 2026-12-19 樣式步驟的卡片可互動：往下拖可一路把卡片立起到正對畫面（封面同時闔上、7° 斜放轉正），往上最多 10°、左右 ±14°，放開彈回；輕點是輕輕往下壓（封面從 15° 壓到 7°、卡片縮到 98.5% 再彈回），不再上掀。減少動態時不播。本機 Chrome 截圖確認三種狀態。
- [x] 2026-12-19 主頁卡片堆可左右滑：最上面那張跟著手指，滑超過 70px 就往該側飛出、再滑回放到未讀的最底下（全部已讀時放整疊最底），其他卡往上遞補；短拖彈回、輕點照常打開、上下仍可捲動。順序只存在當下畫面，重新整理會回到原本排序。觸控裝置不再有 hover 黏住的問題。本機 Chrome 確認順序（奶茶 → 未讀最後）、短拖、輕點。
- [x] 2026-12-19 修滑動卡頓：重新排序時 React 搬動 DOM 會重播卡片的落下動畫，看起來像卡在兩邊再彈進去。改為卡片固定 DOM 順序、只換位置與疊放；飛出與滑回合成一段 720ms 連續動畫，飛到最遠處才換到底下；超過 7 張時被壓到看不見的卡淡出保留，不在半空消失。「攤開全部」改為只要有卡就顯示（原本超過 7 張才出現）。本機量測軌跡連續、落下動畫重播 0 次。
- [x] 2026-12-19 滑動改為每張卡固定在自己第一次落下的位置與角度，滑走最上面那張只改變疊放順序（使用者要的是「排列不變、只把第一張抽走」，先前錯做成位置跟著排名走）。新露出的卡沿用離開視線那張的位置。本機確認滑前滑後 7 張的 x/y/角度完全相同，只有 z 改變。
- [x] 2026-12-19 卡片字體改為 明體（思源宋體）／黑體（蘋方）／楷書（霞鶩文楷），取代原本 iPhone 上都退回蘋方的襯線／等寬。用 @fontsource/noto-serif-tc 與 @fontsource/lxgw-wenkai-tc（OFL，依 unicode-range 切片，只下載用到的字）；卡片專用變數 --card-serif / --card-kai，不影響 Logo 用的 --serif。舊卡的字體編號不變（2 從等寬變楷書）。畫布繪製前用 document.fonts.check/load 取得這張卡用到的字，載完重畫，下載的圖也是正確字體。本機 Chrome 寫入與開啟兩種字體截圖確認：中英文、冷僻字（㗎堃喆犇）都有字，emoji 正常。dist 多了 434 個字型檔（共 22MB，但每位使用者只下載用到的切片）。iPhone 實機待確認。補上字體與墨水名稱的英日翻譯。
- [x] 2026-12-19 字體預載（使用者要求盡早下載完、讓拆信體驗最好）：主頁一出現就同時預載前 12 張未讀卡用到的字（不等空閒）；從背景切回來（visibilitychange/pageshow）或網路恢復（online）時再補一次；信封畫面也先載這張卡的字；按「拆開」不等待（使用者確認），缺的字在拆信動畫期間補上並重畫。同一頁面內下載失敗的切片瀏覽器不會重試：art.tsx revive() 依原 @font-face 規則補一份新的 FontFace 再載（check() 會把失敗的切片當成完成，所以先 revive 再 check）。本機：模擬預載被中斷（15 個字型失敗）後觸發切回，補抓 14 包；打開卡片為正確明體。
- [x] 2026-12-19 發現 public/_headers 讓所有檔案 private, no-store，字型切片（及程式、圖片）每次開網站都重抓、不會留在手機。新增 /assets/* 規則：先移除（! Cache-Control）再設 public, max-age=1209600（兩週，使用者指定）, immutable；頁面與私人路由維持 no-store。Cloudflare 的「!」移除語法需上線後用 curl -I 確認。
- [x] 2026-12-19 開啟主頁時背景圖由上往下慢慢出現：desk-snow 改為 WebP（cwebp q85，259KB → 119KB，刪除原 JPG）；main.tsx 在「正在開啟信箱…」時就開始下載並 decode 背景圖，資料到了之後最多再等 1.5 秒，圖好了才切到主頁；載入畫面改為主頁同色的深色底（index.html 預設 html.booting，切換頁面時被覆蓋），文字為淡米色。本機 API 延遲 1.2 秒模擬：背景圖 39ms 完成、主頁 2.7 秒出現且背景完整，載入畫面截圖為深色。
- [x] 2026-12-19 載入畫面改用主頁背景圖的色調（使用者覺得深咖啡怪）：取 desk-snow 加 30% 遮罩後的平均色，上方天空 #9fa3ac 漸到下方 #a6a6ac（中段偏紫粉的 #a0979d 不用），文字米白加淡陰影。狀態列分兩段的原因：載入時 html 底色仍是米白（iOS 狀態列模糊取 html 底色），現在 html.booting 與 .desk-mode 的底色都改為 #9fa3ac（原 #2a1c14），背景圖未到時的墊底色、theme-color、manifest 的 background/theme_color 一併改。本機截圖確認載入畫面與主頁色調一致。
- [x] 2026-12-19 分享連結按鈕（試過金屬漸層 → 還原只調透明度 → 使用者再要求）：套用左右方向的金屬漸層，但最亮處在左邊緣（使用者嫌左端偏深，改為從 0% 就最亮），往右漸深；顏色取金屬金與原燭光金的中間值並把高光稍微提亮：#f6de9a → #f4d993 → #edcb7d → #e0b866 → #d6ac5a，字 #5e4425（再淺一點）。不透明，無上下立體、陰影、外框；光澤不變。本機截圖確認。規格待使用者確認後更新（目前規格仍寫「不做漸層」）。
- [x] 2026-12-19 這種金套用到全系統深色頁的金色：新增 --gold-metal（同分享按鈕的左亮右深漸層），用在寫卡片目前步驟的進度條與列表新卡標記；文字與聚焦外框的 --gold 由 #f0cf8a 改為 #f2cf80（同一組金的代表色，較不米黃；細字看不出漸層所以用單色）；目前步驟的底條改為 rgba(237,203,125,.4)。側邊欄 email 前的金色圈圈刪除，email 與名字左側對齊（使用者要求）。本機截圖確認進度條、側邊欄。
- [x] 2026-12-19 寫卡片進度條改為進到該步驟就填滿（原本做完才填、樣式步驟選完封面跑一半），使用者覺得邏輯怪。使用者補充：樣式步驟選封面時填一半、選信封時填滿。已走過步驟的填色原為半透明白、與底條難分（使用者以為書寫時第 1 條沒填），改為同樣的金色漸層；目前步驟的文字仍是唯一的金字。本機確認：封面 50% 0% 0%，信封 100% 0% 0%，書寫 100% 100% 0%，截圖兩條皆金色。
- [x] 2026-12-19 進度條已填部分視為一根金條（使用者更正：以「目前填到的長度」為一個單位，不是三段全滿的長度）：<ol> 帶 --done（已填段數，封面半段 0.5）與 --gaps，CSS 算出 --len；每段已填部分的漸層寬 --len（+1px 防進位露出淺色細線）、依該段起點 --off 平移，反光也沿 --len 滑過，每 6 秒一次（減少動態不播）。本機截圖：封面 → 半段自己由亮到深；書寫 → 前兩段合為一條，第 2 段尾端最深；寄出 → 三段一條。 反光原本各段各自計時（變金色的時間不同），滑到下一段接不上：Editor 在進度改變後把各段 rod-gleam 動畫的 startTime 統一設為 0，同一個時鐘。本機確認兩段 startTime 皆 0，定格 1.0/1.15/1.3 秒時光依序在第 1 段尾、第 2 段中、第 2 段尾，連續。
- [x] 2026-12-19 拆信／寄出預覽動畫改成打開對折的紙（使用者要求，寫卡片與收卡片共用 Unseal）：原本封面翻上去淡出、內頁再往上延展。現在內頁沿正中間對折（F = 寬 × 420/600），.card-fold 的 rotor 以折線為軸，內側是內頁上半部的複本 Art、外側是封面（Art 新增 coverH，face() 改為等比裁切，600:420 左右各裁約 5%）；合起來時頁面 clip 只露出折線下那一段，卡片直接落在最終位置，2.85 秒起 rotor 由 -180° 翻到 0°（1 秒），翻平後換回真正的頁面並露出全頁；長信多出的部分接著往下展開（動畫長度隨之延長、時間軸以實際長度計算）。卡片在信封內縮放 0.78 → 0.72 以放進信封。本機定格截圖：1.2s 卡片在信封裡、2.6s 合起來的封面、3.0s 封面下緣往前翻起、3.25s 上半部翻到接近直立、4.3s 完整一頁；16 行長信 4.0s → 5.0s 下方展開出署名。 使用者回報折線兩側露出圓角缺口：頁面 clip 在折線處改為直角；但這讓合起來時直角從封面的圓角後露出（使用者發現），改為合起來時四角皆圓，封面開始翻起（2850ms）的同一刻才換成折線直角。本機截圖：2.0s 出信封、2.7s 合起來皆為圓角無露角，3.8s 翻平時折線無缺口（留一條很淡的折痕線，換回頁面後消失）。 使用者回報翻開前仍看得到角：換直角的時間延後到封面翻到直立（約 3.24s），同一刻才讓內側上半部出現、封面隱去，避免瀏覽器畫出背面時直角提早露出；信封四角保留圓角（合起來時封口上兩角也是圓角），封口翻到直立（0.8s）的同一刻，信封身體上緣兩角才換成直角，讓打開的封口與信封兩側直接接齊。本機截圖：3.1s 仍是四角圓的封面、3.3s 內頁翻起且折線無缺口、0.3s 合起來的信封右上角為圓角、1.3s 打開的封口與身體密合。 使用者回報右上角仍有小縫：原因是打開後封口內側底邊（折線）還帶著 4px 圓角，改為直角；放大截圖 1.3s、1.7s 封口與信封角已無縫。
- [x] 2026-12-19 信封全部加上輕微圓角（使用者要求，所有地方套用）：art.tsx 新增 soft()／softPolygon()，同一組形狀給畫布路徑與 CSS clip-path 共用。信封四角 ENV_R=8、封口尖端與打開後信封口 V 形尖端 TIP_R=16（600 寬單位）；畫布上的合起來信封（主頁信箱、樣式步驟、郵戳選項、收卡片封面）、已讀信箱裡打開的信封（立起的封口尖端、信封口 V 尖、下緣兩角），以及拆信動畫的 flap-face／flap-inside／env-pocket 都改用。本機截圖：主頁信箱、樣式步驟與郵戳選項、拆信 0.3s 合起來、1.0s／1.5s 打開，尖角皆柔和，打開時封口與信封兩側仍接齊。
- [x] 2026-12-19 卡片內文字級 18 → 14、行高 34 → 26（使用者要求試看，以 350 寬卡片為單位；署名維持 18）。寫卡片的 textarea 與 art.tsx 畫出的頁面同步修改。另外修正畫布換行與寫的時候不一致：標點（，。！？等）不再落在行首，會連同前一個字一起換到下一行，和 textarea 的排法相同。本機截圖：書寫步驟與寄出頁每行同樣約 21 字、換行位置一致。 使用者覺得字擠、兩側留白要多一點：內文字距 +1（350 寬單位，約 0.07em；寫卡片的 textarea 用 letter-spacing，畫布用 letterSpacing，不支援的瀏覽器逐字畫並自行加距，換行量測一併計入），左右留白 26 → 30（字數計數、署名一併對齊）。本機截圖：書寫步驟與寄出頁每行 19 字、換行一致；移除 canvas letterSpacing 模擬舊版 Safari，排版相同。 之後使用者改為 16：字級 14 → 16、行高 26 → 30（約 1.9 倍），字距與留白不變；本機截圖書寫步驟與寄出頁每行約 17 字、換行一致。 署名也改為 16（使用者要求，原 18）。
- [x] 2026-12-19 同一帳號可有多條分享連結（使用者要求，適用之後登入的情況）：新增 supabase/migrations/20261219120000_aliases.sql。post.aliases 記「舊連結 → 信箱」；訪客帶入帳號時，若帳號已有自己的連結、訪客也分享過連結，訪客的連結記為別名（不再失效），訪客原有的別名一併移到帳號；public.mail 在交給 dispatch 前以 post.canonical 把別名換成主連結，所以「查看信箱」「寫卡片給他」都能用舊連結。帳號關閉收信時所有連結一起關閉。介面不變（分享出去的永遠是主連結）。測試：npm test 新增第二個訪客（另一支手機）帶入同一帳號：帳號保留原名字與連結、兩邊寄出的卡片都在、朋友從第二條連結看到帳號名字並寄信成功、關閉收信後舊連結寄不進來；6 項通過。本機開發伺服器重啟套用 migration 後 node tests/browser.mjs 通過。2026-12-19 使用者已在正式環境 Supabase 執行此 migration；程式推上 main（f5ef4de）。尚未在正式環境實測兩支手機登入同一帳號的情境。
- [x] 2026-12-19 主頁恢復不用登入（使用者決定，取代 12-17 主頁必須登入）：main.tsx 不再擋主頁、信件列表、通知、讀信頁；/settings 在未登入時顯示登入頁（與其他選單頁同版面）。登入頁拿掉「Google 登入失敗？／在外部瀏覽器開啟」（程式 openOutside 與 ?carry= 仍保留，之後可加回）。信箱沒名字時主頁跳出「建立帳號」框：名字必填才能按「開始」（訪客）或「透過 Google 繼續」（先存名字再登入），下方「已有帳號？登入」直接 Google，不能取消。拿掉「第一次寄出的署名自動成為信箱名字」。側邊欄新增「常見問題」（/faq，可展開的問答，一則：怎麼找回在其他瀏覽器寫過、收過的卡片），含英日翻譯。提醒登入的橫幅暫不做。驗證：tests/browser.mjs 改為 A 直接進主頁、建立帳號框無取消鈕、Esc 關不掉、未填名字時兩個按鈕停用、填名按開始成為訪客；B 以訪客寫信回信後進主頁，署名未帶入名字、框出現，填 B 按 Google 回來後名字為 B、email 為 bob、寄出 2 封；通過。npm test 6 項通過。Playwright 截圖：建立帳號框、側邊欄（訪客標籤、登入 ›、常見問題）、FAQ 展開、訪客的登入頁。尚未推上正式網站。 之後依使用者要求：Google 移到上方、「開始」改「直接開始」放下方，其下加小字「用 Google 登入，換手機、換瀏覽器都找得回卡片。」（ui.tsx ask() 新增 alt.first 與 note；文字置中、平衡換行）；截圖確認一行顯示；測試通過。小字再改為「提醒：連結帳號以保存收到、寄出的卡片」（使用者指定）。 有標題的輸入框（建立帳號、側邊欄改名字）把說明移到輸入框下方，與按鈕下的提醒同為置中小字；截圖確認，npm test 與 tests/browser.mjs 通過。 小字與上下物件的間距統一為 12px（輸入框→說明→Google 鈕、直接開始→提醒→已有帳號？登入）；截圖確認。
- [x] 2026-12-19 樣式步驟的信封預覽也能拖曳轉動、點一下壓動（使用者要求，與卡片封面相同）：letters.tsx 抽出 Tilt 元件，Card3D 與信封共用；信封沒有封面可掀，點擊只做整體壓下回彈。Playwright 在信封分頁拖曳後 --tx=-30deg、--ty=10deg 並截圖確認轉動，放開回正，點擊有壓動動畫；npm test、tests/browser.mjs 通過。已推上 main。
- [x] 2026-12-19 修正選單頁左上返回鈕在 Google 登入後會回到 Google 登入頁（使用者回報）：原本只要這個分頁曾在網站內換過頁（sessionStorage）就用 history.back()，登入後上一頁是 Google。改為只有網站自己開的歷史紀錄才標記 fromApp（站內換頁 pushState 帶標記；站內連往 /u、/c 整頁載入前留 sessionStorage，載入後補標記；編輯頁的 replaceState 保留標記），返回鈕只在有標記時退回上一頁，否則直接到 /desk。Playwright：主頁→常見問題按返回回到 /desk；先開別的網站再開 /settings 按返回到 /desk（不回別的網站）；重新整理後返回正常。npm test、tests/browser.mjs 通過。 再驗證登入情境（Playwright，本機 Google 替身）：建立帳號框按 Google 回到主頁→側邊欄 email→帳號頁按返回到 /desk；訪客從登入頁按 Google（回到 /settings）後按返回到 /desk。側邊欄底部 MerryMe 標誌改為回主頁的連結（aria-label「回到主頁」，關閉側邊欄），從常見問題頁點擊回到 /desk 且側邊欄收起；外觀不變。
- [x] 2026-12-19 檢查會困住使用者的頁面（使用者要求）。逐一確認：主頁、選單各頁（← 返回）、寫卡片（⌂）、/u、/c、回信、讀信（左上 MerryMe）、自己寄出的卡（← 送出的卡）、找不到卡片（回到主頁）、未知網址（顯示主頁）、建立帳號框（不能取消但有直接開始／Google／登入三條路）、通知提醒（之後再說）、卡片 ⋯ 選單（點外面或 Esc 關閉）、側邊欄（✕、點遮罩、Esc、底部 Logo）。修正兩處：
  1. 失效的卡片連結（/c）或信箱連結（/u）出現「無法開啟」時，「回到主頁」只改網址、畫面不動（App 沒有啟動，站內換頁沒人接手）。ui.tsx 新增 started()，App 啟動前一律整頁載入。Playwright：/c/不存在、/u/不存在 的回到主頁都進入主頁。
  2. 長按儲存圖片的覆蓋層只能點圖片外的暗處關閉，長信圖片幾乎填滿畫面時很難找到；加上右上角 ✕（aria-label「關閉」）。Playwright 以 iPhone 13 模擬、停用分享，30 行長信下載出現覆蓋層，按 ✕ 關閉，截圖確認。
  npm test、tests/browser.mjs 通過。

- [x] 2026-12-18 拿掉所有「Dear 名字」（使用者確認：寫給朋友信箱也不要；之前只拿掉回信的）：編輯器信紙與 canvas 內頁都不再畫 Dear 行，舊卡片重繪時也不再出現；addressed 仍記錄，送出的卡照樣顯示「給 X」。寄出完成頁的「開啟回信通知」在這台裝置已開通知（pushState=on）時隱藏。驗證：/u 書寫頁 .dear 0 個、頂部仍有「寫給 小米」；模擬已開通知時連結 0 個、未開時 1 個；npm test 6 通過、瀏覽器流程通過。

- [x] 2026-12-18 主按鈕紅色改用原本滑鼠移入時的深紅 rgba(156,24,38,.92)（使用者要求）：淺色頁、深色頁主按鈕與對話框確定鈕一起改；移入時再深一階 rgba(132,18,32,.94)。規格同步。

- [x] 2026-12-18 卡片完成頁：左下「返回」改為置中的「修改卡片」（筆圖示在前、14px、較淡，固定在螢幕最下方（距底 68px＋安全區）；只有私人卡片有，行為同原本返回到預覽步驟）。新增「開啟通知」提醒（使用者提議）：做完卡片（私人或寄給朋友，回信不算）按左上房子或「回到主頁」時，若這台裝置還沒開通知（且不是不支援或已封鎖），先跳 App 內對話框「要開啟通知嗎？…」，按鈕「之後再說」／「開啟通知」（前往 /notify，iPhone 有加入主畫面的步驟），可勾「不再提醒」（存 localStorage noticeOffer=off）；未勾則下次做完卡片再問。say() 新增 cancel 自訂文字與 check 勾選框（無外框的柔和方塊，勾選為莓紅）。實測：之後再說+不再提醒→回 /desk 並記住；開啟通知→/notify；回信後回主頁不跳；修改卡片回到預覽步驟。prettier、tsc、npm test 6 通過、瀏覽器流程通過。

- [x] 2026-12-18 寄出後的「開啟回信通知」字體 14→19px，右側加鈴鐺圖示並往下移 20px；下方「返回」再往下移 40px（使用者要求）。截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 主畫面模式頂部讓位（使用者回報 iOS 狀態列下的系統深色模糊蓋到 Logo 與分享膠囊）：該模糊是 iOS 系統效果，網頁關不掉；改為新增 --safe-top（=safe-area-inset-top，主畫面模式再加 18px），所有原本用 safe-area-inset-top 的地方（頁面上緣、側邊欄、固定元件、各頁高度計算）一起改用，standalone 旗標併入每次渲染的 html class。模擬主畫面模式量測：主頁、寫卡、收到的卡、通知、讀卡頁頂列都由 14→32px，側邊欄 24→42px，全部 scrollHeight=844 不需捲動；Safari 內不變。測試全過，已推送。iPhone 實機待確認。

- [x] 2026-12-18 加到主畫面（iOS 網頁 App）相容（使用者回報：製作卡片浮在中間、底部空一段、頂部黑色狀態列）：從主畫面開啟時以 JS 量 innerHeight 設 --screen，CSS 的 100svh 全改為 var(--screen, 100svh)（Safari 內維持 svh）；index.html 加 apple-mobile-web-app-status-bar-style=black-translucent 與 mobile-web-app-capable，畫面延伸到狀態列下（既有 safe-area 內距避開）。桌面模擬 navigator.standalone 確認 --screen=844px、按鈕貼底；測試全過、build 成功。iPhone 實機待確認。

- [x] 2026-12-18 「分享連結」改叫出系統分享選單（使用者要求，iPhone 的 AirDrop／訊息／LINE 那個）：新增 shareLink()，有 navigator.share 就開分享選單（標題 MerryMe），使用者關掉選單不做事；沒有分享選單或失敗才退回複製並顯示「已複製」。主頁膠囊、空主頁文字連結、卡片頁「分享」按鈕共用。瀏覽器測試改為攔截 navigator.share 並檢查分享出的 /u 連結；另以刪除 share 的瀏覽器確認退回複製正常。prettier、tsc、npm test 6 通過、瀏覽器流程通過。iPhone 實機待確認。

- [x] 2026-12-18 漢堡選單往右 7px（使用者要求）：置中在分享連結膠囊與螢幕右緣之間（量測 390 寬：膠囊右緣 316、圖示中心 353＝中點），用 translate 只移圖示、不推動膠囊；其他頁同步。瀏覽器流程通過。

- [x] 2026-12-18 網址改為 https://merryme.fynx-projects.workers.dev（使用者在 Cloudflare 把 Worker 改名為 merryme）：wrangler.jsonc 的 name 與 VAPID_SUBJECT 同步更新。48d360f 以 merryme 建置成功，新網址 bundle 與本機一致；舊網址 project-002 已回 404。Supabase 的 Site URL / Redirect URLs 需改成新網址（使用者操作）；舊網址上開過的通知要在新網址重開。

- [x] 2026-12-18 主頁卡片堆改成整齊的一疊（使用者給參考圖：綁好的一疊舊信）：旋轉縮到 ±4° 內，散開距離縮小，每張只往四邊露出一點。截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 選單頁淡出修正（使用者回報沒滑動就被淡掉）：淡出範圍改放在捲動區上方 16px 內距裡，未捲動時內容完全不被遮；標題與內容間距維持相近。截圖確認未捲動無淡出、捲動後上緣淡出，瀏覽器流程通過。

- [x] 2026-12-18 選單頁上緣淡出高度減半（使用者要求）：淡出由約 14px 改為約 7px，仍放在捲動區上方內距裡，未捲動時不遮內容。（先前誤改側邊欄間距，已還原。）修掉瀏覽器測試的時序問題（點「送出的卡」後先等清單出現再數），連跑 4 次通過。

- [x] 2026-12-18 側邊欄間距減半（使用者要求）：選項上下內距 11→5.5px、分隔線上下 10/21→5/10.5px、頂部與選單間距 14→7px。截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 選單頁（收到的卡、送出的卡、帳號、開啟通知、語言）頂部固定（使用者要求）：返回箭頭、選單與標題不跟著滑，只有標題下方內容捲動，上緣淡出；標題往上靠近頂列。31de6d6 已確認部署（check 成功、線上 bundle 與本機一致）。截圖確認捲動後頂部不動，prettier、tsc、npm test 6 通過、瀏覽器流程通過。

- [x] 2026-12-18 空主頁的「分享連結」文字加同樣的流光（使用者要求）：background-clip:text 的金→米白→金漸層，共用 gleam 動畫（6 秒），字影改用 drop-shadow 以免蓋住光；減少動態時不播。暫停動畫截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 分享連結膠囊：燭光金改 82% 不透明，字色改較淺的棕 #6b4e2a（使用者要求）。截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 分享連結膠囊改用系統燭光金 --gold（使用者要求），字改深棕 #3b2a17（米白在淺金上看不清）；流光週期 4.5 → 6 秒（每次滑過約 2.1 秒）。截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 分享連結膠囊改為平面金（使用者不要立體感）：純色 #c9a04c、米白字，無漸層、字影、陰影；保留亮光滑過。截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 分享連結膠囊改為金屬金（使用者要求）：五段金色漸層（上亮、中下深）、米白字與字影，流光改為亮光（soft-light）滑過；不加邊緣亮線（全站規則）。截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 分享連結膠囊改為燭光金底（--gold #f0cf8a）、深棕字 #3b2a17、淡陰影，流光改為淡棕色（multiply）滑過（使用者要求試作）。截圖確認靜止與中段，瀏覽器流程通過。

- [x] 2026-12-18 「分享連結」膠囊加金色流光（使用者要求）：::after 斜向金色漸層帶（screen 混合）每 4.5 秒滑過一次，約 1.6 秒，其餘時間靜止；在文字底下、不加外框；prefers-reduced-motion 時關閉。暫停動畫取中段截圖確認。

- [x] 2026-12-18 開啟通知頁一律優先顯示 iPhone／iPad 步驟，Android 與電腦收進可展開的小標（不再依裝置切換）。以 Android UA 截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 「開啟通知」頁寫清楚（使用者要求）：上方「這台裝置」顯示狀態與開關（iPhone 未加到主畫面、App 內瀏覽器、已封鎖、已開啟、未開啟各有說明）；「怎麼收到通知」先說明每台裝置各自開啟、需同一 Google 帳號登入，再依目前裝置展開步驟（iPhone／iPad：Safari 開網站 → 分享 → 加入主畫面 → 從主畫面打開 → 再用 Google 登入一次（主畫面 App 與 Safari 分開記登入）→ 選單開啟通知 → 允許；Android：Chrome 開 → 登入 → 開啟 → 允許，可選加到主畫面；電腦：瀏覽器開 → 登入 → 開啟 → 允許），其他裝置收在可展開的小標；「收不到通知？」列各平台重新允許方式、勿擾／省電模式、通知不含內容。全部補英日翻譯。以 iPhone（模擬無 PushManager）與 Android UA 截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 用語「信」→「卡」（使用者要求）：收到的卡、送出的卡、還沒有收到／送出的卡、主頁按鈕「製作卡片」、「有一張給你的卡片」與「拆開」、推播「你收到一張新的卡片」、通知說明、信箱插畫的「寫一張卡片給我吧」。保留信封、信紙、信箱、回信。補英日翻譯。瀏覽器流程通過。

- [x] 2026-12-18 「收到的信」改為兩欄信封格（使用者同意建議）：mailbox.tsx Envelopes，新到舊、未拆封著加紅點、已讀為打開的信封，列內以信封底部對齊；主頁「攤開全部」改連到 /mail/in，移除主頁內的攤開模式與「收起來」。寄出的信仍是列表。瀏覽器測試新增收到的信格子檢查；截圖確認。瀏覽器流程有一次失敗未重現，之後連續三次通過。

- [x] 2026-12-18 卡片堆的封口尖端稍微朝兩側（使用者要求）：角度大小不變，方向依卡片在左或右決定（未讀信封尖端朝下、已讀封口朝上，所以兩者旋轉方向相反），正中那張不變。本機另寄 4 張新卡（小雨、Kevin、媽媽、阿凱）作未讀樣本。截圖確認，瀏覽器流程通過。

- [x] 2026-12-18 卡片堆稍微放鬆（使用者要求）：位移約放大 1.2～1.3 倍（左右最多 ±12%、上下 ±17%），角度不變。截圖確認。

- [x] 2026-12-18 主頁「攤開全部 N 封」改為「攤開全部」，不顯示封數（使用者要求）。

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

- [ ] 卡片字體在 iPhone 看不出差別（使用者 2026-12-18 回報，暫緩）：調查結果——三種字體只指定系統字型（襯線 Songti TC／Noto Serif TC、無襯線 PingFang、等寬 SF Mono／Menlo），iOS 沒有內建中文襯線（宋體）與中文等寬字型，中文全部退回蘋方，只有英數會變；Mac 有宋體所以看得出差別。Logo 的 Parisienne 為自帶字型檔，線上 200、font/woff2，正常。修法候選：自帶依 unicode-range 切片的中文字型（如 Noto Serif TC、霞鶩文楷 TC），CSP 的 font-src 維持 self；卡片 canvas 繪製前需 document.fonts.load 等字型載入。

- [ ] 收件人讀信頁（/c、/read）拆信後的操作與按鈕設計：使用者之後再決定（2026-12-17）。開啟動畫已確定與寄件人預覽相同（已套用同一個 Unseal），目前暫留回信、下載卡片、保存我的信箱、檢舉、封鎖，讀信頁不提供「再看一次」。

- [ ] 實測：Safari／Chrome Google 登入與訪客資料帶入；IG、LINE 內按 Google 的結果與「在外部瀏覽器開啟」（iOS x-safari-https、Android intent、LINE openExternalBrowser）是否真的跳出並帶入。
- [x] ~~設定 SMTP、Resend~~：2026-12-17 使用者決定不做 Email 通知，改用 Web Push。
- [ ] 完成上表實機矩陣、外部連結與下載相容性，確認超長文字、不同系統字型與 Emoji。
- [ ] 公開前補入口防濫用、檢舉處理、資料刪除介面、帳號衝突安全合併及大量信件分頁。核對服務額度與私人網址日誌政策。
