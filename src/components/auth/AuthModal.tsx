import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Globe, Lock, Mail, User as UserIcon } from 'lucide-react';
import { roles } from '../../data/loadCurriculum';
import type { UserProfile } from '../../types/curriculum';
import {
  auth,
  createUserWithEmailAndPassword,
  db,
  doc,
  getDoc,
  googleProvider,
  logFirestoreError,
  OperationType,
  sendPasswordResetEmail,
  setDoc,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  type User as FirebaseUser,
} from '../../utils/firebase';
import { serializeForFirestore } from '../../utils/firestoreSerialize';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/ToastProvider';
import type { AuthSyncOptions, AuthSyncOutcome } from '../../hooks/useUserProfile';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register' | 'forgot';
  destinationLabel?: string;
  onClose: () => void;
  onSuccess: (profile?: UserProfile) => void;
  onContinueAsGuest: () => void;
  localGuestProfile: UserProfile;
  onPrepareAuthSync?: (options: AuthSyncOptions) => void;
  onSyncAuthenticatedUser?: (
    user: FirebaseUser,
    options?: AuthSyncOptions
  ) => Promise<AuthSyncOutcome>;
}

export function formatAuthError(err: unknown, hostname?: string): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const raw = err instanceof Error ? err.message : 'Authentication request failed.';
  const combined = `${code} ${raw}`;
  const currentHost =
    hostname || (typeof window !== 'undefined' ? window.location.hostname : 'this domain');

  if (combined.includes('auth/operation-not-allowed') || combined.includes('operation-not-allowed')) {
    return 'This sign-in provider is currently disabled in Firebase Authentication for project gen-lang-client-0558652673. Enable Google or Email/Password in Firebase Console, or continue as a Guest.';
  }
  if (combined.includes('auth/unauthorized-domain') || combined.includes('unauthorized-domain')) {
    return `The preview domain "${currentHost}" is not in Firebase Authorized Domains for project gen-lang-client-0558652673. Add "${currentHost}" in Firebase Console → Authentication → Settings → Authorized domains, or continue as a Guest.`;
  }
  if (combined.includes('popup-closed-by-user') || combined.includes('cancelled-popup-request')) {
    return 'Sign-in popup was closed or cancelled. Try again or use email sign-in.';
  }
  if (combined.includes('popup-blocked')) {
    return 'Google sign-in popup was blocked by browser restrictions. Please allow popups or use email sign-in.';
  }
  if (combined.includes('invalid-credential') || combined.includes('wrong-password')) {
    return 'Incorrect email or password. Please check your credentials and try again.';
  }
  if (combined.includes('email-already-in-use')) {
    return 'An account already exists with this email. Switch to Sign In instead.';
  }
  if (combined.includes('account-exists-with-different-credential')) {
    return 'An account already exists with this email using a different sign-in method.';
  }
  if (combined.includes('weak-password')) {
    return 'Choose a stronger password with at least 6 characters.';
  }
  if (combined.includes('user-not-found')) {
    return 'No account found with that email. Create a new account or check the address.';
  }
  if (combined.includes('network-request-failed')) {
    return 'Network error while reaching Firebase Authentication. Check your connection and try again.';
  }
  if (combined.includes('too-many-requests')) {
    return 'Too many sign-in attempts. Please wait a moment and try again.';
  }
  return raw;
}

export function AuthModal({
  open,
  initialMode = 'login',
  destinationLabel,
  onClose,
  onSuccess,
  onContinueAsGuest,
  localGuestProfile,
  onPrepareAuthSync,
  onSyncAuthenticatedUser,
}: AuthModalProps) {
  const { showToast } = useToast();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [importGuestData, setImportGuestData] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setErrorMsg(null);
    }
  }, [open, initialMode]);

  const hasGuestProgress =
    localGuestProfile.created ||
    Object.keys(localGuestProfile.scores).length > 0 ||
    localGuestProfile.xpLedger.length > 0 ||
    (localGuestProfile.diagnosticHistory?.length ?? 0) > 0 ||
    localGuestProfile.role !== (roles[0] ?? 'Web developer');

  const fallbackSyncProfile = async (
    firebaseUser: FirebaseUser,
    options?: AuthSyncOptions
  ): Promise<AuthSyncOutcome> => {
    let profileToUse: UserProfile = {
      ...(options?.importGuestData !== false && hasGuestProgress
        ? localGuestProfile
        : {
            ...localGuestProfile,
            name: options?.displayName || firebaseUser.displayName || 'Explorer',
            created: false,
          }),
      uid: firebaseUser.uid,
      email: firebaseUser.email || email.trim(),
      name:
        options?.displayName ||
        firebaseUser.displayName ||
        localGuestProfile.name ||
        'Explorer',
      updatedAt: new Date().toISOString(),
    };

    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        profileToUse = snap.data() as UserProfile;
      } else {
        await setDoc(userRef, serializeForFirestore(profileToUse), { merge: true });
      }
      return { profile: profileToUse, synced: true };
    } catch (syncErr: unknown) {
      logFirestoreError(syncErr, OperationType.WRITE, `users/${firebaseUser.uid}`);
      return {
        profile: profileToUse,
        synced: false,
        error: syncErr instanceof Error ? syncErr.message : 'Cloud sync failed.',
      };
    }
  };

  const completeSignIn = async (
    firebaseUser: FirebaseUser,
    options: AuthSyncOptions,
    welcomePrefix: string
  ) => {
    const outcome = onSyncAuthenticatedUser
      ? await onSyncAuthenticatedUser(firebaseUser, options)
      : await fallbackSyncProfile(firebaseUser, options);

    if (outcome.synced) {
      showToast(
        options.mode === 'register' ? 'Account Created' : 'Signed In',
        `${welcomePrefix} ${outcome.profile.name}!`,
        'success'
      );
    } else {
      showToast(
        'Signed In · Cloud Sync Pending',
        'Authentication succeeded, and your local progress is preserved. Use Retry Sync if Firestore stays offline.',
        'warning'
      );
    }

    setLoading(false);
    onSuccess(outcome.profile);
    onClose();
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setErrorMsg(null);
    const syncOptions: AuthSyncOptions = { mode: 'login', importGuestData };
    onPrepareAuthSync?.(syncOptions);

    let firebaseUser: FirebaseUser;
    try {
      const result = await signInWithPopup(auth, googleProvider);
      firebaseUser = result.user;
    } catch (err: unknown) {
      const msg = formatAuthError(err);
      setErrorMsg(msg);
      showToast('Sign-In Notice', msg, 'warning');
      setLoading(false);
      return;
    }

    await completeSignIn(firebaseUser, syncOptions, 'Welcome,');
  };

  const handleEmailAuth = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    if (mode === 'forgot') {
      try {
        if (!email.trim()) {
          throw new Error('Please enter your email address first.');
        }
        await sendPasswordResetEmail(auth, email.trim());
        showToast(
          'Password Reset Sent',
          'Check your inbox for password reset instructions.',
          'success'
        );
        setMode('login');
      } catch (err: unknown) {
        const msg = formatAuthError(err);
        setErrorMsg(msg);
        showToast('Password Reset Notice', msg, 'warning');
      } finally {
        setLoading(false);
      }
      return;
    }

    const trimmedName = displayName.trim().slice(0, 24);
    const syncOptions: AuthSyncOptions = {
      mode,
      importGuestData,
      ...(trimmedName ? { displayName: trimmedName } : {}),
    };
    onPrepareAuthSync?.(syncOptions);

    let firebaseUser: FirebaseUser;
    try {
      if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        firebaseUser = cred.user;
        if (trimmedName) {
          try {
            await updateProfile(firebaseUser, { displayName: trimmedName });
          } catch {
            // non-fatal display name update
          }
        }
      } else {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        firebaseUser = cred.user;
      }
    } catch (err: unknown) {
      const msg = formatAuthError(err);
      setErrorMsg(msg);
      showToast('Authentication Notice', msg, 'warning');
      setLoading(false);
      return;
    }

    await completeSignIn(
      firebaseUser,
      syncOptions,
      mode === 'register' ? 'Account ready,' : 'Welcome back,'
    );
  };

  return (
    <Modal open={open} onClose={onClose} title="SECOND BELL · Explorer Account">
      <div className="space-y-4 p-1 sm:p-2 max-h-[78dvh] overflow-y-auto">
        <div className="space-y-1.5 text-center">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#64F4C3]">
            Cloud Sync &amp; Progress
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#F8FAFC]">
            {mode === 'login' && 'Sign In to Your Account'}
            {mode === 'register' && 'Create Your Explorer Account'}
            {mode === 'forgot' && 'Reset Account Password'}
          </h2>
          <p className="text-xs text-[#A8B3CF]">
            {destinationLabel
              ? `Continue to ${destinationLabel} with cloud-backed progress.`
              : 'Save your skill assessments, XP ledger, and roadmap progress across sessions.'}
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-3 text-xs leading-relaxed text-[#FCA5A5]"
          >
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleAuth}
          className="flex min-h-[44px] w-full items-center justify-center gap-3 rounded-xl border border-[#A8B3CF]/25 bg-[#17223B] px-4 py-3 text-xs font-semibold text-[#F8FAFC] transition-all hover:border-[#64F4C3] hover:bg-[#1E293B] disabled:opacity-60"
        >
          <Globe className="h-4 w-4 text-[#64F4C3]" />
          <span>Continue with Google</span>
        </button>

        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#A8B3CF]/15" />
          </div>
          <span className="relative bg-[#10182B] px-3 font-mono text-[10px] uppercase text-[#A8B3CF]">
            Or with email
          </span>
        </div>

        <form onSubmit={handleEmailAuth} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#A8B3CF]">
                Explorer Name
              </label>
              <div className="relative">
                <UserIcon className="absolute top-3.5 left-3 h-4 w-4 text-[#A8B3CF]" />
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Asha Vance"
                  className="min-h-[44px] w-full rounded-xl border border-[#A8B3CF]/25 bg-[#080D1A] py-2.5 pr-3 pl-10 text-xs text-[#F8FAFC] focus:border-[#64F4C3] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block font-mono text-[11px] text-[#A8B3CF]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute top-3.5 left-3 h-4 w-4 text-[#A8B3CF]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="explorer@example.edu"
                className="min-h-[44px] w-full rounded-xl border border-[#A8B3CF]/25 bg-[#080D1A] py-2.5 pr-3 pl-10 text-xs text-[#F8FAFC] focus:border-[#64F4C3] focus:outline-none"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="mb-1 block font-mono text-[11px] text-[#A8B3CF]">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute top-3.5 left-3 h-4 w-4 text-[#A8B3CF]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="min-h-[44px] w-full rounded-xl border border-[#A8B3CF]/25 bg-[#080D1A] py-2.5 pr-10 pl-10 text-xs text-[#F8FAFC] focus:border-[#64F4C3] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-3.5 right-3 text-[#A8B3CF] hover:text-[#F8FAFC]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {hasGuestProgress && mode !== 'forgot' && (
            <label
              htmlFor="import-guest"
              className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#22D3EE]/30 bg-[#17223B]/60 p-3 text-xs"
            >
              <input
                type="checkbox"
                id="import-guest"
                checked={importGuestData}
                onChange={(e) => setImportGuestData(e.target.checked)}
                className="h-4 w-4 shrink-0 rounded accent-[#22D3EE]"
              />
              <span className="text-[#F8FAFC]">
                Keep existing local explorer progress ({Object.keys(localGuestProfile.scores).length} levels attempted) when connecting account.
              </span>
            </label>
          )}

          <Button type="submit" variant="primary" className="w-full min-h-[44px] py-3" disabled={loading}>
            <span>
              {loading
                ? 'Connecting...'
                : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                ? 'Create Account'
                : 'Send Reset Link'}
            </span>
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#A8B3CF]/15 pt-2 font-mono text-xs">
          {mode === 'login' ? (
            <>
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="min-h-[40px] py-1.5 text-[#22D3EE] hover:underline"
              >
                Forgot password?
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className="min-h-[40px] py-1.5 text-[#64F4C3] hover:underline"
              >
                Create account →
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setMode('login')}
              className="min-h-[40px] py-1.5 text-[#64F4C3] hover:underline"
            >
              ← Back to Sign In
            </button>
          )}
        </div>

        <div className="border-t border-[#A8B3CF]/15 pt-2 text-center">
          <button
            type="button"
            onClick={() => {
              onContinueAsGuest();
              onClose();
            }}
            className="min-h-[44px] w-full py-2 font-mono text-xs text-[#A8B3CF] hover:text-[#F8FAFC] hover:underline"
          >
            Continue as Guest (Saved Locally)
          </button>
        </div>
      </div>
    </Modal>
  );
}
