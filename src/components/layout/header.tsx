"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useExplorationStore } from "@/stores/exploration-store";
import { EXPERIMENTS } from "@/data/experiments";
import { MobileNavigation } from "./mobile-navigation";

const NAV_LINKS = [
  { href: "/experiments", label: "Experiments" },
  { href: "/about", label: "About" },
];

const emptySub = () => () => {};

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={cn("h-9 w-9 shrink-0", className)}
    >
      <circle cx="18" cy="18" r="16" fill="#EEF5FF" />
      <circle cx="18" cy="11.5" r="4" fill="#FFD166" />
      <path
        d="M5 24C8.8 19.6 13.2 18 18 18C22.8 18 27.2 19.6 31 24C28.2 29.8 23.4 33 18 33C12.6 33 7.8 29.8 5 24Z"
        fill="#56B5E9"
      />
      <path
        d="M8.5 22.2C11.4 19.8 14.7 18.8 18 18.8C21.3 18.8 24.6 19.8 27.5 22.2"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Header() {
  const pathname = usePathname();
  const exploredSlugs = useExplorationStore((s) => s.exploredSlugs);
  const mounted = useSyncExternalStore(
    emptySub,
    () => true,
    () => false
  );
  const exploredCount = mounted ? exploredSlugs.length : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-foreground hover:opacity-85 transition-opacity"
        >
          <BrandMark />
          <span className="font-display text-xl font-bold tracking-tight">
            Beyond the Horizon
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-3"
        >
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                  active
                    ? "bg-secondary-bg text-primary"
                    : "text-foreground/80 hover:bg-surface hover:text-foreground"
                )}
              >
                <span>{item.label}</span>
                {item.href === "/experiments" && exploredCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-xs font-bold text-primary">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {exploredCount}/{EXPERIMENTS.length}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <MobileNavigation
          links={NAV_LINKS}
          pathname={pathname}
          exploredCount={exploredCount}
        />
      </div>
    </header>
  );
}
