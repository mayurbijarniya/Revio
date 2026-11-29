import type { ReactNode } from "react";

/**
 * Shared layout for marketing content pages (About, Security, Privacy, Terms, Integrations):
 * consistent width, spacing and readable typography in light and dark mode.
 */
export function PageShell({
  eyebrow,
  title,
  intro,
  meta,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  meta?: string;
  children: ReactNode;
}) {
  return (
    <div className="w-full max-w-[1920px] mx-auto border-x border-[var(--code-border)] flex-1 bg-[var(--background)]">
      <header className="border-b border-[var(--code-border)] px-6 sm:px-10 lg:px-16 py-10 sm:py-14 lg:py-16">
        <span className="font-mono text-[10px] sm:text-xs font-medium text-[var(--primary-text)] mb-3 block uppercase tracking-wider">
          [ {eyebrow} ]
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight uppercase">{title}</h1>
        {meta && <p className="mt-3 font-mono text-xs text-[var(--foreground)]/50">{meta}</p>}
        {intro && (
          <p className="mt-5 sm:mt-6 max-w-3xl text-base sm:text-lg text-[var(--foreground)]/75 leading-relaxed">{intro}</p>
        )}
      </header>
      <div className="px-6 sm:px-10 lg:px-16 py-10 sm:py-14">{children}</div>
    </div>
  );
}

/** A titled block of body text with readable line length and spacing */
export function ContentSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="max-w-3xl mb-10 sm:mb-12 last:mb-0">
      <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">{title}</h2>
      <div className="space-y-3 text-sm sm:text-base text-[var(--foreground)]/75 leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_strong]:text-[var(--foreground)] [&_strong]:font-semibold [&_a]:text-[var(--primary-text)] [&_a]:underline [&_a]:underline-offset-2">
        {children}
      </div>
    </section>
  );
}

/** Bordered card used for feature and security highlights */
export function InfoCard({ label, title, children }: { label?: string; title: string; children: ReactNode }) {
  return (
    <div className="border border-[var(--code-border)] p-6 sm:p-8 bg-[var(--code-bg)] hover:border-[var(--primary)]/50 transition-colors">
      {label && (
        <div className="font-mono text-[10px] font-bold mb-3 uppercase tracking-wider text-[var(--primary-text)]">[ {label} ]</div>
      )}
      <h3 className="text-lg sm:text-xl font-bold mb-2 sm:mb-3">{title}</h3>
      <div className="text-sm text-[var(--foreground)]/70 leading-relaxed space-y-2 [&_ul]:space-y-1.5 [&_ul]:font-mono [&_ul]:text-xs">
        {children}
      </div>
    </div>
  );
}
