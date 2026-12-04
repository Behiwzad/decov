import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Plans } from "@/components/pricing/plans";
import { Accordion } from "@/components/ui/accordion";
import { SectionHeading } from "@/components/ui/bits";
import { ButtonLink } from "@/components/ui/button";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";
import { Icon, Store01Icon, Package01Icon, AiMagicIcon, ChartLineData01Icon, CodeIcon } from "@/components/ui/icon";

export const metadata: Metadata = { title: "ویژه فروشگاه‌ها و تعرفه‌ها" };

const steps = [
  { icon: Store01Icon, t: "ثبت‌نام و ساخت فروشگاه", d: "نام، لوگو و رنگ برندت را وارد کن؛ سایت فروشگاهی با لینک decov.ir/@نام‌تو ساخته می‌شود." },
  { icon: Package01Icon, t: "افزودن محصولات", d: "محصولات را با عکس بافت، قیمت و مشخصات اضافه کن یا از فایل اکسل وارد کن." },
  { icon: AiMagicIcon, t: "اتصال به اتاق هوشمند", d: "در پلن حرفه‌ای، محصولاتت خودکار به ابزار امتحان در اتاق دکووی وصل می‌شوند." },
  { icon: ChartLineData01Icon, t: "فروش و رشد", d: "از داشبورد ببین کدام محصول بیشتر امتحان و خریده شده و موجودی را مدیریت کن." },
];

const sellerFaq = [
  { q: "آیا برای شروع به دانش فنی نیاز دارم؟", a: "خیر. ساخت فروشگاه کاملاً بدون کدنویسی است و در کمتر از ۱۰ دقیقه انجام می‌شود." },
  { q: "کارمزد فروش دریافت می‌کنید؟", a: "در پلن‌های فعلی فقط هزینه اشتراک دریافت می‌شود و از فروش شما کارمزدی کسر نمی‌شود." },
  { q: "عکس بافت محصولات را چطور تهیه کنم؟", a: "یک عکس روبه‌رو و بدون سایه از محصول کافی است. تیم دکووی در پلن حرفه‌ای در آماده‌سازی بافت‌ها کمکتان می‌کند." },
  { q: "می‌توانم ابزار اتاق هوشمند را در سایت خودم داشته باشم؟", a: "بله، در پلن سازمانی یک ویجت قابل جاسازی و API تشخیص دیوار و کف در اختیار شما قرار می‌گیرد." },
];

export default function PricingPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "خانه" }, { label: "ویژه فروشگاه‌ها" }]}
        title={
          <>
            فروشگاهت را در دکووی بساز؛
            <br />
            <span className="text-primary">بگذار مشتری قبل از خرید ببیند.</span>
          </>
        }
        desc="سایت فروشگاهی اختصاصی، حضور در بازار دکووی و ابزار هوش مصنوعی امتحان محصول در اتاق — همه در یک اشتراک."
        action={
          <ButtonLink href="#plans" size="lg" variant="inverse">
            مشاهده پلن‌ها
          </ButtonLink>
        }
      />

      <section className="container-x pb-20">
        <Stagger className="grid gap-4 md:grid-cols-4">
          {steps.map((s, i) => (
            <StaggerItem key={s.t} className="relative flex flex-col gap-3 rounded-[24px] border border-line bg-surface p-6">
              <span className="absolute end-5 top-5 font-mono text-xs text-subtle">۰{(i + 1).toLocaleString("fa-IR")}</span>
              <span className="grid size-11 place-items-center rounded-xl bg-fg text-bg">
                <Icon icon={s.icon} size={20} />
              </span>
              <h3 className="mt-2 font-bold">{s.t}</h3>
              <p className="text-[13px] leading-7 text-muted">{s.d}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section id="plans" className="container-x scroll-mt-24 py-12">
        <SectionHeading center eyebrow="تعرفه‌ها" title="پلن مناسب کسب‌وکارت را انتخاب کن" desc="۱۴ روز رایگان، بدون نیاز به کارت بانکی." />
        <Plans />
      </section>

      <section id="api" className="container-x scroll-mt-24 py-20">
        <Reveal className="grid items-center gap-10 overflow-hidden rounded-[32px] border border-line bg-surface p-8 md:p-12 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
              <Icon icon={CodeIcon} size={24} />
            </span>
            <h2 className="text-2xl font-extrabold md:text-3xl">API تشخیص دیوار و کف</h2>
            <p className="text-[15px] leading-8 text-muted">
              برای تولیدکنندگان و برندهای بزرگ: مدل Image Segmentation دکووی را مستقیم در سایت یا اپلیکیشن خودتان به کار بگیرید.
            </p>
            <ButtonLink href="#plans" variant="outline" className="w-fit">
              درخواست دسترسی
            </ButtonLink>
          </div>
          <pre dir="ltr" className="overflow-x-auto rounded-2xl bg-[#0b0d12] p-5 font-mono text-[12px] leading-6 text-[#c9d1d9]">
            <code>
              <span className="text-[#ff7b72]">POST</span> /api/segment{"\n"}
              <span className="text-[#8b949e]">Content-Type: multipart/form-data</span>
              {"\n\n"}
              {"{"}
              {"\n  "}
              <span className="text-[#79c0ff]">&quot;masks&quot;</span>: [{"\n    "}
              {"{ "}
              <span className="text-[#79c0ff]">&quot;label&quot;</span>: <span className="text-[#a5d6ff]">&quot;wall&quot;</span>, <span className="text-[#79c0ff]">&quot;confidence&quot;</span>: <span className="text-[#ffa657]">0.97</span>
              {" },"}
              {"\n    "}
              {"{ "}
              <span className="text-[#79c0ff]">&quot;label&quot;</span>: <span className="text-[#a5d6ff]">&quot;floor&quot;</span>, <span className="text-[#79c0ff]">&quot;confidence&quot;</span>: <span className="text-[#ffa657]">0.95</span>
              {" }"}
              {"\n  ]\n}"}
            </code>
          </pre>
        </Reveal>
      </section>

      <section id="faq" className="container-x scroll-mt-24 grid gap-10 py-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading eyebrow="راهنمای فروشندگان" title="سؤالات فروشندگان" />
        </div>
        <Reveal className="lg:col-span-8">
          <Accordion items={sellerFaq} />
        </Reveal>
      </section>
    </>
  );
}
