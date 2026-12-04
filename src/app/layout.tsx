import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { HideOn } from "@/components/layout/hide-on";
import { Toaster } from "@/components/layout/toaster";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  metadataBase: new URL("https://decov.ir"),
  title: {
    default: "دکووی — دیوار و کف خانه‌ات را قبل از خرید ببین",
    template: "%s | دکووی",
  },
  description:
    "بازار آنلاین رنگ، کاغذ دیواری، پارکت، کاشی و سنگ با هوش مصنوعی. عکس اتاقت را آپلود کن و محصولات واقعی فروشگاه‌ها را روی دیوار و کف خودت امتحان کن.",
  openGraph: { images: [asset("/images/og-cover.webp")] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef0f4" },
    { media: "(prefers-color-scheme: dark)", color: "#07080b" },
  ],
};

const yekanBakh = localFont({
  src: "../fonts/YekanBakhFaNum-VF.woff2",
  weight: "100 950",
  display: "swap",
  variable: "--font-yekan",
});

// Latin text (URLs, brand names, formats) renders in Geist; Persian falls through to Yekan Bakh
// no metric fallback: "Geist Fallback" is local Arial, which has Arabic glyphs and would swallow Persian text before Yekan Bakh
const geist = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist", adjustFontFallback: false, fallback: [] });

const themeScript = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${geist.variable} ${yekanBakh.variable} min-h-dvh font-sans antialiased`}>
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
