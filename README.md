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

### 27 Verified Celestial Bodies (NASA / JPL / ESA / IAU)
- **1 Star:** Sun (animated photosphere granulation & dual-layer breathing solar corona)
- **8 Major Planets:** Mercury, Venus, Earth (independent swirling cloud deck & sunlit Rayleigh atmosphere), Mars, Jupiter (Great Red Spot & dusty ring), Saturn (C/B/A rings with Cassini & Encke gaps), Uranus (97.8° axial tilt & vertical rings), Neptune
- **12 Featured Moons:** Moon, Phobos, Deimos, Io, Europa, Ganymede, Callisto, Titan, Enceladus, Miranda, Triton (retrograde orbit), Charon — tuned with an order-preserving visual cadence so every moon is serene, watchable, and easy to select
- **4 Dwarf Planets:** Ceres (Main Asteroid Belt), Pluto (Tombaugh Regio heart & inclined eccentric orbit), Haumea (rapidly spinning triaxial ellipsoid with ring), Eris
- **2 Outer Worlds:** Arrokoth (Kuiper Belt bilobed contact binary visited by *New Horizons*) & Halley's Comet (elongated retrograde ellipse & soft-fading anti-solar ion/dust tails)

### Astronomical Study Atlas & Interactive Tools
- **Study Atlas Tab (All 27 Worlds):** Origin & cosmic history, long-term scientific fate, interactive concentric internal-structure cutaway diagram, atmosphere/surface/core breakdown, historic & active space missions, and curated study takeaways verified against NASA/ESA/JPL sources.
- **Dual Scale System:** Instant animated transition between **Exploration** view and **True Scale** proportional planetary diameters.
- **Precision 3D Navigation:** Smooth multi-body zoom (scroll wheel, trackpad pinch, 2-finger mobile touch pinch, and `+`/`-`), distance-adaptive pan/orbit sensitivity, hover-synchronized orbit highlighting, double-click zoom/reset, Cinema/Zen Mode (`H`), and prev/next body stepping.
- **Visual Observatory Layers:** Smooth eccentric-anomaly Keplerian 3D orbits, de-overlapped clickable DOM labels, Main Asteroid Belt & Kuiper Belt (`ThinInstance` GPU instancing), Habitable Zone (*Goldilocks Zone*), and toggleable moons.
- **"If I Were There" Calculator:** Interactive planetary weight, local planetary age, sunlight travel time, and spacecraft / airliner journey calculator.
- **Side-by-Side Comparison:** Shaded proportional SVG diameter comparison and full physical/orbital metric table between any two bodies.
- **3D Explorer Quiz:** 12 bilingual missions answered directly on the 3D Solar System, with local high-score persistence.
- **Bilingual (IT / EN) & Classroom (LIM) Mode:** Instant Italian/English language switch and enlarged high-legibility classroom typography.
- **100% Offline-First PWA:** Procedural HD Canvas textures (zero broken external image URLs), Workbox precaching, compliant icons (`192×192`, `512×512`, maskable, `180×180` Apple touch icon), in-app install prompt, and offline status badge.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Space` | Play / Pause orbital simulation |
| `+` / `-` | Zoom in / Zoom out smoothly |
| `←` `→` `↑` `↓` | Orbit camera gently around active target |
| `[` / `]` | Step to previous / next celestial body |
| `H` | Toggle Cinema / Zen Mode (hide/show HUD) |
| `R` or `0` | Reset to Solar System overview |
| `Esc` | Close active panel or exit Cinema Mode |

---

## Tech Stack & Architecture

- **UI & State:** React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons
- **3D Engine:** Babylon.js 9 (tree-shaken ES modules, Filmic ACES tone mapping, GPU `ThinInstance` starfield & asteroid belts, procedural Canvas textures)
- **Build & PWA:** Vite 8, `vite-plugin-pwa` v2 (Workbox)
- **Testing:** Native Node.js test runner (`node:test` via `tsx`) — 40 unit & integrity tests covering orbital mechanics, dual scale, atlas data benchmarks, camera/zoom math, quiz engine, and PWA/repo integrity

```text
├── .github/                  # CI, Cloudflare Workers deploy workflow, Dependabot, Issue & PR templates
├── public/                   # PWA icons (SVG, PNG 192/512/maskable, Apple touch) & Cloudflare _headers
├── src/
│   ├── components/           # Modular React UI (Viewport, TopBar, Catalog, Inspector, Atlas, Dock, Quiz)
│   ├── data/                 # Verified 27-body dataset, study atlas, quiz missions & IT/EN i18n
│   ├── engine/               # Babylon.js scene controller & procedural HD texture generators
│   ├── types/                # Strict TypeScript domain models
│   └── utils/                # Pure math, camera, atlas, quiz logic + automated unit tests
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
git clone https://github.com/<your-username>/helios-3d.git
cd helios-3d

# 2. Install dependencies
npm install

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

---

## Deploying to Cloudflare Workers

Helios 3D is pre-configured for **Cloudflare Workers Static Assets** via [`wrangler.jsonc`](./wrangler.jsonc) (`assets.directory = "./dist"`, SPA fallback enabled) and [`public/_headers`](./public/_headers) (security headers + optimal PWA service worker caching). Zero environment variables or API keys are required.

### Option 1: Cloudflare Workers Native Git Integration (Recommended)
1. Push this repository to GitHub.
2. In the [Cloudflare Dashboard](https://dash.cloudflare.com/), go to **Workers & Pages → Create → Import a repository** and select your GitHub repo.
3. Confirm the build settings:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Non-production branch deploy command:** `npx wrangler versions upload`
4. Click **Save and Deploy** — Cloudflare automatically builds and deploys on every push using `wrangler.jsonc`.

### Option 2: Local CLI or GitHub Actions
- **Local CLI:** Run `npx wrangler login` once, then `npm run deploy:cf`.
- **GitHub Actions:** Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` under **Settings → Secrets and variables → Actions**, then run **Deploy to Cloudflare Workers** from the **Actions** tab (or uncomment `push` in `.github/workflows/deploy-cloudflare.yml`).

---

## Privacy & Security

- **100% Client-Side & Privacy-First:** Zero analytics, zero hidden telemetry, zero user tracking, and zero external API keys required.
- **Local Persistence Only:** Language preference and local quiz high score are stored strictly in browser `localStorage`.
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
