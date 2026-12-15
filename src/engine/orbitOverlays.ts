import {Color3} from '@babylonjs/core/Maths/math.color';
import {Matrix, Vector3} from '@babylonjs/core/Maths/math.vector';
import {Material} from '@babylonjs/core/Materials/material';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {DynamicTexture} from '@babylonjs/core/Materials/Textures/dynamicTexture';
import {CreateCylinder} from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import {CreateDisc} from '@babylonjs/core/Meshes/Builders/discBuilder';
import {CreateIcoSphere} from '@babylonjs/core/Meshes/Builders/icoSphereBuilder';
import {CreateLineSystem, CreateLines} from '@babylonjs/core/Meshes/Builders/linesBuilder';
import {CreatePlane} from '@babylonjs/core/Meshes/Builders/planeBuilder';
import type {Mesh} from '@babylonjs/core/Meshes/mesh';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import type {Scene} from '@babylonjs/core/scene';

import {BODY_BY_ID} from '../data/solarSystemData';
import type {CelestialBody, ScaleMode} from '../types/astronomy';
import {
  computeBinaryMassFractions,
  computeOrbitalApsidesAndNodes,
  computeOrbitalPointAtEccentricAnomaly,
  getVisualOrbitRadius,
} from '../utils/astronomyMath';
import {SIMULATION_EPOCH_JD} from '../utils/ephemerisMath';
import {computeAdaptiveBadgeTransform} from '../utils/shaderMath';
import type {BodyNodeEntry} from './bodyDynamics';
import {createRingTexture} from './proceduralTextures';

export interface DisposableOverlayHandle {
  readonly dispose: () => void;
}

export interface ApsidesOverlayHandle extends DisposableOverlayHandle {
  readonly updateForCamera: (cameraPosition: Vector3) => void;
}

interface ThinBeltSpec {
  readonly meshName: string;
  readonly materialName: string;
  readonly count: number;
  readonly protoRadius: number;
  readonly diffuseColor: Color3;
  readonly emissiveColor: Color3;
  readonly innerRadius: number;
  readonly outerRadius: number;
  readonly verticalSpread: number;
  readonly minScale: number;
  readonly scaleSpan: number;
  readonly axisFactors: readonly [number, number, number];
}

function createThinInstanceBelt(
  scene: Scene,
  spec: ThinBeltSpec,
  nextRand: () => number,
): Mesh {
  const proto = CreateIcoSphere(spec.meshName, {radius: spec.protoRadius, subdivisions: 1}, scene);
  const mat = new StandardMaterial(spec.materialName, scene);
  mat.diffuseColor = spec.diffuseColor;
  mat.emissiveColor = spec.emissiveColor;
  mat.specularColor = Color3.Black();
  proto.material = mat;
  proto.isPickable = false;

  const matrices = new Float32Array(spec.count * 16);
  const [sx, sy, sz] = spec.axisFactors;

  for (let i = 0; i < spec.count; i++) {
    const angle = nextRand() * Math.PI * 2;
    const rad = spec.innerRadius + nextRand() * (spec.outerRadius - spec.innerRadius);
    const y = (nextRand() - 0.5) * spec.verticalSpread;
    const s = spec.minScale + nextRand() * spec.scaleSpan;
    const rot = new Vector3(
      nextRand() * Math.PI,
      nextRand() * Math.PI,
      nextRand() * Math.PI,
    ).toQuaternion();
    const m = Matrix.Compose(
      new Vector3(s * sx, s * sy, s * sz),
      rot,
      new Vector3(Math.cos(angle) * rad, y, Math.sin(angle) * rad),
    );
    m.copyToArray(matrices, i * 16);
  }

  proto.thinInstanceSetBuffer('matrix', matrices, 16, true);
  proto.thinInstanceRefreshBoundingInfo(true);
  proto.renderingGroupId = 1;
  proto.alwaysSelectAsActiveMesh = true;
  return proto;
}

/** Updates color and opacity of a body's orbit curve based on selection/hover context. */
export function styleOrbitLine(
  line: Mesh,
  body: CelestialBody,
  selectedBodyId: string | null,
  hoveredBodyId: string | null,
): void {
  const linesMesh = line as Mesh & {color?: Color3; alpha?: number};
  const isSelected = body.id === selectedBodyId;
  const isHovered = body.id === hoveredBodyId;
  const hasSelectedContext = Boolean(selectedBodyId);
  const isChildOfSelected = Boolean(
    body.parentId && selectedBodyId && body.parentId === selectedBodyId,
  );

  if (isSelected) {
    linesMesh.color = Color3.FromHexString('#38BDF8');
    linesMesh.alpha = 0.94;
    return;
  }
  if (isHovered) {
    linesMesh.color = Color3.FromHexString('#7DD3FC');
    linesMesh.alpha = 0.78;
    return;
  }
  if (isChildOfSelected) {
    linesMesh.color = Color3.FromHexString('#94A3B8');
    linesMesh.alpha = 0.44;
    return;
  }

  const focusDim = hasSelectedContext ? 0.58 : 1.0;
  if (body.category === 'comet') {
    linesMesh.color = Color3.FromHexString('#7DD3FC');
    linesMesh.alpha = 0.34 * focusDim;
  } else if (
    body.category === 'dwarf_planet' ||
    body.category === 'asteroid' ||
    body.category === 'kuiper_object'
  ) {
    linesMesh.color = Color3.FromHexString('#818CF8');
    linesMesh.alpha = 0.24 * focusDim;
  } else if (body.category === 'moon') {
    linesMesh.color = Color3.FromHexString('#94A3B8');
    linesMesh.alpha = 0.2 * focusDim;
  } else {
    linesMesh.color = Color3.FromHexString('#64748B');
    linesMesh.alpha = 0.3 * focusDim;
  }
}

function styleBarycentricOrbitLine(
  line: Mesh,
  selectedBodyId: string | null,
  hoveredBodyId: string | null,
): void {
  const linesMesh = line as Mesh & {color?: Color3; alpha?: number};
  const isSelected = selectedBodyId === 'pluto' || selectedBodyId === 'charon';
  const isHovered = hoveredBodyId === 'pluto' || hoveredBodyId === 'charon';
  if (isSelected) {
    linesMesh.color = Color3.FromHexString('#7DD3FC');
    linesMesh.alpha = 0.55;
  } else if (isHovered) {
    linesMesh.color = Color3.FromHexString('#94A3B8');
    linesMesh.alpha = 0.42;
  } else {
    linesMesh.color = Color3.FromHexString('#94A3B8');
    linesMesh.alpha = selectedBodyId ? 0.14 : 0.24;
  }
}

/** Reapplies orbit line styles across all celestial body entries. */
export function refreshOrbitStyles(
  entries: ReadonlyMap<string, BodyNodeEntry>,
  selectedBodyId: string | null,
  hoveredBodyId: string | null,
): void {
  for (const entry of entries.values()) {
    if (entry.orbitLine) {
      styleOrbitLine(entry.orbitLine, entry.body, selectedBodyId, hoveredBodyId);
    }
    if (entry.binaryOrbitLine) {
      styleBarycentricOrbitLine(entry.binaryOrbitLine, selectedBodyId, hoveredBodyId);
    }
  }
}

/** Disposes and rebuilds all eccentric-anomaly sampled orbit meshes for the current scale mode and epoch. */
export function rebuildOrbitLines(
  scene: Scene,
  entries: ReadonlyMap<string, BodyNodeEntry>,
  scaleMode: ScaleMode,
  selectedBodyId: string | null,
  hoveredBodyId: string | null,
  julianDate = SIMULATION_EPOCH_JD,
): void {
  const plutoEntry = entries.get('pluto');
  const charonEntry = entries.get('charon');
  const binaryFractions =
    plutoEntry && charonEntry
      ? computeBinaryMassFractions(plutoEntry.body.mass10e21Kg, charonEntry.body.mass10e21Kg)
      : null;

  for (const entry of entries.values()) {
    if (entry.orbitLine) {
      entry.orbitLine.dispose(false, true);
      entry.orbitLine = undefined;
    }
    if (entry.binaryOrbitLine) {
      entry.binaryOrbitLine.dispose(false, true);
      entry.binaryOrbitLine = undefined;
    }
    const {body} = entry;
    if (body.category === 'star') continue;

    const samples = body.category === 'comet' ? 240 : body.category === 'moon' ? 72 : 128;
    const points: Vector3[] = [];
    const out = {x: 0, y: 0, z: 0};
    const isCharonBinary =
      body.id === 'charon' && Boolean(entry.barycenterPlaneNode) && binaryFractions !== null;
    const scaleFactor = isCharonBinary ? binaryFractions!.secondaryFraction : 1;

    // Sample uniformly in eccentric anomaly E so eccentric orbits (Halley, Eris, Pluto)
    // stay mathematically smooth around perihelion with zero polygonal kinks
    for (let i = 0; i <= samples; i++) {
      const eccAnomaly = (i / samples) * Math.PI * 2;
      computeOrbitalPointAtEccentricAnomaly(body, eccAnomaly, scaleMode, out, julianDate);
      points.push(new Vector3(out.x * scaleFactor, out.y * scaleFactor, out.z * scaleFactor));
    }

    const line = CreateLines(`orbit_${body.id}`, {points, updatable: false}, scene);
    line.isPickable = false;
    line.renderingGroupId = 1;

    if (isCharonBinary && entry.barycenterPlaneNode) {
      line.parent = entry.barycenterPlaneNode;
    } else if (body.parentId) {
      const parentEntry = entries.get(body.parentId);
      if (parentEntry) {
        line.parent =
          body.orbitReferencePlane === 'equatorial'
            ? parentEntry.tiltNode
            : parentEntry.orbitRoot;
      }
    }

    styleOrbitLine(line, body, selectedBodyId, hoveredBodyId);
    entry.orbitLine = line;

    // Build Pluto's small barycentric wobble loop around the Pluto-Charon center of mass
    if (body.id === 'pluto' && entry.barycenterPlaneNode && charonEntry && binaryFractions) {
      const baryPoints: Vector3[] = [];
      for (let i = 0; i <= 72; i++) {
        const eccAnomaly = (i / 72) * Math.PI * 2;
        computeOrbitalPointAtEccentricAnomaly(
          charonEntry.body,
          eccAnomaly,
          scaleMode,
          out,
          julianDate,
        );
        baryPoints.push(
          new Vector3(
            -out.x * binaryFractions.primaryFraction,
            -out.y * binaryFractions.primaryFraction,
            -out.z * binaryFractions.primaryFraction,
          ),
        );
      }
      const binaryLine = CreateLines(
        'orbit_pluto_barycentric',
        {points: baryPoints, updatable: false},
        scene,
      );
      binaryLine.isPickable = false;
      binaryLine.renderingGroupId = 1;
      binaryLine.parent = entry.barycenterPlaneNode;
      styleBarycentricOrbitLine(binaryLine, selectedBodyId, hoveredBodyId);
      entry.binaryOrbitLine = binaryLine;
    }
  }
}

/** Rebuilds the GPU-instanced Main Asteroid Belt and Kuiper Belt meshes for the active scale mode. */
export function rebuildAsteroidAndKuiperBelts(
  scene: Scene,
  scaleMode: ScaleMode,
  isSoftwareGl: boolean,
  previous: {asteroidBeltMesh: Mesh | null; kuiperBeltMesh: Mesh | null},
): {asteroidBeltMesh: Mesh; kuiperBeltMesh: Mesh} {
  previous.asteroidBeltMesh?.dispose(false, true);
  previous.kuiperBeltMesh?.dispose(false, true);

  const mars = BODY_BY_ID.get('mars');
  const jupiter = BODY_BY_ID.get('jupiter');
  const neptune = BODY_BY_ID.get('neptune');
  const eris = BODY_BY_ID.get('eris');
  if (!mars || !jupiter || !neptune || !eris) {
    throw new Error('Missing reference bodies for asteroid/Kuiper belt bounds');
  }

  const marsOrbit = getVisualOrbitRadius(mars, scaleMode);
  const jupiterOrbit = getVisualOrbitRadius(jupiter, scaleMode);
  const neptuneOrbit = getVisualOrbitRadius(neptune, scaleMode);
  const erisOrbit = getVisualOrbitRadius(eris, scaleMode);

  let seed = 1337;
  const nextRand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const asteroidBeltMesh = createThinInstanceBelt(
    scene,
    {
      meshName: 'asteroidBelt',
      materialName: 'asteroidMat',
      count: isSoftwareGl ? 280 : 820,
      protoRadius: 0.085,
      diffuseColor: new Color3(0.36, 0.32, 0.29),
      emissiveColor: new Color3(0.08, 0.075, 0.07),
      innerRadius: marsOrbit + (jupiterOrbit - marsOrbit) * 0.24,
      outerRadius: marsOrbit + (jupiterOrbit - marsOrbit) * 0.72,
      verticalSpread: 2.2,
      minScale: 0.48,
      scaleSpan: 1.05,
      axisFactors: [1.15, 0.72, 0.92],
    },
    nextRand,
  );

  const kuiperBeltMesh = createThinInstanceBelt(
    scene,
    {
      meshName: 'kuiperBelt',
      materialName: 'kuiperMat',
      count: isSoftwareGl ? 320 : 960,
      protoRadius: 0.13,
      diffuseColor: new Color3(0.32, 0.42, 0.54),
      emissiveColor: new Color3(0.08, 0.12, 0.19),
      innerRadius: neptuneOrbit + 8,
      outerRadius: erisOrbit + 12,
      verticalSpread: 8.5,
      minScale: 0.55,
      scaleSpan: 1.35,
      axisFactors: [1, 0.8, 1.1],
    },
    nextRand,
  );

  return {asteroidBeltMesh, kuiperBeltMesh};
}

/** Rebuilds the translucent Goldilocks habitable zone annulus centered around Earth's orbit. */
export function rebuildHabitableZone(
  scene: Scene,
  scaleMode: ScaleMode,
  isVisible: boolean,
  previous: Mesh | null,
): Mesh {
  previous?.dispose(false, true);
  const earth = BODY_BY_ID.get('earth');
  if (!earth) {
    throw new Error('Missing Earth body definition for habitable zone');
  }
  const earthOrbit = getVisualOrbitRadius(earth, scaleMode);
  const innerR = earthOrbit * 0.86;
  const outerR = earthOrbit * 1.24;

  const ring = CreateDisc('habitableZoneDisc', {radius: outerR, tessellation: 72}, scene);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.15;
  ring.isPickable = false;
  ring.renderingGroupId = 1;

  const tex = createRingTexture(scene, `habitable_${scaleMode}`, '#10B981', '#059669', 0.34);
  const ctx = tex.getContext();
  const size = 512;
  ctx.clearRect(0, 0, size, size);
  const innerPx = (innerR / outerR) * (size / 2);
  const outerPx = size / 2 - 2;
  const grad = ctx.createRadialGradient(size / 2, size / 2, innerPx, size / 2, size / 2, outerPx);
  grad.addColorStop(0, 'rgba(16, 185, 129, 0)');
  grad.addColorStop(0.22, 'rgba(16, 185, 129, 0.24)');
  grad.addColorStop(0.55, 'rgba(16, 185, 129, 0.30)');
  grad.addColorStop(0.85, 'rgba(16, 185, 129, 0.16)');
  grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, outerPx, 0, Math.PI * 2);
  ctx.fill();
  tex.update(false);

  const mat = new StandardMaterial('habitableZoneMat', scene);
  mat.disableLighting = true;
  mat.disableDepthWrite = true;
  mat.emissiveTexture = tex;
  mat.opacityTexture = tex;
  mat.backFaceCulling = false;
  mat.transparencyMode = Material.MATERIAL_ALPHABLEND;
  ring.material = mat;
  ring.isVisible = isVisible;
  return ring;
}

interface BillboardBadgeResources {
  readonly mesh: Mesh;
  readonly material: StandardMaterial;
  readonly texture: DynamicTexture;
}

function drawRoundedRectPath(
  ctx: ReturnType<DynamicTexture['getContext']>,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function createBillboardBadge(
  scene: Scene,
  name: string,
  text: string,
  accentHex: string,
  planeWidth: number,
  planeHeight: number,
  texWidth = 160,
  texHeight = 120,
): BillboardBadgeResources {
  const mesh = CreatePlane(name, {width: planeWidth, height: planeHeight}, scene);
  mesh.billboardMode = 7; // Mesh.BILLBOARDMODE_ALL
  mesh.isPickable = false;
  mesh.renderingGroupId = 1;

  const tex = new DynamicTexture(`tex_${name}`, {width: texWidth, height: texHeight}, scene, true);
  tex.hasAlpha = true;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, texWidth, texHeight);

  const pad = 10;
  drawRoundedRectPath(ctx, pad, pad, texWidth - pad * 2, texHeight - pad * 2, 24);
  ctx.fillStyle = 'rgba(7, 13, 25, 0.92)';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = accentHex;
  ctx.stroke();

  const fontSize = Math.round(texHeight * 0.44);
  ctx.font = `bold ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
  const textWidth = ctx.measureText(text).width;
  ctx.fillStyle = accentHex;
  ctx.fillText(text, (texWidth - textWidth) / 2, texHeight / 2 + fontSize * 0.34);
  tex.update(true);

  const mat = new StandardMaterial(`mat_${name}`, scene);
  mat.disableLighting = true;
  mat.disableDepthWrite = true;
  mat.diffuseTexture = tex;
  mat.emissiveTexture = tex;
  mat.useAlphaFromDiffuseTexture = true;
  mat.specularColor = Color3.Black();
  mat.backFaceCulling = false;
  mat.transparencyMode = Material.MATERIAL_ALPHABLEND;
  mesh.material = mat;

  return {mesh, material: mat, texture: tex};
}

/**
 * Attaches rotational axis rods and North Pole cones directly onto each body's `tiltNode`
 * (including Uranus 97.77° and Pluto's barycentric 119.5° reference frame).
 */
export function buildAxialPoleOverlays(
  scene: Scene,
  entries: ReadonlyMap<string, BodyNodeEntry>,
  initialVisible: boolean,
  showMoons: boolean,
): DisposableOverlayHandle {
  const sharedNorthMat = new StandardMaterial('axialNorthPoleMat', scene);
  sharedNorthMat.disableLighting = true;
  sharedNorthMat.emissiveColor = Color3.FromHexString('#38BDF8');
  sharedNorthMat.specularColor = Color3.Black();

  const linesToDispose: Mesh[] = [];
  const conesToDispose: Mesh[] = [];
  const nodesToDispose: TransformNode[] = [];

  for (const entry of entries.values()) {
    const poleNode = new TransformNode(`axialPole_${entry.body.id}`, scene);
    poleNode.parent = entry.tiltNode;
    poleNode.scaling.set(entry.currentRadius, entry.currentRadius, entry.currentRadius);

    const axisLine = CreateLines(
      `axialLine_${entry.body.id}`,
      {points: [new Vector3(0, -1.78, 0), new Vector3(0, 1.98, 0)], updatable: false},
      scene,
    );
    axisLine.parent = poleNode;
    axisLine.isPickable = false;
    axisLine.renderingGroupId = 1;
    axisLine.color = Color3.FromHexString('#7DD3FC');
    axisLine.alpha = 0.8;

    const northCone = CreateCylinder(
      `northPoleCone_${entry.body.id}`,
      {diameterTop: 0, diameterBottom: 0.28, height: 0.36, tessellation: 10},
      scene,
    );
    northCone.position.set(0, 2.16, 0);
    northCone.parent = poleNode;
    northCone.isPickable = false;
    northCone.renderingGroupId = 1;
    northCone.material = sharedNorthMat;

    const visible = initialVisible && (entry.body.category !== 'moon' || showMoons);
    poleNode.setEnabled(visible);

    entry.axialPoleNode = poleNode;
    linesToDispose.push(axisLine);
    conesToDispose.push(northCone);
    nodesToDispose.push(poleNode);
  }

  return {
    dispose: () => {
      for (const line of linesToDispose) {
        line.dispose(false, true);
      }
      for (const cone of conesToDispose) {
        cone.dispose(false, false);
      }
      for (const node of nodesToDispose) {
        node.dispose();
      }
      for (const entry of entries.values()) {
        entry.axialPoleNode = undefined;
      }
      sharedNorthMat.dispose();
    },
  };
}

/**
 * Rebuilds perihelion (q), aphelion (Q), ascending node (☊), and descending node (☋) markers
 * and connecting lines for the currently selected heliocentric body, with distance-adaptive badge scaling.
 */
export function rebuildApsidesNodesOverlay(
  scene: Scene,
  selectedBody: CelestialBody | null,
  scaleMode: ScaleMode,
  julianDate: number,
  isVisible: boolean,
  previous: DisposableOverlayHandle | null,
): ApsidesOverlayHandle | null {
  previous?.dispose();
  if (!isVisible || !selectedBody) {
    return null;
  }

  const data = computeOrbitalApsidesAndNodes(selectedBody, scaleMode, julianDate);
  if (!data) {
    return null;
  }

  const root = new TransformNode('apsidesNodesOverlay', scene);
  const ownedLines: Mesh[] = [];
  const ownedMeshes: Mesh[] = [];
  const ownedMaterials: StandardMaterial[] = [];
  const ownedTextures: DynamicTexture[] = [];
  const badgeControls: Array<{
    readonly pos: Vector3;
    readonly mesh: Mesh;
    readonly material: StandardMaterial;
  }> = [];

  const qVec = new Vector3(data.perihelion.x, data.perihelion.y, data.perihelion.z);
  const aphVec = new Vector3(data.aphelion.x, data.aphelion.y, data.aphelion.z);
  const ascVec = new Vector3(data.ascendingNode.x, data.ascendingNode.y, data.ascendingNode.z);
  const descVec = new Vector3(
    data.descendingNode.x,
    data.descendingNode.y,
    data.descendingNode.z,
  );

  const apsidesLine = CreateLines(
    'apsidesLine',
    {points: [qVec, aphVec], updatable: false},
    scene,
  );
  apsidesLine.parent = root;
  apsidesLine.isPickable = false;
  apsidesLine.renderingGroupId = 1;
  apsidesLine.color = Color3.FromHexString('#F59E0B');
  apsidesLine.alpha = 0.52;
  ownedLines.push(apsidesLine);

  const nodesLine = CreateLines(
    'orbitalNodesLine',
    {points: [ascVec, descVec], updatable: false},
    scene,
  );
  nodesLine.parent = root;
  nodesLine.isPickable = false;
  nodesLine.renderingGroupId = 1;
  nodesLine.color = Color3.FromHexString('#A78BFA');
  nodesLine.alpha = 0.52;
  ownedLines.push(nodesLine);

  const orbitR = getVisualOrbitRadius(selectedBody, scaleMode);
  const markerRadius = Math.max(0.18, Math.min(0.65, orbitR * 0.0055));
  const badgeWidth = Math.max(1.2, Math.min(4.2, orbitR * 0.032));
  const badgeHeight = badgeWidth * 0.72;
  const badgeYOffset = markerRadius * 1.9 + badgeHeight * 0.6;

  const markers: ReadonlyArray<{
    readonly id: string;
    readonly symbol: string;
    readonly colorHex: string;
    readonly pos: Vector3;
  }> = [
    {id: 'perihelion', symbol: 'q', colorHex: '#FBBF24', pos: qVec},
    {id: 'aphelion', symbol: 'Q', colorHex: '#60A5FA', pos: aphVec},
    {id: 'ascendingNode', symbol: '☊', colorHex: '#34D399', pos: ascVec},
    {id: 'descendingNode', symbol: '☋', colorHex: '#C084FC', pos: descVec},
  ];

  for (const item of markers) {
    const sphere = CreateIcoSphere(
      `marker_${item.id}`,
      {radius: markerRadius, subdivisions: 2},
      scene,
    );
    sphere.position.copyFrom(item.pos);
    sphere.parent = root;
    sphere.isPickable = false;
    sphere.renderingGroupId = 1;

    const sphereMat = new StandardMaterial(`mat_marker_${item.id}`, scene);
    sphereMat.disableLighting = true;
    sphereMat.emissiveColor = Color3.FromHexString(item.colorHex);
    sphereMat.specularColor = Color3.Black();
    sphere.material = sphereMat;
    ownedMeshes.push(sphere);
    ownedMaterials.push(sphereMat);

    const badge = createBillboardBadge(
      scene,
      `badge_${item.id}`,
      item.symbol,
      item.colorHex,
      badgeWidth,
      badgeHeight,
    );
    badge.mesh.position.set(item.pos.x, item.pos.y + badgeYOffset, item.pos.z);
    badge.mesh.parent = root;
    ownedMeshes.push(badge.mesh);
    ownedMaterials.push(badge.material);
    ownedTextures.push(badge.texture);
    badgeControls.push({pos: item.pos, mesh: badge.mesh, material: badge.material});
  }

  return {
    updateForCamera: (cameraPosition: Vector3) => {
      for (let i = 0; i < badgeControls.length; i++) {
        const item = badgeControls[i];
        const dist = Vector3.Distance(cameraPosition, item.pos);
        const {scale, alpha, yOffset} = computeAdaptiveBadgeTransform(
          dist,
          badgeWidth,
          markerRadius,
        );
        item.mesh.scaling.set(scale, scale, 1);
        item.mesh.position.y = item.pos.y + yOffset;
        item.material.alpha = alpha;
      }
    },
    dispose: () => {
      for (const line of ownedLines) {
        line.dispose(false, true);
      }
      for (const mesh of ownedMeshes) {
        mesh.dispose(false, true);
      }
      for (const tex of ownedTextures) {
        tex.dispose();
      }
      for (const mat of ownedMaterials) {
        mat.dispose();
      }
      root.dispose();
    },
  };
}

/**
 * Rebuilds the J2000 polar ecliptic reference grid with concentric circles, 30° azimuth rays,
 * and a highlighted Vernal Equinox (♈ 0°) vector pointing along +X.
 */
export function rebuildEclipticGridOverlay(
  scene: Scene,
  scaleMode: ScaleMode,
  isSoftwareGl: boolean,
  isVisible: boolean,
  previous: DisposableOverlayHandle | null,
): DisposableOverlayHandle | null {
  previous?.dispose();
  if (!isVisible) {
    return null;
  }

  const eris = BODY_BY_ID.get('eris');
  if (!eris) {
    return null;
  }

  const outerR = getVisualOrbitRadius(eris, scaleMode) * 1.08;
  const yPlane = -0.08;
  const segments = isSoftwareGl ? 48 : 84;
  const root = new TransformNode('eclipticGridOverlay', scene);

  const lines: Vector3[][] = [];
  const ringFractions = [0.16, 0.32, 0.5, 0.68, 0.84, 1.0];
  for (const frac of ringFractions) {
    const r = outerR * frac;
    const circle: Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      circle.push(new Vector3(Math.cos(theta) * r, yPlane, Math.sin(theta) * r));
    }
    lines.push(circle);
  }

  for (let i = 1; i < 12; i++) {
    const theta = (i * Math.PI) / 6;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    lines.push([
      new Vector3(cosT * outerR * 0.08, yPlane, sinT * outerR * 0.08),
      new Vector3(cosT * outerR, yPlane, sinT * outerR),
    ]);
  }

  const gridLines = CreateLineSystem('eclipticGridLines', {lines, updatable: false}, scene);
  gridLines.parent = root;
  gridLines.isPickable = false;
  gridLines.renderingGroupId = 1;
  gridLines.color = Color3.FromHexString('#334155');
  gridLines.alpha = 0.44;

  const vernalAxis = CreateLines(
    'eclipticVernalAxis',
    {
      points: [new Vector3(0, yPlane + 0.03, 0), new Vector3(outerR * 1.05, yPlane + 0.03, 0)],
      updatable: false,
    },
    scene,
  );
  vernalAxis.parent = root;
  vernalAxis.isPickable = false;
  vernalAxis.renderingGroupId = 1;
  vernalAxis.color = Color3.FromHexString('#F59E0B');
  vernalAxis.alpha = 0.84;

  const arrowRadius = Math.max(0.85, outerR * 0.014);
  const arrowHeight = arrowRadius * 2.6;
  const vernalTip = CreateCylinder(
    'eclipticVernalTip',
    {diameterTop: 0, diameterBottom: arrowRadius * 2, height: arrowHeight, tessellation: 12},
    scene,
  );
  vernalTip.parent = root;
  vernalTip.rotation.z = -Math.PI / 2;
  vernalTip.position.set(outerR * 1.055, yPlane + 0.03, 0);
  vernalTip.isPickable = false;
  vernalTip.renderingGroupId = 1;
  const vernalTipMat = new StandardMaterial('eclipticVernalTipMat', scene);
  vernalTipMat.disableLighting = true;
  vernalTipMat.emissiveColor = Color3.FromHexString('#FBBF24');
  vernalTipMat.specularColor = Color3.Black();
  vernalTip.material = vernalTipMat;

  const ownedMeshes: Mesh[] = [vernalTip];
  const ownedMaterials: StandardMaterial[] = [vernalTipMat];
  const ownedTextures: DynamicTexture[] = [];

  const vernalBadge = createBillboardBadge(
    scene,
    'eclipticBadge_vernal',
    '♈ 0°',
    '#FBBF24',
    outerR * 0.135,
    outerR * 0.075,
    216,
    120,
  );
  vernalBadge.mesh.position.set(outerR * 1.09, 2.2, 0);
  vernalBadge.mesh.parent = root;
  ownedMeshes.push(vernalBadge.mesh);
  ownedMaterials.push(vernalBadge.material);
  ownedTextures.push(vernalBadge.texture);

  const cardinalSpecs: ReadonlyArray<{
    readonly key: string;
    readonly text: string;
    readonly pos: Vector3;
  }> = [
    {key: '90', text: '90°', pos: new Vector3(0, 1.6, outerR * 1.06)},
    {key: '180', text: '180°', pos: new Vector3(-outerR * 1.06, 1.6, 0)},
    {key: '270', text: '270°', pos: new Vector3(0, 1.6, -outerR * 1.06)},
  ];

  for (const spec of cardinalSpecs) {
    const badge = createBillboardBadge(
      scene,
      `eclipticBadge_${spec.key}`,
      spec.text,
      '#94A3B8',
      outerR * 0.095,
      outerR * 0.06,
      160,
      100,
    );
    badge.mesh.position.copyFrom(spec.pos);
    badge.mesh.parent = root;
    ownedMeshes.push(badge.mesh);
    ownedMaterials.push(badge.material);
    ownedTextures.push(badge.texture);
  }

  return {
    dispose: () => {
      gridLines.dispose(false, true);
      vernalAxis.dispose(false, true);
      for (const mesh of ownedMeshes) {
        mesh.dispose(false, true);
      }
      for (const tex of ownedTextures) {
        tex.dispose();
      }
      for (const mat of ownedMaterials) {
        mat.dispose();
      }
      root.dispose();
    },
  };
}
