import { ArchBackdrop } from "./arch-backdrop";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, ArrowLeft01Icon } from "./icon";
import { cn } from "@/lib/utils";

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
    <section className="relative isolate">
      <ArchBackdrop />
      <div className="container-x flex flex-col gap-3 pb-5 pt-4 md:flex-row md:items-center md:justify-between md:pt-5">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className={cn("text-2xl font-bold leading-10 md:text-3xl md:leading-11", typeof title === "string" && "text-soft")}>{title}</h1>
          {desc && <p className="text-sm leading-6 text-muted">{desc}</p>}
        </div>
        {action}
      </div>
    </section>
  );
}
