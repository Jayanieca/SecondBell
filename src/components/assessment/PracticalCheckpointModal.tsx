import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Play, ShieldCheck, Swords } from 'lucide-react';
import { levelsById } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import {
  classifyLevelRuntime,
  executeWorkspaceCode,
  isExecutableTestCase,
} from '../../utils/isolatedRunner';
import { CodeEditorPane } from '../arena/CodeEditorPane';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/ToastProvider';

interface PracticalCheckpointModalProps {
  open: boolean;
  levelId: string | null;
  user: UserProfile;
  onClose: () => void;
  onPassPractical: (levelId: string, exerciseIdx: number) => void;
  onPassBoss: (levelId: string, cleared: boolean) => void;
  onRecordQuiz?: (levelId: string, score: number, total?: number) => void;
}

export function PracticalCheckpointModal({
  open,
  levelId,
  user,
  onClose,
  onPassPractical,
  onPassBoss,
  onRecordQuiz,
}: PracticalCheckpointModalProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const level = levelId ? levelsById[levelId] : undefined;
  const runtimeInfo = useMemo(
    () => (level ? classifyLevelRuntime(level) : null),
    [level]
  );

  const [stage, setStage] = useState<'practical' | 'boss'>('practical');
  const [practicalCode, setPracticalCode] = useState(level?.starter ?? '');
  const [bossCode, setBossCode] = useState(level?.starter ?? '');
  const [running, setRunning] = useState(false);
  const [practicalPassed, setPracticalPassed] = useState(false);
  const [bossPassed, setBossPassed] = useState(false);
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    if (!open || !level) return;
    setStage('practical');
    setPracticalCode(level.starter ?? '');
    setBossCode(level.starter ?? '');
    setRunning(false);
    setPracticalPassed(false);
    setBossPassed(false);
    setFeedback('');
  }, [open, level]);

  if (!open || !level || !runtimeInfo) return null;

  const challenge = level.practice[0];
  const executablePractical =
    runtimeInfo.canExecuteInBrowser &&
    challenge.tests.some((t) =>
      isExecutableTestCase(t, runtimeInfo.runtimeKind, level.id)
    );
  const executableBoss =
    runtimeInfo.canExecuteInBrowser &&
    level.boss.tests.some((t) =>
      isExecutableTestCase(t, runtimeInfo.runtimeKind, level.id)
    );

  const handleRunPracticalCheckpoint = async () => {
    setRunning(true);
    setFeedback('');
    const res = await executeWorkspaceCode({
      level,
      code: practicalCode,
      customStdin: challenge.tests[0]?.input ?? '',
      tests: challenge.tests,
      runTests: true,
    });
    setRunning(false);

    if (res.overallStatus === 'Passed') {
      setPracticalPassed(true);
      onPassPractical(level.id, 0);
      onPassPractical(level.id, 1);
      setStage('boss');
      setFeedback('Practical checkpoint passed! Now clear the Boss verification below.');
      showToast('Stage 1 Passed', 'Advance to Boss Checkpoint.', 'success');
    } else {
      setFeedback(
        res.stderr ||
          'Practical checkpoint did not pass all tests yet. Review and retry, or study the lesson.'
      );
    }
  };

  const handleRunBossCheckpoint = async () => {
    setRunning(true);
    setFeedback('');
    const res = await executeWorkspaceCode({
      level,
      code: bossCode,
      customStdin: level.boss.tests[0]?.input ?? '',
      tests: level.boss.tests,
      runTests: true,
    });
    setRunning(false);

    if (res.overallStatus === 'Passed') {
      setBossPassed(true);
      onPassBoss(level.id, true);
      // Record conceptual threshold only alongside verified practical + boss mastery
      if ((user.scores[level.id] ?? 0) < 4 && onRecordQuiz) {
        onRecordQuiz(level.id, 4, 5);
      }
      setFeedback(
        `Checkpoint complete! ${level.id} (${level.xp} XP) is now verified in your Skill Passport.`
      );
      showToast(
        `Checkpoint Passed: ${level.id}`,
        'Verified practical and boss progression unlocked!',
        'success'
      );
    } else {
      setFeedback(
        res.stderr ||
          'Boss checkpoint did not pass all criteria yet. Repeated diagnostic MCQs cannot bypass this step.'
      );
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Practical Checkpoint · ${level.id}: ${level.title}`}
      subtitle="Pass both the equivalent practical exercise and boss verification to earn verified level progression."
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-[#22D3EE]/25 bg-[#080D1A]/80 p-3 text-xs text-[#A8B3CF]">
          <strong className="text-[#22D3EE]">Verification Integrity:</strong> Diagnostic
          MCQs alone never unlock advanced levels. Repeated diagnostic items do not count as
          independent proof here—only passing live tests or full Boss Battle review grants
          verified progression.
        </div>

        {/* Stage Switcher */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStage('practical')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold ${
              stage === 'practical'
                ? 'border-[#22D3EE] bg-[#17223B] text-[#F8FAFC]'
                : practicalPassed
                ? 'border-[#64F4C3]/40 bg-[#64F4C3]/10 text-[#64F4C3]'
                : 'border-[#A8B3CF]/20 bg-[#080D1A] text-[#A8B3CF]'
            }`}
          >
            {practicalPassed && <CheckCircle2 className="h-3.5 w-3.5" />}
            <span>1. Practical Check</span>
          </button>

          <button
            type="button"
            onClick={() => setStage('boss')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-semibold ${
              stage === 'boss'
                ? 'border-[#8B5CF6] bg-[#17223B] text-[#F8FAFC]'
                : bossPassed
                ? 'border-[#64F4C3]/40 bg-[#64F4C3]/10 text-[#64F4C3]'
                : 'border-[#A8B3CF]/20 bg-[#080D1A] text-[#A8B3CF]'
            }`}
          >
            <Swords className="h-3.5 w-3.5" />
            <span>2. Boss Check ({level.boss.name})</span>
          </button>
        </div>

        {stage === 'practical' ? (
          <div className="space-y-3">
            <div className="text-sm text-[#F8FAFC]">
              <strong className="text-[#64F4C3]">{challenge.name}:</strong> {challenge.task}
            </div>

            {executablePractical ? (
              <>
                <CodeEditorPane
                  value={practicalCode}
                  onChange={setPracticalCode}
                  language={runtimeInfo.defaultEditorLanguage}
                  minHeight="200px"
                  ariaLabel="Practical checkpoint code editor"
                />
                <div className="flex flex-wrap justify-between gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={running}
                    onClick={handleRunPracticalCheckpoint}
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{running ? 'Verifying...' : 'Run Practical Checkpoint'}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onClose();
                      navigate(`/arena/${level.id}`);
                    }}
                  >
                    Open Full Coding Arena
                  </Button>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 p-4 text-xs text-[#FDE68A]">
                <p className="m-0">
                  {level.language ?? 'This level'} uses structured rubric or local sandbox
                  verification. Complete it inside the Coding Arena and Boss Battle
                  workspaces to record verified evidence.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      onClose();
                      navigate(`/arena/${level.id}`);
                    }}
                  >
                    <span>Go to {level.id} Coding Arena</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-sm text-[#F8FAFC]">
              <strong className="text-[#C4B5FD]">{level.boss.name}:</strong>{' '}
              {level.boss.task}
            </div>

            {executableBoss ? (
              <>
                <CodeEditorPane
                  value={bossCode}
                  onChange={setBossCode}
                  language={runtimeInfo.defaultEditorLanguage}
                  minHeight="200px"
                  ariaLabel="Boss checkpoint code editor"
                />
                <div className="flex flex-wrap justify-between gap-2">
                  <Button
                    variant="violet"
                    size="sm"
                    disabled={running}
                    onClick={handleRunBossCheckpoint}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>{running ? 'Verifying...' : 'Verify Boss Checkpoint'}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onClose();
                      navigate(`/boss/${level.id}`);
                    }}
                  >
                    Open Full Boss Battle
                  </Button>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-4 text-xs text-[#E9D5FF]">
                <p className="m-0">
                  Launch the full Boss Battle workspace for {level.boss.name} to submit your
                  verified criteria.
                </p>
                <Button
                  variant="violet"
                  size="sm"
                  className="mt-3"
                  onClick={() => {
                    onClose();
                    navigate(`/boss/${level.id}`);
                  }}
                >
                  <span>Open {level.boss.name} Encounter</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>
        )}

        {feedback && (
          <div className="rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] p-3 text-xs text-[#F8FAFC]">
            {feedback}
          </div>
        )}
      </div>
    </Modal>
  );
}
