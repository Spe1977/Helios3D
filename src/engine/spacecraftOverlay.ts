import {Color3} from '@babylonjs/core/Maths/math.color';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {CreateCylinder} from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import {CreateDisc} from '@babylonjs/core/Meshes/Builders/discBuilder';
import {CreateIcoSphere} from '@babylonjs/core/Meshes/Builders/icoSphereBuilder';
import {CreateLines} from '@babylonjs/core/Meshes/Builders/linesBuilder';
import type {LinesMesh} from '@babylonjs/core/Meshes/linesMesh';
import type {Mesh} from '@babylonjs/core/Meshes/mesh';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import type {Scene} from '@babylonjs/core/scene';

import {HISTORIC_SPACECRAFT, SPACECRAFT_TRAJECTORY_SPECS} from '../data/spacecraftData';
import type {ScaleMode, SpacecraftDefinition, SpacecraftId} from '../types/astronomy';
import {
  computeSpacecraftPositionSceneInto,
  sampleSpacecraftTrajectoryScene,
  selectParkerPhase,
} from '../utils/spacecraftMath';

interface ProbeNodeEntry {
  readonly def: SpacecraftDefinition;
  readonly root: TransformNode;
  readonly beaconMesh: Mesh;
  readonly meshes: Mesh[];
  readonly materials: StandardMaterial[];
  readonly accentColor: Color3;
  launched: boolean;
  sampledJd: number;
  pastLine?: LinesMesh;
  futureLine?: LinesMesh;
}

/**
 * Manages lightweight 3D markers and historical/projected trajectories for the 4 offline historic
 * spacecraft (`Voyager 1`, `Voyager 2`, `New Horizons`, `Parker Solar Probe`).
 */
export class SpacecraftOverlayController {
  private readonly scene: Scene;
  private readonly probes = new Map<SpacecraftId, ProbeNodeEntry>();
  private readonly scratchPos = {x: 0, y: 0, z: 0};
  private visible = false;
  private selectedId: SpacecraftId | null = null;
  private lastPositionJd = Number.NaN;
  private lastScaleMode: ScaleMode = 'exploration';

  constructor(scene: Scene, initialVisible = false) {
    this.scene = scene;
    this.visible = initialVisible;

    for (const def of HISTORIC_SPACECRAFT) {
      const root = new TransformNode(`spacecraftRoot_${def.id}`, scene);
      const accentColor = Color3.FromHexString(def.accentColor);

      const busMat = new StandardMaterial(`spacecraftBusMat_${def.id}`, scene);
      busMat.diffuseColor = Color3.FromHexString('#CBD5E1');
      busMat.emissiveColor = accentColor.scale(0.28);
      busMat.specularColor = new Color3(0.45, 0.5, 0.6);

      const beaconMat = new StandardMaterial(`spacecraftBeaconMat_${def.id}`, scene);
      beaconMat.disableLighting = true;
      beaconMat.emissiveColor = accentColor;
      beaconMat.specularColor = Color3.Black();

      // Octahedral spacecraft bus
      const bus = CreateIcoSphere(
        `spacecraftBus_${def.id}`,
        {radius: 0.34, subdivisions: 1},
        scene,
      );
      bus.parent = root;
      bus.isPickable = false;
      bus.renderingGroupId = 1;
      bus.material = busMat;

      // High-gain parabolic dish oriented toward inner system (-Z)
      const dish = CreateDisc(
        `spacecraftDish_${def.id}`,
        {radius: 0.54, tessellation: 18},
        scene,
      );
      dish.position.set(0, 0, -0.22);
      dish.rotation.x = Math.PI;
      dish.parent = root;
      dish.isPickable = false;
      dish.renderingGroupId = 1;
      dish.material = busMat;

      // Subtle magnetometer boom / solar probe shield spar
      const boom = CreateCylinder(
        `spacecraftBoom_${def.id}`,
        {diameter: 0.08, height: 1.05, tessellation: 8},
        scene,
      );
      boom.rotation.x = Math.PI / 2;
      boom.position.set(0, 0, 0.35);
      boom.parent = root;
      boom.isPickable = false;
      boom.renderingGroupId = 1;
      boom.material = busMat;

      // Crisp beacon diamond visible from system overview
      const beaconMesh = CreateIcoSphere(
        `spacecraftBeacon_${def.id}`,
        {radius: 0.22, subdivisions: 1},
        scene,
      );
      beaconMesh.position.set(0, 0.42, 0);
      beaconMesh.parent = root;
      beaconMesh.isPickable = false;
      beaconMesh.renderingGroupId = 1;
      beaconMesh.material = beaconMat;

      root.setEnabled(false);

      this.probes.set(def.id, {
        def,
        root,
        beaconMesh,
        meshes: [bus, dish, boom, beaconMesh],
        materials: [busMat, beaconMat],
        accentColor,
        launched: false,
        sampledJd: Number.NaN,
      });
    }
  }

  public isVisible(): boolean {
    return this.visible;
  }

  public setVisible(nextVisible: boolean, julianDate: number, scaleMode: ScaleMode): void {
    this.visible = nextVisible;
    if (nextVisible) {
      this.updateForEpoch(julianDate, scaleMode, Vector3.ZeroReadOnly, true);
    } else {
      for (const entry of this.probes.values()) {
        entry.root.setEnabled(false);
        if (entry.pastLine) entry.pastLine.isVisible = false;
        if (entry.futureLine) entry.futureLine.isVisible = false;
      }
    }
  }

  public setSelected(selectedId: SpacecraftId | null): void {
    if (this.selectedId === selectedId) return;
    this.selectedId = selectedId;
    this.refreshTrajectoryStyles();
  }

  private refreshTrajectoryStyles(): void {
    for (const entry of this.probes.values()) {
      const isSelected = entry.def.id === this.selectedId;
      if (entry.pastLine) {
        const line = entry.pastLine;
        line.color = entry.accentColor;
        line.alpha = isSelected ? 0.96 : this.selectedId ? 0.45 : 0.72;
      }
      if (entry.futureLine) {
        const line = entry.futureLine;
        line.color = entry.accentColor;
        line.alpha = isSelected ? 0.42 : 0.22;
      }
    }
  }

  private updateLine(
    name: string,
    points: readonly {x: number; y: number; z: number}[],
    line?: LinesMesh,
  ): LinesMesh {
    if (line && line.getTotalVertices() !== points.length) {
      line.dispose(false, true);
      line = undefined;
    }
    const result = CreateLines(name, {
      points: points.map((p) => new Vector3(p.x, p.y, p.z)),
      updatable: true,
      instance: line,
    }, this.scene);
    result.isPickable = false;
    result.renderingGroupId = 1;
    return result;
  }

  private moveEndpoint(line: LinesMesh, position: Vector3, last: boolean): void {
    const vertices = line.getVerticesData('position');
    if (!vertices) return;
    position.toArray(vertices, last ? vertices.length - 3 : 0);
    line.updateVerticesData('position', vertices, true);
  }

  private needsSamples(entry: ProbeNodeEntry, jd: number, jump: boolean): boolean {
    const spec = SPACECRAFT_TRAJECTORY_SPECS[entry.def.id];
    const previous = entry.sampledJd;
    if (spec.kind === 'kepler_phases') {
      // Parker draws one closed ellipse per phase, independent of anomaly.
      return selectParkerPhase(spec.phases, jd) !== selectParkerPhase(spec.phases, previous);
    }
    if (jump || Math.abs(jd - previous) >= 30) return true;
    // Do not skip a flyby or rewind past the penultimate sample of a short arc.
    let start = entry.def.launchJd;
    for (const node of spec.nodes) {
      // When leaving an exact encounter, add a new segment before moving its endpoint.
      if (previous === node.jd || (previous >= node.jd) !== (jd >= node.jd)) return true;
      if (previous >= node.jd) start = node.jd;
    }
    return jd < previous - (previous - start) / 20;
  }

  /** Return the selected probe only when it crosses its launch date in either direction. */
  public updateForEpoch(
    julianDate: number,
    scaleMode: ScaleMode,
    cameraPosition: Vector3,
    jump = false,
  ): SpacecraftId | null {
    if (!this.visible) return null;
    const scaleChanged = this.lastScaleMode !== scaleMode;
    const moved = julianDate !== this.lastPositionJd;
    let launchTransition: SpacecraftId | null = null;
    let restyle = false;
    for (const entry of this.probes.values()) {
      const launched = computeSpacecraftPositionSceneInto(
        entry.def.id,
        julianDate,
        scaleMode,
        this.scratchPos,
      );
      const isSelected = entry.def.id === this.selectedId;
      if (isSelected && launched !== entry.launched) launchTransition = entry.def.id;
      if (!launched) {
        entry.launched = false;
        entry.root.setEnabled(false);
        if (entry.pastLine) entry.pastLine.isVisible = false;
        if (entry.futureLine) entry.futureLine.isVisible = false;
        continue;
      }

      entry.root.setEnabled(true);
      entry.root.position.set(this.scratchPos.x, this.scratchPos.y, this.scratchPos.z);
      if (!entry.launched || scaleChanged || (moved && this.needsSamples(entry, julianDate, jump))) {
        const {id} = entry.def;
        const sampled = sampleSpacecraftTrajectoryScene(id, julianDate, scaleMode);
        entry.pastLine = this.updateLine(`spacecraftPast_${id}`, sampled.pastPoints, entry.pastLine);
        if (sampled.futurePoints.length >= 2) {
          entry.futureLine = this.updateLine(`spacecraftFuture_${id}`, sampled.futurePoints, entry.futureLine);
        }
        entry.sampledJd = julianDate;
        restyle = true;
      } else if (moved && entry.pastLine && entry.futureLine) {
        this.moveEndpoint(entry.pastLine, entry.root.position, true);
        this.moveEndpoint(entry.futureLine, entry.root.position, false);
      }
      entry.launched = true;
      // Point high-gain dish back toward the inner Solar System without matrix allocations
      entry.root.rotation.y = Math.atan2(this.scratchPos.x, this.scratchPos.z);

      const camDist = Vector3.Distance(cameraPosition, entry.root.position);
      const baseScale = Math.max(0.28, Math.min(2.6, camDist * 0.022));
      const scale = isSelected ? baseScale * 1.24 : baseScale;
      entry.root.scaling.set(scale, scale, scale);

      if (entry.pastLine) entry.pastLine.isVisible = true;
      if (entry.futureLine) entry.futureLine.isVisible = true;
    }
    this.lastScaleMode = scaleMode;
    this.lastPositionJd = julianDate;
    if (restyle) this.refreshTrajectoryStyles();
    return launchTransition;
  }

  public getProbeWorldPositionInto(id: SpacecraftId, out: Vector3): boolean {
    if (!this.visible) return false;
    const entry = this.probes.get(id);
    if (!entry || !entry.launched) return false;
    out.copyFrom(entry.root.position);
    return true;
  }

  public forEachVisibleProbe(
    visitor: (id: SpacecraftId, worldPos: Vector3) => void,
  ): void {
    if (!this.visible) return;
    for (const entry of this.probes.values()) {
      if (entry.launched) {
        visitor(entry.def.id, entry.root.position);
      }
    }
  }

  public dispose(): void {
    for (const entry of this.probes.values()) {
      entry.pastLine?.dispose(false, true);
      entry.futureLine?.dispose(false, true);
      for (const mesh of entry.meshes) {
        mesh.dispose(false, false);
      }
      for (const mat of entry.materials) {
        mat.dispose();
      }
      entry.root.dispose();
    }
    this.probes.clear();
  }
}
