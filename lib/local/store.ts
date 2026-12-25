"use client";

/**
 * FRONTEND-ONLY DEMO STORE.
 * Accounts, the session and orders live in this browser's localStorage until a
 * backend is connected. Nothing here is secure or shared between devices:
 * anyone with access to the browser can read it. Replace with Supabase
 * (already wired in lib/supabase, app/(auth)/actions.ts, app/checkout/actions.ts).
 */
import { useSyncExternalStore } from "react";
import type { Order, OrderItem, PaymentMethod } from "@/lib/data/types";

export type LocalUser = {
  id: string;
  fullName: string;
  /** Lower-cased; the sign-in identity. */
  email: string;
  /** 8 digits. */
  phone: string;
  createdAt: string;
};

type StoredUser = LocalUser & { salt: string; hash: string };
export type LocalOrder = Order & { user_id: string };

const USERS = "td-demo-users-v3";
const SESSION = "td-demo-session-v1";
const ORDERS = "td-demo-orders-v1";
const SEQ = "td-demo-order-seq-v1";
const EVENT = "td-demo-store";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(EVENT));
}

/* ------------------------------------------------------------ password --- */

const toHex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");

async function hashPassword(password: string, saltHex: string): Promise<string> {
  const salt = new Uint8Array(saltHex.match(/.{2}/g)!.map((h) => parseInt(h, 16)));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 120_000 }, key, 256);
  return toHex(bits);
}

/* ---------------------------------------------------------------- auth --- */

const publicUser = (u: StoredUser): LocalUser => ({
  id: u.id,
  fullName: u.fullName,
  email: u.email,
  phone: u.phone,
  createdAt: u.createdAt,
});

export async function signUpLocal(input: { fullName: string; email: string; phone: string; password: string }) {
  const users = read<StoredUser[]>(USERS, []);
  const email = input.email.toLowerCase();
  if (users.some((u) => u.email === email)) return { ok: false as const };
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  const user: StoredUser = {
    id: crypto.randomUUID(),
    fullName: input.fullName,
    email,
    phone: input.phone,
    createdAt: new Date().toISOString(),
    salt,
    hash: await hashPassword(input.password, salt),
  };
  write(USERS, [...users, user]);
  write(SESSION, user.id);
  return { ok: true as const, user: publicUser(user) };
}

export async function signInLocal(email: string, password: string) {
  const user = read<StoredUser[]>(USERS, []).find((u) => u.email === email.toLowerCase());
  // Hash even when the email is unknown so both cases take the same time.
  const hash = await hashPassword(password, user?.salt ?? "00".repeat(16));
  if (!user || hash !== user.hash) return { ok: false as const };
  write(SESSION, user.id);
  return { ok: true as const, user: publicUser(user) };
}

let signingOut = false;
/** True for a moment after signing out, so protected pages do not bounce to sign-in. */
export const isSigningOut = () => signingOut;

export function signOutLocal() {
  signingOut = true;
  setTimeout(() => (signingOut = false), 2000);
  window.localStorage.removeItem(SESSION);
  window.dispatchEvent(new Event(EVENT));
}

export function updateProfileLocal(userId: string, changes: { fullName: string; phone: string }) {
  const users = read<StoredUser[]>(USERS, []);
  write(USERS, users.map((u) => (u.id === userId ? { ...u, ...changes } : u)));
}

/* -------------------------------------------------------------- orders --- */

export function placeOrderLocal(input: {
  userId: string;
  fullName: string;
  phone: string;
  district: string;
  address: string;
  note: string;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  idempotencyKey: string;
}): LocalOrder {
  const orders = read<Array<LocalOrder & { key?: string }>>(ORDERS, []);
  const existing = orders.find((o) => o.key === input.idempotencyKey && o.user_id === input.userId);
  if (existing) return existing;
  const seq = read<number>(SEQ, 1000) + 1;
  window.localStorage.setItem(SEQ, JSON.stringify(seq));
  const subtotal = input.items.reduce((n, i) => n + i.unit_price * i.quantity, 0);
  const order: LocalOrder & { key: string } = {
    id: crypto.randomUUID(),
    key: input.idempotencyKey,
    user_id: input.userId,
    order_number: `TD-${String(seq).padStart(6, "0")}`,
    status: "pending",
    full_name: input.fullName,
    phone: input.phone,
    district: input.district,
    address: input.address,
    note: input.note || null,
    payment_method: input.paymentMethod,
    payment_status: "unpaid",
    subtotal,
    // TODO(owner): delivery fee policy is unknown.
    delivery_fee: 0,
    total: subtotal,
    created_at: new Date().toISOString(),
    items: input.items,
  };
  write(ORDERS, [order, ...orders]);
  return order;
}

/** DEMO ONLY: a real QPay payment is confirmed by QPay's callback on the server, never by the browser. */
export function markPaidLocal(orderNumber: string) {
  const orders = read<LocalOrder[]>(ORDERS, []);
  write(
    ORDERS,
    orders.map((o) =>
      o.order_number === orderNumber ? { ...o, payment_status: "paid", status: o.status === "pending" ? "confirmed" : o.status } : o,
    ),
  );
}

export function cancelOrderLocal(orderNumber: string) {
  const orders = read<LocalOrder[]>(ORDERS, []);
  write(ORDERS, orders.map((o) => (o.order_number === orderNumber && o.payment_status === "unpaid" ? { ...o, status: "cancelled" } : o)));
}

/* --------------------------------------------------------------- hooks --- */

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key.startsWith("td-demo-")) cb();
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

// Snapshots must be referentially stable, so cache by the raw strings.
let cache: { session: string | null; users: string | null; orders: string | null; value: Snapshot } | null = null;
type Snapshot = { user: LocalUser | null; orders: LocalOrder[] };
const EMPTY: Snapshot = { user: null, orders: [] };

function getSnapshot(): Snapshot {
  const session = window.localStorage.getItem(SESSION);
  const users = window.localStorage.getItem(USERS);
  const orders = window.localStorage.getItem(ORDERS);
  if (cache && cache.session === session && cache.users === users && cache.orders === orders) return cache.value;
  const id = session ? (JSON.parse(session) as string) : null;
  const stored = id ? read<StoredUser[]>(USERS, []).find((u) => u.id === id) : undefined;
  const user = stored ? publicUser(stored) : null;
  const value: Snapshot = {
    user,
    orders: user ? read<LocalOrder[]>(ORDERS, []).filter((o) => o.user_id === user.id) : [],
  };
  cache = { session, users, orders, value };
  return value;
}

/** `ready` is false during server rendering and the first client render. */
export function useLocalAccount(): Snapshot & { ready: boolean } {
  const snap = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return { ...snap, ready };
}
