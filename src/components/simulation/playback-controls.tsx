"use client";

import React from "react";
import { Pause, Play, RotateCcw, SkipBack } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PlaybackControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onRestart?: () => void;
  onReset: () => void;
  playLabel?: string;
  pauseLabel?: string;
}

export function PlaybackControls({
  isPlaying,
  onTogglePlay,
  onRestart,
  onReset,
  playLabel = "Play",
  pauseLabel = "Pause",
}: PlaybackControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant={isPlaying ? "secondary" : "default"}
        size="sm"
        onClick={onTogglePlay}
        aria-pressed={isPlaying}
        className="min-h-10 px-3.5"
      >
        {isPlaying ? (
          <>
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{pauseLabel}</span>
          </>
        ) : (
          <>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{playLabel}</span>
          </>
        )}
      </Button>

      {onRestart && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRestart}
          className="min-h-10 px-3"
          aria-label="Restart animation"
        >
          <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Restart</span>
        </Button>
      )}

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onReset}
        className="min-h-10 px-3 text-muted hover:text-foreground"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Reset</span>
      </Button>
    </div>
  );
}
