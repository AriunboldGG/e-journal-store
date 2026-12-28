"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Plays a block's sequence once when it scrolls into view. Children opt in with
 * the m-* classes in globals.css.
 *
 * The server HTML is fully visible. `is-off` (the hidden start state) is added
 * only to blocks still below the screen, so nothing flashes, and without
 * JavaScript or with reduced motion everything just shows.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight) return;

    el.classList.add("is-off");
    // About 30% visible; less for blocks too tall to ever show that much.
    const threshold = Math.min(0.3, (window.innerHeight * 0.3) / Math.max(box.height, 1));
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || entry.intersectionRatio < threshold - 0.01) return;
        el.classList.replace("is-off", "is-turning");
        io.disconnect();
      },
      // The huge top margin counts blocks already scrolled past as seen, so a jump
      // to the bottom of the page leaves nothing hidden behind it.
      { threshold, rootMargin: "100000px 0px 0px 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.classList.remove("is-off");
    };
  }, []);

  return ref;
}

export function Reveal({
  as: Tag = "div",
  className,
  style,
  children,
  ...rest
}: {
  as?: "div" | "ul" | "ol";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  "aria-label"?: string;
}) {
  const ref = useReveal<HTMLDivElement & HTMLUListElement & HTMLOListElement>();
  return (
    <Tag ref={ref} className={className} style={style} {...rest}>
      {children}
    </Tag>
  );
}
