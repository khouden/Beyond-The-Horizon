import React from "react";

interface ExperimentIllustrationProps {
  slug: string;
  className?: string;
}

/**
 * Playful, geometrically clean SVG illustrations matching each experiment's
 * visual story and accent palette.
 */
export function ExperimentIllustration({
  slug,
  className = "w-full h-40",
}: ExperimentIllustrationProps) {
  switch (slug) {
    case "earth-scale":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#0F1C2E" />
          <circle cx="160" cy="238" r="160" fill="#56B5E9" />
          <circle cx="160" cy="238" r="156" fill="none" stroke="#65C995" strokeWidth="7" />
          <line x1="20" y1="78" x2="300" y2="78" stroke="#FF9566" strokeWidth="2" strokeDasharray="6 4" />
          {/* Cute tiny observer */}
          <circle cx="160" cy="60" r="4" fill="#FFD166" />
          <rect x="157" y="65" width="6" height="11" rx="2" fill="#FFFFFF" />
          <circle cx="62" cy="36" r="2" fill="#FFFFFF" opacity="0.7" />
          <circle cx="255" cy="42" r="2.5" fill="#FFD166" opacity="0.85" />
        </svg>
      );

    case "horizon":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#DFF1FD" />
          <circle cx="56" cy="42" r="16" fill="#FFD166" />
          <path d="M 0 112 Q 140 94 320 144 L 320 180 L 0 180 Z" fill="#56B5E9" />
          <path d="M 0 112 Q 140 94 320 144" fill="none" stroke="#2E86C1" strokeWidth="3" />
          {/* Sailboat half-hidden behind curved ocean */}
          <g transform="translate(230, 126)">
            <path d="M -16 -10 L 16 -10 L 11 2 L -11 2 Z" fill="#FF9566" />
            <line x1="0" y1="-10" x2="0" y2="-44" stroke="#202B3C" strokeWidth="2.5" />
            <polygon points="2,-42 18,-14 2,-14" fill="#FFFFFF" />
          </g>
          <path d="M 0 120 Q 160 105 320 152 L 320 180 L 0 180 Z" fill="#56B5E9" opacity="0.85" />
        </svg>
      );

    case "eratosthenes":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#0F1C2E" />
          <circle cx="122" cy="96" r="56" fill="#56B5E9" />
          <circle cx="122" cy="96" r="53" fill="none" stroke="#65C995" strokeWidth="6" />
          {[40, 68, 96, 124].map((y) => (
            <line key={y} x1="172" y1={y} x2="305" y2={y} stroke="#FFD166" strokeWidth="2" opacity="0.8" />
          ))}
          <line x1="168" y1="65" x2="188" y2="52" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <line x1="178" y1="96" x2="202" y2="96" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          <circle cx="168" cy="65" r="4" fill="#4676F5" />
          <circle cx="178" cy="96" r="4" fill="#65C995" />
        </svg>
      );

    case "lunar-eclipse":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#0F1C2E" />
          <polygon points="84,64 300,28 300,152 84,116" fill="rgba(255,255,255,0.08)" />
          <polygon points="84,64 300,76 300,104 84,116" fill="rgba(7,12,22,0.78)" />
          <circle cx="84" cy="90" r="28" fill="#56B5E9" stroke="#65C995" strokeWidth="4" />
          <circle cx="242" cy="90" r="15" fill="#C85233" stroke="#FFD166" strokeWidth="1.5" />
          <circle cx="20" cy="90" r="18" fill="#FFD166" />
        </svg>
      );

    case "day-and-night":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#0F1C2E" />
          <circle cx="160" cy="90" r="56" fill="#56B5E9" />
          <path d="M 160 34 A 56 56 0 0 0 160 146 Z" fill="#182B44" />
          <path d="M 165 56 Q 186 48 198 66 Q 190 86 168 82 Z" fill="#65C995" />
          <circle cx="272" cy="90" r="14" fill="#FFD166" />
          <circle cx="48" cy="48" r="7" fill="#A78BFA" />
        </svg>
      );

    case "stars-and-latitude":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#0F1C2E" />
          <circle cx="160" cy="90" r="64" fill="#07101C" stroke="#FF9566" strokeWidth="2.5" />
          <circle cx="160" cy="64" r="24" fill="none" stroke="#56B5E9" strokeOpacity="0.35" />
          <circle cx="160" cy="64" r="42" fill="none" stroke="#56B5E9" strokeOpacity="0.25" />
          <circle cx="160" cy="64" r="4.5" fill="#FFD166" />
          <polyline points="122,48 136,44 148,52 162,48 175,58" fill="none" stroke="#56B5E9" strokeWidth="1.8" />
          {[
            [122, 48],
            [136, 44],
            [148, 52],
            [162, 48],
            [175, 58],
            [196, 112],
            [115, 118],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.4" fill="#FFFFFF" />
          ))}
        </svg>
      );

    case "flight-routes":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#3678B5" />
          <path d="M 35 120 Q 65 80 105 95 Q 115 130 70 140 Z" fill="#65C995" />
          <path d="M 215 95 Q 255 75 290 110 Q 275 142 230 135 Z" fill="#65C995" />
          <path d="M 70 116 Q 160 20 256 116" fill="none" stroke="#FF9566" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="70" cy="116" r="5.5" fill="#FFFFFF" stroke="#202B3C" strokeWidth="1.5" />
          <circle cx="256" cy="116" r="5.5" fill="#FFFFFF" stroke="#202B3C" strokeWidth="1.5" />
          <circle cx="163" cy="68" r="6.5" fill="#FFD166" stroke="#202B3C" strokeWidth="1.5" />
        </svg>
      );

    case "gravity":
    default:
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#0F1C2E" />
          <circle cx="160" cy="90" r="44" fill="#56B5E9" stroke="#65C995" strokeWidth="5" />
          <circle cx="160" cy="90" r="4" fill="#FFD166" />
          {[0, 90, 180, 270].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 160 90)`}>
              <line x1="160" y1="30" x2="160" y2="54" stroke="#EC6B9A" strokeWidth="2.5" />
              <polygon points="160,59 155,50 165,50" fill="#EC6B9A" />
              <circle cx="160" cy="19" r="5" fill="#EF4444" />
            </g>
          ))}
        </svg>
      );
  }
}
