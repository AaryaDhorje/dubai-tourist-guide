import type { Metadata } from "next";
import { Explorer } from "@/components/explorer";
import { getAreas, getAttractions } from "@/data/localize";
import { CATEGORIES, type Category } from "@/lib/types";
import { isLocale } from "@/i18n/config";
import { fill, getDictionary } from "@/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/explore">): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.nav.explore, description: dict.explore.title };
}

export default async function ExplorePage({
  params,
  searchParams,
}: PageProps<"/[locale]/explore">) {
  const [{ locale: raw }, query] = await Promise.all([params, searchParams]);
  const locale = isLocale(raw) ? raw : "en";
  const dict = getDictionary(locale);

  const rawCategory = Array.isArray(query.category) ? query.category[0] : query.category;
  const initialCategory = CATEGORIES.includes(rawCategory as Category)
    ? (rawCategory as Category)
    : undefined;

  const attractions = getAttractions(locale);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{dict.explore.title}</h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-muted">
          {fill(dict.explore.intro, { count: attractions.length })}
        </p>
      </header>

      <Explorer
        attractions={attractions}
        areas={getAreas(locale)}
        locale={locale}
        dict={dict}
        initialCategory={initialCategory}
      />
    </div>
  );
}
