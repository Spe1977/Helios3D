# Changelog

All notable changes to **Helios 3D** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **Real J2000 Ephemeris Engine & Astronomical Clock:** Built-in NASA/JPL J2000 & SBDB Keplerian elements with secular rates for all 17 heliocentric bodies, live UTC startup (`Date.now()`), UTC Epoch Picker (`1800–2200`) with historical presets (*J2000*, *2020 Conjunction*, *Halley 1986*, *Halley 2061*), and real eccentricities in True Scale mode.
- **Authentic Planetary & Cometary Dynamics:** Time-coupled axial spin, true synchronous tidal locking (15 bodies including Pluto–Charon), host-equatorial moon orbital planes (`97.77°` Uranus/Miranda), binary Pluto–Charon barycenter, and solar-distance-coupled ion (`+r̂`) & dust (`+r̂ / -v̂`) cometary tail physics.
- **Controlled Catalog Expansion (27 → 32 Natural Bodies):** Added *Makemake*, *4 Vesta*, *Comet 67P/Churyumov–Gerasimenko* (centered bilobed nucleus), *Iapetus* (Cassini Regio dichotomy), and *Titania* with full 32/32 bilingual Study Atlas coverage and 15 3D Quiz missions.
- **Adaptive GLSL Shaders & 3D Polish:** Animated solar photosphere convection + quadratic limb darkening (`high`/`lite` profiles), analytical Saturn ring↔planet shadows (including Cassini Division & Encke gap optical transmission), Earth procedural night-side city lights beyond the solar terminator, distance-adaptive apsis/node billboard badges, and view-angle lateral edge feathering on comet tails.
- **Offline Historic Spacecraft Layer:** Added *Voyager 1*, *Voyager 2*, *New Horizons*, and *Parker Solar Probe* with 3D trajectories, pre-launch date gating, live Sun/Earth telemetry, and clickable historical flyby milestones (`2015-07-14` Pluto, `2019-01-01` Arrokoth, heliopause crossings, and `< 0.05 AU` / `> 190 km/s` Parker Solar Probe perihelion).
- **Live Telemetry & Optional 3D Astronomical Overlays:** Instantaneous Sun/Earth distances, Earth light travel time, *vis-viva* orbital speed, true anomaly, axial north poles, apsides/nodes (`q`, `Q`, `☊`, `☋`), and J2000 polar ecliptic grid (`♈ 0°`).
- Automated clock, camera and trajectory regressions, plus optional Playwright tests for the production PWA.

### Changed
- **Strict TypeScript & Modular Engine Split:** Enabled `"strict": true` in `tsconfig.json` and decomposed 3D scene dynamics, orbit/astro overlays, GLSL shaders, and spacecraft overlays into dedicated modules.

### Fixed
- Cloudflare deployments now target the connected `helios3d` Worker. The npm lockfile pins Wrangler and the build dependencies for local development, CI and Workers Builds.
- The clock now accounts for skipped frames in both directions, excludes time spent in hidden tabs and displays fractional speeds in both languages.
- Spacecraft markers match the telemetry timestamp. Paths follow launch, rewind, flybys and Parker orbit changes. The camera follows the selected probe from launch and returns to the overview before launch.
- Two-finger zoom uses a single input handler. Releasing a pinch no longer selects a body. Keyboard shortcuts respect focused controls, inspector tabs and the iOS installation dialog.
- Selecting a body clears the spacecraft panel, selecting a moon restores its layer, and comparison always shows two distinct bodies. Invalid stored quiz scores reset to zero.
- The PWA uses local fonts and caches each icon once. A failed 3D module download leaves the catalog usable. Cinema mode, the quiz, inspectors and time controls fit smaller screens.

## [1.0.0] - 2026-12-09

### Added
- **Interactive 3D Solar System Engine (Babylon.js 9):** 27 verified celestial bodies (Sun, 8 planets, 12 featured moons, 4 dwarf planets, Arrokoth, and Halley's Comet) with procedural HD textures, Filmic ACES tone mapping, sunlit Rayleigh atmospheric halos, spectral starfield, and GPU-instanced Asteroid & Kuiper Belts.
- **Bilingual Study Atlas (IT / EN):** Detailed NASA/JPL/ESA/IAU scientific profiles for all 27 bodies including origin history, future cosmic fate, interactive concentric internal-layer cutaway diagrams, atmospheric/surface/core breakdowns, and landmark space missions.
- **Interactive Astronomy Toolkit:** Dual Scale switcher (Exploration / True Scale), time controls, "If I Were There" calculator, shaded SVG Side-by-Side Comparison, 12-mission 3D Explorer Quiz, Classroom / LIM Mode, and Cinema / Zen Mode (`H`).
- **Precision Navigation & Mobile Ergonomics:** Multi-body zoom (wheel, trackpad, 2-finger pinch), distance-adaptive camera controls, smooth eccentric-anomaly orbit curves, adaptive near-clip depth precision, hover-synced orbit glow, and responsive bottom-sheet UI on smartphones.
- **Offline-First PWA, GitHub CI & Cloudflare Workers:** Workbox offline caching, compliant PWA icons, Cloudflare Workers Static Assets (`wrangler.jsonc` + `public/_headers`), GitHub Actions CI & Cloudflare deploy workflow, Dependabot, bilingual documentation (`README.md` / `README.it.md`), and 41+ automated unit and repository integrity tests.
