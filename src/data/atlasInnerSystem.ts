import type {CelestialAtlasEntry} from '../types/astronomy';

export const INNER_SYSTEM_ATLAS: readonly CelestialAtlasEntry[] = [
  {
    bodyId: 'sun',
    age: {it: '~4,6 miliardi di anni', en: '~4.6 billion years'},
    discoveryYear: {it: 'Noto dall’antichità', en: 'Known since antiquity'},
    discoveredBy: {it: 'Osservazione diretta (natura stellare compresa nel XVI–XVII sec.)', en: 'Direct observation (stellar nature understood in 16th–17th c.)'},
    densityKgM3: 1408,
    escapeVelocityKmS: 617.5,
    history: {
      formation: {
        it: 'Si è formato circa 4,6 miliardi di anni fa dal collasso gravitazionale di una vasta nube molecolare di gas e polveri (la nebulosa solare), forse innescato dall’onda d’urto di una vicina supernova.',
        en: 'Formed about 4.6 billion years ago from the gravitational collapse of a giant molecular cloud (the solar nebula), likely triggered by a nearby supernova shockwave.',
      },
      evolution: {
        it: 'Da allora si trova nella sequenza principale come nana gialla (classe G2V), diventando lentamente più luminoso di circa il 10% ogni miliardo di anni man mano che l’elio si accumula nel nucleo.',
        en: 'Since ignition it has remained a steady G2V main-sequence star, gradually brightening by roughly 10% every billion years as helium accumulates in its core.',
      },
      futureFate: {
        it: 'Tra circa 5 miliardi di anni esaurirà l’idrogeno nel nucleo e si espanderà in una gigante rossa inghiottendo Mercurio, Venere e probabilmente la Terra. In seguito espellerà gli strati esterni creando una nebulosa planetaria e lascerà una nana bianca densissima che si raffredderà per trilioni di anni.',
        en: 'In roughly 5 billion years it will exhaust core hydrogen and swell into a red giant engulfing Mercury, Venus, and likely Earth. It will then shed its outer layers as a planetary nebula, leaving behind a dense white dwarf that cools over trillions of years.',
      },
    },
    structure: {
      layers: [
        {
          id: 'core',
          name: {it: 'Nucleo termonucleare', en: 'Thermonuclear Core'},
          radiusFraction: 0.25,
          colorHex: '#FFFBEB',
          detail: {
            it: 'Raggiunge 15 milioni di °C e pressioni immense: qui 600 milioni di tonnellate di idrogeno al secondo si fondono in elio.',
            en: 'Reaches 15 million °C under immense pressure, fusing 600 million tons of hydrogen into helium every second.',
          },
        },
        {
          id: 'radiative',
          name: {it: 'Zona radiativa', en: 'Radiative Zone'},
          radiusFraction: 0.7,
          colorHex: '#FCD34D',
          detail: {
            it: 'Plasma densissimo dove i fotoni rimbalzano innumerevoli volte: la luce impiega oltre 100.000 anni per attraversarla.',
            en: 'Ultra-dense plasma where photons scatter endlessly, taking over 100,000 years to work their way outward.',
          },
        },
        {
          id: 'convective',
          name: {it: 'Zona convettiva', en: 'Convective Zone'},
          radiusFraction: 0.92,
          colorHex: '#F97316',
          detail: {
            it: 'Colonne bollenti di plasma salgono in superficie, si raffreddano e ridiscendono creando la granulazione solare.',
            en: 'Boiling plasma plumes rise to the surface, cool, and sink again, driving solar granulation and magnetic cycles.',
          },
        },
        {
          id: 'atmosphere',
          name: {it: 'Fotosfera, Cromosfera e Corona', en: 'Photosphere, Chromosphere & Corona'},
          radiusFraction: 1.0,
          colorHex: '#DC2626',
          detail: {
            it: 'La fotosfera (5.500 °C) emette la luce visibile; sopra si estende la corona, rarefatta ma rovente (oltre 1 milione di °C).',
            en: 'The 5,500 °C photosphere radiates visible light, topped by the tenuous yet scorching million-degree corona.',
          },
        },
      ],
      core: {
        it: 'Occupa circa il 25% del raggio solare ma contiene quasi metà della sua massa, con una densità 150 volte quella dell’acqua.',
        en: 'Spans roughly 25% of the solar radius yet holds nearly half its mass at 150 times the density of liquid water.',
      },
      surface: {
        it: 'Non è solida: la fotosfera è uno strato di plasma incandescente largo ~500 km punteggiato da macchie solari più fredde e brillamenti.',
        en: 'Not solid: the photosphere is a ~500 km glowing plasma layer marked by cooler sunspots and explosive solar flares.',
      },
      atmosphere: {
        it: 'Composta da fotosfera, cromosfera, regione di transizione e corona, da cui soffia costantemente il vento solare che scolpisce l’eliosfera.',
        en: 'Structured into photosphere, chromosphere, transition region, and corona, launching the solar wind that carves out the heliosphere.',
      },
      magneticField: {
        it: 'Intenso e dinamico: si avvolge per la rotazione differenziale e inverte la propria polarità ogni ~11 anni (ciclo solare).',
        en: 'Powerful and dynamic: twisted by differential rotation, reversing its global magnetic polarity every ~11 years (the solar cycle).',
      },
    },
    missions: [
      {
        name: 'SOHO',
        agency: 'ESA / NASA',
        years: '1995–oggi',
        status: 'active',
        role: {
          it: 'Osserva il Sole e il meteo spaziale da 30 anni e ha scoperto oltre 5.000 comete radenti.',
          en: 'Monitors solar activity and space weather for three decades and has discovered over 5,000 sungrazing comets.',
        },
      },
      {
        name: 'Parker Solar Probe',
        agency: 'NASA',
        years: '2018–oggi',
        status: 'active',
        role: {
          it: 'Prima sonda a volare dentro la corona solare, raggiungendo oltre 690.000 km/h al perielio.',
          en: 'First spacecraft to fly directly inside the solar corona, topping 690,000 km/h at closest approach.',
        },
      },
      {
        name: 'Solar Orbiter',
        agency: 'ESA / NASA',
        years: '2020–oggi',
        status: 'active',
        role: {
          it: 'Riprende le immagini più ravvicinate del Sole e osserva per la prima volta i suoi misteriosi poli.',
          en: 'Captures the closest high-resolution solar portraits and charts the Sun’s uncharted polar regions.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Il Sole è una stella di mezza età alimentata dalla fusione nucleare: controlla il clima spaziale di tutto il Sistema Solare e terminerà la sua vita tra ~5 miliardi di anni come nana bianca.',
      en: 'The Sun is a middle-aged fusion-powered star governing space weather across the Solar System, destined to become a red giant and then a white dwarf in ~5 billion years.',
    },
    sources: ['NASA Sun Overview & Fact Sheet (NSSDCA)', 'ESA Solar Orbiter & SOHO Science'],
  },
  {
    bodyId: 'mercury',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: 'Noto dall’antichità', en: 'Known since antiquity'},
    discoveredBy: {it: 'Osservato già dagli astronomi babilonesi (II millennio a.C.)', en: 'Recorded by Babylonian astronomers in the 2nd millennium BCE'},
    densityKgM3: 5429,
    escapeVelocityKmS: 4.25,
    history: {
      formation: {
        it: 'Si è formato circa 4,5 miliardi di anni fa nella regione più calda e interna del disco protoplanetario, ricca di metalli pesanti. Un gigantesco impatto primordiale potrebbe aver strappato gran parte del suo mantello roccioso.',
        en: 'Formed ~4.5 billion years ago in the hot, metal-rich inner protoplanetary disk; a colossal early collision may have stripped away much of its rocky mantle.',
      },
      evolution: {
        it: 'Raffreddandosi, il suo enorme nucleo ferroso si è contratto, riducendo il raggio del pianeta di ~7 km e creando gigantesche scarpate tettoniche (lobate scarps) lunghe centinaia di chilometri.',
        en: 'As its oversized iron core cooled and contracted, Mercury shrank in radius by ~7 km, buckling its crust into towering tectonic cliffs (lobate scarps).',
      },
      futureFate: {
        it: 'Entro ~5 miliardi di anni sarà quasi certamente inghiottito dall’espansione del Sole in gigante rossa; nel lungo periodo la sua orbita eccentrica può subire perturbazioni gravitazionali con Giove.',
        en: 'Within ~5 billion years it will almost certainly be swallowed by the expanding red-giant Sun; over gigayear scales Jupiter’s gravity can also perturb its eccentric orbit.',
      },
    },
    structure: {
      layers: [
        {
          id: 'inner_core',
          name: {it: 'Nucleo interno solido', en: 'Solid Inner Core'},
          radiusFraction: 0.4,
          colorHex: '#E5E7EB',
          detail: {
            it: 'Ferro cristallizzato ad alta pressione, simile per dimensioni al nucleo interno della Terra.',
            en: 'High-pressure crystallized iron roughly comparable in size to Earth’s inner core.',
          },
        },
        {
          id: 'outer_core',
          name: {it: 'Nucleo esterno fuso', en: 'Molten Outer Core'},
          radiusFraction: 0.85,
          colorHex: '#F59E0B',
          detail: {
            it: 'Gigantesco involucro di ferro-nichel-zolfo liquido che occupa ~85% del raggio totale del pianeta.',
            en: 'Enormous liquid iron-nickel-sulfur shell extending out to ~85% of the planet’s entire radius.',
          },
        },
        {
          id: 'mantle_crust',
          name: {it: 'Mantello e crosta silicata', en: 'Silicate Mantle & Crust'},
          radiusFraction: 1.0,
          colorHex: '#94A3B8',
          detail: {
            it: 'Sottile guscio roccioso di ~400 km ricco di grafite, pianure vulcaniche e crateri come il Bacino Caloris.',
            en: 'Thin ~400 km rocky shell rich in graphite, ancient volcanic plains, and giant basins like Caloris.',
          },
        },
      ],
      core: {
        it: 'È proporzionalmente il nucleo metallico più grande tra tutti i pianeti (~85% del raggio), responsabile della sua altissima densità.',
        en: 'Proportionally the largest metallic core of any planet (~85% of its radius), driving its remarkably high bulk density.',
      },
      surface: {
        it: 'Simile alla Luna per i crateri, ma attraversata da scarpate lunghe fino a 1.000 km; nei crateri polari perennemente in ombra conserva ghiaccio d’acqua.',
        en: 'Cratered like the Moon yet cut by 1,000 km compression cliffs; permanently shadowed polar craters preserve real water ice.',
      },
      atmosphere: {
        it: 'Privo di una vera atmosfera: possiede una sottilissima esosfera di ossigeno, sodio, idrogeno, elio e potassio strappati dal vento solare, con una coda di sodio visibile nello spazio.',
        en: 'No true atmosphere — only an ultra-thin exosphere of O, Na, H, He, and K blasted off the surface by solar wind, even trailing a comet-like sodium tail.',
      },
      magneticField: {
        it: 'Sorprendentemente presente (circa l’1% di quello terrestre), generato da correnti nel nucleo fuso; deflette parzialmente il forte vento solare.',
        en: 'Surprisingly active (~1% of Earth’s strength), powered by a molten core dynamo that deflects intense solar wind.',
      },
    },
    missions: [
      {
        name: 'Mariner 10',
        agency: 'NASA',
        years: '1974–1975',
        status: 'completed',
        role: {
          it: 'Prima sonda a sorvolare Mercurio (3 passaggi), mappando circa il 45% della sua superficie.',
          en: 'First spacecraft to visit Mercury across three flybys, mapping roughly 45% of its surface.',
        },
      },
      {
        name: 'MESSENGER',
        agency: 'NASA',
        years: '2011–2015',
        status: 'completed',
        role: {
          it: 'Primo orbiter attorno a Mercurio: ha confermato il ghiaccio ai poli e misurato l’enorme nucleo.',
          en: 'First Mercury orbiter, confirming polar water ice, volcanic plains, and its oversized iron core.',
        },
      },
      {
        name: 'BepiColombo',
        agency: 'ESA / JAXA',
        years: '2018–oggi',
        status: 'active',
        role: {
          it: 'Missione euro-giapponese con due orbiter (MPO e Mio) entrati in orbita attorno a Mercurio nel novembre 2026 per studiare campo magnetico e struttura interna.',
          en: 'Joint European-Japanese twin-orbiter mission (MPO & Mio) that entered Mercury orbit in November 2026 to probe its interior and magnetosphere.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Mercurio è quasi una "palla di ferro" rivestita di roccia: senza atmosfera subisce sbalzi di oltre 600 °C tra giorno e notte, ma nasconde ghiaccio d’acqua ai poli.',
      en: 'Mercury is essentially an iron-core world wrapped in thin rock: airless and enduring 600 °C day-night swings, yet preserving polar water ice.',
    },
    sources: ['NASA Mercury Fact Sheet', 'ESA BepiColombo Mission Science'],
  },
  {
    bodyId: 'venus',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: 'Noto dall’antichità', en: 'Known since antiquity'},
    discoveredBy: {it: 'Osservato fin dalla preistoria come "stella del mattino e della sera"', en: 'Known since prehistory as both the Morning Star and Evening Star'},
    densityKgM3: 5243,
    escapeVelocityKmS: 10.36,
    history: {
      formation: {
        it: 'Nato circa 4,5 miliardi di anni fa quasi gemello della Terra per dimensioni e composizione; alcuni modelli ipotizzano che in gioventù possa aver avuto acqua liquida prima che il Sole si scaldasse.',
        en: 'Born ~4.5 billion years ago as Earth’s near-twin in size and bulk makeup; some models suggest it may briefly have held liquid water before solar brightening.',
      },
      evolution: {
        it: 'Un effetto serra inarrestabile ha evaporato ogni eventuale oceano e accumulato una coltre schiacciante di CO₂. Un gigantesco impatto o maree atmosferiche hanno invertito la sua rotazione (oggi retrograda).',
        en: 'A runaway greenhouse boiled away any early water and trapped a crushing CO₂ blanket. Tidal torques or a giant early impact left it spinning backwards.',
      },
      futureFate: {
        it: 'Resterà una fornace vulcanica fino a quando il Sole, espandendosi in gigante rossa tra ~5 miliardi di anni, vaporizzerà la sua atmosfera e probabilmente lo inghiottirà.',
        en: 'It will remain a scorching volcanic world until the expanding red-giant Sun vaporizes its atmosphere and likely engulfs it in ~5 billion years.',
      },
    },
    structure: {
      layers: [
        {
          id: 'core',
          name: {it: 'Nucleo ferro-nichel', en: 'Iron-Nickel Core'},
          radiusFraction: 0.52,
          colorHex: '#F59E0B',
          detail: {
            it: 'Nucleo metallico di ~3.200 km di raggio, probabilmente almeno in parte liquido ma privo di convezione rapida.',
            en: 'Metallic core roughly 3,200 km in radius, likely at least partially liquid yet lacking brisk convection.',
          },
        },
        {
          id: 'mantle',
          name: {it: 'Mantello roccioso', en: 'Rocky Silicate Mantle'},
          radiusFraction: 0.92,
          colorHex: '#C2410C',
          detail: {
            it: 'Silicati caldi che alimentano migliaia di vulcani e vasti rinnovamenti periodici della crosta.',
            en: 'Hot silicate rock feeding thousands of volcanoes and periodic planet-wide resurfacing.',
          },
        },
        {
          id: 'crust',
          name: {it: 'Crosta basaltica vulcanica', en: 'Volcanic Basalt Crust'},
          radiusFraction: 0.97,
          colorHex: '#78350F',
          detail: {
            it: 'Pianure laviche relativamente giovani (300–600 milioni di anni) e altopiani come Maxwell Montes (11 km).',
            en: 'Relatively young lava plains (300–600 Myr old) and highlands rising to Maxwell Montes (11 km).',
          },
        },
        {
          id: 'atmosphere',
          name: {it: 'Atmosfera di CO₂ e nubi di H₂SO₄', en: 'CO₂ Atmosphere & H₂SO₄ Clouds'},
          radiusFraction: 1.0,
          colorHex: '#FDE68A',
          detail: {
            it: '96,5% CO₂, pressione 92 bar al suolo e spesse nubi di acido solforico che riflettono il 76% della luce.',
            en: '96.5% CO₂ at 92 bar surface pressure beneath thick sulfuric acid clouds reflecting 76% of sunlight.',
          },
        },
      ],
      core: {
        it: 'Nucleo di ferro e nichel simile a quello terrestre, ma la lentissima rotazione impedisce l’effetto dinamo magnetico.',
        en: 'Earth-like iron-nickel core, though Venus’s sluggish spin prevents a strong internal magnetic dynamo.',
      },
      surface: {
        it: 'Rocciosa e segnata da oltre 1.600 grandi vulcani (alcuni con indizi di attività recente da dati radar di Magellano), con temperatura media di +464 °C capace di fondere il piombo.',
        en: 'Covered in basaltic plains and over 1,600 major volcanoes — with radar evidence of recent eruptions — baking at +464 °C, hot enough to melt lead.',
      },
      atmosphere: {
        it: '96,5% anidride carbonica, 3,5% azoto e nubi di goccioline di acido solforico; in quota i venti superano i 360 km/h ("super-rotazione").',
        en: '96.5% carbon dioxide, 3.5% nitrogen, and sulfuric acid cloud decks racing around the planet at >360 km/h (super-rotation).',
      },
      magneticField: {
        it: 'Nessun campo magnetico interno: possiede solo una debole magnetosfera indotta dall’interazione tra vento solare e ionosfera.',
        en: 'No intrinsic magnetic field; only a weak induced magnetosphere where the solar wind collides with its upper ionosphere.',
      },
    },
    missions: [
      {
        name: 'Venera 7–14',
        agency: 'IKI / Lavochkin',
        years: '1970–1982',
        status: 'completed',
        role: {
          it: 'Venera 7 eseguì il primo atterraggio morbido su un altro pianeta (1970); Venera 13 trasmise le prime foto a colori del suolo.',
          en: 'Venera 7 achieved the first soft landing on another planet (1970); Venera 13 returned the first color surface panoramas.',
        },
      },
      {
        name: 'Magellan',
        agency: 'NASA',
        years: '1990–1994',
        status: 'completed',
        role: {
          it: 'Ha mappato col radar il 98% della superficie di Venere attraverso la coltre opaca di nubi.',
          en: 'Radar-mapped 98% of Venus’s surface right through its opaque sulfuric acid clouds.',
        },
      },
      {
        name: 'DAVINCI & EnVision',
        agency: 'NASA / ESA',
        years: '2030–2035',
        status: 'planned',
        role: {
          it: 'DAVINCI scenderà nell’atmosfera per analizzarne la chimica; ESA EnVision studierà l’attività vulcanica e la struttura interna (lancio 2031).',
          en: 'NASA DAVINCI will descend through the atmosphere to sample its chemistry; ESA EnVision (2031 launch) will probe active volcanism and interior structure.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Venere dimostra la potenza dell’effetto serra: pur essendo più lontano dal Sole di Mercurio, la sua atmosfera di CO₂ lo rende il pianeta più caldo del Sistema Solare.',
      en: 'Venus is the ultimate greenhouse lesson: farther from the Sun than Mercury, yet its dense CO₂ blanket makes it the hottest planet in the Solar System.',
    },
    sources: ['NASA Venus Exploration & Fact Sheet', 'ESA EnVision Mission'],
  },
  {
    bodyId: 'earth',
    age: {it: '~4,54 miliardi di anni', en: '~4.54 billion years'},
    discoveryYear: {it: 'La nostra casa cosmica', en: 'Our home planet'},
    discoveredBy: {it: 'Natura planetaria compresa con il modello eliocentrico (XVI sec.)', en: 'Recognized as a planet via the heliocentric revolution (16th c.)'},
    densityKgM3: 5514,
    escapeVelocityKmS: 11.19,
    history: {
      formation: {
        it: 'Si è formata circa 4,54 miliardi di anni fa per accrezione di planetesimi rocciosi. Poche decine di milioni di anni dopo, l’impatto con il protopianeta Theia generò la Luna e inclinò il nostro asse.',
        en: 'Accreted ~4.54 billion years ago from rocky planetesimals; shortly afterward, a giant collision with protoplanet Theia formed the Moon and tilted our axis.',
      },
      evolution: {
        it: 'Gli oceani comparvero oltre 4 miliardi di anni fa e la vita microbica attorno a 3,8 miliardi di anni fa. I cianobatteri arricchirono l’aria di ossigeno (Grande Ossidazione) e la tettonica a placche riciclò i continenti.',
        en: 'Oceans formed over 4 billion years ago and microbial life by ~3.8 billion years ago; cyanobacteria oxygenated the sky while plate tectonics continuously reshaped continents.',
      },
      futureFate: {
        it: 'Tra ~1 miliardo di anni il lento aumento della luminosità solare farà evaporare gli oceani. Tra ~5 miliardi di anni il Sole gigante rossa renderà la Terra incandescente e potrebbe inghiottirla.',
        en: 'In ~1 billion years gradual solar brightening will evaporate Earth’s oceans; in ~5 billion years the red-giant Sun will scorch and likely engulf our planet.',
      },
    },
    structure: {
      layers: [
        {
          id: 'inner_core',
          name: {it: 'Nucleo interno solido', en: 'Solid Inner Core'},
          radiusFraction: 0.2,
          colorHex: '#FEF3C7',
          detail: {
            it: 'Sfera di ferro-nichel solida (~1.220 km di raggio) a oltre 5.400 °C tenuta solida dalla pressione estrema.',
            en: 'Solid iron-nickel sphere (~1,220 km radius) above 5,400 °C kept solid by crushing pressure.',
          },
        },
        {
          id: 'outer_core',
          name: {it: 'Nucleo esterno liquido', en: 'Liquid Outer Core'},
          radiusFraction: 0.55,
          colorHex: '#F97316',
          detail: {
            it: 'Metallo fuso in movimento convettivo: genera la geodinamo e il campo magnetico protettivo.',
            en: 'Churning molten iron-nickel generating Earth’s geodynamo and protective magnetic shield.',
          },
        },
        {
          id: 'mantle',
          name: {it: 'Mantello silicato', en: 'Silicate Mantle'},
          radiusFraction: 0.94,
          colorHex: '#B91C1C',
          detail: {
            it: 'Spesso ~2.900 km: roccia calda plastica che muove lentamente le placche tettoniche in superficie.',
            en: '~2,900 km thick hot silicate layer whose slow convection drives surface plate tectonics.',
          },
        },
        {
          id: 'crust_atmo',
          name: {it: 'Crosta, Oceani e Atmosfera', en: 'Crust, Oceans & Atmosphere'},
          radiusFraction: 1.0,
          colorHex: '#38BDF8',
          detail: {
            it: 'Placche continentali e oceaniche, 71% acqua liquida e atmosfera protettiva con strato di ozono.',
            en: 'Tectonic crust, 71% liquid water oceans, and a protective nitrogen-oxygen atmosphere with an ozone layer.',
          },
        },
      ],
      core: {
        it: 'Doppio nucleo ferro-nichel (interno solido, esterno fuso) che alimenta la magnetosfera e il calore interno del pianeta.',
        en: 'Dual iron-nickel core (solid inner, liquid outer) powering our magnetosphere and internal geothermal heat.',
      },
      surface: {
        it: 'Unico pianeta noto con tettonica a placche attiva, acqua liquida stabile in superficie e una biosfera che modella clima e minerali.',
        en: 'Only known planet with active plate tectonics, stable liquid oceans, and a living biosphere that transforms rocks and climate.',
      },
      atmosphere: {
        it: '78% azoto, 21% ossigeno, 0,9% argon e tracce di CO₂ e vapore acqueo; trattiene un effetto serra moderato (+33 °C) e scherma dai raggi UV.',
        en: '78% nitrogen, 21% oxygen, 0.9% argon, plus trace CO₂ and water vapor, sustaining mild greenhouse warmth and UV shielding.',
      },
      magneticField: {
        it: 'Forte dipolo magnetico che devia il vento solare e i raggi cosmici, generando le aurore boreali e australi ai poli.',
        en: 'Strong global dipole deflecting solar wind and cosmic rays while funneling charged particles into polar auroras.',
      },
    },
    missions: [
      {
        name: 'ISS',
        agency: 'NASA / ESA / JAXA / CSA / Roscosmos',
        years: '1998–oggi',
        status: 'active',
        role: {
          it: 'Laboratorio orbitale abitato ininterrottamente dal 2000 per ricerca in microgravità e osservazione terrestre.',
          en: 'Orbital laboratory continuously inhabited since 2000 for microgravity science and Earth observation.',
        },
      },
      {
        name: 'Copernicus / Sentinel',
        agency: 'ESA / EU',
        years: '2014–oggi',
        status: 'active',
        role: {
          it: 'Costellazione europea che monitora oceani, ghiacci, foreste, vulcani e cambiamenti climatici in tempo reale.',
          en: 'European satellite constellation monitoring oceans, glaciers, ecosystems, and climate change in real time.',
        },
      },
      {
        name: 'SWOT',
        agency: 'NASA / CNES',
        years: '2022–oggi',
        status: 'active',
        role: {
          it: 'Prima mappa globale ad alta precisione di quasi tutta l’acqua superficiale della Terra (oceani, fiumi e laghi).',
          en: 'First high-resolution global survey of nearly all liquid surface water across Earth’s oceans, rivers, and lakes.',
        },
      },
    ],
    studyTakeaway: {
      it: 'La Terra è abitabile grazie a un equilibrio raro: distanza ideale dal Sole, acqua liquida, tettonica a placche, campo magnetico protettivo e una grande Luna stabilizzatrice.',
      en: 'Earth thrives on a rare convergence: habitable-zone sunlight, liquid oceans, plate tectonics, a protective magnetic field, and a stabilizing large Moon.',
    },
    sources: ['NASA Earth Fact Sheet', 'ESA Copernicus Earth Observation'],
  },
  {
    bodyId: 'moon',
    age: {it: '~4,51 miliardi di anni', en: '~4.51 billion years'},
    discoveryYear: {it: 'Nota dall’antichità', en: 'Known since antiquity'},
    discoveredBy: {it: 'Osservazione diretta (crateri e monti disegnati da Galileo nel 1609)', en: 'Direct observation (craters and mountains mapped by Galileo in 1609)'},
    densityKgM3: 3344,
    escapeVelocityKmS: 2.38,
    history: {
      formation: {
        it: 'Secondo l’ipotesi dell’impatto gigante (confermata dai campioni Apollo), nacque ~4,51 miliardi di anni fa dai detriti fusi espulsi quando un corpo grande come Marte (Theia) colpì la Terra primordiale.',
        en: 'According to the Giant Impact hypothesis (backed by Apollo samples), it formed ~4.51 billion years ago from molten debris blasted off when Mars-sized Theia struck early Earth.',
      },
      evolution: {
        it: 'Inizialmente coperta da un oceano di magma, subì un intenso bombardamento meteorico (~3,9 Ga); gigantesche eruzioni basaltiche riempirono i bacini formando i "mari" scuri visibili a occhio nudo.',
        en: 'Once covered by a global magma ocean, it endured heavy bombardment (~3.9 Ga), followed by basaltic lava floods that filled impact basins into dark "maria."',
      },
      futureFate: {
        it: 'Le maree la allontanano di 3,8 cm l’anno: tra ~600 milioni di anni apparirà troppo piccola per creare eclissi solari totali. Nel lontanissimo futuro condividerà il destino della Terra col Sole gigante rossa.',
        en: 'Tidal drag pushes it away by 3.8 cm/year — in ~600 million years total solar eclipses will end — and it will ultimately share Earth’s red-giant fate.',
      },
    },
    structure: {
      layers: [
        {
          id: 'core',
          name: {it: 'Piccolo nucleo ferroso', en: 'Small Iron Core'},
          radiusFraction: 0.2,
          colorHex: '#F59E0B',
          detail: {
            it: 'Raggio di ~330 km (interno solido, sottile guscio fuso): molto più piccolo rispetto a quello terrestre.',
            en: 'Only ~330 km in radius (solid inner core with thin fluid shell), proportionally tiny compared to Earth.',
          },
        },
        {
          id: 'mantle',
          name: {it: 'Mantello roccioso', en: 'Silicate Mantle'},
          radiusFraction: 0.92,
          colorHex: '#94A3B8',
          detail: {
            it: 'Rocce ricche di olivina e pirosseno, quasi del tutto solidificate e con rari terremoti lunari ("moonquakes").',
            en: 'Olivine- and pyroxene-rich rock, mostly solidified yet still producing faint moonquakes.',
          },
        },
        {
          id: 'crust',
          name: {it: 'Crosta e regolite', en: 'Crust & Regolith'},
          radiusFraction: 1.0,
          colorHex: '#E2E8F0',
          detail: {
            it: 'Altopiani chiari di anortosite, mari scuri basaltici e polvere fine (regolite) prodotta da miliardi di impatti.',
            en: 'Bright anorthosite highlands, dark basaltic maria, and powdery regolith pulverized by eons of impacts.',
          },
        },
      ],
      core: {
        it: 'Nucleo ferroso piccolo (~20% del raggio), prova chiave del fatto che la Luna si è formata soprattutto da materiale del mantello terrestre.',
        en: 'Compact iron-rich core (~20% of radius), key evidence that the Moon coalesced mostly from Earth’s rocky mantle debris.',
      },
      surface: {
        it: 'Priva di erosione da vento o pioggia: le impronte degli astronauti Apollo resteranno intatte per milioni di anni. Ghiaccio d’acqua è presente nei crateri bui del polo sud.',
        en: 'Unweathered by wind or rain — Apollo footprints will endure for millions of years — with confirmed water ice trapped in dark south-polar craters.',
      },
      atmosphere: {
        it: 'Quasi vuoto assoluto: solo una debolissima esosfera di elio, argon, neon e sodio che non trattiene il calore (da +120 °C di giorno a −130 °C di notte).',
        en: 'Near-vacuum with a tenuous exosphere of He, Ar, Ne, and Na, producing extreme temperature swings from +120 °C to −130 °C.',
      },
      magneticField: {
        it: 'Nessun campo magnetico globale attuale, anche se rocce antiche conservano tracce di una dinamo lunare attiva oltre 3 miliardi di anni fa.',
        en: 'No global magnetic field today, though ancient crustal rocks preserve magnetization from a long-extinct lunar dynamo.',
      },
    },
    missions: [
      {
        name: 'Apollo 11–17',
        agency: 'NASA',
        years: '1969–1972',
        status: 'completed',
        role: {
          it: 'Sei allunaggi con 12 astronauti e 382 kg di rocce riportate a Terra che hanno svelato l’origine del Sistema Solare.',
          en: 'Six crewed landings by 12 astronauts returning 382 kg of lunar rock that anchored Solar System chronology.',
        },
      },
      {
        name: 'Chandrayaan-3',
        agency: 'ISRO',
        years: '2023',
        status: 'completed',
        role: {
          it: 'Primo atterraggio morbido della storia vicino al polo sud lunare con il lander Vikram e il rover Pragyan.',
          en: 'Achieved history’s first soft landing near the lunar south pole with the Vikram lander and Pragyan rover.',
        },
      },
      {
        name: 'Lunar Reconnaissance Orbiter (LRO)',
        agency: 'NASA',
        years: '2009–oggi',
        status: 'active',
        role: {
          it: 'Mappa l’intera Luna in altissima risoluzione, individuando ghiaccio nei crateri polari e siti sicuri per i futuri allunaggi.',
          en: 'Maps the entire Moon in crisp detail, pinpointing polar crater ice and safe landing zones for future crews.',
        },
      },
      {
        name: 'Artemis',
        agency: 'NASA / ESA / JAXA / CSA',
        years: '2022–2030s',
        status: 'active',
        role: {
          it: 'Riporta esseri umani in orbita e al polo sud lunare con la stazione orbitale Gateway e il modulo europeo ESM.',
          en: 'Returning astronauts to lunar orbit and the south pole alongside the Gateway station and ESA’s European Service Module.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Nata da un impatto colossale, la Luna stabilizza l’asse terrestre e il nostro clima, muove le maree ed è il trampolino dell’esplorazione umana verso Marte.',
      en: 'Forged by a giant impact, the Moon steadies Earth’s axial tilt and climate, powers ocean tides, and serves as humanity’s stepping stone to Mars.',
    },
    sources: ['NASA Moon Fact Sheet (NSSDCA)', 'NASA Artemis & ESA Lunar Exploration'],
  },
  {
    bodyId: 'mars',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: 'Noto dall’antichità', en: 'Known since antiquity'},
    discoveredBy: {it: 'Osservato a occhio nudo sin dall’antichità (calotte viste nel XVII sec.)', en: 'Known since antiquity (polar caps first observed in the 17th c.)'},
    densityKgM3: 3934,
    escapeVelocityKmS: 5.03,
    history: {
      formation: {
        it: 'Si è formato ~4,5 miliardi di anni fa in tempi rapidi (pochi milioni di anni), restando più piccolo della Terra probabilmente per l’influenza gravitazionale di Giove.',
        en: 'Formed rapidly ~4.5 billion years ago, remaining smaller than Earth likely because Jupiter’s gravity starved the inner-outer boundary of material.',
      },
      evolution: {
        it: 'Nel periodo Noachiano (~4–3,7 Ga) aveva atmosfera più densa, fiumi, laghi e forse un oceano settentrionale. Quando il nucleo si raffreddò e il campo magnetico globale si spense, il vento solare spazzò via gran parte dell’atmosfera.',
        en: 'During the Noachian era (~4–3.7 Ga) it had thicker air, rivers, and lakes. Once its global magnetic field faded, the solar wind stripped away most of its atmosphere.',
      },
      futureFate: {
        it: 'Tra ~30–50 milioni di anni guadagnerà temporaneamente un anello dai resti di Fobos. Tra ~5 miliardi di anni, col Sole gigante rossa, potrebbe brevemente riscaldarsi sciogliendo i ghiacci prima di inaridirsi del tutto.',
        en: 'In ~30–50 million years Phobos’s breakup may give Mars a temporary ring; in ~5 billion years a red-giant Sun could briefly thaw its ices before baking it dry.',
      },
    },
    structure: {
      layers: [
        {
          id: 'core',
          name: {it: 'Nucleo liquido ferro-nichel-zolfo', en: 'Liquid Iron-Nickel-Sulfur Core'},
          radiusFraction: 0.5,
          colorHex: '#F97316',
          detail: {
            it: 'Rilevato dai sismometri NASA InSight: raggio di ~1.650 km avvolto da uno strato fuso di silicati (inizialmente stimato ~1.830 km).',
            en: 'Probed by NASA’s InSight seismometer: ~1,650 km liquid metal core wrapped in a molten silicate layer (initially estimated ~1,830 km).',
          },
        },
        {
          id: 'mantle',
          name: {it: 'Mantello silicato', en: 'Silicate Mantle'},
          radiusFraction: 0.96,
          colorHex: '#9A3412',
          detail: {
            it: 'Roccia quasi del tutto quiescente ma non del tutto spenta: InSight ha registrato oltre 1.300 "marsquakes".',
            en: 'Mostly dormant silicate rock, though NASA InSight recorded over 1,300 marsquakes proving residual interior activity.',
          },
        },
        {
          id: 'crust',
          name: {it: 'Crosta basaltica e ossidi di ferro', en: 'Basalt Crust & Iron Oxides'},
          radiusFraction: 1.0,
          colorHex: '#C45A3B',
          detail: {
            it: 'Spessa 24–72 km, priva di placche mobili: per questo i vulcani come l’Olympus Mons sono cresciuti per miliardi di anni.',
            en: '24–72 km thick single-plate crust, allowing hotspot volcanoes like Olympus Mons to grow colossal over billions of years.',
          },
        },
      ],
      core: {
        it: 'I dati sismici di InSight mostrano un nucleo liquido più grande e meno denso del previsto, circondato da uno strato fuso di silicati.',
        en: 'InSight seismic data revealed a larger, less dense liquid metallic core surrounded by a molten silicate boundary layer.',
      },
      surface: {
        it: 'Deserto rossastro ricco di ematite, antichi letti fluviali (come il delta del cratere Jezero), calotte polari di acqua e CO₂ e il gigantesco canyon Valles Marineris.',
        en: 'Rust-red desert carved by ancient river deltas (like Jezero Crater), water-and-CO₂ polar caps, and the 4,000 km Valles Marineris rift.',
      },
      atmosphere: {
        it: 'Sottilissima (meno dell’1% della pressione terrestre): 95,3% CO₂, 2,6% azoto e 1,9% argon; ospita tempeste di polvere capaci di avvolgere l’intero pianeta.',
        en: 'Very thin (<1% of Earth’s pressure): 95.3% CO₂, 2.6% N₂, and 1.9% Ar, yet energetic enough to whip up planet-wide dust storms.',
      },
      magneticField: {
        it: 'Nessun campo globale attuale, ma antiche rocce dell’emisfero sud conservano intense "isole" magnetiche residue.',
        en: 'No global magnetic dipole today, though ancient southern highlands retain strong localized crustal magnetic fields.',
      },
    },
    missions: [
      {
        name: 'Viking 1 & 2',
        agency: 'NASA',
        years: '1976–1982',
        status: 'completed',
        role: {
          it: 'Primi lander operativi a lungo termine su Marte, inaugurarono la ricerca di tracce biologiche nel suolo.',
          en: 'First long-lived Mars surface landers, pioneering panoramic imaging and astrobiology soil tests.',
        },
      },
      {
        name: 'InSight',
        agency: 'NASA',
        years: '2018–2022',
        status: 'completed',
        role: {
          it: 'Con il sismometro SEIS ha registrato oltre 1.300 "marsquakes", misurando per la prima volta crosta, mantello e nucleo liquido di Marte.',
          en: 'Using its SEIS seismometer, recorded 1,300+ marsquakes and directly measured Mars’s crust, mantle, and liquid core for the first time.',
        },
      },
      {
        name: 'MAVEN',
        agency: 'NASA',
        years: '2014–oggi',
        status: 'active',
        role: {
          it: 'Orbiter dedicato allo studio dell’alta atmosfera e di come il vento solare l’abbia dispersa nello spazio nel corso dei miliardi di anni.',
          en: 'Dedicated orbiter tracking Mars’s upper atmosphere and how solar wind stripped it into space over billions of years.',
        },
      },
      {
        name: 'Perseverance & Ingenuity',
        agency: 'NASA',
        years: '2021–oggi',
        status: 'active',
        role: {
          it: 'Raccoglie campioni nell’antico delta di Jezero per cercare segni di vita passata; Ingenuity ha compiuto 72 voli.',
          en: 'Caches rock cores from Jezero’s ancient river delta to search for biosignatures; Ingenuity completed 72 historic flights.',
        },
      },
      {
        name: 'ExoMars Rosalind Franklin',
        agency: 'ESA / NASA',
        years: '2028–2030+',
        status: 'planned',
        role: {
          it: 'Rover europeo dotato di trivella fino a 2 metri di profondità per cercare molecole organiche protette dalle radiazioni.',
          en: 'European rover equipped with a 2-meter subsurface drill to hunt for radiation-shielded organic biosignatures.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Marte racconta come un pianeta un tempo umido possa perdere atmosfera e acqua quando si spegne il suo campo magnetico globale.',
      en: 'Mars shows how a once-wet planet can lose its atmosphere and surface oceans after its global magnetic shield shuts down.',
    },
    sources: ['NASA Mars Fact Sheet & InSight Science', 'ESA ExoMars & Mars Express'],
  },
  {
    bodyId: 'phobos',
    age: {it: '~4,5 miliardi di anni (o ~1–2 Ga se da impatto)', en: '~4.5 billion years (or ~1–2 Ga if impact-born)'},
    discoveryYear: {it: '1877', en: '1877'},
    discoveredBy: {it: 'Asaph Hall (Osservatorio Navale USA)', en: 'Asaph Hall (U.S. Naval Observatory)'},
    densityKgM3: 1872,
    escapeVelocityKmS: 0.011,
    history: {
      formation: {
        it: 'Origine ancora dibattuta: potrebbe essere un asteroide carbonaceo catturato oppure materiale riaggregato dopo un grande impatto su Marte (la missione JAXA MMX risolverà il mistero).',
        en: 'Origin still debated: either a captured carbon-rich asteroid or re-accreted debris from a giant Martian impact — a mystery JAXA’s MMX mission aims to solve.',
      },
      evolution: {
        it: 'Un impatto quasi distruttivo scavò il gigantesco cratere Stickney (9 km, quasi metà della luna!), mentre le forze di marea marziane incidono solchi paralleli sulla superficie.',
        en: 'A near-catastrophic collision carved the 9 km Stickney Crater (nearly half its width), while Martian tidal stress stretches parallel grooves across its regolith.',
      },
      futureFate: {
        it: 'Essendo sotto l’orbita sincrona di Marte, la marea lo frena facendolo avvicinare di ~1,8 m per secolo: tra ~30–50 milioni di anni supererà il limite di Roche frantumandosi in un anello o cadendo su Marte.',
        en: 'Orbiting below Mars’s synchronous altitude, tidal drag pulls it inward ~1.8 m per century: in ~30–50 million years it will cross the Roche limit, forming a ring or impacting Mars.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rubble_core',
          name: {it: 'Interno poroso a cumulo di macerie', en: 'Porous Rubble-Pile Interior'},
          radiusFraction: 0.72,
          colorHex: '#57534E',
          detail: {
            it: 'Fino al 25–35% del volume interno potrebbe essere vuoto: blocchi rocciosi e forse ghiaccio sepolto tenuti da debole gravità.',
            en: 'Up to 25–35% empty pore space — loosely packed rocky blocks and possible buried ice held by tiny gravity.',
          },
        },
        {
          id: 'fractured_mantle',
          name: {it: 'Mantello fratturato', en: 'Fractured Subsurface'},
          radiusFraction: 0.92,
          colorHex: '#78716C',
          detail: {
            it: 'Rete di fratture interne causate dallo stress mareale di Marte e dall’impatto di Stickney.',
            en: 'Web of internal fractures driven by Martian tidal pull and the Stickney impact.',
          },
        },
        {
          id: 'regolith',
          name: {it: 'Regolite scura e solchi', en: 'Dark Regolith & Grooves'},
          radiusFraction: 1.0,
          colorHex: '#A8A29E',
          detail: {
            it: 'Strato polveroso scurissimo (riflette solo il 7% della luce) solcato da catene di crateri e fenditure.',
            en: 'Ultra-dark dusty blanket (reflecting just 7% of sunlight) scored by crater chains and tidal grooves.',
          },
        },
      ],
      core: {
        it: 'Nessun nucleo metallico differenziato: è un corpo poroso a bassa densità ("rubble pile") privo di fusione interna.',
        en: 'No differentiated metallic core — a low-density porous rubble pile that never melted into distinct layers.',
      },
      surface: {
        it: 'Tra le superfici più scure del Sistema Solare, dominata dal cratere Stickney e da misteriosi solchi larghi 100–200 metri.',
        en: 'Among the darkest surfaces in the Solar System, dominated by Stickney Crater and enigmatic 100–200 m wide grooves.',
      },
      atmosphere: {
        it: 'Completamente assente: la sua gravità minuscola non può trattenere alcuna molecola di gas.',
        en: 'Completely airless: its tiny gravity cannot retain any atmospheric gases.',
      },
      magneticField: {
        it: 'Assente; viene investita direttamente dal vento solare e dalla magnetosfera indotta di Marte.',
        en: 'None; exposed directly to solar wind and Mars’s induced magnetic tail.',
      },
    },
    missions: [
      {
        name: 'Mars Express',
        agency: 'ESA',
        years: '2003–oggi',
        status: 'active',
        role: {
          it: 'Ha eseguito i sorvoli più ravvicinati di Fobos (fino a 45 km), misurandone massa, porosità e struttura interna col radar.',
          en: 'Performed the closest Phobos flybys (down to 45 km), measuring its mass, high porosity, and subsurface radar echoes.',
        },
      },
      {
        name: 'MMX (Martian Moons eXploration)',
        agency: 'JAXA / NASA / ESA',
        years: '2026–2031',
        status: 'active',
        role: {
          it: 'Lanciata nell’ottobre 2026 (arrivo su Marte nel 2027), raccoglierà campioni dal suolo di Fobos per riportarli sulla Terra e svelarne l’origine.',
          en: 'Launched in October 2026 (arriving at Mars in 2027) to land on Phobos, collect surface samples, and return them to Earth.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Fobos è una luna condannata dal limite di Roche: orbita più veloce della rotazione di Marte e tra poche decine di milioni di anni si disintegrerà.',
      en: 'Phobos is a moon doomed by the Roche limit: orbiting faster than Mars rotates, tidal drag will shred it within ~30–50 million years.',
    },
    sources: ['NASA JPL Planetary Satellite Parameters', 'ESA Mars Express & JAXA MMX'],
  },
  {
    bodyId: 'deimos',
    age: {it: '~4,5 miliardi di anni (o formato con Fobos)', en: '~4.5 billion years (or co-formed with Phobos)'},
    discoveryYear: {it: '1877', en: '1877'},
    discoveredBy: {it: 'Asaph Hall (6 giorni prima di Fobos)', en: 'Asaph Hall (6 days before Phobos)'},
    densityKgM3: 1471,
    escapeVelocityKmS: 0.0056,
    history: {
      formation: {
        it: 'Come Fobos, ha uno spettro simile agli asteroidi scuri ma orbita quasi perfettamente sul piano equatoriale marziano, indizio compatibile con un’origine da disco di impatto o cattura evoluta.',
        en: 'Like Phobos, its dark spectrum resembles carbon-rich asteroids, yet its near-circular equatorial orbit hints at co-formation from an impact disk or tidally evolved capture.',
      },
      evolution: {
        it: 'Ha subito molti impatti, ma gran parte dei detriti è rimasta intrappolata come regolite fine che ha progressivamente colmato e levigato i crateri più vecchi.',
        en: 'Impacts blanketed its surface in fine dusty regolith that gradually filled older craters, giving it a much smoother profile than Phobos.',
      },
      futureFate: {
        it: 'A differenza di Fobos, orbita oltre il raggio sincrono di Marte: le forze di marea lo spingono lentissimamente verso l’esterno, finché un giorno potrà sfuggire alla gravità marziana.',
        en: 'Unlike Phobos, it orbits outside Mars’s synchronous radius, so tidal forces slowly push it outward until it may eventually escape Martian gravity.',
      },
    },
    structure: {
      layers: [
        {
          id: 'porous_body',
          name: {it: 'Nucleo poroso roccioso-carbonaceo', en: 'Porous Carbonaceous Interior'},
          radiusFraction: 0.78,
          colorHex: '#6B6056',
          detail: {
            it: 'Densità bassissima (1.471 kg/m³): miscela non compatta di roccia silicatica, carbonio e cavità interne.',
            en: 'Very low density (1,471 kg/m³): loosely packed carbonaceous rock, silicates, and internal voids.',
          },
        },
        {
          id: 'subsurface',
          name: {it: 'Strato frammentato', en: 'Fragmented Subsurface'},
          radiusFraction: 0.92,
          colorHex: '#8A7E72',
          detail: {
            it: 'Detriti rocciosi poco coesi che assorbono gli urti micrometeorici.',
            en: 'Weakly bound rocky fragments absorbing micrometeoroid impacts.',
          },
        },
        {
          id: 'regolith',
          name: {it: 'Coltre di regolite fine', en: 'Smooth Fine Regolith'},
          radiusFraction: 1.0,
          colorHex: '#B8ABA0',
          detail: {
            it: 'Strato soffice spesso fino a ~100 m che riempie i crateri come Voltaire e Swift.',
            en: 'Up to ~100 m thick dusty blanket smoothing over craters such as Voltaire and Swift.',
          },
        },
      ],
      core: {
        it: 'Corpo indifferenziato e leggerissimo, probabilmente un aggregato poroso di roccia primitiva.',
        en: 'Undifferentiated, ultra-lightweight porous body without an iron core.',
      },
      surface: {
        it: 'Liscia rispetto a Fobos, senza solchi profondi e con crateri larghi al massimo 2–3 km, immersi in polvere finissima.',
        en: 'Noticeably smoother than Phobos, lacking deep tidal grooves, with subdued craters up to 2–3 km wide.',
      },
      atmosphere: {
        it: 'Assente: velocità di fuga di soli 5,6 m/s (circa 20 km/h).',
        en: 'None: escape velocity is a mere 5.6 m/s (~20 km/h).',
      },
      magneticField: {
        it: 'Assente.',
        en: 'None.',
      },
    },
    missions: [
      {
        name: 'Viking 2 & MRO',
        agency: 'NASA',
        years: '1977 / 2009',
        status: 'completed',
        role: {
          it: 'Hanno catturato le prime immagini dettagliate della regolite liscia e dei crateri di Deimos.',
          en: 'Captured early close-up portraits revealing Deimos’s smooth dusty regolith and subdued craters.',
        },
      },
      {
        name: 'Emirates Mars Mission (Hope)',
        agency: 'UAESA',
        years: '2020–oggi',
        status: 'active',
        role: {
          it: 'Nel 2023 ha eseguito sorvoli ravvicinati a ~100 km analizzando il lato nascosto, suggerendo somiglianze chimiche col basalto marziano.',
          en: 'In 2023 executed ~100 km flybys of Deimos’s far side, revealing spectral clues pointing toward Martian-like basaltic material.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Deimos e Fobos hanno destini opposti rispetto al raggio sincrono di Marte: Fobos cade verso il pianeta, mentre Deimos se ne allontana lentamente.',
      en: 'Deimos and Phobos illustrate opposite sides of Mars’s synchronous orbit: Phobos spirals inward to its doom while Deimos drifts slowly outward.',
    },
    sources: ['NASA JPL Planetary Satellite Parameters', 'ESA & Emirates Mars Mission Science'],
  },
  {
    bodyId: 'vesta',
    age: {it: '~4,56 miliardi di anni', en: '~4.56 billion years'},
    discoveryYear: {it: '1807', en: '1807'},
    discoveredBy: {it: 'Heinrich Wilhelm Olbers (Osservatorio di Brema)', en: 'Heinrich Wilhelm Olbers (Bremen Observatory)'},
    densityKgM3: 3456,
    escapeVelocityKmS: 0.36,
    history: {
      formation: {
        it: 'Si è formato ~4,56 miliardi di anni fa nei primi milioni di anni del Sistema Solare: il decadimento dell’alluminio-26 fuse l’interno permettendo a ferro e nichel di sprofondare in un vero nucleo metallico come nei pianeti rocciosi.',
        en: 'Formed ~4.56 billion years ago in the first few million years of the Solar System: short-lived aluminum-26 heating melted its interior, sinking iron and nickel into a true metallic core like a terrestrial planet.',
      },
      evolution: {
        it: 'Due giganteschi impatti al polo sud (Veneneia ~2 Ga e Rheasilvia ~1 Ga fa) scavarono bacini larghi fino a 500 km, scavando il mantello profondo e lanciando nello spazio le meteoriti HED che ancora cadono sulla Terra.',
        en: 'Two colossal south-polar collisions (Veneneia ~2 Ga and Rheasilvia ~1 Ga ago) excavated 400–500 km basins, exposing deep mantle rock and blasting out the HED meteorites that still fall to Earth.',
      },
      futureFate: {
        it: 'La sua orbita nella Fascia principale interna è stabile per miliardi di anni; resterà un fossile geologico asciutto e intatto anche dopo l’evoluzione tardiva del Sole.',
        en: 'Its inner main-belt orbit will remain stable for billions of years, preserving it as a dry differentiated protoplanet fossil through the Sun’s late evolution.',
      },
    },
    structure: {
      layers: [
        {
          id: 'iron_core',
          name: {it: 'Nucleo metallico ferro-nichel', en: 'Iron-Nickel Metallic Core'},
          radiusFraction: 0.42,
          colorHex: '#94A3B8',
          detail: {
            it: 'Raggio stimato di ~110 km (oltre il 40% del raggio medio), confermato dai dati gravitazionali della sonda Dawn.',
            en: 'Estimated ~110 km radius (over 40% of mean radius), confirmed by NASA Dawn gravity measurements.',
          },
        },
        {
          id: 'olivine_mantle',
          name: {it: 'Mantello silicatico di olivina', en: 'Olivine-Rich Silicate Mantle'},
          radiusFraction: 0.82,
          colorHex: '#78716C',
          detail: {
            it: 'Mantello roccioso ricco di magnesio e silicati densi solidificatisi da un antico oceano di magma globale.',
            en: 'Dense magnesium-silicate mantle crystallized from an ancient global magma ocean.',
          },
        },
        {
          id: 'basalt_crust',
          name: {it: 'Crosta basaltica (eucriti/diogeniti)', en: 'Basaltic Crust (Eucrite/Diogenite)'},
          radiusFraction: 0.96,
          colorHex: '#A8A29E',
          detail: {
            it: 'Crosta vulcanica ignea prodotta da antiche eruzioni basaltiche e raffreddata rapidamente nello spazio.',
            en: 'Igneous volcanic crust formed by ancient basaltic eruptions and solidified in space.',
          },
        },
        {
          id: 'regolith_basins',
          name: {it: 'Regolite e bacini Rheasilvia', en: 'Regolith & Rheasilvia Basins'},
          radiusFraction: 1.0,
          colorHex: '#D6D3D1',
          detail: {
            it: 'Superficie secca solcata da profondi solchi equatoriali (Divalia Fossae) e dal picco centrale di 22 km di Rheasilvia.',
            en: 'Dry surface scarred by equatorial troughs (Divalia Fossae) and Rheasilvia’s 22 km tall central peak.',
          },
        },
      ],
      core: {
        it: 'Nucleo ferro-nichel di ~220 km di diametro che rende Vesta uno dei rari asteroidi completamente differenziati.',
        en: 'Iron-nickel core roughly 220 km across, making Vesta one of the rare fully differentiated asteroids.',
      },
      surface: {
        it: 'Estremamente accidentata, priva di ghiaccio superficiale stabile, dominata dai bacini polari meridionali e da solchi tettonici equatoriali.',
        en: 'Dramatically sculpted, dry rocky terrain dominated by south-polar giant basins and equatorial tectonic troughs.',
      },
      atmosphere: {
        it: 'Praticamente assente (vuoto spaziale con tracce minime di particelle sollevate dal vento solare).',
        en: 'Virtually airless (hard vacuum with only trace sputtered particles).',
      },
      magneticField: {
        it: 'Nessuna dinamo attiva oggi, ma alcune rocce possono conservare deboli magnetizzazioni crostali primordiali.',
        en: 'No active dynamo today, though ancient basaltic crust may retain weak primordial remanent magnetization.',
      },
    },
    missions: [
      {
        name: 'Dawn',
        agency: 'NASA',
        years: '2011–2012',
        status: 'completed',
        role: {
          it: 'Rimase in orbita attorno a Vesta per 14 mesi, mappando Rheasilvia, misurandone il nucleo metallico e confermando il legame con le meteoriti HED.',
          en: 'Orbited Vesta for 14 months, mapping Rheasilvia, confirming its metallic core, and proving its link to HED meteorites.',
        },
      },
      {
        name: 'Hubble Space Telescope',
        agency: 'NASA / ESA',
        years: '1994–oggi',
        status: 'active',
        role: {
          it: 'Riprese le prime mappe di albedo e individuò il gigantesco bacino polare meridionale molto prima dell’arrivo di Dawn.',
          en: 'Captured the first albedo maps and spotted the giant south-polar crater basin years before Dawn’s arrival.',
        },
      },
    ],
    studyTakeaway: {
      it: '4 Vesta è un "pianeta roccioso incompiuto": ha nucleo, mantello e crosta basaltica come la Terra e ci ha inviato sulla Terra migliaia di meteoriti naturali (HED).',
      en: '4 Vesta is an arrested terrestrial planet with a metal core, silicate mantle, and basaltic crust — the real parent body of Earth’s HED meteorites.',
    },
    sources: ['NASA Dawn Mission Science', 'NASA JPL Small-Body Database (4 Vesta)'],
  },
  {
    bodyId: 'ceres',
    age: {it: '~4,5 miliardi di anni', en: '~4.5 billion years'},
    discoveryYear: {it: '1801', en: '1801'},
    discoveredBy: {it: 'Giuseppe Piazzi (Osservatorio di Palermo, Italia)', en: 'Giuseppe Piazzi (Palermo Observatory, Italy)'},
    densityKgM3: 2162,
    escapeVelocityKmS: 0.51,
    history: {
      formation: {
        it: 'È un "embrione planetario" nato ~4,5 miliardi di anni fa ricco di acqua e sali; la potente gravità di Giove impedì alla Fascia degli asteroidi di fondersi in un grande pianeta, arrestando la sua crescita.',
        en: 'An arrested planetary embryo formed ~4.5 billion years ago rich in water and salts; Jupiter’s gravity disrupted the Asteroid Belt before it could grow into a full planet.',
      },
      evolution: {
        it: 'Il calore radioattivo iniziale sciolse il ghiaccio formando un oceano fangoso interno che ha alimentato criovulcani come Ahuna Mons e ha spinto salamoie in superficie nel cratere Occator.',
        en: 'Early radiogenic heat melted interior ice into a briny ocean that fed cryovolcanoes like Ahuna Mons and pushed bright salt deposits into Occator Crater.',
      },
      futureFate: {
        it: 'La sua orbita nella Fascia principale è stabile per miliardi di anni; quando il Sole diventerà una gigante rossa, i suoi ghiacci superficiali e profondi sublimeranno lasciando un nucleo roccioso secco.',
        en: 'Its main-belt orbit is stable for billions of years, though the future red-giant Sun will sublimate its ice mantle, leaving a dry rocky remnant.',
      },
    },
    structure: {
      layers: [
        {
          id: 'rocky_core',
          name: {it: 'Nucleo roccioso idrato', en: 'Hydrated Rocky Core'},
          radiusFraction: 0.72,
          colorHex: '#64748B',
          detail: {
            it: 'Rocce silicatiche alterate dall’acqua e minerali argillosi densi.',
            en: 'Water-altered silicate rock and dense clay minerals.',
          },
        },
        {
          id: 'brine_mantle',
          name: {it: 'Mantello di ghiaccio e salamoia', en: 'Ice & Residual Brine Mantle'},
          radiusFraction: 0.91,
          colorHex: '#38BDF8',
          detail: {
            it: 'Strato ricco di ghiaccio d’acqua, clatrati e sacche residue di acqua salmastra profonda.',
            en: 'Layer of water ice, clathrates, and localized pockets of deep salty brine.',
          },
        },
        {
          id: 'crust',
          name: {it: 'Crosta di argille, ghiaccio e sali', en: 'Clay, Ice & Salt Crust'},
          radiusFraction: 1.0,
          colorHex: '#94A3B8',
          detail: {
            it: 'Spessa ~40 km: argille ricche di ammoniaca, carbonati di sodio brillanti (Faculae di Occator) e composti organici.',
            en: '~40 km thick crust of ammoniated clays, bright sodium carbonate salts (Occator Faculae), and organic compounds.',
          },
        },
      ],
      core: {
        it: 'Nucleo roccioso poroso e parzialmente differenziato, ricco di minerali formatisi a contatto con acqua liquida.',
        en: 'Partially differentiated rocky core rich in minerals altered by ancient liquid water.',
      },
      surface: {
        it: 'Scura e cratereggiata ma puntellata da macchie bianchissime di sali (carbonato di sodio) e dalla montagna di ghiaccio Ahuna Mons (alta 4 km).',
        en: 'Dark cratered terrain punctuated by dazzling white sodium-carbonate salt domes and the 4 km tall cryovolcanic peak Ahuna Mons.',
      },
      atmosphere: {
        it: 'Solo una debolissima esosfera transitoria di vapore acqueo rilevata dal telescopio spaziale Herschel (ESA), prodotta da sublimazione o impatti.',
        en: 'Only a fleeting, ultra-thin water-vapor exosphere detected by ESA’s Herschel Space Observatory during ice sublimation.',
      },
      magneticField: {
        it: 'Nessun campo magnetico interno; Dawn ha però osservato deboli interazioni con il vento solare dovute a un’esosfera ionizzata transitoria.',
        en: 'No intrinsic magnetic field, though Dawn detected weak transient solar-wind bow shocks from surface ions.',
      },
    },
    missions: [
      {
        name: 'Herschel Space Observatory',
        agency: 'ESA / NASA',
        years: '2012–2013',
        status: 'completed',
        role: {
          it: 'Prima rilevazione diretta di pennacchi di vapore acqueo provenienti da Cerere.',
          en: 'Made the first definitive detection of water vapor plumes venting from Ceres.',
        },
      },
      {
        name: 'Dawn',
        agency: 'NASA',
        years: '2015–2018',
        status: 'completed',
        role: {
          it: 'Prima sonda a orbitare un pianeta nano: ha svelato sali recenti, molecole organiche e serbatoi di salamoia sotto Occator.',
          en: 'First spacecraft to orbit a dwarf planet, discovering fresh salt crusts, organics, and deep brine reservoirs under Occator.',
        },
      },
    ],
    studyTakeaway: {
      it: 'Scoperto a Palermo nel 1801, Cerere è un "mondo oceanico fossile" nel cuore della Fascia degli asteroidi, ricco di acqua ghiacciata, sali e molecole organiche.',
      en: 'Discovered in Palermo in 1801, Ceres is a relict ocean world inside the Asteroid Belt preserving water ice, briny salts, and organic chemistry.',
    },
    sources: ['NASA Dawn Mission & JPL SSD', 'ESA Herschel Science'],
  },
];
