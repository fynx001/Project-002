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
export function Settings({ home, email }: { home: Home; email?: string }) {
  const [value, set] = useState("");
  const [notify, toggle] = useState(home.box.notify);
  return (
    <>
      <Back to="/desk" text="回到書桌" bare />
      <Title eyebrow="Settings">設定</Title>
      <section className="panel">
        <h2>{email || "訪客"}</h2>
        {!email && (
          <p>
            清除瀏覽資料或切換瀏覽器，可能會找不到訪客信件。請先綁定
            Email，並在同一個瀏覽器完成驗證。
          </p>
        )}
        {!client ? (
          <small>本機測試模式。Email 綁定、恢復與通知需連接 Supabase。</small>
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
          <>
            <label>
              Email
              <input
                type="email"
                value={value}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            <Button
              kind="primary"
              disabled={!value.trim()}
              click={async () => {
                const { error } = await client!.auth.updateUser(
                  { email: value },
                  { emailRedirectTo: location.origin + "/settings" },
                );
                if (error) throw error;
                alert(
                  "請到信箱驗證。若已綁定其他帳號，請先以新 Email 保存目前信箱。",
                );
              }}
            >
              連結帳號
            </Button>
            <Button
              kind="ghost"
              disabled={!value.trim()}
              click={async () => {
                if (
                  !confirm(
                    "登入舊帳號將切換身分，未保存的訪客信件可能遺失，不會自動合併。確定繼續？",
                  )
                )
                  return;
                const { error } = await client!.auth.signInWithOtp({
                  email: value,
                  options: {
                    shouldCreateUser: false,
                    emailRedirectTo: location.origin + "/desk",
                  },
                });
                if (error) throw error;
                alert("請開啟 Email 中的登入連結");
              }}
            >
              恢復已綁定信箱
            </Button>
          </>
        )}
      </section>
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
