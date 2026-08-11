"use client";

import { useRef, useState } from "react";
import { useObject } from "@ai-sdk/react";
import { AlertCircle, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { ItineraryView } from "@/components/itinerary-view";
import { dayHintKey } from "@/lib/day-hints";
import {
  BUDGETS,
  INTERESTS,
  MONTH_NAMES,
  PACES,
  TRAVELLER_TYPES,
  itinerarySchema,
  type PlannerInput,
} from "@/lib/itinerary";
import type { Locale } from "@/i18n/config";
import { fill, formatDays, formatNumber, type Dictionary } from "@/i18n";

export function Planner({
  locale,
  dict,
  defaultDays,
  defaultMonth,
}: {
  locale: Locale;
  dict: Dictionary;
  defaultDays?: number;
  /** Current month in Dubai, resolved on the server so there's no hydration mismatch. */
  defaultMonth?: string;
}) {
  const [form, setForm] = useState<PlannerInput>(() => ({
    days: defaultDays ?? 5,
    travellers: "couple",
    groupSize: 2,
    budget: "mid",
    pace: "balanced",
    month: defaultMonth ?? "",
    interests: ["landmarks", "culture", "food"],
    stayingIn: "",
    notes: "",
    locale,
  }));
  const [formError, setFormError] = useState("");
  const [submitted, setSubmitted] = useState<PlannerInput | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const { object, submit, isLoading, error, stop, clear } = useObject({
    api: "/api/itinerary",
    schema: itinerarySchema,
  });

  const hint = dict.dayHints[dayHintKey(form.days)];
  const daysLabel = formatDays(locale, form.days);

  function set<K extends keyof PlannerInput>(key: K, value: PlannerInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleInterest(id: string) {
    setForm((f) => ({
      ...f,
      interests: f.interests.includes(id)
        ? f.interests.filter((i) => i !== id)
        : [...f.interests, id],
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.month) {
      setFormError(dict.planner.monthRequired);
      return;
    }
    setFormError("");
    const payload = { ...form, locale };
    setSubmitted(payload);
    submit(payload);
    requestAnimationFrame(() =>
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  function reset() {
    stop();
    clear();
    setSubmitted(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const showResult = Boolean(submitted && (isLoading || object));

  return (
    <div>
      {!showResult && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <fieldset className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <legend className="px-1 text-[13px] font-semibold uppercase tracking-wide text-gold">
              {dict.planner.step1}
            </legend>
            <div className="mt-3 grid grid-cols-7 gap-2 sm:grid-cols-14">
              {Array.from({ length: 14 }, (_, i) => i + 1).map((d) => {
                const on = form.days === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => set("days", d)}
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
              key={form.days}
              className="animate-fade-in mt-4 rounded-xl border border-gold/25 bg-gold/8 p-4"
            >
              <p className="text-[13px] font-semibold">
                {daysLabel} — {hint.headline}
              </p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-muted">{hint.detail}</p>
            </div>
          </fieldset>

          <fieldset className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <legend className="px-1 text-[13px] font-semibold uppercase tracking-wide text-gold">
              {dict.planner.step2}
            </legend>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label={dict.planner.travellingAs}>
                <select
                  value={form.travellers}
                  onChange={(e) => set("travellers", e.target.value)}
                  className={inputClass}
                >
                  {TRAVELLER_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {dict.travellerTypes[t.id]}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label={dict.planner.groupSize}>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={form.groupSize}
                  onChange={(e) =>
                    set("groupSize", Math.min(20, Math.max(1, Number(e.target.value) || 1)))
                  }
                  className={inputClass}
                />
              </Field>

              <Field label={dict.planner.month}>
                <select
                  value={form.month}
                  onChange={(e) => set("month", e.target.value)}
                  className={inputClass}
                >
                  <option value="">{dict.planner.selectMonth}</option>
                  {MONTH_NAMES.map((m) => (
                    <option key={m} value={m}>
                      {dict.months[m]}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label={dict.planner.stayingIn} hint={dict.planner.optional}>
                <input
                  value={form.stayingIn}
                  onChange={(e) => set("stayingIn", e.target.value)}
                  placeholder={dict.planner.stayingInPlaceholder}
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Segmented
                label={dict.planner.budgetLabel}
                options={BUDGETS.map((b) => ({ id: b.id, ...dict.budgets[b.id] }))}
                value={form.budget}
                onChange={(v) => set("budget", v as PlannerInput["budget"])}
              />
              <Segmented
                label={dict.planner.paceLabel}
                options={PACES.map((p) => ({ id: p.id, ...dict.paces[p.id] }))}
                value={form.pace}
                onChange={(v) => set("pace", v as PlannerInput["pace"])}
              />
            </div>
          </fieldset>

          <fieldset className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <legend className="px-1 text-[13px] font-semibold uppercase tracking-wide text-gold">
              {dict.planner.step3}
            </legend>
            <p className="mt-2 text-[13px] text-muted">{dict.planner.interestsBody}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {INTERESTS.map((interest) => {
                const idx = form.interests.indexOf(interest.id);
                const on = idx > -1;
                return (
                  <button
                    key={interest.id}
                    type="button"
                    onClick={() => toggleInterest(interest.id)}
                    aria-pressed={on}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] transition ${
                      on
                        ? "bg-foreground text-background"
                        : "bg-surface-muted text-muted hover:text-foreground"
                    }`}
                  >
                    {on && (
                      <span className="grid size-4 place-items-center rounded-full bg-background/25 text-[10px] font-bold">
                        {formatNumber(locale, idx + 1)}
                      </span>
                    )}
                    {dict.interests[interest.id]}
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <Field label={dict.planner.notesLabel} hint={dict.planner.optional}>
                <textarea
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value.slice(0, 600))}
                  rows={3}
                  placeholder={dict.planner.notesPlaceholder}
                  className={`${inputClass} resize-y`}
                />
              </Field>
            </div>
          </fieldset>

          {formError && (
            <p className="flex items-center gap-2 rounded-xl bg-rose-500/10 px-4 py-3 text-[13.5px] text-rose-700 ring-1 ring-rose-500/25 dark:text-rose-300">
              <AlertCircle className="size-4 shrink-0" />
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-3.5 text-[15px] font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {fill(dict.planner.submit, { days: daysLabel })}
              <ArrowRight className="size-4 flip-rtl" />
            </button>
            <p className="text-[13px] text-muted">{dict.planner.submitNote}</p>
          </div>
        </form>
      )}

      <div ref={resultRef} className="scroll-mt-24">
        {error && (
          <div className="animate-fade-in rounded-2xl border border-rose-500/30 bg-rose-500/8 p-6">
            <p className="flex items-center gap-2 font-semibold text-rose-700 dark:text-rose-300">
              <AlertCircle className="size-4" />
              {dict.planner.failedHeading}
            </p>
            <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed text-muted">
              {error.message}
            </p>
            <button
              onClick={reset}
              className="mt-4 rounded-full bg-foreground px-4 py-2 text-[13.5px] font-medium text-background"
            >
              {dict.planner.backToForm}
            </button>
          </div>
        )}

        {showResult && !error && submitted && (
          <ItineraryView
            itinerary={object ?? {}}
            isLoading={isLoading}
            expectedDays={submitted.days}
            onRegenerate={() => submit(submitted)}
            onReset={reset}
            locale={locale}
            dict={dict}
          />
        )}
      </div>
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-line bg-background px-3.5 py-2.5 text-[14.5px] outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline gap-2 text-[13px] font-medium">
        {label}
        {hint && <span className="text-[11.5px] font-normal text-muted">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function Segmented({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; label: string; hint: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-medium">{label}</p>
      <div className="grid gap-1.5">
        {options.map((o) => {
          const on = value === o.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => onChange(o.id)}
              aria-pressed={on}
              className={`rounded-xl border px-3.5 py-2.5 text-start transition ${
                on ? "border-gold bg-gold/10" : "border-line bg-background hover:border-gold/40"
              }`}
            >
              <span className="block text-[14px] font-medium">{o.label}</span>
              <span className="block text-[12px] text-muted">{o.hint}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
