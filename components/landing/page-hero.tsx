import type { ReactNode } from "react";

export function PageHero({
  title,
  subtitle,
  eyebrow,
  icon,
}: {
  title: string;
  subtitle?: string | null;
  eyebrow?: string | null;
  icon?: ReactNode;
}) {
  return (
    <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-teal-700 px-6 py-16 text-center text-white">
      {icon ? (
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
          {icon}
        </div>
      ) : null}
      {eyebrow ? (
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-50">{eyebrow}</p>
      ) : null}
      <h1
        className={`text-4xl font-extrabold tracking-tight md:text-5xl ${eyebrow ? "mt-3" : ""}`}
      >
        {title}
      </h1>
      {subtitle ? <p className="mx-auto mt-4 max-w-2xl text-lg text-blue-50">{subtitle}</p> : null}
    </section>
  );
}
