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

### 32 Corpi Celesti Verificati + 4 Sonde Storiche (NASA / JPL / ESA / IAU)
- **1 Stella:** Sole (convezione fotosferica animata in shader GLSL, oscuramento al bordo quadratica e doppia corona solare)
- **8 Pianeti principali:** Mercurio, Venere, Terra (strato nuvoloso rotante indipendente, scattering atmosferico di Rayleigh e luci urbane procedurali sul lato notturno), Marte, Giove (Grande Macchia Rossa e anello di polveri), Saturno (anelli C/B/A con divisione di Cassini ed Encke più ombre analitiche GLSL pianeta↔anelli), Urano (inclinazione assiale di 97,8° e sistema equatoriale verticale), Nettuno
- **14 Lune protagoniste:** Luna, Fobos, Deimos, Io, Europa, Ganimede, Callisto, Titano, Encelado, Giapeto (dicotomia bicolore di Cassini Regio), Miranda, Titania, Tritone (orbita retrograda), Caronte — con blocco mareale sincrono reale, piani orbitali equatoriali, baricentro binario Plutone–Caronte e cadenza visiva ordinata e selezionabile
- **5 Pianeti nani:** Cerere, Plutone (Tombaugh Regio e baricentro binario), Haumea (ellissoide triassiale con anello), Makemake, Eris
- **4 Corpi minori:** 4 Vesta (protopianeta differenziato con *Divalia Fossae* e *Rheasilvia*), Arrokoth (binario a contatto della Fascia di Kuiper), Cometa di Halley e Cometa 67P/Churyumov–Gerasimenko (nucleo bilobato, doppia coda ionica/polveri anti-solare con sfumatura radiale morbida ai bordi)
- **4 Sonde spaziali storiche offline-first:** *Voyager 1*, *Voyager 2*, *New Horizons* e *Parker Solar Probe* — traiettorie 3D opzionali, visibilità vincolata alla data di lancio, telemetria istantanea Sole/Terra e traguardi storici cliccabili

### Effemeridi Reali J2000, Atlante Astronomico e Strumenti Interattivi
- **Motore Fisico J2000 & Orologio Astronomico:** 17 corpi eliocentri propagati da elementi kepleriani NASA/JPL J2000 e SBDB con tassi secolari; avvio alla data e ora UTC corrente (`Date.now()`) e salto istantaneo tra il `1800` e il `2200` o verso epoche storiche (*J2000*, *Congiunzione 2020*, *Halley 1986*, *Halley 2061*).
- **Telemetria Live & Atlante (tutti i 32 corpi):** distanze istantanee da Sole e Terra in UA e M km, tempo-luce dalla Terra, velocità orbitale *vis-viva*, anomalia vera, sezione interattiva a strati della struttura interna, storia/destino cosmico e missioni verificate.
- **Doppia Scala:** passaggio fluido e animato tra vista **Esplorazione** e **Scala reale** proporzionale ai diametri planetari (con eccentricità reali in Scala reale).
- **Navigazione 3D di precisione & Overlay adattivi:** zoom multi-corpo (rotella, trackpad, pinch a 2 dita su smartphone, `+`/`-`), **Modalità Cinema** (`H`), scorrimento rapido (`[`/`]`) e livelli opzionali per **Assi polari**, **Apsidi (`q`, `Q`) e nodi (`☊`, `☋`)** con scaling adattivo alla distanza camera, **Griglia eclittica J2000 (`♈ 0°`)** e **Sonde storiche**.
- **Calcolatore "Se fossi lì":** peso sul corpo celeste, età locale e tempo-luce/durata viaggio reale alla data simulata tra la Terra e il corpo scelto.
- **Confronto affiancato** con diametri e dati orbitali di due corpi distinti. Selezionando il secondo corpo dal catalogo si inverte la coppia.
- **Quiz Esploratore 3D:** 15 missioni bilingui da risolvere cliccando direttamente sui corpi nel modello 3D, con salvataggio locale del record.
- **Bilingue (IT / EN) e Modalità LIM:** cambio lingua istantaneo Italiano/Inglese e tipografia potenziata per schermi d'aula.
- **PWA 100% Offline-First:** texture HD procedurali su Canvas e shader GLSL custom (zero richieste HTTP esterne o URL remoti), Service Worker Workbox, icone conformi (`192×192`, `512×512`, maskable, `180×180` iOS), prompt di installazione integrato e indicatore offline.

---

## Scorciatoie da tastiera

| Scorciatoia | Azione |
| :--- | :--- |
| `Spazio` | Avvia o mette in pausa la simulazione. Se un pulsante ha il focus, lo attiva |
| `+` / `-` | Avvicina / Allontana lo zoom |
| `←` `→` `↑` `↓` | Ruota dolcemente la telecamera intorno al bersaglio |
| `←` / `→` o `Home` / `Fine` sulla linguetta di una scheda | Passa alla scheda adiacente o vai alla prima o all’ultima |
| `[` / `]` | Passa al corpo celeste precedente / successivo |
| `H` | Attiva / Disattiva la Modalità Cinema (nascondi interfaccia) |
| `R` oppure `0` | Ripristina la vista panoramica del Sistema Solare |
| `Esc` | Chiudi pannello attivo o esci dalla Modalità Cinema |

L’orologio conta il tempo trascorso con la pagina visibile, compresi gli intervalli tra fotogrammi. Si ferma quando la scheda del browser è nascosta. Al lancio della sonda selezionata la telecamera si avvicina per seguirla. Riavvolgendo prima del lancio, si torna alla panoramica con la scheda della missione ancora aperta.

---

## Stack Tecnologico e Architettura

- **Interfaccia e Stato:** React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons
- **Motore 3D:** Babylon.js 9 (moduli ES tree-shaken, tone mapping filmico ACES, shader GLSL adattivi e `MaterialPluginBase`, stelle e fasce asteroidali via GPU `ThinInstance`, texture procedurali HD)
- **Build e PWA:** Vite 8, `vite-plugin-pwa` v2 (Workbox)
- **Test automatici** con `node:test` e `tsx` per simulazione, componenti della scena Babylon.js, dati e integrità del repository. La suite facoltativa Playwright verifica la build di produzione.

```text
├── .github/                  # Workflow CI, deploy Cloudflare Workers, Dependabot e template Issue/PR
├── public/                   # Icone PWA (SVG, PNG 192/512/maskable, Apple touch) e _headers Cloudflare
├── src/
│   ├── components/           # Componenti React modulari (Viewport, TopBar, Catalog, Inspector, Spacecraft, Atlas, Dock, Quiz)
│   ├── data/                 # Catalogo verificato dei 32 corpi, effemeridi J2000 (17), 4 sonde storiche, Atlante (32/32), Quiz (15) e i18n IT/EN
│   ├── engine/               # Controller scena Babylon.js, dinamica, overlay 3D, shader GLSL, overlay sonde e texture procedurali
│   ├── types/                # Modelli di dominio TypeScript rigorosi (`strict: true`)
│   └── utils/                # Calcoli della simulazione, orologio e test automatici
├── tests/browser.test.cjs    # Test facoltativi di regressione in Chromium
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
git clone https://github.com/Spe1977/Helios3D.git
cd Helios3D

# 2. Installa le versioni indicate in package-lock.json
npm ci

# 3. Avvia il server di sviluppo locale (http://localhost:3000)
npm run dev
```

### Script disponibili

| Comando | Descrizione |
| :--- | :--- |
| `npm run dev` | Avvia il server di sviluppo Vite sulla porta `3000` |
| `npm run lint` | Esegue il controllo rigoroso dei tipi TypeScript (`tsc --noEmit`) |
| `npm test` | Esegue i test unitari e di integrità del repository |
| `npm run build` | Genera la build di produzione + Service Worker PWA in `dist/` |
| `npm run preview` | Mostra l'anteprima locale della build di produzione su porta `4173` |
| `npm run check` | Verifica completa pre-push (`lint` + `test` + `build`) |
| `npm run deploy:cf` | Compila e pubblica direttamente su Cloudflare Workers tramite Wrangler |
| `npm run clean` | Rimuove le cartelle generate `dist/` e `dev-dist/` |

### Test facoltativi nel browser

Esegui prima `npm run check` per aggiornare `dist/`. I test avviano un’anteprima locale e verificano l’avvio offline, l’orologio, i gesti touch, la tastiera e la disposizione dei controlli in entrambe le lingue. Su Linux o macOS puoi installare Playwright in una cartella separata ed eseguire le prove con questi comandi.

```bash
pw_dir="$(mktemp -d)"
npm install --prefix "$pw_dir" playwright
"$pw_dir/node_modules/.bin/playwright" install chromium
NODE_PATH="$pw_dir/node_modules" node --test tests/browser.test.cjs
```

Se hai già Chromium, salta il download del browser e imposta `CHROMIUM_PATH` con il percorso dell’eseguibile per il comando di test.

---

## Pubblicazione su Cloudflare Workers

Helios 3D pubblica `./dist` con **Cloudflare Workers Static Assets**. [`wrangler.jsonc`](./wrangler.jsonc) configura la gestione SPA e [`public/_headers`](./public/_headers) definisce gli header di sicurezza e cache. Il Worker collegato si chiama `helios3d`. Il pacchetto npm si chiama `helios-3d`.

Usa npm e mantieni `package-lock.json` come unico lockfile. Esegui `npm ci` includendo le dipendenze di sviluppo per installare la versione di Wrangler fissata nel progetto. Per verificare la build senza pubblicare, esegui `npm run deploy:cf -- --dry-run`.

### Opzione 1: Integrazione Git nativa di Cloudflare Workers (Consigliata)
1. Carica questo repository su GitHub.
2. Nella [Dashboard di Cloudflare](https://dash.cloudflare.com/), vai su **Workers & Pages → Create → Import a repository** e seleziona il tuo repository GitHub.
3. Verifica le [impostazioni di Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/).
   - Imposta **Worker name** su `helios3d` per questa pubblicazione. Se usi un fork, adegua il nome in `wrangler.jsonc` al nuovo Worker.
   - Lascia vuoto **Build command**. Wrangler esegue già `npm run build` prima della pubblicazione.
   - Mantieni `npx wrangler deploy` in **Deploy command**.
   - Per caricare una versione da un ramo diverso da quello di produzione, usa `npx wrangler versions upload`.
4. Clicca **Save and Deploy** — Cloudflare eseguirà automaticamente build e deploy a ogni push leggendo `wrangler.jsonc`.

### Opzione 2: CLI locale o GitHub Actions
- **CLI locale:** Esegui `npx wrangler login` una sola volta, poi `npm run deploy:cf`.
- **GitHub Actions:** Aggiungi i segreti `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` in **Settings → Secrets and variables → Actions**, quindi avvia **Deploy to Cloudflare Workers** dalla scheda **Actions** (oppure decommenta `push` in `.github/workflows/deploy-cloudflare.yml`).

---

## Privacy e Sicurezza

- **100% Client-Side e Privacy-First:** nessuna telemetria nascosta, nessun tracciamento utenti e nessuna chiave API esterna richiesta.
- **Preferenze locali** per lingua, modalità LIM, livelli visivi e record del quiz, salvate nel `localStorage` del browser.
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
