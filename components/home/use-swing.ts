"use client";

import { useEffect, useRef } from "react";

const limit = (n: number, max: number) => Math.max(-max, Math.min(max, n));

/**
 * Hangs every `.swing` element inside the returned ref like clothes on a line.
 * Each is a damped spring: scrolling the row drags them behind, scrolling the
 * page or touching one with the mouse gives a push, and they rock back to rest.
 * The loop only runs while something is moving; reduced motion turns it off.
 */
export function useSwing<T extends HTMLElement>(on: boolean) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const row = ref.current;
    if (!on || !row || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Slightly different weights, so they don't move as one block.
    const clothes = [...row.querySelectorAll<HTMLElement>(".swing")].map((el, i) => ({
      el,
      angle: 0,
      speed: 0,
      stiffness: 34 + (i % 3) * 7,
    }));
    let frame = 0;
    let last = 0;
    let wind = 0; // the angle the row's movement is pulling towards, in degrees
    let rowX = row.scrollLeft;
    let pageY = window.scrollY;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const x = row.scrollLeft;
      // Content moving left leaves the hems trailing to the right.
      const target = limit((-(x - rowX) / Math.max(dt, 0.001)) * 0.007, 9);
      rowX = x;
      wind += (target - wind) * Math.min(1, dt * 12);

      let moving = Math.abs(wind) > 0.05;
      for (const c of clothes) {
        c.speed += (c.stiffness * (wind - c.angle) - 2.6 * c.speed) * dt;
        c.angle = limit(c.angle + c.speed * dt, 11);
        if (Math.abs(c.angle) > 0.05 || Math.abs(c.speed) > 0.3) moving = true;
        c.el.style.rotate = `${c.angle.toFixed(2)}deg`;
      }
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const push = (c: (typeof clothes)[number], by: number) => {
      c.speed = limit(c.speed + by, 40);
      wake();
    };

    const onPage = () => {
      const dy = window.scrollY - pageY;
      pageY = window.scrollY;
      const box = row.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      clothes.forEach((c, i) => push(c, limit(dy, 80) * (i % 2 ? -0.24 : 0.24)));
    };
    const onHover = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const item = (e.target as HTMLElement).closest("li");
      if (!item || item.contains(e.relatedTarget as Node | null)) return;
      const c = clothes.find((k) => item.contains(k.el));
      if (c) push(c, -26);
    };
    // A first breeze as the line comes into view.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        clothes.forEach((c, i) => push(c, i % 2 ? -18 : 22));
        seen.disconnect();
      },
      { threshold: 0.4 },
    );

    seen.observe(row);
    row.addEventListener("scroll", wake, { passive: true });
    row.addEventListener("pointerover", onHover);
    window.addEventListener("scroll", onPage, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      row.removeEventListener("scroll", wake);
      row.removeEventListener("pointerover", onHover);
      window.removeEventListener("scroll", onPage);
      clothes.forEach((c) => (c.el.style.rotate = ""));
    };
  }, [on]);

  return ref;
}
