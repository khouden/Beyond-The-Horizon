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

const HEADER_STARS = [
  { cx: "6%", cy: "28%", r: 1.1, o: 0.7 },
  { cx: "14%", cy: "72%", r: 0.9, o: 0.45 },
  { cx: "24%", cy: "22%", r: 1.3, o: 0.8 },
  { cx: "35%", cy: "65%", r: 0.8, o: 0.4 },
  { cx: "46%", cy: "30%", r: 1.1, o: 0.65 },
  { cx: "58%", cy: "76%", r: 1.2, o: 0.55 },
  { cx: "69%", cy: "25%", r: 0.9, o: 0.5 },
  { cx: "78%", cy: "62%", r: 1.3, o: 0.75 },
  { cx: "88%", cy: "26%", r: 1.0, o: 0.6 },
  { cx: "95%", cy: "68%", r: 1.2, o: 0.7 },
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
      <circle cx="18" cy="18" r="16" fill="#172A45" />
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
    <header className="sticky top-0 z-40 relative overflow-hidden border-b border-white/10 bg-gradient-to-r from-[#0A1424] via-[#0F1C2E] to-[#12243B] text-white">
      {/* Subtle space starfield across header */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        {HEADER_STARS.map((s, i) => (
          <circle
            key={i}
            cx={s.cx}
            cy={s.cy}
            r={s.r}
            fill={i % 3 === 0 ? "#FFD166" : "#FFFFFF"}
            opacity={s.o}
          />
        ))}
      </svg>

      <div className="relative mx-auto flex h-16 max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity"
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
                    ? "bg-white/16 text-white"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                )}
              >
                <span>{item.label}</span>
                {item.href === "/experiments" && exploredCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD166] px-2 py-0.5 text-xs font-extrabold text-[#0F1C2E]">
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
