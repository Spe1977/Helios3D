import React, {useEffect, useRef, useState} from 'react';
import {isMultiTouchTapSuppressed} from '../utils/cameraMath';
import {BODY_BY_ID} from '../data/solarSystemData';
import {SPACECRAFT_BY_ID} from '../data/spacecraftData';
import type {Dictionary} from '../data/i18n';
import type {
  SceneSimulationConfig,
  SolarSystemSceneController,
} from '../engine/solarSystemScene';
import type {
  Language,
  ProjectedLabel,
  ProjectedSpacecraftLabel,
  SpacecraftId,
} from '../types/astronomy';

export interface ZoomSignal {
  readonly direction: 'in' | 'out';
  readonly seq: number;
}

export interface OrbitNudgeSignal {
  readonly deltaAlpha: number;
  readonly deltaBeta: number;
  readonly seq: number;
}

export interface EpochJumpSignal {
  readonly elapsedDays: number;
  readonly seq: number;
}

interface SolarSystemViewportProps {
  config: SceneSimulationConfig;
  initialElapsedDays: number;
  language: Language;
  dict: Dictionary;
  isLimMode: boolean;
  isZenMode: boolean;
  hoveredBodyId: string | null;
  resetSignal: number;
  recenterSignal: number;
  zoomSignal: ZoomSignal | null;
  orbitNudgeSignal: OrbitNudgeSignal | null;
  epochJumpSignal: EpochJumpSignal | null;
  onSelectBody: (bodyId: string) => void;
  onSelectSpacecraft: (spacecraftId: SpacecraftId) => void;
  onHoverBody: (bodyId: string | null) => void;
  onRequestReset: () => void;
  onDateUpdate: (elapsedDays: number) => void;
}

declare global {
  interface Window {
    __HELIOS_DEBUG__?: () => ReturnType<SolarSystemSceneController['getCameraDebugState']>;
  }
}

export const SolarSystemViewport: React.FC<SolarSystemViewportProps> = ({
  config,
  initialElapsedDays,
  language,
  dict,
  isLimMode,
  isZenMode,
  hoveredBodyId,
  resetSignal,
  recenterSignal,
  zoomSignal,
  orbitNudgeSignal,
  epochJumpSignal,
  onSelectBody,
  onSelectSpacecraft,
  onHoverBody,
  onRequestReset,
  onDateUpdate,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<SolarSystemSceneController | null>(null);
  const callbacksRef = useRef({
    onSelectBody,
    onSelectSpacecraft,
    onHoverBody,
    onRequestReset,
    onDateUpdate,
  });
  const initialConfigRef = useRef(config);
  const initialElapsedDaysRef = useRef(initialElapsedDays);
  const latestEpochJumpRef = useRef<EpochJumpSignal | null>(epochJumpSignal);
  const selectedBodyIdRef = useRef(config.selectedBodyId);
  const selectedSpacecraftIdRef = useRef(config.selectedSpacecraftId);
  selectedBodyIdRef.current = config.selectedBodyId;
  selectedSpacecraftIdRef.current = config.selectedSpacecraftId;
  latestEpochJumpRef.current = epochJumpSignal;

  const [isReady, setIsReady] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [labels, setLabels] = useState<readonly ProjectedLabel[]>([]);
  const [spacecraftLabels, setSpacecraftLabels] = useState<
    readonly ProjectedSpacecraftLabel[]
  >([]);

  useEffect(() => {
    callbacksRef.current = {
      onSelectBody,
      onSelectSpacecraft,
      onHoverBody,
      onRequestReset,
      onDateUpdate,
    };
  }, [onSelectBody, onSelectSpacecraft, onHoverBody, onRequestReset, onDateUpdate]);

  // Dynamically import and mount Babylon.js engine and scene strictly once
  // so React UI paints immediately without waiting for the 3D engine chunk
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let controller: SolarSystemSceneController | null = null;

    void import('../engine/solarSystemScene')
      .then(({SolarSystemSceneController: SceneController}) => {
        if (cancelled) return;
        controller = new SceneController(
          canvas,
          initialConfigRef.current,
          {
            onSelectBody: (id) => callbacksRef.current.onSelectBody(id),
            onSelectSpacecraft: (id) => callbacksRef.current.onSelectSpacecraft(id),
            onHoverBody: (id) => callbacksRef.current.onHoverBody(id),
            onRequestReset: () => callbacksRef.current.onRequestReset(),
            onDateUpdate: (days) => callbacksRef.current.onDateUpdate(days),
            onLabelsProject: (projected) => setLabels(projected),
            onSpacecraftLabelsProject: (projected) => setSpacecraftLabels(projected),
            onReady: () => setIsReady(true),
            onContextLost: () => setWebglError(true),
            onContextRestored: () => setWebglError(false),
          },
          latestEpochJumpRef.current?.elapsedDays ?? initialElapsedDaysRef.current,
        );
        controllerRef.current = controller;
        // Apply any config updates that occurred while the 3D chunk was streaming
        controller.updateConfig(initialConfigRef.current);
        if (import.meta.env.DEV) {
          window.__HELIOS_DEBUG__ = () => controller!.getCameraDebugState();
        }
      })
      .catch(() => {
        if (!cancelled) {
          setWebglError(true);
          setIsReady(true);
        }
      });

    return () => {
      cancelled = true;
      if (import.meta.env.DEV) {
        delete window.__HELIOS_DEBUG__;
      }
      controller?.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Keep latest config ref synced in case user toggles controls while 3D chunk is loading
  initialConfigRef.current = config;

  // Push config updates into controller without remounting WebGL
  useEffect(() => {
    controllerRef.current?.updateConfig(config);
  }, [config]);

  // Synchronize external hover (e.g., from Catalog sidebar) with 3D orbit glow
  useEffect(() => {
    controllerRef.current?.setHoveredBody(hoveredBodyId);
  }, [hoveredBodyId]);

  // Handle explicit camera overview reset trigger
  useEffect(() => {
    if (resetSignal > 0) {
      controllerRef.current?.resetCameraView();
    }
  }, [resetSignal]);

  // Handle explicit recenter trigger on currently selected body or spacecraft
  useEffect(() => {
    if (recenterSignal > 0) {
      if (selectedBodyIdRef.current) {
        controllerRef.current?.focusBody(selectedBodyIdRef.current);
      } else if (selectedSpacecraftIdRef.current) {
        controllerRef.current?.focusSpacecraft(selectedSpacecraftIdRef.current);
      }
    }
  }, [recenterSignal]);

  // Handle explicit +/- zoom buttons & keyboard shortcuts
  useEffect(() => {
    if (zoomSignal && zoomSignal.seq > 0) {
      controllerRef.current?.zoomByStep(zoomSignal.direction);
    }
  }, [zoomSignal]);

  // Handle smooth keyboard arrow orbit nudges
  useEffect(() => {
    if (orbitNudgeSignal && orbitNudgeSignal.seq > 0) {
      controllerRef.current?.nudgeOrbit(orbitNudgeSignal.deltaAlpha, orbitNudgeSignal.deltaBeta);
    }
  }, [orbitNudgeSignal]);

  // Handle explicit astronomical epoch / UTC date jumps
  useEffect(() => {
    if (epochJumpSignal && epochJumpSignal.seq > 0) {
      controllerRef.current?.setElapsedDays(epochJumpSignal.elapsedDays);
    }
  }, [epochJumpSignal]);

  // Unified non-passive wheel, trackpad pinch, & 2-finger touch pinch handlers on the viewport wrapper
  // so zooming works smoothly whether pointer is over canvas OR over a floating body label
  useEffect(() => {
    const container = viewportRef.current;
    if (!container) return;

    const onWheel = (e: WheelEvent) => {
      const controller = controllerRef.current;
      if (!controller) return;
      e.preventDefault();
      const targetEl = e.target as HTMLElement | null;
      const labelEl = targetEl?.closest<HTMLElement>('[data-body-id]');
      const explicitBodyId = labelEl?.dataset.bodyId ?? null;
      controller.handleViewportWheel(
        e.clientX,
        e.clientY,
        e.deltaY,
        e.deltaMode,
        explicitBodyId,
        e.ctrlKey,
      );
    };

    let lastPinchDist: number | null = null;
    let isNewPinch = true;
    let wasMultiTouch = false;
    let lastMultiTouchEndMs = 0;
    const preventPinchClick = (event: MouseEvent) => {
      if (event.detail > 0 && (wasMultiTouch || isMultiTouchTapSuppressed(performance.now(), lastMultiTouchEndMs))) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        wasMultiTouch = true;
        controllerRef.current?.setMultiTouchActive(true);
      }
      if (e.touches.length === 2) {
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        lastPinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        isNewPinch = true;
      } else {
        lastPinchDist = null;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      const controller = controllerRef.current;
      if (!controller || e.touches.length !== 2) {
        lastPinchDist = null;
        return;
      }
      e.preventDefault();
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      if (
        lastPinchDist !== null &&
        lastPinchDist > 8 &&
        dist > 8 &&
        Math.abs(dist - lastPinchDist) > 1.2
      ) {
        controller.handleViewportPinch(
          (t0.clientX + t1.clientX) * 0.5,
          (t0.clientY + t1.clientY) * 0.5,
          lastPinchDist / dist,
          isNewPinch,
        );
        isNewPinch = false;
        lastPinchDist = dist;
      } else if (lastPinchDist === null || lastPinchDist <= 8 || dist <= 8) {
        lastPinchDist = dist;
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        if (wasMultiTouch && e.touches.length === 0) {
          controllerRef.current?.setMultiTouchActive(false);
          lastMultiTouchEndMs = performance.now();
          wasMultiTouch = false;
        }
        lastPinchDist = null;
        isNewPinch = true;
      }
    };

    container.addEventListener('click', preventPinchClick, true);
    container.addEventListener('wheel', onWheel, {passive: false});
    container.addEventListener('touchstart', onTouchStart, {passive: true});
    container.addEventListener('touchmove', onTouchMove, {passive: false});
    container.addEventListener('touchend', onTouchEnd, {passive: true});
    container.addEventListener('touchcancel', onTouchEnd, {passive: true});

    return () => {
      container.removeEventListener('click', preventPinchClick, true);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onTouchEnd);
      container.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  return (
    <div
      ref={viewportRef}
      className="relative h-full w-full touch-none overflow-hidden bg-[#050811]"
      data-testid="solar-system-viewport"
      data-ready={isReady ? 'true' : 'false'}
      data-hovered-body={hoveredBodyId ?? ''}
    >
      <canvas
        ref={canvasRef}
        data-testid="babylon-canvas"
        aria-label="Helios 3D Interactive Solar System Canvas"
        onContextMenu={(e) => e.preventDefault()}
        onPointerLeave={() => onHoverBody(null)}
        className={`block h-full w-full outline-none touch-none ${
          hoveredBodyId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
        }`}
      />

      {/* Semantic DOM projected callout labels (razor-sharp, clickable, hover-synced) */}
      {config.overlays.showLabels && !webglError && (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="false"
        >
          {labels.map((label) => {
            if (!label.visible) return null;
            const body = BODY_BY_ID.get(label.id);
            if (!body) return null;
            const isSelected = config.selectedBodyId === label.id;
            const isHovered = hoveredBodyId === label.id;

            return (
              <button
                key={label.id}
                type="button"
                data-body-id={label.id}
                onClick={() => onSelectBody(label.id)}
                onMouseEnter={() => onHoverBody(label.id)}
                onMouseLeave={() => onHoverBody(null)}
                style={{
                  transform: `translate3d(${label.x}px, ${label.y}px, 0) translate(-50%, -100%)`,
                }}
                className={`pointer-events-auto absolute left-0 top-0 inline-flex min-h-6 items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 font-sans transition-colors duration-150 will-change-transform focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isSelected
                    ? 'bg-[#091426]/95 text-sky-200 ring-1 ring-sky-400/75 font-semibold shadow-lg'
                    : isHovered
                      ? 'bg-[#0C1628]/95 text-white ring-1 ring-sky-300/60 font-medium shadow-md'
                      : label.isMoon
                        ? 'bg-[#050811]/72 text-slate-300 border border-slate-700/40 hover:text-white'
                        : 'bg-[#050811]/78 text-slate-100 border border-slate-700/45 hover:text-sky-200'
                } ${
                  isLimMode
                    ? label.isMoon
                      ? 'text-xs'
                      : 'text-sm font-medium'
                    : label.isMoon
                      ? 'text-[11px]'
                      : 'text-xs font-medium'
                }`}
              >
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{backgroundColor: body.visual.baseColor}}
                  aria-hidden="true"
                />
                <span>{body.name[language]}</span>
              </button>
            );
          })}

          {config.overlays.showSpacecraft &&
            spacecraftLabels.map((label) => {
              if (!label.visible) return null;
              const probe = SPACECRAFT_BY_ID.get(label.id);
              if (!probe) return null;
              const isSelected = config.selectedSpacecraftId === label.id;

              return (
                <button
                  key={`probe-${label.id}`}
                  type="button"
                  data-spacecraft-id={label.id}
                  data-testid={`spacecraft-label-${label.id}`}
                  onClick={() => onSelectSpacecraft(label.id)}
                  style={{
                    transform: `translate3d(${label.x}px, ${label.y}px, 0) translate(-50%, -100%)`,
                  }}
                  className={`pointer-events-auto absolute left-0 top-0 inline-flex min-h-6 items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 font-sans transition-colors duration-150 will-change-transform focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    isSelected
                      ? 'bg-[#091426]/95 text-sky-100 ring-1 ring-sky-400/80 font-semibold shadow-lg'
                      : 'bg-[#070E1C]/88 text-slate-200 border border-slate-600/60 hover:border-sky-400/70 hover:text-white'
                  } ${isLimMode ? 'text-xs font-semibold' : 'text-[11px] font-medium'}`}
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rotate-45 rounded-[1px]"
                    style={{backgroundColor: probe.accentColor}}
                    aria-hidden="true"
                  />
                  <span>{probe.name[language]}</span>
                </button>
              );
            })}
        </div>
      )}

      {/* Subtle bottom navigation hint on desktop (auto-hides in Zen or LIM mode) */}
      {isReady && !webglError && !isLimMode && !isZenMode && (
        <p className="pointer-events-none hidden lg:block absolute bottom-[78px] left-1/2 -translate-x-1/2 text-[11px] tracking-wide text-slate-400/80 whitespace-nowrap">
          {dict.controlsHint}
        </p>
      )}

      {/* Seamless orbital loading veil matching boot splash until first WebGL frame */}
      {!isReady && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_45%,#0d1629_0%,#060911_65%)] text-slate-200"
        >
          <div className="relative flex h-16 w-16 items-center justify-center" aria-hidden="true">
            <span className="absolute inset-0 rounded-full border-2 border-sky-400/15 border-t-sky-400 border-r-amber-400/75 animate-spin" />
            <span className="h-6 w-6 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fef08a,#f59e0b_65%,#b45309)] shadow-[0_0_24px_rgba(251,191,36,0.55)]" />
          </div>
          <p className="mt-4 font-display text-base font-bold tracking-tight text-slate-50">
            {dict.appTitle}
          </p>
          <p className="mt-1.5 text-xs font-medium text-slate-400">{dict.loadingScene}</p>
        </div>
      )}

      {/* Graceful WebGL fallback UI */}
      {webglError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#050811] p-6">
          <div className="observatory-surface max-w-md rounded-xl p-6 text-center">
            <h2 className="font-display text-lg font-bold text-slate-100">
              {dict.webglFallbackTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              {dict.webglFallbackDesc}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
