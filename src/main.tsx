import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { identity, mail, type Home, type Card, type Box } from "./api";
import { route, key, parse, Back, HomeLink } from "./ui";
import { Mailroom, LinkPill } from "./mailbox";
import { Reader, Editor } from "./letters";
import { Letters, Account, Notify, Language, Menu } from "./account";
import { t } from "./i18n";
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
    // A new language redraws every word in place.
    const relabel = () => redraw((n) => n + 1);
    addEventListener("nav", moved);
    addEventListener("refresh", fresh);
    addEventListener("lang", relabel);
    return () => {
      removeEventListener("nav", moved);
      removeEventListener("refresh", fresh);
      removeEventListener("lang", relabel);
    };
  }, []);
  // Letters are read on the desk; everything else sits on paper.
  const desk = ["desk", "read", "sent", "c"].includes(route);
  // Writing a card, and the pages the menu opens, sit over a heavily
  // blurred copy of the desk painting.
  const menuPage = ["settings", "notify", "language", "mail"].includes(route);
  const blurred = ["write", "reply", "u"].includes(route) || menuPage;
  document.documentElement.className =
    // Writing shares the desk's dark veil and light text.
    (desk || blurred ? "desk-mode" : "paper-mode") +
    (blurred ? " write-mode" : "");
  const focused = ["u", "c", "reply"].includes(route);
  const scene = (route === "u" ? (extra as Box) : home.box).design.scene ?? 0;
  document.documentElement.dataset.scene = String(scene);
  function page() {
    if (route === "settings") return <Account email={email} />;
    if (route === "notify") return <Notify home={home} email={email} />;
    if (route === "language") return <Language />;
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
            <p>{t("找不到信件，請確認目前使用的信箱。")}</p>
            <HomeLink />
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
        {/* Writing goes home by the house; the menu's pages step back by
            the arrow, where it can't be mistaken for anything else. */}
        {route === "write" ? (
          <HomeLink bare />
        ) : menuPage ? (
          <Back to="/desk" text="返回" bare />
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
  root.render(<p className="loading">{t("正在開啟信箱…")}</p>);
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
      <h1>{t("無法開啟")}</h1>
      <p>{t(e.message)}</p>
      <HomeLink />
    </main>,
  ),
);
window.addEventListener("pageshow", (e) => {
  if (e.persisted && route !== "write") location.reload();
});
