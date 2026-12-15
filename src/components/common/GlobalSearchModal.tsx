import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, Map, Award, FolderGit2, X, ArrowRight } from 'lucide-react';
import { levels, worlds, ACHIEVEMENTS } from '../../data/loadCurriculum';
import { PROJECT_CATALOG } from '../../data/projectCatalog';
import type { UserProfile } from '../../types/curriculum';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
}

export function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const matchingWorlds = q
    ? worlds.filter((w, idx) => w.name.toLowerCase().includes(q) || `world ${idx + 1}`.includes(q))
    : worlds.slice(0, 3);

  const matchingLevels = q
    ? levels.filter(
        (l) =>
          l.id.toLowerCase().includes(q) ||
          l.title.toLowerCase().includes(q) ||
          (l.topics && l.topics.toLowerCase().includes(q)) ||
          l.world.toLowerCase().includes(q)
      ).slice(0, 6)
    : levels.slice(0, 4);

  const matchingProjects = q
    ? PROJECT_CATALOG.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.skills.some((s: string) => s.toLowerCase().includes(q))
      ).slice(0, 4)
    : PROJECT_CATALOG.slice(0, 3);

  const matchingAchievements = q
    ? ACHIEVEMENTS.filter((a) => a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)).slice(0, 4)
    : ACHIEVEMENTS.slice(0, 3);

  const handleSelect = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-[#040711]/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-[#22D3EE]/30 bg-[#0D1528] shadow-2xl shadow-[#22D3EE]/10 overflow-hidden">
        <div className="flex items-center gap-3 border-b border-[#A8B3CF]/15 px-4 py-3.5">
          <Search className="h-5 w-5 text-[#22D3EE]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search worlds, lessons, topics, projects, achievements..."
            className="w-full bg-transparent text-base text-[#F8FAFC] placeholder-[#A8B3CF]/60 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-mono text-[#A8B3CF] hover:text-[#F8FAFC]"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#A8B3CF] hover:bg-[#17223B] hover:text-[#F8FAFC]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-6">
          {matchingLevels.length > 0 && (
            <div>
              <div className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
                Learning Quests & Lessons
              </div>
              <div className="space-y-1.5">
                {matchingLevels.map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => handleSelect(`/quest/${lvl.id}`)}
                    className="flex w-full items-center justify-between rounded-xl border border-transparent bg-[#141E33] px-3.5 py-2.5 text-left transition-colors hover:border-[#64F4C3]/40 hover:bg-[#1B2A4A]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#64F4C3]">{lvl.id}</span>
                        <span className="text-sm font-semibold text-[#F8FAFC]">{lvl.title}</span>
                      </div>
                      <div className="mt-0.5 text-xs text-[#A8B3CF] truncate max-w-md">{lvl.world} · {lvl.difficulty}</div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#A8B3CF] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingWorlds.length > 0 && (
            <div>
              <div className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                Learning Worlds
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {matchingWorlds.map((w, idx) => (
                  <button
                    key={w.name}
                    type="button"
                    onClick={() => handleSelect('/worlds')}
                    className="flex flex-col rounded-xl border border-[#A8B3CF]/15 bg-[#141E33] p-3 text-left transition-colors hover:border-[#22D3EE]/40 hover:bg-[#1B2A4A]"
                  >
                    <span className="font-mono text-[11px] font-bold text-[#22D3EE]">World {idx + 1}</span>
                    <span className="mt-1 text-sm font-semibold text-[#F8FAFC] truncate">{w.name}</span>
                    <span className="mt-0.5 text-xs text-[#A8B3CF] truncate">{w.levelIds.length} Levels</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingProjects.length > 0 && (
            <div>
              <div className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
                Project Arena
              </div>
              <div className="space-y-1.5">
                {matchingProjects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelect('/projects')}
                    className="flex w-full items-center justify-between rounded-xl border border-transparent bg-[#141E33] px-3.5 py-2.5 text-left transition-colors hover:border-[#FBBF24]/40 hover:bg-[#1B2A4A]"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#F8FAFC]">{p.title}</div>
                      <div className="text-xs text-[#A8B3CF] truncate max-w-md">{p.description}</div>
                    </div>
                    <FolderGit2 className="h-4 w-4 text-[#FBBF24] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingAchievements.length > 0 && (
            <div>
              <div className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#F472B6]">
                Achievements & Trophies
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {matchingAchievements.map((ach) => (
                  <button
                    key={ach.id}
                    type="button"
                    onClick={() => handleSelect('/achievements')}
                    className="flex flex-col rounded-xl border border-[#A8B3CF]/15 bg-[#141E33] p-3 text-left transition-colors hover:border-[#F472B6]/40 hover:bg-[#1B2A4A]"
                  >
                    <span className="text-xs font-bold text-[#F472B6] truncate">{ach.title}</span>
                    <span className="mt-1 text-xs text-[#A8B3CF] line-clamp-2">{ach.description}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#A8B3CF]/15 bg-[#080D1A] px-4 py-2.5 text-xs text-[#A8B3CF]">
          <span>Tip: Press ESC to close search</span>
          <span className="font-mono">SECOND BELL v2.0</span>
        </div>
      </div>
    </div>
  );
}
