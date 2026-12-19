import test from "node:test";
import assert from "node:assert/strict";
import { database, request, account } from "../dev/db.mjs";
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
test("push subscriptions: save, claim once per new card, drop, remove", async () => {
  const db = await database(),
    id = crypto.randomUUID();
  const a = request.bind(null, db, id),
    b = request.bind(null, db, crypto.randomUUID());
  await a("save", { name: "A", design: {}, note: "", published: true });
  const endpoint = "https://web.push.apple.com/QGuQyavXutnMH";
  await assert.rejects(
    a("push", {
      endpoint: "https://evil.example/x",
      keys: { p256dh: "k", auth: "a" },
    }),
  );
  await a("push", { endpoint, keys: { p256dh: "k", auth: "a" }, lang: "ja" });
  const { slug } = (await a("home")).box;
  await b("send", { slug, body: "hi", signed: "B", title: "", design: {} });
  await assert.rejects(
    db.transaction((t) =>
      t.exec(
        "set local role authenticated; select * from public.claim_pushes()",
      ),
    ),
  );
  const claim = () =>
    db.transaction(async (t) => {
      await t.exec("set local role service_role");
      return (await t.query("select * from public.claim_pushes()")).rows;
    });
  assert.deepEqual(await claim(), [{ endpoint, lang: "ja" }]);
  assert.deepEqual(await claim(), []);
  // An opened card no longer waits for a push.
  await b("send", { slug, body: "again", signed: "B", title: "", design: {} });
  const [card] = (await a("home")).inbox;
  await a("read", { id: card.id });
  assert.deepEqual(await claim(), []);
  await db.transaction(async (t) => {
    await t.exec("set local role service_role");
    await t.query("select public.drop_push($1)", [endpoint]);
  });
  assert.equal((await db.query("select from post.pushes")).rows.length, 0);
  await a("push", { endpoint, keys: { p256dh: "k", auth: "a" } });
  await a("unpush", { endpoint });
  assert.equal((await db.query("select from post.pushes")).rows.length, 0);
  await db.close();
});
test("a guest's letters come along into the account it signs in to", async () => {
  const db = await database();
  const [g, acct, f] = [
    crypto.randomUUID(),
    crypto.randomUUID(),
    crypto.randomUUID(),
  ];
  const guest = request.bind(null, db, g),
    me = request.bind(null, db, acct),
    friend = request.bind(null, db, f);
  const letter = { signed: "G", title: "", body: "hi", design: {} };
  await guest("save", {
    name: "Guesty",
    published: true,
    design: {},
    note: "",
  });
  const sent = await guest("send", letter);
  await guest("open", await friend("send", { ...letter, signed: "F" }));
  await guest("push", {
    endpoint: "https://fcm.googleapis.com/fcm/send/x",
    keys: { p256dh: "k", auth: "a" },
  });
  const { slug } = (await guest("home")).box;
  const { token } = await guest("carry");
  // Only a signed-in account can take a mailbox in.
  await me("home");
  await assert.rejects(me("merge", { token }));
  await account(db, acct, true);
  assert.deepEqual(await me("merge", { token }), { merged: true });
  // Single use.
  assert.deepEqual(await me("merge", { token }), {});
  const home = await me("home");
  assert.equal(home.box.name, "Guesty");
  assert.equal(home.box.slug, slug);
  assert.equal(home.inbox.length, 1);
  assert.equal(home.sent[0].token, sent.token);
  assert.equal(
    (await db.query("select from post.pushes where owner=$1", [acct])).rows
      .length,
    1,
  );
  // The old link now reaches the account; the guest mailbox is gone.
  await friend("send", { ...letter, slug });
  assert.equal((await me("home")).inbox.length, 2);
  assert.equal(
    (await db.query("select from post.boxes where owner=$1", [g])).rows.length,
    0,
  );
  // A second guest (another phone) with its own shared link signs in to the
  // same account: the account keeps its link, and the second link still
  // reaches it.
  const g2 = request.bind(null, db, crypto.randomUUID());
  await g2("save", { name: "Phone B", published: true, design: {}, note: "" });
  const slug2 = (await g2("home")).box.slug;
  await g2("send", letter);
  const { token: t2 } = await g2("carry");
  assert.deepEqual(await me("merge", { token: t2 }), { merged: true });
  const both = await me("home");
  assert.equal(both.box.slug, slug);
  assert.equal(both.box.name, "Guesty");
  assert.equal(both.sent.length, 2);
  assert.equal((await friend("public", { slug: slug2 })).name, "Guesty");
  await friend("send", { ...letter, slug: slug2 });
  assert.equal((await me("home")).inbox.length, 3);
  // Closing the mailbox closes every link to it.
  await me("save", { name: "Guesty", published: false, design: {}, note: "" });
  await assert.rejects(friend("send", { ...letter, slug: slug2 }));
  await me("save", { name: "Guesty", published: true, design: {}, note: "" });
  // An account is never folded into another.
  const o = crypto.randomUUID();
  const other = request.bind(null, db, o);
  await account(db, o, true);
  const { token: theirs } = await other("carry");
  assert.deepEqual(await me("merge", { token: theirs }), {});
  assert.equal(
    (await db.query("select from post.boxes where owner=$1", [o])).rows.length,
    1,
  );
  await db.close();
});
