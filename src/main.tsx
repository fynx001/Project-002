import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { identity, mail, type Home, type Card, type Box } from "./api";
import { route, key, parse, Back } from "./ui";
import { Mailroom, LinkPill } from "./mailbox";
import { Reader, Editor } from "./letters";
import { Letters, Settings, Menu } from "./account";
import "./style.css";
function App({
  home: initial,
  extra,
  email,
}: {
  home: Home;
  extra?: Box | Card;
  email?: string;
}) {
  const [home, refresh] = useState(initial);
  const [, redraw] = useState(0);
  // A move inside the app draws the new view at once, then brings the
  // letters up to date in the background.
  useEffect(() => {
    // Only the latest read counts: an older answer arriving late must not
    // undo a change just made, such as the name given on the first visit.
    let latest = 0;
    const fresh = () => {
      const n = ++latest;
      mail<Home>("home").then(
        (h) => n === latest && refresh(h),
        () => {},
      );
    };
    const moved = () => {
      redraw((n) => n + 1);
      fresh();
    };
    addEventListener("nav", moved);
    addEventListener("refresh", fresh);
    return () => {
      removeEventListener("nav", moved);
      removeEventListener("refresh", fresh);
    };
  }, []);
  // Letters are read on the desk; everything else sits on paper.
  const desk = ["desk", "read", "sent", "c"].includes(route);
  // Writing a card sits over a heavily blurred copy of the desk painting.
  const blurred = ["write", "reply", "u"].includes(route);
  document.documentElement.className =
    // Writing shares the desk's dark veil and light text.
    (desk || blurred ? "desk-mode" : "paper-mode") +
    (blurred ? " write-mode" : "");
  const focused = ["u", "c", "reply"].includes(route);
  const scene = (route === "u" ? (extra as Box) : home.box).design.scene ?? 0;
  document.documentElement.dataset.scene = String(scene);
  function page() {
    if (route === "settings") return <Settings home={home} email={email} />;
    if (route === "mail") return <Letters home={home} out={key === "out"} />;
    if (route === "write") return <Editor home={home} />;
    // A shared mailbox link opens straight onto a card addressed to its owner.
    if (route === "u")
      return <Editor home={home} to={(extra as Box).name} slug={key} />;
    if (route === "c") return <Reader initial={extra as Card} />;
    if (["sent", "read", "reply"].includes(route)) {
      const card = (route === "sent" ? home.sent : home.inbox).find(
        (x) => x.id === key,
      );
      if (!card)
        return (
          <>
            <p>找不到信件，請確認目前使用的信箱。</p>
            <Back />
          </>
        );
      return route === "reply" ? (
        <Editor home={home} to={card.signed} parent={key} />
      ) : (
        <Reader initial={card} out={route === "sent"} />
      );
    }
    return <Mailroom home={home} guest={!email} />;
  }
  return (
    <>
      <header>
        {route === "write" ? (
          <Back to="/desk" text="回到書桌" bare />
        ) : (
          <a className="logo" href="/desk">
            Merry<i>Me</i>
          </a>
        )}
        {!focused && (
          <div className="actions">
            {route === "desk" && <LinkPill box={home.box} />}
            <Menu
              unread={home.inbox.filter((c) => !c.opened).length}
              box={home.box}
              email={email}
            />
          </div>
        )}
      </header>
      <main key={location.pathname}>{page()}</main>
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
async function boot() {
  // The desk is home; old mailbox addresses land there too.
  if (
    ["/", "/inbox", "/design", "/share", "/account"].includes(location.pathname)
  )
    history.replaceState(null, "", "/desk" + location.search + location.hash);
  parse();
  root.render(<p className="loading">正在開啟信箱…</p>);
  const user = await identity();
  const home = await mail<Home>("home");
  const extra =
    route === "u"
      ? await mail<Box>("public", { slug: key })
      : route === "c"
        ? await mail<Card>("peek", { token: key })
        : undefined;
  root.render(
    <App
      home={home}
      extra={extra}
      email={user?.email_confirmed_at ? user.email : undefined}
    />,
  );
}
boot().catch((e) =>
  root.render(
    <main>
      <h1>無法開啟</h1>
      <p>{e.message}</p>
      <Back />
    </main>,
  ),
);
window.addEventListener("pageshow", (e) => {
  if (e.persisted && route !== "write") location.reload();
});
