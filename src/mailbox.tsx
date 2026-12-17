import { useEffect, useState, type CSSProperties } from "react";
import { PenLine, Link2, Check, X } from "lucide-react";
import { client, mail, type Home, type Box, type Card } from "./api";
import { google, GoogleMark, returned } from "./google";
import { Art } from "./art";
import { go, date, copy, ask } from "./ui";
import { t, lang } from "./i18n";
// The desk: letters received, dropped in a loose pile.
export function Mailroom({ home, guest }: { home: Home; guest: boolean }) {
  const { inbox } = home;
  const [all, expand] = useState(false);
  const list = inbox;
  useEffect(() => {
    if (!home.box.name) welcome(home.box);
  }, [home.box]);
  // A Google link that came back failed is explained here, on the desk.
  const [failed, clear] = useState(returned);
  const [hint, show] = useState(
    guest && inbox.length >= 3 && !localStorage.getItem("dismiss"),
  );
  const write = (
    <div className="write-bar">
      <button type="button" className="primary" onClick={() => go("/write")}>
        {t("寫信")}
        <PenLine />
      </button>
    </div>
  );
  const label = (c: Card) => c.signed;
  return (
    <section className="desk">
      {failed && (
        <div className="notice" role="alert">
          <span>{failed}</span>
          <button
            type="button"
            aria-label={t("關閉提醒")}
            onClick={() => clear("")}
          >
            <X />
          </button>
        </div>
      )}
      {hint && (
        <div className="notice">
          <a href="/settings">{t("已有三封信，連結 Google 保存它們")}</a>
          <button
            type="button"
            aria-label={t("關閉提醒")}
            onClick={() => {
              localStorage.setItem("dismiss", "1");
              show(false);
            }}
          >
            <X />
          </button>
        </div>
      )}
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
      ) : all ? (
        <div className="spread">
          {list.map((c, i) => (
            <a
              className={"letter" + (c.opened ? "" : " unread")}
              key={c.id}
              href={"/read/" + c.id}
              style={{ rotate: tilt(i) + "deg" }}
            >
              <Art card={c} env res={1} />
              <span>
                {label(c)}
                <small>{date(c.sent)}</small>
              </span>
            </a>
          ))}
        </div>
      ) : (
        <div className="pile">
          {list.slice(0, scatter.length).map((c, i) => {
            const [x, y, r] = scatter[i];
            return (
              <a
                className={"letter" + (c.opened ? "" : " unread")}
                key={c.id}
                href={"/read/" + c.id}
                aria-label={label(c) + "，" + date(c.sent)}
                style={
                  {
                    "--x": x + "%",
                    "--y": y + "%",
                    "--r": r + "deg",
                    zIndex: scatter.length - i,
                    animationDelay: i * 0.06 + "s",
                  } as CSSProperties
                }
              >
                <Art card={c} env res={1} />
                <span className="tag">
                  {label(c)} · {date(c.sent)}
                </span>
              </a>
            );
          })}
        </div>
      )}
      {list.length > scatter.length && (
        <div className="desk-foot">
          <button type="button" className="link" onClick={() => expand(!all)}>
            {all ? t("收回桌上") : t("攤開全部 {n} 封", { n: list.length })}
          </button>
        </div>
      )}
      {write}
    </section>
  );
}
// Where each letter lands on the desk: x, y offsets (% of card) and tilt.
const scatter = [
  [0, 0, -5],
  [-8, -38, 9],
  [9, 40, -11],
  [-12, 30, 6],
  [12, -30, -8],
  [-4, -62, 3],
  [5, 64, -3],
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
// Someone who came straight to the site, not through a friend's link or a
// card, has no name yet: writing it is the whole sign-up.
let welcomed = false;
async function welcome(box: Box) {
  if (welcomed) return;
  welcomed = true;
  const name = await ask({
    hint: t("朋友寫卡片給你時，會看到這個名字。"),
    placeholder: t("名字（暱稱）"),
    ok: t("開始"),
    cancel: false,
    // With a name, Google can keep this mailbox for other devices too; it
    // stays optional. Someone who has one already signs in with Google.
    alt: {
      kind: "google",
      label: (
        <>
          <GoogleMark />
          {t("透過 Google 繼續")}
        </>
      ),
      pick: async (name: string) => {
        if (client)
          await keep(box, { name: name.slice(0, 30), published: true });
        await google(true, "/desk");
      },
    },
    aside: { text: t("已有帳號？登入"), run: () => google(false) },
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
// Copies the link that opens a card addressed to you; sits left of the menu.
// Share the mailbox: name it if it has no name yet, then copy its /u link.
function useShare(box: Box) {
  const [copied, mark] = useState(false);
  const share = async () => {
    if (!box.published && !(box.name ? await publish(box) : await rename(box)))
      return;
    mark(await copy(location.origin + "/u/" + box.slug));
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
