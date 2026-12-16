# Helios 3D · Prossimo aggiornamento delle dipendenze

**16 dicembre 2026 · Aggiornamento in attesa di versioni compatibili.** L’obiettivo è risolvere le quattro segnalazioni moderate negli strumenti che generano la cache offline e conservare il comportamento della PWA già verificato.

## 1. Capire quando procedere

Il [merge di riferimento](https://github.com/Spe1977/Helios3D/commit/99e7982c3e4b161d2a111d1ba5fcf7fefae151ad) ha superato la CI su Node 24 e 26, 87 test Node e 14 test Chromium. L’audit delle dipendenze di produzione riportava zero segnalazioni. Questi dati servono per il confronto con la prossima versione.

| Pacchetto nel lockfile | Vincolo da ricontrollare |
| --- | --- |
| `vite-plugin-pwa@2.0.0` | Supporta Vite 8 e richiede `workbox-build` e `workbox-window` nella serie `^7.4.1` |
| `workbox-build@7.4.1` | Richiede `glob@^11.0.1` |
| `glob@11.1.0` | Richiede `minimatch@^10.1.1` |
| `minimatch@10.2.6` | Verificare la copia risolta sotto `glob`, distinguendola dalle altre copie nell’albero |

Per i quattro avvisi noti, `glob` 14.0.6 e `minimatch` 11.0.8 includono le rispettive correzioni. I vincoli sopra escludono queste versioni. Al prossimo controllo verificare anche se le correzioni sono state estese alle serie precedenti o sono emersi nuovi avvisi.

- **glob** — [annullamento della scansione](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) e [regole di esclusione dei file](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g).
- **minimatch** — [consumo eccessivo di risorse](https://github.com/advisories/GHSA-g3hv-75wg-m249) e [interpretazione errata dei nomi](https://github.com/advisories/GHSA-c859-jr93-m5j4).

Dalla radice del progetto, controllare le proposte di Dependabot e interrogare il registro con [npm view](https://docs.npmjs.com/cli/v11/commands/npm-view/).

```bash
git status --short --branch
node --version
npm --version
npm outdated
npm view vite-plugin-pwa@latest version engines peerDependencies dependencies --json
npm view workbox-build@latest version engines dependencies.glob --json
npm view glob@latest version engines dependencies.minimatch --json
npm view minimatch@latest version engines --json
```

**Procedere** se le versioni candidate consentono di installare le librerie corrette su entrambe le versioni di Node della [CI](.github/workflows/ci.yml). Ripetere le interrogazioni sostituendo `latest` con le versioni effettivamente candidate. Se occorre cambiare Vite, verificare anche i vincoli di `@vitejs/plugin-react` e `@tailwindcss/vite`.

**Rinviare** se restano incompatibilità. Annotare quale pacchetto impone il vincolo e conservare il lockfile funzionante. Evitare `--force`, `--legacy-peer-deps`, gli override fuori intervallo e l’aggiunta diretta di dipendenze transitive. Il precedente [npm audit](https://docs.npmjs.com/cli/v11/commands/npm-audit/) proponeva di retrocedere il plugin alla 1.1.0.

## 2. Aggiornare in un ramo dedicato

Partire dal `main` aggiornato in una copia pulita, preservando il lavoro locale. Leggere [AGENT_HANDOFF.md](AGENT_HANDOFF.md) e coordinare la modifica di `package-lock.json` con chi lo gestisce. Registrare commit di partenza, versioni e risultati iniziali.

```bash
git switch -c chore/aggiornamento-pwa
git rev-parse HEAD
npm ci
npm ls vite vite-plugin-pwa workbox-build workbox-window glob minimatch --all
npm audit --omit=dev
npm audit
npm run check
```

Conservare la build iniziale in una copia separata per il confronto offline. Simulare un [aggiornamento mirato](https://docs.npmjs.com/cli/v11/commands/npm-update/) entro gli intervalli dichiarati.

```bash
npm update vite-plugin-pwa workbox-build workbox-window glob minimatch --strict-peer-deps --dry-run
```

Se la simulazione propone le versioni attese senza conflitti o retrocessioni, applicare l’aggiornamento sul ramo di prova.

```bash
npm update vite-plugin-pwa workbox-build workbox-window glob minimatch --strict-peer-deps
git diff -- package.json package-lock.json
```

Se serve una nuova versione principale del plugin, leggere le note di migrazione e installare la versione verificata con `npm install --save-dev --strict-peer-deps vite-plugin-pwa@X.Y.Z`, sostituendo `X.Y.Z` con la versione scelta. Controllare [vite.config.ts](vite.config.ts) per registrazione automatica, percorsi, manifest e icone. Mantenere separati gli aggiornamenti di React, Babylon.js e TypeScript privi di relazione con il problema.

## 3. Verificare il risultato

Ripetere questi comandi con Node 24 e 26, oppure con le versioni della CI se nel frattempo sono cambiate. L’[installazione pulita](https://docs.npmjs.com/cli/v11/commands/npm-ci/) deve riuscire partendo dal nuovo lockfile.

```bash
npm ci --strict-peer-deps
npm ls --all
npm audit --omit=dev
npm audit
npm run check
npm run deploy:cf -- --dry-run
./node_modules/.bin/tsc --noEmit --noUnusedParameters --noUnusedLocals --noFallthroughCasesInSwitch
git diff --check
```

- [ ] Nessun conflitto di dipendenze, nessuna segnalazione di produzione e nessuno dei quattro avvisi originali ancora presente. Esaminare separatamente eventuali nuovi avvisi. Se il registro è irraggiungibile, ripetere l’audit.
- [ ] Verificare che `package-lock.json` sia l’unico lockfile e che la simulazione di pubblicazione usi il Wrangler locale. Nel log di Workers Builds controllare che l’installazione usi npm e il nome `helios3d` coincida con quello in [wrangler.jsonc](wrangler.jsonc).
- [ ] Eseguire `node --test tests/browser.test.cjs` dopo la build, con [Playwright e Chromium](README.it.md#test-facoltativi-nel-browser). Verificare tutti i casi preesistenti e motivare eventuali variazioni nel numero di test.
- [ ] Con `npm run preview`, aprire la versione precedente in un profilo di prova e attendere l’attivazione del service worker. Impostare lingua, livelli e un record del quiz. Arrestare l’anteprima e servire la nuova build allo stesso indirizzo e porta. Ricaricare online senza cancellare i dati del sito. Verificare in DevTools che il service worker sia aggiornato, poi simulare l’assenza di rete e ricaricare. Devono comparire la scena 3D e le preferenze salvate.
- [ ] Controllare manifest e cache. La build di riferimento contiene 14 URL distinti e cinque icone senza duplicati. Verificare che gli asset richiesti rispondano offline, senza font remoti o file inattesi. I nomi e il numero dei moduli possono cambiare.

## 4. Isolare eventuali regressioni

Ripetere i casi del [rapporto di debug](DEBUG_REPORT.it.md) sulla versione di partenza e sulla candidata con lo stesso browser e la stessa configurazione. Annotare il primo errore, i passaggi per riprodurlo e le versioni coinvolte.

| Sintomo | Primo controllo |
| --- | --- |
| Installazione bloccata o avviso rimasto | Usare `npm explain glob` e `npm explain minimatch` per risalire al pacchetto che impone la versione. Confrontare il lockfile prima e dopo |
| Schermata vuota o versione precedente offline | Confrontare Network, Service Workers e Cache Storage. Verificare il modulo della scena, `dist/sw.js` e i percorsi configurati in Vite |
| Tempo errato o zoom doppio | Provare ±12 giorni/s per 5 secondi, circa ±60 giorni, e il ritorno da una scheda nascosta. Raddoppiare la distanza tra le dita deve dimezzare il raggio senza selezionare un corpo |
| Sonde o telecamera fuori fase | Verificare lancio e riavvolgimento delle quattro sonde, corrispondenza tra marcatore e telemetria, ultimo sorvolo di New Horizons e cambi di fase di Parker |
| Controlli sovrapposti o tastiera | Provare IT/EN, LIM a 1024 px, Cinema su mobile, velocità 12,5, confronto fra corpi distinti ed Esc nella guida iOS |

Quando disponibili, ripetere installazione, riapertura offline e multitocco in Safari su iPhone o iPad e controllare il rendering su GPU reale. Annotare le prove rimaste in sospeso.

## 5. Concludere o rinviare

Se una prova fallisce, isolare un aggiornamento alla volta sul ramo di prova, aggiungere un test di regressione e ripetere la verifica. Per recuperare la versione funzionante, usare una copia pulita del commit iniziale con il suo lockfile e `npm ci`. Lasciare intatto `main` finché il problema resta aperto.

Se le verifiche passano, riesaminare il diff, aggiornare il changelog e il rapporto, quindi verificare la CI della proposta di merge. Conservare insieme le eventuali modifiche a `package.json` e `package-lock.json`.

**Registro del prossimo intervento**

- Data, commit iniziale e versioni Node/npm —
- Versioni precedenti e nuove della catena PWA —
- Audit completo e di produzione prima e dopo —
- Test, build, prova offline, dispositivi e CI —
- Esito, eventuale impedimento e prossimo controllo —
