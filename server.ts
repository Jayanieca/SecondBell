import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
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

  // Backend-ready auth/session descriptor for future OAuth / account persistence
  app.get('/api/auth/session', (_req, res) => {
    res.json({
      authenticated: false,
      mode: 'guest_local',
      message: 'Guest local persistence active. Account sign-in can be connected here.',
    });
  });

  const getAiClient = (apiKey: string) =>
    new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

  // Scoped AI Mentor endpoint via server-side Gemini Interactions API
  app.post('/api/mentor', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        configured: false,
        error: 'Live AI Mentor is not configured on this server. Showing saved curriculum hints instead.',
      });
      return;
    }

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
          model: 'gemini-3.5-flash-lite',
          system_instruction: systemInstruction,
          input: contextBlock,
          generation_config: { thinking_level: 'minimal' },
          store: false,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('REQUEST_TIMEOUT_45S')), 45000)
        ),
      ]);

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({
          configured: true,
          error: 'Mentor returned an empty response. Use the saved lesson hints below.',
        });
        return;
      }

      res.json({
        configured: true,
        model: 'gemini-3.5-flash-lite',
        levelId: matchedLevel.id,
        reply: answer,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to reach Gemini Mentor service.';
      const isTimeout = message === 'REQUEST_TIMEOUT_45S';
      res.status(isTimeout ? 504 : 502).json({
        configured: true,
        error: isTimeout
          ? 'Mentor request timed out. Showing saved curriculum hints instead.'
          : `Mentor request failed: ${message}`,
      });
    }
  });

  // Personalised Career Roadmap Study Coach (additive guidance only; never overrides prerequisites)
  app.post('/api/roadmap-coach', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        configured: false,
        error:
          'Live AI Study Coach is not configured on this server. Your rule-based roadmap and schedule remain fully functional.',
      });
      return;
    }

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

    const role = typeof body.role === 'string' ? body.role.trim().slice(0, 60) : '';
    const route = role ? curriculumCache?.routes?.[role] : undefined;
    if (!route) {
      res.status(400).json({ configured: true, error: 'Valid career role is required.' });
      return;
    }

    const completedSet = new Set(Array.isArray(body.completedIds) ? body.completedIds.slice(0, 48) : []);
    const upcomingIds = (Array.isArray(body.upcomingIds) ? body.upcomingIds : route.sequence)
      .filter((id) => typeof id === 'string' && route.sequence.includes(id))
      .slice(0, 5);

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
          model: 'gemini-3.5-flash-lite',
          system_instruction: systemInstruction,
          input: prompt,
          generation_config: { thinking_level: 'minimal' },
          store: false,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('REQUEST_TIMEOUT_45S')), 45000)
        ),
      ]);

      const rawText = interaction.output_text?.trim() ?? '';
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        res.status(502).json({
          configured: true,
          error: 'AI Coach returned an unparseable response. Continue following your deterministic roadmap.',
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
        res.status(502).json({
          configured: true,
          error: 'AI Coach returned an incomplete response. Continue following your deterministic roadmap.',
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
        model: 'gemini-3.5-flash-lite',
        advice: {
          strategySummary,
          careerRelevance,
          stepBreakdown,
          revisionSuggestions,
          recommendedPractice: validatedPractice,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to reach AI Coach.';
      const isTimeout = message === 'REQUEST_TIMEOUT_45S';
      res.status(isTimeout ? 504 : 502).json({
        configured: true,
        error: isTimeout
          ? 'AI Coach request timed out. Continue following your deterministic roadmap.'
          : `AI Coach request failed: ${message}`,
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
