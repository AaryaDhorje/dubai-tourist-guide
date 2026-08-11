"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { AttractionCard } from "@/components/attraction-card";
import { CATEGORIES, CATEGORY_META, type Attraction, type Category } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import { fill, formatPlaces, type Dictionary } from "@/i18n";

type Toggle = "free" | "mustSee" | "family" | "indoor";

const TOGGLE_IDS: Toggle[] = ["mustSee", "free", "family", "indoor"];

type Sort = "recommended" | "cheapest" | "quickest";

export function Explorer({
  attractions,
  areas,
  locale,
  dict,
  initialCategory,
}: {
  attractions: Attraction[];
  areas: string[];
  locale: Locale;
  dict: Dictionary;
  initialCategory?: Category;
}) {
  const [query, setQuery] = useState("");
  const [cats, setCats] = useState<Category[]>(initialCategory ? [initialCategory] : []);
  const [toggles, setToggles] = useState<Toggle[]>([]);
  const [area, setArea] = useState("all");
  const [sort, setSort] = useState<Sort>("recommended");
  const [showFilters, setShowFilters] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = attractions.filter((a) => {
      if (cats.length && !cats.includes(a.category)) return false;
      if (area !== "all" && a.area !== area) return false;
      if (toggles.includes("free") && a.priceAed) return false;
      if (toggles.includes("mustSee") && !a.mustSee) return false;
      if (toggles.includes("family") && !a.familyFriendly) return false;
      if (toggles.includes("indoor") && !a.indoor) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.tagline.toLowerCase().includes(q) ||
        a.area.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.category.includes(q) ||
        dict.categories[a.category].toLowerCase().includes(q)
      );
    });

    const price = (p: [number, number] | null) => (p ? p[0] : 0);

    return [...list].sort((x, y) => {
      if (sort === "cheapest") return price(x.priceAed) - price(y.priceAed);
      if (sort === "quickest") return x.durationHours[0] - y.durationHours[0];
      return Number(y.mustSee) - Number(x.mustSee) || x.name.localeCompare(y.name, locale);
    });
  }, [query, cats, toggles, area, sort, attractions, dict, locale]);

  const activeCount = cats.length + toggles.length + (area !== "all" ? 1 : 0) + (query ? 1 : 0);

  function toggleCat(c: Category) {
    setCats((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  }

  function toggleFlag(t: Toggle) {
    setToggles((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  function reset() {
    setQuery("");
    setCats([]);
    setToggles([]);
    setArea("all");
    setSort("recommended");
  }

  return (
    <div>
      <div className="sticky top-[61px] z-40 -mx-4 mb-6 border-b border-line bg-background/85 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={fill(dict.explore.searchPlaceholder, { count: attractions.length })}
              className="w-full rounded-xl border border-line bg-surface py-2.5 ps-9 pe-9 text-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label={dict.explore.clearSearch}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm transition ${
              showFilters || activeCount
                ? "border-gold/40 bg-gold/10 text-foreground"
                : "border-line bg-surface text-muted hover:text-foreground"
            }`}
          >
            <SlidersHorizontal className="size-4" />
            {dict.explore.filters}
            {activeCount > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-gold text-[11px] font-semibold text-white">
                {activeCount}
              </span>
            )}
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="rounded-xl border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-gold"
            aria-label={dict.explore.sortLabel}
          >
            <option value="recommended">{dict.explore.sortRecommended}</option>
            <option value="cheapest">{dict.explore.sortCheapest}</option>
            <option value="quickest">{dict.explore.sortQuickest}</option>
          </select>
        </div>

        {showFilters && (
          <div className="animate-fade-in mt-3 space-y-3 rounded-xl border border-line bg-surface p-4">
            <div>
              <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-muted">
                {dict.explore.categoryHeading}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => {
                  const on = cats.includes(c);
                  return (
                    <button
                      key={c}
                      onClick={() => toggleCat(c)}
                      aria-pressed={on}
                      className={`rounded-full px-3 py-1.5 text-[13px] transition ${
                        on
                          ? "bg-foreground text-background"
                          : "bg-surface-muted text-muted hover:text-foreground"
                      }`}
                    >
                      <span className="me-1">{CATEGORY_META[c].icon}</span>
                      {dict.categories[c]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-muted">
                  {dict.explore.quickFiltersHeading}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TOGGLE_IDS.map((id) => {
                    const on = toggles.includes(id);
                    const copy = dict.explore.toggles[id];
                    return (
                      <button
                        key={id}
                        onClick={() => toggleFlag(id)}
                        aria-pressed={on}
                        title={copy.hint}
                        className={`rounded-full px-3 py-1.5 text-[13px] transition ${
                          on
                            ? "bg-gold text-white"
                            : "bg-surface-muted text-muted hover:text-foreground"
                        }`}
                      >
                        {copy.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-muted">
                  {dict.explore.areaHeading}
                </p>
                <select
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded-lg border border-line bg-background px-3 py-2 text-sm outline-none focus:border-gold"
                >
                  <option value="all">{dict.explore.anywhere}</option>
                  {areas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mb-4 flex items-center justify-between text-sm text-muted">
        <p>
          <span className="font-semibold text-foreground">
            {formatPlaces(locale, results.length)}
          </span>
          {activeCount > 0 && ` ${dict.explore.matching}`}
        </p>
        {activeCount > 0 && (
          <button onClick={reset} className="font-medium text-gold hover:underline">
            {dict.explore.clearAll}
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
          <p className="text-3xl">🏜️</p>
          <p className="mt-3 font-medium">{dict.explore.emptyHeading}</p>
          <p className="mt-1 text-sm text-muted">{dict.explore.emptyBody}</p>
          <button
            onClick={reset}
            className="mt-4 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background"
          >
            {dict.explore.emptyReset}
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((a) => (
            <AttractionCard key={a.id} a={a} locale={locale} dict={dict} />
          ))}
        </div>
      )}
    </div>
  );
}
