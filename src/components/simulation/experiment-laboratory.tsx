"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { GuidedStepContent } from "@/data/experiments";
import { MeasurementPanel, type MeasurementItem } from "./measurement-panel";
import { PlaybackControls } from "./playback-controls";

export type LearningMode = "explore" | "guided";

interface ExperimentLaboratoryProps {
  instruction: string;
  mode: LearningMode;
  onModeChange: (mode: LearningMode) => void;
  guidedSteps: GuidedStepContent[];
  activeStepIndex: number;
  onStepChange: (index: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onRestart?: () => void;
  onReset: () => void;
  showAnnotations: boolean;
  onToggleAnnotations: () => void;
  measurements: MeasurementItem[];
  measurementColumns?: 2 | 3 | 4;
  legend?: React.ReactNode;
  controls: React.ReactNode;
  visualization: React.ReactNode;
  darkCanvas?: boolean;
  exaggerationNotice?: string;
}

export function ExperimentLaboratory({
  instruction,
  mode,
  onModeChange,
  guidedSteps,
  activeStepIndex,
  onStepChange,
  isPlaying,
  onTogglePlay,
  onRestart,
  onReset,
  showAnnotations,
  onToggleAnnotations,
  measurements,
  measurementColumns = 3,
  legend,
  controls,
  visualization,
  darkCanvas = false,
  exaggerationNotice,
}: ExperimentLaboratoryProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  const currentStep = guidedSteps[activeStepIndex] ?? guidedSteps[0];

  return (
    <section
      aria-label="Interactive scientific laboratory"
      className={cn(
        "rounded-lg border border-border bg-surface overflow-hidden",
        isFullscreen &&
          "fixed inset-0 z-50 rounded-none border-none flex flex-col bg-background overflow-y-auto"
      )}
    >
      {/* Top Laboratory Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background/70 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <Tabs
            value={mode}
            onValueChange={(val) => onModeChange(val as LearningMode)}
          >
            <TabsList aria-label="Learning mode">
              <TabsTrigger value="explore">Free Exploration</TabsTrigger>
              <TabsTrigger value="guided">Guided Mode</TabsTrigger>
            </TabsList>
          </Tabs>
          <p className="text-xs sm:text-sm text-muted">{instruction}</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleAnnotations}
            aria-pressed={showAnnotations}
            aria-label={showAnnotations ? "Hide annotations" : "Show annotations"}
            className="min-h-9"
          >
            {showAnnotations ? (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {showAnnotations ? "Hide Labels" : "Show Labels"}
            </span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsFullscreen((prev) => !prev)}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="min-h-9"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Fullscreen</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main Split: ~72% Visualization, ~28% Control Panel */}
      <div
        className={cn(
          "grid grid-cols-1 lg:grid-cols-12",
          isFullscreen && "flex-1"
        )}
      >
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col border-b lg:border-b-0 lg:border-r border-border min-w-0">
          <div
            className={cn(
              "relative flex-1 min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] overflow-hidden",
              darkCanvas ? "bg-space" : "bg-[#FAFBF8] bg-diagram-grid"
            )}
          >
            {visualization}

            {exaggerationNotice && (
              <div className="pointer-events-none absolute top-3 left-3 z-20 rounded bg-foreground/82 px-2.5 py-1 text-[11px] font-mono text-white">
                {exaggerationNotice}
              </div>
            )}
          </div>

          {mode === "guided" && currentStep && (
            <div className="border-t border-border bg-[#F2F4F7] px-4 py-3.5 sm:px-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">
                      Step {activeStepIndex + 1} / {guidedSteps.length}
                    </span>
                    <span className="text-xs text-muted">
                      Focus: {currentStep.highlightElement}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {currentStep.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted max-w-2xl leading-relaxed">
                    {currentStep.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={activeStepIndex <= 0}
                    onClick={() => onStepChange(Math.max(0, activeStepIndex - 1))}
                    aria-label="Previous guided step"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Prev</span>
                  </Button>
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    disabled={activeStepIndex >= guidedSteps.length - 1}
                    onClick={() =>
                      onStepChange(
                        Math.min(guidedSteps.length - 1, activeStepIndex + 1)
                      )
                    }
                    aria-label="Next guided step"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {legend && (
            <div className="border-t border-border bg-surface px-4 py-2.5 sm:px-5 text-xs text-muted">
              {legend}
            </div>
          )}

          <MeasurementPanel
            items={measurements}
            columns={measurementColumns}
          />
        </div>

        {/* Control Sidebar */}
        <aside
          aria-label="Simulation controls"
          className="lg:col-span-4 xl:col-span-3 flex flex-col justify-between bg-surface p-4 sm:p-5 space-y-5"
        >
          <div className="space-y-5">
            <div className="border-b border-border pb-4">
              <PlaybackControls
                isPlaying={isPlaying}
                onTogglePlay={onTogglePlay}
                onRestart={onRestart}
                onReset={onReset}
              />
            </div>

            <div className="space-y-4">{controls}</div>
          </div>
        </aside>
      </div>
    </section>
  );
}
