import type {QuizQuestion} from '../types/astronomy';

export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'q-hottest-planet',
    targetBodyId: 'venus',
    prompt: {
      it: 'Trova il pianeta più caldo del Sistema Solare: non è il più vicino al Sole, ma un effetto serra estremo lo porta a 464 °C.',
      en: 'Find the hottest planet in the Solar System: it is not the closest to the Sun, yet a runaway greenhouse effect heats it to 464 °C.',
    },
    hint: {
      it: 'È il secondo pianeta dal Sole e ruota in senso retrogrado.',
      en: 'It is the second planet from the Sun and spins backwards.',
    },
    explanation: {
      it: 'Venere raggiunge in media 464 °C grazie alla sua densissima atmosfera di anidride carbonica (92 bar di pressione), superando Mercurio.',
      en: 'Venus averages 464 °C due to its thick carbon dioxide atmosphere (92 bars of pressure), hotter than Mercury.',
    },
  },
  {
    id: 'q-most-moons',
    targetBodyId: 'saturn',
    prompt: {
      it: 'Individua il pianeta che detiene il record assoluto di lune confermate (oltre 274) ed è circondato dal sistema di anelli più spettacolare.',
      en: 'Locate the planet that holds the record for the most confirmed moons (274+) and hosts the brightest ring system.',
    },
    hint: {
      it: 'È il sesto pianeta dal Sole e ha una densità media inferiore a quella dell’acqua.',
      en: 'It is the sixth planet from the Sun and has a lower average density than water.',
    },
    explanation: {
      it: 'Saturno supera le 274 lune confermate dall’IAU/NASA, tra cui Titano ed Encelado, ed è celebre per i suoi anelli di ghiaccio e roccia.',
      en: 'Saturn has over 274 IAU/NASA-confirmed moons, including Titan and Enceladus, and iconic icy rings.',
    },
  },
  {
    id: 'q-largest-moon',
    targetBodyId: 'ganymede',
    prompt: {
      it: 'Trova la luna più grande dell’intero Sistema Solare: con 5.262 km di diametro supera persino il pianeta Mercurio!',
      en: 'Find the largest moon in the entire Solar System: at 5,262 km wide, it is even bigger than the planet Mercury!',
    },
    hint: {
      it: 'È una delle quattro lune galileiane in orbita attorno a Giove.',
      en: 'It is one of the four Galilean moons orbiting Jupiter.',
    },
    explanation: {
      it: 'Ganimede, luna di Giove, misura 5.262 km contro i 4.879 km di Mercurio ed è l’unica luna nota con un campo magnetico proprio.',
      en: 'Jupiter’s moon Ganymede spans 5,262 km vs Mercury’s 4,879 km and is the only moon known to generate its own magnetic field.',
    },
  },
  {
    id: 'q-sideways-planet',
    targetBodyId: 'uranus',
    prompt: {
      it: 'Clicca il gigante ghiacciato che ruota praticamente "sdraiato" sul fianco, con un’inclinazione assiale di 97,8 gradi.',
      en: 'Click the ice giant that spins virtually on its side, with an extreme axial tilt of 97.8 degrees.',
    },
    hint: {
      it: 'Si trova tra Saturno e Nettuno e ha una tonalità azzurro-ciano.',
      en: 'It orbits between Saturn and Neptune and glows pale cyan-blue.',
    },
    explanation: {
      it: 'Urano ha un asse inclinato di 97,8°, probabilmente a causa di uno o più impatti colossali nelle prime fasi del Sistema Solare.',
      en: 'Uranus is tilted 97.8°, likely caused by giant ancient collisions early in Solar System history.',
    },
  },
  {
    id: 'q-pluto-reclassified',
    targetBodyId: 'pluto',
    prompt: {
      it: 'Seleziona il celebre mondo della Fascia di Kuiper che nel 2006 è stato riclassificato dall’IAU come pianeta nano.',
      en: 'Select the famous Kuiper Belt world reclassified by the IAU as a dwarf planet in 2006.',
    },
    hint: {
      it: 'Forma quasi un sistema doppio con la sua luna Caronte e ha una pianura a forma di cuore.',
      en: 'It forms a near double-system with Charon and features a heart-shaped bright plain.',
    },
    explanation: {
      it: 'Plutone soddisfa due dei tre criteri IAU, ma condivide la Fascia di Kuiper con molti altri oggetti simili, perciò è un pianeta nano.',
      en: 'Pluto orbits the Sun and is round, but shares the Kuiper Belt with many similar bodies, making it a dwarf planet.',
    },
  },
  {
    id: 'q-volcanic-moon',
    targetBodyId: 'io',
    prompt: {
      it: 'Individua il corpo più vulcanicamente attivo del Sistema Solare, continuamente deformato dalle maree gravitazionali di Giove.',
      en: 'Find the most volcanically active body in the Solar System, continuously heated by Jupiter’s tidal pull.',
    },
    hint: {
      it: 'È la più interna delle quattro lune galileiane di Giove, dal colore giallo-zolfo.',
      en: 'It is the innermost of Jupiter’s four Galilean moons, tinted sulfur-yellow.',
    },
    explanation: {
      it: 'Io ospita oltre 400 vulcani attivi alimentati dal riscaldamento mareale generato da Giove e dalle lune sorelle Europa e Ganimede.',
      en: 'Io hosts over 400 active volcanoes powered by tidal heating from Jupiter and neighboring moons Europa and Ganymede.',
    },
  },
  {
    id: 'q-rugby-dwarf',
    targetBodyId: 'haumea',
    prompt: {
      it: 'Trova il pianeta nano della Fascia di Kuiper che ruota in meno di 4 ore, allungandosi come una palla da rugby e possedendo un anello.',
      en: 'Find the Kuiper Belt dwarf planet that spins in under 4 hours, stretching into a rugby-ball shape with its own ring.',
    },
    hint: {
      it: 'Cerca tra i pianeti nani oltre l’orbita di Nettuno.',
      en: 'Look among the dwarf planets beyond Neptune’s orbit.',
    },
    explanation: {
      it: 'Haumea completa una rotazione ogni 3,9 ore: la forza centrifuga lo rende un ellissoide allungato (2.322 × 1.704 × 1.026 km).',
      en: 'Haumea spins every 3.9 hours, stretching into a triaxial ellipsoid (2,322 × 1,704 × 1,026 km) surrounded by a narrow ring.',
    },
  },
  {
    id: 'q-inner-dwarf',
    targetBodyId: 'ceres',
    prompt: {
      it: 'Seleziona l’unico pianeta nano situato nel Sistema Solare interno, proprio all’interno della Fascia principale degli asteroidi.',
      en: 'Select the only dwarf planet located in the inner Solar System, right inside the main Asteroid Belt.',
    },
    hint: {
      it: 'Orbita tra Marte e Giove ed è stato esplorato dalla sonda NASA Dawn.',
      en: 'It orbits between Mars and Jupiter and was visited by NASA’s Dawn spacecraft.',
    },
    explanation: {
      it: 'Cerere ha un diametro di circa 940 km e racchiude da solo circa un quarto della massa totale della Fascia degli asteroidi.',
      en: 'Ceres spans ~940 km and accounts for roughly one quarter of the entire Asteroid Belt’s mass.',
    },
  },
  {
    id: 'q-retrograde-moon',
    targetBodyId: 'triton',
    prompt: {
      it: 'Trova la grande luna che orbita al contrario (moto retrogrado) attorno al suo pianeta, prova che fu catturata dalla Fascia di Kuiper.',
      en: 'Locate the large moon orbiting backwards (retrograde) around its planet, revealing it was captured from the Kuiper Belt.',
    },
    hint: {
      it: 'È la luna più grande del pianeta più esterno, Nettuno.',
      en: 'It is the largest moon of the outermost major planet, Neptune.',
    },
    explanation: {
      it: 'Tritone percorre un’orbita retrograda attorno a Nettuno e presenta geyser di azoto ghiacciato a −215 °C.',
      en: 'Triton orbits Neptune backwards and erupts cold nitrogen geysers at −215 °C.',
    },
  },
  {
    id: 'q-snowman-kbo',
    targetBodyId: 'arrokoth',
    prompt: {
      it: 'Individua l’oggetto primordiale a forma di "pupazzo di neve" della Fascia di Kuiper, il mondo più lontano mai visitato da una sonda.',
      en: 'Find the snowman-shaped primordial Kuiper Belt object, the most distant world ever explored up close by a spacecraft.',
    },
    hint: {
      it: 'È stato sorvolato da NASA New Horizons il 1° gennaio 2019.',
      en: 'NASA’s New Horizons flew past it on January 1, 2019.',
    },
    explanation: {
      it: 'Arrokoth (36 × 20 × 10 km) è un binario a contatto nato dall’unione delicata di due lobi ghiacciati 4,5 miliardi di anni fa.',
      en: 'Arrokoth (36 × 20 × 10 km) is a contact binary formed by two icy lobes gently merging 4.5 billion years ago.',
    },
  },
  {
    id: 'q-titan-lakes',
    targetBodyId: 'titan',
    prompt: {
      it: 'Seleziona l’unica luna del Sistema Solare avvolta da un’atmosfera densa e solcata da fiumi e laghi di metano liquido.',
      en: 'Select the only moon in the Solar System wrapped in a thick atmosphere with rivers and lakes of liquid methane.',
    },
    hint: {
      it: 'È la luna più grande di Saturno e nel 2005 vi atterrò il lander Huygens.',
      en: 'It is Saturn’s largest moon and was visited by the Huygens lander in 2005.',
    },
    explanation: {
      it: 'Titano ha un’atmosfera di azoto più densa di quella terrestre e un vero ciclo meteorologico basato su metano ed etano liquidi.',
      en: 'Titan has a nitrogen atmosphere denser than Earth’s and a complete weather cycle driven by liquid methane and ethane.',
    },
  },
  {
    id: 'q-halley-comet',
    targetBodyId: 'halley',
    prompt: {
      it: 'Trova la celebre cometa periodica con orbita ellittica retrograda che tornerà visibile nei nostri cieli nel 2061.',
      en: 'Find the famous periodic comet on an elongated retrograde orbit due to return to our skies in 2061.',
    },
    hint: {
      it: 'Mostra una coda luminosa che punta sempre lontano dal Sole.',
      en: 'It displays a luminous tail always pointing away from the Sun.',
    },
    explanation: {
      it: 'La Cometa di Halley (1P/Halley) completa un’orbita ogni 75–76 anni ed è l’unica cometa di corto periodo ben visibile a occhio nudo.',
      en: 'Halley’s Comet (1P/Halley) orbits every 75–76 years and is the only short-period comet regularly visible to the naked eye.',
    },
  },
];
