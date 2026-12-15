/** Reference J2000.0 Julian Ephemeris Date (2000-01-01T12:00:00 TT/UTC). */
export const J2000_JD = 2_451_545.0;

/** Keplerian orbital elements and secular rates in the heliocentric J2000 ecliptic frame. */
export interface KeplerianEphemerisElement {
  readonly id: string;
  /** Reference epoch in Julian Days (J2000 = 2451545.0 for planets/Pluto). */
  readonly epochJd: number;
  /** Semi-major axis at epoch (AU) and secular rate (AU / Julian century). */
  readonly a: number;
  readonly aDot: number;
  /** Orbital eccentricity at epoch and secular rate (/ Julian century). */
  readonly e: number;
  readonly eDot: number;
  /** Inclination to J2000 ecliptic (deg) and rate (deg / Julian century). */
  readonly iDeg: number;
  readonly iDotDeg: number;
  /** Longitude of ascending node Ω (deg) and rate (deg / Julian century). */
  readonly omegaNodeDeg: number;
  readonly omegaNodeDotDeg: number;
  /** Argument of perihelion ω = ϖ - Ω (deg) and rate (deg / Julian century). */
  readonly argPerihelionDeg: number;
  readonly argPerihelionDotDeg: number;
  /** Mean anomaly M0 = L0 - ϖ0 at epoch (deg) and mean motion rate (deg / Julian century). */
  readonly meanAnomaly0Deg: number;
  readonly meanAnomalyDotDeg: number;
  readonly source: string;
}

interface StandishRow {
  readonly id: string;
  readonly a: number;
  readonly aDot: number;
  readonly e: number;
  readonly eDot: number;
  readonly iDeg: number;
  readonly iDotDeg: number;
  readonly omegaNodeDeg: number;
  readonly omegaNodeDotDeg: number;
  readonly varpiDeg: number;
  readonly varpiDotDeg: number;
  readonly meanLonDeg: number;
  readonly meanLonDotDeg: number;
  readonly source: string;
}

const GAUSSIAN_MEAN_MOTION_DEG_PER_DAY = 0.985_607_668_6;
const DAYS_PER_JULIAN_CENTURY = 36_525;

function normalizeDeg360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function fromStandish(row: StandishRow): KeplerianEphemerisElement {
  return {
    id: row.id,
    epochJd: J2000_JD,
    a: row.a,
    aDot: row.aDot,
    e: row.e,
    eDot: row.eDot,
    iDeg: row.iDeg,
    iDotDeg: row.iDotDeg,
    omegaNodeDeg: normalizeDeg360(row.omegaNodeDeg),
    omegaNodeDotDeg: row.omegaNodeDotDeg,
    argPerihelionDeg: normalizeDeg360(row.varpiDeg - row.omegaNodeDeg),
    argPerihelionDotDeg: row.varpiDotDeg - row.omegaNodeDotDeg,
    meanAnomaly0Deg: normalizeDeg360(row.meanLonDeg - row.varpiDeg),
    meanAnomalyDotDeg: row.meanLonDotDeg - row.varpiDotDeg,
    source: row.source,
  };
}

function keplerianMeanMotionDegPerCentury(semiMajorAU: number): number {
  return (GAUSSIAN_MEAN_MOTION_DEG_PER_DAY / Math.pow(semiMajorAU, 1.5)) * DAYS_PER_JULIAN_CENTURY;
}

const STANDISH_SOURCE = 'NASA/JPL Solar System Dynamics — Standish Table 1 (J2000)';
const STANDISH_PLUTO_SOURCE = 'NASA/JPL Solar System Dynamics — Standish Table 2a (J2000)';
const SBDB_2026_EPOCH_JD = 2_461_200.5; // 2026-Jun-09.0 TDB
const SBDB_SOURCE = 'NASA/JPL Small-Body Database (IAU76/J2000)';
const HALLEY_PERIHELION_1986_JD = 2_446_470.95; // 1986-02-09.45 UTC
const HALLEY_EFFECTIVE_PERIOD_DAYS = 27_563.25; // Matches both 1986-02-09 and 2061-07-28 perihelia
const COMET_67P_PERIHELION_2015_JD = 2_457_247.5854; // 2015-08-13T02:03:00 UTC (Rosetta perihelion)

export const EPHEMERIS_J2000: readonly KeplerianEphemerisElement[] = [
  fromStandish({
    id: 'mercury',
    a: 0.38709927,
    aDot: 0.00000037,
    e: 0.20563593,
    eDot: 0.00001906,
    iDeg: 7.00497902,
    iDotDeg: -0.00594749,
    omegaNodeDeg: 48.33076593,
    omegaNodeDotDeg: -0.12534081,
    varpiDeg: 77.45779628,
    varpiDotDeg: 0.16047689,
    meanLonDeg: 252.2503235,
    meanLonDotDeg: 149472.67411175,
    source: STANDISH_SOURCE,
  }),
  fromStandish({
    id: 'venus',
    a: 0.72333566,
    aDot: 0.0000039,
    e: 0.00677672,
    eDot: -0.00004107,
    iDeg: 3.39467605,
    iDotDeg: -0.0007889,
    omegaNodeDeg: 76.67984255,
    omegaNodeDotDeg: -0.27769418,
    varpiDeg: 131.60246718,
    varpiDotDeg: 0.00268329,
    meanLonDeg: 181.9790995,
    meanLonDotDeg: 58517.81538729,
    source: STANDISH_SOURCE,
  }),
  fromStandish({
    id: 'earth',
    a: 1.00000261,
    aDot: 0.00000562,
    e: 0.01671123,
    eDot: -0.00004392,
    iDeg: -0.00001531,
    iDotDeg: -0.01294668,
    omegaNodeDeg: 0.0,
    omegaNodeDotDeg: 0.0,
    varpiDeg: 102.93768193,
    varpiDotDeg: 0.32327364,
    meanLonDeg: 100.46457166,
    meanLonDotDeg: 35999.37244981,
    source: STANDISH_SOURCE,
  }),
  fromStandish({
    id: 'mars',
    a: 1.52371034,
    aDot: 0.00001847,
    e: 0.0933941,
    eDot: 0.00007882,
    iDeg: 1.84969142,
    iDotDeg: -0.00813131,
    omegaNodeDeg: 49.55953891,
    omegaNodeDotDeg: -0.29257343,
    varpiDeg: -23.94362959,
    varpiDotDeg: 0.44441088,
    meanLonDeg: -4.55343205,
    meanLonDotDeg: 19140.30268499,
    source: STANDISH_SOURCE,
  }),
  fromStandish({
    id: 'jupiter',
    a: 5.202887,
    aDot: -0.00011607,
    e: 0.04838624,
    eDot: -0.00013253,
    iDeg: 1.30439695,
    iDotDeg: -0.00183714,
    omegaNodeDeg: 100.47390909,
    omegaNodeDotDeg: 0.20469106,
    varpiDeg: 14.72847983,
    varpiDotDeg: 0.21252668,
    meanLonDeg: 34.39644051,
    meanLonDotDeg: 3034.74612775,
    source: STANDISH_SOURCE,
  }),
  fromStandish({
    id: 'saturn',
    a: 9.53667594,
    aDot: -0.0012506,
    e: 0.05386179,
    eDot: -0.00050991,
    iDeg: 2.48599187,
    iDotDeg: 0.00193609,
    omegaNodeDeg: 113.66242448,
    omegaNodeDotDeg: -0.28867794,
    varpiDeg: 92.59887831,
    varpiDotDeg: -0.41897216,
    meanLonDeg: 49.95424423,
    meanLonDotDeg: 1222.49362201,
    source: STANDISH_SOURCE,
  }),
  fromStandish({
    id: 'uranus',
    a: 19.18916464,
    aDot: -0.00196176,
    e: 0.04725744,
    eDot: -0.00004397,
    iDeg: 0.77263783,
    iDotDeg: -0.00242939,
    omegaNodeDeg: 74.01692503,
    omegaNodeDotDeg: 0.04240589,
    varpiDeg: 170.9542763,
    varpiDotDeg: 0.40805281,
    meanLonDeg: 313.23810451,
    meanLonDotDeg: 428.48202785,
    source: STANDISH_SOURCE,
  }),
  fromStandish({
    id: 'neptune',
    a: 30.06992276,
    aDot: 0.00026291,
    e: 0.00859048,
    eDot: 0.00005105,
    iDeg: 1.77004347,
    iDotDeg: 0.00035372,
    omegaNodeDeg: 131.78422574,
    omegaNodeDotDeg: -0.00508664,
    varpiDeg: 44.96476227,
    varpiDotDeg: -0.32241464,
    meanLonDeg: -55.12002969,
    meanLonDotDeg: 218.45945325,
    source: STANDISH_SOURCE,
  }),
  fromStandish({
    id: 'pluto',
    a: 39.48211675,
    aDot: -0.00031596,
    e: 0.2488273,
    eDot: 0.0000517,
    iDeg: 17.14001206,
    iDotDeg: 0.00004818,
    omegaNodeDeg: 110.30393684,
    omegaNodeDotDeg: -0.01183482,
    varpiDeg: 224.06891629,
    varpiDotDeg: -0.04062942,
    meanLonDeg: 238.92903833,
    meanLonDotDeg: 145.20780515,
    source: STANDISH_PLUTO_SOURCE,
  }),
  {
    id: 'vesta',
    epochJd: SBDB_2026_EPOCH_JD,
    a: 2.36141,
    aDot: 0,
    e: 0.08874,
    eDot: 0,
    iDeg: 7.1418,
    iDotDeg: 0,
    omegaNodeDeg: 103.809,
    omegaNodeDotDeg: 0,
    argPerihelionDeg: 151.198,
    argPerihelionDotDeg: 0,
    meanAnomaly0Deg: 109.2,
    meanAnomalyDotDeg: keplerianMeanMotionDegPerCentury(2.36141),
    source: SBDB_SOURCE,
  },
  {
    id: 'ceres',
    epochJd: SBDB_2026_EPOCH_JD,
    a: 2.76555,
    aDot: 0,
    e: 0.07969,
    eDot: 0,
    iDeg: 10.591,
    iDotDeg: 0,
    omegaNodeDeg: 80.24863,
    omegaNodeDotDeg: 0,
    argPerihelionDeg: 73.29421,
    argPerihelionDotDeg: 0,
    meanAnomaly0Deg: 274.41935,
    meanAnomalyDotDeg: keplerianMeanMotionDegPerCentury(2.76555),
    source: SBDB_SOURCE,
  },
  {
    id: 'haumea',
    epochJd: SBDB_2026_EPOCH_JD,
    a: 43.06,
    aDot: 0,
    e: 0.1944,
    eDot: 0,
    iDeg: 28.208,
    iDotDeg: 0,
    omegaNodeDeg: 121.78606,
    omegaNodeDotDeg: 0,
    argPerihelionDeg: 240.69055,
    argPerihelionDotDeg: 0,
    meanAnomaly0Deg: 223.21041,
    meanAnomalyDotDeg: keplerianMeanMotionDegPerCentury(43.06),
    source: SBDB_SOURCE,
  },
  {
    id: 'arrokoth',
    epochJd: SBDB_2026_EPOCH_JD,
    a: 44.053,
    aDot: 0,
    e: 0.0356,
    eDot: 0,
    iDeg: 2.451,
    iDotDeg: 0,
    omegaNodeDeg: 159.03773,
    omegaNodeDotDeg: 0,
    argPerihelionDeg: 188.85075,
    argPerihelionDotDeg: 0,
    meanAnomaly0Deg: 310.98393,
    meanAnomalyDotDeg: keplerianMeanMotionDegPerCentury(44.053),
    source: SBDB_SOURCE,
  },
  {
    id: 'makemake',
    epochJd: SBDB_2026_EPOCH_JD,
    a: 45.43,
    aDot: 0,
    e: 0.16126,
    eDot: 0,
    iDeg: 28.9835,
    iDotDeg: 0,
    omegaNodeDeg: 79.62,
    omegaNodeDotDeg: 0,
    argPerihelionDeg: 294.834,
    argPerihelionDotDeg: 0,
    meanAnomaly0Deg: 171.8,
    meanAnomalyDotDeg: keplerianMeanMotionDegPerCentury(45.43),
    source: SBDB_SOURCE,
  },
  {
    id: 'eris',
    epochJd: SBDB_2026_EPOCH_JD,
    a: 67.864,
    aDot: 0,
    e: 0.4398,
    eDot: 0,
    iDeg: 44.04,
    iDotDeg: 0,
    omegaNodeDeg: 36.00477,
    omegaNodeDotDeg: 0,
    argPerihelionDeg: 150.79492,
    argPerihelionDotDeg: 0,
    meanAnomaly0Deg: 211.77443,
    meanAnomalyDotDeg: keplerianMeanMotionDegPerCentury(67.864),
    source: SBDB_SOURCE,
  },
  {
    id: 'halley',
    epochJd: HALLEY_PERIHELION_1986_JD,
    a: 17.834144,
    aDot: 0,
    e: 0.9671429,
    eDot: 0,
    iDeg: 162.26269,
    iDotDeg: 0,
    omegaNodeDeg: 58.42008,
    omegaNodeDotDeg: 0,
    argPerihelionDeg: 111.33249,
    argPerihelionDotDeg: 0,
    meanAnomaly0Deg: 0.0,
    meanAnomalyDotDeg: (360 / HALLEY_EFFECTIVE_PERIOD_DAYS) * DAYS_PER_JULIAN_CENTURY,
    source: SBDB_SOURCE,
  },
  {
    id: 'comet_67p',
    epochJd: COMET_67P_PERIHELION_2015_JD,
    a: 3.4628,
    aDot: 0,
    e: 0.64097,
    eDot: 0,
    iDeg: 7.0402,
    iDotDeg: 0,
    omegaNodeDeg: 50.135,
    omegaNodeDotDeg: 0,
    argPerihelionDeg: 12.796,
    argPerihelionDotDeg: 0,
    meanAnomaly0Deg: 0.0,
    meanAnomalyDotDeg: keplerianMeanMotionDegPerCentury(3.4628),
    source: SBDB_SOURCE,
  },
];

export const EPHEMERIS_BY_ID: ReadonlyMap<string, KeplerianEphemerisElement> = new Map(
  EPHEMERIS_J2000.map((entry) => [entry.id, entry]),
);
