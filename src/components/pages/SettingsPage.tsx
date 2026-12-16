import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, RefreshCw, Shield, Sparkles, Trash2 } from 'lucide-react';
import { roles } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import { PlayerAvatar } from '../rpg/PlayerAvatar';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/ToastProvider';

interface SettingsPageProps {
  user: UserProfile;
  memoryOnly: boolean;
  onUpdateUser: (updater: (prev: UserProfile) => UserProfile) => void;
  onResetProgress: () => void;
}

export function SettingsPage({
  user,
  memoryOnly,
  onUpdateUser,
  onResetProgress,
}: SettingsPageProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(user, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `second-bell-profile-${user.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Profile backup downloaded', 'Saved as JSON file.', 'success');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <div>
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
          Profile & Settings
        </span>
        <h1 className="mt-1 text-3xl font-bold text-[#F8FAFC] sm:text-4xl">
          Explorer Preferences
        </h1>
        <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">
          Manage your career goal, accessibility preferences, and cloud or local backup.
        </p>
      </div>

      {/* Profile Overview */}
      <section className="sb-card flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
        <div className="flex flex-col items-start sm:flex-row sm:items-center gap-3.5 sm:gap-4 min-w-0">
          <PlayerAvatar user={user} size="lg" showBadge />
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-[#F8FAFC] break-words">{user.name}</h2>
            <p className="mt-1 mb-0 text-sm text-[#A8B3CF]">
              Career Goal: <strong className="text-[#F8FAFC]">{user.role}</strong>
            </p>
            <p className="mt-1 mb-0 font-mono text-xs text-[#64F4C3]">
              {user.uid
                ? 'Storage: Synced with Cloud Firestore + local browser cache'
                : memoryOnly
                ? 'Storage: Session-only fallback (localStorage unavailable)'
                : 'Storage: Guest progress saved locally in browser'}
            </p>
          </div>
        </div>

        <Button variant="secondary" className="w-full sm:w-auto" onClick={() => navigate('/character')}>
          <Sparkles className="h-4 w-4 text-[#22D3EE]" />
          Customize Character
        </Button>
      </section>

      {/* Career & Accessibility Preferences */}
      <section className="sb-card space-y-5 p-4 sm:p-6">
        <h2 className="text-lg font-bold text-[#F8FAFC]">Learning & Accessibility</h2>

        <label className="block text-sm font-medium text-[#F8FAFC]">
          Active Career Goal
          <select
            value={user.role}
            onChange={(e) => {
              const role = e.target.value;
              onUpdateUser((prev) => ({ ...prev, role }));
              showToast('Career goal updated', role, 'info');
            }}
            className="mt-1.5 min-h-[44px] w-full rounded-[12px] border border-[#A8B3CF]/25 bg-[#17223B] px-3.5 py-2.5 text-sm text-[#F8FAFC]"
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-3">
          <label className="flex min-h-[52px] cursor-pointer items-start gap-3 rounded-xl border border-[#A8B3CF]/15 bg-[#17223B]/50 p-3.5 text-sm">
            <input
              type="checkbox"
              checked={user.preferences.defaultTimedQuiz}
              onChange={(e) =>
                onUpdateUser((prev) => ({
                  ...prev,
                  preferences: {
                    ...prev.preferences,
                    defaultTimedQuiz: e.target.checked,
                  },
                }))
              }
              className="mt-1 shrink-0"
            />
            <div>
              <div className="font-semibold text-[#F8FAFC]">
                Start Knowledge Quests with 15-Minute Timer
              </div>
              <div className="text-xs text-[#A8B3CF]">
                You can still switch to Untimed mode inside any quest.
              </div>
            </div>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#A8B3CF]/15 bg-[#17223B]/50 p-3.5 text-sm">
            <input
              type="checkbox"
              checked={user.preferences.reducedMotion}
              onChange={(e) =>
                onUpdateUser((prev) => ({
                  ...prev,
                  preferences: {
                    ...prev.preferences,
                    reducedMotion: e.target.checked,
                  },
                }))
              }
              className="mt-1 shrink-0"
            />
            <div>
              <div className="font-semibold text-[#F8FAFC]">Reduced Motion</div>
              <div className="text-xs text-[#A8B3CF]">
                Disables route transitions, hover animations, and travel motion.
              </div>
            </div>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#A8B3CF]/15 bg-[#17223B]/50 p-3.5 text-sm">
            <input
              type="checkbox"
              checked={Boolean(user.preferences.instantTravel)}
              onChange={(e) =>
                onUpdateUser((prev) => ({
                  ...prev,
                  preferences: {
                    ...prev.preferences,
                    instantTravel: e.target.checked,
                  },
                }))
              }
              className="mt-1 shrink-0"
            />
            <div>
              <div className="font-semibold text-[#F8FAFC]">Instant Map Travel</div>
              <div className="text-xs text-[#A8B3CF]">
                Jump directly to selected worlds and landmarks without path-walking delays.
              </div>
            </div>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#A8B3CF]/15 bg-[#17223B]/50 p-3.5 text-sm">
            <input
              type="checkbox"
              checked={Boolean(user.preferences.lowPerformanceMode)}
              onChange={(e) =>
                onUpdateUser((prev) => ({
                  ...prev,
                  preferences: {
                    ...prev.preferences,
                    lowPerformanceMode: e.target.checked,
                  },
                }))
              }
              className="mt-1 shrink-0"
            />
            <div>
              <div className="font-semibold text-[#F8FAFC]">Lightweight Map Mode</div>
              <div className="text-xs text-[#A8B3CF]">
                Reduces background particles and ambient environmental animations for lower-power devices.
              </div>
            </div>
          </label>
        </div>
      </section>

      {/* Account Readiness & Local Data */}
      <section className="sb-card space-y-4 p-4 sm:p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#22D3EE]">
          <Shield className="h-4 w-4 shrink-0" />
          <span>Data & Authentication Architecture</span>
        </div>
        <p className="m-0 text-xs text-[#A8B3CF]">
          {user.uid
            ? 'Your Explorer profile, quest history, Skill Passport, and NOVA conversations synchronise with Cloud Firestore through Firebase Authentication while keeping a local cache for fast loading.'
            : 'In Guest mode, SECOND BELL stores your progress locally in this browser. Sign in anytime from the header or sidebar to back up and synchronise your progress to Cloud Firestore.'}
        </p>

        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-2">
          <Button variant="secondary" className="w-full sm:w-auto" onClick={handleExportJson}>
            <Download className="h-4 w-4" />
            Export Profile JSON
          </Button>
          <Button variant="danger" className="w-full sm:w-auto" onClick={() => setConfirmResetOpen(true)}>
            <Trash2 className="h-4 w-4" />
            Reset Local Progress
          </Button>
        </div>
      </section>

      <Modal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Reset all local progress?"
        subtitle="This clears quiz scores, arena self-checks, diagnostics, and capstone drafts stored in this browser."
      >
        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={() => setConfirmResetOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              onResetProgress();
              setConfirmResetOpen(false);
              showToast('Local progress reset', 'Returned to Level 1 guest state.', 'info');
            }}
          >
            <RefreshCw className="h-4 w-4" />
            Confirm Reset
          </Button>
        </div>
      </Modal>
    </div>
  );
}
