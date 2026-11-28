"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { MobileNavigation } from "./mobile-navigation";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/experiments", label: "Experiments" },
  { href: "/sources", label: "Scientific Sources" },
  { href: "/about", label: "About" },
];

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("h-7 w-7 shrink-0", className)}
    >
      <circle
        cx="16"
        cy="16"
        r="14"
        stroke="currentColor"
        strokeWidth="1.25"
        className="text-border"
      />
      <path
        d="M4 21.5C7.6 18.8 11.7 17.5 16 17.5C20.3 17.5 24.4 18.8 28 21.5"
        stroke="#2866AD"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <line
        x1="4"
        y1="17.5"
        x2="28"
        y2="17.5"
        stroke="#D97745"
        strokeWidth="1.25"
        strokeDasharray="2.5 2.5"
      />
      <circle cx="16" cy="11.5" r="2.25" fill="#E9B949" />
    </svg>
  );
}

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/92 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-foreground hover:opacity-85 transition-opacity"
        >
          <BrandMark />
          <span className="font-serif text-xl tracking-tight">
            Beyond the Horizon
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-medium transition-colors py-1 border-b-2",
                  active
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center">
          <Link
            href="/experiments"
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors hover:bg-[#1d4bc0]"
          >
            Explore Experiments
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <MobileNavigation links={NAV_LINKS} pathname={pathname} />
      </div>
    </header>
  );
}
