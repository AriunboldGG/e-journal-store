"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";
import type { ProductImage } from "@/lib/data/types";
import { cx } from "@/lib/format";

const MIN_SCALE = 1;
const MAX_SCALE = 3;
const STEP = 0.5;

const controlBtn =
  "grid size-10 place-items-center rounded-[10px] border border-line bg-surface/90 text-text shadow-sm backdrop-blur transition-colors hover:border-line-strong hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40";
const arrowBtn =
  "absolute top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface/90 text-text shadow-sm backdrop-blur transition-colors hover:border-line-strong hover:bg-surface";

export function Gallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [full, setFull] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number; moved: boolean } | null>(null);

  const count = images.length;
  const current = images[index] ?? images[0];
  const many = count > 1;

  const resetZoom = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const go = useCallback(
    (to: number) => {
      if (count === 0) return;
      setIndex(((to % count) + count) % count);
      resetZoom();
    },
    [count, resetZoom],
  );

  const clamp = useCallback((x: number, y: number, s: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x, y };
    const maxX = ((s - 1) * rect.width) / 2;
    const maxY = ((s - 1) * rect.height) / 2;
    return { x: Math.max(-maxX, Math.min(maxX, x)), y: Math.max(-maxY, Math.min(maxY, y)) };
  }, []);

  const zoomTo = useCallback(
    (s: number) => {
      const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, s));
      setScale(next);
      setOffset((o) => (next === 1 ? { x: 0, y: 0 } : clamp(o.x, o.y, next)));
    },
    [clamp],
  );

  // Fullscreen: lock page scroll and listen for keys globally.
  useEffect(() => {
    if (!full) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFull(false);
        resetZoom();
      } else if (e.key === "ArrowLeft") go(index - 1);
      else if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "+" || e.key === "=") zoomTo(scale + STEP);
      else if (e.key === "-") zoomTo(scale - STEP);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [full, go, index, scale, zoomTo, resetZoom]);

  if (!current) return null;

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y, moved: false };
    if (scale > 1) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) d.moved = true;
    if (scale > 1) setOffset(clamp(d.ox + dx, d.oy + dy, scale));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d || scale > 1 || !many) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    // Horizontal swipe at normal zoom switches images.
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
  };

  const closeFull = () => {
    setFull(false);
    resetZoom();
  };

  const content = (
    <div
      className={cx(
        full && "fixed inset-0 z-[100] flex flex-col gap-3 bg-bg/95 p-3 backdrop-blur-sm sm:p-6",
      )}
      role={full ? "dialog" : undefined}
      aria-modal={full || undefined}
      aria-label={full ? `${name} — зургууд` : undefined}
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
          aria-roledescription="зургийн цомог"
          aria-label={`${index + 1} / ${count}: ${current.alt || name}`}
          onKeyDown={(e) => {
            if (full) return; // handled globally
            if (e.key === "ArrowLeft") go(index - 1);
            else if (e.key === "ArrowRight") go(index + 1);
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            drag.current = null;
            setDragging(false);
          }}
          onDoubleClick={() => (scale > 1 ? resetZoom() : zoomTo(2))}
          className={cx(
            "absolute inset-0 select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
            scale > 1 ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in",
          )}
          style={{ touchAction: scale > 1 ? "none" : "pan-y" }}
        >
          <div
            className={cx("absolute inset-0", !dragging && "transition-transform duration-200 ease-out")}
            style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})` }}
          >
            <Image
              key={current.url}
              src={current.url}
              alt={current.alt || name}
              fill
              priority
              draggable={false}
              sizes={full ? "100vw" : "(min-width: 1200px) 560px, (min-width: 768px) 50vw, 100vw"}
              className={full ? "object-contain" : "object-cover"}
            />
          </div>
        </div>

        {/* Zoom / fullscreen controls */}
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-2 sm:right-4 sm:top-4">
          {full ? (
            <button type="button" onClick={closeFull} className={controlBtn} aria-label="Хаах">
              <X size={20} aria-hidden />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => zoomTo(scale + STEP)}
            disabled={scale >= MAX_SCALE}
            className={controlBtn}
            aria-label="Томруулах"
          >
            <ZoomIn size={20} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => zoomTo(scale - STEP)}
            disabled={scale <= MIN_SCALE}
            className={controlBtn}
            aria-label="Жижигрүүлэх"
          >
            <ZoomOut size={20} aria-hidden />
          </button>
          {!full ? (
            <button
              type="button"
              onClick={() => {
                resetZoom();
                setFull(true);
              }}
              className={controlBtn}
              aria-label="Бүтэн дэлгэцээр харах"
            >
              <Maximize2 size={18} aria-hidden />
            </button>
          ) : null}
        </div>

        {many ? (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              className={cx(arrowBtn, "left-3 sm:left-4")}
              aria-label="Өмнөх зураг"
            >
              <ChevronLeft size={22} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              className={cx(arrowBtn, "right-3 sm:right-4")}
              aria-label="Дараагийн зураг"
            >
              <ChevronRight size={22} aria-hidden />
            </button>
            <span
              className="tnum pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/65 px-3 py-1 text-sm font-medium text-white"
              aria-live="polite"
            >
              {index + 1} / {count}
            </span>
          </>
        ) : null}
      </div>

      {many ? (
        <ul
          className={cx("flex gap-3 overflow-x-auto pb-1", full ? "justify-center" : "mt-3")}
          aria-label="Зургууд"
        >
          {images.map((img, i) => (
            <li key={img.url} className="shrink-0 p-0.5">
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`${i + 1}-р зураг: ${img.alt}`}
                aria-pressed={i === index}
                className={cx(
                  "relative block overflow-hidden rounded-[12px] border bg-paper transition-[border-color,opacity]",
                  full ? "size-16 sm:size-20" : "size-20 sm:size-28",
                  i === index
                    ? "border-2 border-accent"
                    : "border-line opacity-80 hover:border-line-strong hover:opacity-100",
                )}
              >
                <Image src={img.url} alt="" fill sizes="112px" className="object-cover" />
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
