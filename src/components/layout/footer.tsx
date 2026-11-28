import Link from "next/link";
import { EXPERIMENTS } from "@/data/experiments";
import { BrandMark } from "./header";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <BrandMark />
              <span className="font-serif text-xl text-foreground">
                Beyond the Horizon
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted max-w-sm">
              An interactive digital science exhibition exploring how geometry,
              astronomy, geodesy, and gravity reveal the shape of our planet—an
              approximate oblate spheroid.
            </p>
            <p className="text-xs leading-relaxed text-muted max-w-sm">
              All scientific calculations run locally in your browser using SI
              units. Idealized simulations assume a spherical Earth (R = 6,371
              km) unless noted otherwise.
            </p>
          </div>

          <div className="md:col-span-5">
            <h2 className="text-xs font-mono uppercase tracking-wider text-muted mb-4">
              Exhibits (01–08)
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {EXPERIMENTS.map((exp) => (
                <li key={exp.slug}>
                  <Link
                    href={`/experiments/${exp.slug}`}
                    className="inline-flex items-baseline gap-2 py-1 text-foreground hover:text-primary transition-colors"
                  >
                    <span className="font-mono text-xs text-muted">
                      {exp.number}
                    </span>
                    <span>{exp.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-muted">
              Documentation & Credits
            </h2>
            <ul className="space-y-2 text-sm">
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
                  Scientific Sources & References
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  About & Methodology
                </Link>
              </li>
            </ul>
            <p className="pt-2 text-xs text-muted leading-relaxed">
              Geographical vector boundaries derived from Natural Earth public
              domain data (world-atlas 110m). Planetary textures are rendered
              procedurally from those boundaries in-browser.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Beyond the Horizon — Discover the shape of our world.</p>
          <p>
            Educational scientific simulations · No tracking · Works offline-first
          </p>
        </div>
      </div>
    </footer>
  );
}
