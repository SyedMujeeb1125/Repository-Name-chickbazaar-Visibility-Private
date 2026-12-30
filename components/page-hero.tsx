import type { ReactNode } from "react";

type PageHeroProps = {
  eyebrow?: string;
  title: string;
  children: ReactNode;
};

export function PageHero({ eyebrow, title, children }: PageHeroProps) {
  return (
    <section className="border-b border-slate-200/80 bg-slate-50 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {eyebrow ? (
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-2.5 max-w-3xl text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
          {title}
        </h1>
        <div className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
          {children}
        </div>
      </div>
    </section>
  );
}
