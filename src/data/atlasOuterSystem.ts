import type {CelestialAtlasEntry} from '../types/astronomy';

export const OUTER_SYSTEM_ATLAS: readonly CelestialAtlasEntry[] = [
  {
    bodyId: 'jupiter',
    age: {it: '~4,56 miliardi di anni', en: '~4.56 billion years'},
    discoveryYear: {it: 'Noto dall’antichità', en: 'Known since antiquity'},
    discoveredBy: {it: 'Osservazione diretta (lune galileiane scoperte da Galileo nel 1610)', en: 'Direct observation (four largest moons discovered by Galileo in 1610)'},
    densityKgM3: 1326,
    escapeVelocityKmS: 59.5,
    history: {
      formation: {
        it: 'Fu probabilmente il primo pianeta a nascere (~4,56 Ga), accumulando rapidamente un nucleo di ghiaccio e roccia e catturando enormi quantità di idrogeno ed elio prima che il vento del giovane Sole disperdesse la nebulosa.',
        en: 'Likely the first planet to form (~4.56 Ga), rapidly growing an ice-rock core and sweeping up vast envelopes of hydrogen and helium before the young Sun cleared the nebula.',
      },
      evolution: {
        it: 'Le sue antiche migrazioni orbitali hanno plasmato l’architettura dell’intero Sistema Solare, limitando la massa di Marte e scagliando comete ghiacciate verso i pianeti interni.',
        en: 'Early orbital migrations sculpted the entire Solar System’s layout, stunting Mars’s growth and scattering icy bodies across the inner and outer belts.',
      },
      futureFate: {
        it: 'Sopravviverà alla fase di gigante rossa del Sole: perdendo una piccola frazione dell’atmosfera esterna, continuerà a orbitare attorno alla futura nana bianca solare per trilioni di anni.',
        en: 'It will survive the Sun’s red-giant phase, retaining almost all its mass and orbiting the remnant solar white dwarf for trillions of years.',
      },
    },
    structure: {
      layers: [
        {
          id: 'fuzzy_core',
          name: {it: 'Nucleo denso "diluito"', en: 'Dilute Heavy-Element Core'},
          radiusFraction: 0.28,
          colorHex: '#FDE68A',
          detail: {
            it: 'La sonda Juno ha scoperto un nucleo caldo e sfumato di rocce, ghiacci e metalli mescolati con idrogeno.',
            en: 'NASA’s Juno revealed a hot, fuzzy core of rock, ice, and metals gradually blended into surrounding hydrogen.',
          },
        },
        {
          id: 'metallic_h',
          name: {it: 'Idrogeno metallico liquido', en: 'Liquid Metallic Hydrogen'},
          radiusFraction: 0.78,
          colorHex: '#60A5FA',
          detail: {
            it: 'Sotto milioni di atmosfere l’idrogeno conduce elettricità come un metallo, creando una magnetosfera immensa.',
            en: 'Under millions of bars of pressure, hydrogen turns electrically conductive, generating a colossal magnetic field.',
          },
        },
        {
          id: 'molecular_h',
          name: {it: 'Idrogeno molecolare liquido', en: 'Liquid Molecular Hydrogen'},
          radiusFraction: 0.94,
          colorHex: '#D97706',
          detail: {
            it: 'Oceano profondo di gas supercritico che si fonde gradualmente con l’atmosfera superiore senza superficie solida.',
            en: 'Deep supercritical fluid transitioning smoothly into the upper cloud layers with no solid surface.',
          },
        },
        {
          id: 'clouds',
          name: {it: 'Bande nuvolose di ammoniaca e acqua', en: 'Ammonia & Water Cloud Bands'},
          radiusFraction: 1.0,
          colorHex: '#EADBC8',
          detail: {
            it: 'Tre strati di nubi (ammoniaca, idrosolfuro d’ammonio e acqua) spazzati da venti a 540 km/h e dalla Grande Macchia Rossa.',
            en: 'Multi-deck ammonia, ammonium hydrosulfide, and water clouds whipped by 540 km/h jet streams and the Great Red Spot.',
          },
        },
      ],
      core: {
        it: 'Nucleo non netto ma "diluito" fino a quasi metà del raggio interno, con temperature stimate oltre i 20.000 °C.',
        en: 'Fuzzy, partially diluted core extending deep inside at temperatures exceeding 20,000 °C.',
      },
      surface: {
        it: 'Nessuna superficie solida: scendendo oltre le nubi la pressione cresce fino a trasformare il gas in fluido denso e poi in metallo liquido.',
        en: 'No solid ground: descending beneath the clouds, gas smoothly compresses into dense liquid and eventually liquid metal.',
      },
      atmosphere: {
        it: 'Circa 90% idrogeno e 10% elio con tracce di metano, ammoniaca e vapore acqueo; fulmini potenti e cicloni polari poligonali.',
        en: 'Roughly 90% hydrogen and 10% helium with ammonia, methane, and water vapor, hosting super-bolts of lightning and polar cyclone polygons.',
      },
      magneticField: {
        it: 'Il più potente tra tutti i pianeti (~20.000 volte il momento magnetico terrestre): intrappola radiazioni letali e accende aurore gigantesche.',
        en: 'Strongest planetary magnetic field (~20,000× Earth’s magnetic moment), trapping intense radiation belts and sparking towering auroras.',
      },
    },
    missions: [
      {
        name: 'Voyager 1 & 2',
        agency: 'NASA',
        years: '1979',
        status: 'completed',
        role: {
          it: 'Hanno scoperto gli anelli di Giove, i vulcani di Io e la complessità dinamica delle sue bande nuvolose.',
          en: 'Discovered Jupiter’s faint rings, Io’s active volcanism, and intricate atmospheric storm dynamics.',
        },
      },
      {
        name: 'Galileo',
        agency: 'NASA',
        years: '1995–2003',
        status: 'completed',
        role: {
          it: 'Primo orbiter gioviano: inviò una sonda diretta nell’atmosfera e trovò le prove degli oceani sotto Europa e Ganimede.',
          en: 'First Jupiter orbiter; dropped an atmospheric entry probe and uncovered subsurface oceans on Europa and Ganymede.',
        },
      },
      {
        name: 'Juno',
        agency: 'NASA',
        years: '2016–oggi',
        status: 'active',
        role: {
          it: 'In orbita polare per studiare gravità, nucleo diluito, cicloni polari e sorvoli ravvicinati di Io, Europa e Ganimede.',
          en: 'Polar orbiter probing Jupiter’s gravity, diluted core, polar cyclones, and close flybys of Io, Europa, and Ganymede.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Giove è l’architetto gravitazionale del Sistema Solare: privo di superficie solida, nasconde un oceano di idrogeno metallico liquido e un vero sistema planetario in miniatura di oltre 95 lune.',
      en: 'Jupiter is the Solar System’s gravitational architect: a surface-less gas giant hiding liquid metallic hydrogen and a miniature planetary system of 95+ moons.',
    },
    sources: ['NASA Jupiter Fact Sheet & Juno Science', 'ESA JUICE Mission'],
  },
  {
    bodyId: 'io',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1610', en: '1610'},
    discoveredBy: {it: 'Galileo Galilei (Padova, Italia)', en: 'Galileo Galilei (Padua, Italy)'},
    densityKgM3: 3528,
    escapeVelocityKmS: 2.56,
    history: {
      formation: {
        it: 'Si è formata ~4,5 miliardi di anni fa nel disco circumplanetario caldo intorno al giovane Giove, perdendo presto gran parte dell’acqua e restando una luna rocciosa.',
        en: 'Formed ~4.5 billion years ago in the warm inner circumjovian disk, losing most of its water ice early to become a dense rocky moon.',
      },
      evolution: {
        it: 'Intrappolata nella risonanza orbitale 4:2:1 con Europa e Ganimede, subisce un continuo riscaldamento mareale che da miliardi di anni alimenta centinaia di vulcani attivi.',
        en: 'Locked in a 4:2:1 orbital resonance with Europa and Ganymede, relentless tidal flexing has powered nonstop volcanism for billions of years.',
      },
      futureFate: {
        it: 'Finché la risonanza con Europa e Ganimede persisterà, Io rimarrà un inferno vulcanico che ricicla continuamente la propria crosta.',
        en: 'As long as its orbital resonance with Europa and Ganymede persists, Io will stay a hyper-volcanic world continually resurfacing itself.',
      },
    },
    structure: {
      layers: [
        {
          id: 'core',
          name: {it: 'Nucleo ferro-solfuro', en: 'Iron-Iron Sulfide Core'},
          radiusFraction: 0.5,
          colorHex: '#92400E',
          detail: {
            it: 'Nucleo metallico denso di ~900 km di raggio, riscaldato dall’attrito interno.',
            en: 'Dense ~900 km metallic core heated by relentless interior tidal friction.',
          },
        },
        {
          id: 'mantle',
          name: {it: 'Mantello silicato parzialmente fuso', en: 'Partially Molten Silicate Mantle'},
          radiusFraction: 0.94,
          colorHex: '#EA580C',
          detail: {
            it: 'Rocce caldissime con sacche di magma (Juno ha mostrato che i vulcani attingono da camere magmatiche locali).',
            en: 'Superheated silicate rock holding localized magma chambers feeding hundreds of surface vents (confirmed by Juno).',
          },
        },
        {
          id: 'crust',
          name: {it: 'Crosta basaltica e zolfo', en: 'Basalt & Sulfur Crust'},
          radiusFraction: 1.0,
          colorHex: '#EAB308',
          detail: {
            it: 'Colate di lava silicatica oltre 1.300 °C ricoperte da brina gialla, rossa e bianca di composti dello zolfo.',
            en: 'Silicate lava flows exceeding 1,300 °C coated in yellow, orange, and white sulfur frost.',
          },
        },
      ],
      core: {
        it: 'Nucleo di ferro e solfuro di ferro di grandi dimensioni, ma privo di un proprio campo magnetico intrinseco.',
        en: 'Substantial iron/iron-sulfide core, yet lacking a self-sustained global magnetic dynamo.',
      },
      surface: {
        it: 'Giovanissima e quasi priva di crateri da impatto: costellata da oltre 400 vulcani attivi (come Loki Patera, un lago di lava largo 200 km) e montagne tettoniche alte fino a 17 km.',
        en: 'Geologically infant and almost crater-free, dotted with 400+ active volcanoes (like the 200 km lava lake Loki Patera) and 17 km non-volcanic mountains.',
      },
      atmosphere: {
        it: 'Atmosfera tenuissima di biossido di zolfo (SO₂) emesso dai vulcani; collassa congelando al suolo quando Io entra nell’ombra di Giove.',
        en: 'Paper-thin sulfur dioxide (SO₂) atmosphere fed by volcanic plumes that freezes onto the ground whenever Jupiter eclipses the Sun.',
      },
      magneticField: {
        it: 'Nessun campo proprio, ma muovendosi nella magnetosfera di Giove genera un "tubo di flusso" elettrico da milioni di ampere che accende macchie aurorali su Giove.',
        en: 'No intrinsic dipole, yet plowing through Jupiter’s magnetic field drives a multi-million-ampere electric current linking Io to Jovian auroras.',
      },
    },
    missions: [
      {
        name: 'Voyager 1',
        agency: 'NASA',
        years: '1979',
        status: 'completed',
        role: {
          it: 'Scoprì per la prima volta pennacchi vulcanici attivi fuori dalla Terra, rivoluzionando la planetologia.',
          en: 'Discovered the first active volcanism beyond Earth, revolutionizing planetary geology.',
        },
      },
      {
        name: 'Galileo',
        agency: 'NASA',
        years: '1995–2003',
        status: 'completed',
        role: {
          it: 'Misurò eruzioni laviche silicatiche roventi (>1.300 °C) e mappò oltre cento vulcani attivi su Io.',
          en: 'Measured scorching silicate lava eruptions (>1,300 °C) and mapped over a hundred active volcanoes across Io.',
        },
      },
      {
        name: 'Juno',
        agency: 'NASA',
        years: '2016–oggi',
        status: 'active',
        role: {
          it: 'Nel 2023–2024 ha sorvolato Io a soli 1.500 km rivelando laghi di lava e camere magmatiche locali anziché un oceano di magma globale.',
          en: 'In 2023–2024 skimmed within 1,500 km of Io, revealing glassy lava lakes and local magma chambers rather than a shallow global magma ocean.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Io dimostra che la gravità e le maree — non solo la luce del Sole — possono scaldare un mondo fino a renderlo il luogo più vulcanico del Sistema Solare.',
      en: 'Io proves that tidal gravity — not just sunlight — can heat a distant world into the most volcanically active body in the Solar System.',
    },
    sources: ['NASA Io Overview & Juno Science', 'NASA JPL Planetary Satellite Parameters'],
  },
  {
    bodyId: 'europa',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1610', en: '1610'},
    discoveredBy: {it: 'Galileo Galilei', en: 'Galileo Galilei'},
    densityKgM3: 3013,
    escapeVelocityKmS: 2.03,
    history: {
      formation: {
        it: 'Si è formata ~4,5 miliardi di anni fa nel disco di Giove, incorporando roccia silicatica e grandi quantità di acqua ghiacciata.',
        en: 'Accreted ~4.5 billion years ago in Jupiter’s circumplanetary disk from silicate rock and abundant water ice.',
      },
      evolution: {
        it: 'Il riscaldamento mareale dovuto alla risonanza con Io e Ganimede ha mantenuto liquido un oceano globale salato sotto la crosta, rinnovando continuamente la superficie di ghiaccio.',
        en: 'Tidal flexing from its resonance with Io and Ganymede has kept a global saltwater ocean liquid beneath its crust, constantly recycling its young ice surface.',
      },
      futureFate: {
        it: 'Potrà conservare il proprio oceano interno per miliardi di anni; in epoca remota, col Sole gigante rossa, parte del guscio esterno potrebbe sublimare prima di ricongelarsi.',
        en: 'Its subsurface ocean can endure for billions of years; during the Sun’s red-giant phase, its outer ice shell could partially sublimate before refreezing.',
      },
    },
    structure: {
      layers: [
        {
          id: 'core',
          name: {it: 'Nucleo metallico ferro-nichel', en: 'Metallic Iron-Nickel Core'},
          radiusFraction: 0.42,
          colorHex: '#B45309',
          detail: {
            it: 'Nucleo denso al centro della luna, circondato da rocce calde.',
            en: 'Dense metallic core at the center of the moon.',
          },
        },
        {
          id: 'mantle',
          name: {it: 'Mantello roccioso', en: 'Rocky Silicate Mantle'},
          radiusFraction: 0.88,
          colorHex: '#78716C',
          detail: {
            it: 'A contatto diretto col fondale oceanico: possibili sorgenti idrotermali ricche di minerali.',
            en: 'Directly contacts the ocean floor, potentially hosting mineral-rich hydrothermal vents.',
          },
        },
        {
          id: 'ocean',
          name: {it: 'Oceano globale di acqua salata', en: 'Global Saltwater Ocean'},
          radiusFraction: 0.96,
          colorHex: '#0284C7',
          detail: {
            it: 'Profondo ~60–150 km: potrebbe contenere il doppio di tutta l’acqua degli oceani terrestri!',
            en: '~60–150 km deep, likely holding twice as much liquid water as all of Earth’s oceans combined.',
          },
        },
        {
          id: 'ice_shell',
          name: {it: 'Crosta di ghiaccio d’acqua', en: 'Water-Ice Shell'},
          radiusFraction: 1.0,
          colorHex: '#E2E8F0',
          detail: {
            it: 'Spessa ~15–25 km, solcata da fratture rossastre (lineae) ricche di sali marini e composti solforati.',
            en: '~15–25 km thick ice crust etched by reddish fractures (lineae) stained with sea salts and sulfates.',
          },
        },
      ],
      core: {
        it: 'Nucleo ferro-nichel sotto un mantello roccioso che potrebbe ancora scambiare calore e nutrienti chimici con l’oceano sovrastante.',
        en: 'Iron-nickel core beneath a silicate mantle that may exchange heat and chemical nutrients directly with the ocean above.',
      },
      surface: {
        it: 'Giovane (40–90 milioni di anni), quasi priva di rilievi e crateri: placche di ghiaccio fratturate e "terreni caotici" dovuti a risalite di acqua più calda.',
        en: 'Remarkably young (40–90 Myr) and smooth, marked by fractured ice rafts and chaos terrains linked to warm upwelling water.',
      },
      atmosphere: {
        it: 'Tenuissima esosfera di ossigeno molecolare (O₂), generata non da esseri viventi ma dalle radiazioni gioviane che spezzano le molecole di ghiaccio d’acqua.',
        en: 'Ultra-thin oxygen (O₂) exosphere produced non-biologically as Jupiter’s radiation splits surface water-ice molecules.',
      },
      magneticField: {
        it: 'Possiede un campo magnetico indotto da Giove — la prova principale dell’esistenza di un oceano globale di acqua salata elettricamente conduttiva.',
        en: 'Exhibits an induced magnetic field reacting to Jupiter — the smoking-gun proof of a global electrically conductive salty ocean.',
      },
    },
    missions: [
      {
        name: 'Galileo',
        agency: 'NASA',
        years: '1995–2003',
        status: 'completed',
        role: {
          it: 'Rilevò il campo magnetico indotto e fotografò il ghiaccio fratturato, provando la presenza dell’oceano sotterraneo.',
          en: 'Detected the induced magnetic signature and fractured ice crust confirming Europa’s subsurface ocean.',
        },
      },
      {
        name: 'Europa Clipper',
        agency: 'NASA',
        years: '2024–2034+',
        status: 'active',
        role: {
          it: 'Lanciata nell’ottobre 2024, arriverà nel 2030 per compiere quasi 50 sorvoli con radar, spettrometri e analizzatori di polveri.',
          en: 'Launched in October 2024 to arrive in 2030 and run nearly 50 close flybys with ice-penetrating radar and chemistry sensors.',
        },
      },
      {
        name: 'JUICE',
        agency: 'ESA',
        years: '2023–2035',
        status: 'active',
        role: {
          it: 'Effettuerà due sorvoli mirati di Europa per misurarne lo spessore del ghiaccio e cercare composti organici.',
          en: 'Will execute two targeted Europa flybys to gauge ice-shell thickness and search for surface organics.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Europa unisce acqua liquida abbondante, chimica organica ed energia mareale: è uno dei candidati principali per cercare vita oltre la Terra.',
      en: 'Europa combines abundant liquid water, chemical ingredients, and tidal energy — making it a premier target in the search for extraterrestrial life.',
    },
    sources: ['NASA Europa Clipper & JPL SSD', 'ESA JUICE Science'],
  },
  {
    bodyId: 'ganymede',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1610', en: '1610'},
    discoveredBy: {it: 'Galileo Galilei', en: 'Galileo Galilei'},
    densityKgM3: 1942,
    escapeVelocityKmS: 2.74,
    history: {
      formation: {
        it: 'Formatasi ~4,5 miliardi di anni fa nella fascia esterna più fredda del disco di Giove, dove poté accumulare un’enorme massa di ghiaccio e roccia fino a superare Mercurio in diametro.',
        en: 'Formed ~4.5 billion years ago in the cooler outer Jovian disk, sweeping up enough rock and ice to grow wider than the planet Mercury.',
      },
      evolution: {
        it: 'Si differenziò completamente in nucleo metallico, mantello roccioso e strati di ghiaccio-oceano; antiche fasi tettoniche crearono terreni chiari solcati accanto a regioni scure antichissime.',
        en: 'Fully differentiated into a metallic core, rocky mantle, and ice-ocean shell; ancient tectonics sculpted bright grooved bands alongside dark cratered plains.',
      },
      futureFate: {
        it: 'Rimarrà la luna più grande del Sistema Solare per miliardi di anni, mantenendo il suo profondo oceano intrappolato tra strati di ghiaccio ad alta pressione.',
        en: 'Will remain the Solar System’s largest moon for billions of years, preserving its deep ocean sandwiched between high-pressure ice layers.',
      },
    },
    structure: {
      layers: [
        {
          id: 'iron_core',
          name: {it: 'Nucleo liquido ferro-solfuro', en: 'Liquid Iron-Sulfide Core'},
          radiusFraction: 0.32,
          colorHex: '#F59E0B',
          detail: {
            it: 'Genera un campo magnetico intrinseco: Ganimede è l’unica luna conosciuta ad averne uno proprio!',
            en: 'Generates an intrinsic magnetic field — Ganymede is the only known moon with its own magnetosphere.',
          },
        },
        {
          id: 'rock_mantle',
          name: {it: 'Mantello roccioso', en: 'Silicate Rock Mantle'},
          radiusFraction: 0.68,
          colorHex: '#64748B',
          detail: {
            it: 'Spesso mantello di silicati che separa il nucleo metallico dagli strati di acqua e ghiaccio.',
            en: 'Thick silicate mantle separating the metallic core from the overlying water-ice layers.',
          },
        },
        {
          id: 'deep_ocean',
          name: {it: 'Oceano salato e ghiacci ad alta pressione', en: 'Salty Ocean & High-Pressure Ices'},
          radiusFraction: 0.91,
          colorHex: '#0EA5E9',
          detail: {
            it: 'Oceano sotterraneo profondo ~100 km (forse a più livelli separati da ghiacci esotici densi).',
            en: '~100 km deep saltwater ocean, possibly stacked between dense high-pressure ice polymorphs.',
          },
        },
        {
          id: 'ice_crust',
          name: {it: 'Crosta di ghiaccio d’acqua', en: 'Water-Ice Crust'},
          radiusFraction: 1.0,
          colorHex: '#CBD5E1',
          detail: {
            it: 'Spessa ~150 km: alterna regioni scure ricche di crateri (Galileo Regio) a fasce chiare solcate.',
            en: '~150 km icy crust mixing ancient dark cratered terrains (Galileo Regio) with brighter grooved bands.',
          },
        },
      ],
      core: {
        it: 'Nucleo ferroso fuso in convezione attiva: è il motore dell’unica magnetosfera intrinseca mai scoperta attorno a una luna.',
        en: 'Convecting molten iron core powering the only intrinsic magnetosphere known on any moon.',
      },
      surface: {
        it: 'Composta per il 40% da antichi altopiani scuri cratereggiati e per il 60% da terreni più giovani e chiari incisi da creste tettoniche.',
        en: '40% ancient dark cratered regions and 60% younger bright icy plains carved by parallel tectonic ridges.',
      },
      atmosphere: {
        it: 'Tenuissima esosfera di ossigeno (O₂), ozono e vapore acqueo (rilevato dal telescopio Hubble nel 2021).',
        en: 'Tenuous exosphere of oxygen (O₂), ozone, and trace water vapor (confirmed by Hubble in 2021).',
      },
      magneticField: {
        it: 'Unico tra tutte le lune: crea una mini-magnetosfera dentro quella di Giove e genera fasce aurorali che oscillano rivelando l’oceano salato sottostante.',
        en: 'Unique among moons: carves a mini-magnetosphere inside Jupiter’s and produces rocking auroral ovals that reveal its buried ocean.',
      },
    },
    missions: [
      {
        name: 'Galileo',
        agency: 'NASA',
        years: '1995–2003',
        status: 'completed',
        role: {
          it: 'Scoprì il campo magnetico intrinseco di Ganimede e gli indizi del suo profondo oceano salato.',
          en: 'Discovered Ganymede’s intrinsic magnetic field and evidence of its deep subsurface saltwater ocean.',
        },
      },
      {
        name: 'Juno',
        agency: 'NASA',
        years: '2016–oggi',
        status: 'active',
        role: {
          it: 'Nel 2021 ha sorvolato Ganimede a ~1.000 km rivelando sali minerali e composti organici sul ghiaccio superficiale.',
          en: 'In 2021 flew ~1,000 km above Ganymede, identifying mineral salts and organic compounds on its icy crust.',
        },
      },
      {
        name: 'JUICE',
        agency: 'ESA',
        years: '2023–2035',
        status: 'active',
        role: {
          it: 'Nel dicembre 2034 diventerà la prima sonda nella storia a entrare in orbita attorno a una luna diversa dalla nostra.',
          en: 'In December 2034 will become the first spacecraft in history to enter orbit around a moon other than Earth’s.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Più grande di Mercurio, Ganimede è l’unica luna con un proprio campo magnetico ed è il traguardo storico della missione europea ESA JUICE.',
      en: 'Larger than Mercury, Ganymede is the only moon with its own magnetic field and the historic orbital target of ESA’s JUICE mission.',
    },
    sources: ['NASA Ganymede Overview & JPL SSD', 'ESA JUICE Mission Science'],
  },
  {
    bodyId: 'callisto',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1610', en: '1610'},
    discoveredBy: {it: 'Galileo Galilei', en: 'Galileo Galilei'},
    densityKgM3: 1834,
    escapeVelocityKmS: 2.44,
    history: {
      formation: {
        it: 'Formatasi lentamente alla periferia del disco di Giove (~4,5 Ga), restò troppo fredda per fondersi del tutto: per questo roccia e ghiaccio rimasero in gran parte mescolati.',
        en: 'Formed slowly on the frigid outskirts of Jupiter’s disk (~4.5 Ga), staying too cool to melt completely — leaving rock and ice largely mixed.',
      },
      evolution: {
        it: 'Non essendo coinvolta nella risonanza mareale di Io, Europa e Ganimede, non ha mai avuto tettonica o vulcanismo: ogni cratere da 4 miliardi di anni è rimasto impresso.',
        en: 'Sitting outside the Io-Europa-Ganymede tidal resonance, it avoided volcanism and tectonics, preserving 4 billion years of impact scars.',
      },
      futureFate: {
        it: 'Resterà una capsula del tempo geologicamente immobile e la base naturale più sicura del sistema gioviano grazie alla bassa radiazione.',
        en: 'Will remain a frozen geological time capsule and the lowest-radiation staging ground for future exploration of the Jovian system.',
      },
    },
    structure: {
      layers: [
        {
          id: 'mixed_core',
          name: {it: 'Nucleo parzialmente differenziato', en: 'Partially Differentiated Core'},
          radiusFraction: 0.45,
          colorHex: '#57534E',
          detail: {
            it: 'Miscela compressa di rocce silicatiche e ghiaccio senza un grande nucleo metallico netto.',
            en: 'Compressed mixture of silicate rock and ice lacking a sharp metallic core.',
          },
        },
        {
          id: 'ice_rock_mantle',
          name: {it: 'Mantello misto roccia-ghiaccio', en: 'Mixed Rock-Ice Mantle'},
          radiusFraction: 0.88,
          colorHex: '#78716C',
          detail: {
            it: 'Composto quasi al 50% da roccia e al 50% da ghiaccio d’acqua primitivo.',
            en: 'Nearly equal proportions of primitive silicate rock and water ice.',
          },
        },
        {
          id: 'possible_ocean',
          name: {it: 'Possibile oceano salato profondo', en: 'Suspected Deep Salty Ocean'},
          radiusFraction: 0.94,
          colorHex: '#0369A1',
          detail: {
            it: 'Dati magnetici di Galileo suggeriscono uno strato di acqua salata (forse arricchita di ammoniaca) a 100–200 km di profondità.',
            en: 'Galileo magnetic readings hint at a deep salty water-ammonia ocean 100–200 km down.',
          },
        },
        {
          id: 'ancient_crust',
          name: {it: 'Crosta antica iper-craterizzata', en: 'Ancient Cratered Ice-Dust Crust'},
          radiusFraction: 1.0,
          colorHex: '#A8A29E',
          detail: {
            it: 'Ghiaccio sporco di polveri scure e silicati con enormi bacini concentrici come Valhalla (3.800 km).',
            en: 'Dust-darkened water ice stamped with giant multi-ring basins like Valhalla (3,800 km wide).',
          },
        },
      ],
      core: {
        it: 'Interno solo parzialmente separato: la gravità misurata da Galileo conferma che Callisto non si è mai scaldata quanto Ganimede.',
        en: 'Only partially differentiated interior: Galileo gravity tracking proved Callisto never heated as deeply as Ganymede.',
      },
      surface: {
        it: 'La superficie più antica e densamente cratereggiata del Sistema Solare, punteggiata da pinnacoli luminosi di ghiaccio esposti dalla sublimazione.',
        en: 'The oldest, most heavily cratered surface in the Solar System, studded with bright ice knobs left behind by sublimation.',
      },
      atmosphere: {
        it: 'Esosfera estremamente rarefatta composta principalmente da anidride carbonica (CO₂) e tracce di ossigeno molecolare.',
        en: 'Extremely tenuous exosphere made mostly of carbon dioxide (CO₂) with trace molecular oxygen.',
      },
      magneticField: {
        it: 'Nessun campo intrinseco; mostra una risposta magnetica indotta compatibile con un oceano profondo o con la ionosfera.',
        en: 'No intrinsic field; displays a subtle induced magnetic response hinting at either a buried ocean or ionospheric currents.',
      },
    },
    missions: [
      {
        name: 'Voyager 1 & Galileo',
        agency: 'NASA',
        years: '1979 / 1996–2001',
        status: 'completed',
        role: {
          it: 'Mapparono il bacino Valhalla e scoprirono la struttura interna non differenziata e gli indizi di un oceano profondo.',
          en: 'Mapped Valhalla Basin and uncovered its unmelted interior structure plus magnetic hints of a deep ocean.',
        },
      },
      {
        name: 'JUICE',
        agency: 'ESA',
        years: '2031–2034',
        status: 'active',
        role: {
          it: 'Eseguirà ben 21 sorvoli ravvicinati di Callisto per usarne la gravità e verificare definitivamente l’esistenza del suo oceano.',
          en: 'Will conduct 21 close Callisto flybys for gravity assists while definitively testing whether a subsurface ocean exists.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Callisto è un fossile intatto di 4 miliardi di anni e, stando fuori dalle fasce di radiazioni di Giove, è il miglior candidato per future basi umane nel sistema gioviano.',
      en: 'Callisto is an untouched 4-billion-year-old time capsule — and orbiting outside Jupiter’s harshest radiation belts makes it the safest spot for future bases.',
    },
    sources: ['NASA Callisto Overview & JPL SSD', 'ESA JUICE Mission Science'],
  },
  {
    bodyId: 'saturn',
    age: {it: '~4,5 miliardi di anni (anelli: ~100–400 Ma)', en: '~4.5 billion years (rings: ~100–400 Myr)'},
    discoveryYear: {it: 'Noto dall’antichità (anelli visti nel 1610)', en: 'Known since antiquity (rings first seen in 1610)'},
    discoveredBy: {it: 'Osservazione diretta; anelli compresi da Christiaan Huygens (1655)', en: 'Direct observation; ring geometry solved by Christiaan Huygens (1655)'},
    densityKgM3: 687,
    escapeVelocityKmS: 35.5,
    history: {
      formation: {
        it: 'Formatosi ~4,5 miliardi di anni fa subito dopo Giove, catturando idrogeno ed elio su un nucleo di rocce e ghiacci.',
        en: 'Formed ~4.5 billion years ago right after Jupiter, sweeping up a massive hydrogen-helium envelope around a rock-ice core.',
      },
      evolution: {
        it: 'I dati di Cassini indicano che i suoi anelli luminosi appaiono sorprendentemente giovani (100–400 milioni di anni), forse nati dalla distruzione di una luna ghiacciata o di una cometa (anche se l’età esatta resta oggetto di ricerca).',
        en: 'Cassini data indicate its pristine icy rings appear surprisingly young (~100–400 million years old), likely born from a shattered icy moon or comet, though researchers still debate their exact age.',
      },
      futureFate: {
        it: 'Il fenomeno della "pioggia degli anelli" (ring rain) trascina ghiaccio verso l’atmosfera: tra ~100–300 milioni di anni gli anelli svaniranno, mentre il pianeta sopravviverà anche al Sole gigante rossa.',
        en: 'Magnetic "ring rain" is steadily draining ice into Saturn’s clouds: its rings may vanish within ~100–300 million years, though Saturn itself will outlast the red-giant Sun.',
      },
    },
    structure: {
      layers: [
        {
          id: 'core',
          name: {it: 'Nucleo denso roccia-ghiaccio', en: 'Dense Rock-Ice Core'},
          radiusFraction: 0.28,
          colorHex: '#FDE68A',
          detail: {
            it: 'Secondo la sismologia degli anelli di Cassini è un nucleo diffuso ricco di ghiacci, silicati e metalli (~17 masse terrestri).',
            en: 'Cassini ring seismology revealed a diffuse core of rock, metal, and ice (~17 Earth masses).',
          },
        },
        {
          id: 'metallic_h',
          name: {it: 'Idrogeno metallico liquido', en: 'Liquid Metallic Hydrogen'},
          radiusFraction: 0.62,
          colorHex: '#60A5FA',
          detail: {
            it: 'Strato conduttore dove si forma anche "pioggia di elio" che rilascia calore interno extra.',
            en: 'Conductive metallic layer where settling helium rain releases extra internal warmth.',
          },
        },
        {
          id: 'molecular_h',
          name: {it: 'Idrogeno molecolare liquido', en: 'Liquid Molecular Hydrogen'},
          radiusFraction: 0.93,
          colorHex: '#D97706',
          detail: {
            it: 'Involucro fluido profondo privo di crosta solida.',
            en: 'Deep supercritical fluid hydrogen-helium envelope with no solid surface.',
          },
        },
        {
          id: 'atmosphere',
          name: {it: 'Nubi dorate e corrente esagonale', en: 'Golden Clouds & Polar Hexagon'},
          radiusFraction: 1.0,
          colorHex: '#F3E5AB',
          detail: {
            it: '96% idrogeno, 3% elio e velature di ammoniaca con venti equatoriali fino a 1.800 km/h e l’esagono polare nord.',
            en: '96% hydrogen, 3% helium, and ammonia haze decks with 1,800 km/h winds and the north-polar hexagon.',
          },
        },
      ],
      core: {
        it: 'Nucleo sfumato e caldissimo (~11.700 °C) di rocce e ghiacci, scoperto misurando minuscole onde gravitazionali negli anelli.',
        en: 'Diffuse ~11,700 °C core of rock and ice mapped by measuring subtle gravity ripples inside Saturn’s rings.',
      },
      surface: {
        it: 'Nessuna superficie solida: è il pianeta meno denso del Sistema Solare (687 kg/m³, meno dell’acqua liquida).',
        en: 'No solid surface: the least dense planet in the Solar System (687 kg/m³ — less dense than liquid water).',
      },
      atmosphere: {
        it: '96% idrogeno, 3% elio e tracce di metano e ammoniaca; percorre il polo nord una corrente a getto esagonale larga 29.000 km.',
        en: '96% hydrogen, 3% helium, plus trace methane and ammonia, crowned by a persistent 29,000 km hexagonal jet stream.',
      },
      magneticField: {
        it: 'Unico nel Sistema Solare perché quasi perfettamente allineato con l’asse di rotazione (scarto < 0,1°).',
        en: 'Uniquely aligned almost perfectly with its spin axis (tilt < 0.1°), powering bright ultraviolet auroras.',
      },
    },
    missions: [
      {
        name: 'Pioneer 11 & Voyager 1–2',
        agency: 'NASA',
        years: '1979–1981',
        status: 'completed',
        role: {
          it: 'Rivelarono migliaia di sottili anelli, l’esagono polare e nuove lune pastore.',
          en: 'Revealed thousands of intricate ringlets, shepherd moons, and the north-polar hexagon.',
        },
      },
      {
        name: 'Cassini–Huygens',
        agency: 'NASA / ESA / ASI',
        years: '2004–2017',
        status: 'completed',
        role: {
          it: '294 orbite in 13 anni con contributo chiave italiano (antenna ad alto guadagno e radar): svelò i geyser di Encelado, i mari di Titano e l’età giovane degli anelli.',
          en: '13 years and 294 orbits with major Italian (ASI) hardware: discovered Enceladus’s geysers, Titan’s seas, and the rings’ youth.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Saturno ha densità inferiore all’acqua e detiene il record di lune (274+), ma i suoi splendidi anelli sono un fenomeno giovane e temporaneo che scomparirà entro 300 milioni di anni.',
      en: 'Saturn is less dense than water and holds the moon record (274+), yet its iconic rings are surprisingly young and will fade within ~100–300 million years.',
    },
    sources: ['NASA Saturn Fact Sheet & Cassini Science', 'ESA / ASI Cassini–Huygens Archive'],
  },
  {
    bodyId: 'titan',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1655', en: '1655'},
    discoveredBy: {it: 'Christiaan Huygens', en: 'Christiaan Huygens'},
    densityKgM3: 1880,
    escapeVelocityKmS: 2.64,
    history: {
      formation: {
        it: 'Formatasi ~4,5 miliardi di anni fa attorno a Saturno da ghiaccio d’acqua, ammoniaca, metano e rocce silicatiche.',
        en: 'Formed ~4.5 billion years ago around Saturn from water ice, ammonia, methane, and silicate rock.',
      },
      evolution: {
        it: 'La fotolisi solare del metano nell’alta atmosfera ha prodotto una densa foschia organica arancione e dune di idrocarburi, mentre il ciclo del metano scava fiumi e riempie grandi mari polari (Kraken Mare).',
        en: 'Sunlight breaking up upper-atmosphere methane forged thick orange organic haze and dunes, while methane rainfall carved rivers feeding polar seas like Kraken Mare.',
      },
      futureFate: {
        it: 'Tra ~5 miliardi di anni, quando il Sole si espanderà in gigante rossa, Titano potrebbe riscaldarsi per qualche centinaio di milioni di anni fino a sciogliere i ghiacci superficiali in una breve "primavera cosmica".',
        en: 'In ~5 billion years a red-giant Sun could warm Titan enough to melt its surface water-ammonia ice for a brief cosmic window of temperate conditions.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rock_core',
          name: {it: 'Nucleo roccioso idrato', en: 'Hydrated Rocky Core'},
          radiusFraction: 0.65,
          colorHex: '#78716C',
          detail: {
            it: 'Ampio nucleo di silicati idrati di ~2.000 km di raggio.',
            en: 'Large ~2,000 km core of hydrated silicate rock.',
          },
        },
        {
          id: 'high_pressure_ice',
          name: {it: 'Ghiaccio ad alta pressione', en: 'High-Pressure Ice Shell'},
          radiusFraction: 0.78,
          colorHex: '#475569',
          detail: {
            it: 'Strato compatto di ghiaccio esotico che separa la roccia dall’oceano liquido.',
            en: 'Dense exotic ice phase separating the rocky core from the liquid ocean.',
          },
        },
        {
          id: 'sub_ocean',
          name: {it: 'Oceano sotterraneo acqua-ammoniaca', en: 'Subsurface Water-Ammonia Ocean'},
          radiusFraction: 0.9,
          colorHex: '#0284C7',
          detail: {
            it: 'Vasto oceano globale di acqua liquida e ammoniaca a ~100 km sotto la superficie ghiacciata.',
            en: 'Global liquid water-ammonia ocean ~100 km beneath the frozen crust.',
          },
        },
        {
          id: 'crust_atmo',
          name: {it: 'Crosta di ghiaccio e atmosfera di N₂/CH₄', en: 'Ice Crust & Dense N₂/CH₄ Sky'},
          radiusFraction: 1.0,
          colorHex: '#E09F3E',
          detail: {
            it: 'Ghiaccio d’acqua duro come roccia, laghi di metano-etano e atmosfera 1,45 volte più densa di quella terrestre.',
            en: 'Bedrock-hard water ice, liquid methane-ethane seas, and an atmosphere 1.45× thicker than Earth’s.',
          },
        },
      ],
      core: {
        it: 'Nucleo di silicati idrati sotto ghiaccio ad alta pressione e un oceano globale di acqua liquida.',
        en: 'Hydrated silicate core capped by high-pressure ice and a global liquid water ocean.',
      },
      surface: {
        it: 'Unico corpo oltre alla Terra con liquidi stabili in superficie: mari e fiumi di metano ed etano liquidi, dune organiche equatoriali e "ciottoli" arrotondati di ghiaccio d’acqua.',
        en: 'Only world beyond Earth with stable surface liquids: methane-ethane seas, equatorial organic dunes, and river-rounded water-ice cobbles.',
      },
      atmosphere: {
        it: '95% azoto e 5% metano con pressione al suolo di 1,45 bar e foschie di idrocarburi complessi (toline) simili alla chimica della Terra primordiale.',
        en: '95% nitrogen and 5% methane at 1.45 bar surface pressure, shrouded in complex hydrocarbon hazes (tholins) echoing early Earth.',
      },
      magneticField: {
        it: 'Nessun campo proprio; orbita quasi sempre dentro la magnetosfera protettiva di Saturno.',
        en: 'No intrinsic field; spends ~95% of its orbit sheltered inside Saturn’s magnetosphere.',
      },
    },
    missions: [
      {
        name: 'Cassini–Huygens',
        agency: 'NASA / ESA / ASI',
        years: '2004–2017',
        status: 'completed',
        role: {
          it: 'Nel gennaio 2005 il lander ESA Huygens atterrò su Titano (atterraggio più lontano di sempre), mentre Cassini mappò i mari di metano col radar.',
          en: 'In January 2005 ESA’s Huygens achieved humanity’s farthest landing while Cassini radar-mapped Titan’s liquid seas.',
        },
      },
      {
        name: 'Dragonfly',
        agency: 'NASA',
        years: '2028–2036',
        status: 'planned',
        role: {
          it: 'Drone-ottocottero a energia nucleare (lancio luglio 2028, arrivo 2034) che volerà tra dune e crateri studiando la chimica prebiotica.',
          en: 'Car-sized nuclear rotorcraft (July 2028 launch, 2034 arrival) that will fly across dunes and Selk Crater studying prebiotic chemistry.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Titano è un "laboratorio prebiotico" congelato: ha atmosfera densa di azoto, piogge e mari di metano in superficie e un oceano d’acqua liquida nel sottosuolo.',
      en: 'Titan is a deep-frozen prebiotic lab: a thick nitrogen sky, surface methane rain and seas, and a hidden liquid water ocean below.',
    },
    sources: ['NASA Titan Overview & Dragonfly Mission', 'ESA Huygens Mission Archive'],
  },
  {
    bodyId: 'enceladus',
    age: {it: '~4,5 miliardi di anni (o più giovane secondo modelli degli anelli)', en: '~4.5 billion years (or younger in ring-origin models)'},
    discoveryYear: {it: '1789', en: '1789'},
    discoveredBy: {it: 'William Herschel', en: 'William Herschel'},
    densityKgM3: 1610,
    escapeVelocityKmS: 0.24,
    history: {
      formation: {
        it: 'Formatasi nel sistema di Saturno da ghiaccio d’acqua puro e roccia porosa; la risonanza orbitale 2:1 con la luna Dione mantiene attivo il suo calore interno.',
        en: 'Formed in Saturn’s system from pure water ice and porous rock; a 2:1 orbital resonance with Dione keeps its interior flexed and warm.',
      },
      evolution: {
        it: 'L’attrito mareale ha fuso un oceano globale sotto il guscio ghiacciato e aperto al polo sud quattro grandi fratture ("Tiger Stripes") da cui eruttano geyser supersonici.',
        en: 'Tidal heating sustained a global ocean and cracked four south-polar "Tiger Stripes" canyons venting supersonic water-ice geysers.',
      },
      futureFate: {
        it: 'Continuerà a rifornire l’anello E di Saturno finché la risonanza con Dione e il calore interno manterranno liquido il suo oceano.',
        en: 'Will keep replenishing Saturn’s E ring as long as orbital resonance with Dione keeps its ocean thawed.',
      },
    },
    structure: {
      layers: [
        {
          id: 'porous_core',
          name: {it: 'Nucleo roccioso poroso', en: 'Porous Rocky Core'},
          radiusFraction: 0.72,
          colorHex: '#64748B',
          detail: {
            it: 'Roccia permeata d’acqua calda con sorgenti idrotermali sul fondale oceanico (>90 °C).',
            en: 'Water-permeated rock hosting >90 °C alkaline hydrothermal vents on the seafloor.',
          },
        },
        {
          id: 'global_ocean',
          name: {it: 'Oceano salato globale', en: 'Global Saltwater Ocean'},
          radiusFraction: 0.88,
          colorHex: '#0EA5E9',
          detail: {
            it: 'Oceano ricco di sali, idrogeno molecolare, fosfati e molecole organiche complesse.',
            en: 'Salty ocean rich in molecular hydrogen, phosphates, and complex organic molecules.',
          },
        },
        {
          id: 'ice_crust',
          name: {it: 'Guscio di ghiaccio puro', en: 'Pure Water-Ice Shell'},
          radiusFraction: 1.0,
          colorHex: '#F8FAFC',
          detail: {
            it: 'Spesso ~20–25 km all’equatore ma appena ~5 km al polo sud, dove esplodono i geyser.',
            en: '~20–25 km thick at the equator yet thinning to ~5 km at the south pole where plumes erupt.',
          },
        },
      ],
      core: {
        it: 'Nucleo silicatico poroso e caldo: Cassini ha rilevato nanoparticelle di silice e idrogeno gassoso nei geyser, prove dirette di camini idrotermali sottomarini.',
        en: 'Warm porous silicate core: Cassini detected silica nanoparticles and H₂ gas in the plumes — direct proof of seafloor hydrothermal vents.',
      },
      surface: {
        it: 'Bianca come neve appena caduta (albedo ~99%), continuamente spolverata dai cristalli di ghiaccio che ricadono dai geyser polari.',
        en: 'Fresh-snow white (~99% reflectivity), constantly repainted by falling ice crystals from its south-polar plumes.',
      },
      atmosphere: {
        it: 'Nessuna atmosfera globale stabile, ma una densa nube locale di vapore acqueo, CO₂, metano e ammoniaca concentrata sopra i geyser del polo sud.',
        en: 'No global atmosphere, only a localized south-polar plume cloud of water vapor, CO₂, methane, and ammonia.',
      },
      magneticField: {
        it: 'Nessun campo proprio, ma i pennacchi ionizzati piegano localmente le linee del campo magnetico di Saturno.',
        en: 'No intrinsic dipole, though ionized plume gases visibly bend Saturn’s surrounding magnetic field lines.',
      },
    },
    missions: [
      {
        name: 'Voyager 2',
        agency: 'NASA',
        years: '1981',
        status: 'completed',
        role: {
          it: 'Rivelò una superficie sorprendentemente liscia e riflettente, suggerendo attività geologica recente.',
          en: 'Revealed an unexpectedly smooth, bright surface hinting at recent geological resurfacing.',
        },
      },
      {
        name: 'Cassini',
        agency: 'NASA / ESA / ASI',
        years: '2005–2015',
        status: 'completed',
        role: {
          it: 'Scoprì i geyser e li attraversò "assaggiando" direttamente l’oceano sotterraneo: trovò acqua, energia, sali, fosforo e composti organici.',
          en: 'Discovered and flew right through the plumes, sampling liquid water, energy, salts, phosphorus, and organics directly from the ocean.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Encelado è l’unico mondo oceanico extraterrestre di cui abbiamo già "campionato" l’acqua nello spazio: contiene tutti gli ingredienti chimici fondamentali per la vita.',
      en: 'Enceladus is the only alien ocean world whose water we have already sampled in space — revealing every major chemical ingredient for life.',
    },
    sources: ['NASA Enceladus Overview & Cassini Science', 'ESA Solar System Science'],
  },
  {
    bodyId: 'iapetus',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1671', en: '1671'},
    discoveredBy: {it: 'Giovanni Domenico Cassini', en: 'Giovanni Domenico Cassini'},
    densityKgM3: 1088,
    escapeVelocityKmS: 0.57,
    history: {
      formation: {
        it: 'Nato ~4,5 miliardi di anni fa nella regione esterna del disco circumplanetario di Saturno, accumulando circa l’80% di ghiaccio d’acqua e il 20% di rocce silicatiche.',
        en: 'Formed ~4.5 billion years ago in the outer reaches of Saturn’s circumplanetary disk from roughly 80% water ice and 20% rocky silicates.',
      },
      evolution: {
        it: 'La rotazione sincrona portò l’emisfero anteriore a intercettare polvere scura espulsa dall’anello di Febe; assorbendo più luce solare, il ghiaccio sublimò e migrò verso l’emisfero posteriore luminoso (segregazione termica).',
        en: 'Tidal locking caused its leading hemisphere to sweep up dark dust from Phoebe’s ring; warming in sunlight drove runaway ice sublimation toward the bright trailing side.',
      },
      futureFate: {
        it: 'La sua orbita esterna a 3,56 milioni di km è stabile per miliardi di anni, mantenendo pressoché invariata la sua spettacolare dicotomia bianco-nera.',
        en: 'Its wide 3.56 million km orbit will remain stable for billions of years, preserving its stark black-and-white dichotomy.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rock_ice_core',
          name: {it: 'Nucleo misto roccia-ghiaccio', en: 'Mixed Rock-Ice Core'},
          radiusFraction: 0.45,
          colorHex: '#64748B',
          detail: {
            it: 'Nucleo parzialmente differenziato di silicati idrati e ghiacci ad alta pressione.',
            en: 'Partially differentiated interior of hydrated silicates and compressed ices.',
          },
        },
        {
          id: 'icy_mantle',
          name: {it: 'Mantello rigido di ghiaccio d’acqua', en: 'Rigid Water-Ice Mantle'},
          radiusFraction: 0.9,
          colorHex: '#94A3B8',
          detail: {
            it: 'Spesso involucro freddo che conserva una forma leggermente schiacciata fossile di una rotazione iniziale più rapida.',
            en: 'Thick, cold water-ice mantle preserving a fossil oblate bulge from faster primordial rotation.',
          },
        },
        {
          id: 'dichotomy_crust',
          name: {it: 'Crosta dicotomica e cresta equatoriale', en: 'Dichotomous Crust & Equatorial Ridge'},
          radiusFraction: 1.0,
          colorHex: '#CBD5E1',
          detail: {
            it: 'Contrasto estremo tra la fuligginosa Cassini Regio (albedo 0,04) e le luminose distese ghiacciate di Roncevaux Terra (albedo 0,6).',
            en: 'Sharp contrast between soot-dark Cassini Regio (albedo 0.04) and gleaming icy highlands of Roncevaux Terra (albedo 0.6).',
          },
        },
      ],
      core: {
        it: 'Rocce silicatiche disperse o concentrate in un nucleo freddo a bassa densità media (1.088 kg/m³).',
        en: 'Silicate rock concentrated toward a cold interior consistent with its low bulk density (1,088 kg/m³).',
      },
      surface: {
        it: 'Divisa in due emisferi opposti e cinta lungo l’equatore da una catena montuosa alta fino a 20 km e larga 200 km.',
        en: 'Split into black-and-white hemispheres and belted along the equator by a 20 km tall mountain ridge.',
      },
      atmosphere: {
        it: 'Praticamente assente.',
        en: 'Virtually airless.',
      },
      magneticField: {
        it: 'Nessun campo magnetico intrinseco rilevato.',
        en: 'No intrinsic magnetic field detected.',
      },
    },
    missions: [
      {
        name: 'Voyager 1 & 2',
        agency: 'NASA',
        years: '1980–1981',
        status: 'completed',
        role: {
          it: 'Confermarono a distanza la netta differenza di luminosità tra l’emisfero scuro e quello ghiacciato.',
          en: 'Confirmed the dramatic brightness contrast between Iapetus’s dark leading and bright trailing hemispheres.',
        },
      },
      {
        name: 'Cassini',
        agency: 'NASA / ESA / ASI',
        years: '2004–2017',
        status: 'completed',
        role: {
          it: 'Nel 2007 sorvolò Giapeto a 1.640 km scoprendo la cresta equatoriale alta 20 km e spiegando il meccanismo di segregazione termica.',
          en: 'Flew 1,640 km past Iapetus in 2007, mapping its 20 km equatorial ridge and resolving the thermal ice-migration engine.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Giapeto è la "luna yin-yang" di Saturno: polvere scura catturata nello spazio e sublimazione solare hanno dipinto un emisfero nero carbone e uno bianco ghiaccio.',
      en: 'Iapetus is Saturn’s yin-yang moon: infalling dark dust and runaway solar sublimation painted one side coal-black and the other snow-white.',
    },
    sources: ['NASA JPL Planetary Satellite Parameters', 'NASA/ESA Cassini Iapetus Science'],
  },
  {
    bodyId: 'uranus',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1781', en: '1781'},
    discoveredBy: {it: 'William Herschel (primo pianeta scoperto col telescopio)', en: 'William Herschel (first planet discovered with a telescope)'},
    densityKgM3: 1270,
    escapeVelocityKmS: 21.3,
    history: {
      formation: {
        it: 'Formatosi ~4,5 miliardi di anni fa più vicino al Sole di oggi, migrò poi verso l’esterno. La sua enorme inclinazione assiale (97,8°) è attribuita a una o più collisioni catastrofiche con protopianeti grandi come la Terra.',
        en: 'Formed ~4.5 billion years ago closer to the Sun before migrating outward; its extreme 97.8° tilt was likely caused by one or more collisions with Earth-sized protoplanets.',
      },
      evolution: {
        it: 'Quell’antico impatto potrebbe aver disperso gran parte del suo calore interno, rendendo Urano insolitamente freddo e tranquillo rispetto a Nettuno.',
        en: 'That ancient trauma may have trapped or vented much of its internal heat, leaving Uranus unusually cold compared to Neptune.',
      },
      futureFate: {
        it: 'Sopravviverà indenne alla fase di gigante rossa del Sole e continuerà a ruotare coricato sul fianco per trilioni di anni.',
        en: 'Will survive the Sun’s red-giant phase intact, continuing its sideways roll around the remnant white dwarf for trillions of years.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rock_core',
          name: {it: 'Piccolo nucleo roccioso', en: 'Small Rocky Core'},
          radiusFraction: 0.22,
          colorHex: '#64748B',
          detail: {
            it: 'Nucleo compatto di silicati, ferro e nichel a ~5.000 °C.',
            en: 'Compact silicate-iron-nickel core heated to roughly 5,000 °C.',
          },
        },
        {
          id: 'ice_mantle',
          name: {it: 'Mantello fluido di "ghiacci" caldi', en: 'Hot Fluid "Ices" Mantle'},
          radiusFraction: 0.8,
          colorHex: '#0284C7',
          detail: {
            it: '80% della massa del pianeta: fluido denso e caldo di acqua, ammoniaca e metano (forse con pioggia di diamanti in profondità).',
            en: '~80% of the planet’s mass: hot, dense electrically conductive fluid of water, ammonia, and methane.',
          },
        },
        {
          id: 'atmo',
          name: {it: 'Atmosfera di H₂, He e metano', en: 'Hydrogen, Helium & Methane Sky'},
          radiusFraction: 1.0,
          colorHex: '#7FD1DE',
          detail: {
            it: '83% idrogeno, 15% elio e ~2% metano che assorbe la luce rossa donandogli il colore azzurro-ciano.',
            en: '83% hydrogen, 15% helium, and ~2% methane absorbing red sunlight to create its pale cyan hue.',
          },
        },
      ],
      core: {
        it: 'Nucleo roccioso relativamente piccolo (~0,5 masse terrestri) al centro di un immenso oceano fluido ad alta pressione.',
        en: 'Relatively modest rocky core (~0.5 Earth masses) beneath an immense high-pressure fluid mantle.',
      },
      surface: {
        it: 'Nessuna superficie solida: le nubi superiori di metano e acido solfidrico si fondono gradualmente nel mantello fluido caldo.',
        en: 'No solid surface: upper methane and hydrogen-sulfide clouds transition seamlessly into the hot fluid mantle.',
      },
      atmosphere: {
        it: 'La più fredda tra i pianeti (minime fino a −224 °C), con stagioni estreme lunghe 21 anni ciascuna e venti fino a 900 km/h.',
        en: 'Coldest planetary atmosphere (dipping to −224 °C), driving extreme 21-year seasons and winds up to 900 km/h.',
      },
      magneticField: {
        it: 'Bizzarro e fortemente asimmetrico: inclinato di 59° rispetto all’asse di rotazione e spostato dal centro, generato nel mantello fluido ionico.',
        en: 'Bizarrely tilted 59° from the spin axis and offset from the planet’s center, generated inside its conductive icy mantle.',
      },
    },
    missions: [
      {
        name: 'Voyager 2',
        agency: 'NASA',
        years: '1986',
        status: 'completed',
        role: {
          it: 'Unica sonda ad aver visitato Urano: scoprì 10 nuove lune, 2 nuovi anelli e il bizzarro campo magnetico inclinato.',
          en: 'Only spacecraft to visit Uranus so far, discovering 10 moons, 2 rings, and its lopsided magnetic field.',
        },
      },
      {
        name: 'JWST',
        agency: 'NASA / ESA / CSA',
        years: '2022–oggi',
        status: 'active',
        role: {
          it: 'Osserva nell’infrarosso gli anelli scuri, le lune interne e l’evoluzione della calotta polare stagionale di Urano.',
          en: 'Captures crisp infrared views of Uranus’s faint rings, inner moons, and evolving seasonal polar cap.',
        },
      },
      {
        name: 'Uranus Orbiter & Probe',
        agency: 'NASA',
        years: '2030s+',
        status: 'planned',
        role: {
          it: 'Missione ammiraglia indicata come massima priorità dal Decadal Survey USA per inviare un orbiter e una sonda atmosferica su Urano.',
          en: 'Flagship mission ranked top priority by the U.S. Planetary Decadal Survey to send an orbiter and atmospheric probe to Uranus.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Urano è il prototipo dei "giganti ghiacciati": composto soprattutto da fluidi di acqua, ammoniaca e metano, rotola sul fianco con stagioni estreme di 42 anni di luce e 42 di buio ai poli.',
      en: 'Uranus exemplifies the "ice giants": dominated by dense water-ammonia-methane fluids and rolling sideways through 42-year polar days and nights.',
    },
    sources: ['NASA Uranus Fact Sheet & Voyager 2 Archive', 'NASA/ESA JWST Science'],
  },
  {
    bodyId: 'miranda',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1948', en: '1948'},
    discoveredBy: {it: 'Gerard Kuiper', en: 'Gerard Kuiper'},
    densityKgM3: 1200,
    escapeVelocityKmS: 0.19,
    history: {
      formation: {
        it: 'Si è formata dal disco di ghiaccio e roccia attorno a Urano ~4,5 miliardi di anni fa, diventando la più interna delle sue cinque lune principali.',
        en: 'Accreted ~4.5 billion years ago from Uranus’s ice-rock disk as the innermost of its five major moons.',
      },
      evolution: {
        it: 'Passando in passato attraverso risonanze orbitali con Umbriel e Ariel, subì violente spinte mareali che deformarono la crosta (coronae) e forse crearono un oceano interno temporaneo.',
        en: 'Ancient orbital resonances with Umbriel and Ariel triggered violent tidal heating, fracturing huge coronae and possibly thawing a temporary subsurface ocean.',
      },
      futureFate: {
        it: 'Oggi la sua orbita è stabile e quasi circolare: il suo paesaggio estremo di scogliere resterà congelato nel tempo per miliardi di anni.',
        en: 'Now settled into a stable near-circular orbit, its dramatic cliffscape will remain frozen for billions of years.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rock_core',
          name: {it: 'Nucleo silicatico', en: 'Silicate Core'},
          radiusFraction: 0.48,
          colorHex: '#64748B',
          detail: {
            it: 'Roccia silicatica e composti organici che rappresentano quasi metà della sua massa.',
            en: 'Silicate rock and organic compounds making up nearly half its mass.',
          },
        },
        {
          id: 'ice_mantle',
          name: {it: 'Mantello di ghiaccio con antiche risalite', en: 'Convected Water-Ice Mantle'},
          radiusFraction: 0.9,
          colorHex: '#94A3B8',
          detail: {
            it: 'Ghiaccio deformato da antichi moti diapirici (risalite di ghiaccio più caldo) o da un antico oceano.',
            en: 'Water ice warped by ancient warm-ice upwelling (diapirism) or a past subsurface ocean.',
          },
        },
        {
          id: 'crust',
          name: {it: 'Crosta fratturata e Verona Rupes', en: 'Fractured Crust & Verona Rupes'},
          radiusFraction: 1.0,
          colorHex: '#E2E8F0',
          detail: {
            it: 'Mosaico di vecchi terreni craterizzati, fasce a V ("chevron") e la scogliera alta 20 km Verona Rupes.',
            en: 'Patchwork of cratered plains, chevron ridges, and the 20 km sheer ice cliff Verona Rupes.',
          },
        },
      ],
      core: {
        it: 'Nucleo roccioso relativamente piccolo rispetto al mantello ghiacciato (densità bassa di 1.200 kg/m³).',
        en: 'Modest rocky core wrapped in a thick water-ice mantle (low bulk density of 1,200 kg/m³).',
      },
      surface: {
        it: 'Uno dei paesaggi più drammatici del Sistema Solare: tre gigantesche "coronae" ovali e Verona Rupes, la scogliera più alta conosciuta.',
        en: 'One of the wildest terrains known: three giant oval coronae and Verona Rupes, the tallest cliff in the Solar System.',
      },
      atmosphere: {
        it: 'Completamente assente.',
        en: 'Completely airless.',
      },
      magneticField: {
        it: 'Nessun campo proprio rilevato.',
        en: 'No intrinsic magnetic field detected.',
      },
    },
    missions: [
      {
        name: 'Voyager 2',
        agency: 'NASA',
        years: '1986',
        status: 'completed',
        role: {
          it: 'Passò a soli 29.000 km da Miranda: le immagini dettagliate del suo emisfero sud lasciarono a bocca aperta i geologi.',
          en: 'Flew just 29,000 km past Miranda, revealing its astonishing southern hemisphere cliffs and coronae.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Nonostante sia larga solo 472 km, Miranda ha vissuto una storia geologica turbolenta che ha scolpito Verona Rupes, una parete di ghiaccio alta 20 km.',
      en: 'Despite being only 472 km across, Miranda endured intense tidal geology that carved Verona Rupes — a 20 km tall ice cliff.',
    },
    sources: ['NASA Miranda Overview & JPL SSD', 'NASA Voyager 2 Archive'],
  },
  {
    bodyId: 'titania',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1787', en: '1787'},
    discoveredBy: {it: 'William Herschel', en: 'William Herschel'},
    densityKgM3: 1711,
    escapeVelocityKmS: 0.77,
    history: {
      formation: {
        it: 'Formatasi ~4,5 miliardi di anni fa nella sub-nebulosa equatoriale di Urano dopo l’evento che inclinò il pianeta a 97,8°.',
        en: 'Formed ~4.5 billion years ago within Uranus’s equatorial sub-nebula after the giant impact tilted the planet to 97.8°.',
      },
      evolution: {
        it: 'Quando un possibile oceano profondo si congelò nel corso di miliardi di anni, l’espansione del ghiaccio spaccò la crosta creando enormi faglie distensive come Messina Chasmata.',
        en: 'As a putative deep subsurface ocean froze over billions of years, expanding ice cracked its crust into giant rift canyons like Messina Chasmata.',
      },
      futureFate: {
        it: 'Resterà ancorata in rotazione sincrona nel piano equatoriale di Urano, continuando a mostrare estati e inverni polari estremi di 42 anni.',
        en: 'Will stay tidally locked in Uranus’s equatorial plane, enduring 42-year polar summers and winters for billions of years.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rock_core',
          name: {it: 'Nucleo roccioso denso', en: 'Dense Silicate Rock Core'},
          radiusFraction: 0.65,
          colorHex: '#64748B',
          detail: {
            it: 'Occupa circa due terzi del raggio (~520 km), spiegando la densità elevata di 1.711 kg/m³.',
            en: 'Spans roughly two-thirds of the radius (~520 km), accounting for its high 1,711 kg/m³ bulk density.',
          },
        },
        {
          id: 'deep_brine',
          name: {it: 'Strato profondo ghiaccio/ammoniaca', en: 'Deep Ice-Ammonia Boundary'},
          radiusFraction: 0.78,
          colorHex: '#38BDF8',
          detail: {
            it: 'Possibile sottile strato residuo di acqua salina arricchita di ammoniaca al confine tra nucleo e mantello.',
            en: 'Possible thin residual liquid or ductile ammonia-water boundary layer between core and ice mantle.',
          },
        },
        {
          id: 'ice_mantle',
          name: {it: 'Mantello di ghiaccio d’acqua', en: 'Water-Ice Mantle'},
          radiusFraction: 0.94,
          colorHex: '#94A3B8',
          detail: {
            it: 'Ghiaccio d’acqua compatto misto a composti di carbonio e azoto.',
            en: 'Dense water-ice mantle mixed with carbon- and nitrogen-bearing volatiles.',
          },
        },
        {
          id: 'faulted_crust',
          name: {it: 'Crosta fratturata (Messina Chasmata)', en: 'Faulted Crust (Messina Chasmata)'},
          radiusFraction: 1.0,
          colorHex: '#CBD5E1',
          detail: {
            it: 'Crosta grigio-ghiaccio attraversata da valli tettoniche profonde fino a 5 km e lunghi bacini come Gertrude.',
            en: 'Greyish icy crust sliced by 5 km deep tectonic rifts and large impact basins such as Gertrude.',
          },
        },
      ],
      core: {
        it: 'Nucleo roccioso esteso (~66% del raggio, ~58% della massa totale di Titania).',
        en: 'Large rocky core (~66% of radius, ~58% of Titania’s total mass).',
      },
      surface: {
        it: 'Meno cratereggiata di Oberon ma solcata da canyon lunghi fino a 1.500 km e scarpate alte chilometri.',
        en: 'Less heavily cratered than Oberon, crisscrossed by 1,500 km long canyons and kilometer-high fault scarps.',
      },
      atmosphere: {
        it: 'Esosfera stagionale estremamente tenue di anidride carbonica vicino al punto subsolare.',
        en: 'Extremely tenuous seasonal carbon dioxide exosphere detected near subsolar latitudes.',
      },
      magneticField: {
        it: 'Non rilevato da Voyager 2; un eventuale strato salino profondo potrebbe generare deboli firme indotte per future sonde.',
        en: 'None detected by Voyager 2, though a deep brine layer could produce induced magnetic signatures for future orbiters.',
      },
    },
    missions: [
      {
        name: 'Voyager 2',
        agency: 'NASA',
        years: '1986',
        status: 'completed',
        role: {
          it: 'Sorvolò Titania a ~365.000 km fotografando circa il 40% della superficie e rivelando Messina Chasmata.',
          en: 'Flew ~365,000 km past Titania, imaging ~40% of its surface and revealing the giant Messina Chasmata rift system.',
        },
      },
      {
        name: 'Uranus Orbiter and Probe',
        agency: 'NASA',
        years: '2030s–2040s',
        status: 'planned',
        role: {
          it: 'Missione prioritaria del Decadal Survey dedicata a mappare l’emisfero nord di Titania e cercare oceani interni.',
          en: 'Top-priority Decadal Survey flagship concept designed to map Titania’s northern hemisphere and probe for a subsurface ocean.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Titania è la regina delle lune di Urano: orbita allineata agli anelli inclinati a 97,8° e mostra cicatrici tettoniche gigantesche lasciate dal congelamento interno.',
      en: 'Titania is Uranus’s largest moon, orbiting aligned with its 97.8° rings and scarred by global tectonic rifts left by interior freezing.',
    },
    sources: ['NASA JPL Planetary Satellite Parameters', 'NASA Voyager 2 Science'],
  },
  {
    bodyId: 'neptune',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1846', en: '1846'},
    discoveredBy: {it: 'Predetto da Urbain Le Verrier e John Couch Adams; osservato da Johann Galle', en: 'Predicted by Urbain Le Verrier & John Couch Adams; spotted by Johann Galle'},
    densityKgM3: 1638,
    escapeVelocityKmS: 23.5,
    history: {
      formation: {
        it: 'Nato ~4,5 miliardi di anni fa più vicino al Sole, migrò poi verso l’esterno fino a 30 UA, spingendo Plutone e migliaia di corpi della Fascia di Kuiper in risonanze orbitali e catturando Tritone.',
        en: 'Born ~4.5 billion years ago closer to the Sun before migrating out to 30 AU, herding Pluto and Kuiper Belt worlds into resonances and capturing Triton.',
      },
      evolution: {
        it: 'A differenza di Urano, irradia 2,6 volte più calore interno di quanto riceva dal Sole, alimentando la meteorologia più violenta del Sistema Solare.',
        en: 'Unlike Uranus, it radiates 2.6× more internal heat than it receives from the Sun, driving the most violent weather in the Solar System.',
      },
      futureFate: {
        it: 'Resterà stabile per miliardi di anni; tra ~3,6 miliardi di anni la cattura mareale di Tritone regalerà a Nettuno un grandioso sistema di anelli paragonabile a quello di Saturno.',
        en: 'Its orbit will stay stable for billions of years, and in ~3.6 billion years Triton’s tidal breakup may crown Neptune with Saturn-class rings.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rock_core',
          name: {it: 'Nucleo roccioso-metallico', en: 'Rocky-Metallic Core'},
          radiusFraction: 0.25,
          colorHex: '#64748B',
          detail: {
            it: 'Circa 1,2 masse terrestri di silicati e ferro a oltre 5.000 °C.',
            en: 'Roughly 1.2 Earth masses of rock and metal exceeding 5,000 °C.',
          },
        },
        {
          id: 'ice_mantle',
          name: {it: 'Mantello fluido di acqua, NH₃ e CH₄', en: 'Fluid Water-Ammonia-Methane Mantle'},
          radiusFraction: 0.82,
          colorHex: '#1D4ED8',
          detail: {
            it: 'Fluido ionico caldo e super-denso ad altissima pressione; i modelli suggeriscono cristalli di diamante che precipitano verso il nucleo.',
            en: 'Super-dense hot ionic fluid where extreme pressures may compress methane carbon into sinking diamond rain.',
          },
        },
        {
          id: 'atmo',
          name: {it: 'Atmosfera blu e venti supersonici', en: 'Blue Sky & Supersonic Winds'},
          radiusFraction: 1.0,
          colorHex: '#3B82F6',
          detail: {
            it: '80% idrogeno, 19% elio e ~1,5% metano con cirri bianchi di metano ghiacciato e venti oltre 2.100 km/h.',
            en: '80% hydrogen, 19% helium, and ~1.5% methane with bright methane-ice cirrus clouds and 2,100+ km/h winds.',
          },
        },
      ],
      core: {
        it: 'Nucleo roccioso caldo che, insieme alla contrazione gravitazionale, fornisce forte energia interna al pianeta.',
        en: 'Hot rocky core and slow gravitational contraction powering vigorous internal heat flow.',
      },
      surface: {
        it: 'Privo di superficie solida: le nubi di metano passano gradualmente a un oceano fluido caldo e ad alta pressione.',
        en: 'No solid ground: cold methane clouds transition smoothly into a hot, high-pressure fluid interior.',
      },
      atmosphere: {
        it: 'Venti supersonici fino a 2.100 km/h e gigantesche tempeste scure che compaiono e svaniscono nell’arco di pochi anni (osservate da Voyager 2 e Hubble).',
        en: 'Supersonic 2,100 km/h winds and giant dark vortices that form and dissipate over several years (tracked by Voyager 2 and Hubble).',
      },
      magneticField: {
        it: 'Inclinato di 47° rispetto all’asse di rotazione e molto decentrato, simile per origine a quello di Urano.',
        en: 'Tilted 47° from its rotation axis and strongly offset from center, generated inside its conductive icy mantle.',
      },
    },
    missions: [
      {
        name: 'Voyager 2',
        agency: 'NASA',
        years: '1989',
        status: 'completed',
        role: {
          it: 'Unico sorvolo ravvicinato: scoprì la Grande Macchia Scura, 6 lune, gli anelli a "archi" e i geyser di Tritone.',
          en: 'Only close flyby so far: discovered the Great Dark Spot, 6 moons, clumpy ring arcs, and Triton’s nitrogen geysers.',
        },
      },
      {
        name: 'Hubble & JWST',
        agency: 'NASA / ESA / CSA',
        years: '1994–oggi',
        status: 'active',
        role: {
          it: 'Monitorano le tempeste, le stagioni e gli anelli di polvere di Nettuno con nitidezza senza precedenti.',
          en: 'Track Neptune’s evolving dark storms, cloud cycles, and faint dusty rings in crisp infrared and optical detail.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Primo pianeta scoperto "sulla carta" grazie alla matematica, Nettuno è un gigante ghiacciato spazzato da venti supersonici alimentati dal suo calore interno.',
      en: 'First planet found through mathematics before sight, Neptune is a deep-blue ice giant driven by internal heat and supersonic winds.',
    },
    sources: ['NASA Neptune Fact Sheet & Voyager 2 Archive', 'NASA/ESA Hubble & JWST Science'],
  },
  {
    bodyId: 'triton',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1846 (17 giorni dopo Nettuno)', en: '1846 (17 days after Neptune)'},
    discoveredBy: {it: 'William Lassell', en: 'William Lassell'},
    densityKgM3: 2065,
    escapeVelocityKmS: 1.45,
    history: {
      formation: {
        it: 'Non è nato attorno a Nettuno: si formò nella Fascia di Kuiper come un pianeta nano (simile a Plutone), probabilmente in coppia con un compagno poi espulso al momento della cattura gravitazionale.',
        en: 'Born in the Kuiper Belt as a Pluto-like dwarf planet — likely part of a binary pair whose partner was ejected when Neptune gravitationally captured Triton.',
      },
      evolution: {
        it: 'La cattura iniziale lo mise su un’orbita molto ellittica e retrograda; le maree fortissime fusero gran parte del suo interno e rinnovarono completamente la superficie cancellando i crateri antichi.',
        en: 'Early eccentric retrograde capture triggered intense tidal heating that melted much of its interior and wiped out its ancient craters.',
      },
      futureFate: {
        it: 'La sua orbita retrograda frena per attrito mareale: tra circa 3,6 miliardi di anni varcherà il limite di Roche di Nettuno e verrà disgregata in un maestoso anello di ghiaccio.',
        en: 'Tidal drag steadily shrinks its backward orbit: in roughly 3.6 billion years it will cross Neptune’s Roche limit and shatter into a dazzling ice ring.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rock_core',
          name: {it: 'Grande nucleo roccioso-metallico', en: 'Large Rocky-Metallic Core'},
          radiusFraction: 0.72,
          colorHex: '#64748B',
          detail: {
            it: 'Rappresenta circa due terzi della massa totale, spiegando la densità elevata (2.061 kg/m³).',
            en: 'Makes up nearly two-thirds of Triton’s mass, explaining its high 2,061 kg/m³ density.',
          },
        },
        {
          id: 'ice_ocean',
          name: {it: 'Mantello di ghiaccio e possibile oceano', en: 'Water-Ice Mantle & Suspected Ocean'},
          radiusFraction: 0.94,
          colorHex: '#38BDF8',
          detail: {
            it: 'Ghiaccio d’acqua con possibili residui di un oceano sotterraneo di acqua e ammoniaca.',
            en: 'Water-ice mantle potentially preserving a thin liquid water-ammonia subsurface ocean.',
          },
        },
        {
          id: 'nitrogen_crust',
          name: {it: 'Crosta di azoto, CO₂ e metano ghiacciati', en: 'Frozen Nitrogen, CO₂ & Methane Crust'},
          radiusFraction: 1.0,
          colorHex: '#E7D8CE',
          detail: {
            it: 'Calotta polare rosata, "terreno a melone" e geyser di azoto che proiettano polveri scure fino a 8 km di altezza.',
            en: 'Pinkish polar cap, dimpled cantaloupe terrain, and active nitrogen geysers shooting dark streaks 8 km high.',
          },
        },
      ],
      core: {
        it: 'Ampio nucleo di roccia e metalli capace di produrre calore radioattivo sufficiente a mantenere l’attività geologica.',
        en: 'Large rock-metal core providing radiogenic heat that helps sustain subsurface warmth.',
      },
      surface: {
        it: 'Giovanissima e gelida (fino a −235 °C), coperta per il 55% da azoto ghiacciato, acqua e CO₂, con pianure criovulcaniche e striature scure lasciate dai geyser.',
        en: 'Young, frigid (−235 °C) crust of frozen nitrogen, water, and CO₂ marked by cryovolcanic plains and dark wind-blown geyser streaks.',
      },
      atmosphere: {
        it: 'Sottile atmosfera di azoto con tracce di metano e foschie ad alta quota (pressione ~1/70.000 di quella terrestre) che trasporta i pennacchi dei geyser.',
        en: 'Tenuous nitrogen atmosphere with trace methane and high-altitude hazes (~1/70,000 Earth pressure) whose winds steer geyser plumes.',
      },
      magneticField: {
        it: 'Nessun campo proprio noto; interagisce fortemente con la magnetosfera inclinata di Nettuno.',
        en: 'No known intrinsic field; interacts closely with Neptune’s tilted magnetosphere.',
      },
    },
    missions: [
      {
        name: 'Voyager 2',
        agency: 'NASA',
        years: '1989',
        status: 'completed',
        role: {
          it: 'Unica visita ravvicinata: scoprì i geyser attivi di azoto, l’atmosfera sottile e il celebre terreno a melone.',
          en: 'Only visit so far: discovered active nitrogen geysers, thin atmospheric haze, and cantaloupe terrain.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Tritone è un "pianeta nano catturato": la sua orbita retrograda ne svela l’origine nella Fascia di Kuiper e ne segna il destino futuro dentro il limite di Roche di Nettuno.',
      en: 'Triton is a captured Kuiper Belt dwarf planet: its backward orbit reveals its wild origin and seals its eventual breakup inside Neptune’s Roche limit.',
    },
    sources: ['NASA Triton Overview & JPL SSD', 'NASA Voyager 2 Science'],
  },
  {
    bodyId: 'pluto',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1930', en: '1930'},
    discoveredBy: {it: 'Clyde Tombaugh (Osservatorio Lowell, USA)', en: 'Clyde Tombaugh (Lowell Observatory, USA)'},
    densityKgM3: 1854,
    escapeVelocityKmS: 1.21,
    history: {
      formation: {
        it: 'Formatosi ~4,5 miliardi di anni fa nella Fascia di Kuiper; la sua luna gigante Caronte nacque probabilmente da un antico impatto obliquo tra due mondi ghiacciati.',
        en: 'Formed ~4.5 billion years ago in the Kuiper Belt; its oversized companion Charon likely formed in an ancient grazing collision.',
      },
      evolution: {
        it: 'Protetto dalla risonanza orbitale 2:3 con Nettuno (non si scontrano mai!), ha mantenuto un cuore geologico attivo: ghiacciai di azoto (Sputnik Planitia) si riciclano continuamente per convezione.',
        en: 'Shielded by a 2:3 orbital resonance with Neptune (preventing collisions), it stayed geologically active with convecting nitrogen glaciers in Sputnik Planitia.',
      },
      futureFate: {
        it: 'Lungo la sua orbita ellittica di 248 anni l’atmosfera si espande al perielio e congela parzialmente all’afelio; tra ~5 miliardi di anni il Sole gigante rossa lo riscalderà temporaneamente.',
        en: 'Its tenuous sky expands and partially freezes across every 248-year orbit; in ~5 billion years the red-giant Sun will briefly warm its frozen plains.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rock_core',
          name: {it: 'Grande nucleo roccioso', en: 'Large Rocky Core'},
          radiusFraction: 0.7,
          colorHex: '#64748B',
          detail: {
            it: 'Circa il 70% del diametro del pianeta nano, fonte di lento calore radioattivo.',
            en: 'Roughly 70% of Pluto’s diameter, supplying gentle radiogenic heat.',
          },
        },
        {
          id: 'sub_ocean',
          name: {it: 'Probabile oceano sotterraneo', en: 'Likely Subsurface Ocean'},
          radiusFraction: 0.82,
          colorHex: '#0284C7',
          detail: {
            it: 'Acqua liquida mista ad ammoniaca (antigelo naturale) isolata da un cuscino di gas clatrati.',
            en: 'Liquid water-ammonia ocean insulated from freezing by a clathrate hydrate blanket.',
          },
        },
        {
          id: 'water_ice_crust',
          name: {it: 'Mantello e monti di ghiaccio d’acqua', en: 'Water-Ice Bedrock & Mountains'},
          radiusFraction: 0.96,
          colorHex: '#94A3B8',
          detail: {
            it: 'A −225 °C il ghiaccio d’acqua è duro come il granito e forma catene montuose alte 3–5 km.',
            en: 'At −225 °C water ice behaves like bedrock, towering into 3–5 km high mountain ranges.',
          },
        },
        {
          id: 'volatile_ice',
          name: {it: 'Ghiacciai di azoto e atmosfera azzurra', en: 'Nitrogen Glaciers & Blue Haze'},
          radiusFraction: 1.0,
          colorHex: '#E5D3C0',
          detail: {
            it: 'Pianura a cuore (Sputnik Planitia) di azoto solido, regioni rosse di toline (Cthulhu) e 20 strati di foschia azzurra.',
            en: 'Convecting nitrogen-ice heart (Sputnik Planitia), dark reddish tholins, and 20 layered blue haze strata.',
          },
        },
      ],
      core: {
        it: 'Nucleo silicatico voluminoso che sostiene probabilmente un oceano liquido profondo sotto la crosta.',
        en: 'Substantial silicate core likely keeping a deep subsurface water-ammonia ocean unfrozen.',
      },
      surface: {
        it: 'Straordinariamente varia: ghiacciai convettivi di azoto privi di crateri, montagne di ghiaccio d’acqua alte come le Alpi, dune di granelli di metano e possibili criovulcani (Wright Mons).',
        en: 'Astonishingly diverse: crater-free convecting nitrogen glaciers, Alps-sized water-ice mountains, methane dunes, and candidate cryovolcanoes (Wright Mons).',
      },
      atmosphere: {
        it: 'Sottile atmosfera di azoto, metano e monossido di carbonio (pressione ~10 microbar) solcata da spettacolari strati di foschia blu fotografati in controluce da New Horizons.',
        en: 'Tenuous nitrogen-methane-CO atmosphere (~10 microbar) laced with layered blue photochemical hazes photographed in silhouette by New Horizons.',
      },
      magneticField: {
        it: 'Nessun campo magnetico intrinseco rilevato da New Horizons.',
        en: 'No intrinsic magnetic field detected by New Horizons.',
      },
    },
    missions: [
      {
        name: 'New Horizons',
        agency: 'NASA',
        years: '2015',
        status: 'completed',
        role: {
          it: 'Dopo 9,5 anni di viaggio, il 14 luglio 2015 ha trasformato Plutone da pochi pixel sfocati in un mondo geologicamente vivo.',
          en: 'After a 9.5-year voyage, its July 14, 2015 flyby transformed Pluto from fuzzy pixels into a geologically active world.',
        },
      },
      {
        name: 'Hubble & JWST',
        agency: 'NASA / ESA / CSA',
        years: '1990–oggi',
        status: 'active',
        role: {
          it: 'Hubble scoprì le 4 lune minori; JWST analizza oggi il clima e lo scambio stagionale di ghiacci tra Plutone e Caronte.',
          en: 'Hubble discovered Pluto’s four small moons; JWST now tracks seasonal ice exchange and climate dynamics.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Rappresentante simbolo dei pianeti nani (IAU 2006), Plutone ha stupito gli scienziati mostrando ghiacciai attivi, montagne di ghiaccio e foschie azzurre ai confini del Sistema Solare.',
      en: 'Flagship of the dwarf planets (IAU 2006), Pluto stunned scientists with active nitrogen glaciers, water-ice mountains, and layered blue hazes.',
    },
    sources: ['NASA New Horizons & Pluto Fact Sheet', 'IAU Resolution B5 (2006)'],
  },
  {
    bodyId: 'charon',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1978', en: '1978'},
    discoveredBy: {it: 'James Christy (Osservatorio Navale USA)', en: 'James Christy (U.S. Naval Observatory)'},
    densityKgM3: 1702,
    escapeVelocityKmS: 0.59,
    history: {
      formation: {
        it: 'Nata ~4,5 miliardi di anni fa da un gigantesco impatto obliquo su Plutone, in modo analogo alla formazione della nostra Luna.',
        en: 'Forged ~4.5 billion years ago in a giant grazing collision with Pluto, mirroring Earth’s Moon-forming impact.',
      },
      evolution: {
        it: 'In gioventù ospitava forse un oceano interno: congelandosi, l’acqua si è espansa spaccando la crosta lungo una cintura di canyon profonda 9 km (Serenity Chasma).',
        en: 'An ancient internal ocean likely froze and expanded, cracking Charon’s crust into a planet-girdling 9 km deep canyon belt (Serenity Chasma).',
      },
      futureFate: {
        it: 'In equilibrio doppiamente sincrono perfetto con Plutone: i due mondi continueranno a danzare guardandosi sempre con la stessa faccia per miliardi di anni.',
        en: 'Locked in perfect mutual tidal synchrony with Pluto, both worlds will keep facing each other unchanged for billions of years.',
      },
    },
    structure: {
      layers: [
        {
          id: 'core',
          name: {it: 'Nucleo roccioso', en: 'Rocky Core'},
          radiusFraction: 0.58,
          colorHex: '#64748B',
          detail: {
            it: 'Roccia silicatica compatta che costituisce circa metà della massa.',
            en: 'Compact silicate rock accounting for roughly half of Charon’s mass.',
          },
        },
        {
          id: 'frozen_mantle',
          name: {it: 'Mantello di ghiaccio d’acqua congelato', en: 'Frozen Water-Ice Mantle'},
          radiusFraction: 0.92,
          colorHex: '#94A3B8',
          detail: {
            it: 'Antico oceano oggi completamente solidificato; la sua espansione spaccò la superficie.',
            en: 'Ancient ocean now completely frozen solid, whose expansion fractured the overlying crust.',
          },
        },
        {
          id: 'crust',
          name: {it: 'Crosta di ghiaccio e Mordor Macula', en: 'Ice Crust & Mordor Macula'},
          radiusFraction: 1.0,
          colorHex: '#A89B98',
          detail: {
            it: 'Ghiaccio d’acqua e ammoniaca con una calotta polare nord rossastra dipinta dal metano fuggito da Plutone.',
            en: 'Water-ammonia ice crust capped at the north pole by dark reddish tholins formed from methane escaping Pluto.',
          },
        },
      ],
      core: {
        it: 'Nucleo silicatico privo di grande attività termica residua.',
        en: 'Silicate core with little remaining internal heat.',
      },
      surface: {
        it: 'Divisa tra pianure più lisce a sud (Vulcan Planitia, forse criolava antica) e altopiani fratturati a nord, tagliati da canyon lunghi 1.600 km.',
        en: 'Split between smoother southern plains (Vulcan Planitia) and fractured northern highlands sliced by 1,600 km canyons.',
      },
      atmosphere: {
        it: 'Assente; la sua gravità cattura però al polo freddo parte del metano che sfugge dall’atmosfera di Plutone.',
        en: 'Airless, though its frigid winter pole traps escaping methane gas drifting over from Pluto.',
      },
      magneticField: {
        it: 'Assente.',
        en: 'None.',
      },
    },
    missions: [
      {
        name: 'New Horizons',
        agency: 'NASA',
        years: '2015',
        status: 'completed',
        role: {
          it: 'Rivelò i canyon giganteschi, la calotta rossastra Mordor Macula e le pianure criovulcaniche di Caronte.',
          en: 'Revealed Serenity Chasma’s giant canyons, the reddish Mordor Macula polar cap, and smooth cryovolcanic plains.',
        },
      },
      {
        name: 'JWST',
        agency: 'NASA / ESA / CSA',
        years: '2022–oggi',
        status: 'active',
        role: {
          it: 'Nel 2024 ha rilevato per la prima volta anidride carbonica (CO₂) e perossido di idrogeno sul ghiaccio di Caronte.',
          en: 'In 2024 made the first detections of carbon dioxide (CO₂) and hydrogen peroxide on Charon’s icy surface.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Plutone e Caronte formano un "sistema doppio" in rotazione doppiamente sincrona: orbitano un punto nello spazio vuoto tra loro e si scambiano persino gas atmosferici.',
      en: 'Pluto and Charon form a mutually locked double system orbiting a barycenter in empty space between them — even sharing escaping methane gas.',
    },
    sources: ['NASA New Horizons & JPL SSD', 'NASA/ESA JWST 2024 Findings'],
  },
  {
    bodyId: 'haumea',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '2004–2005', en: '2004–2005'},
    discoveredBy: {it: 'Team di Mike Brown (Caltech) / José Luis Ortiz (Sierra Nevada)', en: 'Mike Brown’s team (Caltech) / José Luis Ortiz (Sierra Nevada)'},
    densityKgM3: 2018,
    escapeVelocityKmS: 0.81,
    history: {
      formation: {
        it: 'Formatasi ~4,5 miliardi di anni fa nella Fascia di Kuiper come un mondo ghiacciato sferico simile a Plutone.',
        en: 'Formed ~4.5 billion years ago in the Kuiper Belt as a spherical Pluto-like icy world.',
      },
      evolution: {
        it: 'Un colossale impatto obliquo le strappò gran parte del mantello di ghiaccio creando le lune Hiʻiaka e Namaka, una famiglia di frammenti ghiacciati, un anello sottile e la folle rotazione di 3,9 ore!',
        en: 'A colossal grazing collision stripped much of its icy mantle, spawning moons Hiʻiaka & Namaka, a collisional family, a ring, and its blistering 3.9-hour spin.',
      },
      futureFate: {
        it: 'La sua orbita nella Fascia di Kuiper è stabile su tempi cosmici; la forma a ellissoide e l’anello si conserveranno per miliardi di anni.',
        en: 'Its Kuiper Belt orbit is stable over cosmic timescales, preserving its stretched rugby-ball form and narrow ring for billions of years.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rock_core',
          name: {it: 'Grande nucleo roccioso denso', en: 'Large Dense Rocky Core'},
          radiusFraction: 0.85,
          colorHex: '#64748B',
          detail: {
            it: 'La maggior parte del volume è roccia silicatica densa, rimasta dopo l’impatto che spazzò via gran parte del ghiaccio.',
            en: 'Dense silicate rock filling most of its volume after the giant collision stripped away outer ice.',
          },
        },
        {
          id: 'ice_mantle',
          name: {it: 'Sottile mantello di ghiaccio d’acqua', en: 'Thin Water-Ice Mantle'},
          radiusFraction: 0.95,
          colorHex: '#CBD5E1',
          detail: {
            it: 'Strato sottile di ghiaccio cristallino che mantiene un’albedo molto alta.',
            en: 'Thin icy mantle keeping Haumea unusually reflective.',
          },
        },
        {
          id: 'crystalline_crust',
          name: {it: 'Crosta di ghiaccio puro e Macchia Rossa', en: 'Pure Crystalline Ice & Red Spot'},
          radiusFraction: 1.0,
          colorHex: '#F8FAFC',
          detail: {
            it: 'Ghiaccio d’acqua cristallino quasi puro con una misteriosa chiazza scura rossastra ricca di minerali o organici.',
            en: 'Nearly pure crystalline water ice marked by an intriguing dark reddish mineral- or organic-rich spot.',
          },
        },
      ],
      core: {
        it: 'Nucleo roccioso molto grande rispetto alla taglia del pianeta nano, responsabile della sua densità relativamente alta.',
        en: 'Unusually large rocky core driving its high density for a Kuiper Belt dwarf planet.',
      },
      surface: {
        it: 'Brillantissima e quasi interamente coperta da ghiaccio d’acqua cristallino, deformata dalla forza centrifuga in un ellissoide (2.322 × 1.704 × 1.026 km).',
        en: 'Mirror-bright crystalline water ice stretched by centrifugal force into a triaxial ellipsoid (2,322 × 1,704 × 1,026 km).',
      },
      atmosphere: {
        it: 'Nessuna atmosfera rilevata durante le occultazioni stellari del 2017.',
        en: 'No atmosphere detected during the 2017 stellar occultation campaign.',
      },
      magneticField: {
        it: 'Non atteso (nessun dato diretto da sonde).',
        en: 'Not expected (no in-situ spacecraft measurements yet).',
      },
    },
    missions: [
      {
        name: 'IAA-CSIC / ESO Stellar Occultation',
        agency: 'IAA-CSIC / ESO',
        years: '2017',
        status: 'completed',
        role: {
          it: 'Dodici telescopi europei osservarono il passaggio di Haumea davanti a una stella, scoprendo il primo anello attorno a un pianeta nano.',
          en: 'Twelve European telescopes observed Haumea occulting a star, discovering the first known ring around a dwarf planet.',
        },
      },
      {
        name: 'JWST',
        agency: 'NASA / ESA / CSA',
        years: '2023–oggi',
        status: 'active',
        role: {
          it: 'Studia lo spettro infrarosso del ghiaccio cristallino di Haumea e dei frammenti della sua famiglia collisionale.',
          en: 'Analyzes infrared spectra of Haumea’s crystalline water ice and its collisional family members.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Haumea è la prova vivente della violenza delle collisioni primordiali: un singolo impatto le diede forma allungata, rotazione record di 3,9 ore, due lune e un anello.',
      en: 'Haumea is dramatic proof of early Solar System collisions: one impact gave it a rugby-ball shape, a 3.9-hour day, two moons, and a ring.',
    },
    sources: ['NASA Solar System Exploration (Haumea)', 'Nature (Ortiz et al. 2017) & JPL SSD'],
  },
  {
    bodyId: 'arrokoth',
    age: {it: '~4,5 miliardi di anni (fossile intatto)', en: '~4.5 billion years (pristine relic)'},
    discoveryYear: {it: '2014', en: '2014'},
    discoveredBy: {it: 'Marc Buie e team New Horizons con Hubble Space Telescope', en: 'Marc Buie & New Horizons team using the Hubble Space Telescope'},
    densityKgM3: 450,
    escapeVelocityKmS: 0.003,
    history: {
      formation: {
        it: 'Si è formato ~4,5 miliardi di anni fa dal dolce collasso di una nube locale di ciottoli ghiacciati: due lobi separati si orbitarono e si unirono dolcemente a passo d’uomo (~10 km/h).',
        en: 'Formed ~4.5 billion years ago from the gentle collapse of a local pebble cloud: two icy lobes spiraled together and merged at walking speed (~10 km/h).',
      },
      evolution: {
        it: 'Rimasto in un’orbita circolare e pacifica ("Fascia di Kuiper classica fredda") senza quasi mai subire urti violenti né riscaldamento solare: è un relitto intatto della nascita dei pianeti.',
        en: 'Resided peacefully in the Cold Classical Kuiper Belt with minimal impacts or solar heating — preserving an untouched snapshot of planetesimal birth.',
      },
      futureFate: {
        it: 'Rimarrà congelato a −233 °C nella sua orbita stabile per miliardi di anni, finché la remota fase di gigante rossa del Sole non farà sublimare parte dei suoi ghiacci volatili.',
        en: 'Will stay deep-frozen at −233 °C in its calm orbit for billions of years until the distant red-giant Sun warms and sublimates its outer ices.',
      },
    },
    structure: {
      layers: [
        {
          id: 'porous_core',
          name: {it: 'Due lobi porosi di ghiaccio e polveri', en: 'Two Porous Ice-Dust Lobes'},
          radiusFraction: 0.82,
          colorHex: '#7C2D12',
          detail: {
            it: 'Densità bassissima (~450 kg/m³, meno della metà del ghiaccio compatto): ciottoli primordiali tenuti da debolissima gravità.',
            en: 'Ultra-low density (~450 kg/m³, less than half solid ice): primordial icy pebbles loosely bound by faint gravity.',
          },
        },
        {
          id: 'volatile_subsurface',
          name: {it: 'Ghiacci di metanolo, acqua e CO', en: 'Methanol, Water & CO Ices'},
          radiusFraction: 0.94,
          colorHex: '#9A3412',
          detail: {
            it: 'Serbatoi profondi di ghiacci volatili rimasti intrappolati sin dalla nascita della nebulosa solare.',
            en: 'Deep reservoirs of primordial volatile ices trapped since the birth of the Solar Nebula.',
          },
        },
        {
          id: 'tholin_crust',
          name: {it: 'Crosta rosso mattone di toline', en: 'Brick-Red Tholin Surface'},
          radiusFraction: 1.0,
          colorHex: '#C25B47',
          detail: {
            it: 'Irraggiamento cosmico che per miliardi di anni ha trasformato il metanolo in molecole organiche complesse rossastre.',
            en: 'Billions of years of cosmic rays converting surface methanol into complex brick-red organic tholins.',
          },
        },
      ],
      core: {
        it: 'Nessun nucleo differenziato: due lobi appiattiti uniti da un "collo" brillante senza fratture da impatto violento.',
        en: 'Undifferentiated contact binary: two flattened lobes joined by a bright neck showing zero violent impact shattering.',
      },
      surface: {
        it: 'Insolitamente liscia e poco cratereggiata, di colore rosso uniforme, con un cratere principale di 7 km (Sky) sul lobo minore.',
        en: 'Surprisingly smooth, sparsely cratered, and uniformly brick-red, featuring a 7 km crater (Sky) on its smaller lobe.',
      },
      atmosphere: {
        it: 'Completamente assente.',
        en: 'Completely airless.',
      },
      magneticField: {
        it: 'Assente.',
        en: 'None.',
      },
    },
    missions: [
      {
        name: 'Hubble Space Telescope',
        agency: 'NASA / ESA',
        years: '2014',
        status: 'completed',
        role: {
          it: 'Scoprì Arrokoth appositamente per offrire una seconda meta ravvicinata a New Horizons dopo Plutone.',
          en: 'Discovered Arrokoth specifically as a post-Pluto flyby target for New Horizons.',
        },
      },
      {
        name: 'New Horizons',
        agency: 'NASA',
        years: '2019',
        status: 'completed',
        role: {
          it: 'Sorvolo del 1° gennaio 2019 a 3.500 km di distanza: l’esplorazione ravvicinata più lontana nella storia umana (6,6 miliardi di km).',
          en: 'Flew 3,500 km past Arrokoth on January 1, 2019 — humanity’s farthest spacecraft encounter (6.6 billion km away).',
        },
      },
    ],
    studyTakeaway: {
      it: 'Arrokoth ha risolto un grande enigma della formazione planetaria: dimostra che i primi mattoni dei pianeti nacquero da dolci collassi di nubi di ciottoli, non solo da scontri violenti.',
      en: 'Arrokoth solved a major planetary-origin puzzle: early planetesimals assembled via gentle pebble-cloud collapses rather than purely violent collisions.',
    },
    sources: ['NASA New Horizons Science (2019–2024)', 'JPL Small-Body Database'],
  },
  {
    bodyId: 'makemake',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '2005', en: '2005'},
    discoveredBy: {it: 'Mike Brown, Chad Trujillo e David Rabinowitz (Palomar)', en: 'Mike Brown, Chad Trujillo & David Rabinowitz (Palomar)'},
    densityKgM3: 1700,
    escapeVelocityKmS: 0.76,
    history: {
      formation: {
        it: 'Formatosi ~4,5 miliardi di anni fa nella Fascia di Kuiper primordiale, fu spinto su un’orbita classica inclinata (29°) durante la riorganizzazione dei giganti esterni.',
        en: 'Formed ~4.5 billion years ago in the outer protoplanetary disk and settled onto an inclined (29°) classical Kuiper Belt orbit.',
      },
      evolution: {
        it: 'Privo di una grande luna come Caronte o di forte ritenzione atmosferica, ha perso gran parte dell’azoto volatile conservando però spessi ghiacci di metano ed etano irradiati dal Sole.',
        en: 'Lacking a massive moon or permanent atmosphere, it lost much of its volatile nitrogen while retaining thick methane and ethane frosts reddened by solar UV.',
      },
      futureFate: {
        it: 'Resterà su un’orbita stabile tra 38 e 53 UA per miliardi di anni, subendo variazioni termiche lente lungo il suo ciclo orbitale di 306 anni.',
        en: 'Will remain on its stable 38–53 AU orbit for billions of years, experiencing gentle seasonal frost cycles every 306-year orbit.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rock_core',
          name: {it: 'Nucleo roccioso silicato', en: 'Silicate Rocky Core'},
          radiusFraction: 0.62,
          colorHex: '#78716C',
          detail: {
            it: 'Nucleo denso di rocce silicatiche con frazione rocciosa pari a circa due terzi della massa.',
            en: 'Dense silicate core accounting for roughly two-thirds of Makemake’s total mass.',
          },
        },
        {
          id: 'water_ice_mantle',
          name: {it: 'Mantello di ghiaccio d’acqua', en: 'Water-Ice Mantle'},
          radiusFraction: 0.92,
          colorHex: '#94A3B8',
          detail: {
            it: 'Spesso strato di ghiaccio d’acqua compatto tra il nucleo roccioso e i ghiacci superficiali.',
            en: 'Thick structural shell of water ice separating the rocky interior from outer volatile frosts.',
          },
        },
        {
          id: 'methane_tholin_crust',
          name: {it: 'Crosta di metano, etano e toline', en: 'Methane, Ethane & Tholin Crust'},
          radiusFraction: 1.0,
          colorHex: '#C97B5A',
          detail: {
            it: 'Grani centimetrici di metano congelato misti a composti organici rossastri (toline) responsabili della tinta bruno-rossiccia.',
            en: 'Centimeter-scale frozen methane pellets blended with reddish tholin organics giving Makemake its warm hue.',
          },
        },
      ],
      core: {
        it: 'Nucleo roccioso compatto che porta la densità stimata attorno a 1.700 kg/m³.',
        en: 'Compact rocky interior supporting an estimated bulk density near 1,700 kg/m³.',
      },
      surface: {
        it: 'Brillante (albedo ~0,81) ma nettamente arrossata da toline; possibili chiazze più scure e calde rilevate nell’infrarosso.',
        en: 'Bright (albedo ~0.81) yet distinctly reddish from tholins, with infrared evidence of warmer localized dark patches.',
      },
      atmosphere: {
        it: 'Praticamente assente su scala globale (confermato da occultazioni stellari del 2011), al più esalazioni locali al perielio.',
        en: 'No permanent global atmosphere (ruled out by 2011 stellar occultations), at most localized frost vapor pockets.',
      },
      magneticField: {
        it: 'Non atteso (mai visitato da sonde spaziali).',
        en: 'Not expected (never visited by a spacecraft).',
      },
    },
    missions: [
      {
        name: 'Hubble Space Telescope',
        agency: 'NASA / ESA',
        years: '2015–oggi',
        status: 'active',
        role: {
          it: 'Nel 2016 individuò la piccola luna scura S/2015 (136472) 1, soprannominata MK 2, permettendo di stimare massa e orbita.',
          en: 'Discovered Makemake’s small charcoal-dark moon MK 2 in 2016, unlocking improved mass and density estimates.',
        },
      },
      {
        name: 'James Webb Space Telescope',
        agency: 'NASA / ESA / CSA',
        years: '2022–oggi',
        status: 'active',
        role: {
          it: 'Con gli spettrografi NIRSpec/MIRI ha misurato la composizione del metano e indizi di possibili processi termici o criovulcanici.',
          en: 'Measured detailed methane isotope ratios and hints of surprising geochemical or cryovolcanic activity in the outer belt.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Makemake è il quinto pianeta nano ufficiale IAU: un mondo luminoso della Fascia di Kuiper avvolto di metano congelato e accompagnato dalla minuscola luna scura MK 2.',
      en: 'Makemake completes the five official IAU dwarf planets — a bright, methane-frosted Kuiper Belt world orbited by the tiny dark moon MK 2.',
    },
    sources: ['NASA Solar System Exploration (Makemake)', 'IAU Minor Planet Center & JPL SSD'],
  },
  {
    bodyId: 'eris',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '2005', en: '2005'},
    discoveredBy: {it: 'Mike Brown, Chad Trujillo e David Rabinowitz (Palomar)', en: 'Mike Brown, Chad Trujillo & David Rabinowitz (Palomar)'},
    densityKgM3: 2430,
    escapeVelocityKmS: 1.38,
    history: {
      formation: {
        it: 'Formatosi ~4,5 miliardi di anni fa nella Fascia di Kuiper primordiale, venne scagliato su un’orbita lontana e inclinatissima (44°) durante la migrazione di Nettuno.',
        en: 'Formed ~4.5 billion years ago in the early Kuiper Belt, then scattered onto a distant, steeply tilted (44°) orbit during Neptune’s migration.',
      },
      evolution: {
        it: 'Un impatto antico generò la sua luna Disnomia; i dati JWST del 2024 suggeriscono che il calore interno abbia persino alimentato processi geochimici nel metano superficiale.',
        en: 'An early impact spawned its moon Dysnomia; 2024 JWST spectra hint that interior warmth drove active geochemical cycling of its methane ice.',
      },
      futureFate: {
        it: 'Attualmente vicino all’afelio (~96 UA), nel prossimo secolo si riavvicinerà lentamente al perielio (~38 UA), dove il ghiaccio di azoto potrebbe sublimare formando una sottile atmosfera stagionale.',
        en: 'Currently near aphelion (~96 AU), over coming centuries it will approach perihelion (~38 AU), where frozen nitrogen may sublimate into a brief seasonal atmosphere.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rock_core',
          name: {it: 'Grande nucleo roccioso denso', en: 'Large Dense Rocky Core'},
          radiusFraction: 0.78,
          colorHex: '#64748B',
          detail: {
            it: 'Densità di 2.430 kg/m³ (molto più alta di Plutone): indica un nucleo di rocce silicatiche ricco di elementi radioattivi.',
            en: 'High 2,430 kg/m³ bulk density (far denser than Pluto) points to a large radiogenic silicate core.',
          },
        },
        {
          id: 'ice_mantle',
          name: {it: 'Mantello di ghiaccio convettivo', en: 'Convecting Water-Ice Mantle'},
          radiusFraction: 0.96,
          colorHex: '#94A3B8',
          detail: {
            it: 'Ghiaccio d’acqua che conduce il calore interno verso l’esterno.',
            en: 'Water-ice shell transporting internal radiogenic heat outward.',
          },
        },
        {
          id: 'bright_frost',
          name: {it: 'Crosta brillante di azoto e metano', en: 'Mirror-Bright Nitrogen & Methane Frost'},
          radiusFraction: 1.0,
          colorHex: '#F1F5F9',
          detail: {
            it: 'Riflette fino al 96% della luce solare: un sottile strato di atmosfera collassata e congelata al suolo.',
            en: 'Reflects up to 96% of sunlight — essentially a collapsed thin atmosphere frozen directly onto the surface.',
          },
        },
      ],
      core: {
        it: 'Nucleo prevalentemente roccioso (~85% della massa), con possibile calore geochimico sufficiente a riciclare il metano superficiale.',
        en: 'Predominantly rocky interior (~85% of mass), retaining enough warmth for internal geochemical methane production.',
      },
      surface: {
        it: 'Tra le superfici più riflettenti del Sistema Solare (come neve fresca), ricoperta di azoto e metano ghiacciati a −243 °C.',
        en: 'One of the brightest surfaces in the Solar System (fresh-snow albedo), coated in frozen nitrogen and methane at −243 °C.',
      },
      atmosphere: {
        it: 'Attualmente congelata al suolo a causa della distanza estrema (~96 UA); potrebbe riformarsi temporaneamente quando Eris si avvicinerà al perielio (tra oltre 200 anni).',
        en: 'Currently frozen onto the ground at ~96 AU, though expected to sublimate into a thin seasonal sky near perihelion in 200+ years.',
      },
      magneticField: {
        it: 'Non atteso (mai visitato da sonde).',
        en: 'Not expected (never visited by a spacecraft).',
      },
    },
    missions: [
      {
        name: 'Hubble & Keck Observatory',
        agency: 'NASA / ESA / W. M. Keck',
        years: '2005–2011',
        status: 'completed',
        role: {
          it: 'Hanno scoperto la luna Disnomia, misurato la massa record di Eris e precisato il suo diametro tramite occultazioni stellari.',
          en: 'Discovered moon Dysnomia, measured Eris’s record dwarf-planet mass, and pinned down its diameter via stellar occultations.',
        },
      },
      {
        name: 'JWST',
        agency: 'NASA / ESA / CSA',
        years: '2022–oggi',
        status: 'active',
        role: {
          it: 'Analizzando gli isotopi del metano (studio pubblicato nel 2024) ha scoperto indizi inattesi di chimica calda e attività interna su Eris.',
          en: 'Measuring methane isotope ratios (published 2024) revealed surprising clues of warm internal geochemistry on Eris.',
        },
      },
    ],
    studyTakeaway: {
      it: 'La scoperta di Eris — più massiccio di Plutone — portò nel 2006 alla definizione ufficiale di "pianeta nano", cambiando per sempre la mappa del Sistema Solare.',
      en: 'Discovering Eris — more massive than Pluto — triggered the 2006 IAU "dwarf planet" definition, permanently redrawing our Solar System map.',
    },
    sources: ['NASA Solar System Exploration (Eris)', 'NASA/ESA JWST 2024 & IAU MPC'],
  },
  {
    bodyId: 'halley',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: 'Osservata dal 240 a.C. (periodicità compresa nel 1705)', en: 'Recorded since 240 BCE (periodicity proved in 1705)'},
    discoveredBy: {it: 'Edmond Halley (calcolò il suo ritorno periodico con le leggi di Newton)', en: 'Edmond Halley (predicted its periodic return using Newton’s laws)'},
    densityKgM3: 600,
    escapeVelocityKmS: 0.002,
    history: {
      formation: {
        it: 'Nata ~4,5 miliardi di anni fa tra i giganti ghiacciati, venne scagliata nella lontana Nube di Oort e poi deviata su un’orbita periodica retrograda attorno al Sole migliaia di anni fa.',
        en: 'Formed ~4.5 billion years ago near the outer planets, scattered into the Oort Cloud, and later deflected into its retrograde periodic orbit thousands of years ago.',
      },
      evolution: {
        it: 'A ogni passaggio vicino al Sole (ogni 75–76 anni) il calore fa sublimare metri di ghiaccio e libera polveri che generano due piogge di meteore sulla Terra: le Eta Aquaridi e le Orionidi.',
        en: 'Every 75–76-year pass near the Sun boils off meters of surface ice and dust, feeding two annual Earth meteor showers: the Eta Aquariids and Orionids.',
      },
      futureFate: {
        it: 'Tornerà al perielio nel luglio 2061. Nell’arco di ~100.000–200.000 anni perderà tutti i ghiacci trasformandosi in un asteroide spento e scuro, oppure si frammenterà o verrà espulsa dal Sistema Solare.',
        en: 'Returns to perihelion in July 2061. Within ~100,000–200,000 years it will either exhaust its volatiles into a dark dormant asteroid, break apart, or be ejected.',
      },
    },
    structure: {
      layers: [
        {
          id: 'icy_nucleus',
          name: {it: 'Nucleo poroso di ghiaccio e polvere', en: 'Porous Ice-Dust Nucleus'},
          radiusFraction: 0.72,
          colorHex: '#475569',
          detail: {
            it: 'Miscela leggerissima (~600 kg/m³) di ghiaccio d’acqua (80%), CO (10%), CO₂, metano e silicati.',
            en: 'Featherlight (~600 kg/m³) mix of water ice (80%), CO (10%), CO₂, methane, and cosmic dust.',
          },
        },
        {
          id: 'dark_crust',
          name: {it: 'Crosta carboniosa scurissima', en: 'Coal-Black Carbonaceous Crust'},
          radiusFraction: 0.85,
          colorHex: '#1E293B',
          detail: {
            it: 'Riflette solo il 4% della luce (più nera del carbone!), bucata da bocche attive da cui sfuggono i getti di gas.',
            en: 'Reflects just 4% of light (darker than coal!), pierced by active vents blasting out jets of gas and dust.',
          },
        },
        {
          id: 'coma_tails',
          name: {it: 'Chioma e doppia coda (polvere + ioni)', en: 'Coma & Twin Dust/Ion Tails'},
          radiusFraction: 1.0,
          colorHex: '#7DD3FC',
          detail: {
            it: 'Vicino al Sole la chioma raggiunge 100.000 km e il vento solare stira due code lunghe decine di milioni di km sempre opposte al Sole.',
            en: 'Near the Sun its coma swells to 100,000 km and solar wind stretches twin tails millions of kilometers directly away from the Sun.',
          },
        },
      ],
      core: {
        it: 'Nucleo irregolare a forma di arachide (15 × 8 × 8 km), poroso e fragile come neve sporca compressa.',
        en: 'Peanut-shaped porous nucleus (15 × 8 × 8 km) fragile as compacted dirty snow.',
      },
      surface: {
        it: 'Fotografata da ESA Giotto nel 1986: scurissima, con colline, depressioni e getti brillanti attivi solo sul lato esposto al Sole.',
        en: 'Imaged by ESA’s Giotto in 1986: pitch-black terrain with hills, pits, and bright gas jets erupting strictly on the sunlit side.',
      },
      atmosphere: {
        it: 'Temporanea ("chioma"): quando si avvicina al Sole, la sublimazione crea un involucro di vapore acqueo e gas esteso fino a 100.000 km che scompare nel gelo esterno.',
        en: 'Temporary coma: solar heating sublimates water vapor and gases into a 100,000 km halo that vanishes back into deep space.',
      },
      magneticField: {
        it: 'Nessun campo proprio; la chioma ionizzata crea però una "cavità diamagnetica" dove il campo magnetico del vento solare si azzera.',
        en: 'No intrinsic field, yet its ionized coma carves a magnetic-free diamagnetic cavity in the passing solar wind.',
      },
    },
    missions: [
      {
        name: 'Giotto',
        agency: 'ESA',
        years: '1986',
        status: 'completed',
        role: {
          it: 'Prima missione europea nello spazio profondo: sfrecciò a 596 km dal nucleo di Halley trasmettendo le prime immagini ravvicinate di un nucleo cometario!',
          en: 'ESA’s first deep-space mission: plunged within 596 km of Halley’s nucleus, returning the first close-up photos of a comet core.',
        },
      },
      {
        name: 'Halley Armada (Vega 1–2, Suisei, Sakigake)',
        agency: 'IKI / JAXA / NASA',
        years: '1986',
        status: 'completed',
        role: {
          it: 'Cooperazione scientifica globale che guidò Giotto sul bersaglio e confermò la chimica organica ricca di acqua e carbonio delle comete.',
          en: 'Global fleet that triangulated Halley’s core for Giotto and confirmed comets’ water- and carbon-rich organic chemistry.',
        },
      },
    ],
    studyTakeaway: {
      it: 'La Cometa di Halley ha dimostrato che anche le comete obbediscono alle leggi di gravità e ha fornito con ESA Giotto la prima fotografia di una "palla di ghiaccio e polvere" primordiale.',
      en: 'Halley’s Comet proved comets obey Newton’s gravity and gave humanity — via ESA’s Giotto — our first close-up portrait of a primordial icy comet core.',
    },
    sources: ['ESA Giotto Mission Science', 'NASA JPL Small-Body Database (1P/Halley)'],
  },
  {
    bodyId: 'comet_67p',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1969', en: '1969'},
    discoveredBy: {it: 'Klim Churyumov e Svetlana Gerasimenko', en: 'Klim Churyumov & Svetlana Gerasimenko'},
    densityKgM3: 533,
    escapeVelocityKmS: 0.0009,
    history: {
      formation: {
        it: 'Nata ~4,5 miliardi di anni fa nella regione transnettuniana come due planetesimi ghiacciati distinti che si unirono dolcemente a bassa velocità formando un nucleo bilobato.',
        en: 'Born ~4.5 billion years ago in the trans-Neptunian disk as two separate icy planetesimals that gently merged at low speed into a contact binary.',
      },
      evolution: {
        it: 'Un incontro ravvicinato con Giove nel 1959 ne modificò drasticamente l’orbita, abbassando il perielio da ~2,7 UA a ~1,24 UA e rendendola una cometa attiva della famiglia di Giove.',
        en: 'A close encounter with Jupiter in 1959 dramatically altered its orbit, dropping perihelion from ~2.7 AU to ~1.24 AU as a Jupiter-family comet.',
      },
      futureFate: {
        it: 'Le ripetute perturbazioni gioviane e l’intensa sublimazione al perielio (ogni 6,44 anni) continueranno a erodere i suoi strati esterni fino a frammentarla o esaurirne i ghiacci nei prossimi millenni.',
        en: 'Repeated Jupiter encounters and intense perihelion outgassing every 6.44 years will gradually erode or fracture its volatile-rich nucleus over millennia.',
      },
    },
    structure: {
      layers: [
        {
          id: 'porous_lobes',
          name: {it: 'Due lobi porosi di ghiaccio e silicati', en: 'Porous Bilobed Ice-Dust Core'},
          radiusFraction: 0.78,
          colorHex: '#334155',
          detail: {
            it: 'Densità di 533 kg/m³ con porosità superiore al 70%: stratificazioni "a cipolla" indipendenti nei due lobi.',
            en: 'Bulk density 533 kg/m³ (>70% porosity), featuring independent onion-like internal layering inside each lobe.',
          },
        },
        {
          id: 'volatile_mantle',
          name: {it: 'Strato sub-superficiale di H₂O, CO₂ e CO', en: 'Subsurface H₂O, CO₂ & CO Layer'},
          radiusFraction: 0.95,
          colorHex: '#475569',
          detail: {
            it: 'Ghiacci primordiali inclusi ossigeno molecolare (O₂), glicina e molecole organiche complesse rilevate da Rosetta.',
            en: 'Primordial ices trapping molecular oxygen (O₂), glycine, and complex prebiotic organics sampled by Rosetta.',
          },
        },
        {
          id: 'dark_crust',
          name: {it: 'Crosta organica e chioma cometaria', en: 'Dark Organic Crust & Coma'},
          radiusFraction: 1.0,
          colorHex: '#7DD3FC',
          detail: {
            it: 'Superficie scurissima (albedo ~0,06) che al perielio (1,24 UA) sprigiona centinaia di chilogrammi al secondo di vapore e polveri.',
            en: 'Pitch-dark refractory crust (albedo ~0.06) venting hundreds of kg/s of water vapor and dust around perihelion (1.24 AU).',
          },
        },
      ],
      core: {
        it: 'Nucleo bilobato (4,3 × 4,1 km il lobo maggiore, 2,6 × 2,3 km il lobo minore) unito da un collo stretto e fratturato.',
        en: 'Duck-shaped contact binary (4.3 × 4.1 km large lobe, 2.6 × 2.3 km small lobe) joined by a fractured narrow neck.',
      },
      surface: {
        it: 'Paesaggio spettacolare di scogliere alte 900 m (Hathor), dune di polvere, massi e pozzi attivi da cui scaturiscono getti collimati.',
        en: 'Dramatic landscape of 900 m cliffs (Hathor), dust dunes, boulders, and active pits blasting collimated gas jets.',
      },
      atmosphere: {
        it: 'Chioma transitoria di vapore acqueo, CO₂, CO e polveri che si accende sotto le 3 UA e raggiunge il picco al perielio (~1,24 UA).',
        en: 'Transient coma of water vapor, CO₂, CO, and dust switching on inside ~3 AU and peaking sharply near perihelion (~1.24 AU).',
      },
      magneticField: {
        it: 'Il magnetometro di Philae (ROMAP) dimostrò che il nucleo è completamente amagnetico: i campi magnetici non guidarono l’accrescimento cometario.',
        en: 'Philae’s ROMAP magnetometer proved the nucleus is non-magnetic, ruling out strong magnetic forces during comet accretion.',
      },
    },
    missions: [
      {
        name: 'Rosetta',
        agency: 'ESA',
        years: '2014–2016',
        status: 'completed',
        role: {
          it: 'Prima sonda della storia a entrare in orbita attorno a una cometa e ad accompagnarla lungo il perielio dell’agosto 2015.',
          en: 'First spacecraft in history to orbit a comet and escort it continuously through its August 2015 perihelion passage.',
        },
      },
      {
        name: 'Philae',
        agency: 'ESA / DLR / CNES / ASI',
        years: '2014',
        status: 'completed',
        role: {
          it: 'Primo atterraggio morbido controllato su un nucleo cometario (12 novembre 2014), analizzando suolo e proprietà magnetiche in situ.',
          en: 'Achieved humanity’s first soft touchdown on a comet nucleus on November 12, 2014, sampling surface organics and magnetism.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Grazie a ESA Rosetta e Philae, la cometa 67P ha svelato i mattoni primordiali di acqua e molecole prebiotiche (come la glicina) all’origine del Sistema Solare.',
      en: 'Explored up close by ESA’s Rosetta and Philae, Comet 67P revealed primordial water-ice chemistry and prebiotic building blocks like glycine.',
    },
    sources: ['ESA Rosetta Mission Science Archive', 'NASA JPL Small-Body Database (67P)'],
  },
];
