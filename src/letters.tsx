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
} from "lucide-react";
import { mail, type Home, type Card, type Letter } from "./api";
import { Art, download, paperTextures, letterTextures } from "./art";
import { route, key, go, Button, Share, Back, Title } from "./ui";
const steps = ["樣式", "書寫", "寄出"];
const covers = ["聖誕樹", "小狗燈串", "星星貓", "薑餅人", "胡桃鉗", "泡湯雪人"];
const marks = ["日戳", "波浪", "節慶", "無"];
const envelopes = ["一般", "牛皮", "直紋", "棉紙"];
// Defaults come first in each picker; stored numbers stay the same.
const papersFirst = [3, 1, 2, 0];
const marksFirst = [3, 0, 1, 2];
const coversShown = [0, 1, 2, 4, 3, 5];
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
    <div className="stamps" role="radiogroup" aria-label={label}>
      {order.map((i) => (
        <button
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={names[i]}
          key={i}
          onClick={() => pick(i)}
        >
          <span className="stamp">{art(i)}</span>
          <span>{names[i]}</span>
        </button>
      ))}
    </div>
  );
}
const fonts = [
  "var(--serif)",
  "var(--sans)",
  'ui-monospace, "SF Mono", Menlo, monospace',
];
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
    order: papersFirst,
  },
  font: { name: "字體", items: ["明體", "黑體", "等寬"], order: [0, 1, 2] },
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
      <div className="tools surface" role="toolbar" aria-label="信紙設定">
        <button
          type="button"
          aria-label="信紙"
          aria-pressed={open === "paper"}
          onClick={() => pick("paper")}
        >
          <ScrollText />
        </button>
        <button
          type="button"
          aria-label="字體"
          aria-pressed={open === "font"}
          onClick={() => pick("font")}
        >
          <Type />
        </button>
        <button
          type="button"
          aria-label="墨水"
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
          aria-label={tools[open].name}
        >
          {tools[open].order.map((i) => {
            const name = tools[open].items[i];
            const on = (design[open] ?? usual(open)) === i;
            return (
              <button
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={name}
                title={name}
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
function Card3D({ v }: { v: Letter }) {
  return (
    <div className="table3d">
      <div className="card3d" key={v.design.cover ?? 0}>
        <div
          className="inside"
          style={sheetOf(v.design.paper ?? usual("paper"))}
        />
        <div className="lid">
          <Art card={v} front res={1.5} />
        </div>
      </div>
    </div>
  );
}
// Preview as a little ceremony: the flap lifts, the card slides out of the
// pocket, the envelope falls away and the card opens to the whole letter.
// Tap to skip; reduced motion just fades the letter in.
// Bump run to play it again.
function Unseal({ v, id, run = 0 }: { v: Letter; id?: string; run?: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const envelope = v.design.envelope ?? 3;
  useLayoutEffect(() => {
    const root = stage.current!;
    const $ = (c: string) => root.querySelector<HTMLElement>(c)!;
    const [env, flap, slip, page, cover] = [
      ".env",
      ".flap",
      ".slip",
      ".card-inner",
      ".card-cover",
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
    const lidH = (W * 380) / 600;
    const ew = W * 0.84;
    // The envelope's top edge leaves room above for the open flap, and
    // rises on a short window so the whole envelope still shows.
    const top = Math.max(W * 0.45, Math.min(W * 0.62, Hv - ew * 0.6 - 8));
    const k = 0.78; // card scale while inside the envelope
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
      env.style.visibility = cover.style.visibility = "hidden";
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
    env.style.visibility = cover.style.visibility = "";
    env.style.display = "";
    const inside = `translate(${inX}px, ${inY}px) scale(${k})`;
    // Clear of the envelope's mouth entirely, so the card can come back
    // down in front of the pocket instead of passing through it.
    const out = `translate(${inX}px, ${top - lidH * k - W * 0.03}px) scale(${k})`;
    // Where the card opens: full size, over where the envelope was.
    const mid = `translate(0px, ${top + (ew * 0.6 - lidH) / 2}px) scale(1)`;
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
    const swaps = [
      at(800, () => (flap.style.zIndex = "2")),
      at(1950, () => (slip.style.zIndex = "6")),
    ];
    // 2. The card slides all the way out of the pocket, 3. comes forward
    // and down to the middle while the envelope drops away, then, once the
    // cover has opened, 4. rises to its place as the page unfolds.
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
        { transform: mid, offset: f(2750) },
        {
          transform: mid,
          offset: f(3250),
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        },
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
    // The cover opens upward on its top edge and leaves the inside page.
    // Turning and fading are split across two elements: fading the turning
    // element itself would flatten it and show the art through its back.
    play(
      cover.firstElementChild as HTMLElement,
      [
        { transform: "perspective(1200px) rotateX(0deg)" },
        { transform: "perspective(1200px) rotateX(170deg)" },
      ],
      2800,
      950,
      "cubic-bezier(0.45, 0, 0.25, 1)",
    );
    play(cover, [{ opacity: 1 }, { opacity: 0 }], 3100, 400, "ease-in");
    play(
      page,
      [
        { clipPath: `inset(0 0 ${H - lidH}px 0 round 6px)` },
        { clipPath: "inset(0 0 0 0 round 6px)" },
      ],
      3250,
      950,
      "cubic-bezier(0.22, 1, 0.36, 1)",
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
            <div className="env-pocket">
              <Art card={v} env open res={1.5} />
            </div>
            <div className="flap">
              <div className="flap-rotor">
                <div className="flap-face">
                  <Art card={v} env res={1.5} />
                </div>
                <div
                  className="flap-inside"
                  style={{ backgroundImage: `url(${paperTextures[envelope]})` }}
                />
              </div>
            </div>
          </div>
          {/* A folded card: the inside page, and the cover lying on it. */}
          <div className="slip">
            <div className="card-inner">
              <Art card={v} id={id} />
            </div>
            <div className="card-cover">
              <div className="cover-rotor">
                <Art card={v} front res={1.5} />
                <div
                  className="cover-back"
                  style={sheetOf(v.design.paper ?? usual("paper"))}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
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
  const [v, set] = useState<Letter>({
    signed: "",
    addressed: to || "",
    body: "",
    title: "",
    design: {},
  });
  // Progress through steps; the style step has two halves: cover, envelope.
  const [at, move] = useState(0);
  // Replays the preview's unsealing.
  const [run, replay] = useState(0);
  const step = Math.floor(at);
  const [done, finish] = useState<{ token: string | null }>();
  const goto = (n: number) => {
    move(n);
    scrollTo(0, 0);
  };
  if (done)
    return (
      <div className="success">
        <span className="sent-mark">
          <Send />
        </span>
        <Title eyebrow="Delivered">
          {done.token ? "卡片準備好了" : "信件已投遞"}
        </Title>
        {done.token ? (
          <>
            <p>將私人連結傳給對方。持有連結的人都能拆信與收藏。</p>
            <Share path={"/c/" + done.token} />
          </>
        ) : (
          <>
            <p>已送到 {to} 的信箱。</p>
            <a className="link" href="/desk">
              回到我的書桌
            </a>
          </>
        )}
        <a className="link" href="/settings">
          設定回信通知
        </a>
        <Back />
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
      {to && <span className="to-chip">寫給 {to}</span>}
      <ol className="steps">
        {steps.map((s, i) => (
          <li key={s} className={i === step ? "now" : i < step ? "past" : ""}>
            <span className="bar">
              <span
                className="fill"
                style={{ width: Math.min(1, Math.max(0, at - i)) * 100 + "%" }}
              />
            </span>
            <span className="num">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      {step === 0 && (
        <>
          {at === 0 ? (
            <Card3D v={v} />
          ) : (
            <div className="table3d">
              <div className="card3d flat" key={"e" + (d.envelope ?? 3)}>
                <div className="lid">
                  <Art card={v} env res={1.5} />
                </div>
              </div>
            </div>
          )}
          <section className="drawer">
            <div className="scroller">
              {at === 0 ? (
                <>
                  <b>選一張封面</b>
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
                  <b>信封紙質</b>
                  <div
                    className="swatches papers"
                    role="radiogroup"
                    aria-label="信封"
                  >
                    {papersFirst.map((i) => (
                      <button
                        type="button"
                        role="radio"
                        aria-checked={(d.envelope ?? 3) === i}
                        aria-label={envelopes[i]}
                        title={envelopes[i]}
                        key={i}
                        onClick={() => design({ ...d, envelope: i })}
                      >
                        <i
                          style={{
                            backgroundImage: `url(${paperTextures[i]})`,
                          }}
                        />
                        <small>{envelopes[i]}</small>
                      </button>
                    ))}
                  </div>
                  <b>郵戳</b>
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
                  上一步
                </Button>
              )}
              <Button kind="primary" click={() => goto(at === 0 ? 0.5 : 1)}>
                下一步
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
                  {to && <p className="dear">Dear {to}</p>}
                  <textarea
                    aria-label="內容"
                    maxLength={800}
                    placeholder="想說的話…"
                    value={v.body}
                    onChange={(e) => set({ ...v, body: e.target.value })}
                  />
                  <label className="sign">
                    <input
                      aria-label="署名"
                      maxLength={30}
                      placeholder="署名"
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
              上一步
            </Button>
            <Button
              kind="primary"
              disabled={!ok}
              click={() => {
                if (v.body.split("\n").length > 101)
                  throw Error("最多可換行 100 次");
                set({ ...v, body: v.body.trim(), signed: v.signed.trim() });
                goto(2);
              }}
            >
              預覽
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
              finish(await mail("send", { ...v, slug, parent }));
              // A mailbox without a name takes its first signature.
              if (!home.box.name) {
                const name = v.signed.slice(0, 30);
                await mail("save", { ...home.box, name });
                home.box.name = name;
              }
              scrollTo(0, 0);
            }}
          >
            {to ? "確認投遞" : "取得連結"}
            <Send />
          </Button>
          <div className="row">
            <Button kind="ghost" click={() => goto(1)}>
              繼續編輯
            </Button>
            <Button kind="ghost" click={() => replay(run + 1)}>
              再看一次
            </Button>
          </div>
        </>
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
  if (!opened)
    return (
      <div className="closed">
        <Title eyebrow={"From " + card.signed}>有一封給你的信</Title>
        <div className="float">
          <Art card={card} env />
        </div>
        <Button
          kind="primary"
          click={async () => {
            if (route === "c") change(await mail<Card>("open", { token: key }));
            else await mail("read", { id: key });
            set(true);
          }}
        >
          拆信
          <MailOpen />
        </Button>
      </div>
    );
  return (
    <div className="opened">
      <Back
        to={out ? "/mail/out" : "/desk"}
        text={out ? "寄出的信" : "回到書桌"}
        bare
      />
      <Unseal v={card} id="card" />
      {!out && !card.mine && (
        <Button kind="primary" click={() => go("/reply/" + card.id)}>
          回信給 {card.signed}
          <Reply />
        </Button>
      )}
      <Button kind="ghost" click={() => download("card")}>
        下載卡片
        <Download />
      </Button>
      {out && card.token && (
        <section className="panel">
          <h2>私人連結</h2>
          <Share path={"/c/" + card.token} />
          <Button
            kind="ghost danger"
            click={async () => {
              if (confirm("撤銷後，已收藏或下載的副本仍會保留。")) {
                await mail("revoke", { id: key });
                location.reload();
              }
            }}
          >
            撤銷連結
          </Button>
        </section>
      )}
      {!out && (
        <div className="links">
          <a className="link" href="/settings">
            連結帳號
          </a>
          {!card.mine &&
            ["report", "block"].map((op) => (
              <button
                type="button"
                className="link quiet"
                key={op}
                onClick={async () => {
                  if (!confirm("確定執行？")) return;
                  try {
                    await mail(op, { id: card.id });
                    alert("已完成");
                  } catch (e) {
                    alert((e as Error).message);
                  }
                }}
              >
                {op === "report" ? "檢舉" : "封鎖寄件人"}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
