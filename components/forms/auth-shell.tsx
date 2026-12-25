import type { ReactNode } from "react";

export function AuthShell({ title, intro, children, footer }: { title: string; intro?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[440px] px-5 pb-10 pt-6 sm:pt-12">
      <h1 className="font-display text-[2rem] font-medium leading-tight tracking-[-0.03em]">{title}</h1>
      {intro ? <p className="mt-3 text-muted">{intro}</p> : null}
      <div className="mt-8">{children}</div>
      {footer ? <div className="mt-8 border-t border-line pt-6 text-muted">{footer}</div> : null}
    </div>
  );
}
