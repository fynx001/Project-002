import { createClient } from "@supabase/supabase-js";
export type Design = Record<string, number>;
export type Box = {
  name: string;
  note: string;
  published: boolean;
  slug: string;
  design: Design;
  notify: boolean;
};
export type Letter = {
  signed: string;
  addressed: string;
  title: string;
  body: string;
  design: Design;
  // Set on a reply: replies carry no "Dear" line.
  parent?: string | null;
};
export type Card = Letter & {
  id: string;
  sent: string;
  opened: boolean;
  token?: string;
  mine?: boolean;
};
export type Home = { box: Box; inbox: Card[]; sent: Card[] };
const {
  VITE_SUPABASE_URL: url,
  VITE_SUPABASE_PUBLISHABLE_KEY: key,
  DEV,
} = import.meta.env;
export const client = url && key ? createClient(url, key) : null;
// Who is here: the signed-in account's email, or nothing for a guest (who
// still gets a mailbox of their own to write and keep cards with).
export let signedIn = false;
export async function identity(): Promise<string | undefined> {
  const email = await who();
  signedIn = !!email;
  return email;
}
async function who() {
  if (!client) {
    if (!DEV || url || key) throw Error("請先設定 Supabase URL 與公開金鑰");
    return (await mail<{ email: string | null }>("devwho")).email ?? undefined;
  }
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  const user = data.session?.user;
  if (user) return user.email_confirmed_at ? user.email : undefined;
  const guest = await client.auth.signInAnonymously();
  if (guest.error) throw guest.error;
}
export async function mail<T = void>(op: string, p: object = {}): Promise<T> {
  if (client) {
    const { data, error } = await client.rpc("mail", { op, p });
    if (error) throw error;
    return data;
  }
  if (!DEV) throw Error("尚未設定 Supabase");
  const res = await fetch("/api/mail", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ op, p }),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.message);
  return data;
}
