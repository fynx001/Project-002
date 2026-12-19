import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PenLine, Link2, Check } from "lucide-react";
import { mail, type Home, type Box, type Card } from "./api";
import { Art, cardFonts } from "./art";
import { go, date, shareLink, ask } from "./ui";
import { t, lang } from "./i18n";
import { google, GoogleMark } from "./google";
// The desk: letters received, dropped in a loose pile.
export function Mailroom({ home }: { home: Home }) {
  const { inbox } = home;
  // Cards swiped off the top, in the order they were sent to the bottom.
  const [back, setBack] = useState<string[]>([]);
  const later = (cards: Card[]) => [
    ...cards.filter((c) => !back.includes(c.id)),
    ...back.flatMap((id) => cards.filter((c) => c.id === id)),
  ];
  // Unopened cards lie on top; ones already read go underneath. A card
  // swiped away goes under the other unopened ones, never under the read.
  const list = [
    ...later(inbox.filter((c) => !c.opened)),
    ...later(inbox.filter((c) => c.opened)),
  ];
  // Each card keeps the spot and angle it first landed in; swiping one to
  // the bottom changes only what lies over what. A card coming into view
  // takes a spot left by one that went out of sight.
  const spots = useRef(new Map<string, number>());
  const shown = list.slice(0, scatter.length);
  const kept = new Map<string, number>();
  for (const c of shown) {
    const s = spots.current.get(c.id);
    if (s !== undefined) kept.set(c.id, s);
  }
  const free = scatter
    .map((_, i) => i)
    .filter((i) => ![...kept.values()].includes(i));
  for (const c of shown) if (!kept.has(c.id)) kept.set(c.id, free.shift()!);
  // Out of sight, a card stays where it was while it fades.
  for (const [id, s] of spots.current) if (!kept.has(id)) kept.set(id, s);
  spots.current = kept;
  const swipe = useSwipe((id) =>
    setBack((b) => [...b.filter((x) => x !== id), id]),
  );
  useEffect(() => {
    if (!home.box.name) welcome(home.box);
  }, [home.box]);
  // Fetch the fonts the unopened cards will need as soon as the desk is up,
  // and again whenever the app comes back to the screen or back online, so
  // pieces cut off last time are made up at once.
  useEffect(() => {
    let live = true;
    let busy = false;
    const todo = inbox.filter((c) => !c.opened).slice(0, 12);
    const run = async () => {
      if (busy || document.hidden) return;
      busy = true;
      // All at once, top card first: the browser fetches in parallel and
      // a piece several cards share is fetched only once.
      if (live) await Promise.all(todo.map((c) => cardFonts(c, 15000)));
      busy = false;
    };
    void run();
    const back = () => void run();
    document.addEventListener("visibilitychange", back);
    addEventListener("online", back);
    addEventListener("pageshow", back);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", back);
      removeEventListener("online", back);
      removeEventListener("pageshow", back);
    };
  }, [inbox]);
  const write = (
    <div className="write-bar">
      <button type="button" className="primary" onClick={() => go("/write")}>
        {t("製作卡片")}
        <PenLine />
      </button>
    </div>
  );
  const label = (c: Card) => c.signed;
  return (
    <section className="desk">
      {list.length === 0 ? (
        <div className="empty">
          <h2>
            <span aria-hidden>⋆⁺﹡</span>
            {t("信箱裡只有雪")}
            <span aria-hidden>⋆⁺ ₊</span>
          </h2>
          <small>
            {/* Japanese runs straight on from the link; the others leave a space. */}
            <ShareLink box={home.box} />
            {lang === "ja" ? "" : " "}
            {t("邀請朋友一起寫卡片吧！")}
          </small>
        </div>
      ) : (
        <div className="pile">
          {/* Drawn in a fixed order and placed by rank: moving a card in
              the DOM would replay its drop animation. A card swiped under
              more than the pile shows stays, unseen, rather than vanish
              mid-flight. */}
          {inbox
            .filter((c) => {
              const at = list.indexOf(c);
              return at < scatter.length || back.includes(c.id);
            })
            .map((c, n) => {
              const at = list.indexOf(c);
              const hidden = at >= scatter.length;
              const [x, y, tilt] = scatter[kept.get(c.id) ?? 0];
              // Each flap's point leans a little out toward the side its card
              // sits on: a closed flap points down, an open one up, so they
              // turn opposite ways.
              const r =
                x === 0
                  ? tilt
                  : Math.abs(tilt) * (x < 0 ? 1 : -1) * (c.opened ? -1 : 1);
              return (
                <a
                  className={
                    "letter" +
                    (c.opened ? " read" : " unread") +
                    (hidden ? " under" : "")
                  }
                  key={c.id}
                  href={"/read/" + c.id}
                  aria-label={label(c) + "，" + date(c.sent)}
                  aria-hidden={hidden || undefined}
                  tabIndex={hidden ? -1 : undefined}
                  {...(at === 0 ? swipe(c.id) : {})}
                  style={
                    {
                      "--x": x + "%",
                      "--y": y + "%",
                      "--r": r + "deg",
                      zIndex: hidden ? 0 : scatter.length - at,
                      animationDelay: n * 0.06 + "s",
                    } as CSSProperties
                  }
                >
                  <Art card={c} env read={c.opened} res={1} />
                  <span className="tag">
                    {label(c)} · {date(c.sent)}
                  </span>
                </a>
              );
            })}
        </div>
      )}
      {list.length > 0 && (
        <div className="desk-foot">
          {/* Every card, laid out in order, is the menu's "received" page. */}
          <a className="link" href="/mail/in">
            {t("攤開全部")}
          </a>
        </div>
      )}
      {write}
    </section>
  );
}
// Every received card laid out two to a row, newest first: sealed ones
// still closed with their red dot, read ones open.
export function Envelopes({ list }: { list: Card[] }) {
  return (
    <div className="spread">
      {list.map((c, i) => (
        <a
          className={"letter" + (c.opened ? " read" : " unread")}
          key={c.id}
          href={"/read/" + c.id}
          style={{ rotate: tilt(i) + "deg" }}
        >
          <Art card={c} env read={c.opened} res={1} />
          <span>
            {c.signed}
            <small>{date(c.sent)}</small>
          </span>
        </a>
      ))}
    </div>
  );
}
// Swipe the top card left or right to put it at the bottom: it follows the
// finger, flies off that side, then slides back in under the pile. A short
// drag springs back; a tap still opens it; scrolling up and down is left be.
function useSwipe(away: (id: string) => void) {
  const drag = useRef<{ x: number; y: number; dx: number; on: boolean } | null>(
    null,
  );
  const moved = useRef(false);
  return (id: string) => ({
    onPointerDown(e: React.PointerEvent<HTMLElement>) {
      drag.current = { x: e.clientX, y: e.clientY, dx: 0, on: false };
      moved.current = false;
    },
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.x;
      if (!d.on) {
        if (Math.abs(e.clientY - d.y) > 10) drag.current = null;
        if (Math.abs(dx) < 8) return;
        d.on = moved.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      d.dx = dx;
      const el = e.currentTarget;
      el.style.transition = "none";
      el.style.transform = `translateX(${dx}px) rotate(${dx / 24}deg)`;
    },
    onPointerUp(e: React.PointerEvent<HTMLElement>) {
      const d = drag.current;
      drag.current = null;
      if (!d?.on) return;
      const el = e.currentTarget;
      if (Math.abs(d.dx) < 70) {
        el.style.transition = "transform 0.3s var(--ease)";
        el.style.transform = "";
        return;
      }
      // One unbroken toss: out to the side, and at its farthest, clear of
      // the pile, it drops to the bottom and slides back in underneath.
      const side = Math.sign(d.dx);
      const now = el.style.transform;
      el.style.transition = "none";
      el.style.transform = "";
      // No hover lift until the pointer leaves it, or it would pop back on top.
      el.classList.add("thrown");
      el.addEventListener("pointerleave", () => el.classList.remove("thrown"), {
        once: true,
      });
      el.animate(
        [
          { transform: now, easing: "cubic-bezier(0.2, 0.6, 0.35, 1)" },
          {
            transform: `translateX(${side * 118}%) rotate(${side * 9}deg)`,
            offset: 0.42,
            easing: "cubic-bezier(0.45, 0, 0.2, 1)",
          },
          { transform: "none" },
        ],
        { duration: 720 },
      );
      setTimeout(() => away(id), 720 * 0.42);
    },
    onPointerCancel(e: React.PointerEvent<HTMLElement>) {
      drag.current = null;
      e.currentTarget.style.transform = "";
    },
    onClickCapture(e: React.MouseEvent) {
      if (moved.current) e.preventDefault();
      moved.current = false;
    },
    onDragStart(e: React.DragEvent) {
      e.preventDefault();
    },
  });
}
// Where each letter lands on the desk: x, y offsets (% of card) and tilt.
// A real stack of letters: roughly squared up, each one put down a little
// off and a little turned, with no pattern to it; the top ones cover most
// of those below.
const scatter = [
  [0, 0, -2],
  [7, -5, 3],
  [-5, -6, 2],
  [9, 6, -4],
  [-4, 9, 2.5],
  [-8, 3, 3],
  [5, -9, 1.5],
];
const tilt = (i: number) => (((i * 47) % 9) - 4) * 0.9;
// Asks for the name friends will write to, then opens the mailbox to them.
// Save the mailbox and remember it at once: the box on screen was loaded
// before the change, and asking again on the next tap would be wrong. The
// app also refreshes its copy of the mailbox in the background.
async function keep(box: Box, saved: Partial<Box>) {
  await mail("save", { ...box, ...saved });
  Object.assign(box, saved);
  dispatchEvent(new Event("refresh"));
}
// A mailbox already named (by its first signature) opens without asking.
async function publish(box: Box) {
  await keep(box, { published: true });
  return true;
}
// A new mailbox names itself once, on its first visit to the desk: friends
// see this name on the cards they write. With a name it can start right
// away as a guest, or go on to Google; someone who already has an account
// signs in instead.
let welcomed = false;
async function welcome(box: Box) {
  if (welcomed) return;
  welcomed = true;
  const name = await ask({
    title: t("建立帳號"),
    hint: t("朋友寫卡片給你時，會看到這個名字。"),
    placeholder: t("名字（暱稱）"),
    ok: t("直接開始"),
    cancel: false,
    note: t("提醒：連結帳號以保存收到、寄出的卡片"),
    alt: {
      first: true,
      kind: "google",
      label: (
        <>
          <GoogleMark />
          {t("透過 Google 繼續")}
        </>
      ),
      pick: async (text) => {
        await keep(box, { name: text.slice(0, 30), published: true });
        await google("/desk");
      },
    },
    aside: { text: t("已有帳號？登入"), run: () => google("/desk") },
  });
  if (name) await keep(box, { name: name.slice(0, 30), published: true });
  else welcomed = false;
}
export async function rename(box: Box, ok = t("確定")) {
  const name = await ask({
    title: t("你的名字"),
    hint: t("朋友寫卡片給你時，會看到這個名字。"),
    value: box.name,
    ok,
  });
  if (!name) return false;
  await keep(box, { name: name.slice(0, 30), published: true });
  return true;
}
// Shares the link that opens a card addressed to you; sits left of the menu.
// Share the mailbox: name it if it has no name yet, then hand its /u link to
// the system share sheet (copied instead where there is none).
function useShare(box: Box) {
  const [copied, mark] = useState(false);
  const share = async () => {
    if (!box.published && !(box.name ? await publish(box) : await rename(box)))
      return;
    mark(await shareLink(location.origin + "/u/" + box.slug));
    setTimeout(() => mark(false), 1800);
  };
  return [copied, share] as const;
}
export function LinkPill({ box }: { box: Box }) {
  const [copied, share] = useShare(box);
  return (
    <button type="button" className="link-pill surface" onClick={share}>
      {copied ? t("已複製") : t("分享連結")}
      {copied ? <Check /> : <Link2 />}
    </button>
  );
}
// The same action, as words inside the empty desk's sentence.
function ShareLink({ box }: { box: Box }) {
  const [copied, share] = useShare(box);
  return (
    <button type="button" className="inline-link" onClick={share}>
      {copied ? t("已複製") : t("分享連結")}
    </button>
  );
}
