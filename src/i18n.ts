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

// Server messages worded differently on screen.
const said: Record<string, string> = { 無法投遞: "無法寄出" };
export function t(zh: string, vars: Record<string, string | number> = {}) {
  const text =
    lang === "zh"
      ? (said[zh] ?? zh)
      : (words[zh]?.[lang === "en" ? 0 : 1] ?? zh);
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
  關閉選單: ["Close menu", "メニューを閉じる"],

  // Letter lists
  還沒有寄出的信: ["No sent cards yet", "まだ送ったカードはありません"],
  還沒有收到的信: ["No cards yet", "まだカードは届いていません"],
  "給 {name}": ["To {name}", "{name} へ"],
  私人卡片: ["Private card", "プライベートカード"],
  "{name} 的來信": ["From {name}", "{name} から"],

  // Account
  登入: ["Sign in", "ログイン"],
  "透過 Google 繼續": ["Continue with Google", "Google で続ける"],
  "登入後就能在主頁收卡片，換裝置也找得回來。之前寫過、收過的卡片會一起帶進帳號。":
    [
      "Sign in to get cards on your desk and keep them across devices. Cards you've written or received so far come along.",
      "ログインするとデスクでカードを受け取れて、端末を変えても戻ってこられます。これまでに書いた・届いたカードも引き継がれます。",
    ],
  "Google 登入失敗？": [
    "Google sign-in not working?",
    "Google でログインできない場合",
  ],
  在外部瀏覽器開啟: ["Open in your browser", "外部ブラウザで開く"],
  "複製這個連結，貼到 Safari 或 Chrome 開啟，再用 Google 登入。": [
    "Copy this link, open it in Safari or Chrome, then sign in with Google.",
    "このリンクをコピーして Safari か Chrome で開き、Google でログインしてください。",
  ],
  "Google 登入沒有完成：{reason}": [
    "Google sign-in didn't finish: {reason}",
    "Google ログインが完了しませんでした：{reason}",
  ],
  帳號: ["Account", "アカウント"],
  登入保存這張卡片: ["Sign in to keep this card", "ログインしてカードを保存"],
  "已使用 Google 登入，換裝置用同一個帳號登入就能找回信箱。": [
    "Signed in with Google. Sign in with the same account on another device to get your mailbox.",
    "Google でログイン中です。別の端末でも同じアカウントでログインすれば、メールボックスを開けます。",
  ],
  "確定要登出嗎？": ["Sign out?", "ログアウトしますか？"],
  登出: ["Sign out", "ログアウト"],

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
  你收到一封新的信: ["You have a new card", "新しいカードが届きました"],

  已完成: ["Done", "完了しました"],
  檢舉: ["Report", "通報"],
  更多: ["More", "その他"],
  封鎖寄件人: ["Block sender", "差出人をブロック"],
  封鎖: ["Block", "ブロック"],

  // Desk
  寫信: ["Write a card", "カードを書く"],
  關閉提醒: ["Dismiss", "閉じる"],
  信箱裡只有雪: ["Only snow in the mailbox", "メールボックスには雪だけ"],
  "邀請朋友一起寫卡片吧！": [
    "to invite friends to write cards!",
    "して、友だちとカードを書こう！",
  ],
  收起來: ["Stack them", "まとめる"],
  "攤開全部 {n} 封": ["Spread all {n}", "全 {n} 通を広げる"],
  "朋友寫卡片給你時，會看到這個名字。": [
    "Friends see this name when they write to you.",
    "友だちがカードを書くとき、この名前が表示されます。",
  ],
  "名字（暱稱）": ["Name (nickname)", "名前（ニックネーム）"],
  開始: ["Start", "はじめる"],
  確定: ["OK", "OK"],
  你的名字: ["Your name", "あなたの名前"],
  已複製: ["Copied", "コピーしました"],
  分享連結: ["Share link", "リンクをシェア"],
  "{name} 的信箱": ["{name}'s mailbox", "{name} のメールボックス"],
  寫一封信給我吧: ["Write me a card", "カードを書いてね"],
  信箱插畫: ["Mailbox illustration", "メールボックスのイラスト"],
  卡片預覽: ["Card preview", "カードのプレビュー"],

  // App
  "找不到這張卡片，請確認目前登入的帳號。": [
    "Card not found. Check which account you're signed in to.",
    "カードが見つかりません。ログイン中のアカウントを確認してください。",
  ],
  "正在開啟信箱…": ["Opening your mailbox…", "メールボックスを開いています…"],
  無法開啟: ["Couldn't open", "開けませんでした"],
  回到主頁: ["Back to home", "ホームに戻る"],
  "卡片準備好了！": ["Your card is ready!", "カードの準備ができました！"],
  持有連結的人可以查看並收藏卡片: [
    "Anyone with the link can open and keep this card",
    "リンクを持っている人はカードを見て保存できます",
  ],
  卡片已寄出: ["Card sent", "カードを送りました"],
  "已送到 {to} 的信箱。": [
    "It's in {to}'s mailbox.",
    "{to} のメールボックスに届きました。",
  ],
  開啟回信通知: ["Get notified of replies", "返信を通知する"],
  寄出: ["Send", "送る"],
  取得連結: ["Get link", "リンクを作成"],
  處理中: ["Working", "処理中"],
  請複製連結: ["Copy this link", "リンクをコピーしてください"],
  分享網址: ["Share URL", "共有 URL"],
  複製連結: ["Copy link", "リンクをコピー"],
  分享: ["Share", "シェア"],
  取消: ["Cancel", "キャンセル"],
  回信: ["Reply", "返信"],
  知道了: ["OK", "OK"],
  完成: ["Done", "完了"],

  // Server messages
  "寄得太快，請稍後再試": [
    "Sending too fast. Please try again later.",
    "送信が早すぎます。しばらくしてからお試しください。",
  ],
  未知操作: ["Unknown action", "不明な操作です"],
  樣式錯誤: ["Invalid design", "デザインが正しくありません"],
  無法投遞: ["Couldn't send", "送れませんでした"],
  "請先驗證 Email": ["Verify your email first", "先にメールを確認してください"],
  請先登入: ["Please sign in first", "先にログインしてください"],
  請重新登入: ["Please sign in again", "もう一度ログインしてください"],
  資料過長: ["Too long", "データが長すぎます"],
  連結已失效或無權存取: [
    "This link has expired or you don't have access",
    "リンクが無効か、アクセス権がありません",
  ],
};
