import { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardCheck, Link2, ShieldAlert } from 'lucide-react';
import type { Challenge, Level, PracticalSubmission } from '../../types/curriculum';
import { Button } from '../ui/Button';

interface NonCodingTaskPanelProps {
  level: Level;
  challenge: Challenge;
  savedSubmission?: PracticalSubmission;
  runtimeNotice: string;
  isVerified: boolean;
  onSaveSubmission: (submission: PracticalSubmission, markVerified: boolean) => void;
}

export function NonCodingTaskPanel({
  level,
  challenge,
  savedSubmission,
  runtimeNotice,
  isVerified,
  onSaveSubmission,
}: NonCodingTaskPanelProps) {
  const checklistItems = [
    ...(challenge.tests.map(
      (t) => `${t.input ? `${t.input}: ` : ''}${t.expected}`
    ) ?? []),
    ...(level.pass ? [`Level pass criterion: ${level.pass}`] : []),
  ];

  const [answerText, setAnswerText] = useState(
    savedSubmission?.code ?? level.starter ?? ''
  );
  const [notesText, setNotesText] = useState(savedSubmission?.notes ?? '');
  const [evidenceUrl, setEvidenceUrl] = useState(savedSubmission?.evidenceUrl ?? '');
  const [checks, setChecks] = useState<boolean[]>(() =>
    checklistItems.map((_, i) => Boolean(savedSubmission?.checklist?.[i]))
  );

  useEffect(() => {
    setAnswerText(savedSubmission?.code ?? level.starter ?? '');
    setNotesText(savedSubmission?.notes ?? '');
    setEvidenceUrl(savedSubmission?.evidenceUrl ?? '');
    setChecks(checklistItems.map((_, i) => Boolean(savedSubmission?.checklist?.[i])));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.id, challenge.name]);

  const allChecklistChecked =
    checklistItems.length === 0 || checks.every(Boolean);
  const hasGenuineContent =
    answerText.trim().length >= 12 || notesText.trim().length >= 12;

  const statusLabel = isVerified
    ? 'Self-Assessed (Verified Locally)'
    : savedSubmission?.status ?? 'Pending Review';

  const handleSave = (verifyNow: boolean) => {
    onSaveSubmission(
      {
        code: answerText,
        language: level.language ?? 'Structured Task',
        status: verifyNow ? 'Self-Assessed' : 'Pending Review',
        evidenceUrl: evidenceUrl.trim() || undefined,
        notes: notesText.trim() || undefined,
        checklist: checks,
        updatedAt: new Date().toISOString(),
      },
      verifyNow
    );
  };

  return (
    <div className="space-y-4">
      {/* Honest Verification Origin Banner */}
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 p-3.5 text-xs">
        <div className="flex items-start gap-2.5 text-[#FDE68A]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" />
          <div>
            <strong className="block font-mono uppercase tracking-wider text-[#FBBF24]">
              Verification Mode · {statusLabel}
            </strong>
            <span className="mt-0.5 block text-[#F8FAFC]/85">{runtimeNotice}</span>
          </div>
        </div>
      </div>

      {/* Written Solution / Design / Trace Response */}
      <div className="space-y-1.5">
        <label
          htmlFor={`noncoding-answer-${level.id}`}
          className="block font-mono text-xs font-semibold uppercase tracking-wider text-[#22D3EE]"
        >
          Written Answer / Solution Design ({level.language ?? 'Structured'})
        </label>
        <textarea
          id={`noncoding-answer-${level.id}`}
          rows={7}
          value={answerText}
          onChange={(e) => setAnswerText(e.target.value)}
          placeholder={`Write your solution, trace steps, architecture notes, or ${level.language ?? 'task'} implementation for "${challenge.name}"...`}
          className="w-full rounded-[14px] border border-[#A8B3CF]/20 bg-[#060A14] p-3.5 font-mono text-xs leading-relaxed text-[#A7F3D0] placeholder:text-[#A8B3CF]/40"
        />
      </div>

      {/* Structured Trade-offs & Evidence URL */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor={`noncoding-notes-${level.id}`}
            className="block font-mono text-xs font-semibold uppercase tracking-wider text-[#A8B3CF]"
          >
            Edge Cases & Verification Notes
          </label>
          <textarea
            id={`noncoding-notes-${level.id}`}
            rows={3}
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            placeholder="Document boundary checks, observed command output, or known limitations..."
            className="w-full rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] p-3 text-xs text-[#F8FAFC] placeholder:text-[#A8B3CF]/40"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`noncoding-evidence-${level.id}`}
            className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#A8B3CF]"
          >
            <Link2 className="h-3.5 w-3.5 text-[#22D3EE]" />
            <span>Evidence Link (Optional Repo / Doc URL)</span>
          </label>
          <input
            id={`noncoding-evidence-${level.id}`}
            type="url"
            value={evidenceUrl}
            onChange={(e) => setEvidenceUrl(e.target.value)}
            placeholder="https://github.com/..."
            className="w-full rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] px-3 py-2 font-mono text-xs text-[#F8FAFC] placeholder:text-[#A8B3CF]/40"
          />
          <p className="m-0 text-[11px] text-[#A8B3CF]">
            Submitting a link records a local draft; reviewer verification requires manual
            inspection.
          </p>
        </div>
      </div>

      {/* Assessment Rubric Checklist */}
      {checklistItems.length > 0 && (
        <div className="space-y-2 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-4">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#64F4C3]">
            <ClipboardCheck className="h-4 w-4" />
            <span>Self-Assessment Rubric Checklist</span>
          </div>
          <div className="space-y-2">
            {checklistItems.map((item, idx) => (
              <label
                key={idx}
                className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#A8B3CF]/10 bg-[#10182B]/80 px-3 py-2 text-xs text-[#F8FAFC]"
              >
                <input
                  type="checkbox"
                  checked={Boolean(checks[idx])}
                  onChange={(e) =>
                    setChecks((prev) =>
                      checklistItems.map((_, i) =>
                        i === idx ? e.target.checked : Boolean(prev[i])
                      )
                    )
                  }
                  className="mt-0.5 shrink-0"
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Save Draft vs Self-Verified Submission */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A8B3CF]/15 pt-3">
        <Button
          variant="secondary"
          size="sm"
          disabled={!hasGenuineContent}
          onClick={() => handleSave(false)}
        >
          Save Pending Review Draft
        </Button>

        <Button
          variant={isVerified ? 'gold' : 'primary'}
          size="sm"
          disabled={!hasGenuineContent || !allChecklistChecked}
          onClick={() => handleSave(true)}
        >
          <CheckCircle2 className="h-4 w-4" />
          {isVerified
            ? 'Self-Assessment Recorded (Update)'
            : 'Verify Self-Assessment & Save'}
        </Button>
      </div>
    </div>
  );
}
