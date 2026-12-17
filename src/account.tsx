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
} from "lucide-react";
import { client, mail, type Box, type Home } from "./api";
import { Button, Title, date } from "./ui";
import { rename } from "./mailbox";
import { google, GoogleMark, returned } from "./google";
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
      <Title>{out ? t("寄出的信") : t("收到的信")}</Title>
      {list.length === 0 ? (
        <small className="none">
          {out ? t("還沒有寄出的信") : t("還沒有收到的信")}
        </small>
      ) : (
        <ul className="mail-list panel">
          {list.map((c) => (
            <li key={c.id}>
              <a href={(out ? "/sent/" : "/read/") + c.id}>
                <i className={out || c.opened ? "" : "new"} />
                <span>
                  {out
                    ? c.addressed
                      ? t("給 {name}", { name: c.addressed })
                      : t("私人卡片")
                    : t("{name} 的來信", { name: c.signed })}
                </span>
                <small>{date(c.sent)}</small>
                <ChevronRight />
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
const switching =
  "登入其他帳號會切換到那個信箱，這裡的訪客信件不會合併過去。確定繼續？";
const localOnly = !client && (
  <small>{t("本機測試模式：Google 登入與通知只能在正式網站使用。")}</small>
);
// Linking Google keeps this mailbox; signing in recovers another one.
export function Account({ email }: { email?: string }) {
  const [failed] = useState(returned);
  return (
    <>
      <Title>{t("連結帳號")}</Title>
      <section className="panel">
        <h2>{email || t("登入")}</h2>
        {!email && (
          <p>{t("連結 Google 後，換裝置或清除瀏覽資料也能找回這個信箱。")}</p>
        )}
        {failed && (
          <p className="error" role="alert">
            {failed}
          </p>
        )}
        {!email && (
          <Button kind="google" click={() => google(true)}>
            <GoogleMark />
            {t("透過 Google 繼續")}
          </Button>
        )}
      </section>
      {!email && (
        <section className="panel">
          <h2>{t("已經有帳號？")}</h2>
          <p>{t("在其他裝置連結過 Google 的信箱，可以在這裡找回。")}</p>
          <Button
            kind="google"
            click={async () => {
              if (confirm(t(switching))) await google(false);
            }}
          >
            <GoogleMark />
            {t("使用 Google 帳戶登入")}
          </Button>
        </section>
      )}
      {localOnly}
    </>
  );
}
// Notices for new cards and replies: push on this device, and email for a
// mailbox linked to Google. A guest is shown both ways to get them.
export function Notify({ home, email }: { home: Home; email?: string }) {
  const [push, setPush] = useState<PushState>();
  const [notify, toggle] = useState(home.box.notify);
  const [failed] = useState(returned);
  useEffect(() => {
    pushState().then(setPush, () => setPush("unsupported"));
  }, []);
  return (
    <>
      <Title>{t("開啟通知")}</Title>
      <section className="panel">
        <h2>{t("推播通知")}</h2>
        {push === "install" ? (
          <>
            <p>{t("在 iPhone 上，先把 MerryMe 加到主畫面：")}</p>
            <ol className="how">
              <li>{t("用 Safari 開啟這個網站")}</li>
              <li>
                {t("點下方的分享按鈕")}
                <Share aria-hidden />
              </li>
              <li>
                {t("選「加入主畫面」")}
                <SquarePlus aria-hidden />
              </li>
              <li>{t("從主畫面打開 MerryMe，再回到這裡開啟")}</li>
            </ol>
          </>
        ) : push === "unsupported" ? (
          <p>{t("這個瀏覽器不支援推播通知。")}</p>
        ) : push === "denied" ? (
          <p>{t("通知權限已被關閉，請到系統設定允許 MerryMe 發送通知。")}</p>
        ) : push === "on" ? (
          <>
            <p>{t("這台裝置已開啟推播通知。")}</p>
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
            <p>{t("有新的信或回信時，在這台裝置跳出通知。")}</p>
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
      <section className="panel">
        <h2>{t("Email 通知")}</h2>
        {failed && (
          <p className="error" role="alert">
            {failed}
          </p>
        )}
        {email ? (
          <>
            <p>{t("有新的信或回信時寄 Email 到 {email}。", { email })}</p>
            <Button
              kind={notify ? "" : "primary"}
              click={async () => {
                await mail("notify", { enabled: !notify });
                toggle(!notify);
              }}
            >
              {notify ? t("關閉 Email 通知") : t("開啟 Email 通知")}
            </Button>
          </>
        ) : (
          <>
            <p>{t("連結 Google 後，有新的信或回信時會寄 Email 給你。")}</p>
            <Button kind="google" click={() => google(true, "/notify")}>
              <GoogleMark />
              {t("透過 Google 繼續")}
            </Button>
          </>
        )}
      </section>
      {localOnly}
    </>
  );
}
// The interface language: Traditional Chinese, English or Japanese.
export function Language() {
  const [now, pick] = useState<Lang>(lang);
  return (
    <>
      <Title>{t("語言設定")}</Title>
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
    ["/mail/in", "收到的信", <Inbox key="i" />],
    ["/mail/out", "寄出的信", <Send key="s" />],
    ["/notify", "開啟通知", <Bell key="n" />],
    ["/language", "語言設定", <Languages key="l" />],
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
              <p className="linked">
                <i />
                {t("已綁定 {email}", { email })}
              </p>
            ) : (
              <a className="keep" href="/settings" onClick={shut}>
                {t("連結帳號")}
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
        <p className="drawer-foot">
          Merry<i>Me</i>
        </p>
      </aside>
    </>
  );
}
