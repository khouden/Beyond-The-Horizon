import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About & Scientific Assumptions",
  description:
    "Learn about the educational mission, respectful evidence-based approach, oblate spheroid geodesy, and local browser-only architecture of Beyond the Horizon.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-20 space-y-16">
      <header className="max-w-3xl space-y-4 border-b border-border pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          About This Exhibition
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight text-foreground">
          Curiosity first. Evidence open to everyone.
        </h1>
        <p className="prose-editorial text-base sm:text-lg text-muted">
          Beyond the Horizon was built as an open digital science museum for
          students, teachers, curious minds, and anyone who has ever wondered
          why a round planet looks flat from where we stand.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-10">
          <section className="space-y-3">
            <h2 className="font-serif text-2xl sm:text-3xl text-foreground">
              Why we built an interactive museum
            </h2>
            <p className="prose-editorial text-sm sm:text-base text-muted">
              Everyday intuition is rational: from a 1.7-meter eye level, the
              ground around you genuinely looks flat. Explaining Earth&apos;s
              shape works best not through slogans or dismissal, but by letting
              visitors change distances, elevations, latitudes, and light rays
              for themselves—and check whether mathematical predictions match
              what anyone can observe outdoors.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl sm:text-3xl text-foreground">
              Earth is an approximate oblate spheroid
            </h2>
            <p className="prose-editorial text-sm sm:text-base text-muted">
              Throughout our simulations we frequently use a mean spherical
              radius of R = 6,371 km (6,371,000 m), because at planetary scale
              Earth&apos;s deviations from a sphere are tiny. In reality,
              Earth&apos;s daily rotation causes a gentle outward bulge at the
              equator: the WGS84 equatorial radius is ~6,378.1 km while the
              polar radius is ~6,356.8 km (a ~0.335% flattening), plus local
              geoid and terrain variations.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl sm:text-3xl text-foreground">
              Key simulation assumptions
            </h2>
            <ul className="space-y-2.5 text-sm text-muted list-disc pl-5 prose-editorial">
              <li>
                <strong className="text-foreground">Local Browser Computation:</strong>{" "}
                All equations run purely in client-side TypeScript in SI units
                (meters, kilograms, seconds, radians) with zero backend calls or
                external API keys.
              </li>
              <li>
                <strong className="text-foreground">Horizon &amp; Refraction:</strong>{" "}
                Experiment 02 defaults to pure straight-line geometry (k = 0)
                with an optional toggle for standard terrestrial refraction (k =
                0.13).
              </li>
              <li>
                <strong className="text-foreground">Astronomical Idealizations:</strong>{" "}
                Day/night solar declination uses a smooth sinusoidal annual
                cycle; star positions use verified J2000 equatorial coordinates.
              </li>
              <li>
                <strong className="text-foreground">Visual Exaggerations:</strong>{" "}
                Whenever diagram proportions are compressed (such as Earth–Moon
                distances in Experiment 04 or vertical curvature in Experiment
                02&apos;s side diagram), the interface labels the exaggeration
                explicitly.
              </li>
            </ul>
          </section>
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-lg border border-border bg-surface p-6 space-y-4">
            <p className="font-mono text-xs uppercase tracking-wider text-primary">
              Assets &amp; Open Standards
            </p>
            <h2 className="font-serif text-2xl text-foreground">
              Credits &amp; Technical Notes
            </h2>
            <dl className="space-y-3 text-xs sm:text-sm">
              <div>
                <dt className="font-semibold text-foreground">
                  Geographical Vector Data
                </dt>
                <dd className="text-muted">
                  Natural Earth 110m landmasses (public domain) bundled locally
                  via <code className="font-mono">world-atlas</code> and{" "}
                  <code className="font-mono">topojson-client</code>.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">
                  3D &amp; 2D Visualization
                </dt>
                <dd className="text-muted">
                  Built with Three.js, React Three Fiber, D3-geo, procedural SVG
                  geometry, and KaTeX mathematics—with 2D fallbacks when WebGL
                  is unavailable.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">
                  Privacy &amp; Offline Support
                </dt>
                <dd className="text-muted">
                  No user accounts, no tracking cookies, no third-party data
                  APIs required for any exhibit.
                </dd>
              </div>
            </dl>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/experiments"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-[#1d4bc0]"
              >
                <span>Open Experiments</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/sources"
                className="inline-flex h-10 items-center rounded-md border border-border px-4 text-xs font-medium text-foreground hover:border-foreground/40"
              >
                Scientific Sources
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
