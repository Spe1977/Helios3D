import {Color3} from '@babylonjs/core/Maths/math.color';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {CreateCylinder} from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import {CreateDisc} from '@babylonjs/core/Meshes/Builders/discBuilder';
import {CreateIcoSphere} from '@babylonjs/core/Meshes/Builders/icoSphereBuilder';
import {CreateLines} from '@babylonjs/core/Meshes/Builders/linesBuilder';
import type {Mesh} from '@babylonjs/core/Meshes/mesh';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import type {Scene} from '@babylonjs/core/scene';

import {HISTORIC_SPACECRAFT} from '../data/spacecraftData';
import type {ScaleMode, SpacecraftDefinition, SpacecraftId} from '../types/astronomy';
import {
  computeSpacecraftPositionSceneInto,
  sampleSpacecraftTrajectoryScene,
} from '../utils/spacecraftMath';

interface ProbeNodeEntry {
  readonly def: SpacecraftDefinition;
  readonly root: TransformNode;
  readonly beaconMesh: Mesh;
  readonly meshes: Mesh[];
  readonly materials: StandardMaterial[];
  readonly accentColor: Color3;
  launched: boolean;
  pastLine?: Mesh;
  futureLine?: Mesh;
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
  private lastTrajectoryJd = Number.NaN;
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
      });
    }
  }

  public isVisible(): boolean {
    return this.visible;
  }

  public setVisible(nextVisible: boolean, julianDate: number, scaleMode: ScaleMode): void {
    const becameVisible = nextVisible && !this.visible;
    this.visible = nextVisible;
    if (!nextVisible) {
      for (const entry of this.probes.values()) {
        entry.root.setEnabled(false);
        if (entry.pastLine) entry.pastLine.isVisible = false;
        if (entry.futureLine) entry.futureLine.isVisible = false;
      }
      return;
    }

    if (
      becameVisible ||
      Number.isNaN(this.lastTrajectoryJd) ||
      this.lastScaleMode !== scaleMode ||
      Math.abs(julianDate - this.lastTrajectoryJd) > 45
    ) {
      this.rebuildTrajectories(julianDate, scaleMode);
    } else {
      for (const entry of this.probes.values()) {
        if (entry.pastLine) entry.pastLine.isVisible = entry.launched;
        if (entry.futureLine) entry.futureLine.isVisible = entry.launched;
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
        const line = entry.pastLine as Mesh & {color?: Color3; alpha?: number};
        line.color = entry.accentColor;
        line.alpha = isSelected ? 0.96 : this.selectedId ? 0.45 : 0.72;
      }
      if (entry.futureLine) {
        const line = entry.futureLine as Mesh & {color?: Color3; alpha?: number};
        line.color = entry.accentColor;
        line.alpha = isSelected ? 0.42 : 0.22;
      }
    }
  }

  public rebuildTrajectories(julianDate: number, scaleMode: ScaleMode): void {
    this.lastTrajectoryJd = julianDate;
    this.lastScaleMode = scaleMode;

    for (const entry of this.probes.values()) {
      if (entry.pastLine) {
        entry.pastLine.dispose(false, true);
        entry.pastLine = undefined;
      }
      if (entry.futureLine) {
        entry.futureLine.dispose(false, true);
        entry.futureLine = undefined;
      }

      if (!this.visible) continue;

      const sampled = sampleSpacecraftTrajectoryScene(entry.def.id, julianDate, scaleMode);
      const isLaunched = sampled.pastPoints.length >= 2;
      entry.launched = isLaunched;
      if (!isLaunched) continue;

      const pastVecs = sampled.pastPoints.map((p) => new Vector3(p.x, p.y, p.z));
      const pastLine = CreateLines(
        `spacecraftPast_${entry.def.id}`,
        {points: pastVecs, updatable: false},
        this.scene,
      );
      pastLine.isPickable = false;
      pastLine.renderingGroupId = 1;
      pastLine.isVisible = this.visible;
      entry.pastLine = pastLine;

      if (sampled.futurePoints.length >= 2) {
        const futureVecs = sampled.futurePoints.map((p) => new Vector3(p.x, p.y, p.z));
        const futureLine = CreateLines(
          `spacecraftFuture_${entry.def.id}`,
          {points: futureVecs, updatable: false},
          this.scene,
        );
        futureLine.isPickable = false;
        futureLine.renderingGroupId = 1;
        futureLine.isVisible = this.visible;
        entry.futureLine = futureLine;
      }
    }

    this.refreshTrajectoryStyles();
  }

  /**
   * Advances probe positions & distance-adaptive marker scales with zero per-frame allocations.
   */
  public updateForEpoch(
    julianDate: number,
    scaleMode: ScaleMode,
    cameraPosition: Vector3,
  ): void {
    if (!this.visible) return;

    for (const entry of this.probes.values()) {
      const launched = computeSpacecraftPositionSceneInto(
        entry.def.id,
        julianDate,
        scaleMode,
        this.scratchPos,
      );
      entry.launched = launched;
      if (!launched) {
        entry.root.setEnabled(false);
        if (entry.pastLine) entry.pastLine.isVisible = false;
        if (entry.futureLine) entry.futureLine.isVisible = false;
        continue;
      }

      entry.root.setEnabled(true);
      entry.root.position.set(this.scratchPos.x, this.scratchPos.y, this.scratchPos.z);
      // Point high-gain dish back toward the inner Solar System without matrix allocations
      entry.root.rotation.y = Math.atan2(this.scratchPos.x, this.scratchPos.z);

      const camDist = Vector3.Distance(cameraPosition, entry.root.position);
      const isSelected = entry.def.id === this.selectedId;
      const baseScale = Math.max(0.28, Math.min(2.6, camDist * 0.022));
      const scale = isSelected ? baseScale * 1.24 : baseScale;
      entry.root.scaling.set(scale, scale, scale);

      if (entry.pastLine) entry.pastLine.isVisible = true;
      if (entry.futureLine) entry.futureLine.isVisible = true;
    }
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
        mesh.dispose(false, true);
      }
      for (const mat of entry.materials) {
        mat.dispose();
      }
      entry.root.dispose();
    }
    this.probes.clear();
  }
}
