import { CalendarClock, Clock, MapPin, Tag } from "lucide-react";
import { CATEGORY_META, mapsUrl, type Attraction } from "@/lib/types";
import { durationLabel, priceLabel } from "@/lib/format";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";

export function AttractionCard({
  a,
  locale,
  dict,
}: {
  a: Attraction;
  locale: Locale;
  dict: Dictionary;
}) {
  const meta = CATEGORY_META[a.category];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div
        className={`relative flex h-28 items-end justify-between bg-gradient-to-br p-4 ${meta.gradient}`}
      >
        <span
          aria-hidden
          className="absolute -end-2 -top-3 text-6xl opacity-25 transition group-hover:scale-110 group-hover:opacity-35"
        >
          {meta.icon}
        </span>
        <span className="rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
          {dict.categories[a.category]}
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">
          {a.mustSee && (
            <span className="rounded-full bg-white/95 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
              {dict.card.mustSee}
            </span>
          )}
          {!a.priceAed && (
            <span className="rounded-full bg-emerald-500 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
              {dict.card.free}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[17px] leading-snug font-semibold tracking-tight">{a.name}</h3>
        <p className={`mt-0.5 text-[13px] font-medium ${meta.accent}`}>{a.tagline}</p>

        <p className="mt-3 text-sm leading-relaxed text-muted">{a.description}</p>

        <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-[12.5px]">
          <div className="col-span-2 flex items-center gap-1.5 text-muted">
            <MapPin className="size-3.5 shrink-0" />
            <dd className="truncate">{a.area}</dd>
          </div>
          <div className="flex items-center gap-1.5 text-muted">
            <Clock className="size-3.5 shrink-0" />
            <dd>{durationLabel(locale, dict, a)}</dd>
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Tag className="size-3.5 shrink-0 text-muted" />
            <dd>{priceLabel(locale, dict, a)}</dd>
          </div>
        </dl>

        {a.seasonal && (
          <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-amber-500/10 px-2.5 py-2 text-[12px] text-amber-800 ring-1 ring-amber-500/20 dark:text-amber-300">
            <CalendarClock className="mt-0.5 size-3.5 shrink-0" />
            {a.seasonal}
          </p>
        )}

        <details className="group/d mt-4 border-t border-line pt-3 text-sm">
          <summary className="cursor-pointer list-none font-medium text-muted transition hover:text-foreground">
            <span className="group-open/d:hidden">{dict.card.showTips}</span>
            <span className="hidden group-open/d:inline">{dict.card.hideTips}</span>
          </summary>
          <p className="mt-3 text-[13px] text-muted">
            <span className="font-medium text-foreground">{dict.card.bestTime}</span> {a.bestTime}
          </p>
          {a.priceNote && (
            <p className="mt-1.5 text-[13px] text-muted">
              <span className="font-medium text-foreground">{dict.card.onPrice}</span>{" "}
              {a.priceNote}
            </p>
          )}
          <ul className="mt-3 space-y-2">
            {a.tips.map((tip) => (
              <li key={tip} className="flex gap-2 text-[13px] leading-relaxed text-muted">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" />
                {tip}
              </li>
            ))}
          </ul>
        </details>

        <a
          href={mapsUrl(a.mapsQuery)}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-gold hover:underline"
        >
          <MapPin className="size-3.5" />
          {dict.card.openMaps}
        </a>
      </div>
    </article>
  );
}
