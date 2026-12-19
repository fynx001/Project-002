import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { identity, mail, type Home, type Card, type Box } from "./api";
import { route, key, parse, Back, HomeLink, started, Wordmark } from "./ui";
import { Mailroom, LinkPill } from "./mailbox";
import { Reader, Editor } from "./letters";
import {
  Letters,
  Account,
  Notify,
  Language,
  Menu,
  SignIn,
  Faq,
} from "./account";
import { arrived, bringAlong, landed } from "./google";
import { t } from "./i18n";
// The card's two downloadable hands, split by character range so a card
// fetches only the pieces holding the characters it uses.
import "@fontsource/noto-serif-tc/400.css";
import "@fontsource/lxgw-wenkai-tc/400.css";
import "./style.css";
import snow from "./assets/desk-snow.webp";

// Opened from the home screen, iOS sizes svh as if Safari's toolbars were
// still there, leaving a band empty at the bottom. There the page takes the
// window's real height instead, and starts lower (see --safe-top).
const standalone =
  matchMedia("(display-mode: standalone)").matches ||
  !!(navigator as { standalone?: boolean }).standalone;
// Some in-app browsers (LINE on some phones) shrink the whole window, svh
// included, when the keyboard opens, squeezing the writing sheet to a stamp.
// While typing, the page keeps the height it had before the keyboard came up.
const html = document.documentElement;
const probe = document.createElement("div");
probe.style.cssText =
  "position:fixed;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
document.body.append(probe);
const typing = () =>
  !!document.activeElement?.matches(
    "textarea, input:not([type=checkbox]):not([type=radio]), [contenteditable]",
  );
let calm = 0;
// On the home screen the window's height can be read while the keyboard is
// still sliding away, or on waking from the background, and come out short:
// the page then stays squeezed at the top. The window there never really
// gets shorter at the same width, so the tallest height seen is kept until
// the width changes (a turn of the phone).
let wide = 0;
const measure = () => {
  if (typing()) return;
  if (!standalone) {
    calm = probe.offsetHeight;
    return;
  }
  if (innerWidth !== wide) {
    wide = innerWidth;
    calm = 0;
  }
  calm = Math.max(calm, innerHeight);
  html.style.setProperty("--screen", calm + "px");
};
measure();
addEventListener("resize", measure);
addEventListener("orientationchange", () => setTimeout(measure, 300));
addEventListener("pageshow", measure);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) setTimeout(measure, 300);
});
visualViewport?.addEventListener("resize", () => setTimeout(measure, 100));
addEventListener("focusin", () => {
  if (typing() && calm) html.style.setProperty("--screen", calm + "px");
});
addEventListener("focusout", () =>
  setTimeout(() => {
    if (typing()) return;
    if (!standalone) html.style.removeProperty("--screen");
    measure();
  }, 50),
);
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
    started();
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
    // New letters show up without a reload: when the app comes back to the
    // front (from another app, an unlocked phone, a tapped notice), and once
    // a minute while it is on screen.
    const back = () => document.visibilityState === "visible" && fresh();
    const tick = setInterval(back, 60_000);
    document.addEventListener("visibilitychange", back);
    // A new language redraws every word in place.
    const relabel = () => redraw((n) => n + 1);
    addEventListener("nav", moved);
    addEventListener("refresh", fresh);
    addEventListener("lang", relabel);
    return () => {
      removeEventListener("nav", moved);
      removeEventListener("refresh", fresh);
      removeEventListener("lang", relabel);
      clearInterval(tick);
      document.removeEventListener("visibilitychange", back);
    };
  }, []);
  // Everything is open to a guest; signing in only keeps the letters with
  // a Google account. The account page is the sign-in page until then.
  const gated = !email && route === "settings";
  // Letters are read on the desk; everything else sits on paper.
  const desk = ["desk", "read", "sent", "c"].includes(route);
  // Writing a card, and the pages the menu opens, sit over a heavily
  // blurred copy of the desk painting.
  const menuPage = ["settings", "notify", "language", "mail", "faq"].includes(
    route,
  );
  const blurred = ["write", "reply", "u"].includes(route) || menuPage;
  document.documentElement.className =
    // Writing shares the desk's dark veil and light text.
    (desk || blurred ? "desk-mode" : "paper-mode") +
    (blurred ? " write-mode" : "") +
    (menuPage ? " menu-page" : "") +
    (standalone ? " standalone" : "");
  const focused = ["u", "c", "reply"].includes(route);
  const scene = (route === "u" ? (extra as Box) : home.box).design.scene ?? 0;
  document.documentElement.dataset.scene = String(scene);
  function page() {
    if (gated) return <SignIn />;
    if (route === "settings") return <Account email={email} />;
    if (route === "notify") return <Notify />;
    if (route === "language") return <Language />;
    if (route === "faq") return <Faq />;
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
            <p>{t("找不到這張卡片，請確認目前登入的帳號。")}</p>
            <HomeLink />
          </>
        );
      return route === "reply" ? (
        <Editor home={home} to={card.signed} parent={key} />
      ) : (
        <Reader initial={card} out={route === "sent"} />
      );
    }
    return <Mailroom home={home} />;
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
            <Wordmark />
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
  await landed();
  parse();
  arrived();
  root.render(<p className="loading">{t("正在開啟信箱…")}</p>);
  // Fetch and decode the snowy painting while the mailbox loads, so the
  // desk appears whole instead of painting in from the top.
  const art = new Image();
  art.src = snow;
  const painted = art.decode().catch(() => {});
  const email = await identity();
  if (email) await bringAlong();
  const home = await mail<Home>("home");
  const extra =
    route === "u"
      ? await mail<Box>("public", { slug: key })
      : route === "c"
        ? await mail<Card>("peek", { token: key })
        : undefined;
  // Wait for the painting, but never more than a moment past the data.
  await Promise.race([painted, new Promise((r) => setTimeout(r, 1500))]);
  root.render(<App home={home} extra={extra} email={email} />);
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
