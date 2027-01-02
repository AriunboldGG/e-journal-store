"use client";

import { useEffect, useState, type PointerEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cx } from "@/lib/format";
import { useSwing } from "./use-swing";

/**
 * A heading over one row that scrolls sideways: swipe, trackpad, mouse drag,
 * keyboard focus or the arrow buttons. With `swing`, the `.swing` elements
 * inside hang loose and rock as the row or the page moves.
 */
export function ScrollRow({
  id,
  title,
  action,
  swing = false,
  className,
  children,
}: {
  id: string;
  title: ReactNode;
  action?: ReactNode;
  swing?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const track = useSwing<HTMLUListElement>(swing);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    const update = () => {
      const start = t.scrollLeft <= 2;
      const end = t.scrollLeft + t.clientWidth >= t.scrollWidth - 2;
      setEdge((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    };
    const ro = new ResizeObserver(update); // also runs once on observe
    ro.observe(t);
    t.addEventListener("scroll", update, { passive: true });
    return () => {
      ro.disconnect();
      t.removeEventListener("scroll", update);
    };
  }, [track]);

  // Moves by the number of whole items on screen.
  const move = (dir: 1 | -1) => {
    const t = track.current;
    const item = t?.querySelector("li");
    if (!t || !item) return;
    const step = item.offsetWidth + (parseFloat(getComputedStyle(t).columnGap) || 0);
    t.scrollBy({ left: dir * step * Math.max(1, Math.floor(t.clientWidth / step) - 1) });
  };

  // A mouse can grab the row and pull it; touch already can.
  const grab = (e: PointerEvent<HTMLUListElement>) => {
    const t = e.currentTarget;
    if (e.pointerType !== "mouse" || e.button !== 0 || t.scrollWidth <= t.clientWidth) return;
    const from = e.clientX;
    const left = t.scrollLeft;
    let dragged = false;
    const drag = (ev: globalThis.PointerEvent) => {
      const dx = ev.clientX - from;
      if (!dragged && Math.abs(dx) < 6) return;
      dragged = true;
      t.dataset.dragging = "";
      t.scrollLeft = left - dx;
    };
    const drop = () => {
      window.removeEventListener("pointermove", drag);
      window.removeEventListener("pointerup", drop);
      delete t.dataset.dragging;
      // Letting go after a drag must not open the item under the pointer.
      if (!dragged) return;
      const stop = (ev: Event) => {
        ev.preventDefault();
        ev.stopPropagation();
      };
      t.addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => t.removeEventListener("click", stop, { capture: true }), 0);
    };
    window.addEventListener("pointermove", drag);
    window.addEventListener("pointerup", drop);
  };

  const arrow =
    "grid size-11 place-items-center rounded-full border border-transparent bg-text text-bg transition-[background-color,color,border-color,scale] duration-200 hover:bg-primary hover:text-on-primary active:scale-95 disabled:pointer-events-none disabled:border-line-strong disabled:bg-transparent disabled:text-muted disabled:opacity-60";

  return (
    <>
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-5 sm:px-8">
        <h2 id={id} className="font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
          {title}
        </h2>
        <div className="flex shrink-0 items-center gap-4">
          {action}
          {edge.start && edge.end ? null : (
            <div className={cx("hidden gap-2 sm:flex", action ? "border-l border-line-strong pl-4" : null)}>
              <button type="button" className={arrow} onClick={() => move(-1)} disabled={edge.start} aria-label="Өмнөх">
                <ChevronLeft size={20} aria-hidden />
              </button>
              <button type="button" className={arrow} onClick={() => move(1)} disabled={edge.end} aria-label="Дараах">
                <ChevronRight size={20} aria-hidden />
              </button>
            </div>
          )}
        </div>
      </div>
      <ul
        ref={track}
        aria-labelledby={id}
        onPointerDown={grab}
        onDragStart={(e) => e.preventDefault()}
        className={cx("scroll-row mt-8", className)}
      >
        {children}
      </ul>
    </>
  );
}
