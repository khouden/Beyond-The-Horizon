import React from "react";
import { cn } from "@/lib/utils";

export interface MeasurementItem {
  label: string;
  value: string;
  accent?: "default" | "primary" | "highlight" | "sunlight";
  note?: string;
}

interface MeasurementPanelProps {
  items: MeasurementItem[];
  title?: string;
  columns?: 2 | 3 | 4;
  className?: string;
}

export function MeasurementPanel({
  items,
  title = "Live Measurements",
  columns = 3,
  className,
}: MeasurementPanelProps) {
  const gridClass =
    columns === 4
      ? "grid-cols-2 lg:grid-cols-4"
      : columns === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-2 sm:grid-cols-3";

  return (
    <div
      aria-label={title}
      className={cn(
        "border-t border-border bg-surface px-4 py-3.5 sm:px-5",
        className
      )}
    >
      <div className="mb-2.5 flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
          {title}
        </span>
      </div>
      <dl className={cn("grid gap-x-6 gap-y-3", gridClass)}>
        {items.map((item) => (
          <div key={item.label} className="min-w-0">
            <dt className="truncate text-xs text-muted">{item.label}</dt>
            <dd
              className={cn(
                "mt-0.5 font-mono text-sm sm:text-base font-semibold tabular-nums",
                item.accent === "highlight"
                  ? "text-highlight"
                  : item.accent === "primary"
                  ? "text-primary"
                  : item.accent === "sunlight"
                  ? "text-[#9f7613]"
                  : "text-foreground"
              )}
            >
              {item.value}
            </dd>
            {item.note && (
              <p className="text-[11px] text-muted truncate">{item.note}</p>
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}
