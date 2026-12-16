import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Filter,
  FolderGit2,
  Lock,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import {
  db,
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  query,
  where,
  orderBy,
  limit,
  OperationType,
  logFirestoreError,
} from '../../utils/firebase';
import type { ProjectStatus, UserProfile } from '../../types/curriculum';
import { Button } from '../ui/Button';
import { useToast } from '../ui/ToastProvider';
import { serializeForFirestore } from '../../utils/firestoreSerialize';

export interface SubmissionRecord {
  id: string;
  studentUid: string;
  studentName: string;
  projectId: string;
  projectTitle: string;
  category: string;
  repoUrl: string;
  liveUrl?: string;
  notes: string;
  testingEvidence?: string;
  completedMilestones: number[];
  status: ProjectStatus;
  submittedAt: string;
  reviewerFeedback?: string;
  reviewerScore?: number;
  reviewedAt?: string;
  reviewerUid?: string;
}

interface ReviewerWorkspacePageProps {
  user: UserProfile;
}

export function ReviewerWorkspacePage({ user }: ReviewerWorkspacePageProps) {
  const { showToast } = useToast();

  const [isAuthorizedReviewer, setIsAuthorizedReviewer] = useState<boolean>(false);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const [loadingSubmissions, setLoadingSubmissions] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string>('');

  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Review Form state
  const [feedback, setFeedback] = useState<string>('');
  const [rubricScores, setRubricScores] = useState<{
    functionality: number;
    architecture: number;
    testing: number;
    documentation: number;
  }>({
    functionality: 35,
    architecture: 25,
    testing: 20,
    documentation: 15,
  });
  const [processing, setProcessing] = useState<boolean>(false);
  const [mobilePane, setMobilePane] = useState<'queue' | 'detail'>('queue');

  // Check if current user is provisioned in Firestore reviewers/{uid}
  useEffect(() => {
    let cancelled = false;

    async function checkReviewerRole() {
      setCheckingAuth(true);
      setLoadError(null);
      if (!user.uid) {
        if (!cancelled) {
          setIsAuthorizedReviewer(false);
          setCheckingAuth(false);
        }
        return;
      }

      try {
        const reviewerDoc = await getDoc(doc(db, 'reviewers', user.uid));
        if (!cancelled) {
          setIsAuthorizedReviewer(reviewerDoc.exists());
        }
      } catch {
        if (!cancelled) {
          setIsAuthorizedReviewer(false);
        }
      } finally {
        if (!cancelled) {
          setCheckingAuth(false);
        }
      }
    }

    void checkReviewerRole();
    return () => {
      cancelled = true;
    };
  }, [user.uid]);

  // Load real submissions from Firestore based on authenticated role
  useEffect(() => {
    if (checkingAuth) return;
    if (!user.uid) {
      setSubmissions([]);
      setSelectedSubmissionId('');
      return;
    }

    let cancelled = false;

    async function loadFirestoreSubmissions() {
      setLoadingSubmissions(true);
      setLoadError(null);
      try {
        const q = isAuthorizedReviewer
          ? query(collection(db, 'submissions'), orderBy('submittedAt', 'desc'), limit(50))
          : query(
              collection(db, 'submissions'),
              where('studentUid', '==', user.uid),
              limit(50)
            );
        const snap = await getDocs(q);
        const cloudList: SubmissionRecord[] = [];
        snap.forEach((d) => {
          cloudList.push({ id: d.id, ...(d.data() as Omit<SubmissionRecord, 'id'>) });
        });
        cloudList.sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));

        if (!cancelled) {
          setSubmissions(cloudList);
          setSelectedSubmissionId(cloudList[0]?.id || '');
        }
      } catch (err: unknown) {
        logFirestoreError(err, OperationType.LIST, 'submissions');
        if (!cancelled) {
          const msg =
            err instanceof Error ? err.message : 'Unable to query Firestore submissions.';
          setLoadError(msg);
          setSubmissions([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingSubmissions(false);
        }
      }
    }

    void loadFirestoreSubmissions();
    return () => {
      cancelled = true;
    };
  }, [checkingAuth, isAuthorizedReviewer, user.uid]);

  const activeSubmission =
    submissions.find((s) => s.id === selectedSubmissionId) || submissions[0] || null;

  useEffect(() => {
    if (activeSubmission) {
      setFeedback(activeSubmission.reviewerFeedback || '');
      if (typeof activeSubmission.reviewerScore === 'number') {
        const total = activeSubmission.reviewerScore;
        const func = Math.round(total * 0.4);
        const arch = Math.round(total * 0.25);
        const test = Math.round(total * 0.2);
        setRubricScores({
          functionality: func,
          architecture: arch,
          testing: test,
          documentation: Math.max(0, total - func - arch - test),
        });
      }
    }
  }, [activeSubmission]);

  const totalScore =
    rubricScores.functionality +
    rubricScores.architecture +
    rubricScores.testing +
    rubricScores.documentation;

  const handleUpdateStatus = async (newStatus: ProjectStatus) => {
    if (!activeSubmission || !user.uid || !isAuthorizedReviewer) {
      showToast(
        'Reviewer Authorisation Required',
        'Only accounts listed in Firestore reviewers/{uid} can submit official review decisions.',
        'warning'
      );
      return;
    }

    setProcessing(true);

    const now = new Date().toISOString();
    const updatedRecord: SubmissionRecord = {
      ...activeSubmission,
      status: newStatus,
      reviewerFeedback: feedback.trim(),
      reviewerScore: totalScore,
      reviewedAt: now,
      reviewerUid: user.uid,
    };

    try {
      await setDoc(
        doc(db, 'submissions', activeSubmission.id),
        serializeForFirestore(updatedRecord),
        { merge: true }
      );
      setSubmissions((prev) =>
        prev.map((s) => (s.id === activeSubmission.id ? updatedRecord : s))
      );
      showToast(
        `Submission ${newStatus}`,
        `${activeSubmission.studentName} · ${activeSubmission.projectTitle} status updated to ${newStatus} (${totalScore}/100 pts).`,
        newStatus === 'Verified' ? 'success' : 'warning'
      );
    } catch (err: unknown) {
      logFirestoreError(err, OperationType.UPDATE, `submissions/${activeSubmission.id}`);
      const msg = err instanceof Error ? err.message : 'Failed to update review record.';
      showToast('Review Error', msg, 'warning');
    } finally {
      setProcessing(false);
    }
  };

  const filteredSubmissions = submissions.filter((s) => {
    const matchesSearch =
      s.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.projectTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    const matchesCat = categoryFilter === 'All' || s.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCat;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Reviewer Header */}
      <header className="sb-card border-[#8B5CF6]/30 bg-gradient-to-br from-[#13132B] via-[#0D1224] to-[#060A14] p-4 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#C4B5FD]">
              <ShieldCheck className="h-4 w-4 text-[#8B5CF6]" />
              <span>SECOND BELL · Reviewer Evaluation Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
              Project & Practical Verification Workspace
            </h1>
            <p className="max-w-2xl text-xs text-[#A8B3CF]">
              Examine repository code, test coverage, and live prototypes stored in Cloud Firestore. Assign rubric scores and verify credentials against curriculum standards.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[#A8B3CF]/20 bg-[#0A0F1E] px-3.5 py-2 font-mono text-xs">
            <span className="text-[#A8B3CF]">Role:</span>
            {checkingAuth ? (
              <span className="text-[#FBBF24]">Validating credentials...</span>
            ) : !user.uid ? (
              <span className="font-semibold text-[#A8B3CF] flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5" /> Sign-In Required
              </span>
            ) : isAuthorizedReviewer ? (
              <span className="font-semibold text-[#64F4C3] flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" /> Authorized Reviewer
              </span>
            ) : (
              <span className="font-semibold text-[#22D3EE] flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" /> Student Tracking View (Read-Only)
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Security Rule Context Banner */}
      <div className="rounded-xl border border-[#22D3EE]/25 bg-[#0B1528] p-4 text-xs text-[#A8B3CF] flex items-start gap-3">
        <ShieldAlert className="h-4 w-4 text-[#22D3EE] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="text-[#F8FAFC]">Server-Enforced Role & Submission Integrity:</strong>
          <p className="m-0 leading-relaxed">
            {isAuthorizedReviewer
              ? 'Your account is listed in Firestore reviewers/{uid}. All rubric scores and verification updates write directly to the submissions collection.'
              : 'Students cannot approve their own submissions or write to reviewers/. Sign in with an account provisioned in Firestore reviewers/{uid} to unlock review scoring actions.'}
          </p>
        </div>
      </div>

      {!user.uid ? (
        <div className="sb-card p-8 text-center space-y-3">
          <Lock className="h-8 w-8 text-[#A8B3CF] mx-auto" />
          <h2 className="text-lg font-bold text-[#F8FAFC]">Authentication Required</h2>
          <p className="m-0 max-w-md mx-auto text-xs text-[#A8B3CF]">
            Sign in with Google or email via the top navigation bar to view your submitted projects or access authorized reviewer queues.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Mobile / Tablet Queue vs Detail Switcher (< lg) */}
          <div
            className="flex lg:hidden items-center gap-1.5 rounded-[14px] border border-[#A8B3CF]/20 bg-[#0B1222] p-1"
            role="tablist"
            aria-label="Reviewer workspace view"
          >
            <button
              role="tab"
              aria-selected={mobilePane === 'queue'}
              type="button"
              onClick={() => setMobilePane('queue')}
              className={`min-h-[42px] flex-1 rounded-[10px] px-3 py-2 text-xs font-semibold transition-colors ${
                mobilePane === 'queue'
                  ? 'bg-[#8B5CF6] text-[#F8FAFC]'
                  : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
              }`}
            >
              Queue ({filteredSubmissions.length})
            </button>
            <button
              role="tab"
              aria-selected={mobilePane === 'detail'}
              type="button"
              onClick={() => setMobilePane('detail')}
              className={`min-h-[42px] flex-1 rounded-[10px] px-3 py-2 text-xs font-semibold transition-colors ${
                mobilePane === 'detail'
                  ? 'bg-[#8B5CF6] text-[#F8FAFC]'
                  : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
              }`}
            >
              Active Submission
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Column: Submissions Queue */}
            <section className={`lg:col-span-5 space-y-4 ${mobilePane === 'queue' ? 'block' : 'hidden lg:block'}`}>
              <div className="sb-card p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="font-semibold text-[#F8FAFC] flex items-center gap-1.5">
                    <Filter className="h-3.5 w-3.5 text-[#22D3EE]" />{' '}
                    {isAuthorizedReviewer ? 'Submission Queue' : 'My Submissions'} ({filteredSubmissions.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('All');
                      setCategoryFilter('All');
                      setSearchQuery('');
                    }}
                    className="min-h-[36px] px-1 text-[#A8B3CF] hover:text-[#F8FAFC] hover:underline"
                  >
                    Reset Filters
                  </button>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-3.5 sm:top-2.5 h-3.5 w-3.5 text-[#A8B3CF]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search student or project title..."
                    className="w-full min-h-[44px] sm:min-h-[38px] rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] pl-8 pr-3 py-2 text-xs text-[#F8FAFC]"
                  />
                </div>

                <div className="flex flex-col min-[360px]:flex-row gap-2">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="min-h-[44px] sm:min-h-[36px] flex-1 rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] px-2.5 py-1.5 text-xs text-[#F8FAFC]"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending Review">Pending Review</option>
                    <option value="Changes Requested">Changes Requested</option>
                    <option value="Verified">Verified</option>
                    <option value="Resubmitted">Resubmitted</option>
                  </select>

                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="min-h-[44px] sm:min-h-[36px] flex-1 rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] px-2.5 py-1.5 text-xs text-[#F8FAFC]"
                  >
                    <option value="All">All Tracks</option>
                    <option value="Programming">Programming</option>
                    <option value="DSA">DSA</option>
                    <option value="Software Builder">Software Builder</option>
                    <option value="AI & ML">AI & ML</option>
                  </select>
                </div>
              </div>

              {loadError && (
                <div className="rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
                  {loadError}
                </div>
              )}

              <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
                {loadingSubmissions ? (
                  <div className="sb-card p-6 text-center text-xs text-[#A8B3CF]">
                    Loading Firestore submissions...
                  </div>
                ) : filteredSubmissions.length === 0 ? (
                  <div className="sb-card p-6 text-center text-xs text-[#A8B3CF]">
                    No project submissions found in Firestore for the current filters.
                  </div>
                ) : (
                  filteredSubmissions.map((sub) => {
                    const active = sub.id === activeSubmission?.id;
                    const statusColor =
                      sub.status === 'Verified'
                        ? 'text-[#64F4C3] border-[#64F4C3]/40 bg-[#64F4C3]/10'
                        : sub.status === 'Changes Requested'
                        ? 'text-[#FBBF24] border-[#FBBF24]/40 bg-[#FBBF24]/10'
                        : 'text-[#22D3EE] border-[#22D3EE]/40 bg-[#22D3EE]/10';

                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setSelectedSubmissionId(sub.id);
                          setMobilePane('detail');
                        }}
                        className={`w-full text-left rounded-xl border p-3.5 transition-all ${
                          active
                            ? 'border-[#8B5CF6] bg-[#17203A] shadow-[0_4px_16px_rgba(139,92,246,0.15)]'
                            : 'border-[#A8B3CF]/15 bg-[#0A0F1E] hover:border-[#A8B3CF]/30'
                        }`}
                      >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#A8B3CF]">{sub.category}</span>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${statusColor}`}>
                          {sub.status}
                        </span>
                      </div>
                      <h4 className="mt-1 font-bold text-[#F8FAFC] text-sm truncate">
                        {sub.projectTitle}
                      </h4>
                      <div className="mt-1 flex items-center justify-between text-xs text-[#A8B3CF]">
                        <span className="flex items-center gap-1.5 truncate">
                          <User className="h-3 w-3 text-[#22D3EE]" /> {sub.studentName}
                        </span>
                        <span className="text-[10px] font-mono">
                          {sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : ''}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Right Column: Evidence Inspection & Rubric Grading */}
          <section className={`lg:col-span-7 space-y-5 min-w-0 ${mobilePane === 'detail' ? 'block' : 'hidden lg:block'}`}>
            {activeSubmission ? (
              <>
                <div className="sb-card p-4 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A8B3CF]/15 pb-4">
                    <div className="min-w-0">
                      <span className="font-mono text-xs uppercase tracking-wider text-[#22D3EE]">
                        Candidate Submission · {activeSubmission.category}
                      </span>
                      <h2 className="text-xl font-bold text-[#F8FAFC] mt-0.5 break-words">
                        {activeSubmission.projectTitle}
                      </h2>
                      <p className="m-0 text-xs text-[#A8B3CF]">
                        Submitted by {activeSubmission.studentName}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {activeSubmission.repoUrl && (
                        <a
                          href={activeSubmission.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-xl border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] hover:border-[#64F4C3] hover:text-[#64F4C3] break-all"
                        >
                          <FolderGit2 className="h-3.5 w-3.5 shrink-0" />
                          <span>Inspect Repo</span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      )}
                      {activeSubmission.liveUrl && (
                        <a
                          href={activeSubmission.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-xl border border-[#A8B3CF]/25 bg-[#17223B] px-3 py-1.5 text-xs font-semibold text-[#22D3EE] hover:border-[#22D3EE] break-all"
                        >
                          <span>Live Demo</span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <span className="font-mono text-xs font-semibold text-[#A8B3CF]">
                        Technical Summary:
                      </span>
                      <p className="mt-1 mb-0 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A] p-3 text-xs leading-relaxed text-[#F8FAFC]">
                        {activeSubmission.notes || 'No description provided.'}
                      </p>
                    </div>

                    {activeSubmission.testingEvidence && (
                      <div>
                        <span className="font-mono text-xs font-semibold text-[#64F4C3]">
                          Testing & Verification Evidence:
                        </span>
                        <pre className="mt-1 mb-0 rounded-xl border border-[#64F4C3]/20 bg-[#06101E] p-3 font-mono text-[11px] leading-relaxed text-[#64F4C3] whitespace-pre-wrap">
                          {activeSubmission.testingEvidence}
                        </pre>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-1 font-mono text-xs text-[#A8B3CF]">
                      <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
                      <span>
                        Submission Timestamp:{' '}
                        {activeSubmission.submittedAt
                          ? new Date(activeSubmission.submittedAt).toLocaleString()
                          : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Rubric Scoring & Evaluation */}
                <div className="sb-card p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-[#A8B3CF]/15 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-[#F8FAFC]">Rubric Scoring Matrix</h3>
                      <p className="m-0 text-xs text-[#A8B3CF]">
                        {isAuthorizedReviewer
                          ? 'Evaluate against standard curriculum quality benchmarks.'
                          : 'Official reviewer rubric breakdown (read-only for students).'}
                      </p>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-2xl font-bold text-[#64F4C3]">{totalScore}/100</div>
                      <span className="text-[10px] text-[#A8B3CF]">Cumulative Score</span>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 text-xs">
                    <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A] p-3.5 space-y-2">
                      <div className="flex justify-between font-bold">
                        <span className="text-[#F8FAFC]">Core Functionality</span>
                        <span className="font-mono text-[#64F4C3]">
                          {rubricScores.functionality}/40 pts
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="40"
                        disabled={!isAuthorizedReviewer}
                        value={rubricScores.functionality}
                        onChange={(e) =>
                          setRubricScores((prev) => ({
                            ...prev,
                            functionality: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#64F4C3]"
                      />
                    </div>

                    <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A] p-3.5 space-y-2">
                      <div className="flex justify-between font-bold">
                        <span className="text-[#F8FAFC]">Code Architecture</span>
                        <span className="font-mono text-[#22D3EE]">
                          {rubricScores.architecture}/25 pts
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="25"
                        disabled={!isAuthorizedReviewer}
                        value={rubricScores.architecture}
                        onChange={(e) =>
                          setRubricScores((prev) => ({
                            ...prev,
                            architecture: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#22D3EE]"
                      />
                    </div>

                    <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A] p-3.5 space-y-2">
                      <div className="flex justify-between font-bold">
                        <span className="text-[#F8FAFC]">Automated Testing</span>
                        <span className="font-mono text-[#FBBF24]">
                          {rubricScores.testing}/20 pts
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="20"
                        disabled={!isAuthorizedReviewer}
                        value={rubricScores.testing}
                        onChange={(e) =>
                          setRubricScores((prev) => ({
                            ...prev,
                            testing: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#FBBF24]"
                      />
                    </div>

                    <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A] p-3.5 space-y-2">
                      <div className="flex justify-between font-bold">
                        <span className="text-[#F8FAFC]">Docs & Spec</span>
                        <span className="font-mono text-[#C4B5FD]">
                          {rubricScores.documentation}/15 pts
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="15"
                        disabled={!isAuthorizedReviewer}
                        value={rubricScores.documentation}
                        onChange={(e) =>
                          setRubricScores((prev) => ({
                            ...prev,
                            documentation: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#C4B5FD]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[#F8FAFC]">
                      Official Reviewer Feedback & Mentorship Advice:
                    </label>
                    <textarea
                      rows={4}
                      disabled={!isAuthorizedReviewer}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder={
                        isAuthorizedReviewer
                          ? 'Provide constructive feedback, identify commendable patterns, or specify exact revision criteria...'
                          : 'Reviewer feedback will appear here once evaluated.'
                      }
                      className="w-full rounded-xl border border-[#A8B3CF]/25 bg-[#080D1A] p-3 text-xs text-[#F8FAFC] placeholder:text-[#A8B3CF]/50 focus:border-[#64F4C3] focus:outline-none disabled:opacity-70"
                    />
                  </div>

                  {isAuthorizedReviewer && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A8B3CF]/15 pt-4">
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={processing}
                        onClick={() => handleUpdateStatus('Rejected')}
                      >
                        <XCircle className="h-4 w-4" />
                        <span>Reject</span>
                      </Button>

                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={processing}
                          onClick={() => handleUpdateStatus('Changes Requested')}
                        >
                          <RotateCcw className="h-4 w-4" />
                          <span>Request Changes</span>
                        </Button>

                        <Button
                          variant="primary"
                          size="sm"
                          disabled={processing || totalScore < 60}
                          onClick={() => handleUpdateStatus('Verified')}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Verify & Award Credit ({totalScore} pts)</span>
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="sb-card p-8 text-center text-sm text-[#A8B3CF]">
                {loadingSubmissions
                  ? 'Loading submission details...'
                  : 'Select a submission from the queue or submit a project in Project Arena to inspect its status.'}
              </div>
            )}
          </section>
          </div>
        </div>
      )}
    </div>
  );
}
