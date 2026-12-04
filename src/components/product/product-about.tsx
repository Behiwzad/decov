import type { CategorySlug, Product, Store } from "@/lib/data";
import { getCategory, productsOfStore } from "@/lib/data";
import { fa, faDecimal } from "@/lib/utils";
import { StoreAvatar, PlanBadge } from "@/components/ui/bits";
import { Icon, RulerIcon, PaintBrush01Icon, Layers01Icon, StarIcon, Home01Icon } from "@/components/ui/icon";

/** How each category goes on — short, practical steps shown under "about". */
const howTo: Record<CategorySlug, string[]> = {
  paint: ["سطح را تمیز و ترک‌ها را بتونه کنید", "یک لایه آستر بزنید و بگذارید خشک شود", "دو لایه رنگ با فاصله ۴ ساعت اجرا کنید"],
  wallpaper: ["دیوار را صاف، خشک و بدون گردوغبار کنید", "چسب را روی دیوار بزنید و رول را از بالا بچسبانید", "حباب‌ها را با کاردک نرم از وسط به لبه‌ها خارج کنید"],
  panel: ["زیرسازی یا چسب مخصوص را روی دیوار آماده کنید", "پنل‌ها را از گوشه و با تراز نصب کنید", "درزها و لبه‌ها را با پروفیل یا درزگیر تمام کنید"],
  parquet: ["کف را تراز و فوم زیرسازی را پهن کنید", "پارکت‌ها را کلیکی و با ۱ سانت فاصله از دیوار بچینید", "قرنیز و پروفیل‌های انتهایی را نصب کنید"],
  tile: ["سطح زیرکار را تراز و آغشته کنید", "کاشی را با چسب کاشی و اسپیسر بچینید", "پس از ۲۴ ساعت بندکشی و تمیزکاری کنید"],
  stone: ["زیرکار را با ملات یا چسب مخصوص سنگ آماده کنید", "سنگ‌ها را با تراز لیزری و فاصله یکنواخت نصب کنید", "پس از خشک شدن، سطح را نانو یا واکس کنید"],
  vinyl: ["کف را صاف، خشک و تمیز کنید", "قطعات را کلیکی یا با چسب از وسط اتاق بچینید", "لبه‌ها را برش زده و قرنیز را نصب کنید"],
  carpet: ["کف را تمیز و تراز کنید", "موکت یا تایل را از مرکز اتاق پهن کنید", "لبه‌ها را برش زده و نوار انتهایی را نصب کنید"],
};

export function ProductAbout({ product, store, specs }: { product: Product; store: Store; specs: string[][] }) {
  const cat = getCategory(product.category)!;
  const facts = [
    { i: RulerIcon, k: "پوشش هر واحد", v: `${fa(product.coverage)} متر مربع` },
    { i: Home01Icon, k: "مناسب برای", v: product.surface.map((s) => (s === "wall" ? "دیوار" : "کف")).join(" و ") },
    { i: PaintBrush01Icon, k: "پوشش سطح", v: product.finish },
    { i: StarIcon, k: "رضایت خریداران", v: `${faDecimal(product.rating)} از ۵` },
  ];

  return (
    <div className="mt-16 grid gap-6 lg:grid-cols-12">
      {/* about + facts + how-to */}
      <section className="flex flex-col overflow-hidden rounded-[28px] border border-line bg-surface lg:col-span-7">
        <div className="flex flex-col gap-4 p-6 md:p-8">
          <span className="text-xs font-semibold text-primary">درباره محصول</span>
          <h2 className="text-xl font-extrabold leading-9 md:text-2xl">{product.name}</h2>
          <p className="text-[15px] leading-9 text-muted">{product.description}</p>
        </div>

        {/* hairline grid: 1px gaps over the line colour, so every divider has the same weight */}
        <dl className="grid grid-cols-2 gap-px border-y border-line bg-line md:grid-cols-4">
          {facts.map((f) => (
            <div key={f.k} className="flex flex-col gap-2 bg-surface p-5">
              <Icon icon={f.i} size={20} className="text-subtle" />
              <dt className="text-[11px] text-muted">{f.k}</dt>
              <dd className="text-sm font-bold">{f.v}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-col gap-4 p-6 md:p-8">
          <h3 className="flex items-center gap-2 text-sm font-bold">
            <Icon icon={Layers01Icon} size={18} className="text-primary" />
            اجرای {cat.name} در سه قدم
          </h3>
          <ol className="grid gap-3 md:grid-cols-3">
            {howTo[cat.slug].map((t, i) => (
              <li key={t} className="flex flex-col gap-3 rounded-2xl bg-surface-2 p-4">
                <span className="grid size-7 place-items-center rounded-full bg-fg text-xs font-bold text-bg">{fa(i + 1)}</span>
                <span className="text-[13px] leading-6">{t}</span>
              </li>
            ))}
          </ol>
        </div>

      </section>

      {/* specs + seller */}
      <aside className="flex flex-col gap-6 lg:col-span-5">
        <section className="overflow-hidden rounded-[28px] border border-line bg-surface">
          <h2 className="px-6 pb-3 pt-6 text-base font-bold">مشخصات فنی</h2>
          <dl className="px-2 pb-2">
            {specs.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 rounded-xl px-4 py-3 text-sm odd:bg-surface-2/70">
                <dt className="text-muted">{k}</dt>
                <dd className="text-end font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col gap-4 rounded-[28px] border border-line bg-surface p-6">
          <div className="flex items-center gap-3">
            <StoreAvatar store={store} size={48} />
            <div className="flex min-w-0 flex-col gap-1">
              <span className="flex items-center gap-1.5 text-sm font-bold">
                {store.name}
                <PlanBadge plan={store.plan} compact />
              </span>
              <span className="truncate text-xs text-muted">{store.tagline}</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              ["امتیاز", faDecimal(store.rating)],
              ["شهر", store.city],
              ["محصول", fa(productsOfStore(store.slug).length)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-surface-2 px-2 py-3">
                <div className="text-sm font-bold">{v}</div>
                <div className="text-[11px] text-muted">{k}</div>
              </div>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
