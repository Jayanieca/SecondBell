import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  handleMentorRequest,
  stripProfilePrefix,
  type CurriculumShape,
  type MentorHistoryTurn,
} from '../server/novaMentor';

const curriculumPath = path.resolve(process.cwd(), 'src/data/curriculum.json');
const curriculum = JSON.parse(fs.readFileSync(curriculumPath, 'utf-8')) as CurriculumShape;

const FORBIDDEN_TEMPLATE_PATTERNS = [
  /Objective Focus/i,
  /Core Concept/i,
  /Addressing Your Question/i,
  /Career Alignment\s*\(/i,
  /\[Student Learning Profile:/i,
];

const SEVENTEEN_TURNS = [
  'hi',
  'who are you?',
  'what is Python?',
  'explain variables',
  'explain it more simply',
  'give me an example',
  'what does int() do?',
  'what is the difference between // and %?',
  'give me a practice question',
  'give me a hint',
  'explain arrays',
  'explain that using an analogy',
  'show me Python code',
  'explain the same thing in Java',
  'what should I learn next?',
  'how will this help an embedded developer?',
  'thank you',
] as const;

async function runNovaConversationTests() {
  // Verify defensive cleanup of accidental profile metadata prefixes without corrupting operators
  const cleanedLegacy = stripProfilePrefix(
    '[Student Learning Profile: Style=simple, Language=Python, Career=Embedded developer] hi'
  );
  assert.equal(cleanedLegacy, 'hi');
  const preservedOperators = stripProfilePrefix('What is // vs % and a * b?');
  assert.equal(preservedOperators, 'What is // vs % and a * b?');

  const history: MentorHistoryTurn[] = [];
  const sampleOutputs: Record<string, { mode: string; reply: string }> = {};

  for (let i = 0; i < SEVENTEEN_TURNS.length; i++) {
    const prompt = SEVENTEEN_TURNS[i];
    const response = await handleMentorRequest(
      {
        message: prompt,
        history: [...history],
        lessonContext: { levelId: 'P1', mode: 'general' },
        studentContext: {
          preferredStyle: 'simple',
          programmingLanguage: 'Python',
          careerObjective: 'Embedded developer',
          completedLevelIds: [],
          passedQuizLevelIds: ['P1'],
          revisionTopics: [],
          personalizationEnabled: true,
        },
      },
      curriculum
    );

    assert.ok(response.reply.trim().length > 0, `Turn ${i + 1} reply must be non-empty`);
    assert.equal(
      response.live,
      Boolean(process.env.GEMINI_API_KEY?.trim()),
      'live flag must honestly reflect GEMINI_API_KEY availability'
    );

    for (const pattern of FORBIDDEN_TEMPLATE_PATTERNS) {
      assert.equal(
        pattern.test(response.reply),
        false,
        `Turn ${i + 1} ("${prompt}") matched forbidden boilerplate pattern ${pattern}`
      );
    }

    // Specific quality & continuity assertions per turn
    if (prompt === 'hi') {
      assert.equal(response.intent, 'greeting');
      assert.ok(response.reply.length < 280, 'Greeting must be concise and natural');
      sampleOutputs['hi'] = { mode: response.connectionMode, reply: response.reply };
    } else if (prompt === 'who are you?') {
      assert.match(response.reply, /NOVA/);
    } else if (prompt === 'what is Python?') {
      assert.match(response.reply, /Python/i);
    } else if (prompt === 'explain variables') {
      assert.match(response.reply, /variable/i);
      sampleOutputs['explain variables'] = {
        mode: response.connectionMode,
        reply: response.reply,
      };
    } else if (prompt === 'explain it more simply') {
      assert.equal(response.intent, 'simplify');
      assert.equal(response.topic, 'variables');
      assert.match(response.reply, /box|variable|age|name/i);
      sampleOutputs['explain it more simply'] = {
        mode: response.connectionMode,
        reply: response.reply,
      };
    } else if (prompt === 'give me an example') {
      assert.equal(response.intent, 'example');
      assert.equal(response.topic, 'variables');
      assert.match(response.reply, /```/);
      sampleOutputs['give me an example'] = {
        mode: response.connectionMode,
        reply: response.reply,
      };
    } else if (prompt === 'what does int() do?') {
      assert.match(response.reply, /int\(\)/);
    } else if (prompt === 'what is the difference between // and %?') {
      assert.ok(response.reply.includes('//') && response.reply.includes('%'));
    } else if (prompt === 'give me a practice question') {
      assert.equal(response.intent, 'practice_question');
    } else if (prompt === 'give me a hint') {
      assert.equal(response.intent, 'hint');
      assert.match(response.reply, /Hint/i);
    } else if (prompt === 'explain arrays') {
      assert.equal(response.topic, 'arrays');
      assert.match(response.reply, /array|index/i);
    } else if (prompt === 'explain that using an analogy') {
      assert.equal(response.intent, 'analogy');
      assert.equal(response.topic, 'arrays');
      assert.match(response.reply, /locker|row|slot/i);
    } else if (prompt === 'show me Python code') {
      assert.equal(response.topic, 'arrays');
      assert.match(response.reply, /```python/);
    } else if (prompt === 'explain the same thing in Java') {
      assert.equal(response.topic, 'arrays');
      assert.match(response.reply, /Java/i);
      assert.match(response.reply, /```java/);
    } else if (prompt === 'what should I learn next?') {
      assert.equal(response.intent, 'next_quest');
      assert.match(response.reply, /P1/);
      assert.match(response.reply, /Coding Arena|Boss/i);
      sampleOutputs['what should I learn next?'] = {
        mode: response.connectionMode,
        reply: response.reply,
      };
    } else if (prompt === 'how will this help an embedded developer?') {
      assert.equal(response.intent, 'career_alignment');
      assert.match(response.reply, /Embedded developer/i);
      assert.match(response.reply, /sensor|C/i);
    } else if (prompt === 'thank you') {
      assert.equal(response.intent, 'thanks');
    }

    history.push({ sender: 'user', text: prompt });
    history.push({ sender: 'nova', text: response.reply });
  }

  console.log('ALL 17 NOVA CONVERSATION TURNS PASSED');
  console.log('\n--- SAMPLE OUTPUTS ---');
  for (const [key, val] of Object.entries(sampleOutputs)) {
    console.log(`\n[Prompt: ${key}] (mode: ${val.mode})\n${val.reply}\n`);
  }
}

runNovaConversationTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
