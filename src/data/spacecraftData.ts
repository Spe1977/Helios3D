import type {SpacecraftDefinition, SpacecraftId} from '../types/astronomy';
import {dateToJulianDate} from '../utils/ephemerisMath';

export interface SpacecraftFlybyNode {
  readonly bodyId: string;
  readonly jd: number;
}

export interface SpacecraftCruiseSpec {
  readonly kind: 'outward';
  readonly nodes: readonly SpacecraftFlybyNode[];
  readonly asymptoteLonDeg: number | null;
  readonly asymptoteLatDeg: number | null;
  readonly asymptoteSpeedKmS: number;
  readonly hyperbolicBoostAU: number;
}

export interface ParkerOrbitalPhase {
  readonly startJd: number;
  readonly epochJd: number;
  readonly a: number;
  readonly e: number;
  readonly iDeg: number;
  readonly omegaNodeDeg: number;
  readonly argPerihelionDeg: number;
}

export interface ParkerTrajectorySpec {
  readonly kind: 'kepler_phases';
  readonly phases: readonly ParkerOrbitalPhase[];
}

export type SpacecraftTrajectorySpec = SpacecraftCruiseSpec | ParkerTrajectorySpec;

export const HISTORIC_SPACECRAFT: readonly SpacecraftDefinition[] = [
  {
    id: 'voyager_1',
    name: {it: 'Voyager 1', en: 'Voyager 1'},
    subtitle: {
      it: 'L’oggetto umano più lontano nello spazio interstellare',
      en: 'Humanity’s farthest spacecraft in interstellar space',
    },
    agency: 'NASA / JPL',
    launchIsoDate: '1977-09-05',
    launchJd: dateToJulianDate(Date.UTC(1977, 8, 5, 12, 56, 0)),
    heliopauseJd: dateToJulianDate(Date.UTC(2012, 7, 25, 0, 0, 0)),
    accentColor: '#38BDF8',
    summary: {
      it: 'Lanciata il 5 settembre 1977, Voyager 1 ha esplorato Giove e Saturno prima di flettersi di 35° sopra il piano dell’eclittica dopo il sorvolo di Titano. Dal 25 agosto 2012 naviga oltre l’eliopausa nel mezzo interstellare, a più di 160 UA dal Sole.',
      en: 'Launched on September 5, 1977, Voyager 1 explored Jupiter and Saturn before tilting 35° north of the ecliptic plane after its Titan flyby. Since August 25, 2012, it has cruised beyond the heliopause in interstellar space at over 160 AU from the Sun.',
    },
    milestones: [
      {
        id: 'v1_launch',
        isoDate: '1977-09-05',
        jd: dateToJulianDate(Date.UTC(1977, 8, 5, 12, 56, 0)),
        label: {it: 'Lancio da Cape Canaveral', en: 'Launch from Cape Canaveral'},
        detail: {
          it: 'Partenza su razzo Titan IIIE/Centaur diretta verso il sistema gioviano.',
          en: 'Liftoff aboard Titan IIIE/Centaur bound for the outer Solar System.',
        },
      },
      {
        id: 'v1_jupiter',
        isoDate: '1979-03-05',
        jd: dateToJulianDate(Date.UTC(1979, 2, 5, 12, 5, 0)),
        label: {it: 'Sorvolo di Giove', en: 'Jupiter Flyby'},
        detail: {
          it: 'Scoperta del vulcanismo attivo su Io e del sottile anello gioviano.',
          en: 'Discovered active volcanism on Io and Jupiter’s faint dusty ring.',
        },
      },
      {
        id: 'v1_saturn',
        isoDate: '1980-11-12',
        jd: dateToJulianDate(Date.UTC(1980, 10, 12, 23, 46, 0)),
        label: {it: 'Sorvolo di Saturno e Titano', en: 'Saturn & Titan Flyby'},
        detail: {
          it: 'Studio ravvicinato di Titano e deviazione verso l’alto fuori dal piano planetario.',
          en: 'Close Titan encounter deflecting the spacecraft steeply above the ecliptic.',
        },
      },
      {
        id: 'v1_pale_blue_dot',
        isoDate: '1990-02-14',
        jd: dateToJulianDate(Date.UTC(1990, 1, 14, 4, 48, 0)),
        label: {it: 'Ritratto di Famiglia (Pale Blue Dot)', en: 'Family Portrait (Pale Blue Dot)'},
        detail: {
          it: 'Scatto celebre della Terra da oltre 40 UA come un piccolo puntino azzurro.',
          en: 'Captured Earth as a tiny pale blue dot from over 40 AU away.',
        },
      },
      {
        id: 'v1_heliopause',
        isoDate: '2012-08-25',
        jd: dateToJulianDate(Date.UTC(2012, 7, 25, 0, 0, 0)),
        label: {it: 'Ingresso nello spazio interstellare', en: 'Entered Interstellar Space'},
        detail: {
          it: 'Attraversamento dell’eliopausa a ~121,6 UA dal Sole.',
          en: 'Crossed the heliopause boundary at ~121.6 AU from the Sun.',
        },
      },
    ],
    sourceCitation: 'NASA/JPL Horizons & Voyager Interstellar Mission',
  },
  {
    id: 'voyager_2',
    name: {it: 'Voyager 2', en: 'Voyager 2'},
    subtitle: {
      it: 'Unica sonda ad aver completato il Grand Tour dei 4 giganti',
      en: 'Only spacecraft to visit all four giant planets (Grand Tour)',
    },
    agency: 'NASA / JPL',
    launchIsoDate: '1977-08-20',
    launchJd: dateToJulianDate(Date.UTC(1977, 7, 20, 14, 29, 0)),
    heliopauseJd: dateToJulianDate(Date.UTC(2018, 10, 5, 0, 0, 0)),
    accentColor: '#A78BFA',
    summary: {
      it: 'Sfruttando un raro allineamento planetario che si ripete ogni 176 anni, Voyager 2 ha visitato Giove, Saturno, Urano (1986) e Nettuno (1989). Dopo Tritone si è diretta verso sud sotto l’eclittica e nel 2018 è entrata nello spazio interstellare.',
      en: 'Riding a once-in-176-years planetary alignment, Voyager 2 explored Jupiter, Saturn, Uranus (1986), and Neptune (1989). Diving southward past Triton, it entered interstellar space in November 2018.',
    },
    milestones: [
      {
        id: 'v2_launch',
        isoDate: '1977-08-20',
        jd: dateToJulianDate(Date.UTC(1977, 7, 20, 14, 29, 0)),
        label: {it: 'Lancio (Grand Tour)', en: 'Launch (Grand Tour)'},
        detail: {
          it: 'Partita 16 giorni prima della gemella Voyager 1 lungo una rotta più lenta ma completa.',
          en: 'Launched 16 days before Voyager 1 on a trajectory reaching all four outer giants.',
        },
      },
      {
        id: 'v2_jupiter',
        isoDate: '1979-07-09',
        jd: dateToJulianDate(Date.UTC(1979, 6, 9, 22, 29, 0)),
        label: {it: 'Sorvolo di Giove', en: 'Jupiter Flyby'},
        detail: {
          it: 'Riprese ad alta risoluzione delle bande nuvolose e di Europa.',
          en: 'Detailed imaging of Jovian cloud bands and icy Europa.',
        },
      },
      {
        id: 'v2_saturn',
        isoDate: '1981-08-25',
        jd: dateToJulianDate(Date.UTC(1981, 7, 25, 3, 24, 0)),
        label: {it: 'Sorvolo di Saturno', en: 'Saturn Flyby'},
        detail: {
          it: 'Fionda gravitazionale verso Urano attraverso il sistema degli anelli.',
          en: 'Gravity assist through Saturn’s system toward Uranus.',
        },
      },
      {
        id: 'v2_uranus',
        isoDate: '1986-01-24',
        jd: dateToJulianDate(Date.UTC(1986, 0, 24, 17, 59, 0)),
        label: {it: 'Primo sorvolo di Urano', en: 'First Uranus Flyby'},
        detail: {
          it: 'Scoperta di 10 nuove lune e immagini ravvicinate delle faglie di Miranda.',
          en: 'Discovered 10 moons and captured Miranda’s dramatic scarps.',
        },
      },
      {
        id: 'v2_neptune',
        isoDate: '1989-08-25',
        jd: dateToJulianDate(Date.UTC(1989, 7, 25, 3, 56, 0)),
        label: {it: 'Primo sorvolo di Nettuno', en: 'First Neptune Flyby'},
        detail: {
          it: 'Scoperta dei geyser di azoto su Tritone e deviazione a −48° verso sud.',
          en: 'Spotted nitrogen geysers on Triton and turned −48° southward.',
        },
      },
      {
        id: 'v2_heliopause',
        isoDate: '2018-11-05',
        jd: dateToJulianDate(Date.UTC(2018, 10, 5, 0, 0, 0)),
        label: {it: 'Spazio interstellare (~119 UA)', en: 'Interstellar Space (~119 AU)'},
        detail: {
          it: 'Secondo manufatto umano ad attraversare l’eliopausa.',
          en: 'Became the second human-made spacecraft to cross the heliopause.',
        },
      },
    ],
    sourceCitation: 'NASA/JPL Horizons & Voyager Grand Tour Archive',
  },
  {
    id: 'new_horizons',
    name: {it: 'New Horizons', en: 'New Horizons'},
    subtitle: {
      it: 'Esploratrice di Plutone, Caronte e della Fascia di Kuiper',
      en: 'Explorer of Pluto, Charon, and the Kuiper Belt',
    },
    agency: 'NASA / JHUAPL',
    launchIsoDate: '2006-01-19',
    launchJd: dateToJulianDate(Date.UTC(2006, 0, 19, 19, 0, 0)),
    accentColor: '#34D399',
    summary: {
      it: 'Partita alla velocità record di fuga terrestre nel 2006, New Horizons ha compiuto lo storico sorvolo di Plutone e Caronte nel luglio 2015 e di Arrokoth nel gennaio 2019. Oggi prosegue l’esplorazione della Fascia di Kuiper esterna oltre 60 UA.',
      en: 'Launched at record Earth-escape velocity in 2006, New Horizons executed the historic Pluto-Charon flyby in July 2015 and Arrokoth in January 2019. Today it continues surveying the outer Kuiper Belt beyond 60 AU.',
    },
    milestones: [
      {
        id: 'nh_launch',
        isoDate: '2006-01-19',
        jd: dateToJulianDate(Date.UTC(2006, 0, 19, 19, 0, 0)),
        label: {it: 'Lancio record (Atlas V)', en: 'Record Launch (Atlas V)'},
        detail: {
          it: 'Ha raggiunto l’orbita lunare in appena 9 ore, la partenza più veloce verso il Sistema Solare esterno.',
          en: 'Passed the Moon’s orbit in just 9 hours on the fastest outer-planet departure.',
        },
      },
      {
        id: 'nh_jupiter',
        isoDate: '2007-02-28',
        jd: dateToJulianDate(Date.UTC(2007, 1, 28, 5, 43, 0)),
        label: {it: 'Assist gravitazionale di Giove', en: 'Jupiter Gravity Assist'},
        detail: {
          it: 'Accelerazione di ~4 km/s risparmiando oltre tre anni di viaggio verso Plutone.',
          en: 'Gained ~4 km/s boost, trimming over three years off the trip to Pluto.',
        },
      },
      {
        id: 'nh_pluto',
        isoDate: '2015-07-14',
        jd: dateToJulianDate(Date.UTC(2015, 6, 14, 11, 49, 0)),
        label: {it: 'Sorvolo storico di Plutone', en: 'Historic Pluto Flyby'},
        detail: {
          it: 'Rivelati i ghiacciai di azoto di Tombaugh Regio a ~32,9 UA dal Sole.',
          en: 'Revealed Tombaugh Regio’s nitrogen glaciers at ~32.9 AU from the Sun.',
        },
      },
      {
        id: 'nh_arrokoth',
        isoDate: '2019-01-01',
        jd: dateToJulianDate(Date.UTC(2019, 0, 1, 5, 33, 0)),
        label: {it: 'Sorvolo di Arrokoth (486958)', en: 'Arrokoth (486958) Flyby'},
        detail: {
          it: 'Il corpo primordiale più distante mai esplorato da vicino (~43,3 UA).',
          en: 'Farthest primordial world ever explored up close (~43.3 AU).',
        },
      },
    ],
    sourceCitation: 'NASA/JPL Horizons & Johns Hopkins APL New Horizons',
  },
  {
    id: 'parker_solar_probe',
    name: {it: 'Parker Solar Probe', en: 'Parker Solar Probe'},
    subtitle: {
      it: 'La sonda più veloce della storia nella corona solare',
      en: 'Fastest spacecraft in history flying through the solar corona',
    },
    agency: 'NASA / JHUAPL',
    launchIsoDate: '2018-08-12',
    launchJd: dateToJulianDate(Date.UTC(2018, 7, 12, 7, 31, 0)),
    accentColor: '#F59E0B',
    summary: {
      it: 'Con sette sorvoli ravvicinati di Venere, Parker Solar Probe ha stretto progressivamente la propria orbita fino a sfiorare il Sole a soli ~6,16 milioni di km dalla fotosfera (< 0,05 UA), toccando i 192 km/s: il manufatto umano più veloce mai costruito.',
      en: 'Using seven Venus gravity assists, Parker Solar Probe progressively tightened its orbit to skim within ~6.16 million km of the Sun (< 0.05 AU), reaching ~192 km/s as the fastest human-made object ever built.',
    },
    milestones: [
      {
        id: 'psp_launch',
        isoDate: '2018-08-12',
        jd: dateToJulianDate(Date.UTC(2018, 7, 12, 7, 31, 0)),
        label: {it: 'Lancio su Delta IV Heavy', en: 'Launch on Delta IV Heavy'},
        detail: {
          it: 'Inizio della missione verso la corona solare protetta da scudo termico in carbonio.',
          en: 'Launched toward the solar corona behind a carbon-composite heat shield.',
        },
      },
      {
        id: 'psp_corona',
        isoDate: '2021-04-28',
        jd: dateToJulianDate(Date.UTC(2021, 3, 28, 12, 0, 0)),
        label: {it: 'Primo ingresso nella corona', en: 'First Touch of the Corona'},
        detail: {
          it: 'Prima sonda della storia ad attraversare la superficie critica di Alfvén.',
          en: 'First spacecraft ever to fly inside the Sun’s Alfvén critical surface.',
        },
      },
      {
        id: 'psp_record_perihelion',
        isoDate: '2024-12-24',
        jd: dateToJulianDate(Date.UTC(2024, 11, 24, 11, 53, 0)),
        label: {it: 'Perielio record (~0,045 UA · 192 km/s)', en: 'Record Perihelion (~0.045 AU · 192 km/s)'},
        detail: {
          it: 'Massimo avvicinamento alla fotosfera (9,86 raggi solari) e record assoluto di velocità.',
          en: 'Closest solar pass at 9.86 solar radii and all-time human speed record.',
        },
      },
    ],
    sourceCitation: 'NASA/JPL Horizons & Johns Hopkins APL Parker Solar Probe',
  },
];

export const SPACECRAFT_BY_ID: ReadonlyMap<SpacecraftId, SpacecraftDefinition> = new Map(
  HISTORIC_SPACECRAFT.map((item) => [item.id, item]),
);

export const SPACECRAFT_TRAJECTORY_SPECS: Readonly<
  Record<SpacecraftId, SpacecraftTrajectorySpec>
> = {
  voyager_1: {
    kind: 'outward',
    nodes: [
      {bodyId: 'earth', jd: dateToJulianDate(Date.UTC(1977, 8, 5, 12, 56, 0))},
      {bodyId: 'jupiter', jd: dateToJulianDate(Date.UTC(1979, 2, 5, 12, 5, 0))},
      {bodyId: 'saturn', jd: dateToJulianDate(Date.UTC(1980, 10, 12, 23, 46, 0))},
    ],
    asymptoteLonDeg: 255.0,
    asymptoteLatDeg: 35.0,
    asymptoteSpeedKmS: 16.95,
    hyperbolicBoostAU: 4.4,
  },
  voyager_2: {
    kind: 'outward',
    nodes: [
      {bodyId: 'earth', jd: dateToJulianDate(Date.UTC(1977, 7, 20, 14, 29, 0))},
      {bodyId: 'jupiter', jd: dateToJulianDate(Date.UTC(1979, 6, 9, 22, 29, 0))},
      {bodyId: 'saturn', jd: dateToJulianDate(Date.UTC(1981, 7, 25, 3, 24, 0))},
      {bodyId: 'uranus', jd: dateToJulianDate(Date.UTC(1986, 0, 24, 17, 59, 0))},
      {bodyId: 'neptune', jd: dateToJulianDate(Date.UTC(1989, 7, 25, 3, 56, 0))},
    ],
    asymptoteLonDeg: 289.0,
    asymptoteLatDeg: -48.0,
    asymptoteSpeedKmS: 15.37,
    hyperbolicBoostAU: 3.1,
  },
  new_horizons: {
    kind: 'outward',
    nodes: [
      {bodyId: 'earth', jd: dateToJulianDate(Date.UTC(2006, 0, 19, 19, 0, 0))},
      {bodyId: 'jupiter', jd: dateToJulianDate(Date.UTC(2007, 1, 28, 5, 43, 0))},
      {bodyId: 'pluto', jd: dateToJulianDate(Date.UTC(2015, 6, 14, 11, 49, 0))},
      {bodyId: 'arrokoth', jd: dateToJulianDate(Date.UTC(2019, 0, 1, 5, 33, 0))},
    ],
    asymptoteLonDeg: null,
    asymptoteLatDeg: null,
    asymptoteSpeedKmS: 13.78,
    hyperbolicBoostAU: 0,
  },
  parker_solar_probe: {
    kind: 'kepler_phases',
    phases: [
      {
        startJd: dateToJulianDate(Date.UTC(2018, 7, 12, 7, 31, 0)),
        epochJd: dateToJulianDate(Date.UTC(2018, 10, 6, 3, 27, 0)),
        a: 0.5485,
        e: 0.697,
        iDeg: 3.4,
        omegaNodeDeg: 205,
        argPerihelionDeg: 195,
      },
      {
        startJd: dateToJulianDate(Date.UTC(2019, 11, 26, 0, 0, 0)),
        epochJd: dateToJulianDate(Date.UTC(2021, 0, 17, 17, 40, 0)),
        a: 0.4545,
        e: 0.79,
        iDeg: 3.4,
        omegaNodeDeg: 205,
        argPerihelionDeg: 195,
      },
      {
        startJd: dateToJulianDate(Date.UTC(2021, 9, 9, 0, 0, 0)),
        epochJd: dateToJulianDate(Date.UTC(2023, 2, 17, 20, 30, 0)),
        a: 0.415,
        e: 0.851,
        iDeg: 3.4,
        omegaNodeDeg: 205,
        argPerihelionDeg: 195,
      },
      {
        startJd: dateToJulianDate(Date.UTC(2024, 10, 6, 0, 0, 0)),
        epochJd: dateToJulianDate(Date.UTC(2024, 11, 24, 11, 53, 0)),
        a: 0.3885,
        e: 0.88314,
        iDeg: 3.4,
        omegaNodeDeg: 205,
        argPerihelionDeg: 195,
      },
    ],
  },
};
