import assert from 'node:assert/strict';
import { formatAuthError } from '../src/components/auth/AuthModal';
import { DEFAULT_PROFILE, sanitizeProfile } from '../src/hooks/useUserProfile';
import type { UserProfile } from '../src/types/curriculum';
import { isSafeInternalRoute } from '../src/utils/authRedirect';
import {
  findUndefinedPaths,
  FirestoreSerializationError,
  preservePositionalArray,
  serializeForFirestore,
} from '../src/utils/firestoreSerialize';
import { resolveNextAction } from '../src/utils/journeyEngine';

function runRegressionTests() {
  let passed = 0;
  const test = (name: string, fn: () => void) => {
    fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  };

  // 1. Recursive undefined stripping, positional array integrity & special object preservation
  test('serializeForFirestore preserves positional array indexes and special Firestore types', () => {
    class MockTimestamp {
      constructor(public seconds: number, public nanoseconds: number) {}
      toDate() {
        return new Date(this.seconds * 1000);
      }
      toMillis() {
        return this.seconds * 1000;
      }
    }
    const mockFieldValue = { _methodName: 'serverTimestamp' };
    const mockDocRef = { path: 'users/abc', id: 'abc', firestore: {} };
    const nowDate = new Date('2026-01-15T12:00:00.000Z');
    const ts = new MockTimestamp(1768478400, 0);

    const dirtyObjectOnly = {
      uid: 'u1',
      name: '',
      score: 0,
      verified: false,
      equippedWardrobeId: null,
      createdAtDate: nowDate,
      ts,
      sentinel: mockFieldValue,
      ref: mockDocRef,
      undefinedTop: undefined,
      onboardingState: {
        started: true,
        currentStep: 5,
        novaWelcomeSeen: false,
        novaWelcomeChoice: undefined,
        updatedAt: '2026-01-15T12:00:00.000Z',
      },
      mapState: {
        currentWorldIndex: 0,
        currentLevelId: 'P1',
        lastValidLocation: 'P1',
        cameraX: undefined,
        cameraY: undefined,
        cameraZoom: undefined,
        preferredView: 'map',
        novaCompanionMinimised: false,
      },
    };

    assert.ok(
      findUndefinedPaths(dirtyObjectOnly).includes('onboardingState.novaWelcomeChoice'),
      'findUndefinedPaths should detect onboardingState.novaWelcomeChoice'
    );

    const clean = serializeForFirestore(dirtyObjectOnly);
    assert.deepEqual(
      findUndefinedPaths(clean),
      [],
      'serialized Firestore payload must contain zero undefined paths'
    );

    assert.equal('undefinedTop' in clean, false);
    assert.equal('novaWelcomeChoice' in clean.onboardingState, false);
    assert.equal('cameraX' in clean.mapState, false);
    assert.equal(clean.name, '');
    assert.equal(clean.score, 0);
    assert.equal(clean.verified, false);
    assert.equal(clean.equippedWardrobeId, null);
    assert.equal(clean.createdAtDate, nowDate);
    assert.equal(clean.ts, ts);
    assert.equal(clean.sentinel, mockFieldValue);
    assert.equal(clean.ref, mockDocRef);

    // Positional arrays MUST NOT silently drop undefined entries and shift indexes
    const sparseAnswers = { answers: ['A', undefined, 'C'] };
    assert.throws(
      () => serializeForFirestore(sparseAnswers),
      (err: unknown) =>
        err instanceof FirestoreSerializationError && err.path === 'answers[1]',
      'Default serializeForFirestore must reject undefined array slots instead of shifting indexes'
    );

    const preserved = serializeForFirestore(sparseAnswers, {
      arrayUndefinedPolicy: 'null',
    });
    assert.equal(preserved.answers.length, 3);
    assert.equal(preserved.answers[2], 'C');
    assert.equal(preserved.answers[1], null);

    const preservedChecklist = preservePositionalArray([true, undefined, false], false);
    assert.deepEqual(preservedChecklist, [true, false, false]);
  });

  // 2. sanitizeProfile keeps novaWelcomeChoice optional and preserves existing choice
  test('sanitizeProfile omits unset novaWelcomeChoice and preserves saved preference', () => {
    const withoutChoice = sanitizeProfile({
      uid: 'u-first',
      name: 'Maya',
      created: false,
      onboardingState: {
        started: true,
        currentStep: 3,
        novaWelcomeSeen: false,
        novaWelcomeChoice: undefined,
        updatedAt: '2026-01-15T12:00:00.000Z',
      },
    });

    assert.equal(withoutChoice.created, false);
    assert.equal(
      Object.hasOwn(withoutChoice.onboardingState!, 'novaWelcomeChoice'),
      false,
      'novaWelcomeChoice must be omitted when unselected'
    );
    assert.deepEqual(findUndefinedPaths(withoutChoice), []);

    const withAssessment = sanitizeProfile({
      uid: 'u-returning',
      name: 'Rohan',
      created: true,
      onboardingState: {
        started: true,
        currentStep: 5,
        novaWelcomeSeen: true,
        novaWelcomeChoice: 'assessment',
        updatedAt: '2026-01-15T12:00:00.000Z',
      },
    });

    assert.equal(withAssessment.created, true);
    assert.equal(withAssessment.onboardingState?.novaWelcomeChoice, 'assessment');
    assert.deepEqual(findUndefinedPaths(withAssessment), []);
  });

  // 3. First-time, returning, and guest user journey resolution
  test('resolveNextAction routes first-time, returning, and guest profiles accurately', () => {
    const guestFresh: UserProfile = { ...DEFAULT_PROFILE };
    const guestAction = resolveNextAction(guestFresh);
    assert.equal(guestAction.reason, 'unfinished_onboarding');
    assert.equal(guestAction.to, '/character');

    const firstTimeIncomplete: UserProfile = sanitizeProfile({
      uid: 'new-user-1',
      name: 'Aria',
      created: false,
      onboardingState: {
        started: true,
        currentStep: 4,
        novaWelcomeSeen: false,
        updatedAt: '2026-01-15T12:00:00.000Z',
      },
    });
    const firstTimeAction = resolveNextAction(firstTimeIncomplete);
    assert.equal(firstTimeAction.reason, 'unfinished_onboarding');
    assert.equal(firstTimeAction.to, '/character');

    const returningUser: UserProfile = sanitizeProfile({
      uid: 'returning-1',
      name: 'Kiran',
      created: true,
      role: 'Software Engineer',
      scores: { P1: 5 },
      practiceDone: { P1: [0, 1] },
      bossCleared: { P1: true },
      last: 'P2',
    });
    const returningAction = resolveNextAction(returningUser);
    assert.notEqual(returningAction.to, '/character');
    assert.ok(returningAction.to.startsWith('/quest/'));
  });

  // 4. Auth error formatting & redirect validation
  test('formatAuthError formats operation-not-allowed and unauthorized-domain clearly', () => {
    const opErr = formatAuthError(
      Object.assign(new Error('Firebase: Error (auth/operation-not-allowed).'), {
        code: 'auth/operation-not-allowed',
      })
    );
    assert.match(opErr, /gen-lang-client-0558652673/);
    assert.match(opErr, /disabled in Firebase Authentication/i);

    const domErr = formatAuthError(
      Object.assign(new Error('Firebase: Error (auth/unauthorized-domain).'), {
        code: 'auth/unauthorized-domain',
      }),
      'ais-dev-example.asia-east1.run.app'
    );
    assert.match(domErr, /ais-dev-example\.asia-east1\.run\.app/);
    assert.match(domErr, /Authorized Domains/i);

    assert.equal(isSafeInternalRoute('/dashboard'), true);
    assert.equal(isSafeInternalRoute('https://evil.example.com'), false);
    assert.equal(isSafeInternalRoute('//evil.example.com'), false);
  });

  console.log(`\nALL ${passed} REGRESSION SUITES PASSED`);
}

runRegressionTests();
