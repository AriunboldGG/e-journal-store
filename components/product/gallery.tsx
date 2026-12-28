"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Maximize2, Minus, Plus, X } from "lucide-react";
import type { ProductImage } from "@/lib/data/types";
import { cx } from "@/lib/format";

const MAX_SCALE = 4;
const TAP_SCALE = 2.5;
const STEP = 0.5;
const FIT = { s: 1, x: 0, y: 0 };

const round =
  "grid size-11 place-items-center rounded-full border border-line bg-surface/90 text-text shadow-sm backdrop-blur transition-colors hover:border-line-strong hover:bg-surface";
const tool =
  "grid size-11 place-items-center rounded-full text-text transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40";

type Point = { x: number; y: number };

export function Gallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [view, setView] = useState(FIT);
  const [moving, setMoving] = useState(false);
  const [full, setFull] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<{ start: Point; moved: boolean; pinched: boolean } | null>(null);
  const lastTap = useRef(0);

  const count = images.length;
  const current = images[index] ?? images[0];
  const many = count > 1;
  const zoomed = view.s > 1;

  const go = useCallback(
    (to: number) => {
      if (count === 0) return;
      setIndex(((to % count) + count) % count);
      setView(FIT);
    },
    [count],
  );

  /** Keeps the picture covering the frame. */
  const clamp = useCallback((s: number, x: number, y: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (s <= 1 || !rect) return FIT;
    const maxX = ((s - 1) * rect.width) / 2;
    const maxY = ((s - 1) * rect.height) / 2;
    return { s, x: Math.max(-maxX, Math.min(maxX, x)), y: Math.max(-maxY, Math.min(maxY, y)) };
  }, []);

  /** Client coordinates measured from the middle of the frame. */
  const fromCentre = useCallback((clientX: number, clientY: number): Point => {
    const rect = stageRef.current?.getBoundingClientRect();
    return rect ? { x: clientX - rect.left - rect.width / 2, y: clientY - rect.top - rect.height / 2 } : { x: 0, y: 0 };
  }, []);

  /** Zooms so that the spot under `at` stays where it is. */
  const zoomBy = useCallback(
    (next: (s: number) => number, at: Point = { x: 0, y: 0 }) => {
      setView((v) => {
        const s = Math.max(1, Math.min(MAX_SCALE, next(v.s)));
        const k = s / v.s;
        return clamp(s, at.x - (at.x - v.x) * k, at.y - (at.y - v.y) * k);
      });
    },
    [clamp],
  );

  // Wheel zoom. In the page a plain wheel must keep scrolling, so only a
  // trackpad pinch or Ctrl+wheel zooms there; fullscreen takes any wheel.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!full && !e.ctrlKey) return;
      e.preventDefault();
      const delta = Math.max(-60, Math.min(60, e.deltaY));
      zoomBy((s) => s * Math.exp(-delta * 0.006), fromCentre(e.clientX, e.clientY));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [full, zoomBy, fromCentre]);

  // Fullscreen: lock page scroll, move focus in and back out, handle Escape.
  useEffect(() => {
    if (!full) return;
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stageRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setFull(false);
      setView(FIT);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      // The opening button is remounted on close; fall back to the picture, read at that moment.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      requestAnimationFrame(() => (opener?.isConnected ? opener : stageRef.current)?.focus());
    };
  }, [full]);

  if (!current) return null;

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      gesture.current = { start: { x: e.clientX, y: e.clientY }, moved: false, pinched: false };
    } else if (gesture.current) {
      gesture.current.pinched = true;
    }
    setMoving(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId);
    const g = gesture.current;
    if (!prev || !g) return;
    const now = { x: e.clientX, y: e.clientY };
    if (Math.hypot(now.x - g.start.x, now.y - g.start.y) > 8) g.moved = true;
    const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1];
    pointers.current.set(e.pointerId, now);
    if (other) {
      // Two fingers: scale by their distance, follow their midpoint.
      const before = Math.hypot(prev.x - other.x, prev.y - other.y);
      const after = Math.hypot(now.x - other.x, now.y - other.y);
      const mid = fromCentre((now.x + other.x) / 2, (now.y + other.y) / 2);
      if (before > 0) zoomBy((s) => s * (after / before), mid);
      setView((v) => clamp(v.s, v.x + (now.x - prev.x) / 2, v.y + (now.y - prev.y) / 2));
    } else {
      setView((v) => clamp(v.s, v.x + now.x - prev.x, v.y + now.y - prev.y));
    }
  };

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(e.pointerId) || pointers.current.size > 0) return;
    setMoving(false);
    const g = gesture.current;
    gesture.current = null;
    if (!g || g.pinched || e.type === "pointercancel") return;
    const dx = e.clientX - g.start.x;
    const dy = e.clientY - g.start.y;
    if (!g.moved) {
      // Mouse: one click. Touch: two taps, so a stray touch does not zoom.
      const double = e.timeStamp - lastTap.current < 300;
      lastTap.current = double ? 0 : e.timeStamp;
      if (e.pointerType === "mouse" || double) {
        const at = fromCentre(e.clientX, e.clientY);
        zoomBy((s) => (s > 1 ? 1 : TAP_SCALE), at);
      }
    } else if (!zoomed && many && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      go(index + (dx < 0 ? 1 : -1));
    }
  };

  const closeFull = () => {
    setFull(false);
    setView(FIT);
  };

  const sizes = full ? "100vw" : "(min-width: 1200px) 560px, (min-width: 768px) 50vw, 100vw";

  const content = (
    <div
      className={cx("min-w-0", full && "fixed inset-0 z-[100] flex flex-col gap-3 bg-bg/95 p-3 backdrop-blur-sm sm:p-6")}
      role={full ? "dialog" : undefined}
      aria-modal={full || undefined}
      aria-label={full ? `${name}: зургууд` : undefined}
    >
      <div
        className={cx(
          "relative overflow-hidden border border-line bg-paper",
          full ? "min-h-0 flex-1 rounded-[16px]" : "aspect-square rounded-[var(--radius-panel)]",
        )}
      >
        <div
          ref={stageRef}
          tabIndex={0}
          role="group"
          aria-roledescription="зургийн цомог"
          aria-label={`${index + 1} / ${count}: ${current.alt || name}`}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") go(index - 1);
            else if (e.key === "ArrowRight") go(index + 1);
            else if (e.key === "+" || e.key === "=") zoomBy((s) => s + STEP);
            else if (e.key === "-") zoomBy((s) => s - STEP);
            else if (e.key === "0") setView(FIT);
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          className={cx(
            "absolute inset-0 select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
            zoomed ? (moving ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in",
          )}
          style={{ touchAction: zoomed ? "none" : "pan-y" }}
        >
          <div
            className={cx("absolute inset-0", !moving && "transition-transform duration-200 ease-out")}
            style={{ transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.s})` }}
          >
            <Image key={current.url} src={current.url} alt={current.alt || name} fill priority draggable={false} sizes={sizes} className="object-contain" />
            {/* The original file on top once zoomed, so detail stays sharp. */}
            {zoomed ? (
              <Image key={`${current.url}-full`} src={current.url} alt="" fill unoptimized draggable={false} className="object-contain" />
            ) : null}
          </div>
        </div>

        {full ? (
          <button type="button" onClick={closeFull} className={cx(round, "absolute right-3 top-3 z-10")} aria-label="Хаах">
            <X size={20} aria-hidden />
          </button>
        ) : null}

        {many ? (
          <span className="tnum pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-black/65 px-3 py-1 text-sm font-medium text-white" aria-live="polite">
            {index + 1} / {count}
          </span>
        ) : null}

        {/* Arrows step aside while zoomed so they do not cover what is being inspected. */}
        {many && !zoomed ? (
          <>
            <button type="button" onClick={() => go(index - 1)} className={cx(round, "absolute left-3 top-1/2 z-10 -translate-y-1/2")} aria-label="Өмнөх зураг">
              <ChevronLeft size={22} aria-hidden />
            </button>
            <button type="button" onClick={() => go(index + 1)} className={cx(round, "absolute right-3 top-1/2 z-10 -translate-y-1/2")} aria-label="Дараагийн зураг">
              <ChevronRight size={22} aria-hidden />
            </button>
          </>
        ) : null}

        <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-surface/90 p-1 shadow-sm backdrop-blur">
          <button type="button" onClick={() => zoomBy((s) => s - STEP)} disabled={!zoomed} className={tool} aria-label="Жижигрүүлэх">
            <Minus size={20} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setView(FIT)}
            className="tnum min-h-11 min-w-16 rounded-full px-2 text-sm font-semibold text-text hover:bg-surface-2"
            aria-label={`Томруулалт ${Math.round(view.s * 100)}%. Анхны хэмжээ рүү буцаах`}
          >
            {Math.round(view.s * 100)}%
          </button>
          <button type="button" onClick={() => zoomBy((s) => s + STEP)} disabled={view.s >= MAX_SCALE} className={tool} aria-label="Томруулах">
            <Plus size={20} aria-hidden />
          </button>
          {!full ? (
            <button
              type="button"
              onClick={() => {
                setView(FIT);
                setFull(true);
              }}
              className={tool}
              aria-label="Бүтэн дэлгэцээр харах"
            >
              <Maximize2 size={18} aria-hidden />
            </button>
          ) : null}
        </div>
      </div>

      {many ? (
        <ul className={cx("flex gap-3 overflow-x-auto pb-1", full ? "justify-center-safe" : "mt-3")} aria-label="Зургууд">
          {images.map((img, i) => (
            <li key={img.url} className="shrink-0 p-0.5">
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`${i + 1}-р зураг: ${img.alt}`}
                aria-pressed={i === index}
                className={cx(
                  "relative block overflow-hidden rounded-[12px] border bg-paper transition-[border-color,opacity]",
                  full ? "size-16 sm:size-20" : "size-20 sm:size-24",
                  i === index ? "border-2 border-accent" : "border-line opacity-70 hover:border-line-strong hover:opacity-100",
                )}
              >
                <Image src={img.url} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );

  if (!full) return content;
  // Portal to <body>: <main> is its own stacking context (relative z-10), so an
  // in-place fixed overlay would sit under the fixed site header (z-40).
  return (
    <>
      <div className="aspect-square rounded-[var(--radius-panel)] border border-line bg-paper" aria-hidden />
      {createPortal(content, document.body)}
    </>
  );
}
