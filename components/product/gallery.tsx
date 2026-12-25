"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/lib/data/types";
import { cx } from "@/lib/format";

export function Gallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index] ?? images[0];
  if (!current) return null;
  return (
    <div>
      <div className="paper-card relative aspect-[4/5] overflow-hidden">
        <Image
          key={current.url}
          src={current.url}
          alt={current.alt || name}
          fill
          priority
          sizes="(min-width: 1200px) 560px, (min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 ? (
        <ul className="mt-3 flex gap-3" aria-label="Зургууд">
          {images.map((img, i) => (
            <li key={img.url}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${i + 1}-р зураг: ${img.alt}`}
                aria-pressed={i === index}
                className={cx(
                  "relative block size-20 overflow-hidden rounded-[12px] bg-paper transition-[outline-color] sm:size-24",
                  "outline outline-2 outline-offset-2",
                  i === index ? "outline-accent" : "outline-transparent hover:outline-line-strong",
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
}
