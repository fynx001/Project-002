import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  MailOpen,
  Send,
  Download,
  ArrowRight,
  ArrowLeft,
  Reply,
  ScrollText,
  Type,
  Check,
  Ellipsis,
  Flag,
  Bell,
  PenLine,
} from "lucide-react";
import { mail, signedIn, type Home, type Card, type Letter } from "./api";
import {
  Art,
  cardFonts,
  download,
  FLAP,
  MOUTH,
  letterTextures,
  paperTextures,
  softPolygon,
  TIP_R,
} from "./art";
import {
  route,
  key,
  go,
  goHome,
  onHome,
  Button,
  Share,
  Back,
  House,
  Title,
  say,
} from "./ui";
import { pushState } from "./push";
import { t } from "./i18n";
const steps = ["樣式", "書寫", "寄出"];
const covers = [
  "聖誕樹",
  "小狗燈串",
  "星星貓",
  "薑餅人",
  "胡桃鉗",
  "泡湯雪人",
  "聖誕老人",
  "手繪聖誕樹",
];
const marks = ["日戳", "波浪", "節慶", "無"];
const envelopes = ["一般", "牛皮", "直紋", "棉紙"];
// Defaults come first in each picker; stored numbers stay the same.
const papersFirst = [3, 1, 2, 0];
// Writing paper starts on plain white, listed first; envelopes on cotton.
const sheetsFirst = [0, 3, 1, 2];
const marksFirst = [3, 0, 1, 2];
const coversShown = [0, 1, 2, 4, 3, 5, 6, 7];
// Options drawn as perforated stamps, like a stamp album.
function Stamps({
  label,
  names,
  value,
  pick,
  art,
  order = names.map((_, i) => i),
}: {
  label: string;
  names: string[];
  order?: number[];
  value: number;
  pick: (i: number) => void;
  art: (i: number) => ReactNode;
}) {
  return (
    <div className="stamps" role="radiogroup" aria-label={t(label)}>
      {order.map((i) => (
        <button
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={t(names[i])}
          key={i}
          onClick={() => pick(i)}
        >
          <span className="stamp">{art(i)}</span>
          <span>{t(names[i])}</span>
        </button>
      ))}
    </div>
  );
}
// Stored numbers stay: 0 serif, 1 sans, 2 (once monospace) now kai.
const fonts = ["var(--card-serif)", "var(--sans)", "var(--card-kai)"];
// Letter paper uses the same four sheets as the envelope; color shows while loading.
const papers = ["#fbf8f3", "#e8bd85", "#f6ecd0", "#f6efe2"];
const sheetOf = (i: number) =>
  ({
    backgroundColor: papers[i],
    backgroundImage: `url(${letterTextures[i]})`,
    "--tex": `url(${letterTextures[i]})`,
  }) as React.CSSProperties;
const inks = ["#204d45", "#343544", "#913a35", "#31548b"];
// Small surface toolbar for paper, font and ink while writing.
// Each tool lists its default first; stored numbers stay the same.
const tools = {
  paper: {
    name: "信紙",
    items: envelopes,
    order: sheetsFirst,
  },
  font: { name: "字體", items: ["明體", "黑體", "楷書"], order: [0, 1, 2] },
  ink: {
    name: "墨水",
    items: ["墨綠", "炭黑", "酒紅", "深藍"],
    order: [1, 0, 2, 3],
  },
};
const usual = (t: keyof typeof tools) => tools[t].order[0];
type Tool = keyof typeof tools;
function Toolbar({
  design,
  set,
}: {
  design: Letter["design"];
  set: (d: Letter["design"]) => void;
}) {
  const [open, toggle] = useState<Tool>();
  const pick = (t: Tool) => toggle(open === t ? undefined : t);
  const bar = useRef<HTMLDivElement>(null);
  // Close the palette on a tap anywhere outside the toolbar, or on Escape.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) toggle(undefined);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && toggle(undefined);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div className="toolbar" ref={bar}>
      <div className="tools surface" role="toolbar" aria-label={t("信紙設定")}>
        <button
          type="button"
          aria-label={t("信紙")}
          aria-pressed={open === "paper"}
          onClick={() => pick("paper")}
        >
          <ScrollText />
        </button>
        <button
          type="button"
          aria-label={t("字體")}
          aria-pressed={open === "font"}
          onClick={() => pick("font")}
        >
          <Type />
        </button>
        <button
          type="button"
          aria-label={t("墨水")}
          aria-pressed={open === "ink"}
          onClick={() => pick("ink")}
        >
          <i
            className="dot"
            style={{ background: inks[design.ink ?? usual("ink")] }}
          />
        </button>
      </div>
      {open && (
        <div
          className="palette surface"
          role="radiogroup"
          aria-label={t(tools[open].name)}
        >
          {tools[open].order.map((i) => {
            const name = tools[open].items[i];
            const on = (design[open] ?? usual(open)) === i;
            return (
              <button
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={t(name)}
                title={t(name)}
                key={name}
                onClick={() => set({ ...design, [open]: i })}
              >
                {open === "font" ? (
                  <span style={{ fontFamily: fonts[i] }}>Aa</span>
                ) : (
                  <i
                    className="dot"
                    style={
                      open === "ink" ? { background: inks[i] } : sheetOf(i)
                    }
                  />
                )}
                {on && <Check className="tick" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
// A card lying on the table with its cover lifted, as in the sketch.
// Drag down to stand it up until the cover faces you square (the cover
// closes as it rises), a little the other ways too, never far enough to
// see the back; let go and it settles. A tap presses the cover down.
// Drag to tilt, tap to poke: the style step's 3D preview, for the card
// (whose cover lifts) and the envelope (flat). Tilting back far enough
// lies the card's cover shut.
function Tilt({
  flat = false,
  turn,
  children,
}: {
  flat?: boolean;
  // Changing it plays the preview's arrival again.
  turn: string;
  children: ReactNode;
}) {
  const card = useRef<HTMLDivElement>(null);
  const from = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const tilt = (x: number, y: number, settle = false) => {
    const el = card.current!;
    el.style.setProperty("--settle", settle ? "0.6s" : "0s");
    el.style.setProperty("--tx", x + "deg");
    el.style.setProperty("--ty", y + "deg");
    // 42deg is the resting lean: stood up all the way, the cover lies shut.
    el.style.setProperty("--lid", String(1 + Math.min(0, x) / 42));
  };
  const press = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = card.current!;
    // The card's cover gives a little under the tap; a flat envelope only
    // gives as a whole.
    if (!flat) {
      const lid = el.querySelector<HTMLElement>(".lid")!;
      const at = (deg: number) => ({
        transform: `translateZ(2px) rotateX(${deg}deg)`,
      });
      const k = Number(el.style.getPropertyValue("--lid") || 1);
      lid.animate([at(15 * k), at(7 * k), at(16 * k), at(15 * k)], {
        duration: 650,
        easing: "ease-out",
      });
    }
    el.animate(
      [{ scale: 1 }, { scale: 0.985 }, { scale: 1.004 }, { scale: 1 }],
      {
        duration: 650,
        easing: "ease-out",
      },
    );
  };
  return (
    <div
      className="table3d"
      onPointerDown={(e) => {
        from.current = { x: e.clientX, y: e.clientY, moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const f = from.current;
        if (!f) return;
        const dx = e.clientX - f.x;
        const dy = e.clientY - f.y;
        if (Math.hypot(dx, dy) > 6) f.moved = true;
        if (f.moved)
          tilt(
            Math.max(-42, Math.min(10, -dy / 3)),
            Math.max(-14, Math.min(14, dx / 6)),
          );
      }}
      onPointerUp={() => {
        const f = from.current;
        from.current = null;
        if (f?.moved) tilt(0, 0, true);
        else press();
      }}
      onPointerCancel={() => {
        from.current = null;
        tilt(0, 0, true);
      }}
    >
      <div className={"card3d" + (flat ? " flat" : "")} ref={card} key={turn}>
        {children}
      </div>
    </div>
  );
}
function Card3D({ v }: { v: Letter }) {
  return (
    <Tilt turn={"c" + (v.design.cover ?? 0)}>
      <div
        className="inside"
        style={sheetOf(v.design.paper ?? usual("paper"))}
      />
      <div className="lid">
        <Art card={v} front res={1.5} />
      </div>
    </Tilt>
  );
}
// The flap's outline in the preview, its point softened like the canvas
// envelope's; the inside is the same shape turned over on the hinge.
const mouth = softPolygon(
  [...MOUTH, [600, 360], [0, 360]],
  [0, TIP_R, 0, 0, 0],
  600,
  360,
);
const flapFace = softPolygon(FLAP, [0, TIP_R, 0], 600, 360);
const flapInside = softPolygon(
  FLAP.map(([x, y]) => [x, 360 - y] as [number, number]),
  [0, TIP_R, 0],
  600,
  360,
);
// Preview as a little ceremony: the flap lifts, the card slides out of the
// pocket, the envelope falls away and the card opens to the whole letter.
// Tap to skip; reduced motion just fades the letter in.
// Bump run to play it again.
function Unseal({
  v,
  id,
  run = 0,
  menu,
}: {
  v: Letter;
  id?: string;
  run?: number;
  menu?: ReactNode;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const envelope = v.design.envelope ?? 3;
  useLayoutEffect(() => {
    const root = stage.current!;
    const $ = (c: string) => root.querySelector<HTMLElement>(c)!;
    const [env, flap, slip, page, fold] = [
      ".env",
      ".flap",
      ".slip",
      ".card-inner",
      ".card-fold",
    ].map($);
    // On the send step the stage is a fixed window that scrolls (CSS sets
    // its overflow); elsewhere it simply grows with the letter.
    const view = root.parentElement!;
    const fixed = getComputedStyle(view).overflowY === "auto";
    const Hv = fixed ? view.clientHeight : Infinity;
    view.scrollTop = 0;
    // Like the writing sheet, the 5:7 page is as large as the window allows
    // (less the shadow's room); only a longer letter runs past it and scrolls.
    root.style.width = fixed
      ? Math.min(view.clientWidth, ((Hv - 16) * 5) / 7) + "px"
      : "";
    const W = root.clientWidth;
    const H = page.offsetHeight;
    // The card is folded across the middle of its 5:7 page: the top half
    // lies folded down over the bottom half, its back the cover.
    const lidH = (W * 420) / 600;
    const F = lidH;
    // What shows of the page while folded: the band under the fold.
    // While folded the card has four round corners, like its cover; once
    // the cover stands edge-on, the band is square along the fold, so the
    // halves meet without a notch at the sides.
    const band = (r: string) =>
      `inset(${F}px 0 ${Math.max(0, H - 2 * F)}px 0 round ${r})`;
    const shut = band("6px");
    const seam = band("0 0 6px 6px");
    const ew = W * 0.84;
    // The envelope's top edge leaves room above for the open flap, and
    // rises on a short window so the whole envelope still shows.
    const top = Math.max(W * 0.45, Math.min(W * 0.62, Hv - ew * 0.6 - 8));
    const k = 0.72; // card scale while inside the envelope
    const inX = (W - W * k) / 2;
    const inY = top + (ew * 0.6 - lidH * k) / 2;
    const anims: Animation[] = [];
    const play = (
      el: HTMLElement,
      frames: Keyframe[],
      delay: number,
      duration: number,
      easing = "cubic-bezier(0.65, 0, 0.35, 1)",
    ) => {
      const a = el.animate(frames, { delay, duration, easing, fill: "both" });
      anims.push(a);
      return a;
    };
    const at = (ms: number, fn: () => void) => {
      const t = setTimeout(fn, ms);
      return () => clearTimeout(t);
    };
    const reset = () => {
      flap.style.zIndex = "5";
      slip.style.zIndex = "3";
    };
    reset();
    env.style.top = top + "px";
    // Tall enough for the envelope from the start, so nothing below jumps;
    // a short letter comes to rest in the middle of that room.
    const room = fixed ? Hv : top + ew * 0.6 + 24;
    root.style.minHeight = room + "px";
    const rest = `translate(0px, ${Math.max(0, (room - H) / 2)}px) scale(1)`;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      env.style.visibility = fold.style.visibility = "hidden";
      play(
        slip,
        [
          { opacity: 0, transform: rest },
          { opacity: 1, transform: rest },
        ],
        0,
        400,
        "ease-out",
      );
      return () => anims.forEach((a) => a.cancel());
    }
    env.style.visibility = fold.style.visibility = "";
    env.style.display = "";
    // The folded card is the page's band under the fold, so while folded
    // the page sits a fold's height higher than the card that shows.
    const inside = `translate(${inX}px, ${inY - F * k}px) scale(${k})`;
    // Clear of the envelope's mouth entirely, so the card can come back
    // down in front of the pocket instead of passing through it.
    const out = `translate(${inX}px, ${top - lidH * k - W * 0.03 - F * k}px) scale(${k})`;
    const pocket = env.querySelector(".env-pocket canvas") as HTMLElement;
    // 1. The flap lifts on its hinge, then tucks behind the card.
    play(
      flap.firstElementChild as HTMLElement,
      [
        { transform: "perspective(900px) rotateX(0deg)" },
        { transform: "perspective(900px) rotateX(180deg)" },
      ],
      450,
      700,
    );
    // Once the flap stands up, the envelope's top corners go square, so the
    // open flap meets them without a gap (closed, they stay rounded).
    for (const el of [env.firstElementChild, pocket] as HTMLElement[])
      play(
        el,
        [{ borderRadius: "4px" }, { borderRadius: "0 0 4px 4px" }],
        800,
        1,
      );
    const swaps = [
      at(800, () => (flap.style.zIndex = "2")),
      at(1950, () => (slip.style.zIndex = "6")),
    ];
    // 2. The card slides all the way out of the pocket, 3. comes forward
    // and down to where the page will rest while the envelope drops away,
    // then 4. unfolds there like a folded sheet.
    const T = 4200;
    const f = (ms: number) => ms / T;
    // Up and back down share one gentle curve and one pace (the two legs
    // are about the same length), with no pause at the turn.
    const glide = "cubic-bezier(0.45, 0, 0.4, 1)";
    play(
      slip,
      [
        { transform: inside, offset: 0 },
        { transform: inside, offset: f(1150), easing: glide },
        { transform: out, offset: f(1950), easing: glide },
        { transform: rest, offset: f(2750) },
        { transform: rest, offset: 1 },
      ],
      0,
      T,
      "linear",
    );
    // Each piece drops on its own: animating the envelope as a whole would
    // make it one layer, and the card could no longer sit inside it.
    const drops = [...(env.children as HTMLCollectionOf<HTMLElement>)].map(
      (piece) =>
        play(
          piece,
          [
            { transform: "none", opacity: 1 },
            { transform: `translateY(${W * 0.35}px)`, opacity: 0 },
          ],
          1950,
          550,
          "cubic-bezier(0.55, 0, 0.75, 0.2)",
        ),
    );
    // Once fallen, the envelope leaves the stage: invisible pieces below
    // the letter would otherwise still make the window scroll.
    Promise.all(drops.map((a) => a.finished))
      .then(() => (env.style.display = "none"))
      .catch(() => {});
    // The folded-down part swings up on the fold and lies flat above it:
    // its inside is the top of the page, so the two halves meet as one
    // sheet. Then the real page takes over under it, and a longer letter
    // unrolls below.
    const rotor = fold.firstElementChild as HTMLElement;
    play(
      rotor,
      [
        { transform: "perspective(1400px) rotateX(-180deg)" },
        { transform: "perspective(1400px) rotateX(0deg)" },
      ],
      2850,
      1000,
      "cubic-bezier(0.45, 0, 0.25, 1)",
    );
    play(fold, [{ opacity: 1 }, { opacity: 0 }], 3850, 1);
    // Edge-on (90 degrees, about 390ms into the swing on its curve) the
    // cover gives way to the page's top: before then nothing of the inside
    // shows, even where a browser draws a back face it should hide.
    const edgeOn = 3240;
    const [inner, outer] = [...rotor.children] as HTMLElement[];
    play(inner, [{ opacity: 0 }, { opacity: 1 }], edgeOn, 1);
    play(outer, [{ opacity: 1 }, { opacity: 0 }], edgeOn, 1);
    const opened = 3850;
    // A letter longer than the page unrolls below once the card is open.
    const below = Math.max(0, H - 2 * F);
    const D = below ? T + 500 : T;
    const g = (ms: number) => ms / D;
    play(
      page,
      [
        { clipPath: shut, offset: 0 },
        { clipPath: shut, offset: g(edgeOn - 1) },
        { clipPath: seam, offset: g(edgeOn) },
        { clipPath: seam, offset: g(opened - 1) },
        {
          clipPath: `inset(0 0 ${below}px 0 round 6px)`,
          offset: g(opened),
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        },
        { clipPath: "inset(0 0 0 0 round 6px)", offset: 1 },
      ],
      0,
      D,
      "linear",
    );
    return () => {
      swaps.forEach((f) => f());
      anims.forEach((a) => a.cancel());
    };
  }, [run]);
  // Tap skips to the open letter.
  const skip = () =>
    stage.current?.getAnimations({ subtree: true }).forEach((a) => a.finish());
  return (
    <>
      <div className="unseal-view">
        <div className="unseal" ref={stage} onClick={skip} key={run}>
          <div className="env" aria-hidden="true">
            <div
              className="env-back"
              style={{ backgroundImage: `url(${paperTextures[envelope]})` }}
            />
            <div className="env-pocket" style={{ clipPath: mouth }}>
              <Art card={v} env open res={1.5} />
            </div>
            <div className="flap">
              <div className="flap-rotor">
                <div className="flap-face" style={{ clipPath: flapFace }}>
                  <Art card={v} env res={1.5} />
                </div>
                <div
                  className="flap-inside"
                  style={{
                    backgroundImage: `url(${paperTextures[envelope]})`,
                    clipPath: flapInside,
                  }}
                />
              </div>
            </div>
          </div>
          {/* A folded card: the page, its top folded down over it. */}
          <div className="slip">
            <div className="card-inner">
              <Art card={v} id={id} />
              {/* On the page, but outside its canvas: never in a download. */}
              {menu}
            </div>
            {/* The top of the page folded down over the rest: its inside
                is the page itself, its outside the cover. */}
            <div className="card-fold">
              <div className="fold-rotor">
                <div className="fold-inside">
                  <Art card={v} />
                </div>
                <div className="fold-cover">
                  <Art card={v} front coverH={420} res={1.5} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
// After a card is made, the way home first asks whether to turn notices on,
// unless they already are, can't be, were blocked, or "don't ask again" was
// ticked. Yes leads to the notices page, which also guides iPhone setup.
async function offerNotices() {
  if (localStorage.getItem("noticeOffer") === "off") return;
  const state = await pushState().catch(() => "unsupported");
  if (["on", "unsupported", "denied"].includes(state)) return;
  let never = false;
  const yes = await say(
    t("要開啟通知嗎？朋友回信或寄卡片給你時，會在這台裝置跳出通知。"),
    {
      ok: t("開啟通知"),
      cancel: t("之後再說"),
      check: t("不再提醒"),
      checked: (on) => (never = on),
    },
  );
  if (never) localStorage.setItem("noticeOffer", "off");
  return yes ? "/notify" : undefined;
}
export function Editor({
  home,
  to,
  slug,
  parent,
}: {
  home: Home;
  to?: string;
  slug?: string;
  parent?: string;
}) {
  // Signed fresh each time: a nickname may differ from friend to friend.
  // The sent page and its letter are kept in this history entry, so coming
  // Back from a page it links to (such as settings) finds them again.
  const kept = history.state as {
    done?: { token: string | null };
    letter?: Letter;
  } | null;
  // An unsent letter is kept on this device as a draft, one per addressee:
  // a private card, each friend's shared link, each letter replied to.
  // Coming back picks it up where it was left; sending clears it.
  const draftKey =
    "draft:" + (slug ? "u:" + slug : parent ? "re:" + parent : "card");
  const [draft] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(draftKey) ?? "null") as {
        v: Letter;
        at: number;
      } | null;
    } catch {
      return null;
    }
  });
  // Every letter starts blank, with no "Dear" line; one to a friend's
  // mailbox still records whom it is for, so the sent list can say so.
  const addressee = parent ? "" : to || "";
  const [v, set] = useState<Letter>(
    () =>
      kept?.letter ??
      (draft ? { ...draft.v, addressed: addressee } : null) ?? {
        signed: "",
        addressed: addressee,
        body: "",
        title: "",
        design: {},
      },
  );
  // Progress through steps; the style step has two halves: cover, envelope.
  const [at, move] = useState(
    kept?.letter ? 2 : draft ? Math.min(draft.at, 1) : 0,
  );
  // The envelope step's pinned heading reads 郵戳 once the postmark
  // heading in the list reaches it; that one then hides, as if it had
  // taken the pinned place, so the two never show at once. Each visit to a step starts at the top.
  const [marked, pinMark] = useState(false);
  const markHead = useRef<HTMLElement>(null);
  useEffect(() => pinMark(false), [at]);
  // Replays the preview's unsealing.
  const [run, replay] = useState(0);
  const step = Math.floor(at);
  // Each bar's glint starts when that bar turns gold, so they drift apart;
  // put them all on one clock, so a single glint runs along the filled rod.
  useEffect(() => {
    for (const fill of document.querySelectorAll(".steps .fill"))
      for (const a of fill.getAnimations())
        if (a instanceof CSSAnimation && a.animationName === "rod-gleam")
          a.startTime = 0;
  }, [at]);
  const [done, finish] = useState(kept?.done);
  // Whether this device already gets notices: then the link to turn them
  // on is left out once the card is done.
  const [noticesOn, setNoticesOn] = useState(false);
  useEffect(() => {
    if (done)
      pushState().then(
        (state) => setNoticesOn(state === "on"),
        () => {},
      );
  }, [done]);
  // A card just made (not a reply): on the way home, offer notices once.
  useEffect(() => {
    if (!done || parent) return;
    onHome(offerNotices);
    return () => onHome(null);
  }, [done, parent]);
  useEffect(() => {
    if (done) return;
    const begun =
      v.body.trim() || v.signed.trim() || Object.keys(v.design).length;
    // Back at the writing step at most: the preview is replayed, not kept.
    if (begun)
      localStorage.setItem(
        draftKey,
        JSON.stringify({ v, at: Math.min(at, 1) }),
      );
  }, [v, at]);
  const goto = (n: number) => {
    move(n);
    scrollTo(0, 0);
  };
  if (done)
    return (
      <div className="success">
        <Title>{done.token ? t("卡片準備好了！") : t("卡片已寄出")}</Title>
        {done.token ? (
          <>
            <p>{t("持有連結的人可以查看並收藏卡片")}</p>
            <Share path={"/c/" + done.token} />
          </>
        ) : (
          <>
            <p>{t("已送到 {to} 的信箱。", { to: to! })}</p>
            <Button kind="primary" click={goHome}>
              {t("回到主頁")}
              <House />
            </Button>
          </>
        )}
        {!noticesOn && (
          <a className="link notify-link" href="/notify">
            {t("開啟回信通知")}
            <Bell />
          </a>
        )}
        {/* Back to a private card just made, at the step it was made from.
            A delivered letter is gone: going back would only send it twice. */}
        {done.token && (
          <a
            className="link edit-link"
            href={location.pathname}
            onClick={(e) => {
              e.preventDefault();
              history.replaceState({ ...history.state, letter: v }, "");
              finish(undefined);
              goto(2);
            }}
          >
            <PenLine />
            {t("修改卡片")}
          </a>
        )}
      </div>
    );
  const d = v.design;
  const design = (next: Letter["design"]) => set({ ...v, design: next });
  const ok = !!v.body.trim() && !!v.signed.trim();
  return (
    <div
      className={
        "editor" +
        (step === 0 ? " fit" : step === 1 ? " fit fill" : " fit fill send")
      }
    >
      {to && <span className="to-chip">{t("寫給 {to}", { to })}</span>}
      <ol
        className="steps"
        // How much is filled, in bars (the style step's cover half is 0.5),
        // and the gaps inside it: the gold runs over just that length.
        style={
          {
            "--done": step + (step === 0 && at < 0.5 ? 0.5 : 1),
            "--gaps": step,
          } as React.CSSProperties
        }
      >
        {steps.map((s, i) => (
          <li key={s} className={i === step ? "now" : i < step ? "past" : ""}>
            <span className="bar">
              <span
                className="fill"
                // The step in hand is filled the moment you arrive on it;
                // the style step in two halves: cover half, envelope full.
                style={{
                  width:
                    (i < step
                      ? 1
                      : i > step
                        ? 0
                        : i === 0 && at < 0.5
                          ? 0.5
                          : 1) *
                      100 +
                    "%",
                }}
              />
            </span>
            <span className="num">{i + 1}</span>
            {t(s)}
          </li>
        ))}
      </ol>
      {step === 0 && (
        <>
          {at === 0 ? (
            <Card3D v={v} />
          ) : (
            <Tilt flat turn={"e" + (d.envelope ?? 3)}>
              <div className="lid">
                <Art card={v} env res={1.5} />
              </div>
            </Tilt>
          )}
          <section className="drawer">
            {/* The step's heading stays put while the choices scroll. */}
            <b className="pin">
              {at === 0 ? t("選一張封面") : marked ? t("郵戳") : t("信封")}
            </b>
            {/* Keyed by step, so each step's list starts at the top. */}
            <div
              className="scroller"
              key={at}
              onScroll={(e) => {
                const head = markHead.current;
                if (!head) return;
                const reached =
                  head.getBoundingClientRect().top <=
                  e.currentTarget.getBoundingClientRect().top + 2;
                pinMark(reached);
              }}
            >
              {at === 0 ? (
                <>
                  <Stamps
                    label="封面"
                    names={covers}
                    order={coversShown}
                    value={d.cover ?? 0}
                    pick={(i) => design({ ...d, cover: i })}
                    art={(i) => (
                      <Art
                        card={{ ...v, design: { ...d, cover: i } }}
                        front
                        res={0.6}
                      />
                    )}
                  />
                </>
              ) : (
                <>
                  <div
                    className="swatches papers"
                    role="radiogroup"
                    aria-label={t("信封")}
                  >
                    {papersFirst.map((i) => (
                      <button
                        type="button"
                        role="radio"
                        aria-checked={(d.envelope ?? 3) === i}
                        aria-label={t(envelopes[i])}
                        title={t(envelopes[i])}
                        key={i}
                        onClick={() => design({ ...d, envelope: i })}
                      >
                        <i
                          style={{
                            backgroundImage: `url(${paperTextures[i]})`,
                          }}
                        />
                        <small>{t(envelopes[i])}</small>
                      </button>
                    ))}
                  </div>
                  <b
                    ref={markHead}
                    style={{ visibility: marked ? "hidden" : undefined }}
                  >
                    {t("郵戳")}
                  </b>
                  <Stamps
                    label="郵戳"
                    names={marks}
                    order={marksFirst}
                    value={d.mark ?? 3}
                    pick={(i) => design({ ...d, mark: i })}
                    art={(i) => (
                      <Art
                        card={{ ...v, design: { ...d, mark: i } }}
                        env
                        res={0.6}
                      />
                    )}
                  />
                </>
              )}
            </div>
            <div className="row">
              {at === 0.5 && (
                <Button kind="ghost" click={() => goto(0)}>
                  <ArrowLeft />
                  {t("上一步")}
                </Button>
              )}
              <Button kind="primary" click={() => goto(at === 0 ? 0.5 : 1)}>
                {t("下一步")}
                <ArrowRight />
              </Button>
            </div>
          </section>
        </>
      )}
      {step === 1 && (
        <>
          {/* A fixed 5:7 sheet, as large as the room allows; sizes inside
              follow its width so the sent page (art.tsx) matches it. */}
          <div className="sheet-slot">
            <div className="sheet-col">
              <Toolbar design={d} set={design} />
              <div
                className="sheet"
                style={{
                  ...sheetOf(d.paper ?? usual("paper")),
                  color: inks[d.ink ?? usual("ink")],
                  fontFamily: fonts[d.font ?? 0],
                }}
              >
                <div className="page">
                  <textarea
                    aria-label={t("內容")}
                    maxLength={800}
                    placeholder={t("想說的話…")}
                    value={v.body}
                    onChange={(e) => set({ ...v, body: e.target.value })}
                  />
                  <label className="sign">
                    <input
                      aria-label={t("署名")}
                      maxLength={30}
                      placeholder={t("署名")}
                      value={v.signed}
                      onChange={(e) => set({ ...v, signed: e.target.value })}
                    />
                  </label>
                  <small className="count">{v.body.length} / 800</small>
                </div>
              </div>
            </div>
          </div>
          <div className="row">
            <Button kind="ghost" click={() => goto(0.5)}>
              <ArrowLeft />
              {t("上一步")}
            </Button>
            <Button
              kind="primary"
              disabled={!ok}
              click={() => {
                if (v.body.split("\n").length > 101)
                  throw Error(t("最多可換行 100 次"));
                set({ ...v, body: v.body.trim(), signed: v.signed.trim() });
                goto(2);
              }}
            >
              {t("預覽")}
            </Button>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <Unseal v={v} run={run} />
          <Button
            kind="primary"
            click={async () => {
              const sent = await mail<{ token: string | null }>("send", {
                ...v,
                // Keep the defaults chosen today with the card, so a later
                // change of default never repaints a card already sent.
                design: {
                  paper: usual("paper"),
                  font: usual("font"),
                  ink: usual("ink"),
                  ...v.design,
                },
                slug,
                parent,
              });
              history.replaceState(
                { ...history.state, done: sent, letter: v },
                "",
              );
              localStorage.removeItem(draftKey);
              finish(sent);
              scrollTo(0, 0);
            }}
          >
            {parent ? t("回信") : to ? t("寄出") : t("取得連結")}
            <Send />
          </Button>
          <div className="row">
            <Button kind="ghost" click={() => goto(1)}>
              {t("繼續編輯")}
            </Button>
            <Button kind="ghost" click={() => replay(run + 1)}>
              {t("再看一次")}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
// A received card's other actions, in a ⋯ menu at its top right corner.
function CardMenu({ id }: { id: string }) {
  const [open, set] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) set(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && set(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const act = async (op: "report" | "block") => {
    set(false);
    const what = op === "report" ? t("檢舉") : t("封鎖");
    if (!(await say(t("確定執行？"), { ok: what, cancel: true }))) return;
    try {
      await mail(op, { id });
      await say(t("已完成"));
    } catch (e) {
      await say(t((e as Error).message));
    }
  };
  return (
    <div className="card-menu" ref={box} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        className="more"
        aria-label={t("更多")}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => set(!open)}
      >
        <Ellipsis />
      </button>
      {open && (
        <div className="more-menu" role="menu">
          <button type="button" role="menuitem" onClick={() => act("report")}>
            {t("檢舉")}
            <Flag />
          </button>
          <button
            type="button"
            role="menuitem"
            className="danger"
            onClick={() => act("block")}
          >
            {t("封鎖")}
          </button>
        </div>
      )}
    </div>
  );
}
export function Reader({
  initial,
  out = false,
}: {
  initial: Card;
  out?: boolean;
}) {
  const [card, change] = useState(initial);
  const [opened, set] = useState(out || !!initial.opened);
  // While the envelope waits to be opened, fetch the page's font.
  useEffect(() => {
    if (!opened) cardFonts(initial);
  }, [initial, opened]);
  if (!opened)
    return (
      <div className="closed">
        <Title>{t("有一張給你的卡片")}</Title>
        <div className="float">
          <Art card={card} env />
        </div>
        <Button
          kind="primary"
          click={async () => {
            // Any font piece still missing arrives during the opening
            // animation; the page is redrawn with it before it shows.
            if (route === "c") change(await mail<Card>("open", { token: key }));
            else await mail("read", { id: key });
            set(true);
          }}
        >
          {t("拆開")}
          <MailOpen />
        </Button>
      </div>
    );
  return (
    // A received card fits the screen like the send step: the page shrinks
    // to the room above its buttons, and a long letter scrolls inside it.
    // The logo leads home, so there is no house here.
    <div className={"opened" + (out ? "" : " fit")}>
      {out && <Back to="/mail/out" text="送出的卡" bare />}
      <Unseal
        v={card}
        id="card"
        menu={!out && !card.mine && <CardMenu id={card.id} />}
      />
      {!out && !card.mine && (
        <Button kind="primary" click={() => go("/reply/" + card.id)}>
          {t("回信給 {name}", { name: card.signed })}
          <Reply />
        </Button>
      )}
      <Button kind="ghost" click={() => download("card", card)}>
        {t("下載卡片")}
        <Download />
      </Button>
      {out && card.token && (
        <section className="panel">
          <h2>{t("私人連結")}</h2>
          <Share path={"/c/" + card.token} />
          <Button
            kind="ghost danger"
            click={async () => {
              const sure = await say(
                t("撤銷後，已收藏或下載的副本仍會保留。"),
                { ok: t("撤銷連結"), cancel: true },
              );
              if (sure) {
                await mail("revoke", { id: key });
                location.reload();
              }
            }}
          >
            {t("撤銷連結")}
          </Button>
        </section>
      )}
      {!out && (
        <div className="links">
          {!signedIn && (
            <a className="link" href="/desk">
              {t("登入保存這張卡片")}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
