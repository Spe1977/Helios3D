import {Engine} from '@babylonjs/core/Engines/engine';
import {Scene} from '@babylonjs/core/scene';
import {ArcRotateCamera} from '@babylonjs/core/Cameras/arcRotateCamera';
import {Vector3, Matrix} from '@babylonjs/core/Maths/math.vector';
import {Color3, Color4} from '@babylonjs/core/Maths/math.color';
import {PointLight} from '@babylonjs/core/Lights/pointLight';
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import {FresnelParameters} from '@babylonjs/core/Materials/fresnelParameters';
import {Material} from '@babylonjs/core/Materials/material';
import {ImageProcessingConfiguration} from '@babylonjs/core/Materials/imageProcessingConfiguration';
import {Mesh} from '@babylonjs/core/Meshes/mesh';
import {CreateCylinder} from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import {CreateDisc} from '@babylonjs/core/Meshes/Builders/discBuilder';
import {CreateIcoSphere} from '@babylonjs/core/Meshes/Builders/icoSphereBuilder';
import {CreateLines} from '@babylonjs/core/Meshes/Builders/linesBuilder';
import {CreatePlane} from '@babylonjs/core/Meshes/Builders/planeBuilder';
import {CreateSphere} from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {PointerEventTypes} from '@babylonjs/core/Events/pointerEvents';
import '@babylonjs/core/Culling/ray';
import '@babylonjs/core/Meshes/thinInstanceMesh';

import {SOLAR_SYSTEM_BODIES, BODY_BY_ID} from '../data/solarSystemData';
import type {
  CelestialBody,
  ProjectedLabel,
  ScaleMode,
  VisualOverlaySettings,
} from '../types/astronomy';
import {
  computeMoonVisualRate,
  computeOrbitalPointAtEccentricAnomaly,
  computeOrbitalPosition,
  getVisualOrbitRadius,
  getVisualRadius,
} from '../utils/astronomyMath';
import {
  applyZoomStep,
  computeAdaptiveControlSensitivities,
  computeAdaptiveLockApproachRadius,
  computeAdaptiveNearClip,
  computeCameraLimits,
  computeFocusFrame,
  computePinchZoomRadius,
  computeWheelZoomRadius,
  deOverlapProjectedLabels,
  intersectRayEclipticPlane,
  isMultiTouchTapSuppressed,
  pickNearestBodyToCursor,
  resolveZoomTarget,
  type ScreenBodyCandidate,
} from '../utils/cameraMath';
import {
  createBodyBumpTexture,
  createBodyTexture,
  createCometTailTexture,
  createEarthCloudTexture,
  createGlowTexture,
  createRingTexture,
  createStarfieldTexture,
  type TextureQuality,
} from './proceduralTextures';

export interface SceneControllerCallbacks {
  onSelectBody: (bodyId: string) => void;
  onHoverBody?: (bodyId: string | null) => void;
  onRequestReset?: () => void;
  onDateUpdate: (elapsedDays: number) => void;
  onLabelsProject: (labels: readonly ProjectedLabel[]) => void;
  onReady: () => void;
  onContextLost: () => void;
  onContextRestored: () => void;
}

export interface SceneSimulationConfig {
  isPlaying: boolean;
  timeScaleDaysPerSec: number;
  timeDirection: 1 | -1;
  scaleMode: ScaleMode;
  overlays: VisualOverlaySettings;
  selectedBodyId: string | null;
}

interface BodyNodeEntry {
  body: CelestialBody;
  orbitRoot: TransformNode;
  tiltNode: TransformNode;
  mesh: Mesh;
  material: StandardMaterial;
  cloudMaterial?: StandardMaterial;
  texturesHydrated: boolean;
  extraMeshes: Mesh[];
  cloudMesh?: Mesh;
  atmosphereMesh?: Mesh;
  ringMesh?: Mesh;
  cometTailNode?: TransformNode;
  orbitLine?: Mesh;
  currentRadius: number;
  targetRadius: number;
}

function detectSoftwareWebGL(canvas: HTMLCanvasElement): boolean {
  try {
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl');
    if (!gl) return false;
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = debugExt
      ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) ?? '')
      : String(gl.getParameter(gl.RENDERER) ?? '');
    return /swiftshader|llvmpipe|software|mesa offscreen|angle.*swiftshader/i.test(renderer);
  } catch {
    return false;
  }
}

export class SolarSystemSceneController {
  private readonly canvas: HTMLCanvasElement;
  private readonly engine: Engine;
  private readonly scene: Scene;
  private readonly camera: ArcRotateCamera;
  private readonly isSoftwareGl: boolean;
  private readonly isMobileDevice: boolean;
  private readonly textureQuality: TextureQuality;
  private readonly callbacks: SceneControllerCallbacks;

  private readonly entries = new Map<string, BodyNodeEntry>();
  private readonly pickableMap = new Map<Mesh, string>();
  private pendingTextureQueue: string[] = [];
  private textureHydrationHandle: number | null = null;
  private asteroidBeltMesh: Mesh | null = null;
  private kuiperBeltMesh: Mesh | null = null;
  private habitableZoneMesh: Mesh | null = null;
  private sunCoronaOuter: Mesh | null = null;

  private config: SceneSimulationConfig;
  private elapsedDays = 0;
  private moonElapsedDays = 0;
  private disposed = false;

  // Camera smooth fly-to & multi-body zoom target state
  private zoomTargetBodyId: string | null = null;
  private hoveredBodyId: string | null = null;
  private desiredTarget = new Vector3(0, 0, 0);
  private currentTarget = new Vector3(0, 0, 0);
  private isFlyingTarget = false;
  private desiredRadius = 115;
  private isFlyingRadius = false;
  private desiredAlpha = -Math.PI / 2.4;
  private isFlyingAlpha = false;
  private desiredBeta = 1.08;
  private isFlyingBeta = false;
  private lastWheelClientX = -9999;
  private lastWheelClientY = -9999;
  private lastWheelMs = 0;
  private lastMultiTouchEndMs = 0;
  private lastHoverCheckMs = 0;
  private lastTapMs = 0;
  private lastTapBodyId: string | null = null;
  private readonly isCoarsePointer =
    typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches === true;

  // Scratch vectors to prevent per-frame GC allocations
  private readonly scratchOrbit = {x: 0, y: 0, z: 0};
  private readonly scratchPos = new Vector3();
  private readonly scratchDir = new Vector3();
  private readonly scratchLookTarget = new Vector3();
  private readonly scratchProj = new Vector3();

  private lastDateNotifyMs = 0;
  private lastLabelsNotifyMs = 0;
  private lastSoftwareRenderMs = 0;
  private coronaBreathPhase = 0;
  private lastProjectedLabels: readonly ProjectedLabel[] = [];

  private readonly handleResize: () => void;
  private readonly handleContextLost: (e: Event) => void;
  private readonly handleContextRestored: () => void;
  private readonly resizeObserver: ResizeObserver | null;

  constructor(
    canvas: HTMLCanvasElement,
    initialConfig: SceneSimulationConfig,
    callbacks: SceneControllerCallbacks,
  ) {
    this.canvas = canvas;
    this.config = initialConfig;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL(canvas);
    this.isMobileDevice =
      this.isCoarsePointer ||
      (typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 768);
    this.textureQuality = this.isSoftwareGl
      ? 'software'
      : this.isMobileDevice
        ? 'mobile'
        : 'desktop';

    this.engine = new Engine(canvas, !this.isSoftwareGl, {
      // Only preserve drawing buffer in software WebGL; hardware mobile GPUs discard frames much faster
      preserveDrawingBuffer: this.isSoftwareGl,
      stencil: true,
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: false,
    });

    const maxDpr = this.isMobileDevice ? 1.5 : 2;
    this.engine.setHardwareScalingLevel(
      this.isSoftwareGl ? 1.25 : 1 / Math.min(window.devicePixelRatio || 1, maxDpr),
    );

    this.scene = new Scene(this.engine);
    this.scene.clearColor = new Color4(0.016, 0.026, 0.056, 1);
    this.scene.ambientColor = new Color3(0.08, 0.1, 0.16);
    this.scene.skipPointerMovePicking = true;

    // Group 0 (skybox/stars) disables depth write, so group 1 (Solar System) needs no redundant clear
    this.scene.setRenderingAutoClearDepthStencil(1, false);

    // Filmic ACES tone mapping for photographic solar roll-off & rich planetary contrast
    this.scene.imageProcessingConfiguration.toneMappingEnabled = true;
    this.scene.imageProcessingConfiguration.toneMappingType =
      ImageProcessingConfiguration.TONEMAPPING_ACES;
    this.scene.imageProcessingConfiguration.exposure = 1.0;
    this.scene.imageProcessingConfiguration.contrast = 1.08;

    this.camera = new ArcRotateCamera(
      'heliosCamera',
      -Math.PI / 2.4,
      1.08,
      115,
      Vector3.Zero(),
      this.scene,
    );
    this.camera.attachControl(canvas, true);
    // Use our unified Retina-safe wheel & 2-finger pinch handlers so zooming targets ANY body cleanly
    this.camera.inputs.removeByType('ArcRotateCameraMouseWheelInput');
    const pointersInput = this.camera.inputs.attached.pointers as
      | {multiTouchPanAndZoom?: boolean; pinchDeltaPercentage?: number; pinchPrecision?: number}
      | undefined;
    if (pointersInput) {
      pointersInput.multiTouchPanAndZoom = false;
      pointersInput.pinchDeltaPercentage = 0;
      pointersInput.pinchPrecision = 0;
    }
    this.camera.minZ = computeAdaptiveNearClip(this.camera.radius);
    this.camera.maxZ = 4500;
    this.camera.lowerRadiusLimit = 0.9;
    this.camera.upperRadiusLimit = 480;
    this.camera.lowerBetaLimit = 0.08;
    this.camera.upperBetaLimit = Math.PI - 0.08;
    this.camera.inertia = 0.85;
    this.camera.panningSensibility = 120;
    this.camera.panningInertia = 0.78;
    this.syncAdaptiveSensitivities();

    this.setupLighting();
    this.setupStarfield();
    this.buildBodies();
    this.buildOrbitLines();
    this.buildAsteroidAndKuiperBelts();
    this.buildHabitableZone();
    this.setupPointerPicking();
    this.applyOverlays(this.config.overlays);

    this.handleResize = () => {
      if (!this.disposed) {
        this.engine.resize();
        this.scene.render();
      }
    };
    this.handleContextLost = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost();
    };
    this.handleContextRestored = () => {
      this.callbacks.onContextRestored();
    };

    window.addEventListener('resize', this.handleResize);
    canvas.addEventListener('webglcontextlost', this.handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored, false);
    this.resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => this.handleResize())
        : null;
    this.resizeObserver?.observe(canvas);

    // Position all bodies at epoch and draw frame 1 immediately so the canvas is never blank
    this.updateSimulationStep(0);
    this.scene.render();
    this.projectLabelsNow();

    this.engine.runRenderLoop(() => {
      if (this.disposed) return;

      const now = performance.now();
      // Pace software WebGL gently (~18 FPS) so CPU rendering never blocks DOM interactions
      if (this.isSoftwareGl && now - this.lastSoftwareRenderMs < 55) {
        return;
      }
      this.lastSoftwareRenderMs = now;

      const dtSec = Math.min(0.05, this.engine.getDeltaTime() / 1000);
      this.updateSimulationStep(dtSec);
      this.updateCameraTracking(dtSec);
      this.scene.render();

      if (now - this.lastDateNotifyMs >= 140) {
        this.lastDateNotifyMs = now;
        this.callbacks.onDateUpdate(this.elapsedDays);
      }

      const labelIntervalMs = this.isSoftwareGl ? 50 : 33;
      if (this.config.overlays.showLabels && now - this.lastLabelsNotifyMs >= labelIntervalMs) {
        this.lastLabelsNotifyMs = now;
        this.projectLabelsNow();
      }
    });

    // Notify React UI that WebGL scene is live immediately, then stream HD planet textures progressively
    this.callbacks.onReady();
    this.scheduleTextureHydration();
  }

  private setupLighting(): void {
    // Primary solar light emanating from the Sun at origin
    const sunLight = new PointLight('sunPointLight', Vector3.Zero(), this.scene);
    sunLight.intensity = 2.4;
    sunLight.diffuse = new Color3(1.0, 0.97, 0.9);
    sunLight.specular = new Color3(0.95, 0.92, 0.85);
    sunLight.range = 2600;

    // Gentle cool cosmic fill so night sides stay subtly legible instead of pitch black
    const fillLight = new HemisphericLight(
      'cosmicFill',
      new Vector3(0.2, 1, 0.3),
      this.scene,
    );
    fillLight.intensity = 0.28;
    fillLight.diffuse = new Color3(0.62, 0.76, 1.0);
    fillLight.groundColor = new Color3(0.22, 0.28, 0.42);
  }

  private setupStarfield(): void {
    const dome = CreateSphere(
      'starfieldDome',
      {diameter: 3200, segments: 32, sideOrientation: Mesh.BACKSIDE},
      this.scene,
    );
    const mat = new StandardMaterial('starfieldMat', this.scene);
    mat.disableLighting = true;
    mat.disableDepthWrite = true;
    mat.emissiveTexture = createStarfieldTexture(this.scene, this.textureQuality);
    mat.specularColor = Color3.Black();
    dome.material = mat;
    dome.isPickable = false;
    dome.infiniteDistance = true;
    dome.renderingGroupId = 0;
    dome.alwaysSelectAsActiveMesh = true;

    // Crisp pinpoint 3D starfield via GPU ThinInstances with realistic O/B/A/F/G/K/M spectral tint
    const starCount = this.isSoftwareGl ? 720 : this.isMobileDevice ? 1100 : 1850;
    const starMesh = CreateIcoSphere(
      'crispStars',
      {radius: 0.48, subdivisions: 1},
      this.scene,
    );
    const starMat = new StandardMaterial('crispStarsMat', this.scene);
    starMat.disableLighting = true;
    starMat.disableDepthWrite = true;
    starMat.emissiveColor = new Color3(1, 1, 1);
    starMesh.material = starMat;
    starMesh.isPickable = false;
    starMesh.infiniteDistance = true;
    starMesh.renderingGroupId = 0;

    const matrices = new Float32Array(starCount * 16);
    const colors = new Float32Array(starCount * 4);
    let s = 90210;
    const rand = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };

    // Authentic astronomical spectral colors (blue-white, crisp white, warm gold, soft amber)
    const spectralPalette: ReadonlyArray<readonly [number, number, number]> = [
      [0.72, 0.84, 1.0],
      [0.86, 0.92, 1.0],
      [0.98, 0.99, 1.0],
      [1.0, 0.95, 0.84],
      [1.0, 0.84, 0.66],
    ];

    for (let i = 0; i < starCount; i++) {
      const u = rand() * 2 - 1;
      const theta = rand() * Math.PI * 2;
      const sinPhi = Math.sqrt(Math.max(0, 1 - u * u));
      const dist = 1220 + rand() * 260;
      const scale = 0.26 + Math.pow(rand(), 3.4) * 1.12;
      const m = Matrix.Compose(
        new Vector3(scale, scale, scale),
        Vector3.Zero().toQuaternion(),
        new Vector3(
          Math.cos(theta) * sinPhi * dist,
          u * dist,
          Math.sin(theta) * sinPhi * dist,
        ),
      );
      m.copyToArray(matrices, i * 16);

      const pick = spectralPalette[Math.floor(rand() * spectralPalette.length)];
      const brightness = 0.58 + rand() * 0.42;
      colors[i * 4] = pick[0] * brightness;
      colors[i * 4 + 1] = pick[1] * brightness;
      colors[i * 4 + 2] = pick[2] * brightness;
      colors[i * 4 + 3] = 1;
    }
    starMesh.thinInstanceSetBuffer('matrix', matrices, 16, true);
    starMesh.thinInstanceSetBuffer('color', colors, 4, true);
    starMesh.thinInstanceRefreshBoundingInfo(true);
    starMesh.alwaysSelectAsActiveMesh = true;
  }

  private buildBodies(): void {
    const segments = this.isSoftwareGl ? 20 : this.isMobileDevice ? 24 : 32;

    for (const body of SOLAR_SYSTEM_BODIES) {
      const orbitRoot = new TransformNode(`orbitRoot_${body.id}`, this.scene);
      const tiltNode = new TransformNode(`tilt_${body.id}`, this.scene);
      tiltNode.parent = orbitRoot;
      tiltNode.rotation.z = (body.axialTiltDeg * Math.PI) / 180;

      const radius = getVisualRadius(body, this.config.scaleMode);
      const extraMeshes: Mesh[] = [];
      let mainMesh: Mesh;

      if (body.shape === 'contact_binary') {
        // Arrokoth: iconic bilobed "snowman" contact binary
        const largerLobe = CreateSphere(
          `mesh_${body.id}`,
          {diameter: 1.5, segments: 18},
          this.scene,
        );
        largerLobe.scaling.set(1.05, 0.62, 0.96);
        largerLobe.position.set(-0.46, 0, 0);

        const smallerLobe = CreateSphere(
          `mesh_${body.id}_lobe2`,
          {diameter: 1.1, segments: 18},
          this.scene,
        );
        smallerLobe.scaling.set(0.95, 0.6, 0.88);
        smallerLobe.position.set(0.56, 0, 0);
        smallerLobe.parent = largerLobe;

        mainMesh = largerLobe;
        extraMeshes.push(smallerLobe);
      } else {
        mainMesh = CreateSphere(
          `mesh_${body.id}`,
          {diameter: 2, segments: body.category === 'moon' ? Math.max(14, segments - 8) : segments},
          this.scene,
        );
      }

      mainMesh.parent = tiltNode;
      mainMesh.renderingGroupId = 1;
      for (const em of extraMeshes) {
        em.renderingGroupId = 1;
      }

      // Material: bake Sun texture synchronously for instant Frame 1 hero, stream all others progressively
      const mat = new StandardMaterial(`mat_${body.id}`, this.scene);
      let texturesHydrated = false;

      if (body.category === 'star') {
        const sunTex = createBodyTexture(this.scene, body, this.textureQuality);
        texturesHydrated = true;
        mat.disableLighting = true;
        mat.emissiveTexture = sunTex;
        mat.diffuseColor = Color3.Black();
        mat.specularColor = Color3.Black();
        mainMesh.material = mat;

        // Inner & outer luminous solar corona billboard planes (additive, no depth write)
        const innerHalo = CreatePlane('sunHaloInner', {size: 16.5}, this.scene);
        innerHalo.billboardMode = Mesh.BILLBOARDMODE_ALL;
        innerHalo.parent = orbitRoot;
        innerHalo.isPickable = false;
        innerHalo.renderingGroupId = 1;
        innerHalo.alphaIndex = -10;
        const haloMat1 = new StandardMaterial('sunHaloInnerMat', this.scene);
        haloMat1.disableLighting = true;
        haloMat1.disableDepthWrite = true;
        haloMat1.emissiveTexture = createGlowTexture(
          this.scene,
          'tex_sun_corona_in',
          'rgba(255,248,214,0.85)',
          'rgba(251,182,36,0.44)',
          'rgba(245,112,18,0.10)',
        );
        haloMat1.opacityTexture = haloMat1.emissiveTexture;
        haloMat1.alphaMode = Engine.ALPHA_ADD;
        haloMat1.backFaceCulling = false;
        innerHalo.material = haloMat1;
        extraMeshes.push(innerHalo);

        const outerHalo = CreatePlane('sunHaloOuter', {size: 27.5}, this.scene);
        outerHalo.billboardMode = Mesh.BILLBOARDMODE_ALL;
        outerHalo.parent = orbitRoot;
        outerHalo.isPickable = false;
        outerHalo.renderingGroupId = 1;
        outerHalo.alphaIndex = -11;
        const haloMat2 = new StandardMaterial('sunHaloOuterMat', this.scene);
        haloMat2.disableLighting = true;
        haloMat2.disableDepthWrite = true;
        haloMat2.emissiveTexture = createGlowTexture(
          this.scene,
          'tex_sun_corona_out',
          'rgba(253,186,116,0.28)',
          'rgba(245,158,11,0.11)',
          'rgba(217,119,6,0.02)',
        );
        haloMat2.opacityTexture = haloMat2.emissiveTexture;
        haloMat2.alphaMode = Engine.ALPHA_ADD;
        haloMat2.backFaceCulling = false;
        outerHalo.material = haloMat2;
        this.sunCoronaOuter = outerHalo;
        extraMeshes.push(outerHalo);
      } else {
        // Start with authentic physical base albedo so Frame 1 paints instantaneously while HD textures stream
        mat.diffuseColor = Color3.FromHexString(body.visual.baseColor);
        mat.specularColor =
          body.id === 'earth'
            ? new Color3(0.32, 0.42, 0.52)
            : body.visual.textureStyle === 'icy'
              ? new Color3(0.28, 0.34, 0.4)
              : new Color3(0.06, 0.06, 0.06);
        mat.specularPower = body.id === 'earth' ? 42 : 16;

        // Subtle atmospheric Fresnel limb glow for worlds with atmospheres
        if (body.hasAtmosphere && body.atmosphereColorHex) {
          const atmColor = Color3.FromHexString(body.atmosphereColorHex);
          mat.emissiveColor = atmColor.scale(0.14);
          mat.emissiveFresnelParameters = new FresnelParameters();
          mat.emissiveFresnelParameters.bias = 0.06;
          mat.emissiveFresnelParameters.power = 4.2;
          mat.emissiveFresnelParameters.leftColor = atmColor;
          mat.emissiveFresnelParameters.rightColor = Color3.Black();
        } else {
          // Very gentle base emissive floor so outer Kuiper worlds stay inspectable
          mat.emissiveColor = Color3.FromHexString(body.visual.baseColor).scale(0.08);
        }

        mainMesh.material = mat;
        for (const em of extraMeshes) {
          em.material = mat;
          this.pickableMap.set(em, body.id);
        }
      }

      // Apply initial shape & radius scaling
      this.applyMeshScale(mainMesh, body, radius);
      this.pickableMap.set(mainMesh, body.id);

      // Earth translucent swirling cloud shell (texture hydrated progressively with Earth)
      let cloudMesh: Mesh | undefined;
      let cloudMaterial: StandardMaterial | undefined;
      if (body.id === 'earth') {
        cloudMesh = CreateSphere(
          'earthClouds',
          {diameter: 2.042, segments},
          this.scene,
        );
        cloudMesh.parent = tiltNode;
        cloudMesh.isPickable = false;
        cloudMesh.renderingGroupId = 1;
        cloudMesh.isVisible = false;
        cloudMaterial = new StandardMaterial('earthCloudMat', this.scene);
        cloudMaterial.specularColor = Color3.Black();
        cloudMaterial.emissiveColor = new Color3(0.05, 0.06, 0.09);
        cloudMaterial.disableDepthWrite = true;
        cloudMesh.material = cloudMaterial;
        cloudMesh.scaling.set(radius, radius, radius);
      }

      // Delicate sunlit Rayleigh atmospheric scattering halo shell
      let atmosphereMesh: Mesh | undefined;
      if (body.hasAtmosphere && body.atmosphereColorHex && body.category !== 'star') {
        atmosphereMesh = CreateSphere(
          `atmosphere_${body.id}`,
          {diameter: 2.085, segments: Math.max(18, segments - 4)},
          this.scene,
        );
        atmosphereMesh.parent = tiltNode;
        atmosphereMesh.isPickable = false;
        atmosphereMesh.renderingGroupId = 1;

        const atmColor = Color3.FromHexString(body.atmosphereColorHex);
        const atmMat = new StandardMaterial(`atmShellMat_${body.id}`, this.scene);
        atmMat.diffuseColor = atmColor.scale(0.75);
        atmMat.emissiveColor = atmColor.scale(0.2);
        atmMat.specularColor = Color3.Black();
        atmMat.alpha = body.id === 'earth' || body.id === 'titan' ? 0.34 : 0.24;
        atmMat.alphaMode = Engine.ALPHA_ADD;
        atmMat.disableDepthWrite = true;
        atmMat.opacityFresnelParameters = new FresnelParameters();
        atmMat.opacityFresnelParameters.bias = 0.02;
        atmMat.opacityFresnelParameters.power = 4.5;
        atmMat.opacityFresnelParameters.leftColor = Color3.White();
        atmMat.opacityFresnelParameters.rightColor = Color3.Black();
        atmosphereMesh.material = atmMat;
        atmosphereMesh.scaling.set(radius, radius, radius);
      }

      // Planetary Ring systems (Saturn, Jupiter, Uranus, Neptune, Haumea)
      let ringMesh: Mesh | undefined;
      if (body.hasRings && body.ringConfig) {
        const ring = body.ringConfig;
        ringMesh = CreateDisc(
          `ring_${body.id}`,
          {radius: ring.outerMultiplier, tessellation: this.isSoftwareGl ? 48 : 80},
          this.scene,
        );
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.parent = tiltNode;
        ringMesh.isPickable = false;
        ringMesh.renderingGroupId = 1;

        const ringMat = new StandardMaterial(`ringMat_${body.id}`, this.scene);
        const ringTex = createRingTexture(
          this.scene,
          body.id,
          ring.colorHex,
          ring.secondaryColorHex,
          ring.opacity,
        );
        ringMat.diffuseTexture = ringTex;
        ringMat.opacityTexture = ringTex;
        ringMat.emissiveTexture = ringTex;
        ringMat.emissiveColor = new Color3(0.45, 0.45, 0.45);
        ringMat.specularColor = Color3.Black();
        ringMat.backFaceCulling = false;
        ringMat.transparencyMode = Material.MATERIAL_ALPHABLEND;
        ringMesh.material = ringMat;
        ringMesh.scaling.set(radius, radius, radius);
      }

      // Halley's Comet luminous coma + soft-fading dual anti-solar tail cones (zero hard edges)
      let cometTailNode: TransformNode | undefined;
      if (body.category === 'comet') {
        cometTailNode = new TransformNode('halleyTailNode', this.scene);
        cometTailNode.parent = orbitRoot;

        // Luminous icy coma
        const coma = CreatePlane('halleyComa', {size: 3.2}, this.scene);
        coma.billboardMode = Mesh.BILLBOARDMODE_ALL;
        coma.parent = orbitRoot;
        coma.isPickable = false;
        coma.renderingGroupId = 1;
        const comaMat = new StandardMaterial('halleyComaMat', this.scene);
        comaMat.disableLighting = true;
        comaMat.disableDepthWrite = true;
        comaMat.emissiveTexture = createGlowTexture(
          this.scene,
          'tex_halley_coma',
          'rgba(224,242,254,0.9)',
          'rgba(125,211,252,0.42)',
          'rgba(56,189,248,0.06)',
        );
        comaMat.opacityTexture = comaMat.emissiveTexture;
        comaMat.alphaMode = Engine.ALPHA_ADD;
        comaMat.backFaceCulling = false;
        coma.material = comaMat;

        // Ion tail (soft fading cyan-blue plasma cone pointing strictly away from Sun)
        const ionTail = CreateCylinder(
          'halleyIonTail',
          {diameterTop: 2.0, diameterBottom: 0.16, height: 10.5, tessellation: 18, cap: Mesh.NO_CAP},
          this.scene,
        );
        ionTail.rotation.x = Math.PI / 2;
        ionTail.position.z = 5.25;
        ionTail.parent = cometTailNode;
        ionTail.isPickable = false;
        ionTail.renderingGroupId = 1;
        const ionTex = createCometTailTexture(
          this.scene,
          'tex_halley_ion_tail',
          'rgba(125,211,252,0.46)',
          'rgba(56,189,248,0.20)',
        );
        const ionMat = new StandardMaterial('halleyIonMat', this.scene);
        ionMat.disableLighting = true;
        ionMat.disableDepthWrite = true;
        ionMat.emissiveTexture = ionTex;
        ionMat.opacityTexture = ionTex;
        ionMat.alphaMode = Engine.ALPHA_ADD;
        ionMat.backFaceCulling = false;
        ionTail.material = ionMat;

        // Dust tail (slightly wider warm-pale curved offset cone fading smoothly to zero)
        const dustTail = CreateCylinder(
          'halleyDustTail',
          {diameterTop: 2.8, diameterBottom: 0.22, height: 8.2, tessellation: 18, cap: Mesh.NO_CAP},
          this.scene,
        );
        dustTail.rotation.x = Math.PI / 2;
        dustTail.rotation.y = 0.14;
        dustTail.position.set(0.6, 0, 4.1);
        dustTail.parent = cometTailNode;
        dustTail.isPickable = false;
        dustTail.renderingGroupId = 1;
        const dustTex = createCometTailTexture(
          this.scene,
          'tex_halley_dust_tail',
          'rgba(248,232,196,0.28)',
          'rgba(232,212,172,0.12)',
        );
        const dustMat = new StandardMaterial('halleyDustMat', this.scene);
        dustMat.disableLighting = true;
        dustMat.disableDepthWrite = true;
        dustMat.emissiveTexture = dustTex;
        dustMat.opacityTexture = dustTex;
        dustMat.alphaMode = Engine.ALPHA_ADD;
        dustMat.backFaceCulling = false;
        dustTail.material = dustMat;
      }

      this.entries.set(body.id, {
        body,
        orbitRoot,
        tiltNode,
        mesh: mainMesh,
        material: mat,
        cloudMaterial,
        texturesHydrated,
        extraMeshes,
        cloudMesh,
        atmosphereMesh,
        ringMesh,
        cometTailNode,
        currentRadius: radius,
        targetRadius: radius,
      });
    }

    // Prioritize hero planets first so the iconic Solar System reaches full HD within ~1 second
    const priorityIds = [
      'earth',
      'jupiter',
      'saturn',
      'mars',
      'venus',
      'mercury',
      'uranus',
      'neptune',
      'moon',
    ];
    const seen = new Set<string>(['sun']);
    this.pendingTextureQueue = [];
    for (const id of priorityIds) {
      if (this.entries.has(id) && !seen.has(id)) {
        this.pendingTextureQueue.push(id);
        seen.add(id);
      }
    }
    for (const body of SOLAR_SYSTEM_BODIES) {
      if (!seen.has(body.id)) {
        this.pendingTextureQueue.push(body.id);
        seen.add(body.id);
      }
    }

    // Wire moon parent hierarchies cleanly so moons orbit their host planet
    for (const entry of this.entries.values()) {
      if (entry.body.parentId) {
        const parentEntry = this.entries.get(entry.body.parentId);
        if (parentEntry) {
          entry.orbitRoot.parent = parentEntry.orbitRoot;
        }
      }
    }
  }

  private applyMeshScale(mesh: Mesh, body: CelestialBody, radius: number): void {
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

  private buildOrbitLines(): void {
    for (const entry of this.entries.values()) {
      if (entry.orbitLine) {
        entry.orbitLine.dispose(false, true);
        entry.orbitLine = undefined;
      }
      const {body} = entry;
      if (body.category === 'star') continue;

      const samples =
        body.category === 'comet'
          ? 180
          : body.category === 'moon'
            ? 72
            : 128;
      const points: Vector3[] = [];
      const out = {x: 0, y: 0, z: 0};

      // Sample uniformly in eccentric anomaly E so eccentric orbits (Halley, Eris, Pluto)
      // stay mathematically smooth around perihelion with zero polygonal kinks
      for (let i = 0; i <= samples; i++) {
        const eccAnomaly = (i / samples) * Math.PI * 2;
        computeOrbitalPointAtEccentricAnomaly(body, eccAnomaly, this.config.scaleMode, out);
        points.push(new Vector3(out.x, out.y, out.z));
      }

      const line = CreateLines(
        `orbit_${body.id}`,
        {points, updatable: false},
        this.scene,
      );
      line.isPickable = false;
      line.renderingGroupId = 1;

      if (body.parentId) {
        const parentEntry = this.entries.get(body.parentId);
        if (parentEntry) {
          line.parent = parentEntry.orbitRoot;
        }
      }

      this.styleOrbitLine(line, body, body.id === this.config.selectedBodyId);
      entry.orbitLine = line;
    }
  }

  private styleOrbitLine(
    line: Mesh,
    body: CelestialBody,
    isSelected: boolean,
    isHovered = false,
  ): void {
    const linesMesh = line as Mesh & {color?: Color3; alpha?: number};
    const hasSelectedContext = Boolean(this.config.selectedBodyId);
    const isChildOfSelected = Boolean(
      body.parentId && this.config.selectedBodyId && body.parentId === this.config.selectedBodyId,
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
    } else if (body.category === 'dwarf_planet' || body.category === 'kuiper_object') {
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

  private refreshOrbitStyles(): void {
    for (const entry of this.entries.values()) {
      if (entry.orbitLine) {
        this.styleOrbitLine(
          entry.orbitLine,
          entry.body,
          entry.body.id === this.config.selectedBodyId,
          entry.body.id === this.hoveredBodyId,
        );
      }
    }
  }

  private buildAsteroidAndKuiperBelts(): void {
    this.asteroidBeltMesh?.dispose(false, true);
    this.kuiperBeltMesh?.dispose(false, true);

    const scaleMode = this.config.scaleMode;
    const marsOrbit = getVisualOrbitRadius(BODY_BY_ID.get('mars')!, scaleMode);
    const jupiterOrbit = getVisualOrbitRadius(BODY_BY_ID.get('jupiter')!, scaleMode);
    const neptuneOrbit = getVisualOrbitRadius(BODY_BY_ID.get('neptune')!, scaleMode);
    const erisOrbit = getVisualOrbitRadius(BODY_BY_ID.get('eris')!, scaleMode);

    // 1. Main Asteroid Belt (between Mars and Jupiter)
    const asteroidCount = this.isSoftwareGl ? 280 : 820;
    const rockProto = CreateIcoSphere(
      'asteroidBelt',
      {radius: 0.085, subdivisions: 1},
      this.scene,
    );
    const rockMat = new StandardMaterial('asteroidMat', this.scene);
    rockMat.diffuseColor = new Color3(0.36, 0.32, 0.29);
    rockMat.emissiveColor = new Color3(0.08, 0.075, 0.07);
    rockMat.specularColor = Color3.Black();
    rockProto.material = rockMat;
    rockProto.isPickable = false;

    const rockMatrices = new Float32Array(asteroidCount * 16);
    let seed = 1337;
    const nextRand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const innerAst = marsOrbit + (jupiterOrbit - marsOrbit) * 0.24;
    const outerAst = marsOrbit + (jupiterOrbit - marsOrbit) * 0.72;

    for (let i = 0; i < asteroidCount; i++) {
      const angle = nextRand() * Math.PI * 2;
      const rad = innerAst + nextRand() * (outerAst - innerAst);
      const y = (nextRand() - 0.5) * 2.2;
      const s = 0.48 + nextRand() * 1.05;
      const rot = new Vector3(
        nextRand() * Math.PI,
        nextRand() * Math.PI,
        nextRand() * Math.PI,
      ).toQuaternion();
      const m = Matrix.Compose(
        new Vector3(s * 1.15, s * 0.72, s * 0.92),
        rot,
        new Vector3(Math.cos(angle) * rad, y, Math.sin(angle) * rad),
      );
      m.copyToArray(rockMatrices, i * 16);
    }
    rockProto.thinInstanceSetBuffer('matrix', rockMatrices, 16, true);
    rockProto.thinInstanceRefreshBoundingInfo(true);
    rockProto.renderingGroupId = 1;
    rockProto.alwaysSelectAsActiveMesh = true;
    this.asteroidBeltMesh = rockProto;

    // 2. Kuiper Belt (beyond Neptune out to Eris/Arrokoth)
    const kuiperCount = this.isSoftwareGl ? 320 : 960;
    const iceProto = CreateIcoSphere(
      'kuiperBelt',
      {radius: 0.13, subdivisions: 1},
      this.scene,
    );
    const iceMat = new StandardMaterial('kuiperMat', this.scene);
    iceMat.diffuseColor = new Color3(0.32, 0.42, 0.54);
    iceMat.emissiveColor = new Color3(0.08, 0.12, 0.19);
    iceMat.specularColor = Color3.Black();
    iceProto.material = iceMat;
    iceProto.isPickable = false;

    const kuiperMatrices = new Float32Array(kuiperCount * 16);
    const innerKuiper = neptuneOrbit + 8;
    const outerKuiper = erisOrbit + 12;

    for (let i = 0; i < kuiperCount; i++) {
      const angle = nextRand() * Math.PI * 2;
      const rad = innerKuiper + nextRand() * (outerKuiper - innerKuiper);
      const y = (nextRand() - 0.5) * 8.5;
      const s = 0.55 + nextRand() * 1.35;
      const rot = new Vector3(
        nextRand() * Math.PI,
        nextRand() * Math.PI,
        nextRand() * Math.PI,
      ).toQuaternion();
      const m = Matrix.Compose(
        new Vector3(s, s * 0.8, s * 1.1),
        rot,
        new Vector3(Math.cos(angle) * rad, y, Math.sin(angle) * rad),
      );
      m.copyToArray(kuiperMatrices, i * 16);
    }
    iceProto.thinInstanceSetBuffer('matrix', kuiperMatrices, 16, true);
    iceProto.thinInstanceRefreshBoundingInfo(true);
    iceProto.renderingGroupId = 1;
    iceProto.alwaysSelectAsActiveMesh = true;
    this.kuiperBeltMesh = iceProto;
  }

  private buildHabitableZone(): void {
    this.habitableZoneMesh?.dispose(false, true);
    const earth = BODY_BY_ID.get('earth')!;
    const earthOrbit = getVisualOrbitRadius(earth, this.config.scaleMode);
    const innerR = earthOrbit * 0.86;
    const outerR = earthOrbit * 1.24;

    const ring = CreateDisc(
      'habitableZoneDisc',
      {radius: outerR, tessellation: 72},
      this.scene,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.15;
    ring.isPickable = false;
    ring.renderingGroupId = 1;

    const tex = createRingTexture(
      this.scene,
      `habitable_${this.config.scaleMode}`,
      '#10B981',
      '#059669',
      0.34,
    );
    // Remap inner/outer ratio cleanly via custom canvas annulus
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

    const mat = new StandardMaterial('habitableZoneMat', this.scene);
    mat.disableLighting = true;
    mat.disableDepthWrite = true;
    mat.emissiveTexture = tex;
    mat.opacityTexture = tex;
    mat.backFaceCulling = false;
    mat.transparencyMode = Material.MATERIAL_ALPHABLEND;
    ring.material = mat;
    ring.isVisible = this.config.overlays.showHabitableZone;
    this.habitableZoneMesh = ring;
  }

  /**
   * Finds the celestial body nearest to a CSS pixel point relative to the canvas top-left.
   * Uses pure CSS-space viewport projection (100% accurate on 1x, 1.25x, 2x Retina, and 3x displays).
   */
  private findBodyNearCssPoint(cssX: number, cssY: number, isClick = false): string | null {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = rect.width || this.canvas.clientWidth;
    const cssH = rect.height || this.canvas.clientHeight;
    if (cssW <= 0 || cssH <= 0) return null;

    const transformMatrix = this.scene.getTransformMatrix();
    const viewport = this.camera.viewport.toGlobal(cssW, cssH);
    const candidates: ScreenBodyCandidate[] = [];

    for (const entry of this.entries.values()) {
      const {body} = entry;
      const isMoon = body.category === 'moon';
      if (isMoon && !this.config.overlays.showMoons) continue;

      entry.orbitRoot.computeWorldMatrix(true);
      this.scratchPos.copyFrom(entry.orbitRoot.getAbsolutePosition());
      Vector3.ProjectToRef(
        this.scratchPos,
        Matrix.IdentityReadOnly,
        transformMatrix,
        viewport,
        this.scratchProj,
      );

      if (this.scratchProj.z < 0 || this.scratchProj.z > 1) continue;

      const camDist = Vector3.Distance(this.camera.position, this.scratchPos);
      const screenRadiusPx =
        camDist > 0.05
          ? (entry.currentRadius / (camDist * Math.tan(this.camera.fov * 0.5))) * (cssH * 0.5)
          : 24;

      candidates.push({
        id: body.id,
        x: this.scratchProj.x,
        y: this.scratchProj.y,
        screenRadiusPx,
        depth: Math.min(2, camDist / 160),
        isMoon,
        parentId: body.parentId,
      });
    }

    const focusId = this.config.selectedBodyId ?? this.zoomTargetBodyId;
    const focusBody = focusId ? BODY_BY_ID.get(focusId) : undefined;
    const preferredParentId = focusBody ? focusBody.parentId ?? focusBody.id : null;

    // On clicks/taps, allow picking moons generously when zoomed reasonably close or inspecting their host planet
    const ignoreDistantMoons = isClick ? this.camera.radius > 72 : this.camera.radius > 34;
    const minHitPx = isClick ? 46 : 44;
    return pickNearestBodyToCursor(
      candidates,
      cssX,
      cssY,
      minHitPx,
      ignoreDistantMoons,
      preferredParentId,
    );
  }

  /**
   * Computes a world-space ray from a CSS pixel point without depending on hardwareScalingLevel.
   */
  private unprojectCssPointToEcliptic(
    cssX: number,
    cssY: number,
  ): {x: number; y: number; z: number} | null {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = rect.width || this.canvas.clientWidth;
    const cssH = rect.height || this.canvas.clientHeight;
    if (cssW <= 0 || cssH <= 0) return null;

    const viewMat = this.camera.getViewMatrix();
    const projMat = this.camera.getProjectionMatrix();
    const nearPt = Vector3.Unproject(
      new Vector3(cssX, cssY, 0),
      cssW,
      cssH,
      Matrix.Identity(),
      viewMat,
      projMat,
    );
    const farPt = Vector3.Unproject(
      new Vector3(cssX, cssY, 1),
      cssW,
      cssH,
      Matrix.Identity(),
      viewMat,
      projMat,
    );
    const dir = farPt.subtract(nearPt).normalize();
    const maxEclipticR = this.config.scaleMode === 'proportional' ? 280 : 210;
    return intersectRayEclipticPlane(nearPt, dir, maxEclipticR);
  }

  private applyCameraLimitsForBody(bodyId: string | null): void {
    const body = bodyId ? BODY_BY_ID.get(bodyId) ?? null : null;
    const limits = computeCameraLimits(body, this.config.scaleMode);
    this.camera.lowerRadiusLimit = limits.lowerRadiusLimit;
    this.camera.upperRadiusLimit = limits.upperRadiusLimit;
  }

  /**
   * Unified Retina-safe wheel zoom handler called from the viewport container
   * (covers WebGL canvas, floating DOM planet labels, and trackpad ctrl-pinch gestures).
   */
  public handleViewportWheel(
    clientX: number,
    clientY: number,
    deltaY: number,
    deltaMode: number,
    explicitBodyId: string | null = null,
    isPinchWheel = false,
  ): void {
    if (this.disposed || !Number.isFinite(deltaY) || deltaY === 0) return;

    const rect = this.canvas.getBoundingClientRect();
    const cssX = clientX - rect.left;
    const cssY = clientY - rect.top;
    const isZoomingIn = deltaY < 0;

    const nowMs = performance.now();
    const pointerMovedPx = Math.hypot(
      clientX - this.lastWheelClientX,
      clientY - this.lastWheelClientY,
    );
    const isSameStationaryGesture =
      this.zoomTargetBodyId !== null &&
      explicitBodyId === null &&
      pointerMovedPx < 22 &&
      nowMs - this.lastWheelMs < 1200;

    this.lastWheelClientX = clientX;
    this.lastWheelClientY = clientY;
    this.lastWheelMs = nowMs;

    const hoveredBodyId = isZoomingIn
      ? isSameStationaryGesture
        ? this.zoomTargetBodyId
        : explicitBodyId ?? this.findBodyNearCssPoint(cssX, cssY, false)
      : null;

    const hoveredBody = hoveredBodyId ? BODY_BY_ID.get(hoveredBodyId) : undefined;
    const isChildMoonOfSelected = Boolean(
      hoveredBody &&
        this.config.selectedBodyId &&
        hoveredBody.parentId === this.config.selectedBodyId,
    );

    const overviewReleaseRadius = this.config.scaleMode === 'proportional' ? 145 : 92;
    const currentRadius = this.isFlyingRadius ? this.desiredRadius : this.camera.radius;

    const resolution = resolveZoomTarget({
      selectedBodyId: this.config.selectedBodyId,
      currentZoomTargetId: this.zoomTargetBodyId,
      hoveredBodyId,
      isZoomingIn,
      currentCameraRadius: currentRadius,
      overviewReleaseRadius,
      isChildMoonOfSelected,
    });

    if (resolution.targetChanged) {
      this.zoomTargetBodyId = resolution.nextZoomTargetId;
      this.applyCameraLimitsForBody(resolution.activeTargetBodyId);

      if (resolution.activeTargetBodyId) {
        const entry = this.entries.get(resolution.activeTargetBodyId);
        if (entry) {
          entry.orbitRoot.computeWorldMatrix(true);
          this.desiredTarget.copyFrom(entry.orbitRoot.getAbsolutePosition());
          this.isFlyingTarget = true;
        }
      } else {
        // Zoomed far out in overview: smoothly recenter on Solar System origin
        this.desiredTarget.set(0, 0, 0);
        this.isFlyingTarget = true;
      }
    } else if (
      isZoomingIn &&
      !this.config.selectedBodyId &&
      !this.zoomTargetBodyId &&
      !hoveredBodyId
    ) {
      // Zooming into empty space: shift orbit target toward cursor's ecliptic intersection
      const hit = this.unprojectCssPointToEcliptic(cssX, cssY);
      if (hit) {
        this.desiredTarget.x += (hit.x - this.desiredTarget.x) * 0.28;
        this.desiredTarget.z += (hit.z - this.desiredTarget.z) * 0.28;
        this.desiredTarget.y = 0;
        this.isFlyingTarget = true;
      }
    }

    const activeBody = resolution.activeTargetBodyId
      ? BODY_BY_ID.get(resolution.activeTargetBodyId) ?? null
      : null;
    const limits = computeCameraLimits(activeBody, this.config.scaleMode);
    this.camera.lowerRadiusLimit = limits.lowerRadiusLimit;
    this.camera.upperRadiusLimit = limits.upperRadiusLimit;

    const wheelNext = computeWheelZoomRadius(
      currentRadius,
      deltaY,
      deltaMode,
      limits,
      isPinchWheel,
    );

    if (resolution.targetChanged && isZoomingIn && activeBody) {
      const entry = this.entries.get(activeBody.id);
      const wp = entry ? entry.orbitRoot.getAbsolutePosition() : this.desiredTarget;
      const frame = computeFocusFrame(activeBody, wp, this.config.scaleMode);
      this.desiredRadius = computeAdaptiveLockApproachRadius(
        currentRadius,
        frame.desiredRadius,
        wheelNext,
        limits,
      );
    } else {
      this.desiredRadius = wheelNext;
    }
    this.isFlyingRadius = true;
  }

  /**
   * Native 1:1 2-finger mobile/tablet pinch-to-zoom handler.
   * `scaleRatio` = previousFingerDistance / currentFingerDistance (<1 zooms IN, >1 zooms OUT).
   */
  public handleViewportPinch(
    midClientX: number,
    midClientY: number,
    scaleRatio: number,
    isPinchStart = false,
  ): void {
    if (this.disposed || !Number.isFinite(scaleRatio) || scaleRatio <= 0) return;

    const rect = this.canvas.getBoundingClientRect();
    const cssX = midClientX - rect.left;
    const cssY = midClientY - rect.top;
    const isZoomingIn = scaleRatio < 0.995;

    const hoveredBodyId =
      isZoomingIn && (isPinchStart || this.zoomTargetBodyId === null)
        ? this.findBodyNearCssPoint(cssX, cssY, false)
        : this.zoomTargetBodyId;

    const hoveredBody = hoveredBodyId ? BODY_BY_ID.get(hoveredBodyId) : undefined;
    const isChildMoonOfSelected = Boolean(
      hoveredBody &&
        this.config.selectedBodyId &&
        hoveredBody.parentId === this.config.selectedBodyId,
    );

    const overviewReleaseRadius = this.config.scaleMode === 'proportional' ? 145 : 92;
    const currentRadius = this.isFlyingRadius ? this.desiredRadius : this.camera.radius;

    const resolution = resolveZoomTarget({
      selectedBodyId: this.config.selectedBodyId,
      currentZoomTargetId: this.zoomTargetBodyId,
      hoveredBodyId,
      isZoomingIn,
      currentCameraRadius: currentRadius,
      overviewReleaseRadius,
      isChildMoonOfSelected,
    });

    if (resolution.targetChanged) {
      this.zoomTargetBodyId = resolution.nextZoomTargetId;
      this.applyCameraLimitsForBody(resolution.activeTargetBodyId);
      if (resolution.activeTargetBodyId) {
        const entry = this.entries.get(resolution.activeTargetBodyId);
        if (entry) {
          entry.orbitRoot.computeWorldMatrix(true);
          this.desiredTarget.copyFrom(entry.orbitRoot.getAbsolutePosition());
          this.isFlyingTarget = true;
        }
      } else {
        this.desiredTarget.set(0, 0, 0);
        this.isFlyingTarget = true;
      }
    } else if (
      isZoomingIn &&
      isPinchStart &&
      !this.config.selectedBodyId &&
      !this.zoomTargetBodyId &&
      !hoveredBodyId
    ) {
      const hit = this.unprojectCssPointToEcliptic(cssX, cssY);
      if (hit) {
        this.desiredTarget.x += (hit.x - this.desiredTarget.x) * 0.26;
        this.desiredTarget.z += (hit.z - this.desiredTarget.z) * 0.26;
        this.desiredTarget.y = 0;
        this.isFlyingTarget = true;
      }
    }

    const activeBody = resolution.activeTargetBodyId
      ? BODY_BY_ID.get(resolution.activeTargetBodyId) ?? null
      : null;
    const limits = computeCameraLimits(activeBody, this.config.scaleMode);
    this.camera.lowerRadiusLimit = limits.lowerRadiusLimit;
    this.camera.upperRadiusLimit = limits.upperRadiusLimit;

    this.desiredRadius = computePinchZoomRadius(currentRadius, scaleRatio, limits);
    this.isFlyingRadius = true;
  }

  private setupPointerPicking(): void {
    let downClientX = 0;
    let downClientY = 0;
    let isPointerDown = false;
    let isRightOrPanDrag = false;

    this.scene.onPointerObservable.add((pointerInfo) => {
      const evt = pointerInfo.event as PointerEvent | undefined;
      if (pointerInfo.type === PointerEventTypes.POINTERDOWN) {
        downClientX = evt?.clientX ?? 0;
        downClientY = evt?.clientY ?? 0;
        isPointerDown = true;
        isRightOrPanDrag = Boolean(evt && (evt.button === 2 || evt.ctrlKey || evt.shiftKey));
        if (isRightOrPanDrag) {
          // User explicitly started panning: release automated target lock so panning stays where moved
          this.isFlyingTarget = false;
          if (!this.config.selectedBodyId) {
            this.zoomTargetBodyId = null;
          }
        }
      } else if (pointerInfo.type === PointerEventTypes.POINTERMOVE) {
        if (isPointerDown && evt) {
          const moved = Math.hypot(evt.clientX - downClientX, evt.clientY - downClientY);
          if (moved > 5) {
            this.isFlyingAlpha = false;
            this.isFlyingBeta = false;
            if (isRightOrPanDrag) {
              this.isFlyingTarget = false;
              this.currentTarget.copyFrom(this.camera.target);
              this.desiredTarget.copyFrom(this.camera.target);
            }
          }
        } else if (evt && evt.pointerType !== 'touch') {
          // Throttled (~28Hz) hover detection for crisp pointer cursor & 3D orbit glow
          const now = performance.now();
          if (now - this.lastHoverCheckMs >= 36) {
            this.lastHoverCheckMs = now;
            const rect = this.canvas.getBoundingClientRect();
            const hovered = this.findBodyNearCssPoint(
              evt.clientX - rect.left,
              evt.clientY - rect.top,
              false,
            );
            this.setHoveredBody(hovered);
          }
        }
      } else if (pointerInfo.type === PointerEventTypes.POINTERUP) {
        const wasPan = isRightOrPanDrag;
        isPointerDown = false;
        isRightOrPanDrag = false;
        if (wasPan || !evt) return;

        const now = performance.now();
        if (isMultiTouchTapSuppressed(now, this.lastMultiTouchEndMs)) {
          return;
        }

        const maxTapDrift = evt.pointerType === 'touch' ? 14 : 9;
        const moved = Math.hypot(evt.clientX - downClientX, evt.clientY - downClientY);
        if (moved > maxTapDrift) return; // Ignore orbit drags

        const rect = this.canvas.getBoundingClientRect();
        const pickedId = this.findBodyNearCssPoint(
          evt.clientX - rect.left,
          evt.clientY - rect.top,
          true,
        );

        const isDoubleTap = now - this.lastTapMs < 320 && this.lastTapBodyId === pickedId;
        this.lastTapMs = now;
        this.lastTapBodyId = pickedId;

        if (pickedId) {
          if (isDoubleTap && this.config.selectedBodyId === pickedId) {
            // Double-click / double-tap on already selected body glides closer for surface inspection
            this.zoomByStep('in');
            this.zoomByStep('in');
          } else {
            this.callbacks.onSelectBody(pickedId);
          }
        } else if (isDoubleTap) {
          // Double-click / double-tap on empty space returns smoothly to System Overview
          if (this.callbacks.onRequestReset) {
            this.callbacks.onRequestReset();
          } else {
            this.resetCameraView();
          }
        }
      }
    });
  }

  private updateSimulationStep(dtSec: number): void {
    if (this.config.isPlaying && dtSec > 0) {
      this.elapsedDays += dtSec * this.config.timeScaleDaysPerSec * this.config.timeDirection;
      this.moonElapsedDays +=
        dtSec * computeMoonVisualRate(this.config.timeScaleDaysPerSec) * this.config.timeDirection;
    }

    const scaleLerp = dtSec > 0 ? 1 - Math.exp(-5.5 * dtSec) : 1;

    for (const entry of this.entries.values()) {
      const {body} = entry;

      // Smoothly transition body visual radius when switching Exploration <-> True Scale
      const radiusDelta = Math.abs(entry.currentRadius - entry.targetRadius);
      if (radiusDelta > 0) {
        entry.currentRadius =
          radiusDelta <= 0.002
            ? entry.targetRadius
            : entry.currentRadius + (entry.targetRadius - entry.currentRadius) * scaleLerp;
        this.applyMeshScale(entry.mesh, body, entry.currentRadius);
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
        if (body.category === 'star') {
          const coronaScale = entry.currentRadius / body.visual.explorationRadius;
          for (const halo of entry.extraMeshes) {
            halo.scaling.set(coronaScale, coronaScale, coronaScale);
          }
        }
      }

      // Compute 3D Keplerian orbital position (calm visual cadence for moons so they are watchable & selectable)
      const isMoon = body.parentId !== null;
      computeOrbitalPosition(
        body,
        isMoon ? this.moonElapsedDays : this.elapsedDays,
        this.config.scaleMode,
        this.scratchOrbit,
        isMoon,
      );
      entry.orbitRoot.position.set(this.scratchOrbit.x, this.scratchOrbit.y, this.scratchOrbit.z);

      // Axial spin (retrograde spins rotate negatively; Haumea spins rapidly!)
      if (dtSec > 0 && body.rotationPeriodHours !== 0) {
        const spinDir = body.rotationPeriodHours < 0 ? -1 : 1;
        const speedNorm = Math.min(2.6, 24 / Math.abs(body.rotationPeriodHours));
        const visualSpinRate =
          (this.config.isPlaying ? 0.65 : 0.18) * speedNorm * spinDir;
        entry.mesh.rotation.y += visualSpinRate * dtSec;
        if (entry.cloudMesh) {
          entry.cloudMesh.rotation.y += visualSpinRate * 1.18 * dtSec;
        }
      }

      // Orient Halley's Comet tail strictly away from the Sun and scale gently with solar proximity
      if (entry.cometTailNode) {
        this.scratchDir.copyFrom(entry.orbitRoot.position);
        const sunDist = this.scratchDir.length();
        if (sunDist > 0.1) {
          this.scratchDir.scaleInPlace(1 / sunDist);
          this.scratchDir.scaleToRef(10, this.scratchLookTarget);
          this.scratchLookTarget.addInPlace(entry.orbitRoot.position);
          entry.cometTailNode.lookAt(this.scratchLookTarget);
          const tailScale = Math.max(0.36, Math.min(1.25, 1.32 - sunDist / 135));
          entry.cometTailNode.scaling.set(tailScale, tailScale, tailScale);
        }
      }
    }

    // Subtle slow drift of asteroid & Kuiper belts + smooth billboard-safe solar corona breathing
    if (this.config.isPlaying && dtSec > 0) {
      if (this.asteroidBeltMesh) {
        this.asteroidBeltMesh.rotation.y += 0.014 * dtSec * this.config.timeDirection;
      }
      if (this.kuiperBeltMesh) {
        this.kuiperBeltMesh.rotation.y += 0.003 * dtSec * this.config.timeDirection;
      }
    }
    if (this.sunCoronaOuter && dtSec > 0) {
      this.coronaBreathPhase += dtSec * 0.9;
      const sunEntry = this.entries.get('sun');
      const baseScale = sunEntry
        ? sunEntry.currentRadius / sunEntry.body.visual.explorationRadius
        : 1;
      const pulse = baseScale * (1 + 0.024 * Math.sin(this.coronaBreathPhase));
      this.sunCoronaOuter.scaling.set(pulse, pulse, pulse);
    }
  }

  private syncAdaptiveSensitivities(): void {
    const sens = computeAdaptiveControlSensitivities(this.camera.radius, this.isCoarsePointer);
    this.camera.panningSensibility = sens.panningSensibility;
    this.camera.angularSensibilityX = sens.angularSensibilityX;
    this.camera.angularSensibilityY = sens.angularSensibilityY;
    this.camera.minZ = computeAdaptiveNearClip(this.camera.radius);
  }

  private updateCameraTracking(dtSec: number): void {
    const activeTargetId = this.zoomTargetBodyId ?? this.config.selectedBodyId;
    const dampFly = 1 - Math.exp(-6.8 * dtSec);
    const dampZoom = 1 - Math.exp(-10.5 * dtSec);

    if (activeTargetId) {
      const entry = this.entries.get(activeTargetId);
      if (entry) {
        entry.orbitRoot.computeWorldMatrix(true);
        this.desiredTarget.copyFrom(entry.orbitRoot.getAbsolutePosition());
      }
      Vector3.LerpToRef(this.currentTarget, this.desiredTarget, dampFly, this.currentTarget);
      this.camera.setTarget(this.currentTarget);
    } else if (this.isFlyingTarget) {
      Vector3.LerpToRef(this.currentTarget, this.desiredTarget, dampFly, this.currentTarget);
      this.camera.setTarget(this.currentTarget);
      if (Vector3.DistanceSquared(this.currentTarget, this.desiredTarget) < 0.004) {
        this.currentTarget.copyFrom(this.desiredTarget);
        this.camera.setTarget(this.currentTarget);
        this.isFlyingTarget = false;
      }
    } else {
      // Free pan/exploration mode: preserve user's panned camera target without snapping back to Sun
      this.currentTarget.copyFrom(this.camera.target);
      this.desiredTarget.copyFrom(this.camera.target);
    }

    if (this.isFlyingRadius) {
      const diff = this.desiredRadius - this.camera.radius;
      if (Math.abs(diff) < 0.06) {
        this.camera.radius = this.desiredRadius;
        this.isFlyingRadius = false;
      } else {
        this.camera.radius += diff * dampZoom;
      }
    }

    if (this.isFlyingAlpha) {
      const diff = ((this.desiredAlpha - this.camera.alpha + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      if (Math.abs(diff) < 0.012) {
        this.camera.alpha = this.desiredAlpha;
        this.isFlyingAlpha = false;
      } else {
        this.camera.alpha += diff * dampFly;
      }
    }

    if (this.isFlyingBeta) {
      const diff = this.desiredBeta - this.camera.beta;
      if (Math.abs(diff) < 0.008) {
        this.camera.beta = this.desiredBeta;
        this.isFlyingBeta = false;
      } else {
        this.camera.beta += diff * dampFly;
      }
    }

    this.syncAdaptiveSensitivities();
  }

  private projectLabelsNow(): void {
    const engineW = this.engine.getRenderWidth();
    const engineH = this.engine.getRenderHeight();
    const cssW = this.canvas.clientWidth || engineW;
    const cssH = this.canvas.clientHeight || engineH;
    if (cssW <= 0 || cssH <= 0) return;

    const transformMatrix = this.scene.getTransformMatrix();
    const viewport = this.camera.viewport.toGlobal(cssW, cssH);
    const selectedId = this.config.selectedBodyId;
    const focusId = selectedId ?? this.zoomTargetBodyId;
    const focusEntry = focusId ? this.entries.get(focusId) : undefined;
    const activeParentId = focusEntry?.body.parentId ?? focusId;

    const candidates: Array<{label: ProjectedLabel; priority: number}> = [];
    for (const entry of this.entries.values()) {
      const {body} = entry;
      const isMoon = body.category === 'moon';
      const isFocusedPlanetMoon = Boolean(isMoon && activeParentId && body.parentId === activeParentId);

      if (isMoon) {
        if (!this.config.overlays.showMoons) continue;
        const isRelevantMoon =
          body.id === selectedId ||
          isFocusedPlanetMoon ||
          this.camera.radius < 28;
        if (!isRelevantMoon) continue;
      }

      entry.orbitRoot.computeWorldMatrix(true);
      this.scratchPos.copyFrom(entry.orbitRoot.getAbsolutePosition());
      const yLift =
        body.category === 'star'
          ? entry.currentRadius * 1.48 + 0.9
          : entry.currentRadius * 1.35 + (isMoon ? 0.22 : 0.48);
      this.scratchPos.y += yLift;

      Vector3.ProjectToRef(
        this.scratchPos,
        Matrix.IdentityReadOnly,
        transformMatrix,
        viewport,
        this.scratchProj,
      );

      const inFront = this.scratchProj.z >= 0 && this.scratchProj.z <= 1;
      const inBounds =
        this.scratchProj.x > 34 &&
        this.scratchProj.x < cssW - 34 &&
        this.scratchProj.y > 54 &&
        this.scratchProj.y < cssH - 76;

      if (!inFront || !inBounds) continue;

      const priority =
        body.id === selectedId
          ? 100
          : isFocusedPlanetMoon
            ? 86
            : body.category === 'star'
              ? 90
              : body.category === 'gas_giant' || body.category === 'ice_giant'
                ? 80
                : body.category === 'rocky_planet'
                  ? 70
                  : body.category === 'comet' || body.category === 'dwarf_planet'
                    ? 55
                    : 40;

      candidates.push({
        priority,
        label: {
          id: body.id,
          x: Math.round(this.scratchProj.x),
          y: Math.round(this.scratchProj.y),
          visible: true,
          isMoon,
        },
      });
    }

    // Tighter label packing when inspecting a planet so child moons stay cleanly tappable
    const minDx = activeParentId && this.camera.radius < 40 ? 48 : 64;
    const minDy = activeParentId && this.camera.radius < 40 ? 18 : 22;
    const placed = deOverlapProjectedLabels(candidates, minDx, minDy);

    // Skip React state updates when label positions have not changed (zero idle re-renders)
    const prev = this.lastProjectedLabels;
    let changed = placed.length !== prev.length;
    if (!changed) {
      for (let i = 0; i < placed.length; i++) {
        if (
          placed[i].id !== prev[i].id ||
          placed[i].x !== prev[i].x ||
          placed[i].y !== prev[i].y
        ) {
          changed = true;
          break;
        }
      }
    }
    if (changed) {
      this.lastProjectedLabels = placed;
      this.callbacks.onLabelsProject(placed);
    }
  }

  public updateConfig(next: SceneSimulationConfig): void {
    const scaleChanged = next.scaleMode !== this.config.scaleMode;
    const selectedChanged = next.selectedBodyId !== this.config.selectedBodyId;
    this.config = next;

    if (scaleChanged) {
      for (const entry of this.entries.values()) {
        entry.targetRadius = getVisualRadius(entry.body, next.scaleMode);
      }
      this.buildOrbitLines();
      this.buildAsteroidAndKuiperBelts();
      this.buildHabitableZone();
      this.applyOverlays(next.overlays);
      if (next.selectedBodyId) {
        this.focusBody(next.selectedBodyId);
      } else {
        this.resetCameraView();
      }
    }

    if (selectedChanged) {
      this.refreshOrbitStyles();
      if (next.selectedBodyId) {
        this.focusBody(next.selectedBodyId);
      }
    }

    this.applyOverlays(next.overlays);
  }

  public setHoveredBody(bodyId: string | null): void {
    if (this.hoveredBodyId === bodyId) return;
    this.hoveredBodyId = bodyId;
    this.refreshOrbitStyles();
    this.callbacks.onHoverBody?.(bodyId);
  }

  public notifyMultiTouchEnd(): void {
    this.lastMultiTouchEndMs = performance.now();
  }

  public nudgeOrbit(deltaAlpha: number, deltaBeta: number): void {
    if (deltaAlpha !== 0) {
      const baseAlpha = this.isFlyingAlpha ? this.desiredAlpha : this.camera.alpha;
      this.desiredAlpha = baseAlpha + deltaAlpha;
      this.isFlyingAlpha = true;
    }
    if (deltaBeta !== 0) {
      const baseBeta = this.isFlyingBeta ? this.desiredBeta : this.camera.beta;
      this.desiredBeta = Math.max(0.14, Math.min(Math.PI - 0.14, baseBeta + deltaBeta));
      this.isFlyingBeta = true;
    }
  }

  private applyOverlays(overlays: VisualOverlaySettings): void {
    for (const entry of this.entries.values()) {
      const isMoon = entry.body.category === 'moon';
      if (isMoon) {
        entry.mesh.isVisible = overlays.showMoons;
        if (entry.atmosphereMesh) {
          entry.atmosphereMesh.isVisible = overlays.showMoons;
        }
        for (const extra of entry.extraMeshes) {
          extra.isVisible = overlays.showMoons;
        }
      }
      if (entry.orbitLine) {
        entry.orbitLine.isVisible = overlays.showOrbits && (!isMoon || overlays.showMoons);
      }
    }
    if (this.asteroidBeltMesh) {
      this.asteroidBeltMesh.isVisible = overlays.showBelts;
    }
    if (this.kuiperBeltMesh) {
      this.kuiperBeltMesh.isVisible = overlays.showBelts;
    }
    if (this.habitableZoneMesh) {
      this.habitableZoneMesh.isVisible = overlays.showHabitableZone;
    }
    if (!overlays.showLabels) {
      this.lastProjectedLabels = [];
      this.callbacks.onLabelsProject([]);
    }
  }

  private hydrateBodyTextures(bodyId: string): void {
    if (this.disposed) return;
    const entry = this.entries.get(bodyId);
    if (!entry || entry.texturesHydrated) return;

    const bodyTex = createBodyTexture(this.scene, entry.body, this.textureQuality);
    entry.material.diffuseColor = Color3.White();
    entry.material.diffuseTexture = bodyTex;

    const bumpTex = createBodyBumpTexture(this.scene, entry.body, this.textureQuality);
    if (bumpTex) {
      bumpTex.level = 0.48;
      entry.material.bumpTexture = bumpTex;
    }

    if (entry.body.id === 'earth' && entry.cloudMaterial && entry.cloudMesh) {
      const cloudTex = createEarthCloudTexture(this.scene, this.textureQuality);
      entry.cloudMaterial.diffuseTexture = cloudTex;
      entry.cloudMaterial.opacityTexture = cloudTex;
      entry.cloudMesh.isVisible = true;
    }

    entry.texturesHydrated = true;
  }

  private scheduleTextureHydration(): void {
    if (this.disposed || this.pendingTextureQueue.length === 0) {
      this.textureHydrationHandle = null;
      return;
    }

    const step = () => {
      this.textureHydrationHandle = null;
      if (this.disposed || this.pendingTextureQueue.length === 0) return;

      const startMs = performance.now();
      const budgetMs = this.isMobileDevice ? 8 : 12;

      // Hydrate at least 1 body per frame, staying strictly inside frame budget so 60 FPS stays smooth
      while (this.pendingTextureQueue.length > 0) {
        const nextId = this.pendingTextureQueue.shift()!;
        const entry = this.entries.get(nextId);
        if (entry && !entry.texturesHydrated) {
          this.hydrateBodyTextures(nextId);
          if (performance.now() - startMs >= budgetMs) {
            break;
          }
        }
      }

      if (this.pendingTextureQueue.length > 0 && !this.disposed) {
        this.scheduleTextureHydration();
      }
    };

    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      this.textureHydrationHandle = window.requestAnimationFrame(step);
    } else {
      step();
    }
  }

  public focusBody(bodyId: string): void {
    const entry = this.entries.get(bodyId);
    if (!entry) return;
    // Ensure inspected body immediately shows crisp procedural surface detail
    this.hydrateBodyTextures(bodyId);
    this.zoomTargetBodyId = bodyId;
    this.applyCameraLimitsForBody(bodyId);

    entry.orbitRoot.computeWorldMatrix(true);
    const worldPos = entry.orbitRoot.getAbsolutePosition();
    const frame = computeFocusFrame(entry.body, worldPos, this.config.scaleMode);

    this.desiredRadius = frame.desiredRadius;
    this.desiredBeta = frame.desiredBeta;
    this.isFlyingTarget = true;
    this.isFlyingRadius = true;
    this.isFlyingBeta = true;

    if (frame.desiredAlpha !== null) {
      this.desiredAlpha = frame.desiredAlpha;
      this.isFlyingAlpha = true;
    }
  }

  public zoomByStep(direction: 'in' | 'out'): void {
    const activeTargetId = this.zoomTargetBodyId ?? this.config.selectedBodyId;
    const body = activeTargetId ? BODY_BY_ID.get(activeTargetId) ?? null : null;
    const limits = computeCameraLimits(body, this.config.scaleMode);
    this.camera.lowerRadiusLimit = limits.lowerRadiusLimit;
    this.camera.upperRadiusLimit = limits.upperRadiusLimit;

    const current = this.isFlyingRadius ? this.desiredRadius : this.camera.radius;
    this.desiredRadius = applyZoomStep(current, direction, limits, 0.25);
    this.isFlyingRadius = true;
  }

  public resetCameraView(): void {
    this.zoomTargetBodyId = null;
    this.lastWheelMs = 0;
    this.applyCameraLimitsForBody(null);
    this.desiredTarget.set(0, 0, 0);
    this.isFlyingTarget = true;
    this.desiredRadius = this.config.scaleMode === 'proportional' ? 185 : 115;
    this.desiredAlpha = -Math.PI / 2.4;
    this.desiredBeta = 1.06;
    this.isFlyingRadius = true;
    this.isFlyingAlpha = true;
    this.isFlyingBeta = true;
  }

  public resetElapsedDays(): void {
    this.elapsedDays = 0;
    this.moonElapsedDays = 0;
    this.callbacks.onDateUpdate(0);
  }

  /** Read-only snapshot used by automated browser verification tests */
  public getCameraDebugState() {
    const activeTargetBodyId = this.zoomTargetBodyId ?? this.config.selectedBodyId;
    const cssW = this.canvas.clientWidth || this.engine.getRenderWidth();
    const cssH = this.canvas.clientHeight || this.engine.getRenderHeight();
    const transformMatrix = this.scene.getTransformMatrix();
    const viewport = this.camera.viewport.toGlobal(cssW, cssH);

    const getBodyScreenPos = (bodyId: string): {x: number; y: number; world: [number, number, number]} | null => {
      const entry = this.entries.get(bodyId);
      if (!entry) return null;
      entry.orbitRoot.computeWorldMatrix(true);
      const wp = entry.orbitRoot.getAbsolutePosition();
      const proj = Vector3.Project(wp, Matrix.IdentityReadOnly, transformMatrix, viewport);
      return {
        x: Math.round(proj.x),
        y: Math.round(proj.y),
        world: [
          Number(wp.x.toFixed(2)),
          Number(wp.y.toFixed(2)),
          Number(wp.z.toFixed(2)),
        ],
      };
    };

    return {
      activeTargetBodyId,
      selectedBodyId: this.config.selectedBodyId,
      zoomTargetBodyId: this.zoomTargetBodyId,
      cameraRadius: Number(this.camera.radius.toFixed(2)),
      lowerRadiusLimit: Number((this.camera.lowerRadiusLimit ?? 0).toFixed(2)),
      upperRadiusLimit: Number((this.camera.upperRadiusLimit ?? 0).toFixed(2)),
      cameraTarget: [
        Number(this.currentTarget.x.toFixed(2)),
        Number(this.currentTarget.y.toFixed(2)),
        Number(this.currentTarget.z.toFixed(2)),
      ] as [number, number, number],
      desiredTarget: [
        Number(this.desiredTarget.x.toFixed(2)),
        Number(this.desiredTarget.y.toFixed(2)),
        Number(this.desiredTarget.z.toFixed(2)),
      ] as [number, number, number],
      getBodyScreenPos,
    };
  }

  public dispose(): void {
    this.disposed = true;
    if (this.textureHydrationHandle !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.textureHydrationHandle);
      this.textureHydrationHandle = null;
    }
    this.pendingTextureQueue = [];
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.pickableMap.clear();
    this.entries.clear();
    this.scene.dispose();
    this.engine.dispose();
  }
}
