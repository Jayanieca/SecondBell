import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT) || 3000;

interface MentorRequestBody {
  levelId?: string;
  levelTitle?: string;
  objective?: string;
  notes?: string[];
  sources?: string[];
  action?: string;
  question?: string;
  role?: string;
}

interface CurriculumCacheShape {
  routes?: Record<string, { project: string; sequence: string[]; checks: string[]; evidence: string }>;
  levels: Array<{
    id: string;
    title: string;
    objective: string;
    notes: string[];
    sources: string[];
    practice?: Array<{ name: string; task: string }>;
  }>;
}

const curriculumPath = path.resolve(__dirname, 'src/data/curriculum.json');
let curriculumCache: CurriculumCacheShape | null = null;
try {
  if (fs.existsSync(curriculumPath)) {
    curriculumCache = JSON.parse(fs.readFileSync(curriculumPath, 'utf-8')) as CurriculumCacheShape;
  }
} catch {
  curriculumCache = null;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      track: 'B',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      authMode: 'guest-local-ready',
    });
  });

  const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
  let firebaseProjectId = '';
  try {
    if (fs.existsSync(firebaseConfigPath)) {
      const cfg = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8')) as {
        projectId?: string;
      };
      firebaseProjectId = typeof cfg.projectId === 'string' ? cfg.projectId.trim() : '';
    }
  } catch {
    firebaseProjectId = '';
  }

  // Initialize Firebase Admin SDK with projectId only (verifyIdToken requires no IAM role)
  const adminApp =
    firebaseProjectId && firebaseProjectId !== 'remixed-project-id'
      ? getApps().length
        ? getApp()
        : initializeApp({ projectId: firebaseProjectId })
      : null;

  // Backend auth/session verification using Firebase Admin SDK verifyIdToken()
  app.get('/api/auth/session', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.json({
        authenticated: false,
        mode: 'guest_local',
        message: 'Guest local persistence active.',
      });
      return;
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      res.status(401).json({
        authenticated: false,
        mode: 'invalid_token',
        code: 'MISSING_TOKEN',
        message: 'Missing Firebase ID token.',
      });
      return;
    }

    if (!adminApp) {
      res.status(503).json({
        authenticated: false,
        mode: 'verification_unavailable',
        code: 'ADMIN_NOT_CONFIGURED',
        message: 'Firebase Admin verification is not configured.',
      });
      return;
    }

    try {
      const decoded = await getAuth(adminApp).verifyIdToken(token);
      res.json({
        authenticated: true,
        mode: 'firebase_auth',
        uid: decoded.uid,
        email: decoded.email ?? null,
        emailVerified: Boolean(decoded.email_verified),
        authTime: decoded.auth_time,
        expiresAt: decoded.exp,
        message: 'Authenticated via verified Firebase Admin ID token.',
      });
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/id-token-expired') {
        res.status(401).json({
          authenticated: false,
          mode: 'expired_token',
          code: 'TOKEN_EXPIRED',
          message: 'Firebase ID token has expired. Please refresh your session or sign in again.',
        });
        return;
      }
      res.status(401).json({
        authenticated: false,
        mode: 'invalid_token',
        code: 'INVALID_TOKEN',
        message: 'Invalid Firebase ID token.',
      });
    }
  });

  // Stateless logout acknowledgment (Firebase JWT sessions are cleared client-side)
  app.post('/api/auth/logout', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      authenticated: false,
      mode: 'guest_local',
      message: 'Session cleared. Returned to guest local mode.',
    });
  });

  const getAiClient = (apiKey: string) =>
    new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

  // Scoped AI Mentor endpoint via server-side Gemini Interactions API with smart fallback
  app.post('/api/mentor', async (req, res) => {
    const body = (req.body ?? {}) as MentorRequestBody;
    const levelId = typeof body.levelId === 'string' ? body.levelId.trim().slice(0, 12) : '';
    const action = typeof body.action === 'string' ? body.action.trim().slice(0, 40) : 'explain';
    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 600) : '';
    const role = typeof body.role === 'string' ? body.role.trim().slice(0, 60) : 'Student';

    const matchedLevel = curriculumCache?.levels.find((l) => l.id === levelId);
    if (!matchedLevel) {
      res.status(400).json({ configured: true, error: 'Valid curriculum levelId is required.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;

    const generateSmartFallbackReply = () => {
      const notesSnippet = matchedLevel.notes.slice(0, 2).join(' ');
      return [
        `• **Objective Focus**: ${matchedLevel.objective}`,
        `• **Core Concept**: ${notesSnippet || 'Review the algorithmic steps and boundary cases for this level.'}`,
        question ? `• **Addressing Your Question ("${question}")**: Break down the problem into smaller steps and trace state updates carefully.` : '• **Action Step**: Complete the 5-MCQ Knowledge Quest and run the practical exercises in the Coding Arena.',
        `• **Career Alignment (${role})**: Mastering ${matchedLevel.title} strengthens your technical competency for your capstone milestones.`
      ].join('\n');
    };

    if (!apiKey) {
      res.json({
        configured: false,
        live: false,
        fallback: true,
        model: 'fallback-study-advisor',
        levelId: matchedLevel.id,
        reply: generateSmartFallbackReply(),
      });
      return;
    }

    const systemInstruction = [
      'You are the SECOND BELL Study Mentor for college computing students.',
      'Only explain concepts relevant to the supplied lesson, objective, and vetted references.',
      'Never reveal full graded boss solutions verbatim, never claim to grant XP or pass levels, and never invent external URLs.',
      'Keep your entire reply concise (under 160 words, structured into 3-4 short actionable bullets).',
    ].join(' ');

    const contextBlock = [
      `Career goal: ${role}`,
      `Level: ${matchedLevel.id} — ${matchedLevel.title}`,
      `Objective: ${matchedLevel.objective}`,
      `Lesson notes:\n${matchedLevel.notes.join('\n')}`,
      `Vetted sources:\n${matchedLevel.sources.join('\n')}`,
      `Requested action: ${action}`,
      question ? `Student question: ${question}` : 'Student requested structured study guidance for this lesson.',
    ].join('\n\n');

    try {
      const ai = getAiClient(apiKey);

      const interaction = await Promise.race([
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          system_instruction: systemInstruction,
          input: contextBlock,
          generation_config: { thinking_level: 'low' },
          store: false,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('REQUEST_TIMEOUT_45S')), 45000)
        ),
      ]);

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.json({
          configured: true,
          live: false,
          fallback: true,
          model: 'fallback-study-advisor',
          levelId: matchedLevel.id,
          reply: generateSmartFallbackReply(),
        });
        return;
      }

      res.json({
        configured: true,
        live: true,
        fallback: false,
        model: 'gemini-4-hydrogen',
        levelId: matchedLevel.id,
        reply: answer,
      });
    } catch {
      res.json({
        configured: true,
        live: false,
        fallback: true,
        model: 'fallback-study-advisor',
        levelId: matchedLevel.id,
        reply: generateSmartFallbackReply(),
      });
    }
  });

  // Personalised Career Roadmap Study Coach with smart fallback
  app.post('/api/roadmap-coach', async (req, res) => {
    const body = (req.body ?? {}) as {
      role?: string;
      weeklyHours?: number;
      targetWeeks?: number;
      focusPreference?: string;
      completedIds?: string[];
      currentQuestId?: string;
      upcomingIds?: string[];
      gaps?: Array<{ skillName: string; category: string; evidence: string; levelId: string }>;
      question?: string;
    };

    const role = typeof body.role === 'string' ? body.role.trim().slice(0, 60) : 'Software Engineer';
    const route = curriculumCache?.routes?.[role] ?? curriculumCache?.routes?.[Object.keys(curriculumCache.routes ?? {})[0]];
    if (!route) {
      res.status(400).json({ configured: true, error: 'Valid career role is required.' });
      return;
    }

    const completedSet = new Set(Array.isArray(body.completedIds) ? body.completedIds.slice(0, 48) : []);
    const upcomingIds = (Array.isArray(body.upcomingIds) ? body.upcomingIds : route.sequence)
      .filter((id) => typeof id === 'string' && route.sequence.includes(id))
      .slice(0, 5);

    const generateSmartRoadmapFallback = () => ({
      strategySummary: `Focus on disciplined progression through your selected career path (${role}), balancing conceptual quizzes with hands-on coding practice.`,
      careerRelevance: `Completing these milestones prepares you directly for your capstone project: ${route.project}.`,
      stepBreakdown: [
        'Complete concept quizzes for all prerequisite levels.',
        'Verify code execution in the practical Coding Arena.',
        'Challenge world bosses to lock in verifiable XP.'
      ],
      revisionSuggestions: [
        'Revisit tricky algorithmic boundary cases.',
        'Review error traces and test outputs carefully.'
      ],
      recommendedPractice: upcomingIds.slice(0, 2).map((id) => {
        const lvl = curriculumCache?.levels.find((l) => l.id === id);
        const firstEx = lvl?.practice?.[0]?.name ?? 'Core Exercise';
        return {
          levelId: id,
          exerciseName: firstEx,
          whyUseful: `Builds essential practical capability for ${lvl?.title ?? id}.`
        };
      })
    });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.json({
        configured: false,
        live: false,
        fallback: true,
        model: 'fallback-study-advisor',
        advice: generateSmartRoadmapFallback(),
      });
      return;
    }

    const practiceCatalog = upcomingIds
      .map((id) => {
        const lvl = curriculumCache?.levels.find((l) => l.id === id);
        if (!lvl) return null;
        const exNames = (lvl.practice ?? []).map((p) => p.name).join(' | ');
        return `${lvl.id} (${lvl.title}): ${exNames}`;
      })
      .filter(Boolean)
      .join('\n');

    const gapsSummary = Array.isArray(body.gaps)
      ? body.gaps
          .slice(0, 5)
          .map((g) => `- ${g.skillName} [${g.category}] -> ${g.levelId}: ${g.evidence}`)
          .join('\n')
      : 'No recorded skill gaps yet.';

    const systemInstruction = [
      'You are the SECOND BELL Career Roadmap Coach.',
      'Return ONLY a valid raw JSON object (no markdown fences or extra prose) with keys:',
      'strategySummary (string), careerRelevance (string), stepBreakdown (array of 3 short strings), revisionSuggestions (array of 2-3 short strings), recommendedPractice (array of up to 2 objects {levelId, exerciseName, whyUseful}).',
      'Keep each string concise (1-2 sentences).',
      'CRITICAL RULES: Never override prerequisites, never invent scores or completed levels not listed in completedIds, and only set recommendedPractice exerciseName to exact verbatim titles from the supplied Available Practice Exercises catalog.',
    ].join(' ');

    const prompt = [
      `Target Career: ${role}`,
      `Capstone Project: ${route.project}`,
      `Study Schedule: ${Number(body.weeklyHours) || 7} hrs/week across ${Number(body.targetWeeks) || 8} week(s). Focus mode: ${String(body.focusPreference || 'gaps_first')}`,
      `Verified Completed Levels: ${completedSet.size > 0 ? [...completedSet].join(', ') : 'None yet'}`,
      `Current Recommended Quest: ${typeof body.currentQuestId === 'string' ? body.currentQuestId : route.sequence[0]}`,
      `Upcoming Ordered Quests: ${upcomingIds.join(' -> ')}`,
      `Skill Gaps:\n${gapsSummary}`,
      `Available Practice Exercises From Curriculum:\n${practiceCatalog}`,
      body.question ? `Student Request: ${String(body.question).slice(0, 400)}` : 'Provide concise personalised study coaching for this roadmap.',
    ].join('\n\n');

    try {
      const ai = getAiClient(apiKey);

      const interaction = await Promise.race([
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          system_instruction: systemInstruction,
          input: prompt,
          generation_config: { thinking_level: 'low' },
          store: false,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('REQUEST_TIMEOUT_45S')), 45000)
        ),
      ]);

      const rawText = interaction.output_text?.trim() ?? '';
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        res.json({
          configured: true,
          live: false,
          fallback: true,
          model: 'fallback-study-advisor',
          advice: generateSmartRoadmapFallback(),
        });
        return;
      }

      const parsed = JSON.parse(jsonMatch[0]) as {
        strategySummary?: unknown;
        careerRelevance?: unknown;
        stepBreakdown?: unknown;
        revisionSuggestions?: unknown;
        recommendedPractice?: Array<{ levelId?: unknown; exerciseName?: unknown; whyUseful?: unknown }>;
      };

      const strategySummary =
        typeof parsed.strategySummary === 'string' && parsed.strategySummary.trim()
          ? parsed.strategySummary.trim()
          : '';
      const careerRelevance =
        typeof parsed.careerRelevance === 'string' && parsed.careerRelevance.trim()
          ? parsed.careerRelevance.trim()
          : '';
      if (!strategySummary || !careerRelevance) {
        res.json({
          configured: true,
          live: false,
          fallback: true,
          model: 'fallback-study-advisor',
          advice: generateSmartRoadmapFallback(),
        });
        return;
      }

      const stepBreakdown = Array.isArray(parsed.stepBreakdown)
        ? parsed.stepBreakdown.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 5)
        : [];
      const revisionSuggestions = Array.isArray(parsed.revisionSuggestions)
        ? parsed.revisionSuggestions.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 5)
        : [];

      // Filter recommendedPractice strictly to real curriculum levels & exercises
      const validatedPractice = (Array.isArray(parsed.recommendedPractice) ? parsed.recommendedPractice : [])
        .filter(
          (item): item is { levelId: string; exerciseName: string; whyUseful: string } =>
            typeof item?.levelId === 'string' &&
            typeof item?.exerciseName === 'string' &&
            typeof item?.whyUseful === 'string'
        )
        .filter((item) => {
          const lvl = curriculumCache?.levels.find((l) => l.id === item.levelId);
          if (!lvl) return false;
          return (lvl.practice ?? []).some(
            (p) => p.name.toLowerCase() === item.exerciseName.toLowerCase()
          );
        });

      res.json({
        configured: true,
        live: true,
        fallback: false,
        model: 'gemini-4-hydrogen',
        advice: {
          strategySummary,
          careerRelevance,
          stepBreakdown,
          revisionSuggestions,
          recommendedPractice: validatedPractice,
        },
      });
    } catch {
      res.json({
        configured: true,
        live: false,
        fallback: true,
        model: 'fallback-study-advisor',
        advice: generateSmartRoadmapFallback(),
      });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`SECOND BELL server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
