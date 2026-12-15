import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial';
import type {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {Space} from '@babylonjs/core/Maths/math.axis';
import type {Mesh} from '@babylonjs/core/Meshes/mesh';
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import type {Vector3} from '@babylonjs/core/Maths/math.vector';

import type {CelestialBody, ScaleMode} from '../types/astronomy';
import {
  computeAxialSpinDeltaRad,
  computeBinaryBarycentricPositions,
  computeMoonVisualRate,
  computeOrbitalPosition,
  computeTidallyLockedYawRad,
  getVisualEccentricity,
  type Vec3,
} from '../utils/astronomyMath';
import {
  computeCometTailStateInto,
  elapsedDaysToJulianDate,
  type CometTailState,
} from '../utils/ephemerisMath';
import {computeSolarPlasmaTimeStep} from '../utils/shaderMath';

/** Separated comet coma, ion tail, and dust tail scene nodes & materials. */
export interface CometVisualNodes {
  readonly comaMesh: Mesh;
  readonly comaMaterial: StandardMaterial;
  readonly atmosphereMaterial?: StandardMaterial;
  readonly ionTailNode: TransformNode;
  readonly ionMaterial: StandardMaterial | ShaderMaterial;
  readonly setIonAlpha?: (alpha: number) => void;
  readonly dustTailNode: TransformNode;
  readonly dustMaterial: StandardMaterial | ShaderMaterial;
  readonly setDustAlpha?: (alpha: number) => void;
}

/** Scene node graph and visual state tracked per celestial body. */
export interface BodyNodeEntry {
  body: CelestialBody;
  barycenterNode?: TransformNode;
  barycenterPlaneNode?: TransformNode;
  orbitRoot: TransformNode;
  tiltNode: TransformNode;
  axialPoleNode?: TransformNode;
  mesh: Mesh;
  material: StandardMaterial | ShaderMaterial;
  cloudMaterial?: StandardMaterial;
  texturesHydrated: boolean;
  extraMeshes: Mesh[];
  cloudMesh?: Mesh;
  atmosphereMesh?: Mesh;
  ringMesh?: Mesh;
  cometVisuals?: CometVisualNodes;
  orbitLine?: Mesh;
  binaryOrbitLine?: Mesh;
  currentRadius: number;
  targetRadius: number;
}

/** Pre-allocated scratch buffers reused each frame to avoid render-loop GC pressure. */
export interface DynamicsScratchBuffers {
  readonly orbit: Vec3;
  readonly binaryPartner: Vec3;
  readonly cometTailState: CometTailState;
  readonly pos: Vector3;
  readonly dir: Vector3;
  readonly lookTarget: Vector3;
}

/** Input parameters for advancing one simulation step across all scene bodies. */
export interface SimulationStepInput {
  readonly entries: ReadonlyMap<string, BodyNodeEntry>;
  readonly isPlaying: boolean;
  readonly timeScaleDaysPerSec: number;
  readonly timeDirection: 1 | -1;
  readonly scaleMode: ScaleMode;
  readonly dtSec: number;
  readonly elapsedDays: number;
  readonly moonElapsedDays: number;
  readonly coronaBreathPhase: number;
  readonly solarPlasmaTime: number;
  readonly asteroidBeltMesh: Mesh | null;
  readonly kuiperBeltMesh: Mesh | null;
  readonly sunCoronaOuter: Mesh | null;
  readonly scratch: DynamicsScratchBuffers;
}

/** Updated simulation clocks and animation phase returned after one step. */
export interface SimulationStepOutput {
  readonly elapsedDays: number;
  readonly moonElapsedDays: number;
  readonly coronaBreathPhase: number;
  readonly solarPlasmaTime: number;
}

/** Applies body-specific shape proportions and uniform radius scaling to a mesh. */
export function applyBodyMeshScale(mesh: Mesh, body: CelestialBody, radius: number): void {
  if (body.shapeScale) {
    mesh.scaling.set(
      radius * body.shapeScale[0],
      radius * body.shapeScale[1],
      radius * body.shapeScale[2],
    );
  } else {
    mesh.scaling.set(radius, radius, radius);
  }
}

/**
 * Advances orbital positions, radius transitions, axial spins, comet tail orientation,
 * belt drift, and solar corona pulse for a single frame without per-frame allocations.
 */
export function stepBodiesSimulation(input: SimulationStepInput): SimulationStepOutput {
  const {
    entries,
    isPlaying,
    timeScaleDaysPerSec,
    timeDirection,
    scaleMode,
    dtSec,
    asteroidBeltMesh,
    kuiperBeltMesh,
    sunCoronaOuter,
    scratch,
  } = input;

  let {elapsedDays, moonElapsedDays, coronaBreathPhase, solarPlasmaTime} = input;

  if (isPlaying && dtSec > 0) {
    elapsedDays += dtSec * timeScaleDaysPerSec * timeDirection;
    moonElapsedDays += dtSec * computeMoonVisualRate(timeScaleDaysPerSec) * timeDirection;
    solarPlasmaTime += computeSolarPlasmaTimeStep(
      dtSec,
      isPlaying,
      timeScaleDaysPerSec,
      timeDirection,
    );
  }

  const scaleLerp = dtSec > 0 ? 1 - Math.exp(-5.5 * dtSec) : 1;

  for (const entry of entries.values()) {
    const {body} = entry;

    // Smoothly transition body visual radius when switching Exploration <-> True Scale
    const radiusDelta = Math.abs(entry.currentRadius - entry.targetRadius);
    if (radiusDelta > 0) {
      entry.currentRadius =
        radiusDelta <= 0.002
          ? entry.targetRadius
          : entry.currentRadius + (entry.targetRadius - entry.currentRadius) * scaleLerp;
      applyBodyMeshScale(entry.mesh, body, entry.currentRadius);
      if (entry.cloudMesh) {
        entry.cloudMesh.scaling.set(entry.currentRadius, entry.currentRadius, entry.currentRadius);
      }
      if (entry.atmosphereMesh) {
        entry.atmosphereMesh.scaling.set(
          entry.currentRadius,
          entry.currentRadius,
          entry.currentRadius,
        );
      }
      if (entry.ringMesh) {
        entry.ringMesh.scaling.set(entry.currentRadius, entry.currentRadius, entry.currentRadius);
      }
      if (entry.axialPoleNode) {
        entry.axialPoleNode.scaling.set(
          entry.currentRadius,
          entry.currentRadius,
          entry.currentRadius,
        );
      }
      if (body.category === 'star') {
        const coronaScale = entry.currentRadius / body.visual.explorationRadius;
        for (const halo of entry.extraMeshes) {
          halo.scaling.set(coronaScale, coronaScale, coronaScale);
        }
      }
    }

    // Compute 3D Keplerian orbital position (JPL J2000 for heliocentric bodies, calm visual cadence for moons,
    // and shared barycentric motion for the Pluto-Charon binary system)
    if (body.id === 'pluto' && entry.barycenterNode) {
      computeOrbitalPosition(body, elapsedDays, scaleMode, scratch.orbit, false);
      entry.barycenterNode.position.set(scratch.orbit.x, scratch.orbit.y, scratch.orbit.z);
      const charonEntry = entries.get('charon');
      if (charonEntry) {
        computeBinaryBarycentricPositions(
          body,
          charonEntry.body,
          moonElapsedDays,
          scaleMode,
          scratch.orbit,
          scratch.binaryPartner,
          true,
        );
        entry.orbitRoot.position.set(scratch.orbit.x, scratch.orbit.y, scratch.orbit.z);
      } else {
        entry.orbitRoot.position.set(0, 0, 0);
      }
    } else if (body.id === 'charon' && entry.barycenterPlaneNode) {
      const plutoEntry = entries.get('pluto');
      if (plutoEntry) {
        computeBinaryBarycentricPositions(
          plutoEntry.body,
          body,
          moonElapsedDays,
          scaleMode,
          scratch.binaryPartner,
          scratch.orbit,
          true,
        );
        entry.orbitRoot.position.set(scratch.orbit.x, scratch.orbit.y, scratch.orbit.z);
      }
    } else {
      const isMoon = body.parentId !== null;
      computeOrbitalPosition(
        body,
        isMoon ? moonElapsedDays : elapsedDays,
        scaleMode,
        scratch.orbit,
        isMoon,
      );
      entry.orbitRoot.position.set(scratch.orbit.x, scratch.orbit.y, scratch.orbit.z);
    }

    // Axial spin (locked bodies continuously face host/barycenter; unlocked spins halt on pause and reverse on rewind)
    if (body.tidallyLocked) {
      entry.mesh.rotation.y = computeTidallyLockedYawRad(entry.orbitRoot.position);
    } else {
      const spinDelta = computeAxialSpinDeltaRad(
        body.rotationPeriodHours,
        dtSec,
        isPlaying,
        timeScaleDaysPerSec,
        timeDirection,
      );
      if (spinDelta !== 0) {
        entry.mesh.rotation.y += spinDelta;
        if (entry.cloudMesh) {
          entry.cloudMesh.rotation.y += spinDelta * 1.18;
        }
      }
    }

    // Orient periodic comet ion tail (+r̂) & dust tail (+r̂ / -v̂) and modulate intensity with heliocentric distance AU
    if (entry.cometVisuals) {
      const jd = elapsedDaysToJulianDate(elapsedDays);
      const visualEccOverride =
        scaleMode === 'exploration'
          ? getVisualEccentricity(body, body.orbitalEccentricity, 'exploration')
          : undefined;
      if (computeCometTailStateInto(body.id, jd, scratch.cometTailState, visualEccOverride)) {
        const {
          comaMesh,
          comaMaterial,
          atmosphereMaterial,
          ionTailNode,
          ionMaterial,
          setIonAlpha,
          dustTailNode,
          dustMaterial,
          setDustAlpha,
        } = entry.cometVisuals;
        const {ionDirectionScene, dustDirectionScene, metrics} = scratch.cometTailState;

        scratch.lookTarget.set(
          ionDirectionScene.x * 10,
          ionDirectionScene.y * 10,
          ionDirectionScene.z * 10,
        );
        ionTailNode.lookAt(scratch.lookTarget, 0, 0, 0, Space.LOCAL);
        ionTailNode.scaling.set(
          metrics.ionTailScale,
          metrics.ionTailScale,
          metrics.ionTailScale,
        );
        if (setIonAlpha) {
          setIonAlpha(metrics.ionTailOpacity);
        } else {
          ionMaterial.alpha = metrics.ionTailOpacity;
        }

        scratch.lookTarget.set(
          dustDirectionScene.x * 10,
          dustDirectionScene.y * 10,
          dustDirectionScene.z * 10,
        );
        dustTailNode.lookAt(scratch.lookTarget, 0, 0, 0, Space.LOCAL);
        dustTailNode.scaling.set(
          metrics.dustTailScale,
          metrics.dustTailScale,
          metrics.dustTailScale,
        );
        if (setDustAlpha) {
          setDustAlpha(metrics.dustTailOpacity);
        } else {
          dustMaterial.alpha = metrics.dustTailOpacity;
        }

        comaMesh.scaling.set(metrics.comaScale, metrics.comaScale, metrics.comaScale);
        comaMaterial.alpha = metrics.comaOpacity;
        if (atmosphereMaterial) {
          atmosphereMaterial.alpha = 0.24 * metrics.comaOpacity;
        }
      }
    }
  }

  // Subtle slow drift of asteroid & Kuiper belts + smooth billboard-safe solar corona breathing
  if (isPlaying && dtSec > 0) {
    if (asteroidBeltMesh) {
      asteroidBeltMesh.rotation.y += 0.014 * dtSec * timeDirection;
    }
    if (kuiperBeltMesh) {
      kuiperBeltMesh.rotation.y += 0.003 * dtSec * timeDirection;
    }
  }
  if (sunCoronaOuter && dtSec > 0) {
    coronaBreathPhase += dtSec * 0.9;
    const sunEntry = entries.get('sun');
    const baseScale = sunEntry
      ? sunEntry.currentRadius / sunEntry.body.visual.explorationRadius
      : 1;
    const pulse = baseScale * (1 + 0.024 * Math.sin(coronaBreathPhase));
    sunCoronaOuter.scaling.set(pulse, pulse, pulse);
  }

  return {
    elapsedDays,
    moonElapsedDays,
    coronaBreathPhase,
    solarPlasmaTime,
  };
}
