"use client";

import { RotateCcw } from "lucide-react";

export default function ProductsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8">
      <div className="panel mx-auto max-w-lg px-6 py-14 text-center">
        <p className="font-display text-2xl font-medium">Бүтээгдэхүүнийг ачаалж чадсангүй</p>
        <p className="mt-3 text-muted">Сүлжээний алдаа гарсан байж магадгүй. Дахин оролдоно уу.</p>
        <button type="button" onClick={reset} className="btn btn-primary mt-7">
          <RotateCcw size={18} aria-hidden />
          Дахин оролдох
        </button>
      </div>
    </div>
  );
}
