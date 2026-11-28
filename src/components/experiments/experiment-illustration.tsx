import React from "react";

interface ExperimentIllustrationProps {
  slug: string;
  className?: string;
}

/**
 * Original minimalist scientific SVG thumbnails for each of the eight exhibits.
 * Each composition reflects the specific geometry or physics of its experiment.
 */
export function ExperimentIllustration({
  slug,
  className = "w-full h-44",
}: ExperimentIllustrationProps) {
  switch (slug) {
    case "earth-scale":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#09131F" />
          <circle cx="160" cy="245" r="165" fill="#2866AD" />
          <circle cx="160" cy="245" r="162" fill="none" stroke="#74A68C" strokeWidth="5" />
          <line x1="20" y1="80" x2="300" y2="80" stroke="#D97745" strokeWidth="1.5" strokeDasharray="5 4" />
          <circle cx="160" cy="80" r="3.5" fill="#E9B949" />
          <line x1="265" y1="80" x2="265" y2="117" stroke="#D97745" strokeWidth="1.5" />
          <text x="272" y="102" fill="#FFFFFF" fontSize="10" fontFamily="var(--font-mono)">h</text>
          <text x="24" y="28" fill="rgba(255,255,255,0.65)" fontSize="10" fontFamily="var(--font-mono)">12,742 km → 5 m</text>
        </svg>
      );

    case "horizon":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#FAFBF8" />
          <path d="M 0 112 Q 150 96 320 144 L 320 180 L 0 180 Z" fill="#2866AD" fillOpacity="0.22" />
          <path d="M 0 112 Q 150 96 320 144" fill="none" stroke="#2866AD" strokeWidth="2.5" />
          <line x1="36" y1="88" x2="298" y2="122" stroke="#D97745" strokeWidth="1.5" strokeDasharray="5 4" />
          <circle cx="36" cy="88" r="3.5" fill="#171C21" />
          <circle cx="142" cy="102" r="4" fill="#245BDB" />
          <line x1="242" y1="125" x2="242" y2="92" stroke="#171C21" strokeWidth="2" />
          <polygon points="242,92 256,108 242,108" fill="#171C21" />
          <rect x="234" y="116" width="16" height="9" fill="none" stroke="#D97745" strokeDasharray="2 2" />
        </svg>
      );

    case "eratosthenes":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#09131F" />
          <circle cx="130" cy="95" r="56" fill="#2866AD" />
          <circle cx="130" cy="95" r="53" fill="none" stroke="#74A68C" strokeWidth="4" />
          {[42, 70, 98, 126].map((y) => (
            <line key={y} x1="175" y1={y} x2="305" y2={y} stroke="#E9B949" strokeWidth="1.4" strokeOpacity="0.75" />
          ))}
          <line x1="130" y1="95" x2="177" y2="65" stroke="rgba(255,255,255,0.55)" strokeDasharray="3 3" />
          <line x1="130" y1="95" x2="186" y2="95" stroke="rgba(255,255,255,0.55)" strokeDasharray="3 3" />
          <line x1="177" y1="65" x2="195" y2="54" stroke="#FFFFFF" strokeWidth="2.5" />
          <line x1="186" y1="95" x2="208" y2="95" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M 150 95 A 20 20 0 0 0 147 84" fill="none" stroke="#D97745" strokeWidth="2" />
          <text x="155" y="88" fill="#D97745" fontSize="10" fontFamily="var(--font-mono)">7.2°</text>
        </svg>
      );

    case "lunar-eclipse":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#09131F" />
          <polygon points="78,64 300,32 300,148 78,116" fill="rgba(160,174,192,0.14)" />
          <polygon points="78,64 300,76 300,104 78,116" fill="rgba(4,8,15,0.75)" stroke="rgba(217,119,69,0.45)" />
          <circle cx="78" cy="90" r="26" fill="#2866AD" stroke="#74A68C" strokeWidth="2" />
          <circle cx="242" cy="90" r="11" fill="#B84A2E" stroke="rgba(255,255,255,0.35)" />
          <circle cx="20" cy="90" r="16" fill="#E9B949" />
        </svg>
      );

    case "day-and-night":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#09131F" />
          <circle cx="160" cy="90" r="56" fill="#2866AD" />
          <path d="M 160 34 A 56 56 0 0 0 160 146 Z" fill="#0D1928" />
          <path d="M 135 65 Q 150 55 170 68 Q 160 90 140 85 Z" fill="#74A68C" />
          <line x1="160" y1="20" x2="160" y2="160" stroke="#E9B949" strokeWidth="1.2" strokeDasharray="3 3" transform="rotate(23.4 160 90)" />
          <line x1="160" y1="34" x2="160" y2="146" stroke="#D97745" strokeWidth="1.8" />
          <circle cx="268" cy="90" r="10" fill="#E9B949" />
        </svg>
      );

    case "stars-and-latitude":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#09131F" />
          <circle cx="160" cy="90" r="64" fill="none" stroke="#D97745" strokeWidth="1.4" />
          <circle cx="160" cy="64" r="24" fill="none" stroke="rgba(110,168,229,0.3)" />
          <circle cx="160" cy="64" r="42" fill="none" stroke="rgba(110,168,229,0.22)" />
          <circle cx="160" cy="64" r="3.5" fill="#E9B949" />
          <polyline points="122,48 136,44 148,52 162,48 175,58" fill="none" stroke="#6ea8e5" strokeWidth="1.2" />
          {[
            [122, 48],
            [136, 44],
            [148, 52],
            [162, 48],
            [175, 58],
            [196, 112],
            [115, 118],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2" fill="#FFFFFF" />
          ))}
        </svg>
      );

    case "flight-routes":
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#0B1726" />
          <line x1="0" y1="90" x2="320" y2="90" stroke="rgba(255,255,255,0.12)" />
          <line x1="160" y1="0" x2="160" y2="180" stroke="rgba(255,255,255,0.12)" />
          <path d="M 54 118 Q 160 22 266 118" fill="none" stroke="#D97745" strokeWidth="2.4" />
          <line x1="54" y1="118" x2="266" y2="118" stroke="#E9B949" strokeWidth="1.5" strokeDasharray="5 4" />
          <circle cx="54" cy="118" r="4.5" fill="#74A68C" />
          <circle cx="266" cy="118" r="4.5" fill="#D97745" />
          <circle cx="160" cy="70" r="4" fill="#E9B949" />
        </svg>
      );

    case "gravity":
    default:
      return (
        <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#09131F" />
          <circle cx="160" cy="90" r="42" fill="#2866AD" stroke="#74A68C" strokeWidth="4" />
          <circle cx="160" cy="90" r="3.5" fill="#E9B949" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 160 90)`}>
              <line x1="160" y1="34" x2="160" y2="56" stroke="#D97745" strokeWidth="1.8" />
              <polygon points="160,60 156.5,53 163.5,53" fill="#D97745" />
              <circle cx="160" cy="24" r="2.5" fill="#FFFFFF" />
            </g>
          ))}
        </svg>
      );
  }
}
