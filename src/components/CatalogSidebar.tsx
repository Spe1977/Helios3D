import React from 'react';
import {ChevronLeft, Compass, Search, X} from 'lucide-react';
import type {Dictionary} from '../data/i18n';
import type {
  CelestialBody,
  FilterCategory,
  Language,
} from '../types/astronomy';

interface CatalogSidebarProps {
  bodies: readonly CelestialBody[];
  selectedBodyId: string | null;
  hoveredBodyId: string | null;
  filter: FilterCategory;
  searchQuery: string;
  language: Language;
  dict: Dictionary;
  isOpen: boolean;
  isLimMode: boolean;
  isZenMode: boolean;
  hideFloatingTriggerOnMobile?: boolean;
  onSelectBody: (id: string) => void;
  onHoverBody: (id: string | null) => void;
  onChangeFilter: (filter: FilterCategory) => void;
  onChangeSearch: (query: string) => void;
  onToggleOpen: () => void;
}

const FILTER_ORDER: readonly FilterCategory[] = [
  'all',
  'planets',
  'moons',
  'dwarfs',
  'kuiper_comets',
];

export const CatalogSidebar: React.FC<CatalogSidebarProps> = ({
  bodies,
  selectedBodyId,
  hoveredBodyId,
  filter,
  searchQuery,
  language,
  dict,
  isOpen,
  isLimMode,
  isZenMode,
  hideFloatingTriggerOnMobile = false,
  onSelectBody,
  onHoverBody,
  onChangeFilter,
  onChangeSearch,
  onToggleOpen,
}) => {
  if (isZenMode) {
    return null;
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onToggleOpen}
        aria-label={dict.openCatalog}
        className={`${
          hideFloatingTriggerOnMobile ? 'hidden md:flex' : 'flex'
        } observatory-surface observatory-transition fixed left-2.5 top-[62px] sm:left-3.5 sm:top-[68px] z-20 min-h-10 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-100 hover:border-sky-400/60 hover:text-white whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400`}
      >
        <Compass className="h-4 w-4 text-sky-400" aria-hidden="true" />
        <span>{dict.openCatalog}</span>
      </button>
    );
  }

  return (
    <>
      {/* Mobile backdrop scrim: tapping outside dismisses catalog cleanly */}
      <div
        aria-hidden="true"
        onClick={onToggleOpen}
        className="fixed inset-0 z-25 bg-black/55 md:hidden"
      />
      <aside
        aria-label={dict.catalogTitle}
        data-testid="catalog-sidebar"
        className={`observatory-surface fixed left-2 right-2 top-[60px] bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 flex flex-col overflow-hidden rounded-xl
          md:right-auto md:left-3.5 md:top-[68px] md:bottom-[86px] md:z-20 ${
            isLimMode ? 'md:w-80' : 'md:w-[292px]'
          }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3">
          <div className="min-w-0">
            <h2 className="font-display text-sm font-bold tracking-normal text-slate-50 truncate">
              {dict.catalogTitle}
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-400 font-mono tabular-nums">
              {bodies.length} {dict.bodiesCountSuffix}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleOpen}
            aria-label={dict.hideCatalog}
            className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800/80 hover:text-slate-100 observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <ChevronLeft className="h-4 w-4 hidden md:block" aria-hidden="true" />
            <X className="h-4 w-4 md:hidden" aria-hidden="true" />
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="space-y-2.5 border-b border-slate-800/80 p-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder={dict.searchPlaceholder}
              aria-label={dict.searchPlaceholder}
              className="w-full rounded-lg border border-slate-700/60 bg-[#050811]/85 py-2 pl-8 pr-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none observatory-transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                aria-label={dict.close}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 sm:gap-1" role="tablist" aria-label={dict.catalogTitle}>
            {FILTER_ORDER.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeFilter(cat)}
                  className={`min-h-9 sm:min-h-7 rounded-md px-2.5 py-1.5 text-[11px] font-medium observatory-transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
                    active
                      ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/50'
                      : 'bg-[#0F1626] text-slate-400 hover:bg-[#162036] hover:text-slate-200'
                  }`}
                >
                  {dict.filterLabels[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body List */}
        <div
          className="observatory-scroll flex-1 overflow-y-auto p-2 space-y-0.5"
          onMouseLeave={() => onHoverBody(null)}
        >
          {bodies.length === 0 ? (
            <div
              data-testid="catalog-empty-state"
              className="flex flex-col items-center justify-center px-4 py-10 text-center"
            >
              <p className="text-xs font-medium text-slate-300">{dict.emptySearchTitle}</p>
              <button
                type="button"
                onClick={() => {
                  onChangeSearch('');
                  onChangeFilter('all');
                }}
                className="mt-3 rounded-lg border border-slate-700 bg-[#131B2E] px-3 py-1.5 text-xs font-medium text-sky-300 hover:border-sky-400/60 hover:text-sky-200 observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {dict.emptySearchReset}
              </button>
            </div>
          ) : (
            bodies.map((body) => {
            const isSelected = selectedBodyId === body.id;
            const isHovered = hoveredBodyId === body.id;
            const isMoon = body.category === 'moon' && filter === 'all' && !searchQuery;

            return (
              <button
                key={body.id}
                type="button"
                onClick={() => onSelectBody(body.id)}
                onMouseEnter={() => onHoverBody(body.id)}
                className={`group flex min-h-11 sm:min-h-0 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  isMoon ? 'pl-6' : ''
                } ${
                  isSelected
                    ? 'bg-sky-500/16 text-white ring-1 ring-sky-400/55'
                    : isHovered
                      ? 'bg-slate-800/75 text-white'
                      : 'text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {/* Miniature Stylized Planet Swatch (with tilted ring for ringed worlds) */}
                <span className="relative flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
                  {body.hasRings && (
                    <span
                      className="absolute h-2 w-5 rounded-full border border-amber-200/55 -rotate-18"
                      style={{borderColor: body.ringConfig?.colorHex ?? '#E2C99A'}}
                    />
                  )}
                  <span
                    className={`rounded-full ring-1 ring-white/20 ${
                      body.category === 'star'
                        ? 'h-3.5 w-3.5 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                        : isMoon
                          ? 'h-2.5 w-2.5'
                          : 'h-3 w-3'
                    }`}
                    style={{
                      background: `radial-gradient(circle at 32% 30%, ${body.visual.accentColor}, ${body.visual.baseColor} 65%, ${body.visual.secondaryColor})`,
                    }}
                  />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`truncate font-medium ${
                        isLimMode ? 'text-sm' : 'text-[13px]'
                      }`}
                    >
                      {body.name[language]}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] tabular-nums text-slate-400">
                      {body.category === 'star'
                        ? '0 AU'
                        : `${body.distanceFromSunAU.toFixed(body.distanceFromSunAU < 10 ? 2 : 1)} AU`}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-slate-400">
                    {dict.categoryLabels[body.category]}
                  </p>
                </div>
              </button>
            );
          })
          )}
        </div>
      </aside>
    </>
  );
};
