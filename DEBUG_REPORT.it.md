# Helios 3D · Debug del 15 e 16 dicembre 2026

Base di confronto `1e24368` su Linux, Node 26.14.0, npm 11.21.3, Babylon.js 9.40.0. Le prove nel browser usano Chromium con WebGL software e profili temporanei, compresa l'emulazione mobile. La guida iOS è stata verificata emulando lo user agent. Restano da verificare Safari su un dispositivo fisico e una GPU hardware.

## Correzioni verificate

| Scenario | Prima | Dopo |
| --- | --- | --- |
| Primo avvio e riapertura offline | Due tentativi verso Google Fonts | Zero richieste esterne osservate. Il CSS usa i font disponibili sul dispositivo |
| Download del modulo della scena interrotto | Eccezione non gestita durante il precaricamento | Il gestore del viewport mostra il messaggio previsto. Catalogo e telemetria restano utilizzabili |
| Guida di installazione iOS a 390×844 | Finestra vincolata ai 51 px della barra superiore | Finestra alta 844 px |
| Modalità Cinema a 390×844 | Canvas alto 792 px, barra nascosta ancora raggiungibile da tastiera | Canvas alto 844 px, barra esclusa dalla navigazione |
| Selettore della data a 667×375 con sonde attive | Bordo superiore a −377 px, contenuto irraggiungibile | Bordo superiore a 69 px, scorrimento verticale disponibile |
| Barra di navigazione e controlli | Sovrapposizioni e pulsanti fuori schermo, fino a 92 px di eccedenza a 1024 px | Controlli contenuti nella barra nelle misure provate. Sotto 368 px resta visibile il simbolo con il nome accessibile |

## Esito delle cinque verifiche rimaste aperte il 15 dicembre

### 1. Tempo simulato e fotogrammi saltati

Con WebGL software il motore saltava alcuni fotogrammi e conteggiava al massimo 50 ms dell’ultimo fotogramma Babylon. Nella sessione del 15 dicembre a 12 giorni/s sono passati 16 giorni simulati in 5,06 secondi.

`SimulationClock` misura gli intervalli tra gli aggiornamenti effettivi. La scena contabilizza il tempo al cambio di velocità, direzione e pausa, esclude gli intervalli a scheda nascosta e azzera il riferimento ai salti di data. Il limite di 50 ms resta per l’interpolazione della telecamera.

In Chromium a 390×844, partendo dal 1° gennaio 2000 a 12 giorni/s, la data è avanzata di 61 giorni in 5,06 secondi. Ripartendo dalla stessa data al contrario, è arretrata di 61 giorni in 5,07 secondi. Il selettore mostra giorni interi.

### 2. Zoom a due dita

Il doppio gestore e la precisione zero producevano `Infinity` in `camera.movement.zoomAccumulatedPixels` con Babylon `NullEngine`. Ora `configureCameraInputs` lascia lo zoom a `SolarSystemViewport`. Il test Babylon conferma un accumulo nullo e mantiene disponibile lo spostamento della vista. Con cinque punti di contatto abilitati prima del caricamento in Chromium, raddoppiare la distanza tra due dita ha ridotto il raggio da 115 a 57,5. Al rilascio non è stato selezionato alcun corpo.

### 3. Posizioni delle sonde e telemetria

Il calcolo della velocità sovrascriveva la posizione di Voyager 1, Voyager 2 e New Horizons con il campione di 12 ore prima. `computeSpacecraftPositionSceneInto` ora calcola direttamente la posizione all’istante richiesto. Confrontando i marcatori con la proiezione della telemetria nelle due scale, lo scarto massimo è stato zero su 1.688 campioni dopo il lancio o al lancio. La prova include il 1° gennaio di ogni anno dal 1800 al 2200 e le tappe delle quattro missioni. Prima del lancio si verifica l’assenza del marcatore.

Per ripetere il confronto su una tappa di ogni missione, eseguire il comando dalla radice del progetto. La prima distanza deve essere zero. Nella versione iniziale era la seconda a essere zero per le due Voyager e New Horizons.

```sh
node --import tsx --input-type=module <<'JS'
import {HISTORIC_SPACECRAFT} from './src/data/spacecraftData.ts';
import {
  computeSpacecraftPositionSceneInto, computeSpacecraftState, mapHeliocentricAuToScene,
} from './src/utils/spacecraftMath.ts';

for (const {id, milestones} of HISTORIC_SPACECRAFT) {
  const jd = milestones[1].jd;
  const marker = {};
  computeSpacecraftPositionSceneInto(id, jd, 'exploration', marker);
  const distance = (offset) => {
    const state = computeSpacecraftState(id, jd + offset);
    const p = mapHeliocentricAuToScene(state.positionAU, 'exploration', {});
    return Math.hypot(marker.x - p.x, marker.y - p.y, marker.z - p.z);
  };
  console.log(id, distance(0), distance(-0.5));
}
JS
```

### 4. Traiettorie e telecamera al lancio

Prima della correzione, attivando il livello prima del lancio, compariva il marcatore senza la linea. I salti inferiori a 30 giorni potevano lasciare una traiettoria superata. Ora le quattro sonde compaiono al lancio, scompaiono nel riavvolgimento e ricompaiono alla ripartenza. Parker cambia ellisse quando cambia fase in entrambe le direzioni. Le altre sonde aggiornano le estremità della linea a ogni spostamento e ricalcolano i campioni ai salti di data, ai sorvoli, al cambio di scala e periodicamente durante la riproduzione.

Il 16 dicembre sono emersi altri due difetti, entrambi riprodotti prima della correzione.

- Selezionando Voyager 1 il 4 settembre 1977 e premendo «Vai alla data di lancio», la telecamera centrava la sonda ma restava alla distanza panoramica. In scala Esplorazione il raggio ora passa da 115 a 9,5, come alla selezione diretta. Tornando a un’epoca precedente al lancio la telecamera torna al centro del sistema con raggio 115 e la scheda resta aperta. Il lancio di un’altra sonda non cambia l’inquadratura.
- Ripartendo dall’istante del sorvolo di Arrokoth, il primo spostamento di New Horizons cancellava il punto dell’incontro. Il nuovo segmento conserva il punto storico e aggiorna solo l’estremità mobile.

### 5. Interfaccia e tastiera

| Prova | Risultato verificato |
| --- | --- |
| Selezionare Voyager 1, premere `]` e chiudere la scheda del Sole | La sonda rimane deselezionata |
| Premere Spazio sul cambio lingua | Cambia la lingua e la simulazione prosegue |
| Aprire la guida iOS anche da tastiera sopra una scheda o un menu e premere Esc | Si chiude solo la guida. Il focus torna al pulsante di installazione. Un secondo Esc chiude il menu sottostante |
| Portare la velocità da 12 a 12,5 | La barra e i controlli mobili conservano la frazione e il separatore della lingua |
| Confrontare Marte con Venere e selezionare Venere dal catalogo | Il confronto diventa Venere con Marte. Venere non è selezionabile come secondo corpo |
| Selezionare la Luna con il livello disattivato, poi nascondere le lune | Il livello si riattiva alla selezione e nascondendolo si chiude la scheda |
| Premere freccia destra e Fine sulle linguette della scheda | Si selezionano la scheda successiva e l’ultima. Il ripristino riapre la panoramica |
| Caricare preferenze corrotte e un record di 999,5 su 15 | Vengono usati i valori iniziali e il record torna a zero |
| Aprire catalogo e quiz insieme in modalità LIM a 1024 px | Il quiz lascia accessibili i controlli del catalogo |

## Verifiche e riproducibilità

- Il 16 dicembre `npm run check` ha completato TypeScript, 87 test e build di produzione. Anche `./node_modules/.bin/tsc --noEmit --noUnusedParameters --noUnusedLocals --noFallthroughCasesInSwitch` passa. È stato rimosso l’import inutilizzato di `CelestialBody`.
- Dopo la build, `node --test tests/browser.test.cjs` ha superato 14 prove in Chromium su profili temporanei. La suite comprende avvio offline, errore di caricamento della scena, controlli, tastiera, touch, telecamera e interfaccia IT/EN. Le dimensioni provate vanno da 320×568 a 1920×1080 e includono 667×375. Le [istruzioni di avvio](README.it.md#test-facoltativi-nel-browser) usano Playwright separatamente da `npm test`.
- Il service worker generato contiene 14 URL distinti, compresi i cinque file delle icone. Non sono state osservate richieste verso font esterni.
- Il 15 dicembre sono state documentate installazioni pulite in cartelle temporanee su Node 24 e 26, prove interattive delle 32 schede dell’Atlante e delle 15 missioni, oltre al controllo di 25.664 posizioni, 1.604 stati delle sonde e 1.024 combinazioni di confronto. Non sono emersi valori non finiti.

## Limiti e dipendenze

- Le verifiche numeriche controllano la coerenza interna. Non è stato eseguito un confronto indipendente con effemeridi esterne.
- Chromium con SwiftShader segnala avvisi di prestazioni per `ReadPixels`. L’emulazione di iOS e del multitocco lascia da confermare il comportamento di Safari su hardware reale.
- Il 16 dicembre `npm audit --omit=dev` ha riportato zero segnalazioni. L’audit completo ne ha riportate quattro di gravità moderata nella catena di build `vite-plugin-pwa` → `workbox-build` → `glob` → `minimatch`. La correzione proposta da npm retrocede `vite-plugin-pwa` da 2.0.0 a 1.1.0. Dipendenze e lockfile sono rimasti invariati.
