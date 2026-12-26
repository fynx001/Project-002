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
  收到的卡: ["Received", "届いたカード"],
  送出的卡: ["Sent", "送ったカード"],
  開啟通知: ["Notifications", "通知"],
  語言設定: ["Language", "言語"],
  常見問題: ["FAQ", "よくある質問"],
  "怎麼找回在其他瀏覽器寫過、收過的卡片？": [
    "How do I get back cards I wrote or received in another browser?",
    "ほかのブラウザで書いた・受け取ったカードを見るには？",
  ],
  "沒有登入時，卡片只存在當下打開 MerryMe 的那個瀏覽器裡。LINE、Instagram 裡開的網頁，和手機的 Safari、Chrome 是分開的，換一個地方打開，就看不到另一邊的卡片。":
    [
      "Without signing in, your cards live only in the browser you opened MerryMe in. Pages opened inside LINE or Instagram are separate from Safari or Chrome on your phone, so cards from one don't show up in the other.",
      "ログインしていないと、カードは MerryMe を開いたそのブラウザの中にだけ保存されます。LINE や Instagram の中で開いたページと、スマホの Safari・Chrome は別々なので、別の場所で開くともう一方のカードは見えません。",
    ],
  "在原本那個地方用 Google 登入，卡片就會存進你的帳號。之後在任何手機、任何瀏覽器用同一個 Google 帳號登入，都能看到這些卡片。":
    [
      "Sign in with Google where your cards are, and they're saved to your account. After that, sign in with the same Google account on any phone or browser to see them.",
      "カードがある場所で Google ログインすると、カードはアカウントに保存されます。その後はどのスマホ・ブラウザでも、同じ Google アカウントでログインすれば見られます。",
    ],
  "如果兩個地方各自有卡片，兩邊都用同一個 Google 帳號登入，卡片會合在一起，朋友從兩邊分享連結寫來的卡片也都會收到。":
    [
      "If you have cards in two places, sign in with the same Google account in both and they come together. Cards friends write through either of your shared links still reach you.",
      "2 か所にそれぞれカードがある場合は、両方で同じ Google アカウントにログインするとまとまります。どちらの共有リンクから届くカードも受け取れます。",
    ],
  選單: ["Menu", "メニュー"],
  主選單: ["Main menu", "メインメニュー"],
  修改名字: ["Edit name", "名前を変更"],
  儲存: ["Save", "保存"],
  設定名字: ["Set your name", "名前を設定"],
  訪客: ["Guest", "ゲスト"],
  關閉選單: ["Close menu", "メニューを閉じる"],

  // Letter lists
  還沒有送出的卡: ["No sent cards yet", "まだ送ったカードはありません"],
  還沒有收到的卡: ["No cards yet", "まだカードは届いていません"],
  "給 {name}": ["To {name}", "{name} へ"],
  私人卡片: ["Private card", "プライベートカード"],
  "{name} 的來信": ["From {name}", "{name} から"],

  // Account
  登入: ["Sign in", "ログイン"],
  "透過 Google 繼續": ["Continue with Google", "Google で続ける"],
  建立帳號: ["Create account", "アカウント作成"],
  直接開始: ["Start without signing in", "ログインせずに始める"],
  "提醒：連結帳號以保存收到、寄出的卡片": [
    "Note: link an account to keep the cards you receive and send",
    "ヒント：アカウントを連携すると、受け取ったカードと送ったカードが保存されます",
  ],
  "已有帳號？登入": [
    "Have an account? Sign in",
    "アカウントをお持ちの方はログイン",
  ],
  "登入後，之前寫過、收過的卡片都會一起留著。": [
    "Sign in, and every card you've written or received stays with you.",
    "ログインすると、これまでに書いたカードも受け取ったカードも残ります。",
  ],
  卡片: ["Card", "カード"],
  長按圖片即可儲存: [
    "Press and hold the picture to save it",
    "画像を長押しして保存",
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
  這台裝置: ["This device", "この端末"],
  "iPhone、iPad 要先把 MerryMe 加到主畫面，從主畫面打開後才能開啟通知。請照下面的步驟做。":
    [
      "On iPhone and iPad, add MerryMe to your Home Screen first, then open it from there to turn on notifications. Follow the steps below.",
      "iPhone・iPad では、まず MerryMe をホーム画面に追加し、そこから開くと通知をオンにできます。下の手順に沿ってください。",
    ],
  "這個瀏覽器收不到通知（例如 Instagram、LINE 裡的瀏覽器）。請照下面的步驟，換到手機的瀏覽器開啟。":
    [
      "This browser can't get notifications (for example, the browser inside Instagram or LINE). Follow the steps below to open MerryMe in your phone's browser.",
      "このブラウザでは通知を受け取れません（Instagram や LINE の中のブラウザなど）。下の手順で、スマホのブラウザで開き直してください。",
    ],
  "這台裝置已封鎖 MerryMe 的通知。請照下方「收不到通知？」重新允許。": [
    'Notifications from MerryMe are blocked on this device. See "Not getting notifications?" below to allow them again.',
    "この端末では MerryMe の通知がブロックされています。下の「通知が届かない？」を見て、もう一度許可してください。",
  ],
  "已開啟。收到新的卡片時，這台裝置會跳出通知。": [
    "On. This device will alert you when a new card arrives.",
    "オンです。新しいカードが届くと、この端末に通知します。",
  ],
  怎麼收到通知: ["How to get notifications", "通知を受け取る方法"],
  "通知會送到你開啟過的每一台裝置，每台都要各自開啟一次，而且要用同一個 Google 帳號登入。":
    [
      "Notifications go to every device you turn them on for. Turn them on once on each device, signed in with the same Google account.",
      "通知はオンにしたすべての端末に届きます。端末ごとに一度オンにしてください。同じ Google アカウントでログインしている必要があります。",
    ],
  "收不到通知？": ["Not getting notifications?", "通知が届かない？"],
  "iPhone、iPad：到「設定」→「通知」→「MerryMe」，打開「允許通知」。": [
    "iPhone, iPad: go to Settings → Notifications → MerryMe and turn on Allow Notifications.",
    "iPhone・iPad：「設定」→「通知」→「MerryMe」で「通知を許可」をオンにします。",
  ],
  "Android：在 Chrome 點網址列左邊的圖示 →「權限」→「通知」，選允許；也確認手機設定裡 Chrome 的通知是開的。":
    [
      "Android: in Chrome, tap the icon left of the address bar → Permissions → Notifications and allow them. Also check that Chrome's notifications are on in your phone's settings.",
      "Android：Chrome のアドレスバー左のアイコン →「権限」→「通知」で許可します。スマホの設定で Chrome の通知がオンかも確認してください。",
    ],
  "電腦：點網址列左邊的圖示，把通知改成允許；也確認系統設定允許瀏覽器發通知。":
    [
      "Computer: click the icon left of the address bar and allow notifications. Also check that your system settings let the browser show notifications.",
      "パソコン：アドレスバー左のアイコンから通知を許可にします。システム設定でブラウザの通知が許可されているかも確認してください。",
    ],
  "專注模式、勿擾模式或省電模式開著時，通知可能不會跳出。": [
    "Focus, Do Not Disturb or battery saver can keep notifications from showing.",
    "集中モード、おやすみモード、省電力モードがオンだと、通知が表示されないことがあります。",
  ],
  "通知只會寫「你收到一張新的卡片」，不會顯示內容；點通知會打開主頁。": [
    'A notification only says "You have a new card", never what it says. Tap it to open your home page.',
    "通知には「新しいカードが届きました」とだけ表示され、内容は出ません。タップするとホームが開きます。",
  ],
  "iPhone、iPad": ["iPhone, iPad", "iPhone・iPad"],
  "Android 手機": ["Android phone", "Android スマホ"],
  電腦: ["Computer", "パソコン"],
  "iPhone、iPad（iOS 16.4 以上）": [
    "iPhone, iPad (iOS 16.4 or later)",
    "iPhone・iPad（iOS 16.4 以降）",
  ],
  "用 Safari 打開 {site}。如果是在 Instagram、LINE 裡打開的，先點「在外部瀏覽器開啟」。":
    [
      'Open {site} in Safari. If you opened it inside Instagram or LINE, tap "Open in your browser" first.',
      "Safari で {site} を開きます。Instagram や LINE の中で開いた場合は、先に「外部ブラウザで開く」をタップします。",
    ],
  點畫面下方的分享按鈕: ["Tap the Share button", "画面下の共有ボタンをタップ"],
  "往下滑，選「加入主畫面」，再按「加入」": [
    'Scroll down, choose "Add to Home Screen", then tap Add',
    "下にスクロールして「ホーム画面に追加」を選び、「追加」をタップ",
  ],
  "回到手機主畫面，點 MerryMe 圖示打開": [
    "Go to your Home Screen and open MerryMe from its icon",
    "ホーム画面に戻り、MerryMe のアイコンから開く",
  ],
  "用 Google 登入（主畫面的 MerryMe 和 Safari 分開記住登入，要再登入一次）": [
    "Sign in with Google (MerryMe on the Home Screen keeps its own sign-in, apart from Safari, so sign in once more)",
    "Google でログイン（ホーム画面の MerryMe は Safari とは別にログインを記憶するため、もう一度ログインします）",
  ],
  "打開右上角選單 →「開啟通知」→ 按「開啟推播通知」": [
    'Open the menu at the top right → Notifications → tap "Turn on push notifications"',
    "右上のメニュー →「通知」→「プッシュ通知をオン」をタップ",
  ],
  "跳出詢問時，選「允許」": [
    "When asked, choose Allow",
    "確認が出たら「許可」を選ぶ",
  ],
  "用 Chrome 打開 {site}。如果是在 Instagram、LINE 裡打開的，先點「在外部瀏覽器開啟」。":
    [
      'Open {site} in Chrome. If you opened it inside Instagram or LINE, tap "Open in your browser" first.',
      "Chrome で {site} を開きます。Instagram や LINE の中で開いた場合は、先に「外部ブラウザで開く」をタップします。",
    ],
  "用 Google 登入": ["Sign in with Google", "Google でログイン"],
  "想像 App 一樣從主畫面打開，可以在 Chrome 選單選「加到主畫面」（不加也收得到通知）。":
    [
      'To open it from your Home Screen like an app, choose "Add to Home screen" in Chrome\'s menu (notifications work either way).',
      "アプリのようにホーム画面から開きたい場合は、Chrome のメニューで「ホーム画面に追加」を選びます（追加しなくても通知は届きます）。",
    ],
  "用 Chrome、Edge、Firefox 或 Safari 打開 {site}，用 Google 登入": [
    "Open {site} in Chrome, Edge, Firefox or Safari and sign in with Google",
    "Chrome・Edge・Firefox・Safari で {site} を開き、Google でログイン",
  ],
  "瀏覽器完全關閉時，可能要等下次打開才會收到。": [
    "If the browser is fully closed, notifications may wait until you open it again.",
    "ブラウザを完全に閉じていると、次に開くまで届かないことがあります。",
  ],
  推播通知: ["Push notifications", "プッシュ通知"],
  "收到新的卡片時，在這台裝置跳出通知。": [
    "Get an alert on this device when a card or reply arrives.",
    "カードや返信が届いたら、この端末に通知します。",
  ],
  開啟推播通知: ["Turn on push notifications", "プッシュ通知をオン"],
  關閉推播通知: ["Turn off push notifications", "プッシュ通知をオフ"],
  "通知權限已被關閉，請到系統設定允許 MerryMe 發送通知。": [
    "Notifications are blocked. Allow them for MerryMe in your system settings.",
    "通知がブロックされています。システム設定で MerryMe の通知を許可してください。",
  ],
  你收到一張新的卡片: ["You have a new card", "新しいカードが届きました"],

  已完成: ["Done", "完了しました"],
  檢舉: ["Report", "通報"],
  更多: ["More", "その他"],
  封鎖寄件人: ["Block sender", "差出人をブロック"],
  封鎖: ["Block", "ブロック"],

  // Desk
  製作卡片: ["Make a card", "カードを作る"],
  關閉提醒: ["Dismiss", "閉じる"],
  信箱裡只有雪: ["Only snow in the mailbox", "メールボックスには雪だけ"],
  "邀請朋友一起寫卡片吧！": [
    "to invite friends to write cards!",
    "して、友だちとカードを書こう！",
  ],
  攤開全部: ["Spread them out", "全部広げる"],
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
  寫一張卡片給我吧: ["Write me a card", "カードを書いてね"],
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
  關閉: ["Close", "閉じる"],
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
  修改卡片: ["Edit card", "カードを編集"],
  "要開啟通知嗎？朋友回信或寄卡片給你時，會在這台裝置跳出通知。": [
    "Turn on notifications? You'll be notified on this device when a friend replies or sends you a card.",
    "通知をオンにしますか？友だちから返信やカードが届くと、この端末に通知が届きます。",
  ],
  之後再說: ["Not now", "あとで"],
  不再提醒: ["Don't ask again", "今後表示しない"],
  寄出: ["Send", "送る"],
  取得連結: ["Get link", "リンクを作成"],
  處理中: ["Working", "処理中"],
  請複製連結: ["Copy this link", "リンクをコピーしてください"],
  分享網址: ["Share URL", "共有 URL"],
  複製連結: ["Copy link", "リンクをコピー"],
  分享: ["Share", "シェア"],
  取消: ["Cancel", "キャンセル"],
  回信: ["Reply", "返信"],
  有一張給你的卡片: ["A card for you", "あなたへのカードです"],
  拆開: ["Open", "開ける"],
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
  // Editor and opened card
  樣式: ["Style", "デザイン"],
  書寫: ["Write", "書く"],
  信封: ["Envelope", "封筒"],
  信紙設定: ["Paper settings", "便箋の設定"],
  信紙: ["Paper", "便箋"],
  字體: ["Font", "フォント"],
  明體: ["Serif", "明朝"],
  黑體: ["Sans", "ゴシック"],
  楷書: ["Brush", "楷書"],
  墨綠: ["Green", "深緑"],
  炭黑: ["Charcoal", "チャコール"],
  酒紅: ["Wine", "ワインレッド"],
  深藍: ["Navy", "ネイビー"],
  墨水: ["Ink", "インク"],
  "寫給 {to}": ["To {to}", "{to} へ"],
  選一張封面: ["Pick a cover", "表紙を選ぶ"],
  郵戳: ["Postmark", "消印"],
  上一步: ["Back", "戻る"],
  下一步: ["Next", "次へ"],
  內容: ["Message", "本文"],
  "想說的話…": ["Your message…", "伝えたいこと…"],
  署名: ["Signature", "署名"],
  "最多可換行 100 次": ["Up to 100 line breaks", "改行は 100 回まで"],
  預覽: ["Preview", "プレビュー"],
  繼續編輯: ["Keep editing", "編集を続ける"],
  再看一次: ["Watch again", "もう一度見る"],
  "確定執行？": ["Are you sure?", "実行しますか？"],
  "回信給 {name}": ["Reply to {name}", "{name} に返信"],
  下載卡片: ["Download card", "カードを保存"],
  私人連結: ["Private link", "プライベートリンク"],
  "撤銷後，已收藏或下載的副本仍會保留。": [
    "Copies already saved or downloaded will stay.",
    "保存・ダウンロード済みのコピーは残ります。",
  ],
  撤銷連結: ["Revoke link", "リンクを無効にする"],
  聖誕樹: ["Christmas tree", "クリスマスツリー"],
  小狗燈串: ["Pup in lights", "ライトと子犬"],
  星星貓: ["Star cat", "星とねこ"],
  薑餅人: ["Gingerbread", "ジンジャーブレッド"],
  胡桃鉗: ["Nutcracker", "くるみ割り人形"],
  泡湯雪人: ["Hot-spring snowman", "温泉雪だるま"],
  聖誕老人: ["Santa", "サンタクロース"],
  手繪聖誕樹: ["Painted tree", "手描きのツリー"],
  日戳: ["Date stamp", "日付印"],
  波浪: ["Waves", "波形"],
  節慶: ["Holiday", "ホリデー"],
  無: ["None", "なし"],
  一般: ["Plain", "プレーン"],
  牛皮: ["Kraft", "クラフト"],
  直紋: ["Laid", "レイド"],
  棉紙: ["Cotton", "コットン"],
};
