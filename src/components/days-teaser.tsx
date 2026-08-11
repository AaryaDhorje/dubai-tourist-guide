"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { dayHintKey } from "@/lib/day-hints";
import { localePath, type Locale } from "@/i18n/config";
import { fill, formatDays, formatNumber, type Dictionary } from "@/i18n";

export function DaysTeaser({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [days, setDays] = useState(3);
  const hint = dict.dayHints[dayHintKey(days)];
  const daysLabel = formatDays(locale, days);

  return (
    <div className="rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
      <p className="text-[12px] font-semibold uppercase tracking-widest text-gold">
        {dict.daysTeaser.eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        {dict.daysTeaser.heading}
      </h2>
      <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">
        {dict.daysTeaser.body}
      </p>

      <div className="mt-5 grid grid-cols-7 gap-2 sm:grid-cols-14">
        {Array.from({ length: 14 }, (_, i) => i + 1).map((d) => {
          const on = days === d;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              aria-pressed={on}
              className={`aspect-square rounded-xl text-[15px] font-semibold transition ${
                on
                  ? "scale-105 bg-gradient-to-br from-amber-500 to-orange-700 text-white shadow-md"
                  : "bg-surface-muted text-muted hover:bg-gold/15 hover:text-foreground"
              }`}
            >
              {formatNumber(locale, d)}
            </button>
          );
        })}
      </div>

      <div
        key={days}
        className="animate-fade-in mt-5 rounded-2xl border border-gold/25 bg-gold/8 p-5"
      >
        <p className="text-[15px] font-semibold">
          {daysLabel} — {hint.headline}
        </p>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{hint.detail}</p>
        <Link
          href={`${localePath(locale, "/plan")}?days=${days}`}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-3 text-[14.5px] font-semibold text-white shadow-sm transition hover:brightness-110"
        >
          <Sparkles className="size-4" />
          {fill(dict.daysTeaser.cta, { days: daysLabel })}
          <ArrowRight className="size-4 flip-rtl" />
        </Link>
      </div>
    </div>
  );
}
