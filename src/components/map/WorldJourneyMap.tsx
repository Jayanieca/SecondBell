import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Compass,
  Flag,
  Lock,
  Swords,
} from 'lucide-react';
import {
  getMissingPrerequisites,
  getRoute,
  isLevelCompleted,
  levelsById,
  worlds,
} from '../../data/loadCurriculum';
import {
  getQuestNodeArchetype,
  WORLD_THEMES,
  type QuestNodeArchetype,
} from '../../data/worldMetadata';
import type { UserProfile } from '../../types/curriculum';
import { PersonGraphic } from '../artwork/CharacterPortrait';
import { WorldLandscape } from '../artwork/WorldLandscape';
import { Button } from '../ui/Button';

const NODE_COORDS: Record<string, { x: number; y: number }> = {
  // World 0: Programming Forest (9)
  P1: { x: 90, y: 230 },
  P2: { x: 215, y: 230 },
  P3: { x: 345, y: 230 },
  P4: { x: 475, y: 230 },
  P5: { x: 650, y: 105 },
  P6: { x: 650, y: 230 },
  P7: { x: 650, y: 355 },
  P8: { x: 845, y: 295 },
  P9: { x: 845, y: 405 },

  // World 1: DSA Mountains (8)
  D1: { x: 110, y: 235 },
  D2: { x: 315, y: 90 },
  D3: { x: 315, y: 195 },
  D4: { x: 315, y: 300 },
  D5: { x: 315, y: 400 },
  D8: { x: 585, y: 145 },
  D6: { x: 585, y: 310 },
  D7: { x: 825, y: 380 },

  // World 2: Core Systems Kingdom (7)
  C1: { x: 130, y: 115 },
  C2: { x: 365, y: 115 },
  C3: { x: 130, y: 250 },
  C4: { x: 365, y: 250 },
  C5: { x: 605, y: 250 },
  C6: { x: 130, y: 385 },
  C7: { x: 830, y: 250 },

  // World 3: Software Builder City (8)
  S1: { x: 110, y: 145 },
  S2: { x: 300, y: 95 },
  S3: { x: 300, y: 215 },
  S4: { x: 110, y: 360 },
  S6: { x: 540, y: 115 },
  S5: { x: 540, y: 240 },
  S7: { x: 540, y: 370 },
  S8: { x: 835, y: 245 },

  // World 4: AI Dimension (8)
  A1: { x: 115, y: 110 },
  A2: { x: 115, y: 235 },
  A3: { x: 115, y: 365 },
  A4: { x: 360, y: 190 },
  A5: { x: 590, y: 155 },
  A6: { x: 830, y: 150 },
  A7: { x: 590, y: 350 },
  A8: { x: 830, y: 350 },

  // World 5: Internship Citadel (8)
  I1: { x: 110, y: 110 },
  I2: { x: 325, y: 110 },
  I3: { x: 560, y: 110 },
  I4: { x: 110, y: 240 },
  I5: { x: 325, y: 240 },
  I6: { x: 110, y: 365 },
  I7: { x: 325, y: 365 },
  I8: { x: 825, y: 250 },
};

interface WorldJourneyMapProps {
  worldIndex: number;
  user: UserProfile;
  onOpenQuest: (levelId: string) => void;
  onOpenArena: (levelId: string) => void;
  onOpenBoss: (levelId: string) => void;
}

function NodeGlyph({
  archetype,
  locked,
  accent,
}: {
  archetype: QuestNodeArchetype;
  locked: boolean;
  accent: string;
}) {
  if (locked) {
    return (
      <g>
        <circle cx="0" cy="0" r="21" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
        <path d="M-5 -2 V-6 A5 5 0 0 1 5 -6 V-2" fill="none" stroke="#94A3B8" strokeWidth="2" />
        <rect x="-6.5" y="-2" width="13" height="9" rx="2" fill="#94A3B8" />
      </g>
    );
  }

  switch (archetype) {
    case 'completed':
      return (
        <g>
          <circle cx="0" cy="0" r="24" fill="#0F2928" stroke="#FBBF24" strokeWidth="2.8" />
          <circle cx="0" cy="0" r="18" fill="#10B981" fillOpacity="0.24" stroke="#64F4C3" strokeWidth="1.4" />
          <path d="M-7 1 L-2 6 L8 -6" fill="none" stroke="#64F4C3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'boss_ready':
      return (
        <g>
          <polygon
            points="0,-25 22,-11 22,11 0,25 -22,11 -22,-11"
            fill="#2E1065"
            stroke="#C084FC"
            strokeWidth="2.6"
          />
          <path d="M-7 7 L7 -7 M7 7 L-7 -7" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'practice_quest':
      return (
        <g>
          <rect
            x="-18"
            y="-18"
            width="36"
            height="36"
            rx="8"
            transform="rotate(45)"
            fill="#0F172A"
            stroke="#22D3EE"
            strokeWidth="2.5"
          />
          <path d="M-6 -3 L-2 0 L-6 3 M1 4 H7" fill="none" stroke="#64F4C3" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'checkpoint':
      return (
        <g>
          <polygon
            points="-13,-21 13,-21 24,0 13,21 -13,21 -24,0"
            fill="#17223B"
            stroke="#FBBF24"
            strokeWidth="2.5"
          />
          <path d="M-4 9 V-9 L7 -4 L-4 1" fill="#FBBF24" />
        </g>
      );
    default:
      return (
        <g>
          <circle cx="0" cy="0" r="22" fill="#17223B" stroke={accent} strokeWidth="2.5" />
          <circle cx="0" cy="0" r="7" fill={accent} />
        </g>
      );
  }
}

export function WorldJourneyMap({
  worldIndex,
  user,
  onOpenQuest,
  onOpenArena,
  onOpenBoss,
}: WorldJourneyMapProps) {
  const world = worlds[worldIndex];
  const theme = WORLD_THEMES[worldIndex] ?? WORLD_THEMES[0];
  const levelIds = world?.levelIds ?? [];
  const routeSeq = getRoute(user.role).sequence;

  const defaultEligible =
    levelIds.find(
      (id) => !isLevelCompleted(id, user) && getMissingPrerequisites(id, user).length === 0
    ) ??
    levelIds.find((id) => getMissingPrerequisites(id, user).length === 0) ??
    levelIds[0];

  const [selectedId, setSelectedId] = useState<string>(defaultEligible ?? 'P1');
  const [characterNodeId, setCharacterNodeId] = useState<string>(defaultEligible ?? 'P1');

  useEffect(() => {
    const nextNode = defaultEligible ?? 'P1';
    setSelectedId(nextNode);
    setCharacterNodeId(nextNode);
  }, [worldIndex, defaultEligible]);

  const selectedLevel = levelsById[selectedId];
  const selectedMissing = selectedLevel ? getMissingPrerequisites(selectedLevel.id, user) : [];
  const selectedCompleted = selectedLevel ? isLevelCompleted(selectedLevel.id, user) : false;
  const selectedArchetype = selectedLevel
    ? getQuestNodeArchetype(selectedLevel.id, user)
    : 'learning_quest';

  const charCoords = NODE_COORDS[characterNodeId] ?? NODE_COORDS[levelIds[0]] ?? { x: 90, y: 230 };

  const handleSelectNode = (levelId: string) => {
    setSelectedId(levelId);
    if (getMissingPrerequisites(levelId, user).length === 0) {
      setCharacterNodeId(levelId);
    }
  };

  return (
    <div className="space-y-4">
      {/* Themed Interactive Journey Canvas */}
      <div className="sb-card relative overflow-hidden">
        {/* Atmospheric World Backdrop */}
        <div className="pointer-events-none absolute inset-0 opacity-25">
          <WorldLandscape worldIndex={worldIndex} />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#080D1A]/75 via-[#080D1A]/65 to-[#080D1A]/90" />

        {/* Node Type Legend */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#A8B3CF]/15 px-4 py-3 text-[11px] text-[#A8B3CF]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 text-[#F8FAFC]">
              <Compass className="h-3.5 w-3.5 text-[#7DD3FC]" /> Learning
            </span>
            <span className="inline-flex items-center gap-1 text-[#F8FAFC]">
              <Code2 className="h-3.5 w-3.5 text-[#22D3EE]" /> Practice
            </span>
            <span className="inline-flex items-center gap-1 text-[#F8FAFC]">
              <Flag className="h-3.5 w-3.5 text-[#FBBF24]" /> Checkpoint
            </span>
            <span className="inline-flex items-center gap-1 text-[#F8FAFC]">
              <Swords className="h-3.5 w-3.5 text-[#C084FC]" /> Boss Battle
            </span>
            <span className="inline-flex items-center gap-1 text-[#F8FAFC]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#64F4C3]" /> Completed
            </span>
          </div>
          <span className="font-mono text-[#64F4C3]">
            Click an eligible node to move explorer
          </span>
        </div>

        {/* Scrollable / Responsive SVG Path */}
        <div className="relative z-10 overflow-x-auto p-3 sm:p-4">
          <svg
            viewBox="0 0 940 470"
            className="min-w-[680px] w-full select-none"
            aria-label={`${world?.name} connected quest journey map`}
          >
            {/* Connecting Prerequisite Curves inside this World */}
            <g aria-hidden="true">
              {levelIds.map((id) => {
                const lvl = levelsById[id];
                const to = NODE_COORDS[id];
                if (!lvl || !to) return null;

                return lvl.requires
                  .filter((reqId) => levelIds.includes(reqId))
                  .map((reqId) => {
                    const from = NODE_COORDS[reqId];
                    if (!from) return null;
                    const midX = (from.x + to.x) / 2;
                    const d = `M ${from.x} ${from.y} C ${midX} ${from.y}, ${midX} ${to.y}, ${to.x} ${to.y}`;
                    const unlocked = isLevelCompleted(reqId, user);
                    return (
                      <g key={`${reqId}-${id}`}>
                        <path
                          d={d}
                          fill="none"
                          stroke={unlocked ? theme.palette.primary : '#334155'}
                          strokeWidth={unlocked ? 4 : 2.5}
                          strokeOpacity={unlocked ? 0.35 : 0.45}
                        />
                        <path
                          d={d}
                          fill="none"
                          stroke={unlocked ? theme.palette.primary : '#64748B'}
                          strokeWidth="2"
                          strokeDasharray={unlocked ? '8 6' : '4 6'}
                          className={unlocked ? 'sb-path-flow' : undefined}
                        />
                      </g>
                    );
                  });
              })}
            </g>

            {/* Quest Nodes */}
            {levelIds.map((id, idx) => {
              const lvl = levelsById[id];
              const pt = NODE_COORDS[id];
              if (!lvl || !pt) return null;

              const missing = getMissingPrerequisites(id, user);
              const locked = missing.length > 0;
              const archetype = getQuestNodeArchetype(id, user);
              const isSelected = selectedId === id;
              const onRoute = routeSeq.includes(id);

              return (
                <g
                  key={id}
                  transform={`translate(${pt.x} ${pt.y})`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Level ${id}: ${lvl.title}, ${lvl.difficulty}, ${lvl.xp} XP, Boss ${lvl.boss.name}`}
                  onClick={() => handleSelectNode(id)}
                  onDoubleClick={() => onOpenQuest(id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectNode(id);
                    }
                  }}
                  className="cursor-pointer outline-none"
                >
                  {isSelected && (
                    <circle
                      cx="0"
                      cy="0"
                      r="33"
                      fill="none"
                      stroke="#F8FAFC"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />
                  )}
                  {onRoute && (
                    <circle
                      cx="0"
                      cy="0"
                      r="29"
                      fill="none"
                      stroke="#64F4C3"
                      strokeWidth="1.5"
                      opacity="0.7"
                    />
                  )}

                  <NodeGlyph
                    archetype={archetype}
                    locked={locked}
                    accent={theme.palette.primary}
                  />

                  {/* Level ID Badge */}
                  <g transform="translate(0 -34)">
                    <rect
                      x="-22"
                      y="-9"
                      width="44"
                      height="17"
                      rx="6"
                      fill="#080D1A"
                      stroke={theme.palette.primary}
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      fill="#FBBF24"
                      fontFamily="monospace"
                      fontSize="10"
                      fontWeight="700"
                    >
                      #{idx + 1} {id}
                    </text>
                  </g>

                  {/* Topic Name + XP + Boss Tag underneath */}
                  <g transform="translate(0 38)">
                    <text
                      x="0"
                      y="0"
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="11.5"
                      fontWeight="700"
                      fontFamily="Space Grotesk, sans-serif"
                    >
                      {lvl.title.length > 20 ? `${lvl.title.slice(0, 19)}…` : lvl.title}
                    </text>
                    <text
                      x="0"
                      y="14"
                      textAnchor="middle"
                      fill="#A8B3CF"
                      fontSize="9.5"
                      fontFamily="monospace"
                    >
                      {lvl.difficulty} · {lvl.xp} XP · {lvl.boss.name}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Animated Player Character travelling smoothly between eligible nodes */}
            <g
              aria-hidden="true"
              style={{
                transform: `translate(${charCoords.x - 52}px, ${charCoords.y - 54}px)`,
                transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <ellipse cx="22" cy="48" rx="14" ry="4" fill="#64F4C3" opacity="0.45" />
              <g transform="scale(0.42)">
                <PersonGraphic profile={user} />
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* Selected Quest Node Inspector Bar */}
      {selectedLevel && (
        <div className="sb-card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-bold text-[#FBBF24]">{selectedLevel.id}</span>
              <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
              <span className="font-mono text-[#A8B3CF]">{selectedLevel.difficulty}</span>
              <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
              <span className="font-mono text-[#64F4C3]">{selectedLevel.xp} XP</span>
              <span className="text-[#A8B3CF]" aria-hidden="true">·</span>
              <span className="font-mono text-[#C084FC]">
                Boss: {selectedLevel.boss.name}
              </span>
              {selectedCompleted ? (
                <span className="font-mono font-semibold text-[#64F4C3]">· Completed</span>
              ) : selectedMissing.length > 0 ? (
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FBBF24]">
                  · <Lock className="h-3 w-3" /> Needs {selectedMissing.join(', ')}
                </span>
              ) : (
                <span className="font-mono font-semibold text-[#22D3EE]">
                  · {selectedArchetype.replace('_', ' ')}
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-[#F8FAFC]">{selectedLevel.title}</h2>
            <p className="m-0 text-xs text-[#A8B3CF]">{selectedLevel.objective}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button variant="primary" size="sm" onClick={() => onOpenQuest(selectedLevel.id)}>
              <span>{selectedMissing.length > 0 ? 'Preview Quest' : 'Open Quest'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
            <Button variant="secondary" size="sm" onClick={() => onOpenArena(selectedLevel.id)}>
              <Code2 className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span>Arena</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={() => onOpenBoss(selectedLevel.id)}>
              <Swords className="h-3.5 w-3.5 text-[#C084FC]" />
              <span>Boss</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
