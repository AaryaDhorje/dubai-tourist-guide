import type { Metadata } from "next";
import { Planner } from "@/components/planner";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/plan">): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.planner.eyebrow, description: dict.planner.intro };
}

export default async function PlanPage({ params, searchParams }: PageProps<"/[locale]/plan">) {
  const [{ locale: raw }, query] = await Promise.all([params, searchParams]);
  const locale = isLocale(raw) ? raw : "en";
  const dict = getDictionary(locale);

  const rawDays = Array.isArray(query.days) ? query.days[0] : query.days;
  const parsed = Number(rawDays);
  const defaultDays = Number.isInteger(parsed) && parsed >= 1 && parsed <= 14 ? parsed : undefined;

  // Pre-select the month it currently is in Dubai, not on the server's clock.
  const defaultMonth = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dubai",
    month: "long",
  }).format(new Date());

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="mb-8 max-w-3xl">
        <p className="text-[12px] font-semibold uppercase tracking-widest text-gold">
          {dict.planner.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {dict.planner.title}
        </h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{dict.planner.intro}</p>
      </header>

      <Planner
        locale={locale}
        dict={dict}
        defaultDays={defaultDays}
        defaultMonth={defaultMonth}
      />
    </div>
  );
}
