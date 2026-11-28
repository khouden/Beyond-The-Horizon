import Link from "next/link";
import { EXPERIMENTS } from "@/data/experiments";
import { BrandMark } from "./header";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <BrandMark />
              <span className="font-display text-xl font-bold text-foreground">
                Beyond the Horizon
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted max-w-sm">
              A playful science playground exploring how geometry, shadows,
              stars, and gravity reveal the shape of our planet.
            </p>
            <p className="text-xs leading-relaxed text-muted max-w-sm">
              Simulations run locally in your browser using SI units (mean
              spherical Earth R = 6,371 km; actual Earth is an oblate spheroid).
            </p>
          </div>

          <div className="md:col-span-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted mb-3">
              All 8 Experiments
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {EXPERIMENTS.map((exp) => (
                <li key={exp.slug}>
                  <Link
                    href={`/experiments/${exp.slug}`}
                    className="inline-flex items-center gap-2 py-1 font-medium text-foreground hover:text-primary transition-colors"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: exp.accentColor }}
                      aria-hidden="true"
                    />
                    <span>{exp.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
              Learn More
            </h2>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <Link
                  href="/experiments"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  All Experiments
                </Link>
              </li>
              <li>
                <Link
                  href="/sources"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  Scientific Sources
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  About &amp; How It Works
                </Link>
              </li>
            </ul>
            <p className="pt-2 text-xs text-muted leading-relaxed">
              Map boundaries from Natural Earth (public domain). Zero tracking,
              no accounts, runs offline-first.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Beyond the Horizon — Is Earth really round? Let&apos;s find out.</p>
          <p>Built for curious minds of all ages.</p>
        </div>
      </div>
    </footer>
  );
}
