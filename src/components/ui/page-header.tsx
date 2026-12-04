import { ArchBackdrop } from "./arch-backdrop";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, ArrowLeft01Icon } from "./icon";
import { Reveal } from "./motion";

export function Breadcrumbs({ crumbs }: { crumbs: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="مسیر" className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
      {crumbs.map((c, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {c.href ? (
            <Link href={c.href} className="transition-colors hover:text-fg">
              {c.label}
            </Link>
          ) : (
            <span className="text-fg">{c.label}</span>
          )}
          {i < crumbs.length - 1 && <Icon icon={ArrowLeft01Icon} size={12} className="text-subtle" />}
        </span>
      ))}
    </nav>
  );
}

export function PageHeader({ crumbs, title, desc, action }: { crumbs: { href?: string; label: string }[]; title: ReactNode; desc?: ReactNode; action?: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <ArchBackdrop />
      <div className="container-x flex flex-col gap-5 pb-10 pt-8 md:flex-row md:items-end md:justify-between md:pb-12 md:pt-12">
        <Reveal className="flex max-w-2xl flex-col gap-4">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="text-3xl font-extrabold tracking-tight md:text-[40px] md:leading-[1.3]">{title}</h1>
          {desc && <p className="text-[15px] leading-8 text-muted">{desc}</p>}
        </Reveal>
        {action}
      </div>
    </section>
  );
}
