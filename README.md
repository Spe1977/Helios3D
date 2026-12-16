# Helios 3D — Interactive 3D Solar System Atlas (PWA)

<p align="center">
  <strong>English</strong> | <a href="./README.it.md">Italiano</a>
</p>

<p align="center">
  <img src="./public/icon.svg" alt="Helios 3D Logo" width="88" height="88" />
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-38BDF8.svg" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB.svg" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7-3178C6.svg" />
  <img alt="Babylon.js 9" src="https://img.shields.io/badge/Babylon.js-9-BB464B.svg" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4.svg" />
  <img alt="PWA Ready" src="https://img.shields.io/badge/PWA-Offline_Ready-10B981.svg" />
</p>

**Helios 3D** is an interactive, scientifically verified 3D Solar System observatory and offline-first Progressive Web App (PWA) built with **React**, **TypeScript**, **Tailwind CSS**, and **Babylon.js**. Designed for students, teachers, interactive whiteboards (LIM), and astronomy enthusiasts, it runs smoothly online and offline across desktop, Chromebook, tablet, and mobile browsers with zero backend dependencies or API keys.

---

## Highlights

### 32 Verified Celestial Bodies + 4 Historic Spacecraft (NASA / JPL / ESA / IAU)
- **1 Star:** Sun (animated GLSL photosphere convection, quadratic limb darkening & dual-layer breathing solar corona)
- **8 Major Planets:** Mercury, Venus, Earth (swirling cloud deck, sunlit Rayleigh atmosphere & procedural night-side city lights), Mars, Jupiter (Great Red Spot & dusty ring), Saturn (C/B/A rings with Cassini & Encke gaps plus analytical ring↔planet GLSL shadows), Uranus (97.8° axial tilt & vertical equatorial system), Neptune
- **14 Featured Moons:** Moon, Phobos, Deimos, Io, Europa, Ganymede, Callisto, Titan, Enceladus, Iapetus (two-toned Cassini Regio dichotomy), Miranda, Titania, Triton (retrograde orbit), Charon — with true synchronous tidal locking, host-equatorial orbital planes, Pluto–Charon binary barycenter, and order-preserving visual cadence
- **5 Dwarf Planets:** Ceres, Pluto (Tombaugh Regio & binary barycenter), Haumea (triaxial ellipsoid with ring), Makemake, Eris
- **4 Small Bodies:** 4 Vesta (differentiated protoplanet with *Divalia Fossae* & *Rheasilvia*), Arrokoth (Kuiper Belt contact binary), Halley's Comet & Comet 67P/Churyumov–Gerasimenko (bilobed nucleus, physics-steered anti-solar ion/dust tails with soft lateral edge falloff)
- **4 Historic Offline Spacecraft:** *Voyager 1*, *Voyager 2*, *New Horizons*, and *Parker Solar Probe* — optional 3D trajectories, pre-launch epoch gating, live heliocentric/geocentric telemetry, and clickable historical flyby milestones

### Real J2000 Ephemerides, Study Atlas & Interactive Tools
- **Offline J2000 Physics & Epoch Clock:** 17 heliocentric bodies propagated from built-in NASA/JPL J2000 & SBDB Keplerian elements with secular rates, starting at live UTC time (`Date.now()`) and jumping freely across `1800–2200` UTC or historical presets (*J2000*, *2020 Conjunction*, *Halley 1986*, *Halley 2061*).
- **Live Telemetry & Study Atlas (All 32 Worlds):** Instantaneous Sun/Earth AU & km distances, Earth light time, *vis-viva* orbital speed, true anomaly, interactive concentric internal-structure cutaway diagrams, cosmic origin/fate history, and verified missions.
- **Dual Scale System:** Instant animated transition between **Exploration** view and **True Scale** proportional planetary diameters (plus real eccentricities in True Scale).
- **Precision 3D Navigation & Adaptive Overlays:** Smooth multi-body zoom (wheel, trackpad pinch, 2-finger touch pinch, `+`/`-`), Cinema/Zen Mode (`H`), prev/next body stepping (`[`/`]`), plus toggleable 3D **Axial Poles**, **Apsides (`q`, `Q`) & Orbital Nodes (`☊`, `☋`)** with distance-adaptive badge scaling, **J2000 Ecliptic Grid (`♈ 0°`)**, and **Historic Probes**.
- **"If I Were There" Calculator:** Planetary weight, local age, and real instantaneous Earth–body light time and spacecraft / airliner journey durations.
- **Side-by-side comparison** shows the diameters and orbital data of two distinct bodies. Selecting the second body in the catalog swaps the pair.
- **3D Explorer Quiz:** 15 bilingual missions answered directly on the 3D Solar System, with local high-score persistence.
- **Bilingual (IT / EN) & Classroom (LIM) Mode:** Instant Italian/English language switch and enlarged high-legibility classroom typography.
- **100% Offline-First PWA:** Procedural HD Canvas textures and custom GLSL shaders (zero external HTTP requests or texture URLs), Workbox precaching, compliant icons (`192×192`, `512×512`, maskable, `180×180` Apple touch icon), in-app install prompt, and offline status badge.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Space` | Play or pause the simulation. A focused button keeps its usual action |
| `+` / `-` | Zoom in / Zoom out smoothly |
| `←` `→` `↑` `↓` | Orbit camera gently around active target |
| `←` / `→` or `Home` / `End` on an inspector tab | Select the adjacent tab or jump to the first or last tab |
| `[` / `]` | Step to previous / next celestial body |
| `H` | Toggle Cinema / Zen Mode (hide/show HUD) |
| `R` or `0` | Reset to Solar System overview |
| `Esc` | Close active panel or exit Cinema Mode |

The clock counts elapsed time while the page is visible, including time between rendered frames. It pauses while the tab is hidden. When a selected probe launches, the camera moves in to follow it. Rewinding before launch restores the overview and keeps the mission panel open.

---

## Tech Stack & Architecture

- **UI & State:** React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons
- **3D Engine:** Babylon.js 9 (tree-shaken ES modules, Filmic ACES tone mapping, adaptive GLSL shaders & `MaterialPluginBase` extensions, GPU `ThinInstance` starfield & asteroid belts, procedural Canvas textures)
- **Build & PWA:** Vite 8, `vite-plugin-pwa` v2 (Workbox)
- **Automated tests** use `node:test` with `tsx` for the simulation, Babylon.js scene components, data and repository checks. The optional Playwright suite runs against the production build.

```text
├── .github/                  # CI, Cloudflare Workers deploy workflow, Dependabot, Issue & PR templates
├── public/                   # PWA icons (SVG, PNG 192/512/maskable, Apple touch) & Cloudflare _headers
├── src/
│   ├── components/           # Modular React UI (Viewport, TopBar, Catalog, Inspector, Spacecraft, Atlas, Dock, Quiz)
│   ├── data/                 # Verified 32-body dataset, J2000 ephemerides (17), 4 historic probes, Atlas (32/32), Quiz (15) & IT/EN i18n
│   ├── engine/               # Babylon.js scene controller, dynamics, 3D overlays, GLSL shaders, spacecraft overlay & procedural textures
│   ├── types/                # Strict TypeScript domain models (`strict: true`)
│   └── utils/                # Simulation math, clock and automated tests
├── tests/browser.test.cjs    # Optional Chromium regressions
├── index.html                # SEO, OpenGraph & PWA entry point
├── vite.config.ts            # Vite + Tailwind + VitePWA config
└── wrangler.jsonc            # Cloudflare Workers Static Assets (SPA) config
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 24.0.0` (Node 24 LTS / Node 26 LTS — see `.nvmrc`, matching Cloudflare Workers Builds)
- **npm** `>= 10.0.0`

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/Spe1977/Helios3D.git
cd Helios3D

# 2. Install the versions in package-lock.json
npm ci

# 3. Start the local dev server (http://localhost:3000)
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server on port `3000` |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Run all automated unit & repository integrity tests |
| `npm run build` | Build production bundle + PWA Service Worker into `dist/` |
| `npm run preview` | Preview the production build locally on port `4173` |
| `npm run check` | Run full pre-push verification (`lint` + `test` + `build`) |
| `npm run deploy:cf` | Build and deploy directly to Cloudflare Workers via Wrangler |
| `npm run clean` | Remove generated `dist/` and `dev-dist/` directories |

### Optional browser tests

Run `npm run check` first to refresh `dist/`. The browser tests start a local preview, check offline startup, exercise the clock, touch gestures and keyboard controls, and check layouts in both languages. To run them with Playwright installed separately on Linux or macOS, use the following commands.

```bash
pw_dir="$(mktemp -d)"
npm install --prefix "$pw_dir" playwright
"$pw_dir/node_modules/.bin/playwright" install chromium
NODE_PATH="$pw_dir/node_modules" node --test tests/browser.test.cjs
```

To use an existing Chromium installation, skip the browser download and set `CHROMIUM_PATH` to the executable path for the test command.

---

## Deploying to Cloudflare Workers

Helios 3D serves `./dist` through **Cloudflare Workers Static Assets** with SPA fallback in [`wrangler.jsonc`](./wrangler.jsonc) and caching and security headers in [`public/_headers`](./public/_headers). The connected Worker is named `helios3d`. The npm package is named `helios-3d`.

Use npm and keep `package-lock.json` as the only lockfile. Run `npm ci` with development dependencies to install the pinned Wrangler CLI. To check the build without publishing, run `npm run deploy:cf -- --dry-run`.

### Option 1: Cloudflare Workers Native Git Integration (Recommended)
1. Push this repository to GitHub.
2. In the [Cloudflare Dashboard](https://dash.cloudflare.com/), go to **Workers & Pages → Create → Import a repository** and select your GitHub repo.
3. Check the [Workers Builds settings](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/).
   - Set **Worker name** to `helios3d` for this deployment. For a fork, match the Worker name in `wrangler.jsonc` to the new Worker.
   - Leave **Build command** empty. Wrangler already runs `npm run build` before deployment.
   - Keep **Deploy command** set to `npx wrangler deploy`.
   - To upload a version for a non-production branch, use `npx wrangler versions upload`.
4. Click **Save and Deploy** — Cloudflare automatically builds and deploys on every push using `wrangler.jsonc`.

### Option 2: Local CLI or GitHub Actions
- **Local CLI:** Run `npx wrangler login` once, then `npm run deploy:cf`.
- **GitHub Actions:** Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` under **Settings → Secrets and variables → Actions**, then run **Deploy to Cloudflare Workers** from the **Actions** tab (or uncomment `push` in `.github/workflows/deploy-cloudflare.yml`).

---

## Privacy & Security

- **100% Client-Side & Privacy-First:** Zero analytics, zero hidden telemetry, zero user tracking, and zero external API keys required.
- **Local preferences** include language, classroom mode, visual overlays and the quiz high score. The app saves them in the browser's `localStorage`.
- See [SECURITY.md](./SECURITY.md) for vulnerability reporting guidelines.

---

## Authoritative Scientific Sources

All physical, orbital, structural, and mission data are cross-checked against:
- **NASA Planetary Fact Sheet & Sun Fact Sheet (NSSDCA)**
- **NASA JPL Solar System Dynamics** (Planetary Satellite Physical Parameters & Small-Body Database)
- **ESA Science & Exploration Mission Archives** (*Giotto*, *Cassini-Huygens*, *Mars Express*, *BepiColombo*, *JUICE*)
- **International Astronomical Union (IAU)** Minor Planet Center

---

## Contributing & License

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) and our [Code of Conduct](./CODE_OF_CONDUCT.md) before opening a pull request.

Released under the [MIT License](./LICENSE).
