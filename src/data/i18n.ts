import type {BodyCategory, FilterCategory, Language, MissionStatus} from '../types/astronomy';

export interface Dictionary {
  readonly appTitle: string;
  readonly navExplore: string;
  readonly navCompare: string;
  readonly navQuiz: string;
  readonly navLim: string;
  readonly navLimActive: string;
  readonly installApp: string;
  readonly installIos: string;
  readonly iosGuideTitle: string;
  readonly iosGuideStep1: string;
  readonly iosGuideStep2: string;
  readonly close: string;
  readonly offlineBanner: string;
  readonly searchPlaceholder: string;
  readonly catalogTitle: string;
  readonly filterLabels: Record<FilterCategory, string>;
  readonly categoryLabels: Record<BodyCategory, string>;
  readonly bodiesCountSuffix: string;
  readonly resetView: string;
  readonly play: string;
  readonly pause: string;
  readonly reverseTime: string;
  readonly forwardTime: string;
  readonly speedLabel: string;
  readonly daysPerSec: string;
  readonly scaleExploration: string;
  readonly scaleProportional: string;
  readonly scaleNoteProportional: string;
  readonly overlaysTitle: string;
  readonly toggleOrbits: string;
  readonly toggleLabels: string;
  readonly toggleBelts: string;
  readonly toggleHabitable: string;
  readonly toggleMoons: string;
  readonly tabOverview: string;
  readonly tabAtlas: string;
  readonly tabExperience: string;
  readonly tabCompare: string;
  readonly diameter: string;
  readonly gravity: string;
  readonly meanTemp: string;
  readonly dayLength: string;
  readonly yearLength: string;
  readonly distanceSun: string;
  readonly axialTilt: string;
  readonly eccentricity: string;
  readonly inclination: string;
  readonly moonsCount: string;
  readonly retrogradeSpin: string;
  readonly retrogradeOrbit: string;
  readonly featuredMoonsTitle: string;
  readonly parentBodyLabel: string;
  readonly compositionTitle: string;
  readonly funFactsTitle: string;
  readonly missionTitle: string;
  readonly sourceLabel: string;
  readonly experienceIntro: string;
  readonly yourWeightLabel: string;
  readonly yourAgeLabel: string;
  readonly weightHereLabel: string;
  readonly ageHereLabel: string;
  readonly lightTimeLabel: string;
  readonly probeTripLabel: string;
  readonly jetTripLabel: string;
  readonly notApplicableStar: string;
  readonly yearsUnit: string;
  readonly daysUnit: string;
  readonly hoursUnit: string;
  readonly secondsUnit: string;
  readonly minutesUnit: string;
  readonly compareSelectLabel: string;
  readonly compareRatioDiameter: string;
  readonly compareRatioGravity: string;
  readonly compareTempDelta: string;
  readonly compareVisualTitle: string;
  readonly compareMetricCol: string;
  readonly quizTitle: string;
  readonly quizInstruction: string;
  readonly quizQuestionOf: string;
  readonly quizScore: string;
  readonly quizBestScore: string;
  readonly quizHintButton: string;
  readonly quizNext: string;
  readonly quizRestart: string;
  readonly quizExit: string;
  readonly quizCorrect: string;
  readonly quizWrong: string;
  readonly quizCompletedTitle: string;
  readonly quizCompletedSub: string;
  readonly webglFallbackTitle: string;
  readonly webglFallbackDesc: string;
  readonly loadingScene: string;
  readonly controlsHint: string;
  readonly openCatalog: string;
  readonly hideCatalog: string;
  readonly zoomIn: string;
  readonly zoomOut: string;
  readonly expandPanel: string;
  readonly collapsePanel: string;
  readonly controlsTitle: string;
  readonly openAtlasCta: string;
  readonly atlasAgeLabel: string;
  readonly atlasDiscoveryLabel: string;
  readonly atlasDensityLabel: string;
  readonly atlasEscapeVelLabel: string;
  readonly atlasStructureTitle: string;
  readonly atlasLayerHint: string;
  readonly atlasCoreLabel: string;
  readonly atlasSurfaceLabel: string;
  readonly atlasAtmosphereLabel: string;
  readonly atlasMagneticLabel: string;
  readonly atlasHistoryTitle: string;
  readonly atlasFormationLabel: string;
  readonly atlasEvolutionLabel: string;
  readonly atlasFutureLabel: string;
  readonly atlasMissionsTitle: string;
  readonly missionStatusLabels: Record<MissionStatus, string>;
  readonly atlasTakeawayTitle: string;
  readonly atlasSourcesTitle: string;
  readonly zenModeHide: string;
  readonly zenModeShow: string;
  readonly prevBody: string;
  readonly nextBody: string;
  readonly recenterBody: string;
  readonly trackingLabel: string;
  readonly systemOverviewLabel: string;
  readonly speedPresetsLabel: string;
  readonly pageTitle: string;
  readonly emptySearchTitle: string;
  readonly emptySearchReset: string;
  readonly epochPickerLabel: string;
  readonly epochPickerTitle: string;
  readonly epochDateLabel: string;
  readonly epochTodayLive: string;
  readonly epochPresetsTitle: string;
  readonly epochPresetJ2000: string;
  readonly epochPresetConjunction2020: string;
  readonly epochPresetHalley1986: string;
  readonly epochPresetHalley2061: string;
  readonly liveTelemetryTitle: string;
  readonly telemetrySunDistance: string;
  readonly telemetryEarthDistance: string;
  readonly telemetryEarthLightTime: string;
  readonly telemetrySunLightTime: string;
  readonly telemetryOrbitalSpeed: string;
  readonly telemetryTrueAnomaly: string;
  readonly telemetryHostReference: string;
  readonly experienceCurrentDistance: string;
  readonly astroOverlaysTrigger: string;
  readonly astroOverlaysTitle: string;
  readonly toggleAxialPoles: string;
  readonly toggleAxialPolesDesc: string;
  readonly toggleApsidesNodes: string;
  readonly toggleApsidesNodesDesc: string;
  readonly toggleEclipticGrid: string;
  readonly toggleEclipticGridDesc: string;
  readonly toggleSpacecraft: string;
  readonly toggleSpacecraftDesc: string;
  readonly spacecraftPanelTitle: string;
  readonly spacecraftAgencyLabel: string;
  readonly spacecraftLaunchDateLabel: string;
  readonly spacecraftStatusActive: string;
  readonly spacecraftStatusInterstellar: string;
  readonly spacecraftStatusPreLaunch: string;
  readonly spacecraftPreLaunchNote: string;
  readonly spacecraftJumpToLaunch: string;
  readonly spacecraftMilestonesTitle: string;
  readonly spacecraftMilestoneJumpHint: string;
  readonly spacecraftSpeedLabel: string;
  readonly spacecraftQuickSelectLabel: string;
  readonly spacecraftSourceLabel: string;
}

export const DICTIONARY: Record<Language, Dictionary> = {
  it: {
    appTitle: 'Helios 3D',
    navExplore: 'Esplora',
    navCompare: 'Confronta',
    navQuiz: 'Quiz 3D',
    navLim: 'LIM',
    navLimActive: 'LIM attiva',
    installApp: 'Installa app',
    installIos: 'Installa su iOS',
    iosGuideTitle: 'Installa su iPhone o iPad',
    iosGuideStep1: '1. Tocca il pulsante Condividi nella barra di Safari.',
    iosGuideStep2: '2. Scorri verso il basso e scegli Aggiungi alla schermata Home.',
    close: 'Chiudi',
    offlineBanner: 'Modalità offline attiva — Dati e texture salvati in locale.',
    searchPlaceholder: 'Cerca un corpo celeste...',
    catalogTitle: 'Catalogo Celeste',
    filterLabels: {
      all: 'Tutti',
      planets: 'Pianeti',
      moons: 'Lune',
      dwarfs: 'Pianeti nani',
      kuiper_comets: 'Corpi minori',
    },
    categoryLabels: {
      star: 'Stella',
      rocky_planet: 'Pianeta roccioso',
      gas_giant: 'Gigante gassoso',
      ice_giant: 'Gigante ghiacciato',
      dwarf_planet: 'Pianeta nano',
      asteroid: 'Asteroide',
      moon: 'Luna',
      kuiper_object: 'Oggetto Fascia di Kuiper',
      comet: 'Cometa periodica',
    },
    bodiesCountSuffix: 'corpi',
    resetView: 'Vista sistema',
    play: 'Avvia simulazione',
    pause: 'Metti in pausa',
    reverseTime: 'Inverti tempo',
    forwardTime: 'Tempo in avanti',
    speedLabel: 'Velocità',
    daysPerSec: 'g/s',
    scaleExploration: 'Esplorazione',
    scaleProportional: 'Scala reale',
    scaleNoteProportional: 'Dimensioni in proporzione reale rispetto ai pianeti',
    overlaysTitle: 'Livelli',
    toggleOrbits: 'Orbite',
    toggleLabels: 'Etichette',
    toggleBelts: 'Fasce',
    toggleHabitable: 'Zona abitabile',
    toggleMoons: 'Lune',
    tabOverview: 'Scheda',
    tabAtlas: 'Atlante',
    tabExperience: 'Se fossi lì',
    tabCompare: 'Confronta',
    diameter: 'Diametro medio',
    gravity: 'Gravità',
    meanTemp: 'Temperatura media',
    dayLength: 'Rotazione (giorno)',
    yearLength: 'Periodo orbitale',
    distanceSun: 'Distanza dal Sole',
    axialTilt: 'Inclinazione asse',
    eccentricity: 'Eccentricità orbita',
    inclination: 'Inclinazione orbita',
    moonsCount: 'Lune confermate',
    retrogradeSpin: 'retrograda',
    retrogradeOrbit: 'orbita retrograda',
    featuredMoonsTitle: 'Lune protagoniste nel modello',
    parentBodyLabel: 'Orbita attorno a',
    compositionTitle: 'Composizione e struttura',
    funFactsTitle: 'Curiosità scientifiche',
    missionTitle: 'Esplorazione spaziale',
    sourceLabel: 'Fonte verificata',
    experienceIntro: 'Inserisci peso ed età terrestri per calcolare cosa cambierebbe su questo corpo celeste.',
    yourWeightLabel: 'Il tuo peso sulla Terra (kg)',
    yourAgeLabel: 'La tua età sulla Terra (anni)',
    weightHereLabel: 'Peso qui',
    ageHereLabel: 'Età in anni locali',
    lightTimeLabel: 'Luce dal Sole',
    probeTripLabel: 'Sonda veloce (New Horizons)',
    jetTripLabel: 'Aereo di linea (900 km/h)',
    notApplicableStar: 'Non applicabile',
    yearsUnit: 'anni',
    daysUnit: 'giorni',
    hoursUnit: 'ore',
    secondsUnit: 's',
    minutesUnit: 'min',
    compareSelectLabel: 'Confronta con',
    compareRatioDiameter: 'Rapporto diametri',
    compareRatioGravity: 'Rapporto gravità',
    compareTempDelta: 'Differenza temperatura',
    compareVisualTitle: 'Confronto visivo in scala',
    compareMetricCol: 'Parametro',
    quizTitle: 'Missione Esplorativa 3D',
    quizInstruction: 'Clicca direttamente il corpo celeste corretto nel modello 3D o nel catalogo.',
    quizQuestionOf: 'Domanda',
    quizScore: 'Punteggio',
    quizBestScore: 'Record',
    quizHintButton: 'Indizio',
    quizNext: 'Prossima missione',
    quizRestart: 'Rigioca quiz',
    quizExit: 'Esci dal quiz',
    quizCorrect: 'Risposta esatta!',
    quizWrong: 'Non è questo corpo celeste: riprova oppure guarda l’indizio.',
    quizCompletedTitle: 'Missione completata!',
    quizCompletedSub: 'Hai esplorato il Sistema Solare risolvendo tutte le sfide scientifiche.',
    webglFallbackTitle: 'Rendering 3D non disponibile',
    webglFallbackDesc: 'Il browser ha sospeso o non supporta WebGL. Puoi comunque consultare tutte le schede, i calcolatori e i confronti dal catalogo.',
    loadingScene: 'Preparazione del Sistema Solare 3D...',
    controlsHint: 'Trascina per ruotare · Rotella o pizzica per zoom · Doppio clic per vista libera · H modalità cinema',
    openCatalog: 'Catalogo',
    hideCatalog: 'Nascondi',
    zoomIn: 'Zoom avanti',
    zoomOut: 'Zoom indietro',
    expandPanel: 'Espandi scheda',
    collapsePanel: 'Riduci scheda',
    controlsTitle: 'Controlli e livelli',
    openAtlasCta: 'Apri Atlante di studio',
    atlasAgeLabel: 'Età stimata',
    atlasDiscoveryLabel: 'Scoperta',
    atlasDensityLabel: 'Densità media',
    atlasEscapeVelLabel: 'Velocità di fuga',
    atlasStructureTitle: 'Struttura interna e strati',
    atlasLayerHint: 'Seleziona uno strato per esplorarlo',
    atlasCoreLabel: 'Nucleo',
    atlasSurfaceLabel: 'Superficie / Strati esterni',
    atlasAtmosphereLabel: 'Atmosfera e clima',
    atlasMagneticLabel: 'Campo magnetico',
    atlasHistoryTitle: 'Storia cosmica e destino',
    atlasFormationLabel: 'Origine e formazione',
    atlasEvolutionLabel: 'Evoluzione',
    atlasFutureLabel: 'Futuro e destino',
    atlasMissionsTitle: 'Missioni ed esplorazione',
    missionStatusLabels: {
      completed: 'Completata',
      active: 'Attiva',
      planned: 'In programma',
    },
    atlasTakeawayTitle: 'Da ricordare per lo studio',
    atlasSourcesTitle: 'Fonti scientifiche verificate',
    zenModeHide: 'Nascondi interfaccia (H)',
    zenModeShow: 'Mostra interfaccia (H)',
    prevBody: 'Corpo precedente',
    nextBody: 'Corpo successivo',
    recenterBody: 'Centra vista',
    trackingLabel: 'Inquadratura',
    systemOverviewLabel: 'Sistema Solare',
    speedPresetsLabel: 'Velocità rapide',
    pageTitle: 'Helios 3D — Sistema Solare Interattivo',
    emptySearchTitle: 'Nessun corpo celeste trovato',
    emptySearchReset: 'Ripristina filtri',
    epochPickerLabel: 'Seleziona data ed epoca astronomica',
    epochPickerTitle: 'Epoca astronomica (UTC)',
    epochDateLabel: 'Data UTC',
    epochTodayLive: 'Oggi (Live)',
    epochPresetsTitle: 'Epoche storiche',
    epochPresetJ2000: 'J2000',
    epochPresetConjunction2020: 'Congiunzione 2020',
    epochPresetHalley1986: 'Halley 1986',
    epochPresetHalley2061: 'Halley 2061',
    liveTelemetryTitle: 'Telemetria live',
    telemetrySunDistance: 'Distanza dal Sole',
    telemetryEarthDistance: 'Distanza dalla Terra',
    telemetryEarthLightTime: 'Tempo-luce dalla Terra',
    telemetrySunLightTime: 'Luce dal Sole',
    telemetryOrbitalSpeed: 'Velocità orbitale',
    telemetryTrueAnomaly: 'Anomalia vera',
    telemetryHostReference: 'Stato eliocentrico riferito a',
    experienceCurrentDistance: 'Distanza reale alla data',
    astroOverlaysTrigger: 'Strumenti',
    astroOverlaysTitle: 'Overlay astronomici',
    toggleAxialPoles: 'Assi polari',
    toggleAxialPolesDesc: 'Assi di rotazione e marcatori Polo Nord',
    toggleApsidesNodes: 'Apsidi e nodi',
    toggleApsidesNodesDesc: 'Perielio q, Afelio Q e nodi ☊ ☋ del corpo selezionato',
    toggleEclipticGrid: 'Griglia eclittica',
    toggleEclipticGridDesc: 'Piano J2000 con direzione Equinozio ♈ 0°',
    toggleSpacecraft: 'Sonde storiche',
    toggleSpacecraftDesc: 'Voyager 1/2, New Horizons e Parker Solar Probe',
    spacecraftPanelTitle: 'Sonda spaziale storica',
    spacecraftAgencyLabel: 'Agenzia',
    spacecraftLaunchDateLabel: 'Lancio UTC',
    spacecraftStatusActive: 'Attiva',
    spacecraftStatusInterstellar: 'Spazio interstellare',
    spacecraftStatusPreLaunch: 'Pre-lancio',
    spacecraftPreLaunchNote: 'Alla data simulata questa sonda non è ancora stata lanciata nello spazio.',
    spacecraftJumpToLaunch: 'Vai alla data di lancio',
    spacecraftMilestonesTitle: 'Traguardi storici',
    spacecraftMilestoneJumpHint: 'Tocca un traguardo per saltare alla data esatta del sorvolo',
    spacecraftSpeedLabel: 'Velocità eliocentrica',
    spacecraftQuickSelectLabel: 'Seleziona sonda',
    spacecraftSourceLabel: 'Effemeridi di riferimento',
  },
  en: {
    appTitle: 'Helios 3D',
    navExplore: 'Explore',
    navCompare: 'Compare',
    navQuiz: '3D Quiz',
    navLim: 'Board',
    navLimActive: 'Board On',
    installApp: 'Install App',
    installIos: 'Install on iOS',
    iosGuideTitle: 'Install on iPhone or iPad',
    iosGuideStep1: '1. Tap the Share button in the Safari toolbar.',
    iosGuideStep2: '2. Scroll down and tap Add to Home Screen.',
    close: 'Close',
    offlineBanner: 'Offline mode active — Cached astronomical data and textures in use.',
    searchPlaceholder: 'Search a celestial body...',
    catalogTitle: 'Celestial Catalog',
    filterLabels: {
      all: 'All',
      planets: 'Planets',
      moons: 'Moons',
      dwarfs: 'Dwarf Planets',
      kuiper_comets: 'Small Bodies',
    },
    categoryLabels: {
      star: 'Star',
      rocky_planet: 'Rocky Planet',
      gas_giant: 'Gas Giant',
      ice_giant: 'Ice Giant',
      dwarf_planet: 'Dwarf Planet',
      asteroid: 'Asteroid',
      moon: 'Moon',
      kuiper_object: 'Kuiper Belt Object',
      comet: 'Periodic Comet',
    },
    bodiesCountSuffix: 'bodies',
    resetView: 'System View',
    play: 'Play simulation',
    pause: 'Pause simulation',
    reverseTime: 'Reverse time',
    forwardTime: 'Forward time',
    speedLabel: 'Speed',
    daysPerSec: 'd/s',
    scaleExploration: 'Exploration',
    scaleProportional: 'True Scale',
    scaleNoteProportional: 'Relative diameters scaled proportionally to planets',
    overlaysTitle: 'Layers',
    toggleOrbits: 'Orbits',
    toggleLabels: 'Labels',
    toggleBelts: 'Belts',
    toggleHabitable: 'Habitable Zone',
    toggleMoons: 'Moons',
    tabOverview: 'Overview',
    tabAtlas: 'Atlas',
    tabExperience: 'If There',
    tabCompare: 'Compare',
    diameter: 'Mean Diameter',
    gravity: 'Surface Gravity',
    meanTemp: 'Mean Temperature',
    dayLength: 'Rotation (Day)',
    yearLength: 'Orbital Period',
    distanceSun: 'Distance from Sun',
    axialTilt: 'Axial Tilt',
    eccentricity: 'Eccentricity',
    inclination: 'Orbital Inclination',
    moonsCount: 'Confirmed Moons',
    retrogradeSpin: 'retrograde',
    retrogradeOrbit: 'retrograde orbit',
    featuredMoonsTitle: 'Featured moons in this model',
    parentBodyLabel: 'Orbits around',
    compositionTitle: 'Composition & Structure',
    funFactsTitle: 'Science Highlights',
    missionTitle: 'Space Exploration',
    sourceLabel: 'Verified Source',
    experienceIntro: 'Enter your Earth weight and age to see how gravity and orbits change on this world.',
    yourWeightLabel: 'Your Earth weight (kg)',
    yourAgeLabel: 'Your Earth age (years)',
    weightHereLabel: 'Weight here',
    ageHereLabel: 'Age in local years',
    lightTimeLabel: 'Sunlight travel time',
    probeTripLabel: 'Fast probe (New Horizons)',
    jetTripLabel: 'Airliner (900 km/h)',
    notApplicableStar: 'Not applicable',
    yearsUnit: 'years',
    daysUnit: 'days',
    hoursUnit: 'hours',
    secondsUnit: 's',
    minutesUnit: 'min',
    compareSelectLabel: 'Compare with',
    compareRatioDiameter: 'Diameter Ratio',
    compareRatioGravity: 'Gravity Ratio',
    compareTempDelta: 'Temperature Difference',
    compareVisualTitle: 'Proportional Visual Comparison',
    compareMetricCol: 'Metric',
    quizTitle: '3D Explorer Mission',
    quizInstruction: 'Click the right celestial body directly in the 3D view or catalog.',
    quizQuestionOf: 'Question',
    quizScore: 'Score',
    quizBestScore: 'Best',
    quizHintButton: 'Hint',
    quizNext: 'Next Mission',
    quizRestart: 'Play Again',
    quizExit: 'Exit Quiz',
    quizCorrect: 'Correct discovery!',
    quizWrong: 'Not this celestial body — try another one or check the hint.',
    quizCompletedTitle: 'Mission Accomplished!',
    quizCompletedSub: 'You explored the Solar System and solved all science challenges.',
    webglFallbackTitle: '3D Rendering Unavailable',
    webglFallbackDesc: 'WebGL is unavailable or suspended. You can still browse all verified sheets, calculators, and comparisons.',
    loadingScene: 'Preparing 3D Solar System...',
    controlsHint: 'Drag to orbit · Scroll or pinch to zoom · Double-click to recenter · H cinema mode',
    openCatalog: 'Catalog',
    hideCatalog: 'Hide',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    expandPanel: 'Expand panel',
    collapsePanel: 'Minimize panel',
    controlsTitle: 'Controls & layers',
    openAtlasCta: 'Open Study Atlas',
    atlasAgeLabel: 'Estimated age',
    atlasDiscoveryLabel: 'Discovery',
    atlasDensityLabel: 'Mean density',
    atlasEscapeVelLabel: 'Escape velocity',
    atlasStructureTitle: 'Internal Structure & Layers',
    atlasLayerHint: 'Select a layer to inspect',
    atlasCoreLabel: 'Core',
    atlasSurfaceLabel: 'Surface / Outer Layers',
    atlasAtmosphereLabel: 'Atmosphere & Weather',
    atlasMagneticLabel: 'Magnetic Field',
    atlasHistoryTitle: 'Cosmic History & Fate',
    atlasFormationLabel: 'Origin & Formation',
    atlasEvolutionLabel: 'Evolution',
    atlasFutureLabel: 'Future & Fate',
    atlasMissionsTitle: 'Space Missions & Exploration',
    missionStatusLabels: {
      completed: 'Completed',
      active: 'Active',
      planned: 'Planned',
    },
    atlasTakeawayTitle: 'Key Study Takeaway',
    atlasSourcesTitle: 'Verified Scientific Sources',
    zenModeHide: 'Hide interface (H)',
    zenModeShow: 'Show interface (H)',
    prevBody: 'Previous body',
    nextBody: 'Next body',
    recenterBody: 'Recenter view',
    trackingLabel: 'Focus',
    systemOverviewLabel: 'Solar System',
    speedPresetsLabel: 'Quick speeds',
    pageTitle: 'Helios 3D — Interactive Solar System',
    emptySearchTitle: 'No celestial bodies found',
    emptySearchReset: 'Reset filters',
    epochPickerLabel: 'Select astronomical date and epoch',
    epochPickerTitle: 'Astronomical Epoch (UTC)',
    epochDateLabel: 'UTC Date',
    epochTodayLive: 'Today (Live)',
    epochPresetsTitle: 'Historical epochs',
    epochPresetJ2000: 'J2000',
    epochPresetConjunction2020: '2020 Conjunction',
    epochPresetHalley1986: 'Halley 1986',
    epochPresetHalley2061: 'Halley 2061',
    liveTelemetryTitle: 'Live Telemetry',
    telemetrySunDistance: 'Distance from Sun',
    telemetryEarthDistance: 'Distance from Earth',
    telemetryEarthLightTime: 'Light time from Earth',
    telemetrySunLightTime: 'Sunlight travel time',
    telemetryOrbitalSpeed: 'Orbital speed',
    telemetryTrueAnomaly: 'True anomaly',
    telemetryHostReference: 'Heliocentric state via',
    experienceCurrentDistance: 'Real distance at date',
    astroOverlaysTrigger: 'Tools',
    astroOverlaysTitle: 'Astronomical overlays',
    toggleAxialPoles: 'Axial poles',
    toggleAxialPolesDesc: 'Rotation axes & North Pole markers',
    toggleApsidesNodes: 'Apsides & nodes',
    toggleApsidesNodesDesc: 'Perihelion q, Aphelion Q & nodes ☊ ☋ of selected body',
    toggleEclipticGrid: 'Ecliptic grid',
    toggleEclipticGridDesc: 'J2000 plane with Vernal Equinox ♈ 0°',
    toggleSpacecraft: 'Historic probes',
    toggleSpacecraftDesc: 'Voyager 1/2, New Horizons & Parker Solar Probe',
    spacecraftPanelTitle: 'Historic Spacecraft',
    spacecraftAgencyLabel: 'Agency',
    spacecraftLaunchDateLabel: 'Launch UTC',
    spacecraftStatusActive: 'Active',
    spacecraftStatusInterstellar: 'Interstellar space',
    spacecraftStatusPreLaunch: 'Pre-launch',
    spacecraftPreLaunchNote: 'This spacecraft had not launched yet at the simulated UTC date.',
    spacecraftJumpToLaunch: 'Jump to launch date',
    spacecraftMilestonesTitle: 'Historic Milestones',
    spacecraftMilestoneJumpHint: 'Select any milestone to jump directly to its UTC flyby date',
    spacecraftSpeedLabel: 'Heliocentric speed',
    spacecraftQuickSelectLabel: 'Select spacecraft',
    spacecraftSourceLabel: 'Reference ephemeris',
  },
};
