"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { EXPERIMENTS } from "@/data/experiments";

interface MobileNavigationProps {
  links: { href: string; label: string }[];
  pathname: string;
  exploredCount: number;
}

export function MobileNavigation({
  links,
  pathname,
  exploredCount,
}: MobileNavigationProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-xs"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          id="mobile-nav-menu"
          className="fixed inset-x-0 top-16 z-50 border-b border-border bg-surface px-4 py-4 shadow-lg"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {links.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex min-h-12 items-center justify-between rounded-2xl px-4 text-base font-semibold transition-colors",
                    active
                      ? "bg-secondary-bg text-primary"
                      : "text-foreground hover:bg-background"
                  )}
                >
                  <span>{item.label}</span>
                  {item.href === "/experiments" && exploredCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2.5 py-0.5 text-xs font-bold text-primary">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      {exploredCount}/{EXPERIMENTS.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </div>
  );
}
