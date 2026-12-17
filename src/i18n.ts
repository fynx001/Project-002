// Interface language. Strings are written in Traditional Chinese in the code
// and looked up here by that same text, so the source stays readable and a
// missing entry simply shows the Chinese. {name} marks a filled-in value.
export type Lang = "zh" | "en" | "ja";
export const langs: [Lang, string][] = [
  ["zh", "繁體中文"],
  ["en", "English"],
  ["ja", "日本語"],
];
const tags: Record<Lang, string> = { zh: "zh-Hant", en: "en", ja: "ja" };

function detect(): Lang {
  const saved = localStorage.getItem("lang");
  if (saved === "zh" || saved === "en" || saved === "ja") return saved;
  const first = (
    navigator.languages?.[0] ??
    navigator.language ??
    ""
  ).toLowerCase();
  if (first.startsWith("ja")) return "ja";
  if (first.startsWith("en")) return "en";
  return "zh";
}
export let lang: Lang = detect();
document.documentElement.lang = tags[lang];
export const locale = () => tags[lang];

// Switches the language and asks the app to draw itself again.
export function setLang(next: Lang) {
  lang = next;
  localStorage.setItem("lang", next);
  document.documentElement.lang = tags[next];
  dispatchEvent(new Event("lang"));
}

export function t(zh: string, vars: Record<string, string | number> = {}) {
  const text = lang === "zh" ? zh : (words[zh]?.[lang === "en" ? 0 : 1] ?? zh);
  return text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

// [English, 日本語] for each Chinese string.
const words: Record<string, [string, string]> = {
  // Menu
  收到的信: ["Received", "届いたカード"],
  寄出的信: ["Sent", "送ったカード"],
  開啟通知: ["Notifications", "通知"],
  語言設定: ["Language", "言語"],
  選單: ["Menu", "メニュー"],
  主選單: ["Main menu", "メインメニュー"],
  修改名字: ["Edit name", "名前を変更"],
  儲存: ["Save", "保存"],
  設定名字: ["Set your name", "名前を設定"],
  訪客: ["Guest", "ゲスト"],
  "已綁定 {email}": ["Linked: {email}", "連携済み {email}"],
  連結帳號: ["Link account", "アカウント連携"],
  關閉選單: ["Close menu", "メニューを閉じる"],

  // Letter lists
  還沒有寄出的信: ["No sent cards yet", "まだ送ったカードはありません"],
  還沒有收到的信: ["No cards yet", "まだカードは届いていません"],
  "給 {name}": ["To {name}", "{name} へ"],
  私人卡片: ["Private card", "プライベートカード"],
  "{name} 的來信": ["From {name}", "{name} から"],

  // Account
  "登入其他帳號會切換到那個信箱，這裡的訪客信件不會合併過去。確定繼續？": [
    "Signing in to another account switches to that mailbox. Cards in this guest mailbox won't move over. Continue?",
    "別のアカウントでログインすると、そのメールボックスに切り替わります。このゲストのカードは引き継がれません。続けますか？",
  ],
  登入: ["Sign in", "ログイン"],
  "連結 Google 後，換裝置或清除瀏覽資料也能找回這個信箱。": [
    "Link Google to keep this mailbox when you switch devices or clear browsing data.",
    "Google と連携すると、端末を変えたり閲覧データを消したりしても、このメールボックスを取り戻せます。",
  ],
  "透過 Google 繼續": ["Continue with Google", "Google で続ける"],
  "已經有帳號？": ["Already have an account?", "アカウントをお持ちですか？"],
  "在其他裝置連結過 Google 的信箱，可以在這裡找回。": [
    "If you linked Google on another device, get that mailbox back here.",
    "別の端末で Google と連携したメールボックスを、ここで取り戻せます。",
  ],
  "使用 Google 帳戶登入": ["Sign in with Google", "Google でログイン"],
  "本機測試模式：Google 登入與通知只能在正式網站使用。": [
    "Local test mode: Google sign-in and notifications only work on the live site.",
    "ローカルテストモード：Google ログインと通知は本番サイトでのみ使えます。",
  ],

  // Notifications
  推播通知: ["Push notifications", "プッシュ通知"],
  "有新的信或回信時，在這台裝置跳出通知。": [
    "Get an alert on this device when a card or reply arrives.",
    "カードや返信が届いたら、この端末に通知します。",
  ],
  開啟推播通知: ["Turn on push notifications", "プッシュ通知をオン"],
  關閉推播通知: ["Turn off push notifications", "プッシュ通知をオフ"],
  "這台裝置已開啟推播通知。": [
    "Push notifications are on for this device.",
    "この端末ではプッシュ通知がオンです。",
  ],
  "通知權限已被關閉，請到系統設定允許 MerryMe 發送通知。": [
    "Notifications are blocked. Allow them for MerryMe in your system settings.",
    "通知がブロックされています。システム設定で MerryMe の通知を許可してください。",
  ],
  "在 iPhone 上，先把 MerryMe 加到主畫面：": [
    "On iPhone, add MerryMe to your Home Screen first:",
    "iPhone では、まず MerryMe をホーム画面に追加します：",
  ],
  "用 Safari 開啟這個網站": [
    "Open this site in Safari",
    "Safari でこのサイトを開く",
  ],
  點下方的分享按鈕: ["Tap the Share button", "共有ボタンをタップ"],
  "選「加入主畫面」": [
    'Choose "Add to Home Screen"',
    "「ホーム画面に追加」を選ぶ",
  ],
  "從主畫面打開 MerryMe，再回到這裡開啟": [
    "Open MerryMe from your Home Screen and come back here",
    "ホーム画面から MerryMe を開き、ここに戻ってオンにする",
  ],
  "這個瀏覽器不支援推播通知。": [
    "This browser doesn't support push notifications.",
    "このブラウザはプッシュ通知に対応していません。",
  ],
  "Email 通知": ["Email notifications", "メール通知"],
  "有新的信或回信時寄 Email 到 {email}。": [
    "We'll email {email} when a card or reply arrives.",
    "カードや返信が届いたら {email} にメールします。",
  ],
  "連結 Google 後，有新的信或回信時會寄 Email 給你。": [
    "Link Google and we'll email you when a card or reply arrives.",
    "Google と連携すると、カードや返信が届いたときにメールでお知らせします。",
  ],
  "開啟 Email 通知": ["Turn on email notifications", "メール通知をオン"],
  "關閉 Email 通知": ["Turn off email notifications", "メール通知をオフ"],
  "Email 通知已開啟。": [
    "Email notifications are on.",
    "メール通知はオンです。",
  ],
  你收到一封新的信: ["You have a new card", "新しいカードが届きました"],

  // Google
  "這個 Google 帳號已經連結到另一個信箱。要找回那個信箱，請到「連結帳號」按「使用 Google 帳戶登入」。":
    [
      'This Google account is already linked to another mailbox. To get it back, open "Link account" and tap "Sign in with Google".',
      "この Google アカウントは別のメールボックスと連携済みです。そちらを取り戻すには「アカウント連携」で「Google でログイン」を押してください。",
    ],
  "Google 連結沒有完成：{reason}": [
    "Google linking didn't finish: {reason}",
    "Google 連携が完了しませんでした：{reason}",
  ],
  "本機測試模式無法使用 Google 登入，請在正式網站測試。": [
    "Google sign-in isn't available in local test mode. Try it on the live site.",
    "ローカルテストモードでは Google ログインを使えません。本番サイトでお試しください。",
  ],

  // Editor
  樣式: ["Style", "デザイン"],
  書寫: ["Write", "書く"],
  寄出: ["Send", "送る"],
  聖誕樹: ["Christmas tree", "クリスマスツリー"],
  小狗燈串: ["Puppy in lights", "ライトと子犬"],
  星星貓: ["Star cat", "星ねこ"],
  薑餅人: ["Gingerbread", "ジンジャーブレッド"],
  胡桃鉗: ["Nutcracker", "くるみ割り人形"],
  泡湯雪人: ["Hot-spring snowman", "温泉雪だるま"],
  日戳: ["Date", "日付印"],
  波浪: ["Waves", "波消印"],
  節慶: ["Festive", "祝祭印"],
  無: ["None", "なし"],
  一般: ["Plain", "無地"],
  牛皮: ["Kraft", "クラフト"],
  直紋: ["Laid", "すじ目"],
  棉紙: ["Cotton", "コットン"],
  信紙: ["Paper", "便箋"],
  字體: ["Font", "書体"],
  明體: ["Serif", "明朝"],
  黑體: ["Sans", "ゴシック"],
  等寬: ["Mono", "等幅"],
  墨水: ["Ink", "インク"],
  墨綠: ["Green", "深緑"],
  炭黑: ["Charcoal", "墨"],
  酒紅: ["Wine", "ワイン"],
  深藍: ["Navy", "紺"],
  信紙設定: ["Paper settings", "便箋の設定"],
  "卡片準備好了！": ["Your card is ready!", "カードができました！"],
  信件已投遞: ["Delivered", "届けました"],
  持有連結的人可以查看並收藏卡片: [
    "Anyone with the link can view and keep the card",
    "リンクを持っている人はカードを見て保存できます",
  ],
  "已送到 {to} 的信箱。": [
    "Sent to {to}'s mailbox.",
    "{to} さんのメールボックスに届けました。",
  ],
  回到我的書桌: ["Back to my desk", "デスクに戻る"],
  開啟回信通知: ["Get notified of replies", "返信の通知をオン"],
  返回: ["Back", "戻る"],
  "寫給 {to}": ["To {to}", "{to} へ"],
  選一張封面: ["Pick a cover", "表紙を選ぶ"],
  郵戳: ["Postmark", "消印"],
  信封: ["Envelope", "封筒"],
  封面: ["Cover", "表紙"],
  上一步: ["Back", "戻る"],
  下一步: ["Next", "次へ"],
  內容: ["Message", "本文"],
  "想說的話…": ["Say something…", "伝えたいこと…"],
  署名: ["Signed", "署名"],
  "最多可換行 100 次": ["Up to 100 line breaks", "改行は 100 回までです"],
  預覽: ["Preview", "プレビュー"],
  確認投遞: ["Deliver", "届ける"],
  取得連結: ["Get link", "リンクを作成"],
  繼續編輯: ["Keep editing", "編集を続ける"],
  再看一次: ["Replay", "もう一度見る"],
  有一封給你的信: ["A card for you", "あなたへのカード"],
  拆信: ["Open", "開封する"],
  "回信給 {name}": ["Reply to {name}", "{name} さんに返信"],
  下載卡片: ["Download card", "カードを保存"],
  私人連結: ["Private link", "プライベートリンク"],
  "撤銷後，已收藏或下載的副本仍會保留。": [
    "After revoking, copies already kept or downloaded stay.",
    "取り消しても、保存やダウンロード済みのコピーは残ります。",
  ],
  撤銷連結: ["Revoke link", "リンクを取り消す"],
  "確定執行？": ["Are you sure?", "実行しますか？"],
  已完成: ["Done", "完了しました"],
  檢舉: ["Report", "通報"],
  封鎖寄件人: ["Block sender", "差出人をブロック"],

  // Desk
  寫信: ["Write a card", "カードを書く"],
  關閉提醒: ["Dismiss", "閉じる"],
  "已有三封信，連結 Google 保存它們": [
    "Three cards so far. Link Google to keep them",
    "カードが 3 通届きました。Google と連携して保存しましょう",
  ],
  信箱裡只有雪: ["Only snow in the mailbox", "メールボックスには雪だけ"],
  "邀請朋友一起寫卡片吧！": [
    "to invite friends to write cards!",
    "して、友だちとカードを書こう！",
  ],
  收回桌上: ["Stack them", "まとめる"],
  "攤開全部 {n} 封": ["Spread all {n}", "全 {n} 通を広げる"],
  "朋友寫卡片給你時，會看到這個名字。": [
    "Friends see this name when they write to you.",
    "友だちがカードを書くとき、この名前が表示されます。",
  ],
  "名字（暱稱）": ["Name (nickname)", "名前（ニックネーム）"],
  開始: ["Start", "はじめる"],
  "已有帳號？登入": [
    "Have an account? Sign in",
    "アカウントをお持ちの方はログイン",
  ],
  確定: ["OK", "OK"],
  你的名字: ["Your name", "あなたの名前"],
  已複製: ["Copied", "コピーしました"],
  分享連結: ["Share link", "リンクをシェア"],
  "{name} 的信箱": ["{name}'s mailbox", "{name} のメールボックス"],
  寫一封信給我吧: ["Write me a card", "カードを書いてね"],
  信箱插畫: ["Mailbox illustration", "メールボックスのイラスト"],
  卡片預覽: ["Card preview", "カードのプレビュー"],

  // App
  "找不到信件，請確認目前使用的信箱。": [
    "Card not found. Check which mailbox you're using.",
    "カードが見つかりません。使用中のメールボックスを確認してください。",
  ],
  "正在開啟信箱…": ["Opening your mailbox…", "メールボックスを開いています…"],
  無法開啟: ["Couldn't open", "開けませんでした"],
  回到書桌: ["Back to desk", "デスクに戻る"],
  處理中: ["Working", "処理中"],
  請複製連結: ["Copy this link", "リンクをコピーしてください"],
  分享網址: ["Share URL", "共有 URL"],
  複製連結: ["Copy link", "リンクをコピー"],
  分享: ["Share", "シェア"],
  取消: ["Cancel", "キャンセル"],

  // Server messages
  "寄得太快，請稍後再試": [
    "Sending too fast. Please try again later.",
    "送信が早すぎます。しばらくしてからお試しください。",
  ],
  未知操作: ["Unknown action", "不明な操作です"],
  樣式錯誤: ["Invalid design", "デザインが正しくありません"],
  無法投遞: ["Couldn't deliver", "届けられませんでした"],
  "請先驗證 Email": ["Verify your email first", "先にメールを確認してください"],
  請重新登入: ["Please sign in again", "もう一度ログインしてください"],
  資料過長: ["Too long", "データが長すぎます"],
  連結已失效或無權存取: [
    "This link has expired or you don't have access",
    "リンクが無効か、アクセス権がありません",
  ],
};
