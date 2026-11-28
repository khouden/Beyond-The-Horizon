"use client";

import katex from "katex";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface KatexFormulaProps {
  expression: string;
  displayMode?: boolean;
  className?: string;
}

export function KatexFormula({
  expression,
  displayMode = false,
  className,
}: KatexFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(expression, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return null;
    }
  }, [expression, displayMode]);

  if (!html) {
    return (
      <code className={cn("font-mono text-sm text-foreground", className)}>
        {expression}
      </code>
    );
  }

  return (
    <span
      className={cn(
        displayMode ? "block overflow-x-auto py-2" : "inline-block align-baseline",
        className
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
