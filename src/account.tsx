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
// What Supabase reports in the address after a Google round trip that failed.
function returned() {
  const q = new URLSearchParams(location.search + "&" + location.hash.slice(1));
  const code = q.get("error_code") ?? q.get("error");
  if (!code) return "";
  history.replaceState(null, "", location.pathname);
  if (code === "identity_already_exists")
    return "這個 Google 帳號已經連結到另一個信箱。要找回那個信箱，請用下方「使用 Google 帳戶登入」。";
  return "Google 連結沒有完成：" + (q.get("error_description") ?? code);
}
// Google: a guest links it to keep this mailbox; on a new device, signing in
// with it switches to the mailbox it was linked to before.
async function google(link: boolean) {
  const options = {
    redirectTo: location.origin + (link ? "/settings" : "/desk"),
  };
  const { error } = link
    ? await client!.auth.linkIdentity({ provider: "google", options })
    : await client!.auth.signInWithOAuth({ provider: "google", options });
  if (error) throw error;
}
// Google's own mark, as its sign-in buttons show it.
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="g-mark">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
const switching =
  "登入舊帳號將切換身分，未保存的訪客信件可能遺失，不會自動合併。確定繼續？";
export function Settings({ home, email }: { home: Home; email?: string }) {
  const [value, set] = useState("");
  const [notify, toggle] = useState(home.box.notify);
  const [failed] = useState(returned);
  return (
    <>
      <Back to="/desk" text="回到書桌" bare />
      <Title eyebrow="Settings">設定</Title>
      <section className="panel">
        <h2>{email || "訪客"}</h2>
        {!email && (
          <p>
            清除瀏覽資料或切換瀏覽器，可能會找不到訪客信件。連結 Google 或 Email
            後，換裝置也能找回這個信箱。
          </p>
        )}
        {failed && (
          <p className="error" role="alert">
            {failed}
          </p>
        )}
        {!client ? (
          <small>本機測試模式。帳號連結、恢復與通知需連接 Supabase。</small>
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
            <Button kind="google" click={() => google(true)}>
              <GoogleMark />
              透過 Google 繼續
            </Button>
            <label>
              或用 Email
              <input
                type="email"
                value={value}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            <Button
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
              用 Email 連結
            </Button>
          </>
        )}
      </section>
      {client && !email && (
        <section className="panel">
          <h2>已經有帳號？</h2>
          <p>
            在其他裝置連結過的信箱，可以在這裡找回。用 Email
            恢復時，先在上方填入 Email。
          </p>
          <Button
            kind="google"
            click={async () => {
              if (confirm(switching)) await google(false);
            }}
          >
            <GoogleMark />
            使用 Google 帳戶登入
          </Button>
          <Button
            kind="ghost"
            disabled={!value.trim()}
            click={async () => {
              if (!confirm(switching)) return;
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
            用 Email 恢復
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
