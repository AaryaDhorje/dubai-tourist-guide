"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Languages, Menu, Sparkles, X } from "lucide-react";
import { LOCALE_META, localePath, switchLocalePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";

export function SiteHeader({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = [
    { path: "/", label: dict.nav.home },
    { path: "/explore", label: dict.nav.explore },
    { path: "/plan", label: dict.nav.plan },
    { path: "/guide", label: dict.nav.guide },
  ];

  const other: Locale = locale === "en" ? "ar" : "en";

  return (
    <header className="glass no-print sticky top-0 z-50 border-b border-line">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link
          href={localePath(locale, "/")}
          className="flex items-center gap-2.5"
          onClick={() => setOpen(false)}
        >
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-amber-400 via-amber-600 to-orange-700 text-base shadow-sm">
            🕌
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-semibold tracking-tight">
              {dict.brand.name}
            </span>
            <span className="block text-[11px] text-muted">{dict.brand.tagline}</span>
          </span>
        </Link>

        <nav className="ms-auto hidden items-center gap-1 md:flex">
          {nav.map((item) => {
            const href = localePath(locale, item.path);
            const active = item.path === "/" ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={item.path}
                href={href}
                className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-surface-muted font-medium text-foreground"
                    : "text-muted hover:bg-surface-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href={switchLocalePath(pathname, other)}
          title={dict.nav.language}
          className="ms-auto inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-2 text-[13px] font-medium transition hover:bg-surface-muted md:ms-1"
        >
          <Languages className="size-4" />
          {LOCALE_META[other].nativeLabel}
        </Link>

        <Link
          href={localePath(locale, "/plan")}
          className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:brightness-110 md:inline-flex"
        >
          <Sparkles className="size-4" />
          {dict.nav.buildCta}
        </Link>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? dict.nav.closeMenu : dict.nav.openMenu}
          aria-expanded={open}
          className="grid size-10 place-items-center rounded-lg border border-line md:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <nav className="animate-fade-in border-t border-line bg-surface px-4 py-2 md:hidden">
          {nav.map((item) => (
            <Link
              key={item.path}
              href={localePath(locale, item.path)}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-3 text-sm text-foreground hover:bg-surface-muted"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
