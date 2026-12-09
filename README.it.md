# Helios 3D — Atlante Interattivo 3D del Sistema Solare (PWA)

<p align="center">
  <a href="./README.md">English</a> | <strong>Italiano</strong>
</p>

<p align="center">
  <img src="./public/icon.svg" alt="Logo Helios 3D" width="88" height="88" />
</p>

<p align="center">
  <img alt="Licenza: MIT" src="https://img.shields.io/badge/Licenza-MIT-38BDF8.svg" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB.svg" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7-3178C6.svg" />
  <img alt="Babylon.js 9" src="https://img.shields.io/badge/Babylon.js-9-BB464B.svg" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4.svg" />
  <img alt="PWA Offline" src="https://img.shields.io/badge/PWA-Pronta_Offline-10B981.svg" />
</p>

**Helios 3D** è un osservatorio 3D interattivo del Sistema Solare e una Progressive Web App (PWA) offline-first realizzata con **React**, **TypeScript**, **Tailwind CSS** e **Babylon.js**. Progettata per lo studio, la didattica scolastica, le lavagne interattive multimediali (LIM) e la divulgazione scientifica, funziona in modo fluido online e offline su desktop, Chromebook, tablet e smartphone, senza server esterni né chiavi API.

---

## Funzionalità principali

### 27 Corpi Celesti Verificati (NASA / JPL / ESA / IAU)
- **1 Stella:** Sole (fotosfera granulata animata e doppia corona solare)
- **8 Pianeti principali:** Mercurio, Venere, Terra (strato nuvoloso rotante indipendente e scattering atmosferico di Rayleigh), Marte, Giove (Grande Macchia Rossa e anello di polveri), Saturno (anelli C/B/A con divisione di Cassini ed Encke), Urano (inclinazione assiale di 97,8° e anelli verticali), Nettuno
- **12 Lune protagoniste:** Luna, Fobos, Deimos, Io, Europa, Ganimede, Callisto, Titano, Encelado, Miranda, Tritone (orbita retrograda), Caronte — con cadenza orbitale visiva calibrata per mantenerle sempre osservabili e facilmente selezionabili
- **4 Pianeti nani:** Cerere (Fascia principale), Plutone (cuore di Tombaugh Regio e orbita inclinata), Haumea (ellissoide a rotazione rapida con anello), Eris
- **2 Mondi esterni speciali:** Arrokoth (binario a contatto nella Fascia di Kuiper visitato da *New Horizons*) e Cometa di Halley (orbita retrograda eccentrica e doppia coda ionica/polveri anti-solare sfumata)

### Atlante Astronomico di Studio e Strumenti Interattivi
- **Sezione Atlante per tutti i 27 corpi:** storia della formazione, destino cosmico a lungo termine, sezione interattiva a strati della struttura interna, composizione di atmosfera/superficie/nucleo, missioni spaziali storiche e attive e sintesi di studio verificate su fonti NASA/ESA/JPL.
- **Doppia Scala:** passaggio fluido e animato tra vista **Esplorazione** e **Scala reale** proporzionale ai diametri planetari.
- **Navigazione 3D di precisione:** zoom multi-corpo su qualsiasi pianeta o luna (rotella mouse, trackpad, pinch a 2 dita su smartphone, tasti `+`/`-`), sensibilità adattiva alla distanza, evidenziazione delle orbite al passaggio del cursore, doppio clic per avvicinarsi o ripristinare la vista, **Modalità Cinema** (`H`) e scorrimento rapido tra corpi (`[` / `]`).
- **Livelli visivi:** orbite kepleriane lisce campionate in anomalia eccentrica, etichette anti-sovrapposizione cliccabili, Fascia principale degli Asteroidi e Fascia di Kuiper (instancing GPU `ThinInstance`), Zona Abitabile (*Goldilocks Zone*) e visibilità lune.
- **Calcolatore "Se fossi lì":** peso sul corpo celeste, età locale, tempo di percorrenza della luce solare e durata del viaggio in aereo o sonda spaziale.
- **Confronto affiancato:** grafico SVG proporzionale ombreggiato e tabella comparativa completa tra due corpi celesti qualsiasi.
- **Quiz Esploratore 3D:** 12 missioni bilingui da risolvere cliccando direttamente sui corpi nel modello 3D, con salvataggio locale del record.
- **Bilingue (IT / EN) e Modalità LIM:** cambio lingua istantaneo Italiano/Inglese e tipografia potenziata per schermi d'aula.
- **PWA 100% Offline-First:** texture HD procedurali generate su Canvas (nessuna dipendenza da URL esterni fragili), Service Worker Workbox, icone conformi (`192×192`, `512×512`, maskable, `180×180` iOS), prompt di installazione integrato e indicatore offline.

---

## Scorciatoie da tastiera

| Scorciatoia | Azione |
| :--- | :--- |
| `Spazio` | Avvia / Metti in pausa la simulazione |
| `+` / `-` | Avvicina / Allontana lo zoom |
| `←` `→` `↑` `↓` | Ruota dolcemente la telecamera intorno al bersaglio |
| `[` / `]` | Passa al corpo celeste precedente / successivo |
| `H` | Attiva / Disattiva la Modalità Cinema (nascondi interfaccia) |
| `R` oppure `0` | Ripristina la vista panoramica del Sistema Solare |
| `Esc` | Chiudi pannello attivo o esci dalla Modalità Cinema |

---

## Stack Tecnologico e Architettura

- **Interfaccia e Stato:** React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons
- **Motore 3D:** Babylon.js 9 (moduli ES tree-shaken, tone mapping filmico ACES, stelle e fasce asteroidali via GPU `ThinInstance`, texture procedurali HD)
- **Build e PWA:** Vite 8, `vite-plugin-pwa` v2 (Workbox)
- **Test automatici:** Runner nativo Node.js (`node:test` con `tsx`) — oltre 40 test automatici su meccanica orbitale, doppia scala, veridicità dati Atlante, matematica camera/zoom, motore quiz e integrità PWA/repository

```text
├── .github/                  # Workflow CI, deploy Cloudflare Workers, Dependabot e template Issue/PR
├── public/                   # Icone PWA (SVG, PNG 192/512/maskable, Apple touch) e _headers Cloudflare
├── src/
│   ├── components/           # Componenti React modulari (Viewport, TopBar, Catalog, Inspector, Atlas, Dock, Quiz)
│   ├── data/                 # Catalogo verificato dei 27 corpi, Atlante di studio, Quiz e i18n IT/EN
│   ├── engine/               # Controller scena Babylon.js e generatori procedurali di texture HD
│   ├── types/                # Modelli di dominio TypeScript rigorosi
│   └── utils/                # Matematica orbitale, camera, helper Atlante, Quiz e suite di test
├── index.html                # Entry point HTML con metadati SEO, OpenGraph e PWA
├── vite.config.ts            # Configurazione Vite + Tailwind + VitePWA
└── wrangler.jsonc            # Configurazione Cloudflare Workers Static Assets (SPA)
```

---

## Avvio Locale

### Prerequisiti
- **Node.js** `>= 24.0.0` (Node 24 LTS / Node 26 LTS — vedi `.nvmrc`, allineato a Cloudflare Workers Builds)
- **npm** `>= 10.0.0`

### Installazione e sviluppo

```bash
# 1. Clona il repository
git clone https://github.com/<tuo-username>/helios-3d.git
cd helios-3d

# 2. Installa le dipendenze
npm install

# 3. Avvia il server di sviluppo locale (http://localhost:3000)
npm run dev
```

### Script disponibili

| Comando | Descrizione |
| :--- | :--- |
| `npm run dev` | Avvia il server di sviluppo Vite sulla porta `3000` |
| `npm run lint` | Esegue il controllo rigoroso dei tipi TypeScript (`tsc --noEmit`) |
| `npm test` | Esegue tutta la suite di test automatici |
| `npm run build` | Genera la build di produzione + Service Worker PWA in `dist/` |
| `npm run preview` | Mostra l'anteprima locale della build di produzione su porta `4173` |
| `npm run check` | Verifica completa pre-push (`lint` + `test` + `build`) |
| `npm run deploy:cf` | Compila e pubblica direttamente su Cloudflare Workers tramite Wrangler |
| `npm run clean` | Rimuove le cartelle generate `dist/` e `dev-dist/` |

---

## Pubblicazione su Cloudflare Workers

Helios 3D è preconfigurata per **Cloudflare Workers Static Assets** tramite [`wrangler.jsonc`](./wrangler.jsonc) (`assets.directory = "./dist"`, gestione SPA nativa) e [`public/_headers`](./public/_headers) (header di sicurezza e caching PWA ottimale). Non è richiesta alcuna variabile d'ambiente né chiave API.

### Opzione 1: Integrazione Git nativa di Cloudflare Workers (Consigliata)
1. Carica questo repository su GitHub.
2. Nella [Dashboard di Cloudflare](https://dash.cloudflare.com/), vai su **Workers & Pages → Create → Import a repository** e seleziona il tuo repository GitHub.
3. Verifica i comandi di build:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Non-production branch deploy command:** `npx wrangler versions upload`
4. Clicca **Save and Deploy** — Cloudflare eseguirà automaticamente build e deploy a ogni push leggendo `wrangler.jsonc`.

### Opzione 2: CLI locale o GitHub Actions
- **CLI locale:** Esegui `npx wrangler login` una sola volta, poi `npm run deploy:cf`.
- **GitHub Actions:** Aggiungi i segreti `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` in **Settings → Secrets and variables → Actions**, quindi avvia **Deploy to Cloudflare Workers** dalla scheda **Actions** (oppure decommenta `push` in `.github/workflows/deploy-cloudflare.yml`).

---

## Privacy e Sicurezza

- **100% Client-Side e Privacy-First:** nessuna telemetria nascosta, nessun tracciamento utenti e nessuna chiave API esterna richiesta.
- **Persistenza solo locale:** la preferenza lingua e il punteggio migliore del quiz vengono salvati esclusivamente nel `localStorage` del browser.
- Consulta [SECURITY.md](./SECURITY.md) per la politica di segnalazione delle vulnerabilità.

---

## Fonti Scientifiche Autorevoli

Tutti i parametri fisici, orbitali, strutturali e storici delle missioni sono verificati su:
- **NASA Planetary Fact Sheet & Sun Fact Sheet (NSSDCA)**
- **NASA JPL Solar System Dynamics** (Planetary Satellite Physical Parameters & Small-Body Database)
- **ESA Science & Exploration Mission Archives** (*Giotto*, *Cassini-Huygens*, *Mars Express*, *BepiColombo*, *JUICE*)
- **International Astronomical Union (IAU)** Minor Planet Center

---

## Contribuire e Licenza

I contributi sono benvenuti! Leggi [CONTRIBUTING.md](./CONTRIBUTING.md) e il [Codice di Condotta](./CODE_OF_CONDUCT.md) prima di aprire una Pull Request.

Distribuito con [Licenza MIT](./LICENSE).
