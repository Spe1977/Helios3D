export type Language = 'it' | 'en';

export type ScaleMode = 'exploration' | 'proportional';

export type BodyCategory =
  | 'star'
  | 'rocky_planet'
  | 'gas_giant'
  | 'ice_giant'
  | 'dwarf_planet'
  | 'asteroid'
  | 'moon'
  | 'kuiper_object'
  | 'comet';

export type FilterCategory =
  | 'all'
  | 'planets'
  | 'moons'
  | 'dwarfs'
  | 'kuiper_comets';

export type BodyShape = 'sphere' | 'ellipsoid' | 'contact_binary' | 'irregular';

export type OrbitReferencePlane = 'ecliptic' | 'equatorial';

export interface BilingualText {
  readonly it: string;
  readonly en: string;
}

export interface RingConfig {
  readonly innerMultiplier: number;
  readonly outerMultiplier: number;
  readonly colorHex: string;
  readonly secondaryColorHex: string;
  readonly opacity: number;
  readonly tiltDeg?: number;
}

export interface CelestialBody {
  readonly id: string;
  readonly name: BilingualText;
  readonly subtitle: BilingualText;
  readonly category: BodyCategory;
  readonly parentId: string | null;
  readonly shape: BodyShape;
  /** Ellipsoid scale factors (x, y, z) when shape is ellipsoid or irregular */
  readonly shapeScale?: readonly [number, number, number];
  /** Mean diameter in km (NASA Planetary Fact Sheet / JPL SSD) */
  readonly diameterKm: number;
  /** Mass in 10^21 kg (allows representing both the Sun and small moons cleanly) */
  readonly mass10e21Kg: number;
  /** Surface or cloud-top gravity in m/s^2 */
  readonly gravityMs2: number;
  /** Mean surface/cloud-top temperature in °C */
  readonly meanTempC: number;
  /** Semi-major axis from parent body (million km for heliocentric, thousand km for moons) */
  readonly semiMajorAxisKm: number;
  /** Mean distance from Sun in AU (for moons, inherits parent planet's mean AU) */
  readonly distanceFromSunAU: number;
  /** Sidereal orbital period in Earth days (negative if retrograde orbit around parent) */
  readonly orbitalPeriodDays: number;
  /** Sidereal rotation period in hours (negative indicates retrograde axial spin) */
  readonly rotationPeriodHours: number;
  /** Whether the body is synchronously tidally locked to its parent or binary partner */
  readonly tidallyLocked: boolean;
  /** Axial tilt (obliquity) in degrees */
  readonly axialTiltDeg: number;
  /** Reference plane for orbital inclination ('equatorial' around host planet tilt or 'ecliptic') */
  readonly orbitReferencePlane: OrbitReferencePlane;
  /** Orbital inclination to ecliptic (or parent equator for moons) in degrees */
  readonly orbitalInclinationDeg: number;
  /** Orbital eccentricity (0 = circular, < 1 = elliptical) */
  readonly orbitalEccentricity: number;
  /** Initial orbital phase in radians for balanced 3D starting layout */
  readonly initialPhaseRad: number;
  /** Official confirmed moons count (display label for giants where count continues to grow) */
  readonly confirmedMoonsLabel: string;
  readonly hasRings: boolean;
  readonly ringConfig?: RingConfig;
  readonly hasAtmosphere: boolean;
  readonly atmosphereColorHex?: string;
  /** Visual styling parameters for procedural PBR texture generation */
  readonly visual: {
    readonly baseColor: string;
    readonly secondaryColor: string;
    readonly accentColor: string;
    readonly explorationRadius: number;
    readonly explorationOrbitRadius: number;
    readonly textureStyle:
      | 'sun'
      | 'cratered'
      | 'venus'
      | 'earth'
      | 'mars'
      | 'jupiter'
      | 'saturn'
      | 'uranus'
      | 'neptune'
      | 'io'
      | 'europa'
      | 'titan'
      | 'iapetus'
      | 'pluto'
      | 'icy'
      | 'vesta'
      | 'red_kbo'
      | 'comet';
  };
  /** Verified educational copy & authoritative references */
  readonly summary: BilingualText;
  readonly composition: BilingualText;
  readonly funFacts: readonly BilingualText[];
  readonly missionHighlight: BilingualText;
  readonly sourceCitation: string;
}

export interface VisualOverlaySettings {
  readonly showOrbits: boolean;
  readonly showLabels: boolean;
  readonly showBelts: boolean;
  readonly showHabitableZone: boolean;
  readonly showMoons: boolean;
  readonly showAxialPoles: boolean;
  readonly showApsidesNodes: boolean;
  readonly showEclipticGrid: boolean;
  readonly showSpacecraft: boolean;
}

export type SpacecraftId =
  | 'voyager_1'
  | 'voyager_2'
  | 'new_horizons'
  | 'parker_solar_probe';

export type SpacecraftStatus = 'active' | 'interstellar' | 'pre_launch';

export interface SpacecraftMilestone {
  readonly id: string;
  readonly isoDate: string;
  readonly jd: number;
  readonly label: BilingualText;
  readonly detail: BilingualText;
}

export interface SpacecraftDefinition {
  readonly id: SpacecraftId;
  readonly name: BilingualText;
  readonly subtitle: BilingualText;
  readonly agency: string;
  readonly launchIsoDate: string;
  readonly launchJd: number;
  readonly heliopauseJd?: number;
  readonly accentColor: string;
  readonly summary: BilingualText;
  readonly milestones: readonly SpacecraftMilestone[];
  readonly sourceCitation: string;
}

export interface ProjectedSpacecraftLabel {
  readonly id: SpacecraftId;
  readonly x: number;
  readonly y: number;
  readonly visible: boolean;
}

export interface QuizQuestion {
  readonly id: string;
  readonly targetBodyId: string;
  readonly prompt: BilingualText;
  readonly hint: BilingualText;
  readonly explanation: BilingualText;
}

export interface PlanetaryExperienceResult {
  readonly weightKg: number;
  readonly weightRatio: number;
  readonly ageLocalYears: number | null;
  readonly lightTimeSeconds: number;
  readonly distanceFromEarthKm: number;
  readonly jetFlightHours: number;
  readonly probeFlightDays: number;
}

export interface LiveBodyTelemetry {
  readonly julianDate: number;
  readonly distanceFromSunAU: number;
  readonly distanceFromSunMillionKm: number;
  readonly distanceFromEarthAU: number;
  readonly distanceFromEarthMillionKm: number;
  readonly lightTimeFromEarthSeconds: number;
  readonly lightTimeFromSunSeconds: number;
  readonly orbitalSpeedKmS: number | null;
  readonly trueAnomalyDeg: number | null;
  readonly inheritsHostState: boolean;
}

export interface BodyComparisonResult {
  readonly diameterRatio: number;
  readonly gravityRatio: number;
  readonly massRatio: number;
  readonly tempDiffC: number;
  readonly orbitalPeriodRatio: number | null;
}

export interface ProjectedLabel {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly visible: boolean;
  readonly isMoon: boolean;
}

export type MissionStatus = 'completed' | 'active' | 'planned';

export interface AtlasStructureLayer {
  readonly id: string;
  readonly name: BilingualText;
  /** Cumulative normalized radius from center (0 < radiusFraction <= 1, strictly increasing) */
  readonly radiusFraction: number;
  readonly colorHex: string;
  readonly detail: BilingualText;
}

export interface AtlasMission {
  readonly name: string;
  readonly agency: string;
  readonly years: string;
  readonly status: MissionStatus;
  readonly role: BilingualText;
}

export interface CelestialAtlasEntry {
  readonly bodyId: string;
  readonly age: BilingualText;
  readonly discoveryYear: BilingualText;
  readonly discoveredBy: BilingualText;
  /** Mean bulk density in kg/m^3 (NASA Planetary Fact Sheets / JPL SSD) */
  readonly densityKgM3: number;
  /** Surface or 1-bar escape velocity in km/s */
  readonly escapeVelocityKmS: number;
  readonly history: {
    readonly formation: BilingualText;
    readonly evolution: BilingualText;
    readonly futureFate: BilingualText;
  };
  readonly structure: {
    readonly layers: readonly AtlasStructureLayer[];
    readonly core: BilingualText;
    readonly surface: BilingualText;
    readonly atmosphere: BilingualText;
    readonly magneticField: BilingualText;
  };
  readonly missions: readonly AtlasMission[];
  readonly studyTakeaway: BilingualText;
  readonly sources: readonly string[];
}

