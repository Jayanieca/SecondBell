import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, Map as MapIcon, Route, Sparkles } from 'lucide-react';
import { worlds } from '../../data/loadCurriculum';
import {
  getActivePlayerWorldIndex,
  getWorldSnapshot,
  WORLD_THEMES,
} from '../../data/worldMetadata';
import type { UserProfile } from '../../types/curriculum';
import { InteractiveUniverseMap } from '../map/InteractiveUniverseMap';
import { WorldInspectorPanel } from '../map/WorldInspectorPanel';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { WorldCard } from '../rpg/WorldCard';
import { XpBar } from '../rpg/XpBar';
import { Button } from '../ui/Button';

export function WorldAtlasPage({ user }: { user: UserProfile }) {
  const navigate = useNavigate();

  const snapshots = useMemo(
    () => worlds.map((_, idx) => getWorldSnapshot(idx, user)),
    [user]
  );

  const activePlayerWorldIndex = useMemo(
    () => getActivePlayerWorldIndex(user),
    [user]
  );

  const [selectedWorldIndex, setSelectedWorldIndex] = useState<number>(
    activePlayerWorldIndex
  );
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [highlightRouteOnly, setHighlightRouteOnly] = useState(false);

  const selectedSnapshot = snapshots[selectedWorldIndex] ?? snapshots[0];

  return (
    <div className="space-y-5 pb-8">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A8B3CF]/12 pb-5">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#64F4C3]">
            Interactive Universe Map
          </span>
          <h1 className="mt-1 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
            Explore the Six Skill Worlds
          </h1>
          <p className="mt-1.5 mb-0 max-w-2xl text-sm text-[#A8B3CF]">
            Pan across the floating realms, follow prerequisite portals, or switch to
            accessible list view. Active career track:{' '}
            <strong className="text-[#F8FAFC]">{user.role}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex items-center gap-1 rounded-xl border border-[#A8B3CF]/20 bg-[#0B1222] p-1"
            role="group"
            aria-label="Map view mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                viewMode === 'map'
                  ? 'bg-[#64F4C3] text-[#060A14]'
                  : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>Spatial Map</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#64F4C3] text-[#060A14]'
                  : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>List View</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setHighlightRouteOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              highlightRouteOnly
                ? 'border-[#64F4C3] bg-[#152038] text-[#64F4C3]'
                : 'border-[#A8B3CF]/20 bg-[#0B1222] text-[#A8B3CF] hover:text-[#F8FAFC]'
            }`}
          >
            <Route className="h-3.5 w-3.5" />
            <span>Highlight Career Route</span>
          </button>

          <Button variant="secondary" size="sm" onClick={() => navigate('/character')}>
            <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
            <span>Character</span>
          </Button>
        </div>
      </div>

      {/* Player Status Strip */}
      <div className="sb-card flex flex-wrap items-center gap-4 p-4">
        <PlayerAvatar user={user} size="md" />
        <div className="min-w-[210px] flex-1">
          <XpBar user={user} compact />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => navigate('/roadmap')}>
            <Route className="h-4 w-4 text-[#22D3EE]" />
            <span>Career Roadmap</span>
          </Button>
          {selectedSnapshot?.recommendedQuestId && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(`/quest/${selectedSnapshot.recommendedQuestId}`)}
            >
              <span>Continue: {selectedSnapshot.recommendedQuestId}</span>
            </Button>
          )}
        </div>
      </div>

      {viewMode === 'map' ? (
        <>
          {/* Quick Keyboard / Mobile World Selector Bar */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Quick world selector"
          >
            {WORLD_THEMES.map((theme, idx) => {
              const snap = snapshots[idx];
              const active = selectedWorldIndex === idx;
              return (
                <button
                  key={theme.name}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedWorldIndex(idx)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'border-[#64F4C3] bg-[#17223B] text-[#F8FAFC]'
                      : 'border-[#A8B3CF]/15 bg-[#10182B] text-[#A8B3CF] hover:text-[#F8FAFC]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: theme.palette.primary }}
                    aria-hidden="true"
                  />
                  <span>{theme.name}</span>
                  <span className="font-mono text-[11px] tabular-nums text-[#A8B3CF]">
                    {snap?.completedLevels}/{snap?.totalLevels}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Spatial Isometric Map + Side Inspector Panel */}
          <div className="grid gap-5 lg:grid-cols-[1.55fr_0.95fr] lg:items-stretch">
            <InteractiveUniverseMap
              user={user}
              snapshots={snapshots}
              selectedWorldIndex={selectedWorldIndex}
              activePlayerWorldIndex={activePlayerWorldIndex}
              highlightRouteOnly={highlightRouteOnly}
              onSelectWorld={(idx) => setSelectedWorldIndex(idx)}
              onEnterWorld={(idx) => navigate(`/worlds/${idx}`)}
            />

            {selectedSnapshot && (
              <WorldInspectorPanel
                snapshot={selectedSnapshot}
                user={user}
                onEnterWorld={(idx) => navigate(`/worlds/${idx}`)}
                onOpenQuest={(lvlId) => navigate(`/quest/${lvlId}`)}
              />
            )}
          </div>
        </>
      ) : (
        /* Accessible List View Fallback */
        <div className="grid gap-5 md:grid-cols-2">
          {worlds.map((world, idx) => (
            <WorldCard
              key={world.name}
              worldIndex={idx}
              user={user}
              tallArt
              onSelect={(wIdx) => navigate(`/worlds/${wIdx}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
