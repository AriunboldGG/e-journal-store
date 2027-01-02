import type { Metadata } from "next";
import { ThemeEditor } from "@/components/theme-preview/theme-editor";

/** A test page for the settings the mobile app will have. Not in any menu. */
export const metadata: Metadata = {
  title: "Дэлгүүрийн өнгө",
  robots: { index: false, follow: false },
};

export default function ThemePreviewPage() {
  return (
    <div className="mx-auto max-w-[1000px] px-5 sm:px-8">
      <div className="pb-8 pt-6 sm:pt-10">
        <h1 className="font-display text-[2rem] font-medium leading-tight tracking-[-0.03em] sm:text-5xl">
          Дэлгүүрийн өнгө
        </h1>
        <p className="mt-3 max-w-xl text-muted">
          Лого, өнгөө сонгоод жишээг харна уу. «Хадгалах» дарсны дараа энэ браузерт бүх хуудсанд үйлчилнэ.
        </p>
      </div>
      <ThemeEditor />
    </div>
  );
}
