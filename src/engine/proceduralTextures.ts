import {DynamicTexture} from '@babylonjs/core/Materials/Textures/dynamicTexture';
import type {Scene} from '@babylonjs/core/scene';
import type {CelestialBody} from '../types/astronomy';

interface RGB {
  r: number;
  g: number;
  b: number;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const num = Number.parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(c1: RGB, c2: RGB, t: number): RGB {
  const k = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(lerp(c1.r, c2.r, k)),
    g: Math.round(lerp(c1.g, c2.g, k)),
    b: Math.round(lerp(c1.b, c2.b, k)),
  };
}

/** Fast tileable 2D value noise in X (longitude wraps seamlessly at 0..1) */
function createPeriodicNoise(seed: number, gridW = 32, gridH = 16) {
  const rng = createRng(seed);
  const grid = new Float32Array(gridW * gridH);
  for (let i = 0; i < grid.length; i++) {
    grid[i] = rng();
  }

  const sample = (u: number, v: number, freq: number): number => {
    const gx = ((u * gridW * freq) % gridW + gridW) % gridW;
    const gy = Math.max(0, Math.min(gridH - 1.001, v * (gridH - 1) * freq % (gridH - 1)));
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const x1 = (x0 + 1) % gridW;
    const y1 = Math.min(gridH - 1, y0 + 1);
    const fx = gx - x0;
    const fy = gy - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);

    const n00 = grid[y0 * gridW + x0];
    const n10 = grid[y0 * gridW + x1];
    const n01 = grid[y1 * gridW + x0];
    const n11 = grid[y1 * gridW + x1];
    return lerp(lerp(n00, n10, sx), lerp(n01, n11, sx), sy);
  };

  return (u: number, v: number, octaves = 4): number => {
    let total = 0;
    let amp = 0.5;
    let freq = 1;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      total += sample(u, v, freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return total / norm;
  };
}

const HERO_TEXTURE_IDS = new Set([
  'sun',
  'earth',
  'jupiter',
  'saturn',
  'mars',
  'venus',
  'neptune',
]);

export type TextureQuality = 'software' | 'mobile' | 'desktop';

/**
 * Generates an equirectangular high-craft procedural texture for a celestial body.
 */
export function createBodyTexture(
  scene: Scene,
  body: CelestialBody,
  quality: TextureQuality,
): DynamicTexture {
  const isHero = HERO_TEXTURE_IDS.has(body.id);
  const width =
    quality === 'software' ? 256 : quality === 'mobile' ? (isHero ? 512 : 256) : isHero ? 768 : 512;
  const height =
    quality === 'software' ? 128 : quality === 'mobile' ? (isHero ? 256 : 128) : isHero ? 384 : 256;
  const tex = new DynamicTexture(`tex_${body.id}`, {width, height}, scene, true);
  tex.anisotropicFilteringLevel = quality === 'software' ? 1 : quality === 'mobile' ? 4 : 8;
  const ctx = tex.getContext();
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  const seed = hashSeed(body.id);
  const fbm = createPeriodicNoise(seed, 24, 12);
  const fbmDetail = createPeriodicNoise(seed ^ 0x9e3779b9, 48, 24);
  const base = hexToRgb(body.visual.baseColor);
  const sec = hexToRgb(body.visual.secondaryColor);
  const acc = hexToRgb(body.visual.accentColor);
  const style = body.visual.textureStyle;

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    const lat = (v - 0.5) * Math.PI; // -pi/2 to +pi/2
    const absLat = Math.abs(v - 0.5) * 2; // 0 equator -> 1 pole

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const n1 = fbm(u, v, 4);
      const n2 = fbmDetail(u * 2, v * 2, 3);
      let c: RGB = base;

      if (style === 'sun') {
        const gran = fbmDetail(u * 3 + n1 * 0.15, v * 3 + n2 * 0.12, 4);
        const plasma = n1 * 0.55 + gran * 0.45;
        if (plasma > 0.62) {
          c = lerpRgb(base, acc, (plasma - 0.62) / 0.38);
        } else if (plasma < 0.32) {
          c = lerpRgb(sec, base, plasma / 0.32);
        } else {
          c = lerpRgb(sec, base, 0.35 + plasma * 0.7);
        }
        // Subtle sunspot darkening
        if (n1 < 0.24 && absLat < 0.55) {
          c = lerpRgb({r: 145, g: 52, b: 8}, c, n1 / 0.24);
        }
      } else if (style === 'earth') {
        const continent = fbm(u, v, 5) + (n2 - 0.5) * 0.22;
        if (absLat > 0.82 + (n2 - 0.5) * 0.08) {
          // Polar ice caps
          c = {r: 236, g: 244, b: 252};
        } else if (continent > 0.525) {
          // Landmasses: lush green -> warm desert near tropics -> alpine peak
          const elev = Math.min(1, (continent - 0.525) * 3.8);
          const dryZone = Math.exp(-Math.pow((absLat - 0.28) / 0.16, 2));
          const greenLand = {r: 45, g: 112, b: 72};
          const desertLand = {r: 184, g: 152, b: 96};
          const highland = {r: 122, g: 112, b: 98};
          const biome = lerpRgb(greenLand, desertLand, dryZone * 0.78);
          c = elev > 0.62 ? lerpRgb(biome, highland, (elev - 0.62) / 0.38) : biome;
        } else {
          // Deep oceans with coastal shelf turquoise
          const depth = Math.max(0, (0.525 - continent) / 0.525);
          const shallow = {r: 26, g: 120, b: 168};
          const deep = {r: 10, g: 42, b: 94};
          c = lerpRgb(shallow, deep, Math.pow(depth, 0.65));
        }
      } else if (style === 'jupiter') {
        const warp = (n1 - 0.5) * 0.09 + (n2 - 0.5) * 0.03;
        const bandCoord = v + warp;
        const wave =
          Math.sin(bandCoord * Math.PI * 13) * 0.5 +
          Math.cos(bandCoord * Math.PI * 25) * 0.28 +
          0.5;
        const cream = {r: 236, g: 221, b: 196};
        const ochre = {r: 201, g: 147, b: 98};
        const rust = {r: 156, g: 92, b: 58};
        const polar = {r: 124, g: 132, b: 144};

        c = wave > 0.52 ? lerpRgb(ochre, cream, (wave - 0.52) / 0.48) : lerpRgb(rust, ochre, wave / 0.52);
        if (absLat > 0.72) {
          c = lerpRgb(c, polar, (absLat - 0.72) / 0.28);
        }
        // Iconic Great Red Spot around southern tropical latitude
        const grsDu = ((u - 0.34 + 1.5) % 1) - 0.5;
        const grsDv = v - 0.64;
        const grsDist = Math.hypot(grsDu / 0.085, grsDv / 0.048);
        if (grsDist < 1) {
          const swirl = Math.sin(grsDist * 9 + n2 * 4) * 0.2 + 0.8;
          const spotColor = lerpRgb({r: 176, g: 64, b: 42}, {r: 224, g: 120, b: 82}, grsDist * swirl);
          c = lerpRgb(spotColor, c, Math.pow(grsDist, 2.4));
        }
      } else if (style === 'saturn') {
        const warp = (n1 - 0.5) * 0.035;
        const bWave = Math.sin((v + warp) * Math.PI * 16) * 0.5 + 0.5;
        c = lerpRgb(sec, acc, 0.25 + bWave * 0.62);
        c = lerpRgb(c, base, 0.35);
        if (absLat > 0.78) {
          c = lerpRgb(c, {r: 138, g: 148, b: 142}, (absLat - 0.78) / 0.22);
        }
      } else if (style === 'venus') {
        const swirl = fbm(u + Math.sin(v * Math.PI * 2) * 0.14, v, 4);
        const chevron = Math.sin((v + swirl * 0.18) * Math.PI * 9) * 0.5 + 0.5;
        c = lerpRgb(sec, acc, swirl * 0.6 + chevron * 0.4);
      } else if (style === 'mars') {
        const terrain = n1 * 0.7 + n2 * 0.3;
        c = terrain > 0.5 ? lerpRgb(base, acc, (terrain - 0.5) * 1.6) : lerpRgb(sec, base, terrain * 2);
        // Polar ice caps
        if (absLat > 0.88 + (n2 - 0.5) * 0.05) {
          c = {r: 238, g: 242, b: 246};
        }
        // Subtle Valles Marineris equatorial canyon scar
        const canyonDist = Math.hypot((u - 0.52) / 0.18, (v - 0.54) / 0.025);
        if (canyonDist < 1) {
          c = lerpRgb({r: 86, g: 30, b: 18}, c, canyonDist);
        }
      } else if (style === 'uranus') {
        const band = Math.sin(v * Math.PI * 8 + n1 * 0.4) * 0.5 + 0.5;
        c = lerpRgb(sec, acc, 0.35 + band * 0.35 + absLat * 0.2);
      } else if (style === 'neptune') {
        const warp = (n1 - 0.5) * 0.05;
        const band = Math.sin((v + warp) * Math.PI * 11) * 0.5 + 0.5;
        c = lerpRgb(sec, base, band * 0.85);
        // Bright methane cirrus streaks
        if (n2 > 0.76 && absLat < 0.65) {
          c = lerpRgb(c, acc, (n2 - 0.76) / 0.24 * 0.75);
        }
        // Great Dark Spot echo
        const gds = Math.hypot((u - 0.6) / 0.07, (v - 0.58) / 0.045);
        if (gds < 1) {
          c = lerpRgb({r: 18, g: 36, b: 96}, c, Math.pow(gds, 1.8));
        }
      } else if (style === 'io') {
        const sulfur = n1 * 0.65 + n2 * 0.35;
        c = sulfur > 0.55 ? lerpRgb(base, acc, (sulfur - 0.55) / 0.45) : lerpRgb(sec, base, sulfur / 0.55);
        if (n2 < 0.2) {
          c = lerpRgb({r: 45, g: 30, b: 22}, c, n2 / 0.2);
        }
      } else if (style === 'europa') {
        c = lerpRgb(base, acc, n1 * 0.7 + 0.2);
        // Criss-crossing reddish tectonic ice lineae
        const ridge1 = Math.abs(Math.sin((u * 9 + v * 5 + n1 * 1.4) * Math.PI));
        const ridge2 = Math.abs(Math.sin((u * 6 - v * 8 + n2 * 1.3) * Math.PI));
        if (ridge1 < 0.06 || ridge2 < 0.05) {
          c = lerpRgb(sec, c, 0.28);
        }
      } else if (style === 'titan') {
        const haze = Math.sin((v + n1 * 0.06) * Math.PI * 6) * 0.5 + 0.5;
        c = lerpRgb(sec, acc, 0.3 + haze * 0.5 + n2 * 0.15);
      } else if (style === 'pluto') {
        c = lerpRgb(sec, base, n1 * 0.8 + 0.15);
        // Bright heart-shaped Tombaugh Regio
        const hx = (u - 0.45) / 0.13;
        const hy = (v - 0.48) / 0.16;
        const heartEq = Math.pow(hx * hx + hy * hy - 0.65, 3) - hx * hx * Math.pow(-hy, 3);
        if (heartEq < 0.08 && Math.abs(hx) < 1.2 && Math.abs(hy) < 1.2) {
          c = lerpRgb(acc, c, 0.18);
        }
      } else if (style === 'icy') {
        const ice = n1 * 0.6 + n2 * 0.4;
        c = lerpRgb(sec, acc, 0.25 + ice * 0.75);
        // Subtle cryo-fractures
        const crack = Math.abs(Math.sin((u * 7 + v * 9 + n1 * 1.8) * Math.PI));
        if (crack < 0.045) {
          c = lerpRgb(sec, c, 0.35);
        }
      } else if (style === 'iapetus') {
        // Two-toned dichotomy: dark leading hemisphere (Cassini Regio) vs bright icy trailing hemisphere
        const boundaryWarp = (n1 - 0.5) * 0.16 + (n2 - 0.5) * 0.06;
        const hemiWeight = Math.sin((u + boundaryWarp) * Math.PI * 2);
        const polarIce = absLat > 0.72 + (n2 - 0.5) * 0.08 ? (absLat - 0.72) / 0.28 : 0;
        const brightMix = Math.max(0, Math.min(1, hemiWeight * 3.2 + 0.5 + polarIce * 1.4));
        const darkRegio = lerpRgb(sec, {r: 72, g: 58, b: 48}, n2 * 0.55);
        const brightIce = lerpRgb(base, acc, 0.38 + n1 * 0.52);
        c = lerpRgb(darkRegio, brightIce, brightMix);
        // Iconic 20 km equatorial ridge subtle shading
        if (absLat < 0.055) {
          const ridge = 1 - absLat / 0.055;
          c = lerpRgb(c, acc, ridge * 0.22 * (0.5 + n2 * 0.5));
        }
      } else if (style === 'vesta') {
        // Basaltic differentiated protoplanet with equatorial Divalia Fossae troughs & south-polar Rheasilvia basin
        const terrain = n1 * 0.6 + n2 * 0.4;
        c = terrain > 0.5 ? lerpRgb(base, acc, (terrain - 0.5) * 1.5) : lerpRgb(sec, base, terrain * 2);
        if (absLat < 0.22) {
          const warp = (n1 - 0.5) * 0.022;
          const grooveA = Math.exp(-Math.pow((v - 0.455 + warp) / 0.016, 2));
          const grooveB = Math.exp(-Math.pow((v - 0.515 - warp * 0.7) / 0.018, 2));
          const grooveC = Math.exp(-Math.pow((v - 0.575 + warp * 0.5) / 0.015, 2));
          const grooveMask = Math.min(1, grooveA * 0.85 + grooveB + grooveC * 0.75);
          c = lerpRgb(c, sec, grooveMask * 0.42);
        }
        if (v > 0.74) {
          const basinT = Math.min(1, (v - 0.74) / 0.26);
          c = lerpRgb(c, sec, basinT * 0.45);
          if (v > 0.89) {
            c = lerpRgb(c, acc, (v - 0.89) / 0.11 * 0.8);
          }
        }
      } else if (style === 'red_kbo') {
        const mottling = n1 * 0.6 + n2 * 0.4;
        c = lerpRgb(sec, acc, mottling * 0.85);
        // Subtle brighter neck collar near equator only for Arrokoth contact binary
        if (body.shape === 'contact_binary' && Math.abs(lat) < 0.14) {
          c = lerpRgb(c, acc, 0.45);
        }
      } else if (style === 'comet') {
        const rocky = n1 * 0.55 + n2 * 0.45;
        c = lerpRgb(sec, base, rocky * 0.8);
        if (n2 > 0.78) {
          c = lerpRgb(c, acc, (n2 - 0.78) / 0.22);
        }
      } else {
        // Cratered worlds (Mercury, Moon, Ceres, Phobos, Deimos, Ganymede, Callisto, Charon)
        const baseMix = n1 * 0.65 + n2 * 0.35;
        c = lerpRgb(sec, acc, 0.18 + baseMix * 0.68);
      }

      const idx = (y * width + x) * 4;
      data[idx] = c.r;
      data[idx + 1] = c.g;
      data[idx + 2] = c.b;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Add crisp procedural impact craters on cratered / rocky / dwarf surfaces
  if (
    style === 'cratered' ||
    style === 'mars' ||
    style === 'icy' ||
    style === 'iapetus' ||
    style === 'vesta'
  ) {
    const rng = createRng(seed ^ 0x45d9f3b);
    const craterCount = style === 'cratered' ? 42 : 16;
    for (let i = 0; i < craterCount; i++) {
      const cx = rng() * width;
      const cy = (0.1 + rng() * 0.8) * height;
      const r = (0.012 + Math.pow(rng(), 2.2) * 0.055) * height;

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = style === 'icy' ? 'rgba(255,255,255,0.16)' : 'rgba(20,18,16,0.22)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx - r * 0.12, cy - r * 0.12, r * 0.94, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = Math.max(1, r * 0.14);
      ctx.stroke();
    }

    // Ceres bright Occator salt spots
    if (body.id === 'ceres') {
      ctx.beginPath();
      ctx.arc(width * 0.58, height * 0.42, height * 0.024, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(248,250,252,0.88)';
      ctx.fill();
    }
  }

  tex.update(false);
  return tex;
}

/**
 * Generates Earth's translucent swirling cloud layer texture.
 */
export function createEarthCloudTexture(scene: Scene, quality: TextureQuality): DynamicTexture {
  const width = quality === 'software' ? 256 : quality === 'mobile' ? 384 : 512;
  const height = quality === 'software' ? 128 : quality === 'mobile' ? 192 : 256;
  const tex = new DynamicTexture('tex_earth_clouds', {width, height}, scene, true);
  tex.hasAlpha = true;
  const ctx = tex.getContext();
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  const fbm = createPeriodicNoise(hashSeed('earth_clouds_2026'), 32, 16);

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const n = fbm(u + Math.sin(v * Math.PI * 3) * 0.04, v, 4);
      const alpha = n > 0.54 ? Math.min(220, Math.round(((n - 0.54) / 0.34) * 220)) : 0;
      const idx = (y * width + x) * 4;
      data[idx] = 246;
      data[idx + 1] = 250;
      data[idx + 2] = 255;
      data[idx + 3] = alpha;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  tex.update(false);
  return tex;
}

/**
 * Generates Earth's offline procedural city-lights mask aligned identically with Earth's landmasses
 * (zero lights over oceans, polar caps, or arid high peaks).
 */
export function createEarthNightLightsTexture(
  scene: Scene,
  quality: TextureQuality,
): DynamicTexture {
  const width = quality === 'desktop' ? 512 : 256;
  const height = quality === 'desktop' ? 256 : 128;
  const tex = new DynamicTexture('tex_earth_night_lights', {width, height}, scene, true);
  tex.anisotropicFilteringLevel = quality === 'software' ? 1 : 4;
  const ctx = tex.getContext();
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // Match exact landmass noise seeds & coordinates from createBodyTexture('earth')
  const seed = hashSeed('earth');
  const fbm = createPeriodicNoise(seed, 24, 12);
  const fbmDetail = createPeriodicNoise(seed ^ 0x9e3779b9, 48, 24);
  const cityNoise = createPeriodicNoise(hashSeed('earth_city_lights_2026'), 96, 48);
  const clusterNoise = createPeriodicNoise(hashSeed('earth_urban_hubs'), 48, 24);

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    const absLat = Math.abs(v - 0.5) * 2;

    for (let x = 0; x < width; x++) {
      const u = x / width;
      const idx = (y * width + x) * 4;

      if (absLat > 0.72) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 255;
        continue;
      }

      const n2 = fbmDetail(u * 2, v * 2, 3);
      const continent = fbm(u, v, 5) + (n2 - 0.5) * 0.22;
      if (continent <= 0.526) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 255;
        continue;
      }

      const elev = Math.min(1, (continent - 0.525) * 3.8);
      if (elev >= 0.82) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 255;
        continue;
      }

      const coastalBoost = Math.exp(-Math.pow((continent - 0.545) / 0.045, 2));
      const latWeight = Math.exp(-Math.pow((absLat - 0.34) / 0.24, 2));
      const hub = clusterNoise(u, v, 3);
      const fine = cityNoise(u * 1.5, v * 1.5, 4);
      const score = fine * 0.62 + hub * 0.38 + coastalBoost * 0.22 + latWeight * 0.14;

      let intensity = 0;
      if (score > 0.74) {
        intensity = Math.min(1, (score - 0.74) / 0.28) * 0.95;
      } else if (score > 0.63 && coastalBoost + latWeight * 0.5 > 0.38 && elev < 0.72) {
        intensity = Math.min(1, (score - 0.63) / 0.22) * 0.48;
      }

      if (intensity > 0.01) {
        const core = Math.max(0, Math.min(1, (intensity - 0.45) / 0.55));
        const col = lerpRgb({r: 255, g: 184, b: 84}, {r: 255, g: 236, b: 186}, core);
        data[idx] = Math.round(col.r * intensity);
        data[idx + 1] = Math.round(col.g * intensity);
        data[idx + 2] = Math.round(col.b * intensity);
      } else {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
      }
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  tex.update(false);
  return tex;
}

/**
 * Generates radial planetary ring texture (used for Saturn, Jupiter, Uranus, Neptune, Haumea).
 */
export function createRingTexture(
  scene: Scene,
  id: string,
  primaryHex: string,
  secondaryHex: string,
  baseOpacity: number,
): DynamicTexture {
  const size = 512;
  const tex = new DynamicTexture(`tex_ring_${id}`, {width: size, height: size}, scene, true);
  tex.hasAlpha = true;
  tex.anisotropicFilteringLevel = 8;
  const ctx = tex.getContext();
  const c1 = hexToRgb(primaryHex);
  const c2 = hexToRgb(secondaryHex);
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2;
  const innerR = maxR * 0.44;
  const rng = createRng(hashSeed(`ring_${id}`));

  ctx.clearRect(0, 0, size, size);

  const steps = 220;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const r = lerp(innerR, maxR * 0.98, t);
    let bandAlpha = baseOpacity;

    if (id === 'saturn') {
      // Authentic C-ring (faint inner), B-ring (dense bright), Cassini Division gap, A-ring, Encke gap
      if (t < 0.16) {
        bandAlpha *= 0.24 + t * 2.1;
      } else if (t > 0.56 && t < 0.63) {
        bandAlpha *= 0.04; // Cassini Division
      } else if (t > 0.84 && t < 0.865) {
        bandAlpha *= 0.12; // Encke Gap
      } else {
        bandAlpha *= 0.56 + 0.44 * (Math.sin(t * 58) * 0.5 + 0.5) + rng() * 0.22;
      }
    } else if (id === 'uranus' || id === 'haumea') {
      bandAlpha *= Math.sin(t * 28) > 0.1 ? 0.9 : 0.22;
    } else {
      bandAlpha *= 0.35 + 0.55 * Math.sin(t * Math.PI);
    }

    const col = lerpRgb(c2, c1, 0.32 + 0.68 * (Math.sin(t * 44) * 0.5 + 0.5));
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${col.r},${col.g},${col.b},${Math.max(0, Math.min(1, bandAlpha)).toFixed(3)})`;
    ctx.lineWidth = (maxR - innerR) / steps + 1.1;
    ctx.stroke();
  }

  tex.update(false);
  return tex;
}

/**
 * Generates a soft luminous radial glow texture for the Sun's corona & comet coma.
 */
export function createGlowTexture(
  scene: Scene,
  name: string,
  innerRgba: string,
  midRgba: string,
  outerRgba: string,
): DynamicTexture {
  const size = 256;
  const tex = new DynamicTexture(name, {width: size, height: size}, scene, true);
  tex.hasAlpha = true;
  const ctx = tex.getContext();
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.28, midRgba);
  grad.addColorStop(0.68, outerRgba);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  tex.update(false);
  return tex;
}

/**
 * Generates a soft longitudinal tail-fade texture for Halley's Comet ion & dust tails
 * so the tail fades smoothly from the luminous coma to invisible empty space (no hard cone edge).
 */
export function createCometTailTexture(
  scene: Scene,
  name: string,
  baseRgba: string,
  midRgba: string,
): DynamicTexture {
  const width = 64;
  const height = 256;
  const tex = new DynamicTexture(name, {width, height}, scene, true);
  tex.hasAlpha = true;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, width, height);

  // WebGL flips Y on upload: y=0 maps to V=1 (bottom/coma end of oriented cylinder), y=height to V=0 (far tip)
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(0.11, baseRgba);
  grad.addColorStop(0.35, midRgba);
  grad.addColorStop(0.74, 'rgba(120, 180, 230, 0.04)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  tex.update(false);
  return tex;
}

/**
 * Generates a smooth deep-space obsidian dome with a multi-layered Milky Way galactic band
 * and subtle stochastic micro-dither to eliminate 8-bit gradient banding.
 * Crisp pinpoint stars are rendered separately via GPU ThinInstances with spectral colors.
 */
export function createStarfieldTexture(scene: Scene, quality: TextureQuality): DynamicTexture {
  const width = quality === 'desktop' ? 1024 : 512;
  const height = quality === 'desktop' ? 512 : 256;
  const tex = new DynamicTexture('tex_starfield', {width, height}, scene, true);
  const ctx = tex.getContext();

  // Rich astronomical obsidian canvas
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#04070F');
  bg.addColorStop(0.5, '#060A16');
  bg.addColorStop(1, '#04070F');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle Milky Way oblique galactic plane with cool blue dust + warm core glow
  const rng = createRng(424242);
  for (let i = 0; i < 110; i++) {
    const u = rng();
    const bandY = (0.5 + Math.sin(u * Math.PI * 2 + 0.6) * 0.22 + (rng() - 0.5) * 0.14) * height;
    const x = u * width;
    const rad = (0.05 + rng() * 0.12) * height;
    const g = ctx.createRadialGradient(x, bandY, 0, x, bandY, rad);
    const tone = i % 5;
    if (tone === 0) {
      g.addColorStop(0, 'rgba(64, 122, 212, 0.072)');
    } else if (tone === 1) {
      g.addColorStop(0, 'rgba(136, 164, 224, 0.048)');
    } else if (tone === 2) {
      g.addColorStop(0, 'rgba(196, 152, 114, 0.032)');
    } else {
      g.addColorStop(0, 'rgba(92, 108, 178, 0.04)');
    }
    g.addColorStop(1, 'rgba(5, 8, 17, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, bandY, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Faint dark dust rift down the Milky Way centerline for authentic depth
  for (let i = 0; i < 36; i++) {
    const u = rng();
    const riftY = (0.5 + Math.sin(u * Math.PI * 2 + 0.6) * 0.22 + (rng() - 0.5) * 0.04) * height;
    const x = u * width;
    const rad = (0.025 + rng() * 0.045) * height;
    const g = ctx.createRadialGradient(x, riftY, 0, x, riftY, rad);
    g.addColorStop(0, 'rgba(3, 5, 11, 0.26)');
    g.addColorStop(1, 'rgba(3, 5, 11, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, riftY, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle +/-1.5 LSB stochastic dither eliminates dark-blue 8-bit contour banding
  const imgData = ctx.getImageData(0, 0, width, height);
  const px = imgData.data;
  for (let i = 0; i < px.length; i += 4) {
    const d = (rng() - 0.5) * 3.0;
    px[i] = Math.max(0, Math.min(255, px[i] + d));
    px[i + 1] = Math.max(0, Math.min(255, px[i + 1] + d));
    px[i + 2] = Math.max(0, Math.min(255, px[i + 2] + d));
  }
  ctx.putImageData(imgData, 0, 0);

  tex.update(false);
  return tex;
}

const SOLID_BUMP_STYLES: ReadonlySet<CelestialBody['visual']['textureStyle']> = new Set([
  'cratered',
  'mars',
  'earth',
  'icy',
  'iapetus',
  'vesta',
  'io',
  'europa',
  'pluto',
  'red_kbo',
  'comet',
]);

/**
 * Generates a lightweight procedural tangent-space normal map for rocky, icy,
 * and cratered solid worlds so sunlight reveals genuine surface relief.
 */
export function createBodyBumpTexture(
  scene: Scene,
  body: CelestialBody,
  quality: TextureQuality,
): DynamicTexture | null {
  if (!SOLID_BUMP_STYLES.has(body.visual.textureStyle)) {
    return null;
  }

  const width = quality === 'desktop' ? 256 : 128;
  const height = quality === 'desktop' ? 128 : 64;
  const tex = new DynamicTexture(`bump_${body.id}`, {width, height}, scene, true);
  const ctx = tex.getContext();
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  const seed = hashSeed(`${body.id}_bump`);
  const fbm = createPeriodicNoise(seed, 28, 14);
  const heights = new Float32Array(width * height);

  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    for (let x = 0; x < width; x++) {
      const u = x / width;
      heights[y * width + x] = fbm(u, v, 4);
    }
  }

  const strength = body.visual.textureStyle === 'earth' ? 1.8 : 2.8;

  for (let y = 0; y < height; y++) {
    const ym = Math.max(0, y - 1);
    const yp = Math.min(height - 1, y + 1);
    for (let x = 0; x < width; x++) {
      const xm = (x - 1 + width) % width;
      const xp = (x + 1) % width;

      const dX = (heights[y * width + xp] - heights[y * width + xm]) * strength;
      const dY = (heights[yp * width + x] - heights[ym * width + x]) * strength;

      const nx = -dX;
      const ny = -dY;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);

      const idx = (y * width + x) * 4;
      data[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  tex.update(false);
  return tex;
}

