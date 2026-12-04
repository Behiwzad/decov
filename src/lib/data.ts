/**
 * Mock data layer for Decov.
 * Everything here will later come from the backend (stores register and
 * manage their own products). Keep the shapes stable so pages don't change.
 */

export type Surface = "wall" | "floor";

export type Texture =
  | { kind: "paint"; color: string }
  | { kind: "wood"; base: string; grain: string; plank?: number }
  | { kind: "tile"; base: string; accent: string; pattern: "checker" | "encaustic" | "hex" | "subway" | "terrazzo" | "chevron" | "zellige" | "scallop" }
  | { kind: "marble"; base: string; vein: string }
  | { kind: "wallpaper"; base: string; accent: string; pattern: "stripes" | "geo" | "floral" | "arch" | "deco" | "palm" | "wave" }
  | { kind: "carpet"; base: string; accent: string }
  | { kind: "concrete"; base: string };

export type CategorySlug =
  | "paint"
  | "wallpaper"
  | "parquet"
  | "tile"
  | "stone"
  | "vinyl"
  | "carpet"
  | "panel";

export type Category = {
  slug: CategorySlug;
  name: string;
  surface: Surface[];
  /** image slot id, see /image-prompts.txt */
  image: string;
  blurb: string;
};

export type Plan = "starter" | "pro" | "enterprise";

export type Store = {
  slug: string;
  name: string;
  tagline: string;
  about: string;
  city: string;
  since: number;
  rating: number;
  reviews: number;
  followers: number;
  verified: boolean;
  plan: Plan;
  /** brand colour used for the store mini-site */
  brand: string;
  monogram: string;
  categories: CategorySlug[];
  phone: string;
  address: string;
  /** image slot id for the store cover */
  cover: string;
};

export type Product = {
  id: string;
  name: string;
  store: string; // store slug
  category: CategorySlug;
  surface: Surface[];
  price: number; // Toman, per unit
  oldPrice?: number;
  unit: string;
  /** square meters covered by one unit, used for the quantity calculator */
  coverage: number;
  size: string;
  finish: string;
  rating: number;
  reviews: number;
  stock: number;
  isNew?: boolean;
  texture: Texture;
  /** visual scale of the texture on large surfaces (px) */
  scale?: number;
  description: string;
};

export const categories: Category[] = [
  { slug: "paint", name: "رنگ دیوار", surface: ["wall"], image: "category-paint", blurb: "رنگ‌های پلاستیک، اکریلیک و مات" },
  { slug: "wallpaper", name: "کاغذ دیواری", surface: ["wall"], image: "category-wallpaper", blurb: "طرح‌های مدرن، کلاسیک و هندسی" },
  { slug: "panel", name: "دیوارپوش", surface: ["wall"], image: "category-panel", blurb: "پنل چوبی، PVC و ترمو وال" },
  { slug: "parquet", name: "پارکت و لمینت", surface: ["floor"], image: "category-parquet", blurb: "چوب طبیعی، لمینت و HDF" },
  { slug: "tile", name: "کاشی و سرامیک", surface: ["floor", "wall"], image: "category-tile", blurb: "پرسلان، سرامیک و کاشی سنتی" },
  { slug: "stone", name: "سنگ", surface: ["floor", "wall"], image: "category-stone", blurb: "مرمر، تراورتن و اسلب" },
  { slug: "vinyl", name: "کفپوش وینیل", surface: ["floor"], image: "category-vinyl", blurb: "ضدآب، کلیکی و چسبی" },
  { slug: "carpet", name: "موکت", surface: ["floor"], image: "category-carpet", blurb: "موکت اداری، خانگی و تایل" },
];

export const stores: Store[] = [
  {
    slug: "rangara",
    name: "خانه رنگ آرا",
    tagline: "رنگ‌هایی که خانه را زنده می‌کنند",
    about:
      "خانه رنگ آرا از سال ۱۳۸۹ در زمینه تأمین و پخش رنگ‌های ساختمانی درجه یک فعالیت می‌کند. مشاوره رنگ رایگان و ارسال به سراسر کشور از خدمات ماست.",
    city: "تبریز",
    since: 1389,
    rating: 4.8,
    reviews: 312,
    followers: 4200,
    verified: true,
    plan: "pro",
    brand: "#E4572E",
    monogram: "ر",
    categories: ["paint"],
    phone: "۰۴۱-۳۳۳۳۴۴۵۵",
    address: "تبریز، خیابان ولیعصر، نبش فلسطین",
    cover: "store-cover-rangara",
  },
  {
    slug: "parquet-novin",
    name: "پارکت نوین",
    tagline: "گرمای چوب، زیر پای شما",
    about:
      "واردکننده مستقیم پارکت چوبی و لمینت از اروپا با ضمانت ۱۵ ساله، نصب تخصصی و بازدید رایگان.",
    city: "تهران",
    since: 1392,
    rating: 4.7,
    reviews: 198,
    followers: 3100,
    verified: true,
    plan: "pro",
    brand: "#8B5E34",
    monogram: "پ",
    categories: ["parquet", "vinyl"],
    phone: "۰۲۱-۸۸۷۷۶۶۵۵",
    address: "تهران، خیابان شریعتی، بالاتر از پل صدر",
    cover: "store-cover-parquet-novin",
  },
  {
    slug: "mehregan-tile",
    name: "کاشی‌سرای مهرگان",
    tagline: "کاشی ایرانی با نگاه امروز",
    about:
      "تولیدکننده کاشی‌های سنتی و سرامیک‌های طرح‌دار با بیش از ۳۰۰ طرح اختصاصی، الهام گرفته از معماری اصفهان.",
    city: "اصفهان",
    since: 1385,
    rating: 4.9,
    reviews: 421,
    followers: 6800,
    verified: true,
    plan: "pro",
    brand: "#1D6E8C",
    monogram: "م",
    categories: ["tile", "stone"],
    phone: "۰۳۱-۳۲۲۲۱۱۰۰",
    address: "اصفهان، خیابان چهارباغ بالا",
    cover: "store-cover-mehregan-tile",
  },
  {
    slug: "sepid-decor",
    name: "دکوراسیون سپید",
    tagline: "کاغذ دیواری و دیوارپوش مدرن",
    about:
      "مجموعه‌ای از کاغذ دیواری‌های اروپایی و دیوارپوش‌های چوبی برای خانه‌های مینیمال و مدرن.",
    city: "شیراز",
    since: 1396,
    rating: 4.6,
    reviews: 141,
    followers: 2300,
    verified: true,
    plan: "starter",
    brand: "#3C3C3C",
    monogram: "س",
    categories: ["wallpaper", "panel"],
    phone: "۰۷۱-۳۶۶۶۵۵۴۴",
    address: "شیراز، بلوار چمران",
    cover: "store-cover-sepid-decor",
  },
  {
    slug: "alborz-stone",
    name: "سنگ‌سرای البرز",
    tagline: "سنگ طبیعی، اصالت ماندگار",
    about:
      "عرضه مستقیم سنگ‌های مرمر، تراورتن و اسلب‌های بزرگ‌مقیاس از معادن ایران با برش سفارشی.",
    city: "کرج",
    since: 1380,
    rating: 4.7,
    reviews: 167,
    followers: 1900,
    verified: true,
    plan: "pro",
    brand: "#6B7A8F",
    monogram: "ب",
    categories: ["stone", "tile"],
    phone: "۰۲۶-۳۴۴۴۵۵۶۶",
    address: "کرج، جاده ملارد، شهرک سنگ",
    cover: "store-cover-alborz-stone",
  },
  {
    slug: "termeh-carpet",
    name: "موکت ترمه",
    tagline: "نرمی و آرامش در هر قدم",
    about: "تأمین‌کننده موکت‌های خانگی و اداری، موکت تایل و فرش ماشینی با نصب رایگان در مشهد.",
    city: "مشهد",
    since: 1394,
    rating: 4.5,
    reviews: 96,
    followers: 1200,
    verified: false,
    plan: "starter",
    brand: "#7A3E65",
    monogram: "ت",
    categories: ["carpet"],
    phone: "۰۵۱-۳۸۸۸۷۷۶۶",
    address: "مشهد، بلوار سجاد",
    cover: "store-cover-termeh-carpet",
  },
  {
    slug: "vinylkar",
    name: "وینیل‌کار",
    tagline: "کفپوش ضدآب برای زندگی واقعی",
    about: "متخصص کفپوش‌های وینیل SPC و LVT، مناسب آشپزخانه و سرویس با ضمانت ضدآب بودن.",
    city: "تهران",
    since: 1398,
    rating: 4.6,
    reviews: 88,
    followers: 950,
    verified: true,
    plan: "pro",
    brand: "#2F855A",
    monogram: "و",
    categories: ["vinyl"],
    phone: "۰۲۱-۴۴۳۳۲۲۱۱",
    address: "تهران، شهرک غرب، بلوار دادمان",
    cover: "store-cover-vinylkar",
  },
  {
    slug: "atelier-divar",
    name: "آتلیه دیوار",
    tagline: "دیوار، بوم نقاشی شماست",
    about: "طراحی و چاپ کاغذ دیواری سفارشی و فروش رنگ‌های دکوراتیو و افکت‌دار.",
    city: "تبریز",
    since: 1399,
    rating: 4.8,
    reviews: 74,
    followers: 1600,
    verified: true,
    plan: "starter",
    brand: "#B7791F",
    monogram: "آ",
    categories: ["wallpaper", "paint"],
    phone: "۰۴۱-۳۵۵۵۶۶۷۷",
    address: "تبریز، ولیعصر، خیابان شریعتی",
    cover: "store-cover-atelier-divar",
  },
];

export const products: Product[] = [
  // ——— paint
  { id: "p-101", name: "رنگ پلاستیک مات — شیری", store: "rangara", category: "paint", surface: ["wall"], price: 1_850_000, unit: "گالن", coverage: 12, size: "۴ لیتر", finish: "مات", rating: 4.8, reviews: 96, stock: 40, texture: { kind: "paint", color: "#EFE9DF" }, description: "رنگ پلاستیک مات با پوشانندگی بالا، قابل شستشو و بدون بو. مناسب اتاق خواب و پذیرایی." },
  { id: "p-102", name: "رنگ اکریلیک — آبی نیلی", store: "rangara", category: "paint", surface: ["wall"], price: 2_400_000, oldPrice: 2_750_000, unit: "گالن", coverage: 12, size: "۴ لیتر", finish: "نیم‌براق", rating: 4.7, reviews: 51, stock: 18, texture: { kind: "paint", color: "#2E4A7D" }, description: "اکریلیک نیم‌براق با رنگ عمیق نیلی. مقاوم در برابر رطوبت و مناسب دیوار شاخص." },
  { id: "p-103", name: "رنگ پلاستیک — سبز زیتونی", store: "rangara", category: "paint", surface: ["wall"], price: 1_950_000, unit: "گالن", coverage: 12, size: "۴ لیتر", finish: "مات", rating: 4.9, reviews: 73, stock: 26, isNew: true, texture: { kind: "paint", color: "#7D8461" }, description: "رنگ مات طبیعی با تُن زیتونی که حس آرامش و طبیعت را به فضا می‌آورد." },
  { id: "p-104", name: "رنگ پلاستیک — کرم بیسکویتی", store: "atelier-divar", category: "paint", surface: ["wall"], price: 1_790_000, unit: "گالن", coverage: 12, size: "۴ لیتر", finish: "مات", rating: 4.6, reviews: 22, stock: 34, texture: { kind: "paint", color: "#D9C3A5" }, description: "رنگی گرم و خنثی که با هر نوع کفپوشی هماهنگ است." },
  { id: "p-105", name: "رنگ دکوراتیو — ترافیکی سفالی", store: "atelier-divar", category: "paint", surface: ["wall"], price: 3_200_000, unit: "گالن", coverage: 10, size: "۴ لیتر", finish: "مخملی", rating: 4.8, reviews: 15, stock: 9, isNew: true, texture: { kind: "paint", color: "#C0674A" }, description: "رنگ دکوراتیو مخملی با ته‌رنگ سفالی؛ مناسب دیوار شاخص پذیرایی." },
  { id: "p-106", name: "رنگ پلاستیک — طوسی مه", store: "rangara", category: "paint", surface: ["wall"], price: 1_850_000, unit: "گالن", coverage: 12, size: "۴ لیتر", finish: "مات", rating: 4.7, reviews: 64, stock: 50, texture: { kind: "paint", color: "#B9BDC0" }, description: "طوسی روشن مدرن با ته‌رنگ سرد؛ پرفروش‌ترین رنگ فضاهای مینیمال." },

  // ——— wallpaper
  { id: "p-201", name: "کاغذ دیواری راه‌راه لینن", store: "sepid-decor", category: "wallpaper", surface: ["wall"], price: 1_350_000, unit: "رول", coverage: 5.3, size: "۰.۵۳ × ۱۰ متر", finish: "بافت‌دار", rating: 4.6, reviews: 38, stock: 60, texture: { kind: "wallpaper", base: "#ECE6DA", accent: "#D8CDB8", pattern: "stripes" }, scale: 46, description: "کاغذ دیواری قابل شستشو با بافت لینن و خطوط عمودی ظریف که سقف را بلندتر نشان می‌دهد." },
  { id: "p-202", name: "کاغذ دیواری هندسی نوردیک", store: "sepid-decor", category: "wallpaper", surface: ["wall"], price: 1_620_000, unit: "رول", coverage: 5.3, size: "۰.۵۳ × ۱۰ متر", finish: "مات", rating: 4.5, reviews: 27, stock: 32, isNew: true, texture: { kind: "wallpaper", base: "#F3F1EC", accent: "#3D4A5C", pattern: "geo" }, scale: 40, description: "الگوی هندسی مینیمال در سبک اسکاندیناوی." },
  { id: "p-203", name: "کاغذ دیواری گل‌دار باغ", store: "atelier-divar", category: "wallpaper", surface: ["wall"], price: 1_980_000, unit: "رول", coverage: 5.3, size: "۰.۵۳ × ۱۰ متر", finish: "مات", rating: 4.9, reviews: 19, stock: 14, texture: { kind: "wallpaper", base: "#2F4A3F", accent: "#C9A86A", pattern: "floral" }, scale: 54, description: "طرح گل‌دار روی زمینه سبز تیره؛ چاپ با جوهر ضدنور." },
  { id: "p-204", name: "کاغذ دیواری قوس‌های مدرن", store: "atelier-divar", category: "wallpaper", surface: ["wall"], price: 1_750_000, unit: "رول", coverage: 5.3, size: "۰.۵۳ × ۱۰ متر", finish: "مات", rating: 4.7, reviews: 11, stock: 20, texture: { kind: "wallpaper", base: "#F1E3D3", accent: "#D98E5F", pattern: "arch" }, scale: 60, description: "قوس‌های تکرارشونده با رنگ‌های گرم؛ مناسب اتاق کودک و نشیمن." },

  // ——— panel
  { id: "p-301", name: "دیوارپوش چوبی ترمو — گردویی", store: "sepid-decor", category: "panel", surface: ["wall"], price: 890_000, unit: "متر مربع", coverage: 1, size: "۱۲ × ۲۸۰ سانتی‌متر", finish: "چوب طبیعی", rating: 4.8, reviews: 42, stock: 120, texture: { kind: "wood", base: "#6B4A33", grain: "#4E3423", plank: 22 }, scale: 140, description: "پنل‌های باریک چوبی با روکش گردو برای ایجاد دیوار شاخص گرم." },
  { id: "p-302", name: "دیوارپوش PVC — سفید سنگی", store: "sepid-decor", category: "panel", surface: ["wall"], price: 540_000, unit: "متر مربع", coverage: 1, size: "۴۰ × ۲۸۰ سانتی‌متر", finish: "مات", rating: 4.3, reviews: 18, stock: 200, texture: { kind: "marble", base: "#F2F0EC", vein: "#BDB8AE" }, scale: 220, description: "دیوارپوش PVC ضدآب با طرح سنگ؛ نصب سریع بدون نخاله." },

  // ——— parquet
  { id: "p-401", name: "لمینت بلوط طبیعی ۸ میل", store: "parquet-novin", category: "parquet", surface: ["floor"], price: 1_150_000, oldPrice: 1_300_000, unit: "متر مربع", coverage: 1, size: "۱۹ × ۱۳۸ سانتی‌متر", finish: "مات", rating: 4.8, reviews: 134, stock: 900, texture: { kind: "wood", base: "#C9A27A", grain: "#A87F57" }, scale: 180, description: "لمینت کلاس ۳۲ با کلیک چهارطرفه و طرح بلوط طبیعی." },
  { id: "p-402", name: "پارکت چوبی گردوی تیره", store: "parquet-novin", category: "parquet", surface: ["floor"], price: 3_400_000, unit: "متر مربع", coverage: 1, size: "۱۸ × ۱۲۰ سانتی‌متر", finish: "روغنی", rating: 4.9, reviews: 57, stock: 240, texture: { kind: "wood", base: "#5A3D2B", grain: "#3E281B" }, scale: 180, description: "پارکت تمام چوب گردو با پوشش روغن طبیعی؛ قابل سابیدن مجدد." },
  { id: "p-403", name: "لمینت خاکستری اسکاندیناوی", store: "parquet-novin", category: "parquet", surface: ["floor"], price: 1_090_000, unit: "متر مربع", coverage: 1, size: "۱۹ × ۱۳۸ سانتی‌متر", finish: "بافت‌دار", rating: 4.6, reviews: 88, stock: 640, isNew: true, texture: { kind: "wood", base: "#B6AFA6", grain: "#958D83" }, scale: 180, description: "تُن خاکستری روشن با بافت برجسته چوب؛ هماهنگ با دکوراسیون مینیمال." },
  { id: "p-404", name: "لمینت عسلی روستیک", store: "parquet-novin", category: "parquet", surface: ["floor"], price: 1_240_000, unit: "متر مربع", coverage: 1, size: "۲۴ × ۱۸۰ سانتی‌متر", finish: "روستیک", rating: 4.7, reviews: 46, stock: 410, texture: { kind: "wood", base: "#B07A45", grain: "#8A5A2E" }, scale: 200, description: "تخته‌های پهن با رگه‌های پررنگ و حس خانه‌های روستایی." },

  // ——— tile
  { id: "p-501", name: "کاشی سنتی آدورن", store: "mehregan-tile", category: "tile", surface: ["floor", "wall"], price: 980_000, unit: "متر مربع", coverage: 1, size: "۲۰ × ۲۰ سانتی‌متر", finish: "مات", rating: 4.9, reviews: 211, stock: 380, texture: { kind: "tile", base: "#EFE7DA", accent: "#B4593A", pattern: "encaustic" }, scale: 64, description: "کاشی طرح‌دار الهام گرفته از نقوش سنتی؛ مناسب آشپزخانه و ورودی." },
  { id: "p-502", name: "کاشی شطرنجی کلاسیک", store: "mehregan-tile", category: "tile", surface: ["floor"], price: 760_000, unit: "متر مربع", coverage: 1, size: "۳۰ × ۳۰ سانتی‌متر", finish: "براق", rating: 4.6, reviews: 74, stock: 520, texture: { kind: "tile", base: "#F4F2EE", accent: "#23252B", pattern: "checker" }, scale: 70, description: "کاشی سیاه و سفید شطرنجی؛ یک انتخاب همیشگی و جسورانه." },
  { id: "p-503", name: "کاشی شش‌ضلعی سبز یشمی", store: "mehregan-tile", category: "tile", surface: ["floor", "wall"], price: 1_120_000, unit: "متر مربع", coverage: 1, size: "۲۰ سانتی‌متر شش‌ضلعی", finish: "لعابی", rating: 4.8, reviews: 63, stock: 150, isNew: true, texture: { kind: "tile", base: "#5E8C7A", accent: "#E9EFEA", pattern: "hex" }, scale: 56, description: "کاشی شش‌ضلعی با لعاب دست‌ساز و تفاوت رنگی طبیعی." },
  { id: "p-504", name: "کاشی آجری مترو سفید", store: "mehregan-tile", category: "tile", surface: ["wall"], price: 690_000, unit: "متر مربع", coverage: 1, size: "۷.۵ × ۱۵ سانتی‌متر", finish: "براق", rating: 4.7, reviews: 99, stock: 700, texture: { kind: "tile", base: "#F7F7F5", accent: "#D7D6D1", pattern: "subway" }, scale: 48, description: "کاشی آجری کلاسیک برای بک‌اسپلش آشپزخانه و سرویس." },
  { id: "p-505", name: "پرسلان ترازو کرم", store: "alborz-stone", category: "tile", surface: ["floor"], price: 1_480_000, unit: "متر مربع", coverage: 1, size: "۶۰ × ۶۰ سانتی‌متر", finish: "مات", rating: 4.6, reviews: 35, stock: 260, texture: { kind: "tile", base: "#E8DFD2", accent: "#B39A7C", pattern: "terrazzo" }, scale: 120, description: "پرسلان با طرح ترازو و دانه‌های رنگی؛ مقاوم در برابر سایش." },

  // ——— stone
  { id: "p-601", name: "اسلب مرمر سفید کارارا", store: "alborz-stone", category: "stone", surface: ["floor", "wall"], price: 4_900_000, unit: "متر مربع", coverage: 1, size: "۱۲۰ × ۲۴۰ سانتی‌متر", finish: "صیقلی", rating: 4.9, reviews: 41, stock: 60, texture: { kind: "marble", base: "#F1F0ED", vein: "#A9A6A0" }, scale: 260, description: "اسلب مرمر سفید با رگه‌های خاکستری ظریف؛ لوکس و ماندگار." },
  { id: "p-602", name: "سنگ مرمر مشکی مارکینا", store: "alborz-stone", category: "stone", surface: ["floor", "wall"], price: 5_600_000, unit: "متر مربع", coverage: 1, size: "۶۰ × ۱۲۰ سانتی‌متر", finish: "صیقلی", rating: 4.8, reviews: 23, stock: 40, texture: { kind: "marble", base: "#1F2023", vein: "#C9C7C2" }, scale: 240, description: "مرمر مشکی با رگه‌های سفید؛ مناسب دیوار شاخص و لابی." },
  { id: "p-603", name: "تراورتن کرم دره‌بخاری", store: "mehregan-tile", category: "stone", surface: ["floor", "wall"], price: 2_100_000, unit: "متر مربع", coverage: 1, size: "۴۰ × ۸۰ سانتی‌متر", finish: "آنتیک", rating: 4.7, reviews: 29, stock: 110, texture: { kind: "concrete", base: "#D8C7A9" }, scale: 200, description: "تراورتن ایرانی با بافت متخلخل و رنگ گرم کرم." },
  { id: "p-604", name: "بتن اکسپوز خاکستری", store: "alborz-stone", category: "stone", surface: ["floor", "wall"], price: 1_650_000, unit: "متر مربع", coverage: 1, size: "۶۰ × ۱۲۰ سانتی‌متر", finish: "مات", rating: 4.5, reviews: 17, stock: 90, isNew: true, texture: { kind: "concrete", base: "#9C9B97" }, scale: 220, description: "سرامیک طرح بتن با ظاهر صنعتی؛ مناسب لافت و فضاهای مدرن." },

  // ——— vinyl
  { id: "p-701", name: "وینیل SPC بلوط روشن", store: "vinylkar", category: "vinyl", surface: ["floor"], price: 1_380_000, unit: "متر مربع", coverage: 1, size: "۱۸ × ۱۲۲ سانتی‌متر", finish: "مات", rating: 4.7, reviews: 52, stock: 480, texture: { kind: "wood", base: "#D8BC94", grain: "#BE9E73" }, scale: 170, description: "کفپوش SPC صددرصد ضدآب با هسته سنگی؛ مناسب آشپزخانه." },
  { id: "p-702", name: "وینیل LVT طرح سنگ", store: "vinylkar", category: "vinyl", surface: ["floor"], price: 1_190_000, unit: "متر مربع", coverage: 1, size: "۶۰ × ۶۰ سانتی‌متر", finish: "مات", rating: 4.4, reviews: 21, stock: 300, texture: { kind: "concrete", base: "#C3C0BA" }, scale: 180, description: "وینیل چسبی با طرح سنگ؛ بی‌صدا و گرم زیر پا." },
  { id: "p-703", name: "وینیل SPC گردویی", store: "vinylkar", category: "vinyl", surface: ["floor"], price: 1_450_000, unit: "متر مربع", coverage: 1, size: "۱۸ × ۱۲۲ سانتی‌متر", finish: "بافت‌دار", rating: 4.8, reviews: 33, stock: 260, isNew: true, texture: { kind: "wood", base: "#7A5236", grain: "#5C3B25" }, scale: 170, description: "طرح گردوی تیره با لایه محافظ ضدخش." },

  // ——— carpet
  { id: "p-801", name: "موکت خانگی پرزبلند طوسی", store: "termeh-carpet", category: "carpet", surface: ["floor"], price: 620_000, unit: "متر مربع", coverage: 1, size: "عرض ۴ متر", finish: "پرزبلند", rating: 4.5, reviews: 44, stock: 800, texture: { kind: "carpet", base: "#8E9096", accent: "#7B7D83" }, scale: 120, description: "موکت نرم پرزبلند برای اتاق خواب و نشیمن." },
  { id: "p-802", name: "موکت تایل اداری سرمه‌ای", store: "termeh-carpet", category: "carpet", surface: ["floor"], price: 740_000, unit: "متر مربع", coverage: 1, size: "۵۰ × ۵۰ سانتی‌متر", finish: "لوپ", rating: 4.4, reviews: 19, stock: 1200, texture: { kind: "carpet", base: "#2E3A55", accent: "#26314A" }, scale: 100, description: "موکت تایلی با قابلیت تعویض تکه‌ای؛ مناسب دفاتر کار." },
  { id: "p-803", name: "موکت کرم شنی", store: "termeh-carpet", category: "carpet", surface: ["floor"], price: 580_000, unit: "متر مربع", coverage: 1, size: "عرض ۴ متر", finish: "کوتاه", rating: 4.6, reviews: 28, stock: 650, texture: { kind: "carpet", base: "#CDBFA8", accent: "#BCAE96" }, scale: 120, description: "رنگ گرم و خنثی که فضا را روشن‌تر نشان می‌دهد." },
  // ——— new collection: bolder finishes for the visualizer
  { id: "p-107", name: "رنگ مخملی — سبز جنگلی", store: "atelier-divar", category: "paint", surface: ["wall"], price: 3_350_000, unit: "گالن", coverage: 10, size: "۴ لیتر", finish: "مخملی", rating: 4.9, reviews: 31, stock: 100, isNew: true, texture: { kind: "paint", color: "#2F4F3E" }, description: "سبز عمیق و مخملی برای دیوار شاخص؛ با نور گرم، فضایی لوکس و آرام می‌سازد." },
  { id: "p-108", name: "رنگ مات — صورتی پودری", store: "rangara", category: "paint", surface: ["wall"], price: 1_890_000, unit: "گالن", coverage: 12, size: "۴ لیتر", finish: "مات", rating: 4.6, reviews: 40, stock: 100, texture: { kind: "paint", color: "#E3C4BC" }, description: "صورتی خاکی و ملایم؛ ترند سال برای اتاق خواب و نشیمن." },
  { id: "p-109", name: "رنگ مات — ذغالی", store: "rangara", category: "paint", surface: ["wall"], price: 1_990_000, unit: "گالن", coverage: 12, size: "۴ لیتر", finish: "مات", rating: 4.8, reviews: 58, stock: 100, texture: { kind: "paint", color: "#33363B" }, description: "ذغالی تیره و مدرن؛ پس‌زمینه‌ای قدرتمند برای مبلمان روشن و چوب." },
  { id: "p-110", name: "رنگ دکوراتیو — فیروزه‌ای", store: "atelier-divar", category: "paint", surface: ["wall"], price: 3_100_000, unit: "گالن", coverage: 10, size: "۴ لیتر", finish: "نیم‌براق", rating: 4.7, reviews: 12, stock: 100, isNew: true, texture: { kind: "paint", color: "#2F7C83" }, description: "الهام گرفته از کاشی‌های فیروزه‌ای ایرانی؛ عمق رنگ بالا با پوشش یکنواخت." },
  { id: "p-205", name: "کاغذ دیواری آرت‌دکو طلایی", store: "atelier-divar", category: "wallpaper", surface: ["wall"], price: 2_450_000, unit: "رول", coverage: 5.3, size: "۰.۵۳ × ۱۰ متر", finish: "متالیک", rating: 4.9, reviews: 24, stock: 100, isNew: true, texture: { kind: "wallpaper", base: "#1E2A2F", accent: "#C9A45C", pattern: "deco" }, scale: 64, description: "بادبزن‌های آرت‌دکو با خطوط طلایی روی زمینه سرمه‌ای تیره؛ جسور و کلاسیک." },
  { id: "p-206", name: "کاغذ دیواری برگ نخل", store: "sepid-decor", category: "wallpaper", surface: ["wall"], price: 1_780_000, unit: "رول", coverage: 5.3, size: "۰.۵۳ × ۱۰ متر", finish: "مات", rating: 4.7, reviews: 33, stock: 100, texture: { kind: "wallpaper", base: "#E9EFE6", accent: "#4F7A5A", pattern: "palm" }, scale: 90, description: "برگ‌های نخل استوایی؛ حال و هوای تابستانی برای نشیمن و راهرو." },
  { id: "p-207", name: "کاغذ دیواری موج مینیمال", store: "sepid-decor", category: "wallpaper", surface: ["wall"], price: 1_490_000, unit: "رول", coverage: 5.3, size: "۰.۵۳ × ۱۰ متر", finish: "مات", rating: 4.6, reviews: 17, stock: 100, texture: { kind: "wallpaper", base: "#F4EFE7", accent: "#C27B5B", pattern: "wave" }, scale: 56, description: "موج‌های ظریف تراکوتا روی زمینه کرم؛ ریتمی آرام و مدرن." },
  { id: "p-208", name: "کاغذ دیواری آرت‌دکو صورتی", store: "atelier-divar", category: "wallpaper", surface: ["wall"], price: 2_300_000, unit: "رول", coverage: 5.3, size: "۰.۵۳ × ۱۰ متر", finish: "مات", rating: 4.8, reviews: 14, stock: 100, texture: { kind: "wallpaper", base: "#F1DCD3", accent: "#B5654F", pattern: "deco" }, scale: 56, description: "نسخه گرم و صورتی بادبزن‌های آرت‌دکو؛ مناسب اتاق خواب." },
  { id: "p-303", name: "دیوارپوش ترمو — بلوط روشن", store: "sepid-decor", category: "panel", surface: ["wall"], price: 820_000, unit: "متر مربع", coverage: 1, size: "۱۲ × ۲۸۰ سانتی‌متر", finish: "چوب طبیعی", rating: 4.7, reviews: 29, stock: 100, texture: { kind: "wood", base: "#C8A57C", grain: "#A9875F", plank: 16 }, scale: 120, description: "پنل‌های باریک بلوط روشن؛ بافت چوبی گرم با حس اسکاندیناوی." },
  { id: "p-304", name: "دیوارپوش اسلب — مرمر مشکی", store: "alborz-stone", category: "panel", surface: ["wall"], price: 2_900_000, unit: "متر مربع", coverage: 1, size: "۱۲۰ × ۲۴۰ سانتی‌متر", finish: "براق", rating: 4.9, reviews: 16, stock: 100, isNew: true, texture: { kind: "marble", base: "#1E1F22", vein: "#C9C3B6" }, scale: 260, description: "اسلب پرسلانی با رگه‌های روشن روی زمینه مشکی؛ دیوار پشت تلویزیون را خاص می‌کند." },
  { id: "p-506", name: "کاشی زلیج سبز زمردی", store: "mehregan-tile", category: "tile", surface: ["floor", "wall"], price: 2_250_000, unit: "متر مربع", coverage: 1, size: "۱۰ × ۱۰ سانتی‌متر", finish: "لعاب‌دار", rating: 4.9, reviews: 21, stock: 100, isNew: true, texture: { kind: "tile", base: "#2E7A63", accent: "#E8E2D6", pattern: "zellige" }, scale: 70, description: "کاشی دست‌ساز مراکشی با لعاب براق و تفاوت رنگ طبیعی هر تکه." },
  { id: "p-507", name: "کاشی زلیج سفید صدفی", store: "mehregan-tile", category: "tile", surface: ["floor", "wall"], price: 2_150_000, unit: "متر مربع", coverage: 1, size: "۱۰ × ۱۰ سانتی‌متر", finish: "لعاب‌دار", rating: 4.8, reviews: 26, stock: 100, texture: { kind: "tile", base: "#EDE7DC", accent: "#CFC6B6", pattern: "zellige" }, scale: 70, description: "سفید صدفی با درخشش ملایم؛ مناسب آشپزخانه و حمام." },
  { id: "p-508", name: "کاشی فلس‌ماهی آبی", store: "mehregan-tile", category: "tile", surface: ["wall"], price: 1_680_000, unit: "متر مربع", coverage: 1, size: "۱۰ × ۱۱ سانتی‌متر", finish: "براق", rating: 4.7, reviews: 13, stock: 100, texture: { kind: "tile", base: "#2B5C8A", accent: "#E9EEF2", pattern: "scallop" }, scale: 48, description: "کاشی فلس‌ماهی با لعاب آبی عمیق؛ برای بک‌اسپلش و دیوار حمام." },
  { id: "p-509", name: "ترازو سبز تیره", store: "alborz-stone", category: "tile", surface: ["floor"], price: 1_890_000, unit: "متر مربع", coverage: 1, size: "۶۰ × ۶۰ سانتی‌متر", finish: "پولیش", rating: 4.8, reviews: 19, stock: 100, texture: { kind: "tile", base: "#2F3E36", accent: "#D9C9A8", pattern: "terrazzo" }, scale: 150, description: "ترازوی تیره با دانه‌های کرم و طلایی؛ کفی جسورانه و ماندگار." },
  { id: "p-510", name: "کاشی شطرنجی سبز و کرم", store: "mehregan-tile", category: "tile", surface: ["floor"], price: 820_000, unit: "متر مربع", coverage: 1, size: "۳۰ × ۳۰ سانتی‌متر", finish: "مات", rating: 4.6, reviews: 22, stock: 100, texture: { kind: "tile", base: "#EDE3CF", accent: "#3F5E4B", pattern: "checker" }, scale: 90, description: "شطرنجی رترو با سبز جنگلی؛ برای آشپزخانه‌های پرانرژی." },
  { id: "p-405", name: "پارکت جناغی بلوط عسلی", store: "parquet-novin", category: "parquet", surface: ["floor"], price: 3_850_000, oldPrice: 4_200_000, unit: "متر مربع", coverage: 1, size: "۹ × ۶۰ سانتی‌متر", finish: "روغنی", rating: 4.9, reviews: 37, stock: 100, isNew: true, texture: { kind: "tile", base: "#C49A6C", accent: "#A27A4F", pattern: "chevron" }, scale: 110, description: "چیدمان جناغی کلاسیک فرانسوی از بلوط طبیعی؛ امضای خانه‌های لوکس." },
  { id: "p-406", name: "پارکت جناغی گردو", store: "parquet-novin", category: "parquet", surface: ["floor"], price: 4_400_000, unit: "متر مربع", coverage: 1, size: "۹ × ۶۰ سانتی‌متر", finish: "روغنی", rating: 4.8, reviews: 18, stock: 100, texture: { kind: "tile", base: "#6A4A33", accent: "#553A27", pattern: "chevron" }, scale: 110, description: "جناغی گردوی تیره؛ گرم، عمیق و چشم‌گیر." },
  { id: "p-407", name: "لمینت سفید نوردیک", store: "parquet-novin", category: "parquet", surface: ["floor"], price: 1_180_000, unit: "متر مربع", coverage: 1, size: "۱۹ × ۱۳۸ سانتی‌متر", finish: "مات", rating: 4.6, reviews: 41, stock: 100, texture: { kind: "wood", base: "#E3D9CB", grain: "#CDBFAC" }, scale: 180, description: "بلوط سفیدشده با بافت ملایم؛ فضا را روشن و بزرگ‌تر نشان می‌دهد." },
  { id: "p-605", name: "مرمر سبز امرالد", store: "alborz-stone", category: "stone", surface: ["floor", "wall"], price: 6_800_000, unit: "متر مربع", coverage: 1, size: "۶۰ × ۱۲۰ سانتی‌متر", finish: "پولیش", rating: 4.9, reviews: 11, stock: 100, isNew: true, texture: { kind: "marble", base: "#1F4A3C", vein: "#D8E4DA" }, scale: 240, description: "مرمر سبز تیره با رگه‌های سفید؛ گران‌بها و نمایشی." },
  { id: "p-606", name: "سنگ اونیکس عسلی", store: "alborz-stone", category: "stone", surface: ["wall"], price: 7_900_000, unit: "متر مربع", coverage: 1, size: "۶۰ × ۱۲۰ سانتی‌متر", finish: "پولیش", rating: 4.8, reviews: 8, stock: 100, texture: { kind: "marble", base: "#E3B77A", vein: "#FFF1D6" }, scale: 260, description: "اونیکس نیمه‌شفاف با رگه‌های کهربایی؛ با نور پشت، دیوار می‌درخشد." },
  { id: "p-607", name: "مرمر صورتی پرتغالی", store: "alborz-stone", category: "stone", surface: ["floor", "wall"], price: 5_200_000, unit: "متر مربع", coverage: 1, size: "۶۰ × ۶۰ سانتی‌متر", finish: "مات", rating: 4.7, reviews: 14, stock: 100, texture: { kind: "marble", base: "#E8CFC3", vein: "#B9877A" }, scale: 220, description: "صورتی گرم و نرم با رگه‌های خاکی؛ ظرافت مدیترانه‌ای." },
  { id: "p-704", name: "وینیل جناغی خاکستری", store: "vinylkar", category: "vinyl", surface: ["floor"], price: 1_720_000, unit: "متر مربع", coverage: 1, size: "۱۲ × ۶۰ سانتی‌متر", finish: "مات", rating: 4.6, reviews: 23, stock: 100, isNew: true, texture: { kind: "tile", base: "#A8A29A", accent: "#8E8880", pattern: "chevron" }, scale: 100, description: "ظاهر پارکت جناغی با مقاومت وینیل؛ ضدآب و مناسب آشپزخانه." },
  { id: "p-705", name: "وینیل طرح بتن", store: "vinylkar", category: "vinyl", surface: ["floor"], price: 1_260_000, unit: "متر مربع", coverage: 1, size: "۶۰ × ۶۰ سانتی‌متر", finish: "مات", rating: 4.5, reviews: 30, stock: 100, texture: { kind: "concrete", base: "#9A9893" }, scale: 200, description: "ظاهر بتن صنعتی، گرم زیر پا و بی‌صدا." },
  { id: "p-804", name: "موکت سبز زیتونی", store: "termeh-carpet", category: "carpet", surface: ["floor"], price: 690_000, unit: "متر مربع", coverage: 1, size: "عرض ۴ متر", finish: "کوتاه", rating: 4.6, reviews: 15, stock: 100, texture: { kind: "carpet", base: "#6E7353", accent: "#5C6145" }, scale: 120, description: "سبز زیتونی نرم؛ هماهنگ با چوب و رنگ‌های خاکی." },
  { id: "p-805", name: "موکت تراکوتا", store: "termeh-carpet", category: "carpet", surface: ["floor"], price: 720_000, unit: "متر مربع", coverage: 1, size: "عرض ۴ متر", finish: "کوتاه", rating: 4.5, reviews: 9, stock: 100, isNew: true, texture: { kind: "carpet", base: "#B0603F", accent: "#964F33" }, scale: 120, description: "تراکوتای گرم برای فضاهای جسور و پرانرژی." },
];

export const getStore = (slug: string) => stores.find((s) => s.slug === slug);
export const getProduct = (id: string) => products.find((p) => p.id === id);
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const productsOfStore = (slug: string) => products.filter((p) => p.store === slug);

export const cities = Array.from(new Set(stores.map((s) => s.city)));

export type PlanInfo = {
  id: Plan;
  name: string;
  tagline: string;
  monthly: number | null;
  features: { text: string; included: boolean }[];
  highlight?: boolean;
  cta: string;
};

export const plans: PlanInfo[] = [
  {
    id: "starter",
    name: "پایه",
    tagline: "برای شروع فروش آنلاین",
    monthly: 490_000,
    cta: "شروع ۱۴ روز رایگان",
    features: [
      { text: "سایت فروشگاهی اختصاصی با لینک decov.ir/@نام‌فروشگاه", included: true },
      { text: "تا ۵۰ محصول", included: true },
      { text: "نمایش در بازار و جستجوی دکووی", included: true },
      { text: "صفحه درباره و راه‌های ارتباطی", included: true },
      { text: "امتحان محصولات در اتاق با هوش مصنوعی", included: false },
      { text: "دامنه اختصاصی", included: false },
    ],
  },
  {
    id: "pro",
    name: "حرفه‌ای",
    tagline: "محبوب‌ترین برای فروشگاه‌ها",
    monthly: 1_490_000,
    highlight: true,
    cta: "شروع ۱۴ روز رایگان",
    features: [
      { text: "همه امکانات پلن پایه", included: true },
      { text: "محصولات نامحدود", included: true },
      { text: "امتحان محصولات در اتاق با هوش مصنوعی", included: true },
      { text: "دامنه اختصاصی و شخصی‌سازی رنگ برند", included: true },
      { text: "داشبورد آمار بازدید و تعامل", included: true },
      { text: "نشان ویژه در نتایج جستجو", included: true },
    ],
  },
  {
    id: "enterprise",
    name: "سازمانی",
    tagline: "برای تولیدکنندگان و برندها",
    monthly: null,
    cta: "تماس با فروش",
    features: [
      { text: "همه امکانات پلن حرفه‌ای", included: true },
      { text: "ابزار اتاق هوشمند قابل جاسازی در سایت خودتان", included: true },
      { text: "API تشخیص دیوار و کف", included: true },
      { text: "چند شعبه و چند کاربر", included: true },
      { text: "مدیر حساب اختصاصی", included: true },
      { text: "SLA و پشتیبانی ۲۴/۷", included: true },
    ],
  },
];

export const testimonials = [
  { name: "مریم احمدی", role: "خریدار — تهران", avatar: "avatar-1", text: "قبل از خرید پارکت، پنج مدل مختلف رو تو عکس پذیرایی خودم دیدم. دقیقاً همونی شد که تصور می‌کردم." },
  { name: "رضا کریمی", role: "مدیر کاشی‌سرای مهرگان", avatar: "avatar-2", text: "از وقتی محصولاتمون قابل امتحان در اتاق شد، مشتری‌ها با اطمینان بیشتری سفارش می‌دن و مرجوعی کم شده." },
  { name: "سارا نوری", role: "طراح داخلی — تبریز", avatar: "avatar-3", text: "برای ارائه به کارفرما عالیه. عکس فضا رو می‌گیرم و چند سناریو رنگ و کفپوش رو همون لحظه نشون می‌دم." },
];

export const faqs = [
  { q: "دکووی دقیقاً چه کاری انجام می‌دهد؟", a: "دکووی یک بازار آنلاین مصالح دکوراتیو است. هوش مصنوعی ما دیوار و کف را در عکس اتاق شما تشخیص می‌دهد تا بتوانید محصولات واقعی فروشگاه‌ها را قبل از خرید روی فضای خودتان ببینید." },
  { q: "عکس اتاق من کجا ذخیره می‌شود؟", a: "عکس‌ها فقط برای پردازش استفاده می‌شوند و بدون اجازه شما در هیچ جای عمومی نمایش داده نمی‌شوند. می‌توانید هر زمان آن‌ها را حذف کنید." },
  { q: "برای استفاده از اتاق هوشمند باید هزینه بدهم؟", a: "خیر. امتحان محصولات در اتاق برای خریداران رایگان است. هزینه این قابلیت را فروشگاه‌ها در قالب اشتراک پرداخت می‌کنند." },
  { q: "چطور فروشگاهم را در دکووی ثبت کنم؟", a: "از صفحه تعرفه‌ها یکی از پلن‌ها را انتخاب کنید. بعد از ثبت‌نام، سایت فروشگاهی اختصاصی شما با لینک مخصوص ساخته می‌شود و می‌توانید محصولاتتان را اضافه کنید." },
  { q: "تشخیص دیوار و کف چقدر دقیق است؟", a: "مدل ما روی هزاران عکس اتاق‌های ایرانی آموزش دیده و در شرایط نوری معمول دقت بالایی دارد. برای بهترین نتیجه، عکس را در نور روز و از زاویه‌ای بگیرید که کف و دیوار به خوبی دیده شوند." },
];
