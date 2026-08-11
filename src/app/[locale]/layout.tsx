import type { Metadata } from "next";
import { Geist, Geist_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LOCALES, LOCALE_META, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Geist has no Arabic glyphs, so Arabic would fall back to a system font and
// look nothing like the rest of the design.
const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "en";

  return l === "ar"
    ? {
        title: {
          default: "دليل دبي السياحي — مخطّط رحلات ذكي ومعالم مُنتقاة",
          template: "%s · دليل دبي السياحي",
        },
        description:
          "استكشف أكثر من ٥٠ تجربة مُنتقاة في دبي، ودع الذكاء الاصطناعي يبني لك برنامجًا يوميًا مصمّمًا على عدد أيام إقامتك وميزانيتك وإيقاعك واهتماماتك.",
      }
    : {
        title: {
          default: "Dubai Tourist Guide — AI trip planner & curated attractions",
          template: "%s · Dubai Tourist Guide",
        },
        description:
          "Explore 50+ curated Dubai experiences and let AI build a day-by-day itinerary tailored to how many days you are staying, your budget, pace and interests.",
        keywords: [
          "Dubai",
          "Dubai itinerary",
          "Dubai travel guide",
          "AI trip planner",
          "things to do in Dubai",
        ],
      };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const meta = LOCALE_META[locale];
  const dict = getDictionary(locale);

  return (
    <html
      lang={meta.htmlLang}
      dir={meta.dir}
      className={`${geistSans.variable} ${geistMono.variable} ${plexArabic.variable} h-full antialiased`}
      data-locale={locale}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader locale={locale} dict={dict} />
        <main className="flex-1">{children}</main>
        <SiteFooter locale={locale} dict={dict} />
      </body>
    </html>
  );
}
