"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { useRef, useState, type TouchEvent } from "react";
import { cx, formatPrice } from "@/lib/format";

export type ShowcaseItem = { slug: string; name: string; price: number; image: string; alt: string };

/**
 * One large product photo at a time, cross-fading, with thumbnails to choose.
 * The progress line under the active thumbnail is the timer: when its animation
 * ends the next product shows. Hover, keyboard focus and the pause button stop
 * it, and with reduced motion it never starts (see globals.css).
 */
export function HeroShowcase({ items }: { items: ShowcaseItem[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = (i: number) => setActive((i + items.length) % items.length);
  const onTouchEnd = (e: TouchEvent) => {
    const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
    if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
  };

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Онцлох бараа"
      data-paused={paused || undefined}
      className="showcase mx-auto w-full max-w-[480px] lg:mr-0 lg:max-w-[min(480px,max(320px,calc((100svh-17rem)*0.8)))]"
    >
      <div
        className="hero-frame relative aspect-[4/5] overflow-hidden rounded-[28px] bg-surface-2 shadow-[var(--shadow-lift)]"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={onTouchEnd}
      >
        {items.map((p, i) => (
          <Link
            key={p.slug}
            href={`/product/${p.slug}`}
            data-active={i === active || undefined}
            className="hero-slide group absolute inset-0 block"
          >
            <Image
              src={p.image}
              alt={p.alt}
              fill
              priority={i === 0}
              sizes="(min-width: 1024px) 480px, 92vw"
              className="object-cover"
            />
            <span className="hero-caption paper-card absolute inset-x-3 bottom-3 flex items-center gap-3 !rounded-[20px] py-3 pl-4 pr-3">
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 font-medium">{p.name}</span>
                <span className="tnum block font-display text-lg font-medium">{formatPrice(p.price)}</span>
              </span>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
                <ArrowUpRight
                  size={20}
                  className="transition-[translate] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </span>
          </Link>
        ))}
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-label={paused ? "Үргэлжлүүлэх" : "Зогсоох"}
          className="absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75 motion-reduce:hidden"
        >
          {paused ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}
        </button>
      </div>

      <ul className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
        {items.map((p, i) => (
          <li key={p.slug}>
            <button
              type="button"
              onClick={() => go(i)}
              aria-label={p.name}
              aria-current={i === active || undefined}
              className="group block w-full"
            >
              <span
                className={cx(
                  "relative block h-16 overflow-hidden rounded-[14px] bg-surface-2 transition-opacity duration-300 sm:h-20",
                  i === active ? "opacity-100" : "opacity-65 group-hover:opacity-100",
                )}
              >
                <Image src={p.image} alt="" fill sizes="110px" className="object-cover" />
              </span>
              <span className="mt-2 block h-1 overflow-hidden rounded-full bg-surface-2">
                {i === active ? (
                  <span className="hero-progress block h-full origin-left rounded-full bg-accent" onAnimationEnd={() => go(active + 1)} />
                ) : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
