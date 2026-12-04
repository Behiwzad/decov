import { Hero } from "@/components/home/hero";
import { Categories, FeaturedProducts, HowItWorks, StoreMarquee } from "@/components/home/sections";
import { CompareSection, ForBusiness, StoresShowcase } from "@/components/home/showcase";
import { Plans } from "@/components/pricing/plans";
import { Accordion } from "@/components/ui/accordion";
import { SectionHeading } from "@/components/ui/bits";
import { ButtonLink } from "@/components/ui/button";
import { Icon, AiMagicIcon, StarIcon } from "@/components/ui/icon";
import { ImageSlot } from "@/components/ui/image-slot";
import { Counter, Reveal, Stagger, StaggerItem } from "@/components/ui/motion";
import { faqs, testimonials } from "@/lib/data";

export default function Home() {
  return (
    <>
      <Hero />
      <StoreMarquee />
      <Stats />
      <HowItWorks />
      <Categories />
      <FeaturedProducts />
      <CompareSection />

      <StoresShowcase />

      <ForBusiness />

      {/* Pricing */}
      <section id="plans" className="container-x section-y">
        <SectionHeading center eyebrow="تعرفه فروشگاه‌ها" title="پلنی که با کسب‌وکارت رشد می‌کند" desc="۱۴ روز رایگان امتحان کن. بدون نیاز به کارت بانکی، هر زمان قابل لغو." />
        <Plans />
      </section>

      {/* Testimonials */}
      <section className="container-x section-y">
        <SectionHeading center eyebrow="نظر کاربران" title="خریداران، فروشندگان و طراحان می‌گویند" />
        <Stagger className="grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <StaggerItem key={t.name} className="flex h-full flex-col gap-6 rounded-[28px] border border-line bg-surface p-7 shadow-xs">
              <div className="flex gap-0.5 text-warning">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Icon key={i} icon={StarIcon} size={16} className="fill-warning" />
                ))}
              </div>
              <p className="flex-1 text-[15px] leading-8">«{t.text}»</p>
              <div className="flex items-center gap-3">
                <ImageSlot id={t.avatar} alt={t.name} label={false} sizes="44px" className="size-11 rounded-full" />
                <div className="flex flex-col">
                  <span className="text-sm font-bold">{t.name}</span>
                  <span className="text-xs text-muted">{t.role}</span>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-x grid gap-10 section-y lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading eyebrow="سؤالات متداول" title="جواب سؤال‌هایت اینجاست" desc="سؤال دیگری داری؟ تیم پشتیبانی دکووی هر روز از ۹ تا ۲۱ پاسخگوست." />
        </div>
        <Reveal className="lg:col-span-8">
          <Accordion items={faqs} />
        </Reveal>
      </section>

      <FinalCta />
    </>
  );
}

function Stats() {
  const items = [
    { v: 12000, s: "+", l: "اتاق طراحی‌شده" },
    { v: 240, s: "+", l: "فروشگاه فعال" },
    { v: 18500, s: "+", l: "محصول قابل امتحان" },
    { v: 98, s: "٪", l: "دقت تشخیص سطوح" },
  ];
  return (
    <section className="container-x pt-16">
      <div className="grid grid-cols-2 divide-line overflow-hidden rounded-[28px] border border-line bg-surface md:grid-cols-4 md:divide-x md:divide-x-reverse">
        {items.map((it, i) => (
          <Reveal key={it.l} delay={i * 0.06} className="flex flex-col items-center gap-1 border-line px-4 py-8 text-center max-md:odd:border-e max-md:[&:nth-child(-n+2)]:border-b">
            <span className="text-3xl font-extrabold tracking-tight md:text-4xl">
              <Counter to={it.v} suffix={it.s} />
            </span>
            <span className="text-sm text-muted">{it.l}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="container-x pt-8">
      <Reveal className="relative overflow-hidden rounded-[40px] bg-primary px-6 py-16 text-center text-white md:py-24">
        <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgb(255_255_255/.09)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/.09)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-primary-deep/60 to-transparent" />
        <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-6">
          <h2 className="text-balance-fa text-3xl font-extrabold leading-[1.4] md:text-5xl md:leading-[1.3]">همین حالا اتاقت را از نو ببین.</h2>
          <p className="text-base leading-8 text-white/80">رایگان است و کمتر از یک دقیقه طول می‌کشد. فقط یک عکس از اتاقت لازم داری.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink href="/visualizer" size="lg" className="bg-white text-neutral-950 hover:bg-white/90">
              <Icon icon={AiMagicIcon} size={20} />
              شروع طراحی رایگان
            </ButtonLink>
            <ButtonLink href="/pricing" size="lg" variant="ghost" className="border border-white/30 text-white hover:bg-white/10 hover:text-white">
              من فروشنده‌ام
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
