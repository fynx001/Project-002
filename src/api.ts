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
export async function identity() {
  if (!client) {
    if (!DEV || url || key) throw Error("請先設定 Supabase URL 與公開金鑰");
    return;
  }
  const { data, error } = await client.auth.getSession();
  if (error) throw error;
  if (data.session) return data.session.user;
  const guest = await client.auth.signInAnonymously();
  if (guest.error) throw guest.error;
  return guest.data.user;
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
