"use client";

import { useEffect } from "react";

/** Recolours the header pill while it sits over a block marked data-contrast="brand". */
export function HeaderContrast() {
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const pill = document.querySelector<HTMLElement>(".site-pill");
      if (!pill) return;
      const { top, height } = pill.getBoundingClientRect();
      const middle = top + height / 2;
      const over = [...document.querySelectorAll("[data-contrast=brand]")].some((el) => {
        const box = el.getBoundingClientRect();
        return box.top <= middle && box.bottom >= middle;
      });
      pill.toggleAttribute("data-over-brand", over);
    };
    const queue = () => {
      frame ||= requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);
  return null;
}
