import test from "node:test";
import assert from "node:assert/strict";
import { database, request } from "../dev/db.mjs";
test("private collection, isolation, revocation, public delivery and reply", async () => {
  const db = await database();
  const person = () => request.bind(null, db, crypto.randomUUID());
  const a = person(),
    b = person(),
    c = person();
  const letter = {
    signed: "A",
    addressed: "B",
    title: "Hello",
    body: "secret",
    design: {},
  };
  const link = await a("send", letter);
  assert.equal((await b("peek", link)).body, undefined);
  const card = await b("open", link);
  assert.equal(card.link_seed, undefined);
  assert.equal((await a("home")).sent[0].token, link.token);
  assert.equal((await b("home")).inbox[0].token, undefined);
  await b("open", link);
  await b("open", await c("send", letter));
  assert.equal((await b("home")).inbox.length, 2);
  await assert.rejects(c("send", { ...letter, parent: card.id }));
  await c("revoke", card);
  await a("revoke", card);
  await assert.rejects(c("open", link));
  await b("send", {
    ...letter,
    parent: card.id,
    signed: "B",
    addressed: "spoof",
  });
  const reply = (await a("home")).inbox[0];
  assert.equal(reply.addressed, "A");
  assert.equal(reply.opened, false);
  await a("read", reply);
  await a("save", { name: "Alice", published: true, design: {}, note: "" });
  const { slug } = (await a("home")).box;
  assert.deepEqual(Object.keys(await b("public", { slug })).sort(), [
    "design",
    "name",
    "note",
    "published",
    "slug",
  ]);
  await b("send", { ...letter, slug });
  assert.equal((await a("home")).inbox.length, 2);
  await a("block", reply);
  await assert.rejects(b("send", { ...letter, slug }));
  await assert.rejects(c("notify", { enabled: true }));
  await assert.rejects(c("send", { ...letter, body: "a".repeat(801) }));
  await assert.rejects(
    db.transaction(async (t) =>
      t.exec("set local role authenticated; select * from post.cards"),
    ),
  );
  await db.close();
});
test("only verified recipients can opt in, digest claims and acknowledgement", async () => {
  const db = await database(),
    id = crypto.randomUUID();
  const a = request.bind(null, db, id),
    b = request.bind(null, db, crypto.randomUUID());
  await a("save", { name: "A", design: {}, note: "", published: true });
  await db.query(
    "update auth.users set email='a@example.test',email_confirmed_at=now() where id=$1",
    [id],
  );
  await a("notify", { enabled: true });
  const { slug } = (await a("home")).box;
  const send = () =>
    b("send", { slug, body: "test", signed: "B", title: "", design: {} });
  await send();
  await send();
  await assert.rejects(
    db.transaction((t) =>
      t.exec(
        "set local role authenticated; select * from public.claim_notices()",
      ),
    ),
  );
  await db.transaction(async (t) => {
    await t.exec("set local role service_role");
    const claim = async () =>
      (await t.query("select * from public.claim_notices()")).rows;
    const [digest] = await claim();
    assert.equal(digest.ids.length, 2);
    assert.deepEqual(await claim(), []);
    await t.query("select public.finish_notice($1,$2)", [id, digest.ids]);
  });
  assert.equal(
    (await db.query("select from post.items where pending")).rows.length,
    0,
  );
  await db.close();
});
