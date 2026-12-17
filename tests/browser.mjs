import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const base = "http://127.0.0.1:5173";
  const person = async () => {
    // The interface follows the browser's language; these flows read Chinese.
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      locale: "zh-TW",
    });
    p.setDefaultTimeout(6000);
    await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    // Stands in for the system share sheet and remembers the link handed
    // to it.
    await p.addInitScript(() => {
      navigator.share = async (d) => {
        window.shared = d.url;
      };
    });
    p.on("pageerror", (e) => console.error(e.message));
    p.on("dialog", (d) => {
      console.log(d.message());
      d.accept(d.type() === "prompt" ? "Alice" : undefined);
    });
    return p;
  };
  const a = await person(),
    b = await person();
  const click = (p, s) => p.getByText(s, { exact: true }).first().click();
  // Home is the desk itself; the old mailbox address lands there too. The
  // desk asks for Google first (the dev server stands in for it).
  await a.goto(base + "/inbox");
  await a.getByRole("heading", { name: "登入" }).waitFor();
  await a.getByText("在外部瀏覽器開啟").waitFor();
  await a.screenshot({ path: "/private/tmp/merry-signin.png" });
  await a.evaluate(() =>
    localStorage.setItem("devAccount", "alice" + Date.now()),
  );
  await a.getByRole("button", { name: "透過 Google 繼續" }).click();
  await a.getByText("信箱裡只有雪").waitFor();
  // A new account names itself once.
  const hello = a.getByRole("dialog", {
    name: "朋友寫卡片給你時，會看到這個名字。",
  });
  await hello.waitFor();
  assert.equal(await hello.getByRole("button", { name: "取消" }).count(), 0);
  await a.keyboard.press("Escape");
  await hello.getByRole("textbox").fill("Alice");
  await hello.getByRole("button", { name: "開始" }).click();
  await hello.waitFor({ state: "detached" });
  assert.match(a.url(), /\/desk$/);
  console.log(await a.locator("body").innerText());
  await a.screenshot({ path: "/private/tmp/merry-home.png" });
  await a.getByRole("button", { name: "製作卡片", exact: true }).click();
  async function send(p, name, button = "寄出") {
    await p.getByRole("radio", { name: "胡桃鉗" }).click();
    await click(p, "下一步");
    await p.getByRole("radio", { name: "牛皮" }).click();
    await click(p, "下一步");
    await p.getByLabel("墨水").click();
    await p.getByRole("radio", { name: "酒紅" }).click();
    await p.getByLabel("署名").fill(name);
    await p.getByLabel("內容").fill("Hello 🌞\n今天好嗎？");
    await click(p, "預覽");
    await p.getByRole("button", { name: button, exact: true }).click();
    await p.waitForSelector(".success");
  }
  await send(a, "A", "取得連結");
  await b.goto(await a.getByLabel("分享網址").inputValue());
  await click(b, "拆開");
  const file = b.waitForEvent("download");
  await click(b, "下載卡片");
  assert.equal((await file).suggestedFilename(), "card.png");
  await click(b, "回信給 A");
  await send(b, "B", "回信");
  await a.goto(base);
  await a.locator(".pile .letter").first().waitFor();
  assert.match(await a.locator(".pile .tag").first().innerText(), /^B · /);
  await a.screenshot({ path: "/private/tmp/merry-desk.png" });
  // A already has a name, so sharing asks nothing.
  await a.getByText("分享連結").click();
  await a.waitForFunction(() => window.shared);
  assert.equal(await a.getByRole("dialog").count(), 0);
  // The name can be changed from the menu, in the app's own dialog.
  await a.getByRole("button", { name: "選單", exact: true }).click();
  // A signed "A", but a name already given is kept.
  assert.equal(await a.locator(".who h2").innerText(), "Alice");
  await a.getByRole("button", { name: "修改名字" }).click();
  await a.getByRole("dialog").getByRole("textbox").fill("愛麗絲");
  await a.getByRole("button", { name: "儲存" }).click();
  await a.locator(".who h2", { hasText: "愛麗絲" }).waitFor();
  await a.getByRole("button", { name: "關閉選單" }).click();
  const link = await a.evaluate(() => window.shared);
  assert.match(link, /\/u\/[0-9a-f-]+$/);
  await b.goto(link);
  await b.getByText("寫給 愛麗絲").waitFor();
  await send(b, "B");
  // B wrote and replied as a guest; the desk asks them to sign in, and
  // their letters and name come along into the account.
  await b.goto(base + "/desk");
  await b.getByRole("heading", { name: "登入" }).waitFor();
  await b.evaluate(() =>
    localStorage.setItem("devAccount", "bob" + Date.now()),
  );
  await b.getByRole("button", { name: "透過 Google 繼續" }).click();
  await b.locator(".pile .letter").first().waitFor();
  assert.equal(await b.getByRole("dialog").count(), 0);
  await b.getByRole("button", { name: "選單", exact: true }).click();
  assert.equal(await b.locator(".who h2").innerText(), "B");
  assert.match(await b.locator(".drawer-top").innerText(), /bob\d+@merryme/);
  await b.getByRole("link", { name: "送出的卡" }).click();
  await b.locator(".mail-list a").first().waitFor();
  assert.equal(await b.locator(".mail-list a").count(), 2);
  await a.goto(base);
  await a.waitForFunction(
    () => document.querySelectorAll(".pile .letter").length === 2,
  );
  await a.screenshot({ path: "/private/tmp/merry-home2.png" });
  // The menu's received page lays the same cards out as envelopes.
  await a.getByRole("button", { name: "選單", exact: true }).click();
  await a.getByRole("link", { name: "收到的卡" }).click();
  await a.waitForFunction(
    () => document.querySelectorAll(".spread .letter").length === 2,
  );
  await a.goto(base);
  await a.getByText("分享連結").click();
  await a.waitForFunction(() => window.shared);
  await a.getByRole("button", { name: "選單", exact: true }).click();
  await a.getByRole("link", { name: "送出的卡" }).click();
  await a.locator(".mail-list a").first().click();
  await a.getByText("撤銷連結").waitFor();
  console.log("Browser flows passed");
} finally {
  await browser.close();
}
