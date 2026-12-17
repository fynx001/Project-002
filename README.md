# MerryMe

行動版優先的電子卡片郵局。產品規格見 [PROJECT_SPEC.md](PROJECT_SPEC.md)，測試與交接見 [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md)。CardExchangeSpec.md 保留最初輸入。

## 本機試用

使用 Node.js 24 與 npm。在專案目錄執行

```sh
npm ci
npm run dev -- --host 127.0.0.1 --strictPort
```

開啟 http://127.0.0.1:5173/inbox 。兩個 VITE 環境變數都留空時，Vite 在開發模式啟用 PGlite，首次啟動自動套用 migrations。資料存於 .local/merryme-v1，請一次只啟動一個伺服器。新增 migration 後重啟。測試身分用本機 Cookie 模擬，無真實驗證，請只綁定 loopback，勿放敏感內容或對外開放。

1. 在一般視窗寫信，填寫收件人、署名和內文，預覽後建立私人連結。
2. 用無痕視窗貼上連結，拆信、下載並回信。一般視窗重開信箱查看未讀。相同瀏覽器的普通分頁會共用身分。
3. 在一般視窗建立公開信箱，把 /u/ 連結貼進無痕視窗寄信。對方不需要另外轉傳卡片。連結上的 127.0.0.1 僅限同一台電腦使用。

## 測試

- npm test  在隔離的記憶體 PostgreSQL 執行 migrations 與多身分、權限及通知測試。
- node tests/browser.mjs  需安裝 Google Chrome 並先啟動上述本機模式。使用兩個隔離瀏覽器環境，會寫入本機測試信件。不要對正式環境執行。
- npm run build  執行 TypeScript 檢查並輸出 dist。npm run preview 只預覽建置成品，需要建置時已設定 Supabase。

## Supabase 與 Cloudflare Pages

1. 建立獨立測試專案。可在 SQL Editor 依檔名順序各執行一次 supabase/migrations 下兩份 SQL，或以 Supabase CLI 連結正確專案後執行 supabase db push。請勿混用兩種遷移方式。只暴露 public API，保留 post 為私人 schema。檢查 Security Advisor 與角色權限。
2. 啟用 [匿名登入](https://supabase.com/docs/guides/auth/auth-anonymous) 和 Email 驗證，配置 Auth SMTP、Site URL、實際站點的 /account、/inbox 回呼白名單。本機測試另加入 http://127.0.0.1:5173 對應路徑。測試匿名轉 Email、重複 Email、跨裝置登入和回呼失敗。未提供自動合併，請先保存訪客資料。
3. 複製 .env.example 為 .env.local，填入 VITE_SUPABASE_URL、VITE_SUPABASE_PUBLISHABLE_KEY，重啟開發伺服器。連線失敗時不會切換到本機資料。瀏覽器不可使用服務端密鑰。
4. Pages 設定相同兩個建置變數、Node 24、建置命令 npm run build、輸出 dist，啟用 SPA fallback，確認直接重新整理 /u/、/c/ 和 /inbox 仍可開啟，檢查 public/_headers 的 no-store、no-referrer 與 noindex。自訂 Supabase 網域需調整 CSP。避免將私人 URL 寫入分析、存取日誌或錯誤追蹤。
5. 上線前確認服務額度、網域、濫用防護及實機矩陣。現有寄信限制為每身分每分鐘八封，仍需要入口限流。私信網址可被轉傳，撤銷不移除已收藏與下載內容。刪除 Auth 使用者會連帶刪除他寄出的信和其他人的相關收藏，正式開放刪除前須確認保留政策。

## Email 通知工作

另在受信任的 Node 24 排程環境安裝 npm ci --omit=dev，依 worker/.env.example 注入環境變數，每五分鐘執行 node worker/notify.mjs。服務金鑰僅限此環境。MAIL_FROM 使用 Resend 已驗證寄件網域，SITE_URL 使用 HTTPS 正式網址。未啟用通知或無已驗證 Email 時不寄送。

每輪最多十個信箱，每個信箱一小時至多領取一次，合併待通知信件。成功後只標記該批次；失敗保留待重試，不回滾投遞。通知只含信箱入口。部署時監控排程、退信及額度。
