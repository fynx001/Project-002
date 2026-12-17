import { useEffect, useState, type ReactNode } from "react";
import {
  ChevronRight,
  PenLine,
  Inbox,
  Send,
  Settings as SettingsIcon,
  Menu as MenuIcon,
  X,
} from "lucide-react";
import { client, mail, type Box, type Home } from "./api";
import { Button, Back, Title, date } from "./ui";
import { rename } from "./mailbox";
import { google, GoogleMark, returned } from "./google";
// Received or sent letters, opened from the menu.
export function Letters({ home, out }: { home: Home; out: boolean }) {
  const list = out ? home.sent : home.inbox;
  return (
    <>
      <Back to="/desk" text="回到書桌" bare />
      <Title eyebrow={list.length + " 封"}>
        {out ? "寄出的信" : "收到的信"}
      </Title>
      {list.length === 0 ? (
        <small className="none">
          {out ? "還沒有寄出的信" : "還沒有收到的信"}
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
                      ? "給 " + c.addressed
                      : "私人卡片"
                    : c.signed + " 的來信"}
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
export function Settings({ home, email }: { home: Home; email?: string }) {
  const [notify, toggle] = useState(home.box.notify);
  const [failed] = useState(returned);
  return (
    <>
      <Back to="/desk" text="回到書桌" bare />
      <Title eyebrow="Settings">設定</Title>
      <section className="panel">
        <h2>{email || "訪客"}</h2>
        {!email && (
          <p>連結 Google 後，換裝置或清除瀏覽資料也能找回這個信箱。</p>
        )}
        {failed && (
          <p className="error" role="alert">
            {failed}
          </p>
        )}
        {!client ? (
          <small>本機測試模式。Google 連結與通知需連接 Supabase。</small>
        ) : email ? (
          <Button
            click={async () => {
              await mail("notify", { enabled: !notify });
              toggle(!notify);
            }}
          >
            {notify ? "關閉" : "開啟"} Email 通知
          </Button>
        ) : (
          <Button kind="google" click={() => google(true)}>
            <GoogleMark />
            透過 Google 繼續
          </Button>
        )}
      </section>
      {client && !email && (
        <section className="panel">
          <h2>已經有帳號？</h2>
          <p>在其他裝置連結過 Google 的信箱，可以在這裡找回。</p>
          <Button
            kind="google"
            click={async () => {
              if (confirm(switching)) await google(false);
            }}
          >
            <GoogleMark />
            使用 Google 帳戶登入
          </Button>
        </section>
      )}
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
    ["/settings", "設定", <SettingsIcon key="t" />],
  ];
  return (
    <>
      <button
        type="button"
        className="burger"
        aria-label="選單"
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
        aria-label="主選單"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="drawer-top">
          <div>
            <button
              type="button"
              className="who"
              aria-label="修改名字"
              onClick={() => rename(box, "儲存")}
            >
              <h2>{box.name || "設定名字"}</h2>
              {!email && <span className="guest-tag">訪客</span>}
              <PenLine />
            </button>
            {email ? (
              <p className="linked">
                <i />
                已綁定 {email}
              </p>
            ) : (
              <a className="keep" href="/settings" onClick={shut}>
                連結帳號
                <ChevronRight />
              </a>
            )}
          </div>
          <button
            type="button"
            className="close"
            aria-label="關閉選單"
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
              className={href === "/settings" ? "split" : ""}
              onClick={shut}
            >
              {icon}
              {text}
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
