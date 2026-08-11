"use client";

import type { DeepPartial } from "ai";
import {
  AlertTriangle,
  BedDouble,
  CalendarCheck,
  CircleDollarSign,
  Clock,
  Copy,
  Loader2,
  MapPin,
  Printer,
  RotateCcw,
  Sun,
  Train,
  Utensils,
} from "lucide-react";
import { useState } from "react";
import { getAttraction } from "@/data/localize";
import { mapsUrl } from "@/lib/types";
import { aedRange, hoursLabel } from "@/lib/format";
import type { Itinerary } from "@/lib/itinerary";
import type { Locale } from "@/i18n/config";
import { fill, formatAed, formatDays, formatNumber, type Dictionary } from "@/i18n";

export type PartialItinerary = DeepPartial<Itinerary>;

const TIME_STYLE: Record<string, string> = {
  Morning: "bg-amber-500/15 text-amber-700 ring-amber-500/25 dark:text-amber-300",
  Midday: "bg-orange-500/15 text-orange-700 ring-orange-500/25 dark:text-orange-300",
  Afternoon: "bg-sky-500/15 text-sky-700 ring-sky-500/25 dark:text-sky-300",
  Evening: "bg-violet-500/15 text-violet-700 ring-violet-500/25 dark:text-violet-300",
  Night: "bg-indigo-500/15 text-indigo-700 ring-indigo-500/25 dark:text-indigo-300",
};

export function ItineraryView({
  itinerary,
  isLoading,
  expectedDays,
  onRegenerate,
  onReset,
  locale,
  dict,
}: {
  itinerary: PartialItinerary;
  isLoading: boolean;
  expectedDays: number;
  onRegenerate: () => void;
  onReset: () => void;
  locale: Locale;
  dict: Dictionary;
}) {
  const [copied, setCopied] = useState(false);
  const days = itinerary.days ?? [];
  const pending = Math.max(0, expectedDays - days.length);

  const money = (n: number | undefined) =>
    n === undefined || Number.isNaN(n) ? "—" : n === 0 ? dict.itinerary.free : formatAed(locale, n);

  async function copyAsText() {
    await navigator.clipboard.writeText(toPlainText(itinerary, dict));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="animate-fade-up">
      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold uppercase tracking-widest text-gold">
              {dict.itinerary.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
              {itinerary.title ?? <span className="skeleton block h-8 w-3/4 rounded-lg" />}
            </h2>
            {itinerary.overview ? (
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
                {itinerary.overview}
              </p>
            ) : (
              <div className="mt-4 space-y-2">
                <span className="skeleton block h-4 w-full rounded" />
                <span className="skeleton block h-4 w-5/6 rounded" />
              </div>
            )}
          </div>

          <div className="no-print flex shrink-0 flex-wrap gap-2">
            <button
              onClick={copyAsText}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[13px] font-medium transition hover:bg-surface-muted disabled:opacity-40"
            >
              <Copy className="size-3.5" />
              {copied ? dict.itinerary.copied : dict.itinerary.copy}
            </button>
            <button
              onClick={() => window.print()}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[13px] font-medium transition hover:bg-surface-muted disabled:opacity-40"
            >
              <Printer className="size-3.5" />
              {dict.itinerary.savePdf}
            </button>
            <button
              onClick={onRegenerate}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[13px] font-medium transition hover:bg-surface-muted disabled:opacity-40"
            >
              <RotateCcw className="size-3.5" />
              {dict.itinerary.redo}
            </button>
            <button
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-[13px] font-medium text-background transition hover:opacity-90"
            >
              {dict.itinerary.changeTrip}
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Stat
            icon={<CalendarCheck className="size-4" />}
            label={dict.itinerary.length}
            value={formatDays(locale, expectedDays)}
          />
          <Stat
            icon={<CircleDollarSign className="size-4" />}
            label={dict.itinerary.estCost}
            value={
              itinerary.budget?.perPersonMinAed !== undefined
                ? aedRange(
                    locale,
                    dict,
                    itinerary.budget.perPersonMinAed,
                    itinerary.budget.perPersonMaxAed ?? itinerary.budget.perPersonMinAed,
                  )
                : dict.itinerary.calculating
            }
            note={itinerary.budget?.excludes}
          />
          <Stat
            icon={<Sun className="size-4" />}
            label={dict.itinerary.seasonNotes}
            value={itinerary.bestSeasonNote ? "" : dict.itinerary.loading}
            note={itinerary.bestSeasonNote}
          />
        </div>

        {itinerary.bookNow && itinerary.bookNow.length > 0 && (
          <div className="mt-6 rounded-xl border border-amber-500/25 bg-amber-500/8 p-4">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="size-4" />
              {dict.itinerary.bookAheadHeading}
            </p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {itinerary.bookNow.filter(Boolean).map((b, i) => (
                <li
                  key={i}
                  className="rounded-full bg-surface px-3 py-1.5 text-[12.5px] ring-1 ring-line"
                >
                  {b}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-6 space-y-5">
        {days.map((day, i) => {
          if (!day) return null;
          return (
            <section
              key={i}
              className="print-break animate-fade-up overflow-hidden rounded-2xl border border-line bg-surface"
            >
              <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-surface-muted px-5 py-4 sm:px-6">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-700 text-[15px] font-bold text-white shadow-sm">
                  {formatNumber(locale, day.day ?? i + 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg leading-tight font-semibold tracking-tight">
                    {day.title ?? <span className="skeleton inline-block h-5 w-44 rounded" />}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-muted">
                    <MapPin className="size-3.5 shrink-0" />
                    {day.focusArea ?? "…"}
                  </p>
                </div>
                {day.dayCostPerPersonAed !== undefined && (
                  <span className="rounded-full bg-surface px-3 py-1.5 text-[12.5px] font-medium ring-1 ring-line">
                    ≈ {money(day.dayCostPerPersonAed)} {dict.itinerary.perPerson}
                  </span>
                )}
              </header>

              <div className="px-5 py-5 sm:px-6">
                {day.summary && (
                  <p className="mb-5 text-[14.5px] leading-relaxed text-muted">{day.summary}</p>
                )}

                <ol className="relative space-y-5 border-s border-dashed border-line ps-5">
                  {(day.blocks ?? []).map((block, bi) => {
                    if (!block) return null;
                    const match = block.attractionId
                      ? getAttraction(locale, block.attractionId)
                      : undefined;
                    return (
                      <li key={bi} className="animate-fade-in relative">
                        <span className="absolute -start-[26px] top-1.5 size-2.5 rounded-full bg-gold ring-4 ring-surface" />
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ${
                              TIME_STYLE[block.time ?? ""] ?? "bg-surface-muted text-muted ring-line"
                            }`}
                          >
                            {block.time ? dict.itinerary.times[block.time] : "…"}
                          </span>
                          {block.durationHours !== undefined && (
                            <span className="inline-flex items-center gap-1 text-[12px] text-muted">
                              <Clock className="size-3" />
                              {hoursLabel(locale, dict, block.durationHours)}
                            </span>
                          )}
                          {block.costPerPersonAed !== undefined && (
                            <span className="text-[12px] font-medium">
                              {money(block.costPerPersonAed)}
                            </span>
                          )}
                          {block.bookAhead && (
                            <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-700 ring-1 ring-rose-500/25 dark:text-rose-300">
                              {dict.itinerary.bookAheadBadge}
                            </span>
                          )}
                        </div>

                        <p className="mt-1.5 text-[15.5px] font-semibold tracking-tight">
                          {block.title}
                        </p>
                        {block.area && <p className="text-[12.5px] text-muted">{block.area}</p>}
                        {block.description && (
                          <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
                            {block.description}
                          </p>
                        )}
                        {block.tip && (
                          <p className="mt-2 rounded-lg bg-surface-muted px-3 py-2 text-[13px] leading-relaxed">
                            <span className="font-semibold">{dict.itinerary.tipPrefix} · </span>
                            {block.tip}
                          </p>
                        )}
                        {match && (
                          <a
                            href={mapsUrl(match.mapsQuery)}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="no-print mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-gold hover:underline"
                          >
                            <MapPin className="size-3" />
                            {match.name} {dict.itinerary.onMaps}
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ol>

                {(day.food || day.transport) && (
                  <div className="mt-6 grid gap-3 border-t border-line pt-5 sm:grid-cols-2">
                    {day.food && (
                      <div className="rounded-xl bg-surface-muted p-4">
                        <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-muted">
                          <Utensils className="size-3.5" /> {dict.itinerary.whereToEat}
                        </p>
                        <dl className="mt-2.5 space-y-1.5 text-[13.5px]">
                          {(
                            [
                              [dict.itinerary.breakfast, day.food.breakfast],
                              [dict.itinerary.lunch, day.food.lunch],
                              [dict.itinerary.dinner, day.food.dinner],
                            ] as const
                          ).map(([label, value]) =>
                            value ? (
                              <div key={label} className="flex gap-2">
                                <dt className="w-18 shrink-0 font-medium">{label}</dt>
                                <dd className="text-muted">{value}</dd>
                              </div>
                            ) : null,
                          )}
                        </dl>
                      </div>
                    )}
                    {day.transport && (
                      <div className="rounded-xl bg-surface-muted p-4">
                        <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-muted">
                          <Train className="size-3.5" /> {dict.itinerary.gettingAround}
                        </p>
                        <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted">
                          {day.transport}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          );
        })}

        {isLoading &&
          Array.from({ length: Math.min(pending, 6) }).map((_, i) => (
            <div
              key={`skeleton-${i}`}
              className="rounded-2xl border border-line bg-surface p-5 sm:p-6"
            >
              <div className="flex items-center gap-4">
                <span className="skeleton size-11 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <span className="skeleton block h-5 w-1/3 rounded" />
                  <span className="skeleton block h-3 w-1/5 rounded" />
                </div>
              </div>
              <div className="mt-5 space-y-2.5">
                <span className="skeleton block h-3 w-full rounded" />
                <span className="skeleton block h-3 w-11/12 rounded" />
                <span className="skeleton block h-3 w-4/5 rounded" />
              </div>
            </div>
          ))}
      </div>

      {(itinerary.packing?.length ||
        itinerary.etiquette?.length ||
        itinerary.moneySavers?.length ||
        itinerary.didNotFit?.length) && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <ListCard
            icon={<BedDouble className="size-4" />}
            title={dict.itinerary.packHeading}
            items={itinerary.packing}
          />
          <ListCard
            icon={<CircleDollarSign className="size-4" />}
            title={dict.itinerary.saveHeading}
            items={itinerary.moneySavers}
          />
          <ListCard
            icon={<AlertTriangle className="size-4" />}
            title={dict.itinerary.etiquetteHeading}
            items={itinerary.etiquette}
          />
          <ListCard
            icon={<Clock className="size-4" />}
            title={fill(dict.itinerary.didNotFitHeading, {
              days: formatDays(locale, expectedDays),
            })}
            items={itinerary.didNotFit}
            muted
          />
        </div>
      )}

      {isLoading && (
        <p className="no-print mt-6 flex items-center justify-center gap-2 text-sm text-muted">
          <Loader2 className="size-4 animate-spin" />
          {dict.itinerary.stillWriting}
        </p>
      )}
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  note,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="rounded-xl bg-surface-muted p-4">
      <p className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-muted">
        {icon}
        {label}
      </p>
      {value && <p className="mt-1.5 text-[15px] font-semibold tracking-tight">{value}</p>}
      {note && <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{note}</p>}
    </div>
  );
}

function ListCard({
  icon,
  title,
  items,
  muted,
}: {
  icon: React.ReactNode;
  title: string;
  items?: (string | undefined)[];
  muted?: boolean;
}) {
  if (!items?.length) return null;
  return (
    <div className="print-break rounded-2xl border border-line bg-surface p-5">
      <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-muted">
        {icon}
        {title}
      </p>
      <ul className="mt-3 space-y-2">
        {items.filter(Boolean).map((item, i) => (
          <li
            key={i}
            className={`flex gap-2.5 text-[13.5px] leading-relaxed ${muted ? "text-muted" : ""}`}
          >
            <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function toPlainText(it: PartialItinerary, dict: Dictionary) {
  const lines: string[] = [];
  lines.push(it.title ?? dict.itinerary.eyebrow);
  if (it.overview) lines.push("", it.overview);
  if (it.bestSeasonNote) lines.push("", `${dict.itinerary.seasonNotes}: ${it.bestSeasonNote}`);
  if (it.budget?.perPersonMinAed !== undefined) {
    lines.push(
      "",
      `${dict.itinerary.estCost}: ${it.budget.perPersonMinAed}–${it.budget.perPersonMaxAed} (${it.budget.excludes ?? ""})`,
    );
  }

  for (const day of it.days ?? []) {
    if (!day) continue;
    lines.push("", "─".repeat(48), `${day.day} — ${day.title ?? ""}`, `${day.focusArea ?? ""}`);
    if (day.summary) lines.push(day.summary);
    for (const b of day.blocks ?? []) {
      if (!b) continue;
      lines.push(
        "",
        `  [${b.time ? dict.itinerary.times[b.time] : ""}] ${b.title} — ${b.area ?? ""} (${b.durationHours ?? "?"}${dict.units.hourShort}, ${
          b.costPerPersonAed === 0 ? dict.itinerary.free : `${dict.common.aed} ${b.costPerPersonAed}`
        })`,
      );
      if (b.description) lines.push(`    ${b.description}`);
      if (b.tip) lines.push(`    ${dict.itinerary.tipPrefix}: ${b.tip}`);
    }
    if (day.food) {
      lines.push(
        "",
        `  ${dict.itinerary.whereToEat} — ${dict.itinerary.breakfast}: ${day.food.breakfast ?? "-"} | ${dict.itinerary.lunch}: ${day.food.lunch ?? "-"} | ${dict.itinerary.dinner}: ${day.food.dinner ?? "-"}`,
      );
    }
    if (day.transport) lines.push(`  ${dict.itinerary.gettingAround}: ${day.transport}`);
  }

  const section = (title: string, items?: (string | undefined)[]) => {
    if (!items?.length) return;
    lines.push("", title);
    items.filter(Boolean).forEach((i) => lines.push(`  • ${i}`));
  };

  section(dict.itinerary.bookAheadHeading, it.bookNow);
  section(dict.itinerary.packHeading, it.packing);
  section(dict.itinerary.etiquetteHeading, it.etiquette);
  section(dict.itinerary.saveHeading, it.moneySavers);

  lines.push("", dict.itinerary.plainTextFooter);
  return lines.join("\n");
}
