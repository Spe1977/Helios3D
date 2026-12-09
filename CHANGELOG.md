# Changelog

All notable changes to **Helios 3D** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-09

### Added
- **Interactive 3D Solar System Engine (Babylon.js 9):** 27 verified celestial bodies (Sun, 8 planets, 12 featured moons, 4 dwarf planets, Arrokoth, and Halley's Comet) with procedural HD textures, Filmic ACES tone mapping, sunlit Rayleigh atmospheric halos, spectral starfield, and GPU-instanced Asteroid & Kuiper Belts.
- **Bilingual Study Atlas (IT / EN):** Detailed NASA/JPL/ESA/IAU scientific profiles for all 27 bodies including origin history, future cosmic fate, interactive concentric internal-layer cutaway diagrams, atmospheric/surface/core breakdowns, and landmark space missions.
- **Interactive Astronomy Toolkit:** Dual Scale switcher (Exploration / True Scale), time controls, "If I Were There" calculator, shaded SVG Side-by-Side Comparison, 12-mission 3D Explorer Quiz, Classroom / LIM Mode, and Cinema / Zen Mode (`H`).
- **Precision Navigation & Mobile Ergonomics:** Multi-body zoom (wheel, trackpad, 2-finger pinch), distance-adaptive camera controls, smooth eccentric-anomaly orbit curves, adaptive near-clip depth precision, hover-synced orbit glow, and responsive bottom-sheet UI on smartphones.
- **Offline-First PWA, GitHub CI & Cloudflare Workers:** Workbox offline caching, compliant PWA icons, Cloudflare Workers Static Assets (`wrangler.jsonc` + `public/_headers`), GitHub Actions CI & Cloudflare deploy workflow, Dependabot, bilingual documentation (`README.md` / `README.it.md`), and 41+ automated unit and repository integrity tests.
