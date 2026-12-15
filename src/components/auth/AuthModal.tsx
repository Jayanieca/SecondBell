import { useState, type FormEvent } from 'react';
import { Mail, Lock, User as UserIcon, Sparkles, ArrowRight, ShieldCheck, Globe } from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  doc,
  getDoc,
  setDoc,
} from '../../utils/firebase';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/ToastProvider';
import type { UserProfile } from '../../types/curriculum';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (profile?: UserProfile) => void;
  onContinueAsGuest: () => void;
  localGuestProfile: UserProfile;
}

export function AuthModal({
  open,
  onClose,
  onSuccess,
  onContinueAsGuest,
  localGuestProfile,
}: AuthModalProps) {
  const { showToast } = useToast();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [importGuestData, setImportGuestData] = useState(true);

  const hasGuestProgress =
    localGuestProfile.created &&
    (Object.keys(localGuestProfile.scores).length > 0 ||
     localGuestProfile.xpLedger.length > 0 ||
     localGuestProfile.role !== 'Software Engineer');

  const handleGoogleAuth = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);

      let profileToUse: UserProfile;
      if (snap.exists()) {
        profileToUse = snap.data() as UserProfile;
      } else {
        profileToUse = {
          ...(importGuestData && hasGuestProgress ? localGuestProfile : {
            ...localGuestProfile,
            name: user.displayName || 'Explorer',
            created: true,
          }),
          uid: user.uid,
          email: user.email || email,
          name: user.displayName || localGuestProfile.name || 'Explorer',
        };
        await setDoc(userRef, profileToUse);
      }

      showToast('Authentication Successful', `Welcome back, ${profileToUse.name}!`, 'success');
      onSuccess(profileToUse);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      setErrorMsg(msg);
      showToast('Sign-In Error', msg, 'warning');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      if (mode === 'forgot') {
        if (!email.trim()) {
          throw new Error('Please enter your email address first.');
        }
        await sendPasswordResetEmail(auth, email);
        showToast('Password Reset Sent', 'Check your inbox for password reset instructions.', 'success');
        setMode('login');
        setLoading(false);
        return;
      }

      if (mode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        const user = cred.user;
        const profileToUse: UserProfile = {
          ...(importGuestData && hasGuestProgress ? localGuestProfile : localGuestProfile),
          uid: user.uid,
          email: email,
          name: displayName.trim() || localGuestProfile.name || 'Explorer',
          created: true,
          updatedAt: new Date().toISOString(),
        };
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, profileToUse);

        showToast('Account Created', 'Your Second Bell account has been forged.', 'success');
        onSuccess(profileToUse);
        onClose();
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        const user = cred.user;
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);

        let profileToUse: UserProfile;
        if (snap.exists()) {
          profileToUse = snap.data() as UserProfile;
        } else {
          profileToUse = {
            ...localGuestProfile,
            uid: user.uid,
            email: email,
            created: true,
          };
          await setDoc(userRef, profileToUse);
        }

        showToast('Signed In', `Welcome back, ${profileToUse.name}!`, 'success');
        onSuccess(profileToUse);
        onClose();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication request failed.';
      setErrorMsg(msg);
      showToast('Authentication Error', msg, 'warning');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="SECOND BELL · Access Portal">
      <div className="space-y-6 p-2">
        <div className="text-center space-y-1">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#64F4C3]">
            Fantasy-Tech Learning Universe
          </span>
          <h2 className="text-2xl font-bold text-[#F8FAFC]">
            {mode === 'login' && 'Sign In to Your Account'}
            {mode === 'register' && 'Forge Your Explorer Profile'}
            {mode === 'forgot' && 'Reset Account Password'}
          </h2>
          <p className="text-xs text-[#A8B3CF]">
            Sync your learning progress, XP ledger, and achievements securely to the cloud.
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
            {errorMsg}
          </div>
        )}

        {/* Google Sign In */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleAuth}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#A8B3CF]/25 bg-[#17223B] px-4 py-3 text-xs font-semibold text-[#F8FAFC] transition-all hover:border-[#64F4C3] hover:bg-[#1E293B]"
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

        {/* Email Form */}
        <form onSubmit={handleEmailAuth} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block font-mono text-[11px] text-[#A8B3CF] mb-1">Explorer Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 h-4 w-4 text-[#A8B3CF]" />
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Asha Vance"
                  className="w-full rounded-xl border border-[#A8B3CF]/25 bg-[#080D1A] pl-10 pr-3 py-2.5 text-xs text-[#F8FAFC] focus:border-[#64F4C3] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block font-mono text-[11px] text-[#A8B3CF] mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-[#A8B3CF]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="explorer@vitstudent.ac.in"
                className="w-full rounded-xl border border-[#A8B3CF]/25 bg-[#080D1A] pl-10 pr-3 py-2.5 text-xs text-[#F8FAFC] focus:border-[#64F4C3] focus:outline-none"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="block font-mono text-[11px] text-[#A8B3CF] mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-[#A8B3CF]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-[#A8B3CF]/25 bg-[#080D1A] pl-10 pr-3 py-2.5 text-xs text-[#F8FAFC] focus:border-[#64F4C3] focus:outline-none"
                />
              </div>
            </div>
          )}

          {hasGuestProgress && (
            <div className="rounded-xl border border-[#22D3EE]/30 bg-[#17223B]/60 p-3 text-xs flex items-center gap-2.5">
              <input
                type="checkbox"
                id="import-guest"
                checked={importGuestData}
                onChange={(e) => setImportGuestData(e.target.checked)}
                className="rounded"
              />
              <label htmlFor="import-guest" className="text-[#F8FAFC] cursor-pointer">
                Import existing guest progress ({Object.keys(localGuestProfile.scores).length} levels attempted) into this account.
              </label>
            </div>
          )}

          <Button type="submit" variant="primary" className="w-full py-3" disabled={loading}>
            <span>
              {mode === 'login' && 'Sign In'}
              {mode === 'register' && 'Create Account'}
              {mode === 'forgot' && 'Send Reset Link'}
            </span>
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </form>

        {/* Mode Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs font-mono border-t border-[#A8B3CF]/15">
          {mode === 'login' ? (
            <>
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-[#22D3EE] hover:underline"
              >
                Forgot password?
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className="text-[#64F4C3] hover:underline"
              >
                Create account →
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setMode('login')}
              className="text-[#64F4C3] hover:underline"
            >
              ← Back to Sign In
            </button>
          )}
        </div>

        {/* Guest Mode Action */}
        <div className="pt-2 text-center border-t border-[#A8B3CF]/15">
          <button
            type="button"
            onClick={() => {
              onContinueAsGuest();
              onClose();
            }}
            className="text-xs font-mono text-[#A8B3CF] hover:text-[#F8FAFC] hover:underline"
          >
            Continue as Guest (Local Offline Mode)
          </button>
        </div>
      </div>
    </Modal>
  );
}
