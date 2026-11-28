# Beyond the Horizon

> **Discover the shape of our world.**

An interactive digital science museum built with Next.js App Router, TypeScript, Tailwind CSS, Three.js / React Three Fiber, D3.js, KaTeX, and SVG simulations. All scientific calculations run locally in the browser in SI units with zero backend or paid APIs required.

## Interactive Exhibits

1. **Why does Earth look flat?** (`/experiments/earth-scale`) — Continuous logarithmic zoom from 14,000 km down to 5 m with numerically stable tangent-drop and chord-sagitta calculations.
2. **Ships beyond the horizon** (`/experiments/horizon`) — Synchronized side-view ray diagram and telescope perspective demonstrating geometric bottom-up occlusion.
3. **Measuring Earth with shadows** (`/experiments/eratosthenes`) — Historical Alexandria–Syene, idealized meridian, and custom user-measurement shadow calculator.
4. **Earth's shadow on the Moon** (`/experiments/lunar-eclipse`) — Interactive 3D Sun–Earth–Moon alignment, 2D umbra/penumbra cross-section, and Sphere vs. Flat Disk shadow comparison.
5. **Day, night and time zones** (`/experiments/day-and-night`) — Sunlit 3D globe and 2D world map comparing solar elevation, terminators, local solar time, and IANA civil time zones.
6. **Stars and latitude** (`/experiments/stars-and-latitude`) — Tilted observer horizon and real J2000 sky dome showing celestial pole altitude and diurnal star trails.
7. **Flight routes and circumnavigation** (`/experiments/flight-routes`) — Synchronized 3D globe and multi-projection D3 map comparing great circles, rhumb lines, and a calibrated North-Pole flat-disk hypothesis.
8. **Gravity and the meaning of down** (`/experiments/gravity`) — Radial inverse-square gravity vectors, center-directed free-fall simulation, and global vs. local ground frame rotation.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Testing & Verification

```bash
# Unit & component tests (Vitest + React Testing Library)
npm test

# End-to-end tests (Playwright)
npm run test:e2e

# Production build
npm run build
```

## Architecture & Scientific Assumptions

- **Shared SI Science Engine** (`src/lib/science/`): Pure TypeScript functions for spherical geometry, horizon occlusion, astronomy, geodesy, and gravity (`R = 6,371,000 m` mean spherical approximation; Earth's actual shape is an oblate spheroid flattened by ~0.335%).
- **Local Geographical Data** (`src/lib/geography/world-data.ts`): Uses Natural Earth 110m public-domain vector data (`world-atlas`) both for D3 2D projections and for procedurally rendered Three.js Earth textures so continents align accurately with latitude/longitude.
- **Accessibility & Fallbacks**: Supports `prefers-reduced-motion`, keyboard navigation, accessible controls, and automatic 2D orthographic SVG fallbacks when WebGL is unavailable.

## Deployment

### Docker / Coolify / VPS

```bash
docker build -t beyond-the-horizon .
docker run -p 3000:3000 beyond-the-horizon
```

`Dockerfile` enables `NEXT_OUTPUT_STANDALONE=true` for minimal standalone production images.

### Vercel / Standard Next.js Server

Deploy directly with zero required environment variables (`npm run build` followed by `npm start`).
