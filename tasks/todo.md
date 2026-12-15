# Helios 3D — Checklist Ciclo 1 (Motore Fisico ed Effemeridi Reali)

## Fase 0 — Fondamenta & Pulizia Mirata
- [x] **Task 1:** Estrarre `src/engine/bodyDynamics.ts` e `src/engine/orbitOverlays.ts` da `src/engine/solarSystemScene.ts` (refactor puro senza cambio comportamento)
- [x] **Task 2:** Abilitare `"strict": true` in `tsconfig.json`, rimuovere capability AI Studio inutilizzata in `metadata.json` e plugin morto `copy-unbundled-src-assets` in `vite.config.ts`
- [x] **Checkpoint 0:** `tsc --noEmit` (strict), 41/41 test (`tsx --test src/utils/*.test.ts`) e `vite build` verdi

## Fase 1 — Effemeridi Reali J2000 & Orologio Astronomico
- [x] **Task 3:** Creare `src/data/ephemerisJ2000.ts`, `src/utils/ephemerisMath.ts` e `src/utils/ephemerisMath.test.ts` (elementi JPL J2000, conversione `JD`, velocità *vis-viva*, benchmark storici)
- [x] **Task 4:** Integrare effemeridi reali nelle orbite/posizioni, avvio su data/ora UTC reale, eccentricità reale in Scala reale e selettore data/epoche in `SimulationDock.tsx`
- [x] **Checkpoint 1:** `tsc`, suite test ampliata e `vite build` verdi; posizioni planetarie verificate su epoche storiche note

## Fase 2 — Dinamica Fisica Fedele
- [x] **Task 5:** Sincronizzare rotazione assiale con pausa/velocità/direzione tempo e implementare blocco mareale (`tidallyLocked`) per lune sincrone e Plutone–Caronte
- [x] **Task 6:** Implementare piani orbitali equatoriali delle lune (incluso Urano/Miranda `97.8°`) e nodo baricentrico binario Plutone–Caronte
- [x] **Task 7:** Orientare le code ionica e polveri di Halley su $-\hat{r}$ / $-\hat{v}$ e modularne intensità/lunghezza con la distanza in UA
- [x] **Checkpoint 2:** Suite completa + nuovi test di dinamica fisica verdi e `vite build` pulita

## Fase 3 — Telemetria Live & Strumenti Astronomici Avanzati
- [x] **Task 8:** Aggiungere telemetria istantanea live in `BodyInspectorPanel.tsx` e aggiornare il calcolatore Terra–corpo alla distanza istantanea reale
- [x] **Task 9:** Aggiungere overlay astronomici opzionali adattivi (assi polari, apsidi/nodi sul corpo selezionato, griglia eclittica J2000)
- [x] **Checkpoint 3:** Verifica finale (`tsc`, test completi, `vite build`), test visivo in browser desktop/mobile e aggiornamento finale `AGENT_HANDOFF.md`

---

# Helios 3D — Checklist Ciclo 2A (Espansione Controllata del Catalogo Celeste: 27 → 32 corpi)

- [x] **Slice 1 — Schema, Effemeridi J2000, Dataset & Filtri:** Aggiungere `'asteroid'` (`BodyCategory`) e `'iapetus'`/`'vesta'` (`textureStyle`) in `src/types/astronomy.ts` con parità IT/EN in `src/data/i18n.ts`; elementi JPL SBDB J2000 per `vesta`, `makemake` e `comet_67p` in `src/data/ephemerisJ2000.ts` (17 corpi eliocentri); i 5 nuovi corpi in `src/data/solarSystemData.ts` (32 corpi, zero collisioni in entrambe le scale); adattamento di `getVisualEccentricity`, `getMoonVisualPeriodDays`, `getVisualRadius` e `filterBodiesByCategory` in `src/utils/astronomyMath.ts` + suite unit test verde (`43/43` su matematica/effemeridi/camera).
- [x] **Slice 2 — Atlante Bilingue IT/EN, Rendering 3D Comete/Texture & Quiz:** Voci bilingui complete per `vesta`, `iapetus`, `titania`, `makemake` e `comet_67p` in `src/data/atlasInnerSystem.ts` e `src/data/atlasOuterSystem.ts` (parità 32/32); resa procedurale dedicata (`iapetus` bicolore, `vesta` basaltica/Rheasilvia/Divalia Fossae, `makemake` senza collare equatoriale, `comet_67p` bilobata centrata con nodi/materiali/texture parametrate su `body.id`); +3 domande Quiz 3D in `src/data/quizData.ts` (15 totali); `tsc --noEmit` (0 errori), `57/57` test verdi e `vite build` pulita.
- [x] **Slice 3 — Verifica Integrata, Telemetria, Overlay 3D & Browser E2E:** Verifica end-to-end desktop (`1280x800`) e mobile (`390x844`) su `vite preview` con 0 console/page/WebGL errors, 0 overflow orizzontale mobile, rifinitura visiva 3D di **4 Vesta** (solchi gaussiani morbidi) e **Cometa 67P/C–G** (rimozione sfera `atmosphereMesh` dai `contact_binary` e dissolvenza base coda nella chioma) ri-verificata su build pulita (`:4178`), chiusura `tasks/todo.md` e `AGENT_HANDOFF.md`.

---

# Helios 3D — Checklist Completamento Finale (Ciclo 2B + Sonde Storiche + Docs & Rilascio)

- [x] **Slice 1 — Ciclo 2B: Shader GLSL & Rifiniture 3D Adattive:** Funzioni pure + test TDD in `src/utils/shaderMath.ts` / `src/utils/shaderMath.test.ts` (7/7), maschera notturna Terra procedurale `createEarthNightLightsTexture` in `src/engine/proceduralTextures.ts`, shader modulari in `src/engine/planetaryShaders.ts` (Sole animato con granulazione/limb darkening adattivo `high`/`lite`, ombre sferiche di Saturno su anelli + `SaturnRingShadowPlugin` per banda d'ombra anelli/Cassini/Encke su Saturno, `EarthNightLightsPlugin` lato notturno oltre terminatore, `createCometTailShaderMaterial` con sfumatura radiale morbida sui bordi laterali per Halley e 67P), scaling/fade adattivo alla distanza camera per badge apsidi/nodi in `src/engine/orbitOverlays.ts`, cablaggio `bodyDynamics.ts` e `solarSystemScene.ts` con zero allocazioni per-frame e rilascio completo in `dispose()`.
- [x] **Slice 2 — Sonde Spaziali Storiche Offline-First (`Voyager 1`, `Voyager 2`, `New Horizons`, `Parker Solar Probe`):** Catalogo ed effemeridi offline in `src/data/spacecraftData.ts` e `src/utils/spacecraftMath.ts` + 7 test TDD in `src/utils/spacecraftMath.test.ts` (pre-lancio, *Voyager 1* >160 UA, *Voyager 2* Grand Tour >135 UA, *New Horizons* Plutone `2015-07-14` & Arrokoth `2019-01-01`, *Parker Solar Probe* <0,06 UA & >190 km/s), overlay 3D `src/engine/spacecraftOverlay.ts` + picking/tracking/etichette in `solarSystemScene.ts`, UI responsive `src/components/SpacecraftInspectorPanel.tsx`, toggle `showSpacecraft` e quick-select in `SimulationDock.tsx`, `SolarSystemViewport.tsx` e `src/App.tsx`, mantenendo intatti i 32 corpi naturali, 17 effemeridi J2000, 32/32 Atlante e 15 Quiz.
- [x] **Slice 3 — Documentazione, Browser E2E Desktop + Mobile & Preparazione Rilascio:** Aggiornamento bilingue di `README.md`, `README.it.md` e `CHANGELOG.md` (`pwaAndAppIntegrity.test.ts` verde), verifica Browser E2E Desktop (`1280x800`) e Mobile (`390x844`) su `vite preview` (`:4179` e ri-verifica mirata `:4180` dopo pulizia duplicati popover in `SimulationDock.tsx`, entrambi i server chiusi), 0 console/page/WebGL errors e 0 overflow orizzontale mobile, chiusura `tsc --noEmit` + `71/71` test + `vite build` + `AGENT_HANDOFF.md`.
