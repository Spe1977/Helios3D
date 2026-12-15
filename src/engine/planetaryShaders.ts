import {Engine} from '@babylonjs/core/Engines/engine';
import type {AbstractEngine} from '@babylonjs/core/Engines/abstractEngine';
import {Material} from '@babylonjs/core/Materials/material';
import type {MaterialDefines} from '@babylonjs/core/Materials/materialDefines';
import {MaterialPluginBase} from '@babylonjs/core/Materials/materialPluginBase';
import {ShaderLanguage} from '@babylonjs/core/Materials/shaderLanguage';
import {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial';
import type {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial';
import type {BaseTexture} from '@babylonjs/core/Materials/Textures/baseTexture';
import type {DynamicTexture} from '@babylonjs/core/Materials/Textures/dynamicTexture';
import type {UniformBuffer} from '@babylonjs/core/Materials/uniformBuffer';
import {Vector3, Vector4} from '@babylonjs/core/Maths/math.vector';
import type {AbstractMesh} from '@babylonjs/core/Meshes/abstractMesh';
import type {SubMesh} from '@babylonjs/core/Meshes/subMesh';
import type {Scene} from '@babylonjs/core/scene';

export type ShaderQualityProfile = 'high' | 'lite';

export interface SunShaderHandle {
  readonly material: ShaderMaterial;
  readonly setTime: (plasmaTime: number) => void;
  readonly dispose: () => void;
}

export interface SaturnRingShaderHandle {
  readonly material: ShaderMaterial;
  readonly updateShadowParams: (
    cx: number,
    cy: number,
    cz: number,
    planetRadius: number,
    nx: number,
    ny: number,
    nz: number,
  ) => void;
  readonly dispose: () => void;
}

export interface CometTailShaderHandle {
  readonly material: ShaderMaterial;
  readonly setAlpha: (alpha: number) => void;
  readonly dispose: () => void;
}

const SUN_VERTEX_SHADER = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
uniform mat4 world;
uniform mat4 worldViewProjection;
varying vec2 vUV;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main(void) {
  vec4 wp = world * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(world) * normal);
  vUV = uv;
  gl_Position = worldViewProjection * vec4(position, 1.0);
}
`;

const SUN_FRAGMENT_SHADER = `
precision highp float;
uniform vec3 cameraPosition;
uniform float uTime;
uniform float uDetailMode;
uniform sampler2D uBaseTex;
varying vec2 vUV;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

vec3 acesRollOff(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main(void) {
  float phi = vUV.x * 6.2831853;
  float lat = vUV.y * 3.14159265;

  // Periodic domain-warped solar convection layers (zero UV seam at longitude 0/1)
  vec2 flowA = vec2(
    sin(phi * 2.0 + uTime * 0.28) * 0.011 + uTime * 0.014,
    cos(lat * 6.0 - uTime * 0.24) * 0.009
  );
  vec2 flowB = vec2(
    cos(phi * 3.0 - uTime * 0.35) * 0.009 - uTime * 0.011,
    sin(lat * 9.0 + uTime * 0.31) * 0.008
  );

  vec2 uvA = vec2(fract(vUV.x + flowA.x), clamp(vUV.y + flowA.y, 0.002, 0.998));
  vec2 uvB = vec2(fract(vUV.x + flowB.x), clamp(vUV.y + flowB.y, 0.002, 0.998));
  vec3 plasma = mix(texture2D(uBaseTex, uvA).rgb, texture2D(uBaseTex, uvB).rgb, 0.5);

  if (uDetailMode > 0.5) {
    vec2 flowC = vec2(
      sin(phi * 5.0 - uTime * 0.48) * 0.006 + uTime * 0.007,
      cos(lat * 14.0 + uTime * 0.42) * 0.005
    );
    vec2 uvC = vec2(fract(vUV.x + flowC.x), clamp(vUV.y + flowC.y, 0.002, 0.998));
    vec3 texC = texture2D(uBaseTex, uvC).rgb;
    plasma = mix(plasma, texC, 0.32);

    // Fine convective photosphere granulation cells strictly periodic in longitude
    float g1 = sin(phi * 16.0 + sin(lat * 14.0 + uTime * 1.05) * 1.4 + uTime * 0.65);
    float g2 = cos(lat * 26.0 + cos(phi * 11.0 - uTime * 0.85) * 1.2 - uTime * 0.58);
    float cell = 0.5 + 0.5 * g1 * g2;
    vec3 cellTint = mix(vec3(0.86, 0.62, 0.36), vec3(1.18, 1.08, 0.92), cell);
    plasma *= mix(vec3(1.0), cellTint, 0.28);
  }

  // Eddington quadratic limb darkening: bright golden-white core -> deep amber-orange limb
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float mu = clamp(abs(dot(N, V)), 0.0, 1.0);
  float oneMinusMu = 1.0 - mu;
  float limb = 1.0 - 0.42 * oneMinusMu - 0.22 * oneMinusMu * oneMinusMu;
  float chromoRim = pow(oneMinusMu, 2.5);

  vec3 photosphere = plasma * limb * 1.38 + vec3(1.0, 0.42, 0.08) * chromoRim * 0.34;
  gl_FragColor = vec4(acesRollOff(photosphere), 1.0);
}
`;

const SATURN_RING_VERTEX_SHADER = `
precision highp float;
attribute vec3 position;
attribute vec2 uv;
uniform mat4 world;
uniform mat4 worldViewProjection;
varying vec2 vUV;
varying vec3 vWorldPos;

void main(void) {
  vec4 wp = world * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vUV = uv;
  gl_Position = worldViewProjection * vec4(position, 1.0);
}
`;

const SATURN_RING_FRAGMENT_SHADER = `
precision highp float;
uniform sampler2D uRingTex;
uniform vec4 uPlanetCenterRadius;
uniform vec3 uRingNormal;
varying vec2 vUV;
varying vec3 vWorldPos;

vec3 acesRollOff(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main(void) {
  vec4 tex = texture2D(uRingTex, vUV);
  if (tex.a < 0.015) {
    discard;
  }

  // Sun is at world origin (0, 0, 0)
  vec3 toSun = normalize(-vWorldPos);
  vec3 oc = vWorldPos - uPlanetCenterRadius.xyz;
  float planetR = max(0.001, uPlanetCenterRadius.w);
  float tClosest = -dot(oc, toSun);

  float shadow = 1.0;
  if (tClosest > 0.0) {
    float dPerp = length(oc + tClosest * toSun);
    float penumbra = 0.045 * planetR;
    shadow = smoothstep(planetR - penumbra, planetR + penumbra, dPerp);
  }

  float sunGrazing = abs(dot(normalize(uRingNormal), toSun));
  float litGain = 0.92 + 0.24 * smoothstep(0.0, 0.5, sunGrazing);
  vec3 shaded = tex.rgb * litGain * mix(0.08, 1.0, shadow);

  gl_FragColor = vec4(acesRollOff(shaded), tex.a);
}
`;

const COMET_TAIL_VERTEX_SHADER = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
uniform mat4 world;
uniform mat4 worldViewProjection;
varying vec2 vUV;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main(void) {
  vec4 wp = world * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(world) * normal);
  vUV = uv;
  gl_Position = worldViewProjection * vec4(position, 1.0);
}
`;

const COMET_TAIL_FRAGMENT_SHADER = `
precision highp float;
uniform vec3 cameraPosition;
uniform sampler2D uTailTex;
uniform float uAlpha;
varying vec2 vUV;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main(void) {
  vec4 tex = texture2D(uTailTex, vUV);
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float edgeFade = pow(clamp(abs(dot(N, V)), 0.0, 1.0), 1.65);
  float strength = edgeFade * uAlpha;
  gl_FragColor = vec4(tex.rgb * strength, tex.a * strength);
}
`;

/**
 * Creates an animated photosphere GLSL shader material for the Sun with convection plasma flow
 * and quadratic limb darkening, adapting detail to desktop vs. mobile/software WebGL.
 */
export function createSunShaderMaterial(
  scene: Scene,
  sunTex: DynamicTexture,
  profile: ShaderQualityProfile,
): SunShaderHandle {
  // Ensure longitude wraps seamlessly across u=0/1 without clamping streaks
  sunTex.wrapU = 1;
  sunTex.wrapV = 0;

  const material = new ShaderMaterial(
    'shader_sun_plasma',
    scene,
    {
      vertexSource: SUN_VERTEX_SHADER,
      fragmentSource: SUN_FRAGMENT_SHADER,
    },
    {
      attributes: ['position', 'normal', 'uv'],
      uniforms: ['world', 'worldViewProjection', 'cameraPosition', 'uTime', 'uDetailMode'],
      samplers: ['uBaseTex'],
      uniformBuffers: [],
      defines: [],
      needAlphaBlending: false,
      needAlphaTesting: false,
      useClipPlane: null,
    },
  );
  material.setTexture('uBaseTex', sunTex);
  material.setFloat('uTime', 0);
  material.setFloat('uDetailMode', profile === 'high' ? 1 : 0);

  return {
    material,
    setTime: (plasmaTime: number) => {
      material.setFloat('uTime', plasmaTime);
    },
    dispose: () => {
      sunTex.dispose();
      material.dispose(true, false);
    },
  };
}

/**
 * Creates a GLSL shader material for Saturn's rings casting an analytical spherical planet shadow
 * onto the anti-solar side of the ring disc with zero per-frame allocations.
 */
export function createSaturnRingShaderMaterial(
  scene: Scene,
  ringTex: DynamicTexture,
): SaturnRingShaderHandle {
  const material = new ShaderMaterial(
    'shader_saturn_ring_shadow',
    scene,
    {
      vertexSource: SATURN_RING_VERTEX_SHADER,
      fragmentSource: SATURN_RING_FRAGMENT_SHADER,
    },
    {
      attributes: ['position', 'uv'],
      uniforms: ['world', 'worldViewProjection', 'uPlanetCenterRadius', 'uRingNormal'],
      samplers: ['uRingTex'],
      uniformBuffers: [],
      defines: [],
      needAlphaBlending: true,
      needAlphaTesting: false,
      useClipPlane: null,
    },
  );
  material.backFaceCulling = false;
  material.alphaMode = Engine.ALPHA_COMBINE;
  material.setTexture('uRingTex', ringTex);

  const planetCenterRadius = new Vector4(0, 0, 0, 2.65);
  const ringNormal = new Vector3(0, 1, 0);
  material.setVector4('uPlanetCenterRadius', planetCenterRadius);
  material.setVector3('uRingNormal', ringNormal);

  return {
    material,
    updateShadowParams: (
      cx: number,
      cy: number,
      cz: number,
      planetRadius: number,
      nx: number,
      ny: number,
      nz: number,
    ) => {
      planetCenterRadius.set(cx, cy, cz, planetRadius);
      ringNormal.set(nx, ny, nz);
    },
    dispose: () => {
      ringTex.dispose();
      material.dispose(true, false);
    },
  };
}

/**
 * Creates an additive comet tail shader material with view-normal edge feathering so
 * close-up lateral views of Halley and 67P fade softly without hard cone silhouettes.
 */
export function createCometTailShaderMaterial(
  scene: Scene,
  name: string,
  tailTex: DynamicTexture,
): CometTailShaderHandle {
  const material = new ShaderMaterial(
    name,
    scene,
    {
      vertexSource: COMET_TAIL_VERTEX_SHADER,
      fragmentSource: COMET_TAIL_FRAGMENT_SHADER,
    },
    {
      attributes: ['position', 'normal', 'uv'],
      uniforms: ['world', 'worldViewProjection', 'cameraPosition', 'uAlpha'],
      samplers: ['uTailTex'],
      uniformBuffers: [],
      defines: [],
      needAlphaBlending: true,
      needAlphaTesting: false,
      useClipPlane: null,
    },
  );
  material.backFaceCulling = false;
  material.alphaMode = Engine.ALPHA_ADD;
  material.disableDepthWrite = true;
  material.setTexture('uTailTex', tailTex);
  material.setFloat('uAlpha', 1.0);

  return {
    material,
    setAlpha: (alpha: number) => {
      material.setFloat('uAlpha', alpha);
    },
    dispose: () => {
      tailTex.dispose();
      material.dispose(true, false);
    },
  };
}

/**
 * Babylon.js StandardMaterial plugin projecting Saturn's tilted ring shadow (including
 * C/B/A ring optical density, Cassini Division, and Encke gap) onto Saturn's lit hemisphere.
 */
export class SaturnRingShadowPlugin extends MaterialPluginBase {
  private centerX = 0;
  private centerY = 0;
  private centerZ = 0;
  private ringInnerRadius = 2.65 * 2.38 * 0.44;
  private normalX = 0;
  private normalY = 1;
  private normalZ = 0;
  private ringOuterRadius = 2.65 * 2.38;

  constructor(material: StandardMaterial) {
    super(material, 'SaturnRingShadow', 200, {SATURN_RING_SHADOW: true}, true, false);
    this.registerForExtraEvents = true;
    this._enable(true);
  }

  public updateRingShadow(
    cx: number,
    cy: number,
    cz: number,
    ringInnerRadius: number,
    nx: number,
    ny: number,
    nz: number,
    ringOuterRadius: number,
  ): void {
    this.centerX = cx;
    this.centerY = cy;
    this.centerZ = cz;
    this.ringInnerRadius = ringInnerRadius;
    this.normalX = nx;
    this.normalY = ny;
    this.normalZ = nz;
    this.ringOuterRadius = ringOuterRadius;
  }

  public override getClassName(): string {
    return 'SaturnRingShadowPlugin';
  }

  public override isCompatible(shaderLanguage: ShaderLanguage): boolean {
    return shaderLanguage === ShaderLanguage.GLSL;
  }

  public override prepareDefines(
    defines: MaterialDefines,
    _scene: Scene,
    _mesh: AbstractMesh,
  ): void {
    (defines as unknown as Record<string, boolean>)['SATURN_RING_SHADOW'] = true;
  }

  public override getUniforms(): {
    ubo: Array<{name: string; size: number; type: string}>;
    fragment: string;
  } {
    return {
      ubo: [
        {name: 'uSaturnRingCenterInner', size: 4, type: 'vec4'},
        {name: 'uSaturnRingNormalOuter', size: 4, type: 'vec4'},
      ],
      fragment:
        'uniform vec4 uSaturnRingCenterInner;\nuniform vec4 uSaturnRingNormalOuter;',
    };
  }

  public override hardBindForSubMesh(
    uniformBuffer: UniformBuffer,
    _scene: Scene,
    _engine: AbstractEngine,
    _subMesh: SubMesh,
  ): void {
    uniformBuffer.updateFloat4(
      'uSaturnRingCenterInner',
      this.centerX,
      this.centerY,
      this.centerZ,
      this.ringInnerRadius,
    );
    uniformBuffer.updateFloat4(
      'uSaturnRingNormalOuter',
      this.normalX,
      this.normalY,
      this.normalZ,
      this.ringOuterRadius,
    );
  }

  public override getCustomCode(shaderType: string): {
    [pointName: string]: string;
  } | null {
    if (shaderType !== 'fragment') {
      return null;
    }
    return {
      CUSTOM_FRAGMENT_BEFORE_FOG: `
#ifdef SATURN_RING_SHADOW
  vec3 satToSun = normalize(-vPositionW);
  #ifdef NORMAL
  vec3 satGeoN = normalize(vNormalW);
  #else
  vec3 satGeoN = normalW;
  #endif
  float satSunLit = smoothstep(-0.04, 0.14, dot(satGeoN, satToSun));
  if (satSunLit > 0.001) {
    vec3 satRn = normalize(uSaturnRingNormalOuter.xyz);
    float satDenom = dot(satToSun, satRn);
    if (abs(satDenom) > 0.0001) {
      vec3 satRel = vPositionW - uSaturnRingCenterInner.xyz;
      float satTHit = -dot(satRel, satRn) / satDenom;
      if (satTHit > 0.0) {
        float satRHit = length(satRel + satTHit * satToSun);
        float satRInner = uSaturnRingCenterInner.w;
        float satROuter = uSaturnRingNormalOuter.w * 0.98;
        float satU = (satRHit - satRInner) / max(0.0001, satROuter - satRInner);
        if (satU >= 0.0 && satU <= 1.0) {
          float satBRing = smoothstep(0.14, 0.20, satU);
          float satARing = smoothstep(0.61, 0.65, satU);
          float satDensity = mix(0.22, 0.78, satBRing);
          satDensity = mix(satDensity, 0.56, satARing);
          float satCassini = smoothstep(0.555, 0.575, satU) * (1.0 - smoothstep(0.615, 0.635, satU));
          satDensity *= (1.0 - 0.90 * satCassini);
          float satEncke = smoothstep(0.835, 0.846, satU) * (1.0 - smoothstep(0.858, 0.870, satU));
          satDensity *= (1.0 - 0.55 * satEncke);
          float satEdge = smoothstep(0.0, 0.04, satU) * (1.0 - smoothstep(0.96, 1.0, satU));
          float satRingTrans = mix(0.22, 1.0, 1.0 - satDensity * satEdge * satSunLit);
          color.rgb *= satRingTrans;
        }
      }
    }
  }
#endif
`,
    };
  }
}

/**
 * Babylon.js StandardMaterial plugin illuminating procedural offline Earth city lights
 * exclusively on Earth's night hemisphere beyond the solar terminator.
 */
export class EarthNightLightsPlugin extends MaterialPluginBase {
  private nightTexture: DynamicTexture | null = null;

  constructor(material: StandardMaterial) {
    super(material, 'EarthNightLights', 200, {EARTH_NIGHT_LIGHTS: false}, true, true);
  }

  public setNightTexture(texture: DynamicTexture): void {
    if (this.nightTexture && this.nightTexture !== texture) {
      this.nightTexture.dispose();
    }
    this.nightTexture = texture;
    this.markAllDefinesAsDirty();
  }

  public override getClassName(): string {
    return 'EarthNightLightsPlugin';
  }

  public override isCompatible(shaderLanguage: ShaderLanguage): boolean {
    return shaderLanguage === ShaderLanguage.GLSL;
  }

  public override prepareDefines(
    defines: MaterialDefines,
    _scene: Scene,
    _mesh: AbstractMesh,
  ): void {
    (defines as unknown as Record<string, boolean>)['EARTH_NIGHT_LIGHTS'] =
      this.nightTexture !== null;
  }

  public override getSamplers(samplers: string[]): void {
    samplers.push('earthNightSampler');
  }

  public override hasTexture(texture: BaseTexture): boolean {
    return this.nightTexture === texture;
  }

  public override getActiveTextures(activeTextures: BaseTexture[]): void {
    if (this.nightTexture) {
      activeTextures.push(this.nightTexture);
    }
  }

  public override bindForSubMesh(
    _uniformBuffer: UniformBuffer,
    _scene: Scene,
    _engine: AbstractEngine,
    subMesh: SubMesh,
  ): void {
    if (this.nightTexture && subMesh.effect) {
      subMesh.effect.setTexture('earthNightSampler', this.nightTexture);
    }
  }

  public override dispose(forceDisposeTextures?: boolean): void {
    if (forceDisposeTextures && this.nightTexture) {
      this.nightTexture.dispose();
    }
    this.nightTexture = null;
    super.dispose(forceDisposeTextures);
  }

  public override getCustomCode(shaderType: string): {
    [pointName: string]: string;
  } | null {
    if (shaderType !== 'fragment') {
      return null;
    }
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: `
#if defined(EARTH_NIGHT_LIGHTS) && defined(DIFFUSE)
uniform sampler2D earthNightSampler;
#endif
`,
      CUSTOM_FRAGMENT_BEFORE_FOG: `
#if defined(EARTH_NIGHT_LIGHTS) && defined(DIFFUSE)
  vec3 earthToSun = normalize(-vPositionW);
  #ifdef NORMAL
  vec3 earthGeoN = normalize(vNormalW);
  #else
  vec3 earthGeoN = normalW;
  #endif
  float earthNightMask = 1.0 - smoothstep(-0.18, 0.08, dot(earthGeoN, earthToSun));
  if (earthNightMask > 0.002) {
    vec3 earthCityGlow = texture2D(earthNightSampler, vDiffuseUV + uvOffset).rgb;
    color.rgb += earthCityGlow * earthNightMask * 1.32;
  }
#endif
`,
    };
  }
}

export function isStandardMaterial(
  mat: Material | null | undefined,
): mat is StandardMaterial {
  return Boolean(mat && mat.getClassName() === 'StandardMaterial');
}
