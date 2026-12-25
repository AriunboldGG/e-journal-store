"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-[1200px] flex-col items-start px-5 py-16 sm:px-8 sm:py-24">
      <h1 className="font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">Алдаа гарлаа</h1>
      <span className="double-rule mt-6" aria-hidden />
      <p className="mt-6 max-w-md text-muted">Хуудсыг ачаалж чадсангүй. Дахин оролдох эсвэл нүүр хуудас руу буцна уу.</p>
      <div className="mt-8 flex flex-wrap gap-4">
        <button type="button" onClick={reset} className="btn btn-primary">
          <RotateCcw size={18} aria-hidden />
          Дахин оролдох
        </button>
        <Link href="/" className="btn btn-secondary">
          Нүүр хуудас
        </Link>
      </div>
    </div>
  );
}
