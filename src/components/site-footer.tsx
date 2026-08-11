import Link from "next/link";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";

export function SiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <footer className="no-print mt-24 border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
          <div className="max-w-sm">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <span>🕌</span> {dict.brand.name}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{dict.footer.blurb}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 text-sm">
            <div>
              <p className="mb-2 font-medium">{dict.footer.exploreHeading}</p>
              <ul className="space-y-1.5 text-muted">
                <li>
                  <Link href={localePath(locale, "/explore")} className="hover:text-foreground">
                    {dict.footer.allAttractions}
                  </Link>
                </li>
                <li>
                  <Link href={localePath(locale, "/plan")} className="hover:text-foreground">
                    {dict.footer.aiPlanner}
                  </Link>
                </li>
                <li>
                  <Link href={localePath(locale, "/guide")} className="hover:text-foreground">
                    {dict.footer.knowBefore}
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="mb-2 font-medium">{dict.footer.emergencyHeading}</p>
              <ul className="space-y-1.5 text-muted">
                <li>{dict.footer.police} — 999</li>
                <li>{dict.footer.ambulance} — 998</li>
                <li>{dict.footer.fire} — 997</li>
              </ul>
            </div>
          </div>
        </div>

        <p className="mt-8 border-t border-line pt-6 text-xs leading-relaxed text-muted">
          {dict.footer.disclaimer}
        </p>
      </div>
    </footer>
  );
}
