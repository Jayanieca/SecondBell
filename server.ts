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
const PRIMARY_GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';
const FALLBACK_GEMINI_MODEL = 'gemini-3.5-flash-lite';

interface FirebaseAppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
let firebaseConfig: FirebaseAppletConfig = {};
try {
  if (fs.existsSync(firebaseConfigPath)) {
    firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8')) as FirebaseAppletConfig;
  }
} catch {
  firebaseConfig = {};
}

const hasValidFirebaseProject =
  Boolean(firebaseConfig.projectId) &&
  firebaseConfig.projectId !== 'remixed-project-id';

const adminApp = hasValidFirebaseProject
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId: firebaseConfig.projectId })
  : null;

interface MentorRequestBody {
  levelId?: string;
  levelTitle?: string;
  objective?: string;
  notes?: string[];
  sources?: string[];
  action?: string;
  question?: string;
  role?: string;
  learningMemory?: {
    preferredStyle?: string;
    programmingLanguage?: string;
    careerObjective?: string;
  };
}

interface CurriculumCacheShape {
  routes?: Record<string, { project: string; sequence: string[]; checks: string[]; evidence: string }>;
  levels: Array<{
    id: string;
    title: string;
    objective: string;
    notes: string[];
    sources: string[];
    world?: string;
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

const PUBLIC_SITEMAP_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/how-it-works', changefreq: 'monthly', priority: '0.8' },
  { path: '/worlds', changefreq: 'weekly', priority: '0.9' },
  { path: '/worlds/0', changefreq: 'monthly', priority: '0.7' },
  { path: '/worlds/1', changefreq: 'monthly', priority: '0.7' },
  { path: '/worlds/2', changefreq: 'monthly', priority: '0.7' },
  { path: '/worlds/3', changefreq: 'monthly', priority: '0.7' },
  { path: '/worlds/4', changefreq: 'monthly', priority: '0.7' },
  { path: '/worlds/5', changefreq: 'monthly', priority: '0.7' },
  { path: '/privacy', changefreq: 'monthly', priority: '0.5' },
  { path: '/terms', changefreq: 'monthly', priority: '0.5' },
  { path: '/accessibility', changefreq: 'monthly', priority: '0.5' },
];

const PRIVATE_ROBOTS_PREFIXES = [
  '/dashboard',
  '/character',
  '/assessment',
  '/gaps',
  '/roadmap',
  '/mentor',
  '/projects',
  '/passport',
  '/achievements',
  '/settings',
  '/reviewer',
  '/quest',
  '/arena',
  '/boss',
];

function resolveSiteOrigin(req: express.Request): string {
  const configured = (process.env.VITE_SITE_URL || process.env.APP_URL || '').trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto =
    typeof forwardedProto === 'string' && forwardedProto.length > 0
      ? forwardedProto.split(',')[0].trim()
      : req.protocol || 'https';
  const host = req.get('host');
  return host ? `${proto}://${host}` : '';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '64kb' }));

  app.get('/robots.txt', (req, res) => {
    const origin = resolveSiteOrigin(req);
    const sitemapLine = origin ? `Sitemap: ${origin}/sitemap.xml` : 'Sitemap: /sitemap.xml';
    const body = [
      'User-agent: *',
      'Allow: /',
      'Allow: /about',
      'Allow: /how-it-works',
      'Allow: /worlds',
      'Allow: /privacy',
      'Allow: /terms',
      'Allow: /accessibility',
      '',
      ...PRIVATE_ROBOTS_PREFIXES.map((p) => `Disallow: ${p}`),
      '',
      sitemapLine,
      '',
    ].join('\n');
    res.type('text/plain').send(body);
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = resolveSiteOrigin(req);
    const urls = PUBLIC_SITEMAP_ROUTES.map(
      (entry) =>
        `  <url>\n    <loc>${origin ? `${origin}${entry.path}` : entry.path}</loc>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
    ).join('\n');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
    res.type('application/xml').send(xml);
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      track: 'B',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      geminiModel: PRIMARY_GEMINI_MODEL,
      firebaseAdminConfigured: Boolean(adminApp),
      firebaseProjectId: firebaseConfig.projectId || null,
      authMode: adminApp ? 'firebase-admin-verified' : 'guest-local-ready',
    });
  });

  // Backend auth/session descriptor verifying Firebase ID token via Firebase Admin SDK
  app.get('/api/auth/session', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (!token) {
        res.status(401).json({
          authenticated: false,
          mode: 'invalid_token',
          message: 'Empty Bearer token.',
        });
        return;
      }
      if (!adminApp) {
        res.status(503).json({
          authenticated: false,
          mode: 'admin_unconfigured',
          message: 'Firebase project configuration is not initialized.',
        });
        return;
      }
      try {
        const decoded = await getAuth(adminApp).verifyIdToken(token);
        res.json({
          authenticated: true,
          uid: decoded.uid,
          email: decoded.email ?? null,
          emailVerified: Boolean(decoded.email_verified),
          mode: 'firebase_auth',
          message: 'Verified Firebase ID token.',
        });
        return;
      } catch (err: unknown) {
        res.status(401).json({
          authenticated: false,
          mode: 'invalid_token',
          message: err instanceof Error ? err.message : 'Firebase ID token verification failed.',
        });
        return;
      }
    }
    res.json({
      authenticated: false,
      mode: 'guest_local',
      message: 'Guest local persistence active.',
    });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.clearCookie('__session');
    res.json({
      ok: true,
      authenticated: false,
      mode: 'guest_local',
      message: 'Session cleared; switched to guest local mode.',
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
    const learningStyle = body.learningMemory?.preferredStyle || 'simple';
    const progLang = body.learningMemory?.programmingLanguage || 'Python';
    const careerObj = body.learningMemory?.careerObjective || role;

    const matchedLevel = curriculumCache?.levels.find((l) => l.id === levelId);
    if (!matchedLevel) {
      res.status(400).json({ configured: true, error: 'Valid curriculum levelId is required.' });
      return;
    }

    const normalizedQ = question.toLowerCase().trim();
    const isGreeting =
      ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'help', 'help me', 'start'].includes(normalizedQ) ||
      normalizedQ === '';

    const generateSmartFallbackReply = () => {
      if (isGreeting) {
        return `Hey! Welcome back. You're currently exploring **${matchedLevel.title}** in **${matchedLevel.world || 'Learning World'}**. What would you like to work on today?\n\n- Continue your lesson notes\n- Understand a concept\n- Practise a coding problem\n- Ask a specific question`;
      }
      const notesSnippet = matchedLevel.notes[0] || matchedLevel.objective;
      return [
        `Hey there! For **${matchedLevel.title}**, here is what you need to focus on:`,
        '',
        notesSnippet,
        '',
        question ? `Regarding your question (*"${question}"*): Break the problem into logical steps, trace variables carefully, and test edge cases.` : 'Ready to practise? Try the Knowledge Quest or Coding Arena exercises for this level.',
      ].join('\n');
    };

    if (isGreeting) {
      res.json({
        configured: Boolean(process.env.GEMINI_API_KEY),
        live: Boolean(process.env.GEMINI_API_KEY),
        model: process.env.GEMINI_API_KEY ? PRIMARY_GEMINI_MODEL : 'curriculum-advisor (offline fallback)',
        levelId: matchedLevel.id,
        reply: generateSmartFallbackReply(),
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      res.json({
        configured: false,
        live: false,
        model: 'curriculum-advisor (offline fallback)',
        levelId: matchedLevel.id,
        reply: generateSmartFallbackReply(),
      });
      return;
    }

    const systemInstruction = [
      'You are NOVA, a friendly, intelligent, and patient personal technical tutor in SECOND BELL.',
      `Student profile (internal guidance only, never output profile tags or bracketed prefixes): Preferred explanation style is ${learningStyle}, preferred programming language is ${progLang}, career objective is ${careerObj}.`,
      'Respond naturally according to the student\'s actual question. Do not use rigid forced templates like "Objective Focus" or "Core Concept" in every response.',
      'If the student asks a coding question, provide clean markdown code examples. If explaining concepts, use clear analogies and bullet points.',
      'Never reveal graded boss solutions verbatim, never claim to grant XP or pass levels, and never invent external URLs.',
      'Keep your tone encouraging, conversational, and professional.',
    ].join(' ');

    const contextBlock = [
      `Level: ${matchedLevel.id} — ${matchedLevel.title} (${matchedLevel.world || 'Learning World'})`,
      `Objective: ${matchedLevel.objective}`,
      `Lesson notes:\n${matchedLevel.notes.join('\n')}`,
      `Vetted sources:\n${matchedLevel.sources.join('\n')}`,
      `Requested action: ${action}`,
      `Student question: ${question}`,
    ].join('\n\n');

    try {
      const ai = getAiClient(apiKey);
      const runModel = async (modelName: string) =>
        Promise.race([
          ai.interactions.create({
            model: modelName,
            system_instruction: systemInstruction,
            input: contextBlock,
            generation_config: {
              thinking_level: modelName === 'gemini-3.5-flash-lite' ? 'minimal' : 'low',
            },
            store: false,
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('REQUEST_TIMEOUT_45S')), 45000)
          ),
        ]);

      let activeModel = PRIMARY_GEMINI_MODEL;
      let interaction;
      try {
        interaction = await runModel(activeModel);
      } catch {
        if (activeModel !== FALLBACK_GEMINI_MODEL) {
          activeModel = FALLBACK_GEMINI_MODEL;
          interaction = await runModel(activeModel);
        } else {
          throw new Error('UPSTREAM_GEMINI_FAILURE');
        }
      }

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.json({
          configured: true,
          live: false,
          model: `${activeModel} (offline fallback)`,
          levelId: matchedLevel.id,
          reply: generateSmartFallbackReply(),
        });
        return;
      }

      res.json({
        configured: true,
        live: true,
        model: activeModel,
        levelId: matchedLevel.id,
        reply: answer,
      });
    } catch {
      res.json({
        configured: true,
        live: false,
        model: `${PRIMARY_GEMINI_MODEL} (offline fallback)`,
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
        model: 'curriculum-advisor (offline fallback)',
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
      const runCoachModel = async (modelName: string) =>
        Promise.race([
          ai.interactions.create({
            model: modelName,
            system_instruction: systemInstruction,
            input: prompt,
            generation_config: {
              thinking_level: modelName === 'gemini-3.5-flash-lite' ? 'minimal' : 'low',
            },
            store: false,
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('REQUEST_TIMEOUT_45S')), 45000)
          ),
        ]);

      let activeModel = PRIMARY_GEMINI_MODEL;
      let interaction;
      try {
        interaction = await runCoachModel(activeModel);
      } catch {
        if (activeModel !== FALLBACK_GEMINI_MODEL) {
          activeModel = FALLBACK_GEMINI_MODEL;
          interaction = await runCoachModel(activeModel);
        } else {
          throw new Error('UPSTREAM_GEMINI_FAILURE');
        }
      }

      const rawText = interaction.output_text?.trim() ?? '';
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        res.json({
          configured: true,
          live: false,
          model: `${activeModel} (offline fallback)`,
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
          model: `${activeModel} (offline fallback)`,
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
        model: activeModel,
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
        model: `${PRIMARY_GEMINI_MODEL} (offline fallback)`,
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
    const distHtmlPath = path.join(distDir, 'index.html');
    const baseHtml = fs.existsSync(distHtmlPath) ? fs.readFileSync(distHtmlPath, 'utf-8') : '';
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      if (!baseHtml) {
        res.sendFile(distHtmlPath);
        return;
      }
      const origin = resolveSiteOrigin(req);
      const reqPath = req.path === '/' ? '/' : req.path;
      const isPrivate = PRIVATE_ROBOTS_PREFIXES.some((prefix) => reqPath.startsWith(prefix));
      let html = baseHtml;
      if (origin) {
        const canonical = `${origin}${reqPath}`;
        const ogImage = `${origin}/brand/second-bell-social-preview.png`;
        html = html
          .replace('</head>', `  <link rel="canonical" href="${canonical}" />\n  </head>`)
          .replace('<meta property="og:url" content="/" />', `<meta property="og:url" content="${canonical}" />`)
          .replace(
            '<meta property="og:image" content="/brand/second-bell-social-preview.png" />',
            `<meta property="og:image" content="${ogImage}" />`
          )
          .replace(
            '<meta name="twitter:image" content="/brand/second-bell-social-preview.png" />',
            `<meta name="twitter:image" content="${ogImage}" />`
          );
      }
      if (isPrivate) {
        html = html.replace(
          '<meta name="robots" content="index, follow" />',
          '<meta name="robots" content="noindex, nofollow" />'
        );
      }
      res.type('text/html').send(html);
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`SECOND BELL server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
