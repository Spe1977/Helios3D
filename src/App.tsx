import {useCallback, useEffect, useMemo, useState} from 'react';
import {BodyInspectorPanel, type InspectorTab} from './components/BodyInspectorPanel';
import {CatalogSidebar} from './components/CatalogSidebar';
import {ErrorBoundary} from './components/ErrorBoundary';
import {OfflineIndicator} from './components/OfflineIndicator';
import {QuizBanner} from './components/QuizBanner';
import {SimulationDock} from './components/SimulationDock';
import {SpacecraftInspectorPanel} from './components/SpacecraftInspectorPanel';
import {
  SolarSystemViewport,
  type EpochJumpSignal,
  type OrbitNudgeSignal,
  type ZoomSignal,
} from './components/SolarSystemViewport';
import {TopBar, type WorkspaceMode} from './components/TopBar';
import {QUIZ_QUESTIONS} from './data/quizData';
import {DICTIONARY} from './data/i18n';
import {BODY_BY_ID, SOLAR_SYSTEM_BODIES} from './data/solarSystemData';
import {SPACECRAFT_BY_ID} from './data/spacecraftData';
import type {SceneSimulationConfig} from './engine/solarSystemScene';
import type {
  FilterCategory,
  Language,
  ScaleMode,
  SpacecraftId,
  VisualOverlaySettings,
} from './types/astronomy';
import {
  DEFAULT_VISUAL_OVERLAYS,
  filterBodiesByCategory,
  isVisualOverlaySettings,
  loadStoredValue,
  saveStoredValue,
} from './utils/astronomyMath';
import {getLiveNowElapsedDays} from './utils/ephemerisMath';
import {stepCatalogBodyId} from './utils/cameraMath';
import {
  advanceQuizQuestion,
  createInitialQuizState,
  evaluateQuizPick,
  type QuizState,
} from './utils/quizEngine';

const STORAGE_LANG = 'helios3d_lang';
const STORAGE_LIM = 'helios3d_lim';
const STORAGE_QUIZ_BEST = 'helios3d_quiz_best';
const STORAGE_OVERLAYS = 'helios3d_overlays';
const ALL_BODY_IDS = SOLAR_SYSTEM_BODIES.map((b) => b.id);

function isLanguage(value: unknown): value is Language {
  return value === 'it' || value === 'en';
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

function isQuizScore(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= QUIZ_QUESTIONS.length;
}

function HeliosApp() {
  const [language, setLanguage] = useState<Language>(() =>
    loadStoredValue<Language>(STORAGE_LANG, 'it', isLanguage),
  );
  const [isLimMode, setIsLimMode] = useState<boolean>(() =>
    loadStoredValue<boolean>(STORAGE_LIM, false, isBoolean),
  );
  const [isZenMode, setIsZenMode] = useState<boolean>(false);

  // Desktop opens with catalog open; mobile (<1024px) keeps viewport completely clear on arrival
  const [isCatalogOpen, setIsCatalogOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );

  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('explore');
  const [selectedBodyId, setSelectedBodyId] = useState<string | null>(null);
  const [selectedSpacecraftId, setSelectedSpacecraftId] = useState<SpacecraftId | null>(null);
  const [hoveredBodyId, setHoveredBodyId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('overview');
  const [compareTargetId, setCompareTargetId] = useState<string>('jupiter');

  // Filter & Search state for the 32 bodies
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // "If I Were There" calculator state
  const [earthWeightKg, setEarthWeightKg] = useState<number>(60);
  const [earthAgeYears, setEarthAgeYears] = useState<number>(15);

  // Simulation time, scale & layers (startup anchored to real current UTC date & time)
  const [initialElapsedDays] = useState<number>(() => getLiveNowElapsedDays());
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [timeScaleDaysPerSec, setTimeScaleDaysPerSec] = useState<number>(12);
  const [timeDirection, setTimeDirection] = useState<1 | -1>(1);
  const [elapsedDays, setElapsedDays] = useState<number>(initialElapsedDays);
  const [scaleMode, setScaleMode] = useState<ScaleMode>('exploration');
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [recenterSignal, setRecenterSignal] = useState<number>(0);
  const [zoomSignal, setZoomSignal] = useState<ZoomSignal | null>(null);
  const [orbitNudgeSignal, setOrbitNudgeSignal] = useState<OrbitNudgeSignal | null>(null);
  const [epochJumpSignal, setEpochJumpSignal] = useState<EpochJumpSignal | null>(null);
  const [overlays, setOverlays] = useState<VisualOverlaySettings>(() =>
    loadStoredValue<VisualOverlaySettings>(
      STORAGE_OVERLAYS,
      DEFAULT_VISUAL_OVERLAYS,
      isVisualOverlaySettings,
    ),
  );

  // 3D Quiz Engine state
  const [quiz, setQuiz] = useState<QuizState>(() =>
    createInitialQuizState(loadStoredValue<number>(STORAGE_QUIZ_BEST, 0, isQuizScore)),
  );

  const dict = DICTIONARY[language];

  // Persist user preferences & update <html lang> + <title>
  useEffect(() => {
    saveStoredValue(STORAGE_LANG, language);
    document.documentElement.lang = language;
    document.title = DICTIONARY[language].pageTitle;
  }, [language]);

  useEffect(() => {
    saveStoredValue(STORAGE_LIM, isLimMode);
  }, [isLimMode]);

  useEffect(() => {
    saveStoredValue(STORAGE_QUIZ_BEST, quiz.bestScore);
  }, [quiz.bestScore]);

  useEffect(() => {
    saveStoredValue(STORAGE_OVERLAYS, overlays);
  }, [overlays]);

  const filteredBodies = useMemo(
    () => filterBodiesByCategory(SOLAR_SYSTEM_BODIES, filterCategory, searchQuery),
    [filterCategory, searchQuery],
  );

  const selectedBody = useMemo(
    () => (selectedBodyId ? BODY_BY_ID.get(selectedBodyId) ?? null : null),
    [selectedBodyId],
  );

  const selectedSpacecraft = useMemo(
    () => (selectedSpacecraftId ? SPACECRAFT_BY_ID.get(selectedSpacecraftId) ?? null : null),
    [selectedSpacecraftId],
  );

  const sceneConfig = useMemo<SceneSimulationConfig>(
    () => ({
      isPlaying,
      timeScaleDaysPerSec,
      timeDirection,
      scaleMode,
      overlays,
      selectedBodyId,
      selectedSpacecraftId,
    }),
    [
      isPlaying,
      timeScaleDaysPerSec,
      timeDirection,
      scaleMode,
      overlays,
      selectedBodyId,
      selectedSpacecraftId,
    ],
  );

  const handleSelectBody = useCallback(
    (bodyId: string) => {
      setSelectedSpacecraftId(null);
      setSelectedBodyId(bodyId);
      setCompareTargetId((target) => {
        if (target !== bodyId) return target;
        if (selectedBodyId && selectedBodyId !== bodyId) return selectedBodyId;
        return bodyId === 'jupiter' ? 'earth' : 'jupiter';
      });
      if (BODY_BY_ID.get(bodyId)?.category === 'moon') {
        setOverlays((prev) => prev.showMoons ? prev : {...prev, showMoons: true});
      }
      if (workspaceMode === 'quiz') {
        setQuiz((prev) => evaluateQuizPick(prev, bodyId));
      }
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        // Close mobile catalog drawer after picking a body so inspector or quiz feedback is unobstructed
        setIsCatalogOpen(false);
      }
    },
    [workspaceMode, selectedBodyId],
  );

  const handleSelectSpacecraft = useCallback(
    (spacecraftId: SpacecraftId) => {
      setSelectedBodyId(null);
      setSelectedSpacecraftId(spacecraftId);
      setOverlays((prev) => (prev.showSpacecraft ? prev : {...prev, showSpacecraft: true}));
      setWorkspaceMode('explore');
      setInspectorTab('overview');
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setIsCatalogOpen(false);
      }
    },
    [],
  );

  const handleStepBody = useCallback(
    (direction: 1 | -1) => {
      const ordered = filteredBodies.length > 0 ? filteredBodies.map((b) => b.id) : ALL_BODY_IDS;
      const nextId = stepCatalogBodyId(ordered, selectedBodyId, direction);
      if (nextId) {
        handleSelectBody(nextId);
      }
    },
    [filteredBodies, selectedBodyId, handleSelectBody],
  );

  const handleRecenterBody = useCallback(() => {
    setRecenterSignal((n) => n + 1);
  }, []);

  const handleSelectWorkspaceMode = useCallback(
    (mode: WorkspaceMode) => {
      setIsZenMode(false);
      setWorkspaceMode(mode);
      if (mode === 'compare') {
        setSelectedSpacecraftId(null);
        setInspectorTab('compare');
        if (!selectedBodyId) {
          setSelectedBodyId('earth');
          setCompareTargetId('jupiter');
        } else if (compareTargetId === selectedBodyId) {
          setCompareTargetId(selectedBodyId === 'jupiter' ? 'earth' : 'jupiter');
        }
      } else if (mode === 'quiz') {
        setInspectorTab('overview');
        setQuiz((prev) => createInitialQuizState(prev.bestScore));
        setSelectedBodyId(null);
        setSelectedSpacecraftId(null);
        setResetSignal((n) => n + 1);
      } else {
        setInspectorTab('overview');
      }
    },
    [selectedBodyId, compareTargetId],
  );

  const handleResetSystem = useCallback(() => {
    setWorkspaceMode((mode) => mode === 'compare' ? 'explore' : mode);
    setInspectorTab('overview');
    setSelectedBodyId(null);
    setSelectedSpacecraftId(null);
    setResetSignal((n) => n + 1);
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoomSignal((prev) => ({direction: 'in', seq: (prev?.seq ?? 0) + 1}));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomSignal((prev) => ({direction: 'out', seq: (prev?.seq ?? 0) + 1}));
  }, []);

  const handleToggleOverlay = useCallback((key: keyof VisualOverlaySettings) => {
    if ((key === 'showSpacecraft' && selectedSpacecraftId) ||
        (key === 'showMoons' && selectedBody?.category === 'moon')) {
      handleResetSystem();
    }
    setOverlays((prev) => ({...prev, [key]: !prev[key]}));
  }, [selectedSpacecraftId, selectedBody, handleResetSystem]);

  const handleJumpToEpoch = useCallback((targetElapsedDays: number) => {
    setElapsedDays(targetElapsedDays);
    setEpochJumpSignal((prev) => ({
      elapsedDays: targetElapsedDays,
      seq: (prev?.seq ?? 0) + 1,
    }));
  }, []);

  const handleJumpToLiveNow = useCallback(() => {
    handleJumpToEpoch(getLiveNowElapsedDays());
  }, [handleJumpToEpoch]);

  // Keyboard shortcuts: Space, +/-, Arrows (orbit), [/] (prev/next body), H (cinema/zen), R (reset), Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.defaultPrevented || target?.isContentEditable ||
          target?.closest('dialog[open], input, select, textarea')) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }

      const tabList = target?.closest('[role="tablist"]');
      if (tabList && target && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
        const tabs = Array.from(tabList.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
        const current = tabs.findIndex((tab) => tab === target);
        const step = e.key === 'ArrowRight' ? 1 : -1;
        const index = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1
          : (current + step + tabs.length) % tabs.length;
        e.preventDefault();
        tabs[index]?.focus();
        tabs[index]?.click();
        return;
      }
      if (e.code === 'Space') {
        if (target?.closest('button, a, [role="button"]') || e.repeat) return;
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      } else if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') {
        e.preventDefault();
        setZoomSignal((prev) => ({direction: 'in', seq: (prev?.seq ?? 0) + 1}));
      } else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        setZoomSignal((prev) => ({direction: 'out', seq: (prev?.seq ?? 0) + 1}));
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setIsZenMode((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R' || e.key === '0') {
        e.preventDefault();
        handleResetSystem();
      } else if (e.key === '[' && workspaceMode !== 'quiz') {
        e.preventDefault();
        handleStepBody(-1);
      } else if (e.key === ']' && workspaceMode !== 'quiz') {
        e.preventDefault();
        handleStepBody(1);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setOrbitNudgeSignal((prev) => ({deltaAlpha: -0.22, deltaBeta: 0, seq: (prev?.seq ?? 0) + 1}));
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setOrbitNudgeSignal((prev) => ({deltaAlpha: 0.22, deltaBeta: 0, seq: (prev?.seq ?? 0) + 1}));
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        setOrbitNudgeSignal((prev) => ({deltaAlpha: 0, deltaBeta: -0.14, seq: (prev?.seq ?? 0) + 1}));
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        setOrbitNudgeSignal((prev) => ({deltaAlpha: 0, deltaBeta: 0.14, seq: (prev?.seq ?? 0) + 1}));
      } else if (e.code === 'Escape') {
        if (isZenMode) {
          setIsZenMode(false);
        } else if (window.innerWidth < 768 && isCatalogOpen) {
          setIsCatalogOpen(false);
        } else if (workspaceMode === 'quiz') {
          setWorkspaceMode('explore');
        } else if (selectedBodyId || selectedSpacecraftId) {
          handleResetSystem();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    workspaceMode,
    isZenMode,
    selectedBodyId,
    selectedSpacecraftId,
    isCatalogOpen,
    handleResetSystem,
    handleStepBody,
  ]);

  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden bg-[#050811] text-[#F1F5F9] ${
        isLimMode ? 'lim-mode' : ''
      }`}
      data-lim={isLimMode ? 'true' : 'false'}
      data-lang={language}
      data-zen={isZenMode ? 'true' : 'false'}
    >
      <TopBar
        dict={dict}
        language={language}
        workspaceMode={workspaceMode}
        isLimMode={isLimMode}
        isZenMode={isZenMode}
        onSelectMode={handleSelectWorkspaceMode}
        onToggleLim={() => setIsLimMode((v) => !v)}
        onToggleLanguage={() => setLanguage((l) => (l === 'it' ? 'en' : 'it'))}
        onResetSystem={handleResetSystem}
      />

      <main className="relative flex-1 overflow-hidden">
        {/* Always-alive full-viewport Babylon.js 3D Planetarium */}
        <SolarSystemViewport
          config={sceneConfig}
          initialElapsedDays={initialElapsedDays}
          language={language}
          dict={dict}
          isLimMode={isLimMode}
          isZenMode={isZenMode}
          hoveredBodyId={hoveredBodyId}
          resetSignal={resetSignal}
          recenterSignal={recenterSignal}
          zoomSignal={zoomSignal}
          orbitNudgeSignal={orbitNudgeSignal}
          epochJumpSignal={epochJumpSignal}
          onSelectBody={handleSelectBody}
          onSelectSpacecraft={handleSelectSpacecraft}
          onHoverBody={setHoveredBodyId}
          onRequestReset={handleResetSystem}
          onDateUpdate={setElapsedDays}
        />

        {/* Proportional scale reminder caption */}
        {scaleMode === 'proportional' && workspaceMode !== 'quiz' && !isZenMode && (
          <div className="pointer-events-none hidden sm:block fixed left-1/2 top-[68px] z-20 -translate-x-1/2 rounded-lg border border-amber-400/35 bg-[#070B14]/92 px-3.5 py-1.5 text-xs text-amber-200 whitespace-nowrap shadow-lg">
            {dict.scaleNoteProportional}
          </div>
        )}

        {/* Left Celestial Catalog (32 bodies with category filters & search) */}
        <CatalogSidebar
          bodies={filteredBodies}
          selectedBodyId={selectedBodyId}
          hoveredBodyId={hoveredBodyId}
          filter={filterCategory}
          searchQuery={searchQuery}
          language={language}
          dict={dict}
          isOpen={isCatalogOpen}
          isLimMode={isLimMode}
          isZenMode={isZenMode}
          hideFloatingTriggerOnMobile={workspaceMode === 'quiz'}
          onSelectBody={handleSelectBody}
          onHoverBody={setHoveredBodyId}
          onChangeFilter={setFilterCategory}
          onChangeSearch={setSearchQuery}
          onToggleOpen={() => setIsCatalogOpen((v) => !v)}
        />

        {/* Floating 3D Quiz Banner when Quiz Mode is active */}
        {workspaceMode === 'quiz' && !isZenMode && (
          <QuizBanner
            quiz={quiz}
            language={language}
            dict={dict}
            isLimMode={isLimMode}
            onOpenCatalog={() => setIsCatalogOpen(true)}
            onShowHint={() => setQuiz((prev) => ({...prev, showHint: true}))}
            onNext={() => {
              setQuiz((prev) => advanceQuizQuestion(prev));
              setSelectedBodyId(null);
              setResetSignal((n) => n + 1);
            }}
            onRestart={() => {
              setQuiz((prev) => createInitialQuizState(prev.bestScore));
              setSelectedBodyId(null);
              setResetSignal((n) => n + 1);
            }}
            onExit={() => handleSelectWorkspaceMode('explore')}
          />
        )}

        {/* Right / Bottom Educational Inspector Panel (Overview, Atlas, If I Were There, Compare) */}
        {selectedBody && workspaceMode !== 'quiz' && !isZenMode && (
          <BodyInspectorPanel
            body={selectedBody}
            activeTab={inspectorTab}
            compareTargetId={compareTargetId}
            earthWeightKg={earthWeightKg}
            earthAgeYears={earthAgeYears}
            elapsedDays={elapsedDays}
            language={language}
            dict={dict}
            isLimMode={isLimMode}
            onChangeTab={(tab) => {
              setInspectorTab(tab);
              setWorkspaceMode(tab === 'compare' ? 'compare' : 'explore');
            }}
            onSelectBody={handleSelectBody}
            onStepBody={handleStepBody}
            onRecenterBody={handleRecenterBody}
            onChangeCompareTarget={setCompareTargetId}
            onChangeWeight={setEarthWeightKg}
            onChangeAge={setEarthAgeYears}
            onClose={handleResetSystem}
          />
        )}

        {/* Right / Bottom Historic Spacecraft Inspector Panel */}
        {selectedSpacecraft && !selectedBody && workspaceMode !== 'quiz' && !isZenMode && (
          <SpacecraftInspectorPanel
            spacecraft={selectedSpacecraft}
            elapsedDays={elapsedDays}
            language={language}
            dict={dict}
            isLimMode={isLimMode}
            onSelectSpacecraft={handleSelectSpacecraft}
            onJumpToEpoch={handleJumpToEpoch}
            onRecenter={handleRecenterBody}
            onClose={() => {
              setSelectedSpacecraftId(null);
              setResetSignal((n) => n + 1);
            }}
          />
        )}

        {/* Bottom Time, Scale & Visual Overlay Dock */}
        <SimulationDock
          isPlaying={isPlaying}
          timeScaleDaysPerSec={timeScaleDaysPerSec}
          timeDirection={timeDirection}
          elapsedDays={elapsedDays}
          scaleMode={scaleMode}
          overlays={overlays}
          selectedSpacecraftId={selectedSpacecraftId}
          isZenMode={isZenMode}
          language={language}
          dict={dict}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onToggleDirection={() => setTimeDirection((d) => (d === 1 ? -1 : 1))}
          onChangeSpeed={setTimeScaleDaysPerSec}
          onChangeScale={setScaleMode}
          onToggleOverlay={handleToggleOverlay}
          onSelectSpacecraft={handleSelectSpacecraft}
          onJumpToEpoch={handleJumpToEpoch}
          onJumpToLiveNow={handleJumpToLiveNow}
          onToggleZenMode={() => setIsZenMode((z) => !z)}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onResetView={handleResetSystem}
        />

        <OfflineIndicator dict={dict} />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HeliosApp />
    </ErrorBoundary>
  );
}
