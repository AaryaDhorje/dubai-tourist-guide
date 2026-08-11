import type { Metadata } from "next";
import { VERDICT_STYLE } from "@/data/practical";
import { getInfoSections, getMonths } from "@/data/localize";
import { isLocale } from "@/i18n/config";
import { formatNumber, getDictionary, isolate } from "@/i18n";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/guide">): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.guide.title, description: dict.guide.intro };
}

export default async function GuidePage({ params }: PageProps<"/[locale]/guide">) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const dict = getDictionary(locale);

  const months = getMonths(locale);
  const sections = getInfoSections(locale);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="mb-10 max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{dict.guide.title}</h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{dict.guide.intro}</p>
      </header>

      <section className="mb-12">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
          {dict.guide.whenHeading}
        </h2>
        <p className="mt-2 text-[14.5px] text-muted">{dict.guide.whenBody}</p>

        <div className="mt-5 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[38rem] border-collapse text-start text-[13.5px]">
            <thead className="bg-surface-muted text-[12px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">{dict.guide.tableMonth}</th>
                <th className="px-4 py-3 text-start font-semibold">{dict.guide.tableHigh}</th>
                <th className="px-4 py-3 text-start font-semibold">{dict.guide.tableLow}</th>
                <th className="px-4 py-3 text-start font-semibold">{dict.guide.tableVerdict}</th>
                <th className="px-4 py-3 text-start font-semibold">{dict.guide.tableMeaning}</th>
              </tr>
            </thead>
            <tbody>
              {months.map((m) => {
                const style = VERDICT_STYLE[m.verdict];
                return (
                  <tr key={m.month} className="border-t border-line bg-surface">
                    <td className="px-4 py-3 font-medium whitespace-nowrap">
                      {dict.months[m.month as keyof typeof dict.months] ?? m.month}
                    </td>
                    {/* Isolated so the degree sign stays right of the digits in RTL. */}
                    <td className="px-4 py-3 text-muted">
                      {isolate(`${formatNumber(locale, m.highC)}°`)}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {isolate(`${formatNumber(locale, m.lowC)}°`)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ring-1 whitespace-nowrap ${style.className}`}
                      >
                        {dict.verdicts[m.verdict]}
                      </span>
                    </td>
                    <td className="px-4 py-3 leading-relaxed text-muted">{m.note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="space-y-10">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-24">
            <h2 className="flex items-center gap-2.5 text-xl font-semibold tracking-tight sm:text-2xl">
              <span aria-hidden className="text-2xl">
                {section.icon}
              </span>
              {section.title}
            </h2>
            <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-muted">
              {section.blurb}
            </p>

            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              {section.items.map((item) => (
                <div key={item.label} className="rounded-2xl border border-line bg-surface p-5">
                  <dt className="text-[14.5px] font-semibold tracking-tight">{item.label}</dt>
                  <dd className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
                    {item.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
