"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useExplorationStore } from "@/stores/exploration-store";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

interface PlaygroundShellProps {
  slug: string;
  accentColor: string;
  pastelBg: string;
  challengePrompt?: string;
  hintMessage?: string;
  discovered: boolean;
  discoveryTitle: string;
  discoverySummary: string;
  onReset: () => void;
  primaryControls: React.ReactNode;
  moreOptions?: React.ReactNode;
  visualization: React.ReactNode;
  darkCanvas?: boolean;
  exaggerationNotice?: string;
  topOverlay?: React.ReactNode;
}

export function PlaygroundShell({
  slug,
  accentColor,
  pastelBg,
  challengePrompt,
  hintMessage,
  discovered,
  discoveryTitle,
  discoverySummary,
  onReset,
  primaryControls,
  moreOptions,
  visualization,
  darkCanvas = false,
  exaggerationNotice,
  topOverlay,
}: PlaygroundShellProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const reducedMotion = useReducedMotion();
  const markExplored = useExplorationStore((s) => s.markExplored);

  useEffect(() => {
    if (discovered) {
      markExplored(slug);
    }
  }, [discovered, markExplored, slug]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  return (
    <section
      aria-label="Interactive scientific laboratory"
      className={cn(
        "space-y-4",
        isFullscreen &&
          "fixed inset-0 z-50 bg-background p-4 sm:p-6 flex flex-col overflow-y-auto"
      )}
    >
      {/* Main Canvas Stage (dominates viewport) */}
      <div
        className={cn(
          "relative overflow-hidden rounded-3xl border border-border/80 shadow-[0_10px_36px_-10px_rgba(32,43,60,0.12)]",
          darkCanvas ? "bg-space text-white" : "bg-surface",
          isFullscreen && "flex-1 flex flex-col"
        )}
      >
        {/* Top subtle status pills + fullscreen toggle */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {topOverlay}
            {exaggerationNotice && (
              <span className="rounded-full bg-foreground/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                {exaggerationNotice}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen((p) => !p)}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className={cn(
              "pointer-events-auto inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold shadow-xs transition-transform active:scale-95 cursor-pointer",
              darkCanvas
                ? "bg-white/15 text-white hover:bg-white/25"
                : "bg-surface/90 text-foreground border border-border hover:bg-background"
            )}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Exit</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Expand</span>
              </>
            )}
          </button>
        </div>

        {/* Visualization Area */}
        <div
          className={cn(
            "relative w-full min-h-[360px] sm:min-h-[440px] lg:min-h-[500px]",
            isFullscreen && "flex-1"
          )}
        >
          {visualization}
        </div>

        {/* Friendly Integrated Controls Dock */}
        <div className="border-t border-border/60 bg-surface px-4 py-4 sm:px-6 sm:py-5 text-foreground">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex-1 min-w-0 space-y-3">{primaryControls}</div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 lg:pl-4">
              {moreOptions && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowMoreOptions((s) => !s)}
                  aria-expanded={showMoreOptions}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{showMoreOptions ? "Fewer options" : "More options"}</span>
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onReset}
                aria-label="Reset"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            </div>
          </div>

          {/* Expandable Advanced Settings */}
          {moreOptions && showMoreOptions && (
            <div className="mt-4 border-t border-border pt-4">
              {moreOptions}
            </div>
          )}
        </div>
      </div>

      {/* Playful Challenge / Contextual Discovery Feedback */}
      <AnimatePresence mode="wait">
        {discovered ? (
          <motion.div
            key="discovered"
            initial={reducedMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-2xl border-2 px-5 py-4"
            style={{
              backgroundColor: pastelBg,
              borderColor: accentColor,
            }}
          >
            <div className="flex items-start gap-3">
              <span
                className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: accentColor }}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-lg font-bold text-foreground">
                  {discoveryTitle}
                </p>
                <p className="text-sm text-foreground/80">{discoverySummary}</p>
              </div>
            </div>
            <span
              className="self-start sm:self-center shrink-0 rounded-full px-3 py-1 text-xs font-bold text-white"
              style={{ backgroundColor: accentColor }}
            >
              Discovered!
            </span>
          </motion.div>
        ) : (
          (hintMessage || challengePrompt) && (
            <div
              key="hint"
              className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-5 py-3.5 text-sm"
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: accentColor }}
                aria-hidden="true"
              />
              <p className="text-foreground/85 font-medium">
                {hintMessage || challengePrompt}
              </p>
            </div>
          )
        )}
      </AnimatePresence>
    </section>
  );
}
