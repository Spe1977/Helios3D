# Piano di Implementazione (Ciclo 1): Helios 3D — Motore Fisico ed Effemeridi Reali

## Panoramica
Trasformare Helios 3D in un planetario astronomico offline-first fedele per appassionati, capace di mostrare il Sistema Solare reale alla data e ora UTC corrente o a qualsiasi epoca storica/futura (1900–2100+), con dinamica kepleriana J2000 reale, rotazione e blocco mareale (*tidal locking*), piani orbitali equatoriali delle lune, baricentro binario Plutone–Caronte, fisica delle code cometarie, telemetria istantanea e overlay astronomici opzionali, mantenendo fluidità adattiva su desktop, mobile e WebGL software.

## Decisioni Confermate dall'Utente
1. **Epoca iniziale all'avvio:** data e ora reale UTC corrente (`Date.now()`).
2. **Eccentricità in doppia scala:** mantenere in modalità `exploration` il tetto visivo (`0.78` per Cometa di Halley, `0.48` per gli altri corpi) per pulizia e leggibilità della scena, usando invece l'eccentricità reale in modalità `proportional` (Scala reale) e in tutta la telemetria fisica.
3. **Strategia prestazioni:** profilo adattivo — alta fedeltà (overlay avanzati e texture/aggiornamenti completi) su desktop hardware e fallback leggero automatico su mobile/WebGL software.
4. **Metodo di consegna:** step incrementali verificati per fasi con checklist e checkpoint espliciti.

## Decisioni Architetturali
- **Doppia rappresentazione sincronizzata (Fisica reale + Scala visiva):** ogni corpo calcola il vettore di stato fisico 3D reale (`r` in UA, `v` in km/s) da elementi kepleriani JPL J2000 + tassi secolari alla data giuliana `JD` corrente; gli angoli orbitali reali (`Ω`, `ω`, `i`, `ν`) guidano anche le orbite 3D nelle scale leggibili (`exploration` / `proportional`).
- **100% Offline-First & Zero API esterne:** tabelle J2000 integrate in TypeScript (~2 KB), zero dipendenze di rete o chiamate HTTP a NASA Horizons.
- **Modularità del controller 3D:** prima di estendere la fisica e gli overlay, estrarre dinamica e costruzione orbite/fasce da `src/engine/solarSystemScene.ts` in moduli dedicati (`src/engine/bodyDynamics.ts`, `src/engine/orbitOverlays.ts`) per preservare manutenibilità e chiarezza.

---

## Lista dei Task

### Fase 0 — Fondamenta & Pulizia Mirata

#### Task 1: Estrazione moduli di dinamica e overlay da `solarSystemScene.ts`
**Descrizione:** Estrarre `BodyNodeEntry`, scaling dei corpi, step di simulazione orbitale/rotazionale e costruzione/stiling di orbite, fasce asteroidali e zona abitabile da `src/engine/solarSystemScene.ts` in `src/engine/bodyDynamics.ts` e `src/engine/orbitOverlays.ts`, senza modificare alcun comportamento esistente.
- **Criteri di accettazione:**
  - `src/engine/bodyDynamics.ts` e `src/engine/orbitOverlays.ts` incapsulano rispettivamente lo step dinamico e la gestione degli overlay geometrici.
  - `src/engine/solarSystemScene.ts` delega in modo pulito mantenendo invariate le API pubbliche (`SceneControllerCallbacks`, `SceneSimulationConfig`, `SolarSystemSceneController`).
  - Zero `any`, zero `TODO`/`FIXME`, nessuna allocazione per-frame aggiuntiva.
- **Verifica:** `./node_modules/.bin/tsc --noEmit`, `./node_modules/.bin/tsx --test src/utils/*.test.ts`, `./node_modules/.bin/vite build`.
- **Dipendenze:** Nessuna.
- **File coinvolti:** `src/engine/bodyDynamics.ts`, `src/engine/orbitOverlays.ts`, `src/engine/solarSystemScene.ts`.
- **Dimensione stimata:** Medium (3 file).

#### Task 2: Igiene tecnica di base (`tsconfig.json`, `metadata.json`, `vite.config.ts`)
**Descrizione:** Abilitare `"strict": true` in `tsconfig.json` risolvendo eventuali errori di tipo, rimuovere la capability inutilizzata `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` da `metadata.json` e rimuovere il plugin morto `copy-unbundled-src-assets` (e l'import `fs` inutilizzato) da `vite.config.ts`.
- **Criteri di accettazione:**
  - `tsconfig.json` ha `"strict": true` e compila con zero errori.
  - `metadata.json` conserva nome, descrizione e `requestFramePermissions: []` senza capability server-side inutilizzate.
  - `vite.config.ts` produce un bundle produzione + Service Worker Workbox valido senza il plugin morto su `src/assets`.
- **Verifica:** `./node_modules/.bin/tsc --noEmit`, `./node_modules/.bin/tsx --test src/utils/*.test.ts`, `./node_modules/.bin/vite build`.
- **Dipendenze:** Task 1.
- **File coinvolti:** `tsconfig.json`, `metadata.json`, `vite.config.ts`.
- **Dimensione stimata:** Small (3 file).

#### Checkpoint 0 — Fondamenta
- `tsc --noEmit` con `"strict": true` passa con 0 errori.
- Tutti i 41 test automatici in `src/utils/*.test.ts` passano.
- `vite build` genera correttamente `dist/` e il Service Worker PWA.
- Pausa per conferma utente prima di avviare la Fase 1.

---

### Fase 1 — Effemeridi Reali J2000 & Orologio Astronomico

#### Task 3: Motore Effemeridi J2000 + Vettore di Stato Fisico (`r`, `v`)
**Descrizione:** Creare `src/data/ephemerisJ2000.ts` e `src/utils/ephemerisMath.ts` con elementi kepleriani NASA/JPL J2000 (`a, e, i, Ω, ω, M₀` e tassi secolari) per gli 8 pianeti, i 4 pianeti nani, Arrokoth e Cometa di Halley; conversione `Date UTC ↔ Julian Date (JD)`; calcolo posizione eliocentrica 3D reale (UA), anomalia vera e velocità orbitale istantanea (km/s) tramite equazione *vis-viva*.
- **Criteri di accettazione:**
  - Funzioni pure e testate per conversione `JD`, propagazione elementi secolari, matrice di rotazione orbitale (`Ω`, `i`, `ω`) e velocità *vis-viva*.
  - Test unitari verificano longitudini/distanze reali rispetto a benchmark noti (epoca J2000, Grande Congiunzione Giove–Saturno 21 dic 2020, perielio Halley 1986 e 2061, opposizione di Marte).
- **Verifica:** `./node_modules/.bin/tsc --noEmit` e `./node_modules/.bin/tsx --test src/utils/*.test.ts`.
- **Dipendenze:** Checkpoint 0.
- **File coinvolti:** `src/data/ephemerisJ2000.ts`, `src/utils/ephemerisMath.ts`, `src/utils/ephemerisMath.test.ts`.
- **Dimensione stimata:** Medium (3 file).

#### Task 4: Integrazione Effemeridi in Scena + Selettore Data/Epoche (Avvio = Oggi UTC)
**Descrizione:** Collegare `src/utils/astronomyMath.ts`, `src/engine/orbitOverlays.ts` e `src/App.tsx` alle effemeridi reali (`Ω`, `ω`, `i`, `M(JD)`), eliminando l'euristica `omega = initialPhaseRad * 0.7`, impostando la data e ora reale corrente UTC all'avvio e mantenendo il tetto eccentricità visivo in `exploration` mentre `proportional` usa l'eccentricità reale. Aggiungere in `src/components/SimulationDock.tsx` un popover compatto con selettore data UTC, pulsante "Oggi (Live)" e preset astronomici (*J2000*, *Congiunzione 2020*, *Halley 1986*, *Halley 2061*).
- **Criteri di accettazione:**
  - All'avvio l'app si apre sulla data/ora UTC corrente.
  - Il cambio data aggiorna istantaneamente posizioni, orbite e data formattata; i test di periodicità e non-collisione restano verdi in entrambe le scale.
- **Verifica:** `./node_modules/.bin/tsc --noEmit`, `./node_modules/.bin/tsx --test src/utils/*.test.ts`, `./node_modules/.bin/vite build`.
- **Dipendenze:** Task 3.
- **File coinvolti:** `src/utils/astronomyMath.ts`, `src/App.tsx`, `src/components/SimulationDock.tsx`, `src/data/i18n.ts`, `src/utils/astronomyMath.test.ts`.
- **Dimensione stimata:** Medium (5 file).

#### Checkpoint 1 — Effemeridi Reali
- `tsc`, suite test ampliata (effemeridi + astronomia + integrità) e `vite build` verdi.
- Verifica posizioni planetarie su date storiche note.

---

### Fase 2 — Dinamica Fisica Fedele

#### Task 5: Rotazione Assiale Coerente col Tempo & Tidal Locking Reale
**Descrizione:** Collegare la rotazione assiale in `src/engine/bodyDynamics.ts` a `isPlaying`, `timeScaleDaysPerSec` e `timeDirection` (in pausa si ferma, in rewind si inverte); introdurre `tidallyLocked` in `src/types/astronomy.ts` e `src/data/solarSystemData.ts` così che lune sincrone (inclusi Luna, lune galileiane, Titano, Encelado, Tritone, Caronte) e Plutone mantengano il blocco mareale reale verso il proprio partner/ospite.
- **Criteri di accettazione:**
  - In pausa (`isPlaying = false`) lo spin si ferma; con `timeDirection = -1` lo spin si inverte.
  - I corpi `tidallyLocked` mantengono la faccia orientata verso il corpo ospite su tutta l'orbita.
- **Verifica:** test unitari dedicati su rotazione e blocco mareale + `tsc --noEmit` + `vite build`.
- **Dipendenze:** Task 4.
- **File coinvolti:** `src/types/astronomy.ts`, `src/data/solarSystemData.ts`, `src/engine/bodyDynamics.ts`, `src/utils/astronomyMath.test.ts`.
- **Dimensione stimata:** Medium (4 file).

#### Task 6: Piani Orbitali Equatoriali delle Lune & Baricentro Plutone–Caronte
**Descrizione:** Distinguere il sistema di riferimento orbitale lunare (`equatorial` rispetto all'inclinazione assiale del pianeta ospite vs `ecliptic` per la Luna terrestre e moto retrogrado per Tritone); introdurre un nodo baricentrico per il sistema binario **Plutone–Caronte** in modo che entrambi orbitino su lati opposti attorno al baricentro comune secondo il rapporto di massa reale (~10,9% / ~89,1%).
- **Criteri di accettazione:**
  - Miranda orbita sul piano equatoriale inclinato di Urano (`97.8°`), allineata agli anelli; le lune di Giove e Saturno seguono l'inclinazione equatoriale dei rispettivi ospiti.
  - Plutone e Caronte ruotano su lati opposti rispetto al baricentro comune esterno a Plutone senza collisioni in nessuna scala.
- **Verifica:** test geometrici dedicati + suite completa + `vite build`.
- **Dipendenze:** Task 5.
- **File coinvolti:** `src/types/astronomy.ts`, `src/data/solarSystemData.ts`, `src/engine/solarSystemScene.ts`, `src/engine/bodyDynamics.ts`, `src/engine/orbitOverlays.ts`, `src/utils/astronomyMath.test.ts`.
- **Dimensione stimata:** Medium (5–6 file, estraendo helper dedicato se necessario).

#### Task 7: Fisica Realistica delle Code della Cometa di Halley
**Descrizione:** Orientare la coda ionica lungo il versore anti-solare $\hat{r}$ e la coda di polveri lungo la combinazione fisica tra direzione anti-solare e direzione opposta alla velocità orbitale ($-\hat{v}$), sostituendo la rotazione statica `0.14`, e modulare scala/opacità di coma e code in base alla distanza eliocentrica reale in UA (massime al perielio `~0.59 UA`, quasi assenti verso l'afelio).
- **Criteri di accettazione:**
  - Coda di polveri e coda ionica divergono fisicamente in base al vettore velocità reale.
  - Intensità/dimensione della chioma e delle code diminuiscono monotonicamente all'aumentare della distanza dal Sole.
- **Verifica:** test unitari dedicati + `tsc --noEmit` + `vite build`.
- **Dipendenze:** Task 3, Task 5.
- **File coinvolti:** `src/engine/bodyDynamics.ts`, `src/utils/ephemerisMath.ts`, `src/utils/ephemerisMath.test.ts`.
- **Dimensione stimata:** Small (3 file).

#### Checkpoint 2 — Dinamica Fisica
- Suite completa (vecchi + nuovi test su dinamica, tidal locking, piani lunari, baricentro, Halley) verde.
- Build produzione pulita.

---

### Fase 3 — Telemetria Live & Strumenti Astronomici Avanzati

#### Task 8: Telemetria Istantanea Live & Calcolatore Terra–Corpo Reale
**Descrizione:** Aggiungere in `src/components/BodyInspectorPanel.tsx` la telemetria live alla data simulata (distanza dal Sole in UA e M km, distanza istantanea dalla Terra in UA e M km, tempo-luce istantaneo dalla Terra, velocità orbitale in km/s, anomalia vera) e aggiornare il calcolatore "Se fossi lì" in `src/utils/astronomyMath.ts` per usare la distanza istantanea reale Terra–corpo.
- **Criteri di accettazione:**
  - I valori in scheda si aggiornano coerentemente con la data simulata e rispettano la 2ª legge di Keplero (Halley/Mercurio più veloci al perielio che all'afelio).
  - I test esistenti del calcolatore sono aggiornati o estesi per coprire il calcolo a distanza istantanea reale.
- **Verifica:** `./node_modules/.bin/tsc --noEmit`, `./node_modules/.bin/tsx --test src/utils/*.test.ts`, `./node_modules/.bin/vite build`.
- **Dipendenze:** Task 4, Task 7.
- **File coinvolti:** `src/utils/astronomyMath.ts`, `src/components/BodyInspectorPanel.tsx`, `src/App.tsx`, `src/data/i18n.ts`, `src/utils/astronomyMath.test.ts`.
- **Dimensione stimata:** Medium (5 file).

#### Task 9: Overlay Astronomici Opzionali (Adattivi)
**Descrizione:** Aggiungere in `SimulationDock` / `orbitOverlays.ts` overlay astronomici attivabili a richiesta: **Assi di rotazione / poli nord**, **Marcatori Perielio (q), Afelio (Q) e Nodi orbitali** sul corpo selezionato, e **Griglia Eclittica J2000** con direzione Equinozio di Primavera ($\Upsilon$, `0°`), disattivati di default su dispositivi mobile/software GL per garantire fluidità.
- **Criteri di accettazione:**
  - Gli overlay si aggiornano correttamente al cambio scala (`exploration` ↔ `proportional`) e rilasciano risorse WebGL senza leak al `dispose()`.
  - Stato default leggero su mobile/software GL, attivabile liberamente dall'utente.
- **Verifica:** `./node_modules/.bin/tsc --noEmit`, `./node_modules/.bin/tsx --test src/utils/*.test.ts`, `./node_modules/.bin/vite build`.
- **Dipendenze:** Task 4, Task 8.
- **File coinvolti:** `src/types/astronomy.ts`, `src/engine/orbitOverlays.ts`, `src/engine/solarSystemScene.ts`, `src/components/SimulationDock.tsx`, `src/App.tsx`, `src/data/i18n.ts`.
- **Dimensione stimata:** Large da suddividere operativamente in 2 micro-slice (overlay 3D + toggle UI) in fase esecutiva.

#### Checkpoint 3 — Fine Ciclo 1
- `tsc --noEmit` (strict) verde, tutta la suite test verde, `vite build` pulita.
- Verifica end-to-end in browser (desktop + viewport mobile) e aggiornamento finale di `AGENT_HANDOFF.md`.

---

## Cosa NON facciamo nel Ciclo 1 (e perché)
- **Nessun nuovo corpo celeste ora** (Makemake, Vesta, 67P, Giapeto, Titania, sonde): inserire nuovi corpi *dopo* aver stabilizzato lo schema J2000 evita di riscrivere due volte i dati ed evita rumore sui test di integrità del dataset. *(Rimandato al Ciclo 2).*
- **Nessun integratore numerico N-body (Runge-Kutta):** impedirebbe il salto istantaneo a date arbitrarie (1986, 2061, oggi) e aumenterebbe il carico CPU; gli elementi JPL J2000 con tassi secolari offrono il miglior equilibrio offline.
- **Nessuna riscrittura grafica in PBR/shader GLSL (Sole animato, ombra anelli di Saturno, luci notturne Terra) in questo ciclo:** per separare il refactoring fisico dalla pipeline grafica. *(Candidato per il Ciclo 2).*
- **Nessuna chiamata API esterna (NASA Horizons HTTP):** l'app rimane 100% client-side, privacy-first e offline-first.

---

## Rischi e Mitigazioni
| Rischio | Impatto | Mitigazione |
| :--- | :--- | :--- |
| Concentrazione dei pianeti in un quadrante in certe date reali | Medio | Etichette anti-overlap già presenti + vista `exploration` con separazione radiale garantita |
| Eccentricità reale di Halley (`0.967`) in scala compressa | Medio | Tetto visivo preservato in `exploration` (`0.78`), eccentricità reale in `proportional` e telemetria fisica |
| Regressioni sui 41 test esistenti durante la transizione a J2000 | Alto | Refactor puro in Fase 0 prima di cambiare le formule; estensione incrementale dei test a ogni task |

---

## Domande Aperte
- Nessuna per il Ciclo 1 (tutte le scelte di epoca, eccentricità e profilo adattivo sono confermate).
