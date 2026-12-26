import { useLayoutEffect, useRef, useState } from "react";
import type { Box, Letter } from "./api";
import { t } from "./i18n";
import tree from "./assets/cover-tree.jpg";
import dog from "./assets/cover-dog.jpg";
import cat from "./assets/cover-cat.jpg";
import gingerbread from "./assets/cover-gingerbread.jpg";
import nutcracker from "./assets/cover-nutcracker.jpg";
import snowman from "./assets/cover-snowman.jpg";
import santa from "./assets/cover-santa.jpg";
import paintedTree from "./assets/cover-painted-tree.jpg";
import plain from "./assets/paper-plain.jpg";
import kraft from "./assets/paper-kraft.jpg";
import laid from "./assets/paper-laid.jpg";
import cotton from "./assets/paper-cotton.jpg";
import letterKraft from "./assets/letter-kraft.jpg";
import plainFlap from "./assets/flap-plain.jpg";
import kraftFlap from "./assets/flap-kraft.jpg";
import laidFlap from "./assets/flap-laid.jpg";
import cottonFlap from "./assets/flap-cotton.jpg";
type C = CanvasRenderingContext2D;
function brush(c: C) {
  const fill = (color: string) => {
    c.fillStyle = color;
    c.fill();
  };
  function rect(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    r: number | number[] = 0,
  ) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    fill(color);
  }
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    a = 0,
  ) {
    c.beginPath();
    c.ellipse(x, y, w, h, a, 0, Math.PI * 2);
    fill(color);
  }
  function path(s: string, color: string, line = 0) {
    const p = new Path2D(s);
    if (line) {
      c.strokeStyle = color;
      c.lineWidth = line;
      c.stroke(p);
    } else {
      c.fillStyle = color;
      c.fill(p);
    }
  }
  function label(
    s: string,
    x: number,
    y: number,
    size: number,
    color: string,
    width = 480,
    font = "serif",
  ) {
    c.fillStyle = color;
    c.textAlign = "center";
    c.font = "bold " + size + "px " + font;
    c.fillText(s, x, y, width);
  }
  return { rect, oval, path, label };
}
const cream = "#fff9e7",
  red = "#c44330",
  green = "#204d45";
// Hand-drawn cover artwork; older letters with retired covers fall back to the first.
const load = (src: string) => {
  const img = new Image();
  img.src = src;
  return img;
};
// Ten at most: the database takes a design value as one digit.
const coverArt = [
  tree,
  dog,
  cat,
  gingerbread,
  nutcracker,
  snowman,
  santa,
  paintedTree,
].map(load);
// Envelope papers: plain, kraft, laid, cotton. Colours stand in until loaded.
// The editor's sheet width the letter page is laid out against.
// Envelopes are paper: every corner, the flap's point included, softened a
// little. soft() turns a polygon (600-wide card units) into one whose
// corners are eased by the given radii, as a canvas path or a CSS polygon().
export const ENV_R = 8; // the envelope's own corners
export const TIP_R = 16; // the flap's point
type Pt = [number, number];
function eased(pts: Pt[], radii: number[], closed = true) {
  const out: { at: Pt; ctl?: Pt; end?: Pt }[] = [];
  pts.forEach((p, i) => {
    const r = radii[i] ?? 0;
    const a = pts[(i - 1 + pts.length) % pts.length];
    const b = pts[(i + 1) % pts.length];
    if (!r || (!closed && (i === 0 || i === pts.length - 1))) {
      out.push({ at: p });
      return;
    }
    const u = (q: Pt): Pt => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
    };
    const [u1, u2] = [u(a), u(b)];
    const half = Math.acos(u1[0] * u2[0] + u1[1] * u2[1]) / 2;
    const d = r / Math.tan(half);
    out.push({
      at: [p[0] + u1[0] * d, p[1] + u1[1] * d],
      ctl: p,
      end: [p[0] + u2[0] * d, p[1] + u2[1] * d],
    });
  });
  return out;
}
export function soft(pts: Pt[], radii: number[], closed = true) {
  const path = new Path2D();
  eased(pts, radii, closed).forEach(({ at, ctl, end }, i) => {
    if (i) path.lineTo(...at);
    else path.moveTo(...at);
    if (ctl && end) path.quadraticCurveTo(...ctl, ...end);
  });
  if (closed) path.closePath();
  return path;
}
// The same shape as a CSS polygon() over a box w x h units.
export function softPolygon(pts: Pt[], radii: number[], w: number, h: number) {
  const list: Pt[] = [];
  for (const { at, ctl, end } of eased(pts, radii)) {
    if (!ctl || !end) {
      list.push(at);
      continue;
    }
    for (let k = 0; k <= 6; k++) {
      const t = k / 6;
      const m = (i: 0 | 1) =>
        (1 - t) ** 2 * at[i] + 2 * (1 - t) * t * ctl[i] + t ** 2 * end[i];
      list.push([m(0), m(1)]);
    }
  }
  const pc = (v: number, of: number) => +((v / of) * 100).toFixed(2) + "%";
  return `polygon(${list.map(([x, y]) => pc(x, w) + " " + pc(y, h)).join(", ")})`;
}
export const PAGE_WIDTH = 350;
export const paperTextures = [plain, kraft, laid, cotton];
const paperArt = paperTextures.map(load);
// Writing paper: same sheets, except a smoother kraft made for letters.
export const letterTextures = [plain, letterKraft, laid, cotton];
const letterArt = letterTextures.map((src, i) =>
  src === paperTextures[i] ? paperArt[i] : load(src),
);
// The top flap is cut from a separate sheet of the same paper.
const flapArt = [plainFlap, kraftFlap, laidFlap, cottonFlap].map(load);
const paperColors = ["#fbf8f3", "#e8bd85", "#f6ecd0", "#f6efe2"];

function landscape(c: C, b: Box, bare = false) {
  const { shape = 0, scene = 0, paint = 0, charm = 0 } = b.design;
  const { oval } = brush(c);
  if (!bare) scenery(c, scene);
  else backdrop(c, scene);
  post(c, b, shape, paint, charm);
  if (bare) foreground(c, scene);
  if (scene === 1 && !bare)
    for (let i = 0; i < 64; i++)
      oval((i * 97) % 600, (i * 71) % 320, 2, 2, "white");
}
// The chosen scene, drawn compactly around a mailbox shown on its own.
function backdrop(c: C, scene: number) {
  const { oval, label, path } = brush(c);
  if (scene === 3) {
    oval(300, 150, 118, 118, "#f7c58a55");
    oval(300, 150, 86, 86, "#f3a86a66");
    for (const [x, y] of [
      [196, 92],
      [214, 78],
      [398, 70],
    ]) {
      c.save();
      c.translate(x, y);
      path("M-7 0Q-2 0 0 4Q2 0 7 0", "#8a5a3c", 1.6);
      c.restore();
    }
  }
  if (scene === 2) {
    oval(196, 70, 20, 20, "#f4e3b0");
    c.save();
    c.globalCompositeOperation = "destination-out";
    oval(206, 64, 17, 17, "#000");
    c.restore();
    for (const [x, y, z] of [
      [172, 128, 14],
      [420, 60, 18],
      [436, 150, 11],
      [236, 42, 10],
      [384, 112, 9],
      [168, 210, 9],
    ])
      label("✦", x, y, z, "#d9b45a");
  }
  const ground = ["#9cbf84", "#ffffff", "#4f6b6b", "#e7c398"][scene];
  const rim = ["#7fa46a", "#d5e3ea", "#3b5455", "#d3a877"][scene];
  oval(300, 302, 148, 14, rim);
  oval(300, 299, 145, 12, ground);
  oval(300, 300, 108, 9, "#1a120c22");
  if (scene === 0)
    for (const x of [172, 196, 404, 428, 214, 386]) {
      oval(x, 296, 2, 7, "#507753", -0.4);
      for (let j = 0; j < 5; j++)
        oval(
          x + 4 * Math.cos(j * 1.26),
          288 + 4 * Math.sin(j * 1.26),
          3.4,
          3.4,
          x % 3 ? "#fff9e7" : "#ffb195",
        );
      oval(x, 288, 2.4, 2.4, "#efa633");
    }
}
function foreground(c: C, scene: number) {
  const { oval } = brush(c);
  if (scene === 1)
    for (let i = 0; i < 34; i++)
      oval(
        160 + ((i * 83) % 280),
        30 + ((i * 47) % 250),
        i % 3 ? 2.4 : 3.6,
        i % 3 ? 2.4 : 3.6,
        "#b9cfdc",
      );
}
function scenery(c: C, scene: number) {
  const { rect, oval, path, label } = brush(c);
  const sky = ["#b9dfea", "#cddfe9", "#26385c", "#f5dfbf"][scene];
  const field = ["#91b478", "#fff", "#466364", "#e5be90"][scene];
  rect(0, 0, 600, 330, sky);
  oval(465, 77, 40, 40, scene === 2 ? cream : "#ffe6a1");
  for (const [x, y] of [
    [76, 65],
    [376, 113],
    [516, 55],
    [112, 151],
  ]) {
    if (scene === 2) {
      label("✦", x, y, 20, cream);
      continue;
    }
    rect(x - 58, y, 121, 16, "#fffbed", 9);
    oval(x - 23, y, 19, 16, "#fffbed");
    oval(x + 6, y, 26, 26, "#fffbed");
  }
  for (const x of [150, 404, 434]) {
    c.save();
    c.translate(x, x === 404 ? 53 : 38);
    path("M-10 0Q-3 0 0 6Q3 0 10 0", green, 2);
    c.restore();
  }
  oval(62, 309, 305, 125, scene === 1 ? "#e9f3f6" : "#789d83");
  oval(535, 308, 300, 134, field);
  for (const x of [32, 66, 95, 486, 535, 563]) {
    const y = 235 - (x % 27);
    rect(x, y - 49, 5, 65, "#694831");
    oval(x, y - 60, 19, x % 2 ? 45 : 32, x % 2 ? "#497666" : "#325f52");
  }
  oval(280, 345, 465, 120, field);
  oval(298, 301, 103, 11, "#223d382c");
  flowers(c);
}
function flowers(c: C) {
  const { oval } = brush(c);
  for (let i = 0; i < 46; i++) {
    const x = (i * 137) % 600,
      y = 248 + ((i * 37) % 80);
    if (x > 214 && x < 383) continue;
    oval(x, y, 2, 8, "#507753", -0.45);
    if (i % 3 === 0) {
      for (let j = 0; j < 5; j++)
        oval(
          x + 5 * Math.cos(j * 1.26),
          y - 9 + 5 * Math.sin(j * 1.26),
          4,
          4,
          i % 2 ? cream : "#ffb195",
        );
      oval(x, y - 9, 3, 3, "#efa633");
    }
  }
}
function post(c: C, b: Box, shape: number, paint: number, charm: number) {
  const { rect, oval, path, label } = brush(c);
  const color = [red, green, "#f0daa8", "#547a9a"][paint];
  const dark = ["#882d25", "#133932", "#ac8054", "#35506d"][paint];
  const text = paint === 2 ? green : cream;
  rect(286, 190, 32, 112, "#946241", 4);
  rect(286, 204, 19, 98, "#c49062", 3);
  rect(214, 207, 175, 14, "#764532", 5);
  if (shape === 0) {
    rect(195, 66, 214, 143, dark, [63, 65, 6, 6]);
    rect(195, 66, 130, 143, color, [65, 65, 5, 5]);
    rect(202, 74, 116, 129, dark, [58, 58, 6, 6]);
    rect(205, 77, 110, 123, color, [55, 55, 4, 4]);
    rect(349, 48, 8, 103, "#efc780", 3);
    rect(349, 46, 51, 29, "#ed6943", 4);
    oval(353, 147, 11, 11, "#ffd78c");
  } else if (shape === 1) {
    rect(236, 64, 128, 233, color, 14);
    rect(225, 272, 150, 28, dark, 5);
    oval(300, 69, 77, 26, color);
    rect(218, 65, 164, 14, dark, 6);
  } else {
    rect(209, 97, 182, 113, color, 6);
    path("M185 109L300 32L415 109Z", dark);
    path("M183 109L300 30L417 109", "#784934", 10);
  }
  const x = shape === 0 ? 260 : 300;
  rect(x - 47, 117, 94, 13, "#402d26", 5);
  rect(x - 47, 114, 94, 5, "#ffda99", 2);
  label("POST", x, 161, 21, text);
  label(b.name || "MerryMe", x, 185, 15, text, 95);
  if (charm !== 3) label(["♥", "✿", "★"][charm], x, 106, 25, "#ffdf90");
}
// Wrap like the textarea: Latin words stay whole, CJK breaks between
// characters, and a word wider than the line breaks where it must.
function wrap(
  c: C,
  s: string,
  width: number,
  measure = (t: string) => c.measureText(t).width,
) {
  const out: string[] = [];
  const cjk = /[\u3000-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/;
  const close = /^[，。、！？：；」』）】〉》…,.!?:;)\]]+$/;
  const words = (line: string) =>
    Intl.Segmenter
      ? Array.from(
          new Intl.Segmenter(undefined, { granularity: "word" }).segment(line),
          (v) => v.segment,
        ).flatMap((w) => (cjk.test(w) ? Array.from(w) : [w]))
      : Array.from(line);
  for (const line of s.split("\n")) {
    let row = "";
    for (const word of words(line)) {
      if (measure(row + word) <= width) {
        row += word;
        continue;
      }
      // Closing punctuation never starts a line: like the editor's
      // textarea, take the character before it down too.
      const chars = Array.from(row);
      if (close.test(word) && chars.length > 1 && !close.test(chars.at(-1)!)) {
        out.push(chars.slice(0, -1).join(""));
        row = chars.at(-1) + word;
        continue;
      }
      if (row.trim()) out.push(row);
      row = "";
      for (const ch of Array.from(word.trimStart())) {
        if (row && measure(row + ch) > width) {
          out.push(row);
          row = "";
        }
        row += ch;
      }
    }
    out.push(row);
  }
  return out;
}
// Fetches the font pieces a card's words need (nothing for the system sans).
// Pieces already fetched come from the browser's cache; ones cut off when
// the page was left are simply asked for again. Settles after at most
// `wait` ms, so a slow network never holds a card shut for long.
export function cardFonts(card: Letter, wait = 4000) {
  const font = card.design.font ?? 0;
  const text = (card.body ?? "") + (card.signed ?? "");
  if (font === 1 || !text) return Promise.resolve();
  const spec = "31px " + cardFont(font);
  // Before checking: a failed piece counts as "done" to check().
  revive();
  if (document.fonts.check(spec, text)) return Promise.resolve();
  return Promise.race([
    document.fonts.load(spec, text).then(
      () => {},
      () => {},
    ),
    new Promise<void>((done) => setTimeout(done, wait)),
  ]);
}
// A font piece whose download failed (the network dropped, the page was
// backgrounded) stays failed for the life of the page: the browser never
// asks for it again. Add a fresh copy of each such piece, from the same
// @font-face rule, so the next load fetches it once more.
const hands = /Noto Serif TC|LXGW WenKai TC/;
const flat = (s: string) => s.replace(/["'\s]/g, "").toLowerCase();
const replaced = new WeakSet<FontFace>();
function revive() {
  const dead = [...document.fonts].filter(
    (f) => f.status === "error" && hands.test(f.family) && !replaced.has(f),
  );
  if (!dead.length) return;
  const rules: CSSFontFaceRule[] = [];
  for (const sheet of document.styleSheets) {
    try {
      for (const r of sheet.cssRules)
        if (r instanceof CSSFontFaceRule) rules.push(r);
    } catch {
      // A sheet from another origin cannot be read; ours always can.
    }
  }
  for (const f of dead) {
    const rule = rules.find(
      (r) =>
        flat(r.style.getPropertyValue("font-family")) === flat(f.family) &&
        flat(r.style.getPropertyValue("unicode-range")) ===
          flat(f.unicodeRange),
    );
    if (!rule) continue;
    const fresh = new FontFace(f.family, rule.style.getPropertyValue("src"), {
      unicodeRange: f.unicodeRange,
      weight: f.weight,
      style: f.style,
      display: "swap",
    });
    // A copy we added can go; a rule's own face cannot, so never redo it.
    if (!document.fonts.delete(f)) replaced.add(f);
    document.fonts.add(fresh);
  }
}
// The CSS font stack for a card's font choice (see --card-serif, --card-kai).
function cardFont(font: number) {
  const css = getComputedStyle(document.documentElement);
  const name = ["--card-serif", "--sans", "--card-kai"][font] ?? "--sans";
  return css.getPropertyValue(name).trim() || "sans-serif";
}
function letter(c: C, l: Letter, env: boolean, open = false, read = false) {
  const { rect, path } = brush(c);
  const { envelope = 3, mark = 3, font = 0, ink = 1, paper = 0 } = l.design;
  if (env) {
    const tex = paperArt[envelope] ?? paperArt[0];
    const sheet = flapArt[envelope] ?? flapArt[0];
    // A card already read sits in its envelope with the flap folded back up.
    if (read) {
      opened(c, tex, sheet, l);
      return;
    }
    let fill: string | CanvasPattern = paperColors[envelope] ?? paperColors[0];
    c.save();
    c.clip(
      soft(
        [
          [0, 0],
          [600, 0],
          [600, 360],
          [0, 360],
        ],
        [ENV_R, ENV_R, ENV_R, ENV_R],
      ),
    );
    if (tex.naturalWidth) {
      const w = tex.naturalWidth;
      c.drawImage(tex, 0, 0, w, w * 0.6, 0, 0, 600, 360);
    } else rect(0, 0, 600, 360, fill);
    const top = sheet.naturalWidth ? sheet : tex;
    if (top.naturalWidth) {
      // A texture that is still decoding gives no pattern; keep the flat color.
      const pat = c.createPattern(top, "no-repeat");
      if (pat) {
        pat.setTransform(new DOMMatrix().scale(600 / top.naturalWidth));
        fill = pat;
      }
    }
    // Side folds, then the top flap lying over them with a soft shadow.
    path("M0 360L216 164M600 360L384 164", "#5b3d2230", 1.5);
    // An opened envelope's pocket: the flap is drawn separately.
    if (open) {
      postmark(c, mark, (l as Letter & { sent?: string }).sent);
      c.restore();
      return;
    }
    const flap = soft(FLAP, [0, TIP_R, 0]);
    c.save();
    c.shadowColor = "rgba(70, 45, 20, 0.22)";
    c.shadowBlur = 14;
    c.shadowOffsetY = 4;
    c.fillStyle = fill;
    c.fill(flap);
    c.restore();
    c.fillStyle = "#ffffff1c";
    c.fill(flap);
    c.strokeStyle = "#5b3d2238";
    c.lineWidth = 1;
    c.stroke(soft(FLAP, [0, TIP_R, 0], false));
    postmark(c, mark, (l as Letter & { sent?: string }).sent);
    c.restore();
    return;
  }
  // The page is the writing sheet itself, scaled up: every size below is the
  // editor's (a 350-wide 5:7 sheet) times S, so what was written is what is sent.
  const S = 600 / PAGE_WIDTH;
  const family = cardFont(font);
  const [padTop, padSide, padBottom] = [30 * S, 30 * S, 22 * S];
  const width = 600 - padSide * 2;
  const line = 30 * S;
  // A little air between characters, as the sheet's letter-spacing. Where
  // the canvas has no letterSpacing (older Safari) it is added by hand.
  const track = 1 * S;
  const spaced = "letterSpacing" in (c as object);
  const type = (px: number, gap: number) => {
    c.font = px * S + "px " + family;
    if (spaced) c.letterSpacing = gap + "px";
  };
  const measure = (t: string) =>
    c.measureText(t).width + (spaced ? 0 : Array.from(t).length * track);
  type(16, track);
  const rows = wrap(
    c,
    l.body.split("\n").slice(0, 101).join("\n"),
    width,
    measure,
  );
  const sign = 35 * S; // the signature field: text and its padding
  const height = Math.max(
    (600 * 7) / 5,
    padTop + rows.length * line + sign + padBottom,
  );
  const scale = Math.min(2, 4000 / height);
  c.canvas.width = Math.ceil(600 * scale);
  c.canvas.height = Math.ceil(height * scale);
  c.scale(scale, scale);
  // Resizing the canvas resets its state: set the font again, or the page
  // is written in the browser's default 10px sans.
  type(16, track);
  const color = [green, "#343544", "#913a35", "#31548b"][ink];
  // The letter sheet: the chosen paper scaled to the page width, repeating down.
  const tex = letterArt[paper] ?? letterArt[0];
  rect(0, 0, 600, height, paperColors[paper] ?? paperColors[0]);
  if (tex.naturalWidth) {
    const fill = c.createPattern(tex, "repeat");
    if (fill) {
      fill.setTransform(new DOMMatrix().scale(600 / tex.naturalWidth));
      c.fillStyle = fill;
      c.fillRect(0, 0, 600, height);
    }
  }
  c.fillStyle = color;
  c.textBaseline = "middle";
  c.textAlign = "left";
  rows.forEach((row, i) => {
    const y = padTop + (i + 0.5) * line;
    if (spaced) return c.fillText(row, padSide, y);
    let x = padSide;
    for (const ch of Array.from(row)) {
      c.fillText(ch, x, y);
      x += c.measureText(ch).width + track;
    }
  });
  // Signed at the bottom right, as on the sheet, without the field's rule.
  c.textAlign = "right";
  // The signature: the body's size, without its tracking.
  type(16, 0);
  c.fillText(l.signed, 600 - padSide - 2 * S, height - padBottom - sign / 2);
  c.textBaseline = "alphabetic";
}
// Postmark styles: 0 round date stamp, 1 wavy cancel, 2 holiday box, 3 none.
function postmark(c: C, mark: number, sent?: string) {
  if (mark === 3) return;
  const { label } = brush(c);
  const day = new Date(sent ?? Date.now()).toISOString().slice(0, 10);
  const ink = mark === 2 ? "#a3392c" : "#2c4a44";
  c.save();
  c.globalAlpha = 0.82;
  c.strokeStyle = ink;
  c.lineWidth = 2.4;
  // Date stamp top right; waves left of centre across the flap's lower edge;
  // the festive stamp just right of and below the flap's point.
  const [x, y, turn, size] = [
    [452, 104, -0.18, 1.35],
    [110, 190, -0.1, 0.9],
    [362, 215, -0.08, 0.95],
  ][mark] ?? [452, 104, -0.18, 1.35];
  c.translate(x, y);
  c.rotate(turn);
  c.scale(size, size);
  if (mark === 2) {
    c.beginPath();
    c.roundRect(-74, -42, 148, 84, 6);
    c.stroke();
    c.lineWidth = 1.2;
    c.beginPath();
    c.roundRect(-67, -35, 134, 70, 4);
    c.stroke();
    label("✦ MERRY ✦", 0, -8, 16, ink, 120);
    label("CHRISTMAS", 0, 13, 15, ink, 120);
    label(day, 0, 30, 11, ink, 110);
  } else {
    if (mark === 1)
      for (let k = 0; k < 5; k++) {
        const y = -36 + k * 18;
        c.beginPath();
        c.moveTo(58, y);
        for (let x = 58; x <= 220; x += 4) c.lineTo(x, y + Math.sin(x / 9) * 5);
        c.stroke();
      }
    c.beginPath();
    c.arc(0, 0, 52, 0, Math.PI * 2);
    c.stroke();
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(0, 0, 44, 0, Math.PI * 2);
    c.stroke();
    label("MERRYME", 0, -14, 12, ink);
    c.fillRect(-36, -5, 72, 1.2);
    label(day, 0, 13, 13, ink);
    label("✦", 0, 33, 11, ink);
  }
  c.restore();
}
// The card's front cover, cropped from the middle to fill a band of height h.
// The cover art filling a 600-wide, h-tall face, trimmed evenly from
// whichever sides are too long (the art is drawn at 600:380).
function face(c: C, cover: number, h: number) {
  const img = coverArt[cover] ?? coverArt[0];
  if (!img.naturalWidth) return;
  const s = Math.max(600 / img.naturalWidth, h / img.naturalHeight);
  const [sw, sh] = [600 / s, h / s];
  c.drawImage(
    img,
    (img.naturalWidth - sw) / 2,
    (img.naturalHeight - sh) / 2,
    sw,
    sh,
    0,
    0,
    600,
    h,
  );
}
// A read card on the desk, as the preview leaves an envelope it opens: the
// flap folded back up (on a canvas OPEN_LIFT taller), the card's cover in
// the envelope, and the pocket in front with its V-shaped mouth. Some cards
// sit pulled partway out, as a reader leaves them.
const OPEN_LIFT = 228;
// The closed flap: its base along the top, its point 228 down.
// The open pocket's V-shaped mouth.
export const MOUTH: Pt[] = [
  [0, 0],
  [300, 165.6],
  [600, 0],
];
export const FLAP: Pt[] = [
  [0, 0],
  [300, 228],
  [600, 0],
];
function opened(
  c: C,
  tex: HTMLImageElement,
  flapTex: HTMLImageElement,
  l: Letter,
) {
  const { rect, path } = brush(c);
  const { envelope = 3, mark = 3, cover = 0 } = l.design;
  const base = paperColors[envelope] ?? paperColors[0];
  const inside = "rgba(70, 45, 20, 0.16)";
  const paper = (img: HTMLImageElement, y: number) => {
    if (!img.naturalWidth) return;
    const w = img.naturalWidth;
    c.drawImage(img, 0, 0, w, w * 0.6, 0, y, 600, 360);
  };
  c.save();
  c.translate(0, OPEN_LIFT);
  // The flap's inside, standing up from the hinge.
  c.save();
  c.clip(
    soft(
      [
        [0, 0],
        [300, -OPEN_LIFT],
        [600, 0],
      ],
      [0, TIP_R, 0],
    ),
  );
  rect(0, -OPEN_LIFT, 600, OPEN_LIFT, base);
  paper(flapTex.naturalWidth ? flapTex : tex, -OPEN_LIFT);
  rect(0, -OPEN_LIFT, 600, OPEN_LIFT, inside);
  c.restore();
  // The envelope's back, seen through the mouth: square along the hinge,
  // where the flap stands, rounded below.
  const body = soft(
    [
      [0, 0],
      [600, 0],
      [600, 360],
      [0, 360],
    ],
    [0, 0, ENV_R, ENV_R],
  );
  c.save();
  c.clip(body);
  rect(0, 0, 600, 360, base);
  paper(tex, 0);
  rect(0, 0, 600, 360, inside);
  c.restore();
  // The card's cover inside, at the size the preview tucks it in.
  const id = (l as Letter & { id?: string }).id ?? "";
  const out = parseInt(id.slice(-2), 16) % 3 === 0 ? 120 : 0;
  const w = 556;
  const h = (w * 380) / 600;
  c.save();
  c.shadowColor = "rgba(70, 45, 20, 0.3)";
  c.shadowBlur = 12;
  c.beginPath();
  c.roundRect((600 - w) / 2, (360 - h) / 2 - out, w, h, 8);
  c.fillStyle = "#1f3d35";
  c.fill();
  c.restore();
  c.save();
  c.clip();
  c.translate((600 - w) / 2, (360 - h) / 2 - out);
  c.scale(w / 600, w / 600);
  face(c, cover, 380);
  c.restore();
  // The pocket in front.
  c.save();
  c.shadowColor = "rgba(70, 45, 20, 0.22)";
  c.shadowBlur = 10;
  c.shadowOffsetY = -2;
  c.clip(soft([...MOUTH, [600, 360], [0, 360]], [0, TIP_R, 0, ENV_R, ENV_R]));
  rect(0, 0, 600, 360, base);
  paper(tex, 0);
  c.restore();
  c.strokeStyle = "#5b3d2230";
  c.lineWidth = 1;
  c.stroke(soft(MOUTH, [0, TIP_R, 0], false));
  path("M0 360L216 164M600 360L384 164", "#5b3d2230", 1.5);
  postmark(c, mark, (l as Letter & { sent?: string }).sent);
  c.restore();
}
export function Art({
  box,
  card,
  story = false,
  env = false,
  bare = false,
  front = false,
  open = false,
  read = false,
  res = 2,
  coverH = 380,
  id,
}: {
  // Height of a front cover's face, on a 600 width.
  coverH?: number;
  open?: boolean;
  read?: boolean;
  front?: boolean;
  box?: Box;
  card?: Letter;
  story?: boolean;
  env?: boolean;
  bare?: boolean;
  res?: number;
  id?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, loaded] = useState(0);
  const fetched = useRef("");
  useLayoutEffect(() => {
    const el = ref.current!,
      c = el.getContext("2d")!;
    // Redraw once the cover or envelope artwork arrives, if still loading.
    const again = () => loaded((n) => n + 1);
    const late = card
      ? [
          coverArt[card.design.cover ?? 0] ?? coverArt[0],
          paperArt[card.design.envelope ?? 3] ?? paperArt[0],
          flapArt[card.design.envelope ?? 3] ?? flapArt[0],
          letterArt[card.design.paper ?? 0] ?? letterArt[0],
        ].filter((img) => !img.complete)
      : [];
    late.forEach((img) => img.addEventListener("load", again));
    // A canvas keeps what it was drawn with: fetch the font pieces this
    // card's words need, then draw the page again in its own hand.
    let live = true;
    if (card && !env && !front && !box) {
      const spec = "31px " + cardFont(card.design.font ?? 0);
      const text = card.body + card.signed;
      if (
        !document.fonts.check(spec, text) &&
        fetched.current !== spec + text
      ) {
        fetched.current = spec + text;
        cardFonts(card, 20000).then(() => live && again());
      }
    }
    const wait = () => {
      live = false;
      late.forEach((img) => img.removeEventListener("load", again));
    };
    if (front && card) {
      el.width = 600 * res;
      el.height = coverH * res;
      c.scale(res, res);
      face(c, card.design.cover ?? 0, coverH);
      return wait;
    }
    if (bare && box) {
      el.width = el.height = 300 * res;
      c.scale(res, res);
      c.translate(-150, -18);
      landscape(c, box, true);
      return;
    }
    el.width = story ? 1080 : 600 * res;
    el.height = story ? 1920 : (env ? 360 + (read ? OPEN_LIFT : 0) : 330) * res;
    const scale = el.width / 600;
    c.scale(scale, scale);
    if (box) {
      if (story) {
        const { label, rect } = brush(c);
        rect(0, 0, 600, 1067, cream);
        label("MerryMe", 300, 132, 22, red);
        label(t("{name} 的信箱", { name: box.name }), 300, 240, 46, green);
        c.save();
        c.translate(0, 310);
        landscape(c, box);
        c.restore();
        c.font = "26px serif";
        wrap(c, box.note || t("寫一張卡片給我吧"), 490)
          .slice(0, 7)
          .forEach((s, i) => label(s, 300, 725 + i * 35, 26, green));
      } else landscape(c, box);
    } else if (card) letter(c, card, env, open, read);
    return wait;
  }, [box, card, story, env, bare, front, open, read, res, coverH, ready]);
  return (
    <canvas
      hidden={story}
      id={id}
      ref={ref}
      role="img"
      aria-label={box ? t("信箱插畫") : env ? t("信封") : t("卡片預覽")}
    />
  );
}
// The downloaded card: its cover on top, the written page straight below.
export function download(id: string, card: Letter) {
  const page = document.getElementById(id) as HTMLCanvasElement;
  const w = page.width;
  const coverH = Math.round((w * 380) / 600);
  const out = document.createElement("canvas");
  out.width = w;
  out.height = coverH + page.height;
  const c = out.getContext("2d")!;
  c.save();
  c.scale(w / 600, w / 600);
  face(c, card.design.cover ?? 0, 380);
  c.restore();
  c.drawImage(page, 0, coverH);
  // On a phone a link download goes nowhere useful (and nowhere at all in
  // LINE or Instagram): hand the picture to the share sheet, whose 儲存影像
  // puts it in Photos. A JPEG: a fifth of the PNG's size, and the sheet
  // shows it as a thumbnail rather than a file icon. Built synchronously so
  // the tap still counts.
  if (matchMedia("(pointer: coarse)").matches) {
    const url = out.toDataURL("image/jpeg", 0.92);
    const bytes = Uint8Array.from(atob(url.split(",")[1]), (ch) =>
      ch.charCodeAt(0),
    );
    const file = new File([bytes], id + ".jpg", { type: "image/jpeg" });
    if (navigator.canShare?.({ files: [file] })) {
      navigator.share({ files: [file] }).catch((e: Error) => {
        if (e.name !== "AbortError") hold(url);
      });
      return;
    }
    hold(url);
    return;
  }
  const a = document.createElement("a");
  a.download = id + ".png";
  a.href = out.toDataURL("image/png");
  a.click();
}
// Where neither works, show the picture itself to be saved by a long press.
function hold(url: string) {
  const sheet = document.createElement("div");
  sheet.className = "hold";
  const img = new Image();
  img.src = url;
  img.alt = t("卡片");
  const tip = document.createElement("p");
  tip.textContent = t("長按圖片即可儲存");
  // A plain way out, as well as a tap anywhere but the picture: a tall
  // card can leave little of the dark around it to tap.
  const close = document.createElement("button");
  close.type = "button";
  close.className = "hold-close";
  close.setAttribute("aria-label", t("關閉"));
  close.innerHTML =
    '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  sheet.append(close, img, tip);
  sheet.onclick = (e) => e.target !== img && sheet.remove();
  document.body.append(sheet);
}
