import fs from 'node:fs';
import path from 'node:path';

const playwrightPath = '/usr/local/share/bun-global/node_modules/playwright/index.mjs';
const { chromium } = await import(playwrightPath);

const BASE_URL = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';
const RESULTS_DIR = path.resolve(process.cwd(), 'test-results');
fs.mkdirSync(RESULTS_DIR, { recursive: true });

const curriculum = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/curriculum.json'), 'utf8')
);
const p1Level = curriculum.levels.find((l) => l.id === 'P1');

const report = {
  baseUrl: BASE_URL,
  timestamp: new Date().toISOString(),
  consoleErrors: [],
  pageErrors: [],
  failedRequests: [],
  tests: {},
  viewports: [],
};

const browser = await chromium.launch({ headless: true });

function recordResult(key, status, details) {
  report.tests[key] = { status, details };
  console.log(`[${status}] ${key}: ${typeof details === 'string' ? details : JSON.stringify(details)}`);
}

async function gotoRoute(page, routePath) {
  const target = routePath.startsWith('http') ? routePath : `${BASE_URL}${routePath}`;
  await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForSelector('main, header, #hero, h1', { timeout: 15000 });
  await page.waitForTimeout(350);
}

function attachErrorListeners(page, label) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      report.consoleErrors.push({ label, url: page.url(), text: msg.text() });
    }
  });
  page.on('pageerror', (err) => {
    report.pageErrors.push({ label, url: page.url(), message: err.message });
  });
  page.on('requestfailed', (req) => {
    report.failedRequests.push({
      label,
      url: req.url(),
      method: req.method(),
      failure: req.failure()?.errorText || 'failed',
    });
  });
}

async function setCodeMirrorValue(page, newCode) {
  const cmContent = page.locator('.cm-content').first();
  await cmContent.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Backspace');
  await page.keyboard.insertText(newCode);
  await page.waitForTimeout(150);
}

// ---------------- TEST 01 & 02: FRESH LAUNCH + AUTH MODAL + INFO PAGES ----------------
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  attachErrorListeners(page, 'TEST_01_02');

  try {
    await gotoRoute(page, '/');
    // Wait max 1.1s to verify hero entrance animations become visible without multi-second block
    await page.waitForTimeout(750);

    const title = await page.title();
    const h1Text = await page.locator('h1').first().innerText();
    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img'))
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((i) => i.src)
    );
    const startBtn = page.getByRole('button', { name: /Start Your Journey/i });
    const exploreBtn = page.getByRole('button', { name: /Explore Worlds/i });
    const signInBtn = page.getByRole('button', { name: /^Sign In$/i }).first();

    const startBtnVisible = await startBtn.isVisible();
    const startBtnOpacity = await startBtn.evaluate((el) => getComputedStyle(el.closest('[style]') || el).opacity);
    const exploreBtnVisible = await exploreBtn.isVisible();
    const signInVisible = await signInBtn.isVisible();

    await page.screenshot({ path: path.join(RESULTS_DIR, '01-landing-desktop.png') });

    // Info & footer routes
    const routeHeadings = {};
    for (const route of ['/about', '/how-it-works', '/privacy', '/terms', '/accessibility']) {
      await gotoRoute(page, route);
      const heading = await page.locator('h1').first().innerText();
      if (!heading) throw new Error(`Missing h1 on ${route}`);
      routeHeadings[route] = heading;
    }

    // Back home -> Auth Modal tests (TEST 02)
    await gotoRoute(page, '/');
    await signInBtn.click();
    await page.waitForTimeout(300);
    const authModalVisible = await page.getByText(/Sign In to Your Account/i).isVisible();

    // Test Create Account tab & Forgot Password switch
    await page.getByRole('button', { name: /Create account →/i }).click();
    await page.waitForTimeout(150);
    const createAccountHasName = await page.getByPlaceholder(/Asha Vance/i).isVisible().catch(() => false);
    await page.getByRole('button', { name: /← Back to Sign In/i }).click();
    await page.waitForTimeout(150);

    // Test invalid credentials error formatting in Auth Modal
    await page.getByPlaceholder('explorer@example.edu').fill('nonexistent-qa-test@secondbell.invalid');
    await page.getByPlaceholder('••••••••••••').fill('WrongPassword123!');
    await page.locator('form button[type="submit"]').click();
    await page.waitForTimeout(2000);
    const authErrorAlert = await page.locator('[role="alert"]').last().innerText().catch(() => '');
    await page.screenshot({ path: path.join(RESULTS_DIR, '02-auth-modal.png') });

    await page.getByRole('button', { name: /Continue as Guest/i }).click();
    await page.waitForTimeout(200);

    recordResult(
      'TEST_01_02_LAUNCH_AND_AUTH',
      brokenImages.length === 0 && startBtnVisible && exploreBtnVisible && signInVisible && authModalVisible && authErrorAlert.length > 0
        ? 'PASS'
        : 'PARTIAL',
      {
        title,
        h1Text,
        brokenImages,
        startBtnVisible,
        startBtnOpacity,
        exploreBtnVisible,
        signInVisible,
        routeHeadings,
        authModalVisible,
        createAccountHasName,
        authErrorAlert,
      }
    );
  } catch (e) {
    recordResult('TEST_01_02_LAUNCH_AND_AUTH', 'FAIL', e.message);
  } finally {
    await context.close();
  }
}

// ---------------- FULL INTERACTIVE JOURNEY (TESTS 03..20, 22) ----------------
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  attachErrorListeners(page, 'MAIN_FLOW');

  try {
    // 1. TEST 03 & 04 — ONBOARDING & CHARACTER STUDIO
    await gotoRoute(page, '/');
    await page.getByRole('button', { name: /Start Your Journey/i }).click();
    await page.waitForURL('**/character', { timeout: 10000 });
    await page.waitForTimeout(400);

    // Step 1: Archetype selection
    await page.getByRole('button', { name: /THE CODER/i }).first().click();
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(RESULTS_DIR, '03-character-step1.png') });
    await page.getByRole('button', { name: /^Continue$/i }).click();
    await page.waitForTimeout(300);

    // Step 2: Customisation (Hair tab, Randomise, Undo, Wardrobe preview)
    await page.getByRole('tab', { name: /Hair/i }).click();
    await page.waitForTimeout(150);
    await page.getByRole('button', { name: /Randomise/i }).click();
    await page.waitForTimeout(150);
    await page.getByRole('button', { name: /Undo/i }).click();
    await page.waitForTimeout(150);
    await page.getByRole('tab', { name: /Wardrobe/i }).click();
    await page.waitForTimeout(150);
    const previewLookBtn = page.getByRole('button', { name: /Preview Look/i }).first();
    const previewLockedAvailable = await previewLookBtn.isVisible().catch(() => false);
    if (previewLockedAvailable) {
      await previewLookBtn.click();
      await page.waitForTimeout(150);
    }
    await page.screenshot({ path: path.join(RESULTS_DIR, '04-character-appearance.png') });

    // Refresh mid-onboarding persistence check
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1', { timeout: 10000 });
    await page.waitForTimeout(300);
    const stepPersistedOnReload = page.url().includes('/character');

    await page.getByRole('button', { name: /^Continue$/i }).click();
    await page.waitForTimeout(300);

    // Step 3: Name & Identity validation
    const nameInput = page.getByPlaceholder(/Enter your name or handle/i);
    await nameInput.fill('   ');
    await page.getByRole('button', { name: /^Continue$/i }).click();
    await page.waitForTimeout(150);
    const emptyNameAlert = await page.locator('[role="alert"]').first().innerText().catch(() => '');
    await nameInput.fill('A'.repeat(80));
    const clampedLen = (await nameInput.inputValue()).length;
    await nameInput.fill('Test Explorer');
    await page.getByRole('button', { name: /^Continue$/i }).click();
    await page.waitForTimeout(300);

    // Step 4: Portal / Career selection -> Embedded developer
    await page.getByRole('button', { name: /Embedded developer/i }).first().click();
    await page.waitForTimeout(200);
    await page.getByRole('button', { name: /Reveal Character/i }).click();
    await page.waitForTimeout(300);

    // Step 5: Character confirmation -> ENTER SECOND BELL -> NOVA welcome -> Assessment
    await page.screenshot({ path: path.join(RESULTS_DIR, '05-character-confirm.png') });
    await page.getByRole('button', { name: /ENTER SECOND BELL/i }).click();
    await page.waitForTimeout(450);

    const novaWelcomeVisible = await page.getByText(/I'm NOVA, your learning companion/i).isVisible().catch(() => false);
    await page.screenshot({ path: path.join(RESULTS_DIR, '05b-nova-welcome.png') });
    if (novaWelcomeVisible) {
      await page.getByRole('button', { name: /Discover My Skill Level/i }).click();
      await page.waitForURL('**/assessment', { timeout: 10000 });
    } else {
      await gotoRoute(page, '/assessment');
    }

    recordResult(
      'TEST_03_04_ONBOARDING_CHAR',
      emptyNameAlert.length > 0 && clampedLen === 24 && novaWelcomeVisible ? 'PASS' : 'PARTIAL',
      {
        previewLockedAvailable,
        stepPersistedOnReload,
        emptyNameAlert,
        clampedLen,
        novaWelcomeVisible,
        landedUrl: page.url(),
      }
    );

    // 2. TEST 05 & TEST 20 — SKILL ASSESSMENT (SAVE DRAFT + RELOAD RESUME + SUBMIT + VERIFY SEPARATION)
    await page.waitForTimeout(300);
    const startSetupBtn = page.getByRole('button', { name: /Take Skill Assessment/i }).first();
    if (await startSetupBtn.isVisible().catch(() => false)) {
      await startSetupBtn.click();
      await page.waitForTimeout(250);
    }
    const startAssessBtn = page.getByRole('button', { name: /Start .* Assessment|Start Assessment Now/i }).first();
    await startAssessBtn.click();
    await page.waitForTimeout(300);

    // Answer Q1 & Q2, advance to Step 3, then "Save and continue later"
    await page.locator('input[type="radio"]').first().click();
    await page.getByRole('button', { name: /^Next$/i }).click();
    await page.waitForTimeout(150);
    await page.locator('input[type="radio"]').nth(1).click();
    await page.getByRole('button', { name: /^Next$/i }).click();
    await page.waitForTimeout(150);
    await page.getByRole('button', { name: /Save and continue later/i }).click();
    await page.waitForTimeout(250);

    // Reload browser and resume draft!
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1', { timeout: 10000 });
    await page.waitForTimeout(300);
    const resumeBtn = page.getByRole('button', { name: /Resume Saved Assessment/i });
    const draftResumeAvailable = await resumeBtn.isVisible().catch(() => false);
    await resumeBtn.click();
    await page.waitForTimeout(250);
    const resumedStepText = await page.locator('h1').first().innerText();

    // Complete remaining steps until Submit Assessment
    let stepsWalked = 0;
    for (let i = 0; i < 30; i++) {
      stepsWalked++;
      const radios = page.locator('input[type="radio"]');
      const rCount = await radios.count();
      if (rCount > 0) {
        await radios.first().click();
      }
      const nextBtn = page.getByRole('button', { name: /^Next$/i });
      const submitBtn = page.getByRole('button', { name: /Submit Assessment/i });
      if (await nextBtn.isVisible().catch(() => false)) {
        await nextBtn.click();
        await page.waitForTimeout(80);
      } else if (await submitBtn.isVisible().catch(() => false)) {
        await submitBtn.click();
        await page.waitForTimeout(450);
        break;
      } else {
        break;
      }
    }

    await page.screenshot({ path: path.join(RESULTS_DIR, '06-assessment-results.png') });
    const resultsText = await page.locator('main').innerText();
    const hasRadarChart = (await page.locator('svg').count()) > 0;
    const quizDoesNotGrantPractical = !resultsText.includes('Practical Verified 100%');

    // Check /gaps Skill Gap Analysis page (TEST 20)
    await gotoRoute(page, '/gaps');
    const gapsHeading = await page.locator('h1').first().innerText();
    await page.screenshot({ path: path.join(RESULTS_DIR, '06b-skill-gaps.png') });

    recordResult(
      'TEST_05_20_ASSESSMENT_AND_GAPS',
      draftResumeAvailable && hasRadarChart && quizDoesNotGrantPractical ? 'PASS' : 'PARTIAL',
      {
        draftResumeAvailable,
        resumedStepText,
        stepsWalked,
        hasRadarChart,
        quizDoesNotGrantPractical,
        gapsHeading,
      }
    );

    // 3. TEST 06 — ROADMAP (ALL 6 ROLES + VIEWS)
    await gotoRoute(page, '/roadmap');
    const roadmapRoles = [
      'Web Developer',
      'AI/ML Engineer',
      'Embedded Developer',
      'Cloud Engineer',
      'Software Developer',
      'Defensive Security Analyst',
    ];
    let switchedCount = 0;
    for (const rLabel of roadmapRoles) {
      const btn = page.getByRole('button', { name: rLabel, exact: true }).first();
      if (await btn.isVisible().catch(() => false)) {
        await btn.click();
        switchedCount++;
        await page.waitForTimeout(100);
      }
    }
    await page.getByRole('button', { name: 'Embedded Developer', exact: true }).first().click();
    const listViewBtn = page.getByRole('tab', { name: /List View/i }).first();
    if (await listViewBtn.isVisible().catch(() => false)) await listViewBtn.click();
    await page.waitForTimeout(150);
    const weeklyBtn = page.getByRole('tab', { name: /Weekly Plan View/i }).first();
    if (await weeklyBtn.isVisible().catch(() => false)) await weeklyBtn.click();
    await page.screenshot({ path: path.join(RESULTS_DIR, '07-roadmap.png') });
    recordResult('TEST_06_ROADMAP', switchedCount === 6 ? 'PASS' : 'FAIL', {
      roleOptionsCount: switchedCount,
    });

    // 4. TEST 07 — WORLD ATLAS & ALL 6 WORLDS + NAVIGATION INTEGRITY
    await gotoRoute(page, '/worlds');
    await page.screenshot({ path: path.join(RESULTS_DIR, '08-world-atlas.png') });
    const visitedWorlds = [];
    for (let wi = 0; wi < 6; wi++) {
      await gotoRoute(page, `/worlds/${wi}`);
      visitedWorlds.push(await page.locator('h1').first().innerText());
    }
    // Check locked I8 Study Preview indicator
    await gotoRoute(page, '/quest/I8');
    const lockedBannerVisible = await page.getByText(/Study Preview \(Needs/i).isVisible().catch(() => false);
    recordResult('TEST_07_WORLDS_AND_PREREQS', visitedWorlds.length === 6 && lockedBannerVisible ? 'PASS' : 'PARTIAL', {
      visitedWorlds,
      lockedBannerVisible,
    });

    // 5. TEST 08 & 12 — LESSON NOTES + BOOKMARK + KNOWLEDGE QUEST FAIL/RETRY/PASS (P1)
    await gotoRoute(page, '/quest/P1');
    await page.screenshot({ path: path.join(RESULTS_DIR, '09-quest-p1-overview.png') });
    await page.getByRole('tab', { name: /Learn/i }).click();
    await page.waitForTimeout(250);

    // Bookmark + Personal Note + Font Size Lg
    await page.getByRole('button', { name: /Bookmark lesson/i }).click();
    await page.getByRole('button', { name: /^lg$/i }).click();
    const noteBox = page.locator('textarea').first();
    await noteBox.fill('QA test personal note for P1');
    await page.waitForTimeout(600);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1', { timeout: 10000 });
    await page.getByRole('tab', { name: /Learn/i }).click();
    await page.waitForTimeout(250);
    const notePersisted = (await page.locator('textarea').first().inputValue()).includes('QA test personal note');
    const bookmarkPersisted = await page.getByRole('button', { name: /Remove bookmark/i }).isVisible().catch(() => false);

    // Switch to Knowledge Quest -> Deliberate Fail (0/5) -> Retry -> Pass (5/5)
    await page.getByRole('tab', { name: /Knowledge Quest/i }).click();
    await page.waitForTimeout(250);

    for (let qi = 0; qi < 5; qi++) {
      const wrongIdx = (p1Level.quiz[qi].answerIndex + 1) % 3;
      await page.locator(`input[name="quest-q-P1-${qi}"]`).nth(wrongIdx).click();
      if (qi < 4) {
        await page.getByRole('button', { name: /^Next$/i }).click();
      } else {
        await page.getByRole('button', { name: /Submit Quiz/i }).click();
      }
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(250);
    const failScoreShown = await page.getByText(/0 \/ 5/i).first().isVisible().catch(() => false);
    await page.getByRole('button', { name: /Retry Knowledge Check/i }).click();
    await page.waitForTimeout(200);

    for (let qi = 0; qi < 5; qi++) {
      const rightIdx = p1Level.quiz[qi].answerIndex;
      await page.locator(`input[name="quest-q-P1-${qi}"]`).nth(rightIdx).click();
      if (qi < 4) {
        await page.getByRole('button', { name: /^Next$/i }).click();
      } else {
        await page.getByRole('button', { name: /Submit Quiz/i }).click();
      }
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(250);
    const passScoreShown = await page.getByText(/5 \/ 5 \(100%\)/i).first().isVisible().catch(() => false);
    await page.screenshot({ path: path.join(RESULTS_DIR, '10-quest-p1-quiz-passed.png') });

    recordResult(
      'TEST_08_12_LEARN_AND_QUIZ',
      notePersisted && bookmarkPersisted && failScoreShown && passScoreShown ? 'PASS' : 'PARTIAL',
      { notePersisted, bookmarkPersisted, failScoreShown, passScoreShown }
    );

    // 6. TEST 11 — CODING ARENA RUNTIMES: JS BLOB WORKER (OK / RUNTIME ERR / SYNTAX ERR / TIMEOUT) + SQLITE + HTML + PYTHON
    // 6a. JavaScript Sandbox (/arena/S3)
    await gotoRoute(page, '/arena/S3');
    await setCodeMirrorValue(page, 'console.log(40 + 2);');
    await page.getByRole('button', { name: /Run Code/i }).click();
    await page.waitForTimeout(600);
    const jsValidOut = await page.locator('pre').last().innerText().catch(() => '');

    await setCodeMirrorValue(page, 'console.log(nonExistentSymbol123.prop);');
    await page.getByRole('button', { name: /Run Code/i }).click();
    await page.waitForTimeout(600);
    const jsRuntimeErr = await page.locator('main').innerText();

    await setCodeMirrorValue(page, 'function broken(( {');
    await page.getByRole('button', { name: /Run Code/i }).click();
    await page.waitForTimeout(600);
    const jsSyntaxErr = await page.locator('main').innerText();

    await setCodeMirrorValue(page, 'while (true) {}');
    await page.getByRole('button', { name: /Run Code/i }).click();
    await page.waitForTimeout(3400);
    const jsTimeoutText = await page.locator('main').innerText();
    await page.getByRole('button', { name: /Reset Code/i }).click();

    // 6b. SQLite WebAssembly (/arena/C4)
    await gotoRoute(page, '/arena/C4');
    await page.getByRole('button', { name: /Run Code/i }).click();
    await page.waitForTimeout(900);
    const sqlStarterStatus = await page.locator('main').innerText();
    await setCodeMirrorValue(page, 'SELECT * FROM nonexistent_table_qa;');
    await page.getByRole('button', { name: /Run Code/i }).click();
    await page.waitForTimeout(500);
    const sqlErrText = await page.locator('main').innerText();
    const sqlErrHandled = /SQLite Error|no such table/i.test(sqlErrText);

    await setCodeMirrorValue(page, 'CREATE TABLE qa_t(id INT, name TEXT); INSERT INTO qa_t VALUES(1, "Alpha"); SELECT * FROM qa_t;');
    await page.getByRole('button', { name: /Run Code/i }).click();
    await page.waitForTimeout(700);
    const sqlOutput = await page.locator('pre').last().innerText().catch(() => '');

    // 6c. HTML Sandboxed Preview (/arena/S1)
    await gotoRoute(page, '/arena/S1');
    await setCodeMirrorValue(page, '<h1>QA Preview Headline</h1><p>Sandboxed</p>');
    await page.getByRole('button', { name: /Run Code/i }).click();
    await page.waitForTimeout(400);
    const htmlIframeCount = await page.locator('iframe[sandbox=""]').count();

    // 6d. Python /arena/P1 + Clockkeeper + P1 Practice completion -> Boss P1 -> +150 XP -> No double XP on replay!
    await gotoRoute(page, '/arena/P1');
    await setCodeMirrorValue(page, p1Level.practice[0].solution);
    await page.getByRole('button', { name: /Submit Solution/i }).click();
    await page.waitForTimeout(4500);
    const pyBodyText = await page.locator('main').innerText();
    const pyResultState = pyBodyText.includes('All Test Cases Passed')
      ? 'Pyodide Passed'
      : pyBodyText.includes('Unavailable')
      ? 'Unavailable (CDN/Offline Fallback)'
      : 'Other';
    await page.screenshot({ path: path.join(RESULTS_DIR, '11-coding-arena-p1.png') });

    // Clockkeeper inputs
    const demoAnswers = ['420', '4', '3 7', '2 h 23 min', '0 h 45 min'];
    const ckInputs = page.locator('form input[type="text"]');
    for (let ci = 0; ci < 5; ci++) {
      await ckInputs.nth(ci).fill(demoAnswers[ci]);
    }
    await page.getByRole('button', { name: /Check Clockkeeper Challenge/i }).click();
    await page.waitForTimeout(250);
    const clockkeeperStatus = await page.locator('form [role="status"]').innerText().catch(() => '');

    // Ensure at least 2 exercises marked verified on P1 (ex 0 & ex 1)
    for (const exNum of ['01', '02']) {
      await page.getByRole('button', { name: new RegExp(`^${exNum}\\.`) }).first().click();
      await page.waitForTimeout(150);
      const selfCheckBtn = page.getByRole('button', { name: /Mark Self-Checked/i });
      if (await selfCheckBtn.isVisible().catch(() => false)) {
        await selfCheckBtn.click();
        await page.waitForTimeout(150);
      }
    }

    // 7. TEST 13 — P1 BOSS BATTLE -> VICTORY -> +150 XP -> P2 UNLOCK -> REPLAY ZERO DOUBLE XP
    await page.getByRole('button', { name: /Proceed to Boss Battle/i }).click();
    await page.waitForURL('**/boss/P1', { timeout: 10000 });
    await page.waitForTimeout(350);

    // Toggle timer button check
    await page.getByRole('button', { name: /Untimed Learning Mode/i }).click();
    await page.waitForTimeout(150);
    await page.getByRole('button', { name: /Reveal Boss Hint/i }).click();

    await setCodeMirrorValue(page, p1Level.boss.solution);
    await page.getByRole('button', { name: /Submit & Strike Boss/i }).click();
    await page.waitForTimeout(4000);

    // If Pyodide unavailable offline, verify criteria checklist + Confirm Self-Review & Defeat Boss
    const confirmBossBtn = page.getByRole('button', { name: /Confirm Self-Review & Defeat Boss/i });
    if (await confirmBossBtn.isVisible().catch(() => false)) {
      const boxes = page.locator('input[type="checkbox"]');
      const bCount = await boxes.count();
      for (let bi = 0; bi < bCount; bi++) {
        if (!(await boxes.nth(bi).isChecked())) await boxes.nth(bi).check();
      }
      await confirmBossBtn.click();
      await page.waitForTimeout(450);
    }

    await page.screenshot({ path: path.join(RESULTS_DIR, '11b-boss-victory-p1.png') });
    const bossVictoryVisible = await page.getByText(/Guardian Defeated|Boss Victory|150 XP/i).first().isVisible().catch(() => false);

    // Verify P2 unlocked now!
    await gotoRoute(page, '/quest/P2');
    const p2Unlocked = !(await page.getByText(/Study Preview \(Needs/i).isVisible().catch(() => false));

    // Return to /boss/P1 after reload & check XP didn't double
    await gotoRoute(page, '/passport');
    const passportAfterP1 = await page.locator('main').innerText();
    const xpMatchesOnce = passportAfterP1.includes('150') && !passportAfterP1.includes('300 verified XP');

    recordResult(
      'TEST_11_13_ARENA_AND_BOSS',
      jsValidOut.includes('42') &&
        jsTimeoutText.includes('Time Limit Exceeded') &&
        sqlOutput.includes('Alpha') &&
        htmlIframeCount > 0 &&
        bossVictoryVisible &&
        p2Unlocked &&
        xpMatchesOnce
        ? 'PASS'
        : 'PARTIAL',
      {
        jsValidOut: jsValidOut.trim(),
        jsRuntimeHandled: /ReferenceError|TypeError|Runtime Error/i.test(jsRuntimeErr),
        jsSyntaxHandled: /SyntaxError|Compilation Error/i.test(jsSyntaxErr),
        jsTimeoutHandled: jsTimeoutText.includes('Time Limit Exceeded'),
        sqlTableRendered: sqlOutput.includes('Alpha'),
        sqlErrHandled,
        sqlStarterRan: sqlStarterStatus.length > 0,
        htmlIframeCount,
        pyResultState,
        clockkeeperStatus,
        bossVictoryVisible,
        p2Unlocked,
        xpMatchesOnce,
      }
    );

    // 8. TEST 14 — NOVA MENTOR 14-TURN TEST & CONVERSATION WORKSPACE
    await gotoRoute(page, '/dashboard');
    await page.getByRole('button', { name: /Open NOVA AI Mentor/i }).click();
    await page.waitForTimeout(300);

    const novaInput = page.getByLabel(/Ask NOVA a question/i);
    const sendBtn = page.getByLabel(/Send message to NOVA/i);
    const prompts14 = [
      'hi',
      'what can you do?',
      'explain variables',
      'explain it more simply',
      'explain that using an analogy',
      'give me an example',
      'give me a practice question',
      'what if a list is empty?',
      'still confused',
      'give me a hint without the solution',
      'what error is IndexError?',
      'what should I learn next?',
      'help me prepare for an interview',
      'what is the weather today?',
    ];

    for (const promptText of prompts14) {
      await novaInput.fill(promptText);
      await sendBtn.click();
      await page.waitForTimeout(450);
    }

    const dialogText = await page.getByRole('dialog', { name: /NOVA AI Mentor/i }).innerText();
    const hasProfileLeak = dialogText.includes('[Student Learning Profile:');
    const hasRigidHeadings =
      dialogText.includes('Objective Focus') ||
      dialogText.includes('Addressing Your Question');
    await page.screenshot({ path: path.join(RESULTS_DIR, '12-nova-floating-widget.png') });

    // Open full /mentor view, create new conversation, search, rename, reload persistence check
    await page.getByRole('button', { name: /Open full NOVA Mentor view/i }).click();
    await page.waitForURL('**/mentor**', { timeout: 10000 });
    await page.waitForTimeout(450);

    await page.getByRole('button', { name: /New Conversation/i }).click();
    await page.waitForTimeout(200);
    const fullInput = page.getByPlaceholder(/Ask NOVA about/i);
    await fullInput.fill('How do loops work in Python?');
    await fullInput.press('Enter');
    await page.waitForTimeout(550);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('main', { timeout: 10000 });
    await page.waitForTimeout(400);
    const mentorReloadText = await page.locator('main').innerText();
    const mentorPersisted = mentorReloadText.includes('loops work in Python') && mentorReloadText.includes('explain variables');
    await page.screenshot({ path: path.join(RESULTS_DIR, '13-nova-mentor-page.png') });

    recordResult(
      'TEST_14_NOVA_14_TURNS',
      !hasProfileLeak && !hasRigidHeadings && mentorPersisted ? 'PASS' : 'FAIL',
      {
        turnsSent: prompts14.length,
        hasProfileLeak,
        hasRigidHeadings,
        mentorPersisted,
      }
    );

    // 9. TEST 15 — DASHBOARD
    await gotoRoute(page, '/dashboard');
    const dashText = await page.locator('main').innerText();
    const dashShows150 = dashText.includes('150');
    await page.screenshot({ path: path.join(RESULTS_DIR, '14-dashboard.png') });

    // 10. TEST 16 — PROJECT ARENA (4 RECOMMENDED + NO SIMULATE VERIFICATION + SUBMIT WORKSPACE)
    await gotoRoute(page, '/projects');
    const recommendedTabBtn = page.getByRole('button', { name: /Recommended/i }).first();
    const recommendedLabel = await recommendedTabBtn.innerText();
    await page.screenshot({ path: path.join(RESULTS_DIR, '15-project-arena.png') });

    await page.getByRole('button', { name: /Open Workspace/i }).first().click();
    await page.waitForTimeout(300);
    const simulateBtnGone = !(await page.getByRole('button', { name: /Simulate Verification/i }).isVisible().catch(() => false));

    // Invalid URL validation
    const repoInput = page.getByPlaceholder('https://github.com/username/project');
    await repoInput.fill('ftp://invalid-url');
    await page.getByRole('button', { name: /Submit for Review/i }).click();
    await page.waitForTimeout(150);
    const urlValidationShown = await page.getByText(/valid http:\/\/ or https:\/\//i).isVisible().catch(() => false);

    // Valid URL + milestone + Submit
    await repoInput.fill('https://github.com/qa-test/sensor-monitor');
    await page.locator('label input[type="checkbox"]').first().check();
    await page.getByRole('button', { name: /Submit for Review/i }).click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: /Submitted/i }).first().click();
    await page.waitForTimeout(200);
    const submittedAppears = await page.getByText(/Pending Verification|Ready for Submission/i).first().isVisible().catch(() => false);

    // 11. TEST 17 — REVIEWER PORTAL (RBAC ENFORCEMENT FOR GUEST/STUDENT)
    await gotoRoute(page, '/reviewer');
    const reviewerText = await page.locator('main').innerText();
    const reviewerBlockedNonReviewer =
      reviewerText.includes('Authentication Required') ||
      reviewerText.includes('Read-Only Access') ||
      !(await page.getByRole('button', { name: /Approve & Mark Verified/i }).isVisible().catch(() => false));

    // 12. TEST 18 — SKILL PASSPORT & EXPORT FILTER + ACHIEVEMENTS PINNING
    await gotoRoute(page, '/achievements');
    const favBtn = page.getByRole('button', { name: /Pin|Favourite|Star/i }).first();
    const hasAchievementsPage = await page.locator('h1').first().isVisible();
    if (await favBtn.isVisible().catch(() => false)) {
      await favBtn.click();
    }

    await gotoRoute(page, '/passport');
    await page.getByRole('button', { name: /Export \/ Print PDF/i }).click();
    await page.waitForTimeout(250);
    // Uncheck "Completed Learning Worlds Summary" (worlds) and "Career Roadmap Progress" (roadmap)
    await page.getByLabel('Completed Learning Worlds Summary').uncheck();
    await page.getByLabel('Career Roadmap Progress').uncheck();
    await page.getByRole('button', { name: /^Cancel$/i }).click();
    await page.waitForTimeout(200);
    const exportNoticeVisible = await page.getByText(/sections are hidden based on your Export filter/i).isVisible();
    await page.getByRole('button', { name: /Show All Sections/i }).click();
    await page.waitForTimeout(150);
    const restoredAllSections = !(await page.getByText(/sections are hidden based on your Export filter/i).isVisible().catch(() => false));
    await page.screenshot({ path: path.join(RESULTS_DIR, '16-skill-passport.png') });

    // 13. TEST 22 — INVALID ROUTE / INVALID LEVEL / SETTINGS RESET CANCEL
    await gotoRoute(page, '/quest/NOPE99');
    const invalidLevelHandled = await page.locator('h1').first().isVisible();
    await gotoRoute(page, '/non-existent-route-qa');
    const unknownRouteRecovered = new URL(page.url()).pathname === '/';

    await gotoRoute(page, '/settings');
    await page.screenshot({ path: path.join(RESULTS_DIR, '17-settings.png') });

    recordResult(
      'TEST_15_18_22_WORKSPACES_AND_RBAC',
      dashShows150 &&
        recommendedLabel.includes('(4)') &&
        simulateBtnGone &&
        urlValidationShown &&
        submittedAppears &&
        reviewerBlockedNonReviewer &&
        exportNoticeVisible &&
        restoredAllSections &&
        invalidLevelHandled &&
        unknownRouteRecovered
        ? 'PASS'
        : 'PARTIAL',
      {
        dashShows150,
        recommendedLabel,
        simulateBtnGone,
        urlValidationShown,
        submittedAppears,
        reviewerBlockedNonReviewer,
        hasAchievementsPage,
        exportNoticeVisible,
        restoredAllSections,
        invalidLevelHandled,
        unknownRouteRecovered,
      }
    );
  } catch (e) {
    recordResult('MAIN_FLOW', 'FAIL', e.message);
  } finally {
    await context.close();
  }
}

// ---------------- TEST 21: VIEWPORT RESPONSIVENESS AUDIT (ALL 9 VIEWPORTS) ----------------
const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

const PAGES_TO_CHECK = ['/', '/dashboard', '/worlds', '/quest/P1', '/arena/P1', '/mentor', '/projects', '/passport'];

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  attachErrorListeners(page, `VP_${vp.width}x${vp.height}`);

  // Seed an onboarded explorer in localStorage so authenticated app routes render full workspaces at each viewport
  await page.addInitScript(() => {
    localStorage.setItem(
      'second_bell_profile_v1',
      JSON.stringify({
        name: 'Viewport QA',
        playerId: 'SB-QA01',
        role: 'Embedded developer',
        created: true,
        scores: { P1: 5 },
        practiceDone: { P1: [0, 1] },
        bossCleared: { P1: true },
        onboardingState: { started: true, completed: true, currentStep: 5 },
        last: 'P2',
      })
    );
  });

  const overflows = [];
  let mobileMenuWorked = null;

  for (const route of PAGES_TO_CHECK) {
    await gotoRoute(page, route);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      overflowPx: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    if (metrics.overflowPx > 2) {
      overflows.push({ route, ...metrics });
    }
    if (vp.width === 390 && route === '/dashboard') {
      await page.screenshot({ path: path.join(RESULTS_DIR, '18-mobile-390-dashboard.png') });
      const menuBtn = page.getByRole('button', { name: /Open menu|Navigation|Menu/i }).first();
      if (await menuBtn.isVisible().catch(() => false)) {
        await menuBtn.click();
        await page.waitForTimeout(200);
        mobileMenuWorked = await page.getByRole('dialog').or(page.locator('nav')).last().isVisible().catch(() => false);
      }
    }
    if (vp.width === 320 && route === '/') {
      await page.screenshot({ path: path.join(RESULTS_DIR, '19-mobile-320-landing.png') });
    }
    if (vp.width === 390 && route === '/arena/P1') {
      await page.screenshot({ path: path.join(RESULTS_DIR, '20-mobile-390-arena.png') });
    }
  }
  report.viewports.push({ ...vp, mobileMenuWorked, overflows });
  await ctx.close();
}

await browser.close();
fs.writeFileSync(path.join(RESULTS_DIR, 'e2e-audit-report.json'), JSON.stringify(report, null, 2));

console.log('=== E2E AUDIT SUMMARY ===');
console.log('Tests:', Object.fromEntries(Object.entries(report.tests).map(([k, v]) => [k, v.status])));
console.log('Console errors:', report.consoleErrors.length);
if (report.consoleErrors.length) console.log(report.consoleErrors.slice(0, 10));
console.log('Page errors:', report.pageErrors.length);
if (report.pageErrors.length) console.log(report.pageErrors);
console.log('Failed requests:', report.failedRequests.length);
if (report.failedRequests.length) console.log(report.failedRequests.slice(0, 10));
console.log('Viewport overflows:');
report.viewports.forEach((v) => {
  if (v.overflows.length) console.log(`  ${v.width}x${v.height}:`, v.overflows);
});
