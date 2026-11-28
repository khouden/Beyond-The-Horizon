"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

export interface SliderProps
  extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  label?: string;
  accentColor?: string;
}

export const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  SliderProps
>(({ className, label, accentColor, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    aria-label={label}
    className={cn(
      "relative flex w-full touch-none select-none items-center py-3 cursor-pointer",
      className
    )}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-3 w-full grow overflow-hidden rounded-full bg-[#E5E9F0]">
      <SliderPrimitive.Range
        className="absolute h-full rounded-full transition-colors"
        style={{ backgroundColor: accentColor ?? "var(--primary)" }}
      />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb
      aria-label={label}
      className="block h-7 w-7 rounded-full border-[3px] bg-surface shadow-md transition-transform hover:scale-110 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50"
      style={{ borderColor: accentColor ?? "var(--primary)" }}
    />
  </SliderPrimitive.Root>
));
Slider.displayName = SliderPrimitive.Root.displayName;
