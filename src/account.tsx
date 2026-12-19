import { useEffect, useState, type ReactNode } from "react";
import {
  ChevronRight,
  PenLine,
  Inbox,
  Send,
  Bell,
  Languages,
  Check,
  Share,
  SquarePlus,
  Menu as MenuIcon,
  X,
  CircleHelp,
} from "lucide-react";
import { type Box, type Home } from "./api";
import { Button, Title, Wordmark, date, say } from "./ui";
import { rename, Envelopes } from "./mailbox";
import { google, GoogleMark, returned, signOut } from "./google";
import { t, lang, langs, setLang, type Lang } from "./i18n";
import {
  pushState,
  enablePush,
  disablePush,
  followLanguage,
  type PushState,
} from "./push";
// Received or sent letters, opened from the menu.
export function Letters({ home, out }: { home: Home; out: boolean }) {
  const list = out ? home.sent : home.inbox;
  return (
    <>
      <Title>{out ? t("送出的卡") : t("收到的卡")}</Title>
      <div className="scroll">
        {list.length === 0 ? (
          <small className="none">
            {out ? t("還沒有送出的卡") : t("還沒有收到的卡")}
          </small>
        ) : !out ? (
          <Envelopes list={list} />
        ) : (
          <ul className="mail-list panel">
            {list.map((c) => (
              <li key={c.id}>
                <a href={"/sent/" + c.id}>
                  <i />
                  <span>
                    {c.addressed
                      ? t("給 {name}", { name: c.addressed })
                      : t("私人卡片")}
                  </span>
                  <small>{date(c.sent)}</small>
                  <ChevronRight />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
// The account page, until this browser signs in: a guest's letters come
// along into the account.
export function SignIn() {
  const [failed] = useState(returned);
  return (
    <>
      <Title>{t("登入")}</Title>
      <div className="scroll">
        <section className="panel sign-in">
          <p>{t("登入後，之前寫過、收過的卡片都會一起留著。")}</p>
          {failed && (
            <p className="error" role="alert">
              {failed}
            </p>
          )}
          <Button kind="google" click={() => google()}>
            <GoogleMark />
            {t("透過 Google 繼續")}
          </Button>
        </section>
      </div>
    </>
  );
}
// Questions people ask, each folded under its question.
const faqs: [string, string[]][] = [
  [
    "怎麼找回在其他瀏覽器寫過、收過的卡片？",
    [
      "沒有登入時，卡片只存在當下打開 MerryMe 的那個瀏覽器裡。LINE、Instagram 裡開的網頁，和手機的 Safari、Chrome 是分開的，換一個地方打開，就看不到另一邊的卡片。",
      "在原本那個地方用 Google 登入，卡片就會存進你的帳號。之後在任何手機、任何瀏覽器用同一個 Google 帳號登入，都能看到這些卡片。",
      "如果兩個地方各自有卡片，兩邊都用同一個 Google 帳號登入，卡片會合在一起，朋友從兩邊分享連結寫來的卡片也都會收到。",
    ],
  ],
];
export function Faq() {
  return (
    <>
      <Title>{t("常見問題")}</Title>
      <div className="scroll">
        {faqs.map(([q, a]) => (
          <details className="panel faq" key={q}>
            <summary>{t(q)}</summary>
            {a.map((p) => (
              <p key={p}>{t(p)}</p>
            ))}
          </details>
        ))}
      </div>
    </>
  );
}
// The account this browser is signed in to.
export function Account({ email }: { email?: string }) {
  return (
    <>
      <Title>{t("帳號")}</Title>
      <div className="scroll">
        <section className="panel">
          <h2>{email}</h2>
          <p>{t("已使用 Google 登入，換裝置用同一個帳號登入就能找回信箱。")}</p>
          <Button
            click={async () => {
              if (
                await say(t("確定要登出嗎？"), { ok: t("登出"), cancel: true })
              )
                await signOut();
            }}
          >
            {t("登出")}
          </Button>
        </section>
      </div>
    </>
  );
}
// Notices for new cards and replies, as pushes on this device. (Email
// notices are dropped: sending mail would need a domain of our own.)
export function Notify() {
  const [push, setPush] = useState<PushState>();
  useEffect(() => {
    pushState().then(setPush, () => setPush("unsupported"));
  }, []);
  // Apple devices come first for everyone: most friends open MerryMe on
  // an iPhone. Android and computers fold away below.
  const others: Device[] = ["android", "computer"];
  return (
    <>
      <Title>{t("開啟通知")}</Title>
      <div className="scroll">
        <section className="panel">
          <h2>{t("這台裝置")}</h2>
          {push === "install" ? (
            <p>
              {t(
                "iPhone、iPad 要先把 MerryMe 加到主畫面，從主畫面打開後才能開啟通知。請照下面的步驟做。",
              )}
            </p>
          ) : push === "unsupported" ? (
            <p>
              {t(
                "這個瀏覽器收不到通知（例如 Instagram、LINE 裡的瀏覽器）。請照下面的步驟，換到手機的瀏覽器開啟。",
              )}
            </p>
          ) : push === "denied" ? (
            <p>
              {t(
                "這台裝置已封鎖 MerryMe 的通知。請照下方「收不到通知？」重新允許。",
              )}
            </p>
          ) : push === "on" ? (
            <>
              <p>{t("已開啟。收到新的卡片時，這台裝置會跳出通知。")}</p>
              <Button
                click={async () => {
                  await disablePush();
                  setPush("off");
                }}
              >
                {t("關閉推播通知")}
              </Button>
            </>
          ) : push === "off" ? (
            <>
              <p>{t("收到新的卡片時，在這台裝置跳出通知。")}</p>
              <Button
                kind="primary"
                click={async () => {
                  await enablePush();
                  setPush("on");
                }}
              >
                {t("開啟推播通知")}
              </Button>
            </>
          ) : null}
        </section>
        <section className="panel guide">
          <h2>{t("怎麼收到通知")}</h2>
          <p>
            {t(
              "通知會送到你開啟過的每一台裝置，每台都要各自開啟一次，而且要用同一個 Google 帳號登入。",
            )}
          </p>
          <Steps device="ios" />
          {others.map((d) => (
            <details key={d}>
              <summary>{t(deviceName[d])}</summary>
              <Steps device={d} />
            </details>
          ))}
        </section>
        <section className="panel guide">
          <h2>{t("收不到通知？")}</h2>
          <ul className="how">
            <li>
              {t(
                "iPhone、iPad：到「設定」→「通知」→「MerryMe」，打開「允許通知」。",
              )}
            </li>
            <li>
              {t(
                "Android：在 Chrome 點網址列左邊的圖示 →「權限」→「通知」，選允許；也確認手機設定裡 Chrome 的通知是開的。",
              )}
            </li>
            <li>
              {t(
                "電腦：點網址列左邊的圖示，把通知改成允許；也確認系統設定允許瀏覽器發通知。",
              )}
            </li>
            <li>
              {t("專注模式、勿擾模式或省電模式開著時，通知可能不會跳出。")}
            </li>
            <li>
              {t(
                "通知只會寫「你收到一張新的卡片」，不會顯示內容；點通知會打開主頁。",
              )}
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
type Device = "ios" | "android" | "computer";
const deviceName: Record<Device, string> = {
  ios: "iPhone、iPad",
  android: "Android 手機",
  computer: "電腦",
};
// Step by step, from opening the site to allowing notices, per device.
function Steps({ device }: { device: Device }) {
  const site = location.host;
  if (device === "ios")
    return (
      <>
        <h3>{t("iPhone、iPad（iOS 16.4 以上）")}</h3>
        <ol className="how">
          <li>
            {t(
              "用 Safari 打開 {site}。如果是在 Instagram、LINE 裡打開的，先點「在外部瀏覽器開啟」。",
              { site },
            )}
          </li>
          <li>
            {t("點畫面下方的分享按鈕")}
            <Share aria-hidden />
          </li>
          <li>
            {t("往下滑，選「加入主畫面」，再按「加入」")}
            <SquarePlus aria-hidden />
          </li>
          <li>{t("回到手機主畫面，點 MerryMe 圖示打開")}</li>
          <li>
            {t(
              "用 Google 登入（主畫面的 MerryMe 和 Safari 分開記住登入，要再登入一次）",
            )}
          </li>
          <li>{t("打開右上角選單 →「開啟通知」→ 按「開啟推播通知」")}</li>
          <li>{t("跳出詢問時，選「允許」")}</li>
        </ol>
      </>
    );
  if (device === "android")
    return (
      <>
        <h3>{t("Android 手機")}</h3>
        <ol className="how">
          <li>
            {t(
              "用 Chrome 打開 {site}。如果是在 Instagram、LINE 裡打開的，先點「在外部瀏覽器開啟」。",
              { site },
            )}
          </li>
          <li>{t("用 Google 登入")}</li>
          <li>{t("打開右上角選單 →「開啟通知」→ 按「開啟推播通知」")}</li>
          <li>{t("跳出詢問時，選「允許」")}</li>
        </ol>
        <small>
          {t(
            "想像 App 一樣從主畫面打開，可以在 Chrome 選單選「加到主畫面」（不加也收得到通知）。",
          )}
        </small>
      </>
    );
  return (
    <>
      <h3>{t("電腦")}</h3>
      <ol className="how">
        <li>
          {t("用 Chrome、Edge、Firefox 或 Safari 打開 {site}，用 Google 登入", {
            site,
          })}
        </li>
        <li>{t("打開右上角選單 →「開啟通知」→ 按「開啟推播通知」")}</li>
        <li>{t("跳出詢問時，選「允許」")}</li>
      </ol>
      <small>{t("瀏覽器完全關閉時，可能要等下次打開才會收到。")}</small>
    </>
  );
}
// The interface language: Traditional Chinese, English or Japanese.
export function Language() {
  const [now, pick] = useState<Lang>(lang);
  return (
    <>
      <Title>{t("語言設定")}</Title>
      <div className="scroll">
        <ul className="mail-list panel" role="radiogroup">
          {langs.map(([code, name]) => (
            <li key={code}>
              <button
                type="button"
                role="radio"
                aria-checked={now === code}
                lang={code === "zh" ? "zh-Hant" : code}
                onClick={() => {
                  pick(code);
                  setLang(code);
                  followLanguage().catch(() => {});
                }}
              >
                <span>{name}</span>
                {now === code && <Check />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
// Hamburger button that slides a full-height drawer in from the right.
export function Menu({
  unread,
  box,
  email,
}: {
  unread: number;
  box: Box;
  email?: string;
}) {
  const [open, set] = useState(false);
  // Leaving through a menu item shuts the drawer at once, without its slide:
  // the browser keeps that last frame for Back, and it must be the bare page.
  const shut = () => {
    document.documentElement.classList.add("instant");
    set(false);
  };
  useEffect(() => {
    const restored = (e: PageTransitionEvent) => e.persisted && shut();
    addEventListener("pageshow", restored);
    return () => removeEventListener("pageshow", restored);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("locked", open);
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && set(false);
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);
  const items: [string, string, ReactNode][] = [
    ["/mail/in", "收到的卡", <Inbox key="i" />],
    ["/mail/out", "送出的卡", <Send key="s" />],
    ["/notify", "開啟通知", <Bell key="n" />],
    ["/language", "語言設定", <Languages key="l" />],
    ["/faq", "常見問題", <CircleHelp key="f" />],
  ];
  return (
    <>
      <button
        type="button"
        className="burger"
        aria-label={t("選單")}
        aria-expanded={open}
        aria-controls="drawer"
        onClick={() => {
          document.documentElement.classList.remove("instant");
          set(true);
        }}
      >
        <MenuIcon />
        {unread > 0 && <span className="dot-badge" />}
      </button>
      <div
        className={"scrim" + (open ? " open" : "")}
        aria-hidden
        onClick={() => set(false)}
      />
      <aside
        id="drawer"
        className={"drawer-side" + (open ? " open" : "")}
        aria-label={t("主選單")}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="drawer-top">
          <div>
            <button
              type="button"
              className="who"
              aria-label={t("修改名字")}
              onClick={() => rename(box, t("儲存"))}
            >
              <h2>{box.name || t("設定名字")}</h2>
              {!email && <span className="guest-tag">{t("訪客")}</span>}
              <PenLine />
            </button>
            {email ? (
              <a className="keep linked" href="/settings" onClick={shut}>
                {email}
                <ChevronRight />
              </a>
            ) : (
              <a className="keep" href="/settings" onClick={shut}>
                {t("登入")}
                <ChevronRight />
              </a>
            )}
          </div>
          <button
            type="button"
            className="close"
            aria-label={t("關閉選單")}
            onClick={() => set(false)}
          >
            <X />
          </button>
        </div>
        <nav>
          {items.map(([href, text, icon]) => (
            <a
              href={href}
              key={href}
              className={href === "/notify" ? "split" : ""}
              onClick={shut}
            >
              {icon}
              {t(text)}
              {href === "/mail/in" && unread > 0 && <em>{unread}</em>}
            </a>
          ))}
        </nav>
        {/* The way home from anywhere, whatever the arrows do. */}
        <a
          className="drawer-foot"
          href="/desk"
          aria-label={t("回到主頁")}
          onClick={shut}
        >
          <Wordmark />
        </a>
      </aside>
    </>
  );
}
