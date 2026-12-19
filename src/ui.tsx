import { useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Send, Copy, ArrowLeft, Check } from "lucide-react";
import { type Design } from "./api";
import { t, locale } from "./i18n";
import merry from "./assets/logo-merry.png";
import me from "./assets/logo-me.png";
export let [, route = "desk", key] = location.pathname.split("/");
// Switch pages without reloading, so the tab bar stays put.
export function parse() {
  [, route = "desk", key] = location.pathname.split("/");
}
// Moving within the app switches the view in place: no reload, so no blank
// page or flash between screens. Links from outside (/u, /c) and other
// sites still load in full, since those pages fetch their own data first.
const whole = (path: string) => /^\/(u|c)\//.test(path);
// Each history entry the app opens itself is marked, so the back arrow
// steps back only onto a page of the app, never onto Google's sign-in or
// another site that came before.
const leaving = () => sessionStorage.setItem("fromApp", "1");
if (sessionStorage.getItem("fromApp")) {
  sessionStorage.removeItem("fromApp");
  history.replaceState({ ...history.state, fromApp: true }, "");
}
// Whether the app is on screen to draw a new view. Until it is (or when it
// could not start, as on the "can't open" page of an expired link), a move
// loads the page in full instead of only changing the address.
let live = false;
export const started = () => {
  live = true;
};
export function go(url: string) {
  const u = new URL(url, location.href);
  if (u.origin !== location.origin || !live) return location.assign(url);
  if (whole(u.pathname)) {
    leaving();
    return location.assign(url);
  }
  history.pushState({ fromApp: true }, "", u.pathname + u.search + u.hash);
  view();
  scrollTo(0, 0);
}
// Re-read the address and tell the app to draw the new view.
function view() {
  parse();
  dispatchEvent(new Event("nav"));
}
addEventListener("popstate", view);
// Plain links inside the app take the same in-place route.
document.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey)
    return;
  const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement;
  if (!a || a.target || a.hasAttribute("download")) return;
  const u = new URL(a.href);
  if (u.origin !== location.origin || !live) return;
  if (whole(u.pathname)) return leaving();
  e.preventDefault();
  go(u.href);
});
export const date = (s: string) =>
  new Date(s).toLocaleDateString(locale(), { month: "short", day: "numeric" });
export function Button({
  children,
  click,
  kind = "",
  disabled = false,
  label,
}: {
  children: ReactNode;
  click: () => unknown;
  kind?: string;
  disabled?: boolean;
  label?: string;
}) {
  const [busy, set] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled || busy}
      aria-busy={busy}
      className={`action ${kind}`}
      onClick={async () => {
        set(true);
        try {
          await click();
        } catch (e) {
          await say(t((e as Error).message));
        } finally {
          set(false);
        }
      }}
    >
      {busy ? <span className="spinner" aria-label={t("處理中")} /> : children}
    </button>
  );
}
// Colours shown beside each option, matching the canvas artwork.
const swatches: Record<string, string[]> = {
  paint: ["#c44330", "#204d45", "#f0daa8", "#547a9a"],
  scene: ["#91b478", "#e9f3f6", "#26385c", "#f5dfbf"],
  envelope: ["#fbf8f3", "#e8bd85", "#f6ecd0", "#f6efe2"],
  paper: ["#fff9e7", "#f3dfbe", "#fffdf6", "#ffffff"],
  ink: ["#204d45", "#343544", "#913a35", "#31548b"],
  seal: ["#c44330", "#204d45", "#ae7e42"],
  stamp: ["#c44330", "#204d45", "#294669"],
};
export function options(
  design: Design,
  set: (d: Design) => void,
  fields: Record<string, string>,
) {
  return Object.entries(fields).map(([k, line]) => {
    const [name, ...items] = line.split(" ");
    return (
      <section className="option" key={k}>
        <b>{name}</b>
        <div className="choices" role="radiogroup" aria-label={name}>
          {items.map((v, i) => {
            const on = (design[k] ?? 0) === i;
            const dot = swatches[k]?.[i];
            return (
              <button
                type="button"
                role="radio"
                aria-checked={on}
                key={v}
                className={on ? "chip on" : "chip"}
                onClick={() => set({ ...design, [k]: i })}
              >
                {dot && <i style={{ background: dot }} />}
                {v}
              </button>
            );
          })}
        </div>
      </section>
    );
  });
}
export async function copy(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    await say(t("請複製連結"), { field: url, ok: t("完成") });
    return false;
  }
}
// Opens the system share sheet (AirDrop, Messages, LINE…) where there is
// one; elsewhere copies the link. True only when the link was copied, so
// the caller can say so; a share sheet the person closes does nothing.
export async function shareLink(url: string) {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: "MerryMe", url });
      return false;
    } catch (e) {
      if ((e as Error).name === "AbortError") return false;
    }
  }
  return copy(url);
}
export function Share({ path }: { path: string }) {
  const url = location.origin + path;
  const [copied, set] = useState(false);
  return (
    <div className="share">
      <input
        aria-label={t("分享網址")}
        readOnly
        value={url}
        onFocus={(e) => e.target.select()}
      />
      <div className="row">
        <Button click={async () => set(await copy(url))}>
          {copied ? t("已複製") : t("複製連結")}
          {copied ? <Check /> : <Copy />}
        </Button>
        {typeof navigator.share === "function" && (
          <Button kind="primary" click={() => shareLink(url)}>
            {t("分享")}
            <Send />
          </Button>
        )}
      </div>
    </div>
  );
}
// Goes back to the previous page of the app; falls back to `to` when this
// page was opened directly or after another site (such as Google's).
export function Back({ to = "/desk", text = "返回", bare = false }) {
  return (
    <a
      className={"back" + (bare ? " bare" : "")}
      href={to}
      aria-label={bare ? t(text) : undefined}
      onClick={(e) => {
        if (!history.state?.fromApp) return;
        e.preventDefault();
        history.back();
      }}
    >
      <ArrowLeft />
      {!bare && t(text)}
    </a>
  );
}
// Lucide's house, but the base line stops at the door, so the door stands
// open at the bottom like a ㄇ.
export function House() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="lucide lucide-house"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2h-4v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
    </svg>
  );
}
// A page may ask one thing before the way home is taken (the editor offers
// notices after a first card). It answers where to go instead, if anywhere.
let beforeHome: (() => Promise<string | void>) | null = null;
export const onHome = (ask: typeof beforeHome) => {
  beforeHome = ask;
};
export async function goHome() {
  const ask = beforeHome;
  beforeHome = null;
  go((ask && (await ask())) || "/desk");
}
// Straight to the desk, whatever came before: a house, not an arrow, so it
// is never mistaken for a step back.
export function HomeLink({ text = "回到主頁", bare = false }) {
  return (
    <a
      className={"back" + (bare ? " bare" : "")}
      href="/desk"
      aria-label={bare ? t(text) : undefined}
      onClick={(e) => {
        if (!beforeHome) return;
        e.preventDefault();
        goHome();
      }}
    >
      <House />
      {!bare && t(text)}
    </a>
  );
}
export function Title({
  eyebrow,
  children,
}: {
  eyebrow?: string;
  children: ReactNode;
}) {
  return (
    <div className="title">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1>{children}</h1>
    </div>
  );
}

// The app's own stand-in for alert() and confirm(): a short message in the
// same dialog as ask(). With cancel, resolves true only for the OK button;
// field shows a read-only line to copy, such as a link. cancel may name its
// button; check adds a box (such as "don't ask again") reported to checked.
type SayOptions = {
  ok?: string;
  cancel?: boolean | string;
  field?: string;
  check?: string;
  checked?: (on: boolean) => void;
};
export function say(message: string, o: SayOptions = {}): Promise<boolean> {
  return new Promise((done) => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const end = (yes: boolean) => {
      root.unmount();
      host.remove();
      done(yes);
    };
    root.render(<Say message={message} {...o} end={end} />);
  });
}
function Say({
  message,
  ok = t("知道了"),
  cancel,
  field,
  check,
  checked,
  end,
}: SayOptions & {
  message: string;
  end: (yes: boolean) => void;
}) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    box.current!.showModal();
  }, []);
  return (
    <dialog
      ref={box}
      className="ask"
      aria-label={message}
      onCancel={(e) => {
        e.preventDefault();
        end(false);
      }}
      onClick={(e) => e.target === box.current && end(false)}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          end(true);
        }}
      >
        <p className="lead">{message}</p>
        {field && (
          <input
            readOnly
            value={field}
            aria-label={message}
            onFocus={(e) => e.target.select()}
          />
        )}
        {check && (
          <label className="ask-check">
            <input
              type="checkbox"
              onChange={(e) => checked?.(e.target.checked)}
            />
            {check}
          </label>
        )}
        <div className="row">
          {cancel && (
            <button
              type="button"
              className="ask-cancel"
              onClick={() => end(false)}
            >
              {typeof cancel === "string" ? cancel : t("取消")}
            </button>
          )}
          <button type="submit" className="ask-ok" autoFocus>
            {ok}
          </button>
        </div>
      </form>
    </dialog>
  );
}
// Asks for one line of text in the app's own dialog (not the browser's
// prompt). Resolves to the trimmed text, or null when dismissed.
export function ask(o: AskOptions): Promise<string | null> {
  return new Promise((done) => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const end = (text: string | null) => {
      root.unmount();
      host.remove();
      done(text);
    };
    root.render(<Ask {...o} end={end} />);
  });
}
type AskOptions = {
  // Without a title, the hint leads the dialog on its own.
  title?: string;
  hint?: string;
  value?: string;
  placeholder?: string;
  ok?: string;
  max?: number;
  // false: the question must be answered (no cancel, no Esc, no backdrop).
  cancel?: false;
  // A second way to answer, below the main button: it also needs the text,
  // and does its own work with it (such as going on to Google).
  alt?: {
    label: ReactNode;
    kind?: string;
    pick: (text: string) => unknown;
    // Above the main button instead of below it.
    first?: boolean;
  };
  // A small line under the buttons, such as what signing in is for.
  note?: string;
  // A quiet way out below the buttons, such as signing in instead: either a
  // page to go to, or something to do in place of answering.
  aside?: { text: string; href?: string; run?: () => unknown };
};
function Ask({
  title,
  hint,
  value = "",
  placeholder,
  ok = t("確定"),
  max = 30,
  cancel,
  alt,
  note,
  aside,
  end,
}: AskOptions & { end: (text: string | null) => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [text, set] = useState(value);
  const [busy, wait] = useState(false);
  // Runs work that leaves the page; on failure the dialog stays to retry.
  const run = async (work: () => unknown) => {
    wait(true);
    try {
      await work();
    } catch (e) {
      await say(t((e as Error).message));
    } finally {
      wait(false);
    }
  };
  const other = alt && (
    <button
      type="button"
      className={"action ask-alt " + (alt.kind ?? "")}
      disabled={!text.trim() || busy}
      onClick={() => run(() => alt.pick(text.trim()))}
    >
      {alt.label}
    </button>
  );
  useEffect(() => {
    box.current!.showModal();
    // An empty field waits for a tap, so its hint shows until then; one
    // that holds a value is ready to edit at once.
    if (!value) (document.activeElement as HTMLElement | null)?.blur();
  }, []);
  return (
    <dialog
      ref={box}
      className="ask"
      aria-label={title ?? hint}
      onCancel={(e) => {
        e.preventDefault();
        if (cancel !== false) end(null);
      }}
      // A tap on the dimmed backdrop lands on the dialog itself.
      onClick={(e) => cancel !== false && e.target === box.current && end(null)}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) end(text.trim());
        }}
      >
        {title && <h2>{title}</h2>}
        {hint && !title && <p className="lead">{hint}</p>}
        <input
          autoFocus={!!value}
          aria-label={title ?? placeholder ?? hint}
          value={text}
          maxLength={max}
          placeholder={placeholder}
          enterKeyHint="done"
          onChange={(e) => set(e.target.value)}
        />
        {/* Under a title, the hint sits below the field, in the same small
            type as the note under the buttons. */}
        {hint && title && <p className="ask-note">{hint}</p>}
        {alt?.first && other}
        <div className={"row" + (alt?.first ? " after" : "")}>
          {cancel !== false && (
            <button
              type="button"
              className="ask-cancel"
              onClick={() => end(null)}
            >
              {t("取消")}
            </button>
          )}
          <button type="submit" className="ask-ok" disabled={!text.trim()}>
            {ok}
          </button>
        </div>
        {alt && !alt.first && other}
        {note && <p className="ask-note">{note}</p>}
        {aside && (
          <a
            className="ask-aside"
            href={aside.href ?? "#"}
            aria-disabled={busy}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (busy) return;
              if (aside.run) return run(aside.run);
              end(null);
              if (aside.href) go(aside.href);
            }}
          >
            {aside.text}
          </a>
        )}
      </form>
    </dialog>
  );
}
// The MerryMe wordmark: the hand-drawn Merry and the serif Me, as pictures
// sized by the line they sit in (see .mark in the stylesheet).
export function Wordmark() {
  return (
    <span className="mark">
      <img src={merry} alt="Merry" draggable={false} />
      <img src={me} alt="Me" draggable={false} />
    </span>
  );
}
