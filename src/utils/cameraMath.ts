import type {CelestialBody, ProjectedLabel, ScaleMode} from '../types/astronomy';
import {getVisualRadius} from './astronomyMath';

export interface CameraZoomLimits {
  readonly lowerRadiusLimit: number;
  readonly upperRadiusLimit: number;
}

export interface CameraFocusFrame {
  readonly desiredRadius: number;
  readonly desiredBeta: number;
  readonly desiredAlpha: number | null;
}

export interface ScreenBodyCandidate {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly screenRadiusPx: number;
  readonly depth: number;
  readonly isMoon?: boolean;
  readonly parentId?: string | null;
}

export interface ZoomTargetResolutionInput {
  readonly selectedBodyId: string | null;
  readonly currentZoomTargetId: string | null;
  readonly hoveredBodyId: string | null;
  readonly isZoomingIn: boolean;
  readonly currentCameraRadius: number;
  readonly overviewReleaseRadius: number;
  readonly isChildMoonOfSelected?: boolean;
}

export interface ZoomTargetResolution {
  readonly nextZoomTargetId: string | null;
  readonly activeTargetBodyId: string | null;
  readonly targetChanged: boolean;
}

/**
 * Computes safe min/max orbit camera zoom distances adapted to the active body's
 * visual radius so tiny moons/KBOs can be inspected up close while giant worlds
 * (Sun, Jupiter, Saturn) never clip the camera inside their surface.
 */
export function computeCameraLimits(
  body: CelestialBody | null,
  scaleMode: ScaleMode,
): CameraZoomLimits {
  const upperRadiusLimit = scaleMode === 'proportional' ? 680 : 480;

  if (!body) {
    return {
      lowerRadiusLimit: scaleMode === 'proportional' ? 1.4 : 0.9,
      upperRadiusLimit,
    };
  }

  const r = getVisualRadius(body, scaleMode);
  const shapeFactor = body.shapeScale
    ? Math.max(body.shapeScale[0], body.shapeScale[1], body.shapeScale[2])
    : body.shape === 'contact_binary'
      ? 1.5
      : 1;
  const effectiveRadius = r * shapeFactor;

  const lowerRadiusLimit = Math.max(0.28, effectiveRadius * 1.45);
  return {
    lowerRadiusLimit,
    upperRadiusLimit: Math.max(upperRadiusLimit, lowerRadiusLimit * 6),
  };
}

/**
 * Computes ideal fly-to framing (radius, elevation beta, sunlit 3/4 alpha)
 * for any celestial body in either scale mode.
 */
export function computeFocusFrame(
  body: CelestialBody,
  worldPos: {readonly x: number; readonly y: number; readonly z: number},
  scaleMode: ScaleMode,
): CameraFocusFrame {
  const r = getVisualRadius(body, scaleMode);
  const limits = computeCameraLimits(body, scaleMode);

  const ringBoost =
    body.hasRings && body.ringConfig
      ? Math.max(1, body.ringConfig.outerMultiplier * 0.9)
      : 1;
  const shapeBoost = body.shape === 'contact_binary' ? 1.45 : 1;

  const baseDist = Math.max(
    limits.lowerRadiusLimit * 1.85,
    r * 3.8 * ringBoost * shapeBoost,
  );
  const desiredRadius = Math.min(limits.upperRadiusLimit * 0.65, baseDist);
  const desiredBeta = body.hasRings ? 1.14 : 1.24;

  // Frame the sunlit three-quarter day side facing toward the Sun at origin
  const distSq = worldPos.x * worldPos.x + worldPos.z * worldPos.z;
  const desiredAlpha =
    body.category !== 'star' && distSq > 0.1
      ? Math.atan2(-worldPos.z, -worldPos.x) + 0.55
      : null;

  return {
    desiredRadius,
    desiredBeta,
    desiredAlpha,
  };
}

/**
 * Finds the best celestial body under or near a CSS pixel cursor/tap coordinate.
 * Uses pure CSS-space distances (100% invariant to Retina DPR / hardwareScalingLevel).
 * - In overview (`ignoreDistantMoons = true`), tiny background moons never steal focus from planets.
 * - When zoomed near a planet or clicking a moon of `preferredParentId`, child moons are
 *   prioritized and easy to tap even on smartphone touchscreens.
 */
export function pickNearestBodyToCursor(
  candidates: readonly ScreenBodyCandidate[],
  cursorX: number,
  cursorY: number,
  minHitPx = 42,
  ignoreDistantMoons = false,
  preferredParentId: string | null = null,
): string | null {
  let bestId: string | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const c of candidates) {
    const isPreferredMoon = Boolean(
      c.isMoon && preferredParentId && c.parentId === preferredParentId,
    );
    if (ignoreDistantMoons && c.isMoon && !isPreferredMoon) {
      continue;
    }

    const dx = c.x - cursorX;
    const dy = c.y - cursorY;
    const dist = Math.hypot(dx, dy);
    const hitRadius = Math.max(
      isPreferredMoon ? Math.max(minHitPx, 46) : minHitPx,
      c.screenRadiusPx + (isPreferredMoon ? 26 : 20),
    );

    if (dist <= hitRadius) {
      // If user is inspecting a planet and clicks/hovers one of its moons, favor the moon
      // when cursor is directly near the moon's center rather than the host planet's center
      const moonAdjustment = isPreferredMoon ? -8 : c.isMoon ? 6 : 0;
      const score = dist + c.depth * 4 + moonAdjustment;
      if (score < bestScore) {
        bestScore = score;
        bestId = c.id;
      }
    }
  }

  return bestId;
}

/**
 * Resolves which celestial body the camera should zoom toward on wheel / pinch input:
 * - If zooming IN over any body when no body is selected, OR over a child moon of the
 *   currently selected planet, OR when zoomed far out from the previously selected body,
 *   lock zoom cleanly onto that hovered body.
 * - If zoomed close on a selected body, stay locked on that body.
 * - If zooming far OUT in overview mode, smoothly release back to Solar System center.
 */
export function resolveZoomTarget(
  input: ZoomTargetResolutionInput,
): ZoomTargetResolution {
  const canSwitchFromSelected =
    !input.selectedBodyId ||
    Boolean(input.isChildMoonOfSelected) ||
    (input.hoveredBodyId !== input.selectedBodyId && input.currentCameraRadius >= 45);

  if (input.isZoomingIn && input.hoveredBodyId && canSwitchFromSelected) {
    const changed = input.currentZoomTargetId !== input.hoveredBodyId;
    return {
      nextZoomTargetId: input.hoveredBodyId,
      activeTargetBodyId: input.hoveredBodyId,
      targetChanged: changed,
    };
  }

  if (input.selectedBodyId) {
    const active = input.currentZoomTargetId ?? input.selectedBodyId;
    return {
      nextZoomTargetId: active,
      activeTargetBodyId: active,
      targetChanged: input.currentZoomTargetId !== active,
    };
  }

  if (
    !input.isZoomingIn &&
    input.currentZoomTargetId !== null &&
    input.currentCameraRadius >= input.overviewReleaseRadius
  ) {
    return {
      nextZoomTargetId: null,
      activeTargetBodyId: null,
      targetChanged: true,
    };
  }

  return {
    nextZoomTargetId: input.currentZoomTargetId,
    activeTargetBodyId: input.currentZoomTargetId,
    targetChanged: false,
  };
}

/**
 * Computes the next camera radius after a discrete zoom step (+/- button or keyboard)
 * strictly clamped within the active body's dynamic zoom limits.
 */
export function applyZoomStep(
  currentRadius: number,
  direction: 'in' | 'out',
  limits: CameraZoomLimits,
  stepFactor = 0.22,
): number {
  const safeCurrent =
    Number.isFinite(currentRadius) && currentRadius > 0
      ? currentRadius
      : limits.lowerRadiusLimit;
  const multiplier = direction === 'in' ? 1 - stepFactor : 1 / (1 - stepFactor);
  const next = safeCurrent * multiplier;
  return Math.max(limits.lowerRadiusLimit, Math.min(limits.upperRadiusLimit, next));
}

/**
 * Normalizes mouse wheel / trackpad / ctrl-pinch WheelEvent deltas across browsers
 * (pixel, line, and page modes) into a smooth multiplicative radius step.
 * Automatically boosts sensitivity for trackpad pinch gestures (`isPinchWheel = true`).
 */
export function computeWheelZoomRadius(
  currentRadius: number,
  deltaY: number,
  deltaMode: number,
  limits: CameraZoomLimits,
  isPinchWheel = false,
): number {
  if (!Number.isFinite(deltaY) || deltaY === 0) {
    return Math.max(limits.lowerRadiusLimit, Math.min(limits.upperRadiusLimit, currentRadius));
  }
  const safeCurrent =
    Number.isFinite(currentRadius) && currentRadius > 0
      ? currentRadius
      : limits.lowerRadiusLimit;

  // Normalize line (deltaMode=1) and page (deltaMode=2) scrolls to pixel scale
  const pixelDelta =
    deltaMode === 1 ? deltaY * 32 : deltaMode === 2 ? deltaY * 240 : deltaY;
  // Boost trackpad ctrl-pinch (browsers emit tiny deltaY like -4..-12) so pinch feels crisp
  const scaledDelta = isPinchWheel ? pixelDelta * 3.4 : pixelDelta;
  const clamped = Math.max(-280, Math.min(280, scaledDelta));
  const zoomScale = Math.exp(clamped * 0.00175);
  const next = safeCurrent * zoomScale;

  return Math.max(limits.lowerRadiusLimit, Math.min(limits.upperRadiusLimit, next));
}

/**
 * Computes native 1:1 multiplicative radius scaling for 2-finger mobile touch pinch gestures.
 * `scaleRatio` = previousFingerDistance / currentFingerDistance (<1 zooms IN, >1 zooms OUT).
 */
export function computePinchZoomRadius(
  currentRadius: number,
  scaleRatio: number,
  limits: CameraZoomLimits,
): number {
  const safeCurrent =
    Number.isFinite(currentRadius) && currentRadius > 0
      ? currentRadius
      : limits.lowerRadiusLimit;
  if (!Number.isFinite(scaleRatio) || scaleRatio <= 0) {
    return Math.max(limits.lowerRadiusLimit, Math.min(limits.upperRadiusLimit, safeCurrent));
  }
  // Clamp per-frame ratio to prevent wild jumps on noisy touch digits
  const safeRatio = Math.max(0.72, Math.min(1.38, scaleRatio));
  const next = safeCurrent * safeRatio;
  return Math.max(limits.lowerRadiusLimit, Math.min(limits.upperRadiusLimit, next));
}

/**
 * Accelerates the initial approach smoothly when locking zoom onto a distant celestial body
 * from Solar System overview, so users glide close in 3–5 wheel ticks instead of 15+.
 */
export function computeAdaptiveLockApproachRadius(
  currentRadius: number,
  focusDesiredRadius: number,
  wheelNextRadius: number,
  limits: CameraZoomLimits,
): number {
  const approachTarget = Math.max(limits.lowerRadiusLimit, focusDesiredRadius * 1.45);
  if (currentRadius > approachTarget * 2.2) {
    const blended = Math.min(wheelNextRadius, currentRadius * 0.72);
    return Math.max(limits.lowerRadiusLimit, Math.min(limits.upperRadiusLimit, blended));
  }
  return Math.max(limits.lowerRadiusLimit, Math.min(limits.upperRadiusLimit, wheelNextRadius));
}

/**
 * Intersects a 3D pointer ray with the ecliptic plane (y = 0) and clamps
 * within maxRadius so zooming into empty space shifts smoothly toward the cursor.
 */
export function intersectRayEclipticPlane(
  origin: {readonly x: number; readonly y: number; readonly z: number},
  direction: {readonly x: number; readonly y: number; readonly z: number},
  maxRadius: number,
): {x: number; y: number; z: number} | null {
  if (Math.abs(direction.y) < 0.02) {
    return null;
  }
  const t = -origin.y / direction.y;
  if (!Number.isFinite(t) || t <= 0 || t > 1200) {
    return null;
  }
  const hitX = origin.x + direction.x * t;
  const hitZ = origin.z + direction.z * t;
  const dist = Math.hypot(hitX, hitZ);
  const scale = dist > maxRadius && dist > 0 ? maxRadius / dist : 1;
  return {
    x: hitX * scale,
    y: 0,
    z: hitZ * scale,
  };
}

export interface PrioritizedLabelCandidate {
  readonly priority: number;
  readonly label: ProjectedLabel;
}

/**
 * De-overlaps screen-space labels keeping highest-priority bodies first
 * (selected body > Sun > giant planets > rocky planets > dwarfs/comets > moons).
 */
export function deOverlapProjectedLabels(
  candidates: readonly PrioritizedLabelCandidate[],
  minDx = 64,
  minDy = 22,
): ProjectedLabel[] {
  const sorted = [...candidates].sort((a, b) => b.priority - a.priority);
  const placed: ProjectedLabel[] = [];
  for (const item of sorted) {
    const collides = placed.some(
      (p) =>
        Math.abs(p.x - item.label.x) < minDx &&
        Math.abs(p.y - item.label.y) < minDy,
    );
    if (!collides) {
      placed.push(item.label);
    }
  }
  return placed;
}

export interface AdaptiveControlSensitivities {
  readonly panningSensibility: number;
  readonly angularSensibilityX: number;
  readonly angularSensibilityY: number;
}

/**
 * Computes distance-adaptive Babylon ArcRotateCamera sensibilities so panning
 * and rotating feel equally precise whether inspecting tiny Phobos (r ~ 1.2)
 * or surveying the outer Kuiper Belt (r ~ 320).
 */
export function computeAdaptiveControlSensitivities(
  cameraRadius: number,
  isCoarsePointer = false,
): AdaptiveControlSensitivities {
  const safeR = Number.isFinite(cameraRadius) && cameraRadius > 0.2 ? cameraRadius : 40;
  // Smaller panningSensibility = faster world-space pan per pixel; scale inversely with radius
  const rawPan = 4400 / Math.max(2.2, safeR);
  const panningSensibility = Math.max(18, Math.min(2400, rawPan));

  // Gentle precision tightening when very close to a body, comfortable swipe speed on touch
  const touchMultiplier = isCoarsePointer ? 0.78 : 1.0;
  const closeFactor = safeR < 10 ? 1.18 : 1.0;
  const angularBase = 920 * touchMultiplier * closeFactor;

  return {
    panningSensibility: Number(panningSensibility.toFixed(2)),
    angularSensibilityX: Number(angularBase.toFixed(1)),
    angularSensibilityY: Number((angularBase * 1.08).toFixed(1)),
  };
}

/**
 * Prevents accidental tap-selection right after releasing a 2-finger pinch gesture
 * when one finger lifts slightly before the other.
 */
export function isMultiTouchTapSuppressed(
  nowMs: number,
  lastMultiTouchEndMs: number,
  cooldownMs = 260,
): boolean {
  if (!Number.isFinite(nowMs) || !Number.isFinite(lastMultiTouchEndMs)) return false;
  if (lastMultiTouchEndMs <= 0) return false;
  return nowMs >= lastMultiTouchEndMs && nowMs - lastMultiTouchEndMs < cooldownMs;
}

/**
 * Steps cleanly to the next or previous body ID in a list with circular wrap-around.
 */
export function stepCatalogBodyId(
  orderedIds: readonly string[],
  currentId: string | null,
  direction: 1 | -1,
): string | null {
  if (orderedIds.length === 0) return null;
  if (!currentId) {
    return direction === 1 ? orderedIds[0] : orderedIds[orderedIds.length - 1];
  }
  const idx = orderedIds.indexOf(currentId);
  if (idx === -1) return orderedIds[0];
  const nextIdx = (idx + direction + orderedIds.length) % orderedIds.length;
  return orderedIds[nextIdx];
}

/**
 * Computes an adaptive perspective near clip plane (`camera.minZ`) from the current
 * camera orbit radius so depth-buffer precision stays rock-solid at max zoom-out
 * (preventing Z-fighting between surfaces, clouds, atmospheres, and rings) while
 * keeping `0.05` close-up clearance when inspecting tiny moons.
 */
export function computeAdaptiveNearClip(cameraRadius: number): number {
  if (!Number.isFinite(cameraRadius) || cameraRadius <= 0) return 0.05;
  const scaled = cameraRadius * 0.004;
  return Number(Math.max(0.05, Math.min(2.4, scaled)).toFixed(3));
}


