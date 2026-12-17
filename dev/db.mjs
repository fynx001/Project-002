import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
export async function database(path) {
  const db = new PGlite(path);
  await db.transaction(async (t) => {
    await t.exec(
      "create table if not exists migrations(name text primary key)",
    );
    if (!(await t.query("select * from migrations")).rows.length)
      await t.exec(`create role anon; create role authenticated;
 create schema auth; create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
 create function auth.uid() returns uuid language sql as $$select current_setting('app.uid')::uuid$$;`);
    if (
      !(await t.query("select from pg_roles where rolname='service_role'")).rows
        .length
    )
      await t.exec("create role service_role bypassrls");
    for (const name of readdirSync("supabase/migrations")
      .filter((x) => x.endsWith(".sql"))
      .sort()) {
      if (
        (await t.query("select from migrations where name=$1", [name])).rows
          .length
      )
        continue;
      await t.exec(readFileSync("supabase/migrations/" + name, "utf8"));
      await t.query("insert into migrations values($1)", [name]);
    }
  });
  return db;
}
export function request(db, user, op, p = {}) {
  return db.transaction(async (t) => {
    await t.query(
      "insert into auth.users(id) values($1) on conflict do nothing",
      [user],
    );
    await t.query("select set_config('app.uid',$1,true)", [user]);
    await t.exec("set local role authenticated");
    return (
      await t.query("select public.mail($1,$2) as data", [
        op,
        JSON.stringify(p),
      ])
    ).rows[0].data;
  });
}
// The signed-in state the dev server stands in for Google with.
export async function account(db, user, login, name = "test") {
  if (login)
    await db.query(
      "insert into auth.users(id,email,email_confirmed_at) values($1,$2,now()) on conflict(id) do update set email=excluded.email,email_confirmed_at=excluded.email_confirmed_at",
      [user, String(name).replace(/[^a-z0-9]/gi, "") + "@merryme.local"],
    );
  const r = await db.query("select email from auth.users where id=$1", [user]);
  return { email: r.rows[0]?.email ?? null };
}
