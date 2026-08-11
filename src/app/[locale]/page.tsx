import Link from "next/link";
import { ArrowRight, Compass, Sparkles, Wallet } from "lucide-react";
import { AttractionCard } from "@/components/attraction-card";
import { DaysTeaser } from "@/components/days-teaser";
import {
  ArabesquePattern,
  DesertDunes,
  Dhow,
  DubaiSkyline,
  SunGlow,
} from "@/components/dubai-art";
import { getAttractions, getFreeThings } from "@/data/localize";
import { CATEGORIES, CATEGORY_META } from "@/lib/types";
import { isLocale, localePath } from "@/i18n/config";
import { fill, formatNumber, formatRange, getDictionary } from "@/i18n";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const dict = getDictionary(locale);

  const attractions = getAttractions(locale);
  const mustSee = attractions.filter((a) => a.mustSee).slice(0, 6);
  const freeCount = attractions.filter((a) => !a.priceAed).length;

  return (
    <>
      {/* ── Hero ── */}
      <section className="dune-bg relative isolate overflow-hidden border-b border-line">
        <ArabesquePattern
          id="hero-khatam"
          className="pointer-events-none absolute inset-0 size-full text-ink/[0.035]"
        />
        <SunGlow className="pointer-events-none absolute -top-32 -end-24 size-[30rem] text-amber-400 sm:end-8 dark:text-amber-300" />
        <DubaiSkyline className="pointer-events-none absolute inset-x-0 bottom-0 h-48 w-full text-ink/[0.17] sm:h-80" />
        <DesertDunes className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full text-gold/25 sm:h-24" />

        <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-52 sm:px-6 sm:pt-24 sm:pb-72">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-surface/70 px-3.5 py-1.5 text-[12.5px] font-medium backdrop-blur">
              <Sparkles className="size-3.5 text-gold" />
              {dict.home.heroBadge}
            </p>
            <h1 className="mt-6 text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
              {dict.home.heroTitleLead}
              {/* Flip the ramp in RTL so the first word read isn't the darkest. */}
              <span className="bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600 bg-clip-text text-transparent rtl:bg-gradient-to-l">
                {" "}
                {dict.home.heroTitleAccent}
              </span>
            </h1>
            <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-muted">
              {fill(dict.home.heroBody, { count: formatNumber(locale, attractions.length) })}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={localePath(locale, "/plan")}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-3.5 text-[15px] font-semibold text-white shadow-md transition hover:brightness-110"
              >
                <Sparkles className="size-4" />
                {dict.nav.buildCta}
                <ArrowRight className="size-4 flip-rtl" />
              </Link>
              <Link
                href={localePath(locale, "/explore")}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-6 py-3.5 text-[15px] font-medium transition hover:bg-surface-muted"
              >
                <Compass className="size-4" />
                {fill(dict.home.browseAll, { count: formatNumber(locale, attractions.length) })}
              </Link>
            </div>

            <dl className="mt-12 grid max-w-2xl grid-cols-3 gap-4">
              {[
                { k: formatNumber(locale, attractions.length), v: dict.home.statExperiences },
                { k: formatNumber(locale, freeCount), v: dict.home.statFree },
                { k: formatRange(locale, 1, 14), v: dict.home.statDays },
              ].map((s) => (
                <div key={s.v}>
                  <dt className="text-3xl font-semibold tracking-tight">{s.k}</dt>
                  <dd className="mt-0.5 text-[13px] text-muted">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ── Days teaser ── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <DaysTeaser locale={locale} dict={dict} />
      </section>

      {/* ── Categories ── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {dict.home.moodHeading}
        </h2>
        <p className="mt-2 text-[15px] text-muted">{dict.home.moodBody}</p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((c) => {
            const meta = CATEGORY_META[c];
            const count = attractions.filter((a) => a.category === c).length;
            return (
              <Link
                key={c}
                href={`${localePath(locale, "/explore")}?category=${c}`}
                className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${meta.gradient}`}
              >
                <span
                  aria-hidden
                  className="absolute -end-1 -top-2 text-5xl opacity-30 transition group-hover:scale-110"
                >
                  {meta.icon}
                </span>
                <p className="relative mt-8 text-[14.5px] font-semibold leading-tight">
                  {dict.categories[c]}
                </p>
                <p className="relative text-[12px] opacity-80">
                  {fill(dict.home.placesCount, { count: formatNumber(locale, count) })}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── Must-see ── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {dict.home.shortlistHeading}
            </h2>
            <p className="mt-2 text-[15px] text-muted">{dict.home.shortlistBody}</p>
          </div>
          <Link
            href={localePath(locale, "/explore")}
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-gold hover:underline"
          >
            {dict.home.seeEverything} <ArrowRight className="size-4 flip-rtl" />
          </Link>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {mustSee.map((a) => (
            <AttractionCard key={a.id} a={a} locale={locale} dict={dict} />
          ))}
        </div>
      </section>

      {/* ── Free things ── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative isolate overflow-hidden rounded-3xl border border-line bg-surface">
          <Dhow className="pointer-events-none absolute -bottom-6 end-2 w-48 text-emerald-900/[0.07] sm:w-64 dark:text-emerald-200/[0.07]" />
          <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1.5 text-[12.5px] font-medium text-emerald-700 dark:text-emerald-300">
                <Wallet className="size-3.5" />
                {dict.home.budgetBadge}
              </p>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                {dict.home.budgetHeading}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{dict.home.budgetBody}</p>
              <Link
                href={localePath(locale, "/plan")}
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-[14.5px] font-medium transition hover:bg-surface-muted"
              >
                {dict.home.budgetCta} <ArrowRight className="size-4 flip-rtl" />
              </Link>
            </div>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {getFreeThings(locale).map((t) => (
                <li
                  key={t}
                  className="flex gap-2.5 rounded-xl bg-surface-muted px-4 py-3 text-[13.5px] leading-relaxed"
                >
                  <span
                    aria-hidden
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-emerald-500"
                  />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Closing CTA ── */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="dune-bg relative isolate overflow-hidden rounded-3xl border border-line px-6 pt-14 pb-40 text-center sm:px-10 sm:pb-48">
          <ArabesquePattern
            id="cta-khatam"
            className="pointer-events-none absolute inset-0 size-full text-ink/[0.035]"
          />
          <DubaiSkyline className="pointer-events-none absolute inset-x-0 bottom-0 h-36 w-full text-ink/[0.15] sm:h-44" />
          <DesertDunes className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full text-gold/25" />

          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              {dict.home.ctaHeading}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15.5px] leading-relaxed text-muted">
              {dict.home.ctaBody}
            </p>
            <Link
              href={localePath(locale, "/plan")}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-7 py-4 text-[16px] font-semibold text-white shadow-lg transition hover:brightness-110"
            >
              <Sparkles className="size-5" />
              {dict.home.ctaButton}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
