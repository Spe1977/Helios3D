import {Engine} from '@babylonjs/core/Engines/engine';
import {Scene} from '@babylonjs/core/scene';
import {ArcRotateCamera} from '@babylonjs/core/Cameras/arcRotateCamera';
import type {ArcRotateCameraPointersInput} from '@babylonjs/core/Cameras/Inputs/arcRotateCameraPointersInput';
import {Axis} from '@babylonjs/core/Maths/math.axis';
import {Vector3, Matrix} from '@babylonjs/core/Maths/math.vector';
import {Color3, Color4} from '@babylonjs/core/Maths/math.color';
import {PointLight} from '@babylonjs/core/Lights/pointLight';
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight';
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial';
import {FresnelParameters} from '@babylonjs/core/Materials/fresnelParameters';
import {Material} from '@babylonjs/core/Materials/material';
import {ImageProcessingConfiguration} from '@babylonjs/core/Materials/imageProcessingConfiguration';
import {Mesh} from '@babylonjs/core/Meshes/mesh';
import {CreateCylinder} from '@babylonjs/core/Meshes/Builders/cylinderBuilder';
import {CreateDisc} from '@babylonjs/core/Meshes/Builders/discBuilder';
import {CreateIcoSphere} from '@babylonjs/core/Meshes/Builders/icoSphereBuilder';
import {CreatePlane} from '@babylonjs/core/Meshes/Builders/planeBuilder';
import {CreateSphere} from '@babylonjs/core/Meshes/Builders/sphereBuilder';
import {TransformNode} from '@babylonjs/core/Meshes/transformNode';
import {PointerEventTypes} from '@babylonjs/core/Events/pointerEvents';
import '@babylonjs/core/Culling/ray';
import '@babylonjs/core/Meshes/thinInstanceMesh';

import {SOLAR_SYSTEM_BODIES, BODY_BY_ID} from '../data/solarSystemData';
import type {
  ProjectedLabel,
  ProjectedSpacecraftLabel,
  ScaleMode,
  SpacecraftId,
  VisualOverlaySettings,
} from '../types/astronomy';
import {SimulationClock} from '../utils/simulationClock';
import {getVisualRadius} from '../utils/astronomyMath';
import {
  SIMULATION_EPOCH_JD,
  elapsedDaysToJulianDate,
  getLiveNowElapsedDays,
} from '../utils/ephemerisMath';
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
  applyBodyMeshScale,
  stepBodiesSimulation,
  type BodyNodeEntry,
  type CometVisualNodes,
  type DynamicsScratchBuffers,
} from './bodyDynamics';
import {
  buildAxialPoleOverlays,
  rebuildApsidesNodesOverlay,
  rebuildAsteroidAndKuiperBelts,
  rebuildEclipticGridOverlay,
  rebuildHabitableZone,
  rebuildOrbitLines,
  refreshOrbitStyles,
  type ApsidesOverlayHandle,
  type DisposableOverlayHandle,
} from './orbitOverlays';
import {
  createBodyBumpTexture,
  createBodyTexture,
  createCometTailTexture,
  createEarthCloudTexture,
  createEarthNightLightsTexture,
  createGlowTexture,
  createRingTexture,
  createStarfieldTexture,
  type TextureQuality,
} from './proceduralTextures';
import {
  createCometTailShaderMaterial,
  createSaturnRingShaderMaterial,
  createSunShaderMaterial,
  EarthNightLightsPlugin,
  isStandardMaterial,
  SaturnRingShadowPlugin,
  type CometTailShaderHandle,
  type SaturnRingShaderHandle,
  type ShaderQualityProfile,
  type SunShaderHandle,
} from './planetaryShaders';
import {SpacecraftOverlayController} from './spacecraftOverlay';

export interface SceneControllerCallbacks {
  onSelectBody: (bodyId: string) => void;
  onSelectSpacecraft?: (spacecraftId: SpacecraftId) => void;
  onHoverBody?: (bodyId: string | null) => void;
  onRequestReset?: () => void;
  onDateUpdate: (elapsedDays: number) => void;
  onLabelsProject: (labels: readonly ProjectedLabel[]) => void;
  onSpacecraftLabelsProject?: (labels: readonly ProjectedSpacecraftLabel[]) => void;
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
  selectedSpacecraftId: SpacecraftId | null;
}

export function configureCameraInputs(camera: ArcRotateCamera): void {
  // The viewport owns wheel, trackpad, pinch and keyboard zoom. Babylon still pans and rotates.
  camera.inputs.removeByType('ArcRotateCameraMouseWheelInput');
  camera.inputs.removeByType('ArcRotateCameraKeyboardMoveInput');
  const pointers = camera.inputs.attached.pointers as ArcRotateCameraPointersInput | undefined;
  if (pointers) {
    pointers.multiTouchPanAndZoom = false;
    pointers.pinchZoom = false;
  }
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
  private readonly shaderProfile: ShaderQualityProfile;
  private readonly callbacks: SceneControllerCallbacks;

  private readonly entries = new Map<string, BodyNodeEntry>();
  private readonly pickableMap = new Map<Mesh, string>();
  private pendingTextureQueue: string[] = [];
  private textureHydrationHandle: number | null = null;
  private asteroidBeltMesh: Mesh | null = null;
  private kuiperBeltMesh: Mesh | null = null;
  private habitableZoneMesh: Mesh | null = null;
  private sunCoronaOuter: Mesh | null = null;
  private axialPoleOverlay: DisposableOverlayHandle | null = null;
  private apsidesNodesOverlay: ApsidesOverlayHandle | null = null;
  private eclipticGridOverlay: DisposableOverlayHandle | null = null;
  private sunShaderHandle: SunShaderHandle | null = null;
  private saturnRingShaderHandle: SaturnRingShaderHandle | null = null;
  private saturnRingShadowPlugin: SaturnRingShadowPlugin | null = null;
  private earthNightLightsPlugin: EarthNightLightsPlugin | null = null;
  private readonly cometTailShaderHandles: CometTailShaderHandle[] = [];
  private spacecraftOverlay: SpacecraftOverlayController | null = null;

  private config: SceneSimulationConfig;
  private elapsedDays = 0;
  private moonElapsedDays = 0;
  private lastOrbitLineJd = SIMULATION_EPOCH_JD;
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
  private multiTouchActive = false;
  private manuallyPanned = false;
  private lastHoverCheckMs = 0;
  private lastTapMs = 0;
  private lastTapBodyId: string | null = null;
  private readonly isCoarsePointer =
    typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches === true;

  // Scratch vectors to prevent per-frame GC allocations
  private readonly scratchPos = new Vector3();
  private readonly scratchProj = new Vector3();
  private readonly scratchRingNormal = new Vector3(0, 1, 0);
  private readonly scratchSpacecraftWorld = new Vector3();
  private readonly scratchDynamics: DynamicsScratchBuffers = {
    orbit: {x: 0, y: 0, z: 0},
    binaryPartner: {x: 0, y: 0, z: 0},
    cometTailState: {
      distanceAU: 1,
      speedKmS: 30,
      ionDirectionScene: {x: 0, y: 0, z: 1},
      dustDirectionScene: {x: 0, y: 0, z: 1},
      metrics: {
        activity: 1,
        comaScale: 1,
        comaOpacity: 1,
        ionTailScale: 1,
        ionTailOpacity: 1,
        dustTailScale: 1,
        dustTailOpacity: 1,
      },
    },
    pos: this.scratchPos,
    dir: new Vector3(),
    lookTarget: new Vector3(),
  };

  private lastDateNotifyMs = 0;
  private lastLabelsNotifyMs = 0;
  private lastSoftwareRenderMs = 0;
  private readonly clock: SimulationClock;
  private readonly flushClock = (): void => {
    const seconds = this.clock.tick(performance.now(), document.hidden);
    if (seconds > 0 && this.config.isPlaying) {
      this.updateSimulationStep(seconds);
      this.callbacks.onDateUpdate(this.elapsedDays);
    }
  };
  private coronaBreathPhase = 0;
  private solarPlasmaTime = 0;
  private lastProjectedLabels: readonly ProjectedLabel[] = [];
  private lastProjectedSpacecraftLabels: readonly ProjectedSpacecraftLabel[] = [];

  private readonly handleResize: () => void;
  private readonly handleContextLost: (e: Event) => void;
  private readonly handleContextRestored: () => void;
  private readonly resizeObserver: ResizeObserver | null;

  constructor(
    canvas: HTMLCanvasElement,
    initialConfig: SceneSimulationConfig,
    callbacks: SceneControllerCallbacks,
    initialElapsedDays: number = getLiveNowElapsedDays(),
  ) {
    this.canvas = canvas;
    this.config = initialConfig;
    this.callbacks = callbacks;
    this.elapsedDays = Number.isFinite(initialElapsedDays)
      ? initialElapsedDays
      : getLiveNowElapsedDays();
    this.lastOrbitLineJd = elapsedDaysToJulianDate(this.elapsedDays);
    this.isSoftwareGl = detectSoftwareWebGL(canvas);
    this.isMobileDevice =
      this.isCoarsePointer ||
      (typeof window !== 'undefined' && Math.min(window.innerWidth, window.innerHeight) < 768);
    this.textureQuality = this.isSoftwareGl
      ? 'software'
      : this.isMobileDevice
        ? 'mobile'
        : 'desktop';
    this.shaderProfile = this.isSoftwareGl || this.isMobileDevice ? 'lite' : 'high';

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
    configureCameraInputs(this.camera);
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
    this.rebuildScaleOverlays();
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
    if (initialConfig.selectedBodyId) this.focusBody(initialConfig.selectedBodyId);
    if (initialConfig.selectedSpacecraftId) this.focusSpacecraft(initialConfig.selectedSpacecraftId);
    this.scene.render();
    this.projectLabelsNow();
    this.callbacks.onDateUpdate(this.elapsedDays);

    this.clock = new SimulationClock(performance.now(), document.hidden);
    document.addEventListener('visibilitychange', this.flushClock);
    this.engine.runRenderLoop(() => {
      if (this.disposed || document.hidden) return;

      const now = performance.now();
      // Pace software WebGL gently (~18 FPS) so CPU rendering never blocks DOM interactions
      if (this.isSoftwareGl && now - this.lastSoftwareRenderMs < 55) {
        return;
      }
      this.lastSoftwareRenderMs = now;

      const dtSec = this.clock.tick(now);
      this.updateSimulationStep(dtSec);
      this.updateCameraTracking(Math.min(0.05, dtSec));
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
        if (body.id === 'comet_67p') {
          // 67P/Churyumov-Gerasimenko: rubber-duck bilobed nucleus centered on origin so coma & camera frame stay centered
          const largerLobe = CreateSphere(
            `mesh_${body.id}`,
            {diameter: 1.45, segments: 18},
            this.scene,
          );
          largerLobe.position.set(0, 0, 0);

          const neck = CreateCylinder(
            `mesh_${body.id}_neck`,
            {diameterTop: 0.52, diameterBottom: 0.68, height: 0.52, tessellation: 14},
            this.scene,
          );
          neck.rotation.z = -Math.PI / 2.3;
          neck.position.set(0.56, 0.14, 0);
          neck.parent = largerLobe;

          const smallerLobe = CreateSphere(
            `mesh_${body.id}_lobe2`,
            {diameter: 1.02, segments: 18},
            this.scene,
          );
          smallerLobe.scaling.set(0.95, 0.85, 0.9);
          smallerLobe.position.set(0.92, 0.24, 0);
          smallerLobe.parent = largerLobe;

          mainMesh = largerLobe;
          extraMeshes.push(neck, smallerLobe);
        } else {
          // Arrokoth: iconic bilobed "snowman" contact binary
          const largerLobe = CreateSphere(
            `mesh_${body.id}`,
            {diameter: 1.5, segments: 18},
            this.scene,
          );
          largerLobe.scaling.set(1.05, 0.62, 0.96);
          largerLobe.position.set(0, 0, 0);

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
        }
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

      // Material: bake Sun GLSL plasma shader synchronously for instant Frame 1 hero, stream others progressively
      let bodyMaterial: StandardMaterial | ShaderMaterial;
      let texturesHydrated = false;

      if (body.category === 'star') {
        const sunTex = createBodyTexture(this.scene, body, this.textureQuality);
        texturesHydrated = true;
        this.sunShaderHandle = createSunShaderMaterial(this.scene, sunTex, this.shaderProfile);
        bodyMaterial = this.sunShaderHandle.material;
        mainMesh.material = bodyMaterial;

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
        const mat = new StandardMaterial(`mat_${body.id}`, this.scene);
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

        if (body.id === 'earth') {
          this.earthNightLightsPlugin = new EarthNightLightsPlugin(mat);
        } else if (body.id === 'saturn') {
          this.saturnRingShadowPlugin = new SaturnRingShadowPlugin(mat);
        }

        bodyMaterial = mat;
        mainMesh.material = mat;
        for (const em of extraMeshes) {
          em.material = mat;
          this.pickableMap.set(em, body.id);
        }
      }

      // Apply initial shape & radius scaling
      applyBodyMeshScale(mainMesh, body, radius);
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

      // Delicate sunlit Rayleigh atmospheric scattering halo shell (skip non-spherical contact binaries that use soft coma glow)
      let atmosphereMesh: Mesh | undefined;
      let atmosphereMaterial: StandardMaterial | undefined;
      if (
        body.hasAtmosphere &&
        body.atmosphereColorHex &&
        body.category !== 'star' &&
        body.shape !== 'contact_binary'
      ) {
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
        atmosphereMaterial = atmMat;
      }

      // Planetary Ring systems (Saturn GLSL shadow shader, plus Jupiter, Uranus, Neptune, Haumea)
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

        const ringTex = createRingTexture(
          this.scene,
          body.id,
          ring.colorHex,
          ring.secondaryColorHex,
          ring.opacity,
        );
        if (body.id === 'saturn') {
          this.saturnRingShaderHandle = createSaturnRingShaderMaterial(this.scene, ringTex);
          ringMesh.material = this.saturnRingShaderHandle.material;
        } else {
          const ringMat = new StandardMaterial(`ringMat_${body.id}`, this.scene);
          ringMat.diffuseTexture = ringTex;
          ringMat.opacityTexture = ringTex;
          ringMat.emissiveTexture = ringTex;
          ringMat.emissiveColor = new Color3(0.45, 0.45, 0.45);
          ringMat.specularColor = Color3.Black();
          ringMat.backFaceCulling = false;
          ringMat.transparencyMode = Material.MATERIAL_ALPHABLEND;
          ringMesh.material = ringMat;
        }
        ringMesh.scaling.set(radius, radius, radius);
      }

      // Periodic comets: luminous coma + separate physics-steered ion & dust tail cones with edge feathering
      let cometVisuals: CometVisualNodes | undefined;
      if (body.category === 'comet') {
        const cometScale = body.id === 'halley' ? 1.0 : 0.72;
        const ionTailNode = new TransformNode(`ionTailNode_${body.id}`, this.scene);
        ionTailNode.parent = orbitRoot;
        const dustTailNode = new TransformNode(`dustTailNode_${body.id}`, this.scene);
        dustTailNode.parent = orbitRoot;

        // Luminous icy coma
        const coma = CreatePlane(`coma_${body.id}`, {size: 3.2 * cometScale}, this.scene);
        coma.billboardMode = Mesh.BILLBOARDMODE_ALL;
        coma.parent = orbitRoot;
        coma.isPickable = false;
        coma.renderingGroupId = 1;
        const comaMat = new StandardMaterial(`comaMat_${body.id}`, this.scene);
        comaMat.disableLighting = true;
        comaMat.disableDepthWrite = true;
        comaMat.emissiveTexture = createGlowTexture(
          this.scene,
          `tex_${body.id}_coma`,
          'rgba(224,242,254,0.9)',
          'rgba(125,211,252,0.42)',
          'rgba(56,189,248,0.06)',
        );
        comaMat.opacityTexture = comaMat.emissiveTexture;
        comaMat.alphaMode = Engine.ALPHA_ADD;
        comaMat.backFaceCulling = false;
        coma.material = comaMat;

        // Ion tail (soft fading cyan-blue plasma cone pointing strictly anti-solar +r̂)
        const ionHeight = 10.5 * cometScale;
        const ionTail = CreateCylinder(
          `ionTail_${body.id}`,
          {
            diameterTop: 2.0 * cometScale,
            diameterBottom: 0.16 * cometScale,
            height: ionHeight,
            tessellation: 18,
            cap: Mesh.NO_CAP,
          },
          this.scene,
        );
        ionTail.rotation.x = Math.PI / 2;
        ionTail.position.set(0, 0, ionHeight * 0.5);
        ionTail.parent = ionTailNode;
        ionTail.isPickable = false;
        ionTail.renderingGroupId = 1;
        const ionTex = createCometTailTexture(
          this.scene,
          `tex_${body.id}_ion_tail`,
          'rgba(125,211,252,0.46)',
          'rgba(56,189,248,0.20)',
        );
        const ionShader = createCometTailShaderMaterial(
          this.scene,
          `ionShader_${body.id}`,
          ionTex,
        );
        this.cometTailShaderHandles.push(ionShader);
        ionTail.material = ionShader.material;

        // Dust tail (slightly wider warm-pale cone steered by +r̂ and -v̂)
        const dustHeight = 8.2 * cometScale;
        const dustTail = CreateCylinder(
          `dustTail_${body.id}`,
          {
            diameterTop: 2.8 * cometScale,
            diameterBottom: 0.22 * cometScale,
            height: dustHeight,
            tessellation: 18,
            cap: Mesh.NO_CAP,
          },
          this.scene,
        );
        dustTail.rotation.x = Math.PI / 2;
        dustTail.position.set(0, 0, dustHeight * 0.5);
        dustTail.parent = dustTailNode;
        dustTail.isPickable = false;
        dustTail.renderingGroupId = 1;
        const dustTex = createCometTailTexture(
          this.scene,
          `tex_${body.id}_dust_tail`,
          'rgba(248,232,196,0.28)',
          'rgba(232,212,172,0.12)',
        );
        const dustShader = createCometTailShaderMaterial(
          this.scene,
          `dustShader_${body.id}`,
          dustTex,
        );
        this.cometTailShaderHandles.push(dustShader);
        dustTail.material = dustShader.material;

        cometVisuals = {
          comaMesh: coma,
          comaMaterial: comaMat,
          atmosphereMaterial,
          ionTailNode,
          ionMaterial: ionShader.material,
          setIonAlpha: ionShader.setAlpha,
          dustTailNode,
          dustMaterial: dustShader.material,
          setDustAlpha: dustShader.setAlpha,
        };
      }

      this.entries.set(body.id, {
        body,
        orbitRoot,
        tiltNode,
        mesh: mainMesh,
        material: bodyMaterial,
        cloudMaterial,
        texturesHydrated,
        extraMeshes,
        cloudMesh,
        atmosphereMesh,
        ringMesh,
        cometVisuals,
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

    // Wire Pluto-Charon shared barycenter and moon equatorial/ecliptic orbital reference planes
    const plutoEntry = this.entries.get('pluto');
    const charonEntry = this.entries.get('charon');
    if (plutoEntry && charonEntry) {
      const barycenterNode = new TransformNode('barycenter_pluto_charon', this.scene);
      const barycenterPlaneNode = new TransformNode('barycenterPlane_pluto_charon', this.scene);
      barycenterPlaneNode.parent = barycenterNode;
      barycenterPlaneNode.rotation.z = (plutoEntry.body.axialTiltDeg * Math.PI) / 180;

      plutoEntry.orbitRoot.parent = barycenterPlaneNode;
      plutoEntry.tiltNode.rotation.z = 0; // Avoid double-tilting Pluto relative to barycenterPlaneNode
      plutoEntry.barycenterNode = barycenterNode;
      plutoEntry.barycenterPlaneNode = barycenterPlaneNode;

      charonEntry.orbitRoot.parent = barycenterPlaneNode;
      charonEntry.barycenterPlaneNode = barycenterPlaneNode;
    }

    for (const entry of this.entries.values()) {
      if (entry.body.parentId && entry.body.id !== 'charon') {
        const parentEntry = this.entries.get(entry.body.parentId);
        if (parentEntry) {
          entry.orbitRoot.parent =
            entry.body.orbitReferencePlane === 'equatorial'
              ? parentEntry.tiltNode
              : parentEntry.orbitRoot;
        }
      }
    }

    this.axialPoleOverlay = buildAxialPoleOverlays(
      this.scene,
      this.entries,
      this.config.overlays.showAxialPoles,
      this.config.overlays.showMoons,
    );
    this.spacecraftOverlay = new SpacecraftOverlayController(
      this.scene,
      this.config.overlays.showSpacecraft,
    );
    this.spacecraftOverlay.setSelected(this.config.selectedSpacecraftId);
  }

  private refreshApsidesNodesOverlay(
    julianDate = elapsedDaysToJulianDate(this.elapsedDays),
  ): void {
    const selectedBody = this.config.selectedBodyId
      ? BODY_BY_ID.get(this.config.selectedBodyId) ?? null
      : null;
    this.apsidesNodesOverlay = rebuildApsidesNodesOverlay(
      this.scene,
      selectedBody,
      this.config.scaleMode,
      julianDate,
      this.config.overlays.showApsidesNodes,
      this.apsidesNodesOverlay,
    );
    this.apsidesNodesOverlay?.updateForCamera(this.camera.position);
  }

  private refreshEclipticGridOverlay(): void {
    this.eclipticGridOverlay = rebuildEclipticGridOverlay(
      this.scene,
      this.config.scaleMode,
      this.isSoftwareGl,
      this.config.overlays.showEclipticGrid,
      this.eclipticGridOverlay,
    );
  }

  private rebuildScaleOverlays(): void {
    const orbitJd = elapsedDaysToJulianDate(this.elapsedDays);
    this.lastOrbitLineJd = orbitJd;
    rebuildOrbitLines(
      this.scene,
      this.entries,
      this.config.scaleMode,
      this.config.selectedBodyId,
      this.hoveredBodyId,
      orbitJd,
    );
    const belts = rebuildAsteroidAndKuiperBelts(
      this.scene,
      this.config.scaleMode,
      this.isSoftwareGl,
      {
        asteroidBeltMesh: this.asteroidBeltMesh,
        kuiperBeltMesh: this.kuiperBeltMesh,
      },
    );
    this.asteroidBeltMesh = belts.asteroidBeltMesh;
    this.kuiperBeltMesh = belts.kuiperBeltMesh;
    this.habitableZoneMesh = rebuildHabitableZone(
      this.scene,
      this.config.scaleMode,
      this.config.overlays.showHabitableZone,
      this.habitableZoneMesh,
    );
    this.refreshEclipticGridOverlay();
    this.refreshApsidesNodesOverlay(orbitJd);
    this.spacecraftOverlay?.updateForEpoch(orbitJd, this.config.scaleMode, this.camera.position);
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

  private findSpacecraftNearCssPoint(
    cssX: number,
    cssY: number,
    maxDistPx = 36,
  ): SpacecraftId | null {
    if (!this.config.overlays.showSpacecraft || !this.spacecraftOverlay) {
      return null;
    }
    const rect = this.canvas.getBoundingClientRect();
    const cssW = rect.width || this.canvas.clientWidth;
    const cssH = rect.height || this.canvas.clientHeight;
    if (cssW <= 0 || cssH <= 0) return null;

    const transformMatrix = this.scene.getTransformMatrix();
    const viewport = this.camera.viewport.toGlobal(cssW, cssH);
    let bestId: SpacecraftId | null = null;
    let bestDist = maxDistPx;

    this.spacecraftOverlay.forEachVisibleProbe((id, worldPos) => {
      Vector3.ProjectToRef(
        worldPos,
        Matrix.IdentityReadOnly,
        transformMatrix,
        viewport,
        this.scratchProj,
      );
      if (this.scratchProj.z < 0 || this.scratchProj.z > 1) return;
      const dist = Math.hypot(this.scratchProj.x - cssX, this.scratchProj.y - cssY);
      if (dist <= bestDist) {
        bestDist = dist;
        bestId = id;
      }
    });
    return bestId;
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
      this.manuallyPanned = false;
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
      this.manuallyPanned = false;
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
    let dragged = false;

    this.scene.onPointerObservable.add((pointerInfo) => {
      const evt = pointerInfo.event as PointerEvent | undefined;
      if (pointerInfo.type === PointerEventTypes.POINTERDOWN) {
        downClientX = evt?.clientX ?? 0;
        downClientY = evt?.clientY ?? 0;
        dragged = isPointerDown;
        isPointerDown = true;
        isRightOrPanDrag = Boolean(evt && (evt.button !== 0 || evt.ctrlKey));
      } else if (pointerInfo.type === PointerEventTypes.POINTERMOVE) {
        if (isPointerDown && evt) {
          const moved = Math.hypot(evt.clientX - downClientX, evt.clientY - downClientY);
          if (moved > (evt.pointerType === 'touch' ? 14 : 9)) dragged = true;
          if (moved > 5) {
            this.isFlyingAlpha = false;
            this.isFlyingBeta = false;
            if (isRightOrPanDrag) {
              this.manuallyPanned = true;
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
        const ignorePick = !isPointerDown || isRightOrPanDrag || dragged || this.multiTouchActive;
        isPointerDown = false;
        isRightOrPanDrag = false;
        if (ignorePick || !evt || evt.type === 'pointercancel') return;

        const now = performance.now();
        if (isMultiTouchTapSuppressed(now, this.lastMultiTouchEndMs)) {
          return;
        }

        const maxTapDrift = evt.pointerType === 'touch' ? 14 : 9;
        const moved = Math.hypot(evt.clientX - downClientX, evt.clientY - downClientY);
        if (moved > maxTapDrift) return; // Ignore orbit drags

        const rect = this.canvas.getBoundingClientRect();
        const cssX = evt.clientX - rect.left;
        const cssY = evt.clientY - rect.top;
        const pickedId = this.findBodyNearCssPoint(cssX, cssY, true);
        const pickedSpacecraftId = !pickedId
          ? this.findSpacecraftNearCssPoint(cssX, cssY, 38)
          : null;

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
        } else if (pickedSpacecraftId) {
          this.callbacks.onSelectSpacecraft?.(pickedSpacecraftId);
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

  private updateSimulationStep(dtSec: number, jump = false): void {
    const next = stepBodiesSimulation({
      entries: this.entries,
      isPlaying: this.config.isPlaying,
      timeScaleDaysPerSec: this.config.timeScaleDaysPerSec,
      timeDirection: this.config.timeDirection,
      scaleMode: this.config.scaleMode,
      dtSec,
      elapsedDays: this.elapsedDays,
      moonElapsedDays: this.moonElapsedDays,
      coronaBreathPhase: this.coronaBreathPhase,
      solarPlasmaTime: this.solarPlasmaTime,
      asteroidBeltMesh: this.asteroidBeltMesh,
      kuiperBeltMesh: this.kuiperBeltMesh,
      sunCoronaOuter: this.sunCoronaOuter,
      scratch: this.scratchDynamics,
    });
    this.elapsedDays = next.elapsedDays;
    this.moonElapsedDays = next.moonElapsedDays;
    this.coronaBreathPhase = next.coronaBreathPhase;
    this.solarPlasmaTime = next.solarPlasmaTime;
    const targetJd = elapsedDaysToJulianDate(this.elapsedDays);

    const refreshOrbits = Math.abs(targetJd - this.lastOrbitLineJd) > 365;
    if (refreshOrbits) {
      this.lastOrbitLineJd = targetJd;
      rebuildOrbitLines(
        this.scene,
        this.entries,
        this.config.scaleMode,
        this.config.selectedBodyId,
        this.hoveredBodyId,
        targetJd,
      );
      this.applyOverlays(this.config.overlays);
    }

    if ((jump || refreshOrbits) && this.config.overlays.showApsidesNodes && this.config.selectedBodyId) {
      this.refreshApsidesNodesOverlay(targetJd);
    }

    this.sunShaderHandle?.setTime(this.solarPlasmaTime);

    const saturnEntry = this.entries.get('saturn');
    if (saturnEntry) {
      saturnEntry.orbitRoot.computeWorldMatrix(true);
      saturnEntry.tiltNode.computeWorldMatrix(true);
      Vector3.TransformNormalToRef(
        Axis.Y,
        saturnEntry.tiltNode.getWorldMatrix(),
        this.scratchRingNormal,
      );
      this.scratchRingNormal.normalize();
      const saturnPos = saturnEntry.orbitRoot.position;
      const r = saturnEntry.currentRadius;
      this.saturnRingShaderHandle?.updateShadowParams(
        saturnPos.x,
        saturnPos.y,
        saturnPos.z,
        r,
        this.scratchRingNormal.x,
        this.scratchRingNormal.y,
        this.scratchRingNormal.z,
      );
      const ringCfg = saturnEntry.body.ringConfig;
      if (this.saturnRingShadowPlugin && ringCfg) {
        const outerR = r * ringCfg.outerMultiplier;
        const innerR = outerR * 0.44;
        this.saturnRingShadowPlugin.updateRingShadow(
          saturnPos.x,
          saturnPos.y,
          saturnPos.z,
          innerR,
          this.scratchRingNormal.x,
          this.scratchRingNormal.y,
          this.scratchRingNormal.z,
          outerR,
        );
      }
    }

    const launchTransition = this.spacecraftOverlay?.updateForEpoch(
      targetJd,
      this.config.scaleMode,
      this.camera.position,
      jump,
    );
    if (launchTransition) this.focusSpacecraft(launchTransition);
  }

  private syncAdaptiveSensitivities(): void {
    const sens = computeAdaptiveControlSensitivities(this.camera.radius, this.isCoarsePointer);
    this.camera.panningSensibility = sens.panningSensibility;
    this.camera.angularSensibilityX = sens.angularSensibilityX;
    this.camera.angularSensibilityY = sens.angularSensibilityY;
    this.camera.minZ = computeAdaptiveNearClip(this.camera.radius);
  }

  // Move with the subject, damping only the remaining camera offset.
  private followTarget(position: Vector3): void {
    this.currentTarget.subtractInPlace(this.desiredTarget).addInPlace(position);
    this.desiredTarget.copyFrom(position);
  }

  private updateCameraTracking(dtSec: number): void {
    const activeTargetId = this.zoomTargetBodyId ?? this.config.selectedBodyId;
    const dampFly = 1 - Math.exp(-6.8 * dtSec);
    const dampZoom = 1 - Math.exp(-10.5 * dtSec);

    if (this.manuallyPanned) {
      this.currentTarget.copyFrom(this.camera.target);
      this.desiredTarget.copyFrom(this.camera.target);
    } else if (activeTargetId) {
      const entry = this.entries.get(activeTargetId);
      if (entry) {
        entry.orbitRoot.computeWorldMatrix(true);
        this.followTarget(entry.orbitRoot.getAbsolutePosition());
      }
      Vector3.LerpToRef(this.currentTarget, this.desiredTarget, dampFly, this.currentTarget);
      this.camera.setTarget(this.currentTarget);
    } else if (
      this.config.selectedSpacecraftId &&
      this.config.overlays.showSpacecraft &&
      this.spacecraftOverlay?.getProbeWorldPositionInto(
        this.config.selectedSpacecraftId,
        this.scratchSpacecraftWorld,
      )
    ) {
      this.followTarget(this.scratchSpacecraftWorld);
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
    this.apsidesNodesOverlay?.updateForCamera(this.camera.position);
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
                  : body.category === 'comet' ||
                      body.category === 'dwarf_planet' ||
                      body.category === 'asteroid'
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

    // Leave room for the label touch targets.
    const minDx = 76;
    const minDy = 26;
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

    // Project active historic spacecraft DOM callout chips when enabled
    if (this.config.overlays.showSpacecraft && this.spacecraftOverlay) {
      const nextProbeLabels: ProjectedSpacecraftLabel[] = [];
      this.spacecraftOverlay.forEachVisibleProbe((id, worldPos) => {
        this.scratchPos.copyFrom(worldPos);
        this.scratchPos.y += 1.05;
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
        if (inFront && inBounds) {
          nextProbeLabels.push({
            id,
            x: Math.round(this.scratchProj.x),
            y: Math.round(this.scratchProj.y),
            visible: true,
          });
        }
      });

      const prevProbes = this.lastProjectedSpacecraftLabels;
      let probesChanged = nextProbeLabels.length !== prevProbes.length;
      if (!probesChanged) {
        for (let i = 0; i < nextProbeLabels.length; i++) {
          if (
            nextProbeLabels[i].id !== prevProbes[i].id ||
            nextProbeLabels[i].x !== prevProbes[i].x ||
            nextProbeLabels[i].y !== prevProbes[i].y
          ) {
            probesChanged = true;
            break;
          }
        }
      }
      if (probesChanged) {
        this.lastProjectedSpacecraftLabels = nextProbeLabels;
        this.callbacks.onSpacecraftLabelsProject?.(nextProbeLabels);
      }
    } else if (this.lastProjectedSpacecraftLabels.length > 0) {
      this.lastProjectedSpacecraftLabels = [];
      this.callbacks.onSpacecraftLabelsProject?.([]);
    }
  }

  public updateConfig(next: SceneSimulationConfig): void {
    const scaleChanged = next.scaleMode !== this.config.scaleMode;
    const selectedChanged = next.selectedBodyId !== this.config.selectedBodyId;
    const spacecraftChanged = next.selectedSpacecraftId !== this.config.selectedSpacecraftId;
    const prevOverlays = this.config.overlays;
    const showSpacecraftChanged =
      next.overlays.showSpacecraft !== prevOverlays.showSpacecraft;
    // Settle the old rate up to the exact pause, reversal or speed change.
    if (next.isPlaying !== this.config.isPlaying ||
        next.timeDirection !== this.config.timeDirection ||
        next.timeScaleDaysPerSec !== this.config.timeScaleDaysPerSec) {
      this.flushClock();
    }
    this.config = next;

    // Populate markers before framing a probe if selection also enabled the overlay.
    if (showSpacecraftChanged) {
      const jd = elapsedDaysToJulianDate(this.elapsedDays);
      this.spacecraftOverlay?.setVisible(next.overlays.showSpacecraft, jd, next.scaleMode);
      this.spacecraftOverlay?.updateForEpoch(jd, next.scaleMode, this.camera.position);
      this.projectLabelsNow();
    }

    if (scaleChanged) {
      for (const entry of this.entries.values()) {
        entry.targetRadius = getVisualRadius(entry.body, next.scaleMode);
      }
      this.rebuildScaleOverlays();
      this.applyOverlays(next.overlays);
      if (next.selectedBodyId) {
        this.focusBody(next.selectedBodyId);
      } else if (next.selectedSpacecraftId && next.overlays.showSpacecraft) {
        this.focusSpacecraft(next.selectedSpacecraftId);
      } else {
        this.resetCameraView();
      }
    }

    if (selectedChanged) {
      refreshOrbitStyles(this.entries, next.selectedBodyId, this.hoveredBodyId);
      if (next.selectedBodyId) {
        this.focusBody(next.selectedBodyId);
      }
    }

    if (spacecraftChanged) {
      this.spacecraftOverlay?.setSelected(next.selectedSpacecraftId);
      if (next.selectedSpacecraftId && next.overlays.showSpacecraft) {
        this.focusSpacecraft(next.selectedSpacecraftId);
      }
    }

    if (
      !scaleChanged &&
      (selectedChanged || next.overlays.showApsidesNodes !== prevOverlays.showApsidesNodes)
    ) {
      this.refreshApsidesNodesOverlay();
    }

    if (!scaleChanged && next.overlays.showEclipticGrid !== prevOverlays.showEclipticGrid) {
      this.refreshEclipticGridOverlay();
    }

    this.applyOverlays(next.overlays);
  }

  public setHoveredBody(bodyId: string | null): void {
    if (this.hoveredBodyId === bodyId) return;
    this.hoveredBodyId = bodyId;
    refreshOrbitStyles(this.entries, this.config.selectedBodyId, this.hoveredBodyId);
    this.callbacks.onHoverBody?.(bodyId);
  }

  public setMultiTouchActive(active: boolean): void {
    this.multiTouchActive = active;
    this.lastTapMs = 0;
    if (!active) this.lastMultiTouchEndMs = performance.now();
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
      if (entry.binaryOrbitLine) {
        entry.binaryOrbitLine.isVisible = overlays.showOrbits && overlays.showMoons;
      }
      if (entry.axialPoleNode) {
        entry.axialPoleNode.setEnabled(overlays.showAxialPoles && (!isMoon || overlays.showMoons));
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
      if (this.lastProjectedSpacecraftLabels.length > 0) {
        this.lastProjectedSpacecraftLabels = [];
        this.callbacks.onSpacecraftLabelsProject?.([]);
      }
    }
  }

  private hydrateBodyTextures(bodyId: string): void {
    if (this.disposed) return;
    const entry = this.entries.get(bodyId);
    if (!entry || entry.texturesHydrated) return;

    if (isStandardMaterial(entry.material)) {
      const bodyTex = createBodyTexture(this.scene, entry.body, this.textureQuality);
      entry.material.diffuseColor = Color3.White();
      entry.material.diffuseTexture = bodyTex;

      const bumpTex = createBodyBumpTexture(this.scene, entry.body, this.textureQuality);
      if (bumpTex) {
        bumpTex.level = 0.48;
        entry.material.bumpTexture = bumpTex;
      }

      if (entry.body.id === 'earth' && this.earthNightLightsPlugin) {
        const nightTex = createEarthNightLightsTexture(this.scene, this.textureQuality);
        this.earthNightLightsPlugin.setNightTexture(nightTex);
      }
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
    this.manuallyPanned = false;
    this.zoomTargetBodyId = bodyId;
    this.applyCameraLimitsForBody(bodyId);

    entry.orbitRoot.computeWorldMatrix(true);
    const worldPos = entry.orbitRoot.getAbsolutePosition();
    this.desiredTarget.copyFrom(worldPos);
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

  public focusSpacecraft(spacecraftId: SpacecraftId): void {
    this.manuallyPanned = false;
    this.zoomTargetBodyId = null;
    if (!this.spacecraftOverlay || !this.config.overlays.showSpacecraft) return;
    if (
      !this.spacecraftOverlay.getProbeWorldPositionInto(
        spacecraftId,
        this.scratchSpacecraftWorld,
      )
    ) {
      // Keep the pre-launch inspector open but release the now invisible camera target.
      this.resetCameraView();
      return;
    }

    this.camera.lowerRadiusLimit = 1.2;
    this.camera.upperRadiusLimit = this.config.scaleMode === 'proportional' ? 680 : 480;
    this.desiredTarget.copyFrom(this.scratchSpacecraftWorld);
    this.desiredRadius = this.config.scaleMode === 'proportional' ? 14 : 9.5;
    this.desiredBeta = 1.18;
    this.isFlyingTarget = true;
    this.isFlyingRadius = true;
    this.isFlyingBeta = true;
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
    this.manuallyPanned = false;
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

  public setElapsedDays(targetElapsedDays: number): void {
    if (this.disposed || !Number.isFinite(targetElapsedDays)) return;
    this.clock.tick(performance.now(), document.hidden);
    this.elapsedDays = targetElapsedDays;
    this.updateSimulationStep(0, true);
    if (
      this.config.selectedSpacecraftId &&
      this.config.overlays.showSpacecraft &&
      this.spacecraftOverlay?.getProbeWorldPositionInto(
        this.config.selectedSpacecraftId,
        this.scratchSpacecraftWorld,
      )
    ) {
      this.desiredTarget.copyFrom(this.scratchSpacecraftWorld);
      this.isFlyingTarget = true;
    }
    this.scene.render();
    this.projectLabelsNow();
    this.callbacks.onDateUpdate(this.elapsedDays);
  }

  public resetElapsedDays(): void {
    this.moonElapsedDays = 0;
    this.setElapsedDays(getLiveNowElapsedDays());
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
    document.removeEventListener('visibilitychange', this.flushClock);
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
    this.axialPoleOverlay?.dispose();
    this.axialPoleOverlay = null;
    this.apsidesNodesOverlay?.dispose();
    this.apsidesNodesOverlay = null;
    this.eclipticGridOverlay?.dispose();
    this.eclipticGridOverlay = null;
    this.sunShaderHandle?.dispose();
    this.sunShaderHandle = null;
    this.saturnRingShaderHandle?.dispose();
    this.saturnRingShaderHandle = null;
    this.saturnRingShadowPlugin?.dispose();
    this.saturnRingShadowPlugin = null;
    this.earthNightLightsPlugin?.dispose(true);
    this.earthNightLightsPlugin = null;
    for (const tailShader of this.cometTailShaderHandles) {
      tailShader.dispose();
    }
    this.cometTailShaderHandles.length = 0;
    this.spacecraftOverlay?.dispose();
    this.spacecraftOverlay = null;
    this.pickableMap.clear();
    this.entries.clear();
    this.scene.dispose();
    this.engine.dispose();
  }
}
