import Link from "next/link";
import { Logo } from "./logo";
import { Icon, InstagramIcon, TelegramIcon, LinkedinIcon, Mail01Icon } from "@/components/ui/icon";
import { categories } from "@/lib/data";

const cols = [
  {
    title: "دکووی",
    links: [
      { href: "/products", label: "همه محصولات" },
      { href: "/stores", label: "فروشگاه‌ها" },
      { href: "/visualizer", label: "اتاق هوشمند" },
      { href: "/#faq", label: "سؤالات متداول" },
    ],
  },
  {
    title: "دسته‌بندی‌ها",
    links: categories.slice(0, 5).map((c) => ({ href: `/products?category=${c.slug}`, label: c.name })),
  },
  {
    title: "فروشگاه‌ها",
    links: [
      { href: "/join", label: "ثبت فروشگاه" },
      { href: "/pricing#plans", label: "تعرفه اشتراک" },
      { href: "/pricing#faq", label: "راهنمای فروشندگان" },
      { href: "/pricing#api", label: "API هوش مصنوعی" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="container-x grid gap-12 py-14 md:grid-cols-12">
        <div className="flex flex-col gap-5 md:col-span-4">
          <Logo />
          <p className="max-w-sm text-sm leading-7 text-muted">
            بازار آنلاین مصالح دکوراتیو با هوش مصنوعی. دیوار و کف خانه‌تان را با محصولات واقعی فروشگاه‌ها، قبل از خرید ببینید.
          </p>
          <div className="flex gap-2">
            {[InstagramIcon, TelegramIcon, LinkedinIcon, Mail01Icon].map((ic, i) => (
              <a key={i} href="#" aria-label="شبکه اجتماعی" className="grid size-10 place-items-center rounded-xl border border-line text-muted transition-colors hover:border-line-strong hover:text-fg">
                <Icon icon={ic} size={18} />
              </a>
            ))}
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title} className="md:col-span-2">
            <h3 className="mb-4 text-sm font-semibold">{c.title}</h3>
            <ul className="flex flex-col gap-3">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-muted transition-colors hover:text-fg">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="md:col-span-2">
          <h3 className="mb-4 text-sm font-semibold">نماد اعتماد</h3>
          <div className="grid grid-cols-2 gap-2">
            {["enamad", "samandehi"].map((id) => (
              <div key={id} className="grid aspect-square place-items-center rounded-xl border border-dashed border-line-strong text-center font-mono text-[10px] text-subtle" dir="ltr">
                {id}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-subtle md:flex-row">
          <span>© ۱۴۰۵ دکووی — تمامی حقوق محفوظ است.</span>
        </div>
      </div>
    </footer>
  );
}
