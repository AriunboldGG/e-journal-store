"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type CartLine = {
  /** Product id plus size: the same shirt in M and L is two lines. */
  key: string;
  id: string;
  size: string | null;
  slug: string;
  name: string;
  price: number;
  stock: number;
  image: string;
  alt: string;
  quantity: number;
};

export type CartProductInput = Omit<CartLine, "quantity" | "key" | "size">;

export const lineKey = (id: string, size: string | null) => (size ? `${id}::${size}` : id);

type Removed = { line: CartLine; index: number };

type Toast = { id: number; text: string; action?: { label: string; href: string } };

type CartContextValue = {
  lines: CartLine[];
  hydrated: boolean;
  count: number;
  subtotal: number;
  /** Adds up to the available stock. Returns how many were actually added. */
  add: (product: CartProductInput, quantity?: number, size?: string | null) => number;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  /** How many of a product are in the cart across all sizes. */
  countOf: (id: string) => number;
  undoRemove: () => void;
  lastRemoved: CartLine | null;
  clear: () => void;
  /** Applies fresh server prices and stock; returns names of lines that changed. */
  reconcile: (fresh: Array<{ id: string; price: number; stock: number; name: string }>) => string[];
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  bumpKey: number;
  toast: Toast | null;
};

const STORAGE_KEY = "td-cart-v2";
const MAX_PER_LINE = 99;

const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l): l is CartLine =>
        typeof l?.key === "string" &&
        typeof l?.id === "string" &&
        typeof l?.name === "string" &&
        Number.isInteger(l?.quantity) &&
        l.quantity > 0 &&
        Number.isFinite(l?.price),
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const [removed, setRemoved] = useState<Removed | null>(null);
  const [bumpKey, setBumpKey] = useState(0);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const linesRef = useRef<CartLine[]>([]);

  // Load once on the client, and follow changes made in other tabs.
  useEffect(() => {
    const initial = readStorage();
    linesRef.current = initial;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage after hydration
    setLines(initial);
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      const fresh = readStorage();
      linesRef.current = fresh;
      setLines(fresh);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage full or blocked: the cart still works for this visit.
    }
  }, [lines, hydrated]);

  const showToast = useCallback((text: string, action?: Toast["action"]) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text, action });
    toastTimer.current = setTimeout(() => setToast(null), 3600);
  }, []);

  const add = useCallback<CartContextValue["add"]>(
    (product, quantity = 1, size = null) => {
      const current = linesRef.current;
      const key = lineKey(product.id, size);
      const existing = current.find((l) => l.key === key);
      const have = existing?.quantity ?? 0;
      // Stock is per product, shared by all its sizes.
      const otherSizes = current.filter((l) => l.id === product.id && l.key !== key).reduce((n, l) => n + l.quantity, 0);
      const limit = Math.min(product.stock - otherSizes, MAX_PER_LINE);
      const canAdd = Math.max(0, Math.min(quantity, limit - have));
      if (canAdd === 0) {
        showToast(
          product.stock <= 0
            ? "Энэ бараа дууссан байна."
            : `Үлдэгдэл ${product.stock} ширхэг. Сагсанд бүгд орсон байна.`,
        );
        return 0;
      }
      const next = existing
        ? current.map((l) => (l.key === key ? { ...l, ...product, quantity: have + canAdd } : l))
        : [...current, { ...product, key, size, quantity: canAdd }];
      linesRef.current = next;
      setLines(next);
      setBumpKey((k) => k + 1);
      showToast(
        canAdd < quantity
          ? `Үлдэгдэл хүрэлцээгүй тул ${canAdd} ширхэг нэмэгдлээ.`
          : "Сагсанд нэмэгдлээ.",
        { label: "Сагс харах", href: "/cart" },
      );
      return canAdd;
    },
    [showToast],
  );

  const setQuantity = useCallback((key: string, quantity: number) => {
    const current = linesRef.current;
    const next = current.map((l) => {
      if (l.key !== key) return l;
      const otherSizes = current.filter((o) => o.id === l.id && o.key !== key).reduce((n, o) => n + o.quantity, 0);
      const max = Math.max(1, Math.min(l.stock - otherSizes, MAX_PER_LINE));
      return { ...l, quantity: Math.max(1, Math.min(Math.floor(quantity) || 1, max)) };
    });
    linesRef.current = next;
    setLines(next);
  }, []);

  const removedRef = useRef<Removed | null>(null);

  const remove = useCallback((key: string) => {
    const current = linesRef.current;
    const index = current.findIndex((l) => l.key === key);
    if (index === -1) return;
    const entry = { line: current[index], index };
    removedRef.current = entry;
    setRemoved(entry);
    const next = current.filter((l) => l.key !== key);
    linesRef.current = next;
    setLines(next);
  }, []);

  const countOf = useCallback(
    (id: string) => linesRef.current.filter((l) => l.id === id).reduce((n, l) => n + l.quantity, 0),
    [],
  );

  const undoRemove = useCallback(() => {
    const r = removedRef.current;
    removedRef.current = null;
    setRemoved(null);
    if (!r) return;
    const current = linesRef.current;
    if (current.some((l) => l.key === r.line.key)) return;
    const next = current.slice();
    next.splice(Math.min(r.index, next.length), 0, r.line);
    linesRef.current = next;
    setLines(next);
  }, []);

  const clear = useCallback(() => {
    linesRef.current = [];
    removedRef.current = null;
    setLines([]);
    setRemoved(null);
  }, []);

  const reconcile = useCallback<CartContextValue["reconcile"]>((fresh) => {
    const changed: string[] = [];
    const current = linesRef.current;
    const next: CartLine[] = [];
    const used = new Map<string, number>();
    for (const line of current) {
      const f = fresh.find((x) => x.id === line.id);
      const left = (f?.stock ?? 0) - (used.get(line.id) ?? 0);
      if (!f || left <= 0) {
        changed.push(line.name);
        continue;
      }
      const quantity = Math.min(line.quantity, left, MAX_PER_LINE);
      used.set(line.id, (used.get(line.id) ?? 0) + quantity);
      if (f.price !== line.price || quantity !== line.quantity) changed.push(f.name);
      next.push({ ...line, name: f.name, price: f.price, stock: f.stock, quantity });
    }
    if (changed.length > 0) {
      linesRef.current = next;
      setLines(next);
    }
    return changed;
  }, []);

  // Forget the undo option once the cart panel closes.
  useEffect(() => {
    if (!isOpen) return;
    return () => {
      removedRef.current = null;
      setRemoved(null);
    };
  }, [isOpen]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      hydrated,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((n, l) => n + l.quantity * l.price, 0),
      add,
      setQuantity,
      remove,
      countOf,
      undoRemove,
      lastRemoved: removed?.line ?? null,
      clear,
      reconcile,
      isOpen,
      setOpen,
      bumpKey,
      toast,
    }),
    [lines, hydrated, add, setQuantity, remove, countOf, undoRemove, removed, clear, reconcile, isOpen, bumpKey, toast],
  );

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
