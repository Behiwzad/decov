import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { HideOn } from "@/components/layout/hide-on";
import { ThemeScript } from "@/components/layout/theme";
import { Toaster } from "@/components/layout/toaster";
import { StarShape } from "@/components/ui/icon";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  metadataBase: new URL("https://decov.ir"),
  title: {
    default: "دکووی | فروشگاه‌ها و محصولات دیوار و کف",
    template: "%s | دکووی",
  },
  description:
    "خرید رنگ، کاغذ دیواری، پارکت، کاشی، سنگ، وینیل و موکت از فروشگاه‌های سراسر ایران؛ مقایسه قیمت، تخفیف‌ها و ویترین هر فروشگاه در دکووی.",
  openGraph: { images: [asset("/images/og-cover.webp")] },
};

export const viewport: Viewport = { themeColor: "#100e24", colorScheme: "dark light" };

// Persian letters and digits only, weights 400 to 800 at normal width: cut from YekanBakhFaNum-VF.ttf for the web
const yekanBakh = localFont({
  src: "../fonts/YekanBakhFaNum-web.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-yekan",
});

// Latin text (URLs, brand names, formats) renders in Geist; Persian falls through to Yekan Bakh
// no metric fallback: "Geist Fallback" is local Arial, which has Arabic glyphs and would swallow Persian text before Yekan Bakh
const geist = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist", preload: false, adjustFontFallback: false, fallback: [] });

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className={`${geist.variable} ${yekanBakh.variable} min-h-dvh font-sans antialiased`}>
        <ThemeScript />
        <StarShape />
        <Header />
        <main>{children}</main>
        <HideOn paths={["/visualizer"]}>
          <Footer />
        </HideOn>
        <Toaster />
      </body>
    </html>
  );
}
