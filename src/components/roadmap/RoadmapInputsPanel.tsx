import { AlertTriangle, CheckCircle2, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { getRoleBlueprint } from '../../data/diagnosticBank';
import { roles } from '../../data/loadCurriculum';
import type {
  RoadmapConfig,
  RoadmapFocusPreference,
  StudentBackground,
  StudyAvailabilityPreset,
  TargetTimelinePreset,
  UserProfile,
} from '../../types/curriculum';
import type { CareerRoadmapPlan } from '../../utils/roadmapEngine';

interface RoadmapInputsPanelProps {
  user: UserProfile;
  plan: CareerRoadmapPlan;
  onChangeRole: (role: string) => void;
  onUpdateConfig: (patch: Partial<RoadmapConfig>) => void;
  onSaveBackground: (bg: StudentBackground) => void;
  onResetHourOverrides: () => void;
}

const AVAILABILITY_OPTIONS: { id: StudyAvailabilityPreset; label: string; desc: string }[] = [
  { id: '30_min_day', label: '30 min / day', desc: '~3.5 hrs/wk' },
  { id: '1_hour_day', label: '1 hour / day', desc: '~7 hrs/wk' },
  { id: '2_hours_day', label: '2 hours / day', desc: '~14 hrs/wk' },
  { id: 'custom', label: 'Custom weekly', desc: 'Set hrs/wk' },
];

const TIMELINE_OPTIONS: { id: TargetTimelinePreset; label: string }[] = [
  { id: '2_weeks', label: '2 weeks' },
  { id: '4_weeks', label: '4 weeks' },
  { id: '8_weeks', label: '8 weeks' },
  { id: '12_weeks', label: '12 weeks' },
  { id: 'custom_date', label: 'Custom date' },
];

const FOCUS_OPTIONS: { id: RoadmapFocusPreference; label: string; desc: string }[] = [
  {
    id: 'gaps_first',
    label: 'Fix Skill Gaps First',
    desc: 'Prioritise missing foundations & revision while obeying prerequisites',
  },
  {
    id: 'practical_first',
    label: 'Hands-On Practical First',
    desc: 'Prioritise levels ready for Coding Arena & Boss verification',
  },
  {
    id: 'balanced_route',
    label: 'Official Route Order',
    desc: 'Follow the standard curriculum track order step-by-step',
  },
];

const PROJECT_EXPERIENCE_OPTIONS: {
  id: StudentBackground['projectExperience'];
  label: string;
}[] = [
  { id: 'none', label: 'No projects yet' },
  { id: 'labs', label: 'Course labs only' },
  { id: 'few_projects', label: '1–2 personal projects' },
  { id: 'production', label: 'Shipped or internship project' },
];

export function RoadmapInputsPanel({
  user,
  plan,
  onChangeRole,
  onUpdateConfig,
  onSaveBackground,
  onResetHourOverrides,
}: RoadmapInputsPanelProps) {
  const cfg = user.roadmapConfig;
  const customOverrideCount = Object.keys(cfg.levelHourOverrides ?? {}).length;

  return (
    <section className="rounded-[18px] border border-[#A8B3CF]/20 bg-[#10182B] p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#22D3EE]" />
          <h2 className="text-base font-bold text-[#F8FAFC]">
            Personalised Roadmap Inputs & Study Schedule
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#A8B3CF]">
          <span>
            Diagnostic attempts:{' '}
            <strong className="font-mono text-[#F8FAFC] tabular-nums">
              {user.diagnosticHistory.length}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Capstone draft:{' '}
            <strong className="text-[#F8FAFC]">
              {plan.summary.capstoneDraftSaved ? 'Saved' : 'Not saved'}
            </strong>
          </span>
          {customOverrideCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onResetHourOverrides}
                className="inline-flex items-center gap-1 text-[#22D3EE] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset {customOverrideCount} custom estimate(s)</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Career Switcher (preserves all completed levels & XP) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#F8FAFC]">Target Career Path</span>
          <span className="text-[#A8B3CF]">
            Switching paths preserves all verified levels, XP, and achievements.
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {roles.map((roleName) => {
            const active = roleName === user.role;
            return (
              <button
                key={roleName}
                type="button"
                onClick={() => {
                  if (!active) onChangeRole(roleName);
                }}
                className={`min-h-[42px] sm:min-h-[36px] whitespace-nowrap shrink-0 rounded-[10px] border px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#64F4C3] bg-[#64F4C3]/15 text-[#64F4C3]'
                    : 'border-[#A8B3CF]/20 bg-[#17223B]/60 text-[#A8B3CF] hover:text-[#F8FAFC]'
                }`}
              >
                {getRoleBlueprint(roleName).displayName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Schedule & Preferences Controls */}
      <div className="grid gap-5 border-t border-[#A8B3CF]/15 pt-4 lg:grid-cols-3">
        {/* Weekly Learning Availability */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-[#F8FAFC]">
            Weekly Learning Availability
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {AVAILABILITY_OPTIONS.map((opt) => {
              const active = cfg.availabilityPreset === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateConfig({ availabilityPreset: opt.id })}
                  className={`min-h-[48px] rounded-[10px] border px-2.5 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#F8FAFC]'
                      : 'border-[#A8B3CF]/20 bg-[#17223B]/50 text-[#A8B3CF] hover:text-[#F8FAFC]'
                  }`}
                >
                  <div className="font-semibold">{opt.label}</div>
                  <div className="text-[11px] opacity-80">{opt.desc}</div>
                </button>
              );
            })}
          </div>
          {cfg.availabilityPreset === 'custom' && (
            <label className="mt-2 flex items-center justify-between gap-2 text-xs text-[#A8B3CF]">
              <span>Custom hours per week:</span>
              <input
                type="number"
                min={1}
                max={40}
                step={0.5}
                value={cfg.customWeeklyHours}
                onChange={(e) =>
                  onUpdateConfig({
                    customWeeklyHours: Math.max(1, Math.min(40, Number(e.target.value) || 1)),
                  })
                }
                className="w-20 rounded-[8px] border border-[#22D3EE]/40 bg-[#17223B] px-2.5 py-1 font-mono text-xs text-[#F8FAFC] tabular-nums"
              />
            </label>
          )}
        </div>

        {/* Target Timeline */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-[#F8FAFC]">
            Target Timeline (Estimate Only)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {TIMELINE_OPTIONS.map((opt) => {
              const active = cfg.timelinePreset === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateConfig({ timelinePreset: opt.id })}
                  className={`min-h-[40px] sm:min-h-[34px] whitespace-nowrap shrink-0 rounded-[10px] border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#F8FAFC]'
                      : 'border-[#A8B3CF]/20 bg-[#17223B]/50 text-[#A8B3CF] hover:text-[#F8FAFC]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          {cfg.timelinePreset === 'custom_date' && (
            <label className="mt-2 block text-xs text-[#A8B3CF]">
              Target completion date:
              <input
                type="date"
                value={cfg.customTargetDate}
                onChange={(e) => onUpdateConfig({ customTargetDate: e.target.value })}
                className="mt-1 block w-full rounded-[8px] border border-[#22D3EE]/40 bg-[#17223B] px-2.5 py-1.5 font-mono text-xs text-[#F8FAFC]"
              />
            </label>
          )}

          {/* Realism feedback */}
          <div
            className={`mt-2 flex items-start gap-2 rounded-[10px] border px-3 py-2 text-xs ${
              plan.schedule.isRealistic
                ? 'border-[#64F4C3]/25 bg-[#64F4C3]/10 text-[#A7F3D0]'
                : 'border-[#FBBF24]/40 bg-[#FBBF24]/10 text-[#FDE68A]'
            }`}
          >
            {plan.schedule.isRealistic ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64F4C3]" />
            ) : (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24]" />
            )}
            <span>
              {plan.schedule.isRealistic
                ? `Fits ${plan.schedule.targetWeeks}-week target (~${plan.schedule.weeksNeeded} wks estimated).`
                : `Tight schedule: needs ~${plan.schedule.weeksNeeded} wks at ${plan.schedule.weeklyHours}h/wk. Prerequisites kept intact.`}
            </span>
          </div>
        </div>

        {/* Learning Preferences & Project Experience */}
        <div className="space-y-2.5">
          <div>
            <label className="block text-xs font-semibold text-[#F8FAFC]">
              Ordering Preference
              <select
                value={cfg.focusPreference}
                onChange={(e) =>
                  onUpdateConfig({
                    focusPreference: e.target.value as RoadmapFocusPreference,
                  })
                }
                className="mt-1 block min-h-[44px] sm:min-h-[38px] w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-xs text-[#F8FAFC]"
              >
                {FOCUS_OPTIONS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
            <span className="mt-1 block text-[11px] text-[#A8B3CF]">
              {FOCUS_OPTIONS.find((f) => f.id === cfg.focusPreference)?.desc}
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#F8FAFC]">
              Project Experience
              <select
                value={user.studentBackground.projectExperience}
                onChange={(e) =>
                  onSaveBackground({
                    ...user.studentBackground,
                    projectExperience: e.target
                      .value as StudentBackground['projectExperience'],
                  })
                }
                className="mt-1 block min-h-[44px] sm:min-h-[38px] w-full rounded-[10px] border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-2 text-xs text-[#F8FAFC]"
              >
                <option value="">Not specified</option>
                {PROJECT_EXPERIENCE_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-xs text-[#E2E8F0]">
            <input
              type="checkbox"
              checked={cfg.showOptionalAdvanced}
              onChange={(e) =>
                onUpdateConfig({ showOptionalAdvanced: e.target.checked })
              }
              className="h-4 w-4 accent-[#64F4C3]"
            />
            <span>Show optional advanced extensions separately</span>
          </label>
        </div>
      </div>
    </section>
  );
}
