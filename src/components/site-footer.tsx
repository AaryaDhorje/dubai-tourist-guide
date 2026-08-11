import Link from "next/link";
import { IMAGE_CREDITS } from "@/data/image-credits";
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

        {/* The desert photo is CC BY-SA 2.0 — this credit is a licence condition,
            not decoration. Keep it rendered if you swap the images. */}
        <div className="mt-8 border-t border-line pt-6">
          <p className="text-xs font-medium text-muted">{dict.footer.photosHeading}</p>
          <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-muted">
            {IMAGE_CREDITS.map((c) => (
              <li key={c.file}>
                <a
                  href={c.sourceUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-foreground hover:underline"
                >
                  “{c.title}”
                </a>{" "}
                {dict.footer.photoBy} {c.author} ·{" "}
                <a
                  href={c.licenseUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="hover:text-foreground hover:underline"
                >
                  {c.license}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-muted">{dict.footer.disclaimer}</p>
      </div>
    </footer>
  );
}
