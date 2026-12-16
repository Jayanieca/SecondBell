import { GoogleGenAI } from '@google/genai';

export interface CurriculumPracticeItem {
  name: string;
  task: string;
  hint?: string;
}

export interface CurriculumQuizItem {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface CurriculumLevelShape {
  id: string;
  title: string;
  world?: string;
  language?: string;
  difficulty?: string;
  requires?: string[];
  topics?: string;
  objective: string;
  notes: string[];
  example?: string;
  sources: string[];
  quiz?: CurriculumQuizItem[];
  practice?: CurriculumPracticeItem[];
}

export interface CurriculumRouteShape {
  project: string;
  sequence: string[];
  checks: string[];
  evidence: string;
}

export interface CurriculumShape {
  routes?: Record<string, CurriculumRouteShape>;
  levels: CurriculumLevelShape[];
}

export interface MentorHistoryTurn {
  sender: 'user' | 'nova';
  text: string;
}

export interface MentorStudentContext {
  preferredStyle?: 'simple' | 'analogies' | 'rigorous' | 'socratic' | string;
  programmingLanguage?: string;
  careerObjective?: string;
  exploringBeforeDeciding?: boolean;
  experienceSummary?: string;
  completedLevelIds?: string[];
  passedQuizLevelIds?: string[];
  revisionTopics?: string[];
  lastError?: string;
  personalizationEnabled?: boolean;
}

export interface MentorLessonContext {
  levelId?: string;
  mode?: string;
}

export interface MentorRequestPayload {
  message?: string;
  question?: string;
  history?: MentorHistoryTurn[];
  lessonContext?: MentorLessonContext;
  studentContext?: MentorStudentContext;
  // Backward-compatible optional fields
  levelId?: string;
  action?: string;
  role?: string;
  learningMemory?: {
    preferredStyle?: string;
    programmingLanguage?: string;
    careerObjective?: string;
  };
}

export type NovaStatusReason =
  | 'live'
  | 'missing_api_key'
  | 'quota_exhausted'
  | 'invalid_credentials'
  | 'model_unsupported'
  | 'timeout'
  | 'upstream_unavailable';

export interface MentorResponsePayload {
  configured: boolean;
  live: boolean;
  connectionMode: 'live' | 'offline_assistant' | 'quota_exhausted';
  statusReason: NovaStatusReason;
  model: string;
  levelId: string;
  intent: MentorIntent;
  topic: string | null;
  reply: string;
}

export type MentorIntent =
  | 'greeting'
  | 'identity'
  | 'thanks'
  | 'simplify'
  | 'example'
  | 'analogy'
  | 'language_switch'
  | 'comparison'
  | 'practice_question'
  | 'hint'
  | 'next_quest'
  | 'career_alignment'
  | 'debug'
  | 'concept'
  | 'out_of_scope';

type TopicKey =
  | 'python_intro'
  | 'variables'
  | 'int_conversion'
  | 'floor_div_mod'
  | 'arrays'
  | 'conditionals'
  | 'loops'
  | 'functions'
  | 'collections'
  | 'oop'
  | 'c_foundations'
  | 'cpp_toolkit'
  | 'java_toolkit'
  | 'sql'
  | 'networks_http'
  | 'git'
  | 'javascript'
  | 'react'
  | 'complexity'
  | 'level_current';

const PRIMARY_GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';
const FALLBACK_GEMINI_MODEL = 'gemini-3.5-flash-lite';

export function stripProfilePrefix(raw: string): string {
  return raw.replace(/^\[Student Learning Profile:[^\]]*\]\s*/i, '').trim();
}

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

function detectRequestedLanguage(text: string): string | null {
  const q = normalizeText(text);
  if (/\bjava\b(?!script)/.test(q)) return 'Java';
  if (/\bpython\b/.test(q)) return 'Python';
  if (/\bc\+\+\b|\bcpp\b/.test(q)) return 'C++';
  if (/\bin c\b|\bc language\b|\bwith c\b/.test(q)) return 'C';
  if (/\bjavascript\b|\bjs\b/.test(q)) return 'JavaScript';
  if (/\bsql\b/.test(q)) return 'SQL';
  return null;
}

function detectTopicInText(text: string, curriculum: CurriculumShape): TopicKey | null {
  const q = normalizeText(text);

  if (
    q.includes('//') &&
    (q.includes('%') || q.includes('modulo') || q.includes('remainder') || q.includes('division'))
  ) {
    return 'floor_div_mod';
  }
  if (/what does int\(\)|int\(\)|convert.*int|string to int|text into numbers/.test(q)) {
    return 'int_conversion';
  }
  if (/\bvariable(s)?\b/.test(q)) {
    return 'variables';
  }
  if (/\barray(s)?\b|\bindexed sequence\b|\bd1\b|\barraylist\b/.test(q)) {
    return 'arrays';
  }
  if (/what is python|about python|why python/.test(q)) {
    return 'python_intro';
  }
  if (/\bif\/elif|\bconditional|\bdecision(s)?\b|\bboolean\b|\bp2\b/.test(q)) {
    return 'conditionals';
  }
  if (/\bloop(s)?\b|\bfor loop\b|\bwhile loop\b|\bp3\b/.test(q)) {
    return 'loops';
  }
  if (/\bfunction(s)?\b|\bdef \b|\bparameter|\breturn\b|\bp4\b/.test(q)) {
    return 'functions';
  }
  if (/\bdictionary|\bdictionaries|\bhash map|\bset\b|\blist(s)?\b|\bcollections\b|\bp5\b/.test(q)) {
    return 'collections';
  }
  if (/\bobject[- ]oriented|\boop\b|\bclass\b|\binheritance|\bp7\b/.test(q)) {
    return 'oop';
  }
  if (/\bpointer(s)?\b|\bc17\b|\bp6\b/.test(q)) {
    return 'c_foundations';
  }
  if (/\bc\+\+\b|\bcpp\b|\bp8\b/.test(q)) {
    return 'cpp_toolkit';
  }
  if (/\bjava\b(?!script)|\bp9\b/.test(q)) {
    return 'java_toolkit';
  }
  if (/\bsql\b|\bselect\b|\bjoin\b|\bdatabase\b|\bc3\b|\bc4\b/.test(q)) {
    return 'sql';
  }
  if (/\bhttp\b|\brest\b|\bapi\b|\bnetwork|\bc6\b|\bs5\b/.test(q)) {
    return 'networks_http';
  }
  if (/\bgit\b|\bcommit\b|\bbranch\b|\bs4\b/.test(q)) {
    return 'git';
  }
  if (/\bjavascript\b|\bdom\b|\bs3\b/.test(q)) {
    return 'javascript';
  }
  if (/\breact\b|\bcomponent|\busestate|\bs6\b/.test(q)) {
    return 'react';
  }
  if (/\bbig[- ]?o\b|\btime complexity|\bspace complexity/.test(q)) {
    return 'complexity';
  }

  for (const lvl of curriculum.levels) {
    if (
      q.includes(lvl.id.toLowerCase()) ||
      (lvl.title.length >= 4 && q.includes(lvl.title.toLowerCase()))
    ) {
      return 'level_current';
    }
  }

  return null;
}

function inferTopicFromHistory(
  history: MentorHistoryTurn[],
  curriculum: CurriculumShape,
  fallbackLevel: CurriculumLevelShape
): { topic: TopicKey; matchedLevel?: CurriculumLevelShape } {
  for (let i = history.length - 1; i >= 0; i--) {
    const turn = history[i];
    if (turn.sender === 'nova' && /practice prompt|Hint \d|recommended quest/i.test(turn.text)) {
      continue;
    }
    const clean = stripProfilePrefix(turn.text);
    const detected = detectTopicInText(clean, curriculum);
    if (detected && detected !== 'level_current') {
      return { topic: detected, matchedLevel: fallbackLevel };
    }
  }
  return { topic: 'level_current', matchedLevel: fallbackLevel };
}

function classifyIntent(
  message: string,
  mode: string,
  curriculum: CurriculumShape
): MentorIntent {
  const q = normalizeText(message);
  const wordCount = q ? q.split(' ').length : 0;

  if (
    !q ||
    (wordCount <= 4 &&
      /^(hi+|hello+|hey+|hey nova|hi nova|hello nova|good morning|good afternoon|good evening|yo|howdy|greetings)[!.?]*$/.test(
        q
      ))
  ) {
    return 'greeting';
  }

  if (
    /^(who are you|what are you|what is nova|who is nova|tell me about yourself|what can you do)[!.?]*$/.test(
      q
    ) ||
    /\bwho are you\b/.test(q)
  ) {
    return 'identity';
  }

  if (
    wordCount <= 6 &&
    /^(thank you|thanks|thanks a lot|thank u|thx|got it|makes sense|awesome|cool|great)[!.?]*$/.test(
      q
    )
  ) {
    return 'thanks';
  }

  if (mode === 'hint' || /\b(give me a hint|hint|clue|i am stuck|i'm stuck)\b/.test(q)) {
    return 'hint';
  }

  if (
    mode === 'practice' ||
    /\b(practice question|quiz me|test me|give me a problem|practice problem)\b/.test(q)
  ) {
    return 'practice_question';
  }

  if (
    /\b(what should i learn next|what next|next quest|next level|where should i go next|recommended next)\b/.test(
      q
    )
  ) {
    return 'next_quest';
  }

  if (
    /\b(how will this help|how does this help|why does this matter for|career|embedded developer|web developer|ai\/ml engineer|cloud engineer|software developer|defensive security analyst)\b/.test(
      q
    )
  ) {
    return 'career_alignment';
  }

  if (
    mode === 'coding' &&
    /\b(error|bug|traceback|exception|syntaxerror|typeerror|valueerror|wrong output|failing)\b/.test(
      q
    )
  ) {
    return 'debug';
  }
  if (/\b(syntaxerror|typeerror|valueerror|traceback|stack trace|debug this|fix this error)\b/.test(q)) {
    return 'debug';
  }

  if (
    /\b(same thing in|explain.*in (java|python|c\+\+|cpp|c|javascript)|convert.*to (java|python|c\+\+|c|javascript)|show me (python|java|c\+\+|c|javascript) code)\b/.test(
      q
    )
  ) {
    return 'language_switch';
  }

  if (/\b(analogy|metaphor|real[- ]world|everyday example)\b/.test(q)) {
    return 'analogy';
  }

  if (
    /\b(more simply|simpler|simple words|eli5|don't understand|dont understand|break it down|too complex|simpler way)\b/.test(
      q
    )
  ) {
    return 'simplify';
  }

  if (
    /\b(give (me )?(an |another )?example|show (me )?(an )?example|code example|for example)\b/.test(
      q
    )
  ) {
    return 'example';
  }

  if (
    /\b(difference between|compare|versus|\bvs\b)\b/.test(q) ||
    (q.includes('//') && q.includes('%'))
  ) {
    return 'comparison';
  }

  const detectedTopic = detectTopicInText(q, curriculum);
  if (detectedTopic) {
    return 'concept';
  }

  if (
    /\b(explain|what is|what does|how do|how does|why|list|string|loop|variable|function|integer|number|code|program)\b/.test(
      q
    )
  ) {
    return 'concept';
  }

  return 'out_of_scope';
}

function getNextRecommendedLevel(
  curriculum: CurriculumShape,
  student: MentorStudentContext
): { level: CurriculumLevelShape; routeName: string; project: string } {
  const routes = curriculum.routes ?? {};
  const roleName =
    student.careerObjective && routes[student.careerObjective]
      ? student.careerObjective
      : Object.keys(routes)[0] || 'Software developer';
  const route = routes[roleName];
  const completed = new Set(student.completedLevelIds ?? []);

  const seq = route?.sequence ?? curriculum.levels.map((l) => l.id);
  const candidateId =
    seq.find((id) => {
      if (completed.has(id)) return false;
      const lvl = curriculum.levels.find((l) => l.id === id);
      const reqs = lvl?.requires ?? [];
      return reqs.every((r) => completed.has(r));
    }) ??
    seq[0] ??
    'P1';

  const level =
    curriculum.levels.find((l) => l.id === candidateId) ?? curriculum.levels[0];

  return {
    level,
    routeName: roleName,
    project: route?.project ?? 'Build and verify a technical capstone',
  };
}

function renderTopicExplanation(
  topic: TopicKey,
  level: CurriculumLevelShape,
  student: MentorStudentContext,
  targetLangOverride?: string
): string {
  const style = student.preferredStyle || 'simple';
  const lang = targetLangOverride || student.programmingLanguage || 'Python';

  switch (topic) {
    case 'python_intro':
      return [
        '**Python** is a high-level programming language built to be readable and clear.',
        '',
        'It is widely used across SECOND BELL for:',
        '- **Fundamentals & problem solving** (variables, decisions, loops, functions)',
        '- **Data structures & algorithms** (lists, dictionaries, trees, graphs)',
        '- **Data tools, automation & machine learning**',
        '',
        'Here is a tiny Python example that stores a name and prints a greeting:',
        '',
        '```python',
        'name = "Asha"',
        'print("Welcome,", name)',
        '```',
      ].join('\n');

    case 'variables':
      if (lang.toLowerCase() === 'java') {
        return [
          'A **variable** gives a name to a value stored in memory. In **Java**, you declare the variable type first:',
          '',
          '```java',
          'int count = 5;',
          'String label = "sensors";',
          'count = count + 1;',
          'System.out.println(label + ": " + count);  // sensors: 6',
          '```',
          '',
          'Here `count` holds an integer (`int`) and `label` holds text (`String`).',
        ].join('\n');
      }
      return [
        'A **variable** is a named label that points to a value in memory so you can reuse or update it later.',
        '',
        'In Python, you create one with `=`:',
        '',
        '```python',
        'score = 10',
        'player = "Maya"',
        'score = score + 5',
        'print(player, score)  # Maya 15',
        '```',
        '',
        '- The name on the left (`score`) stores the value on the right (`10`).',
        '- `=` means **assignment**, not a math equality check (use `==` when comparing two values).',
        ...(style === 'rigorous'
          ? ['- Variables hold references to typed objects (`int`, `str`, `float`), so the value determines what operations are valid.']
          : []),
      ].join('\n');

    case 'int_conversion':
      return [
        'In Python, **`int()`** converts a value (usually text returned by `input()`) into a whole integer.',
        '',
        'Why it matters: `input()` always gives you text (`str`). Without `int()`, `"3" + "4"` joins characters into `"34"` instead of adding numbers:',
        '',
        '```python',
        'raw_hours = "4"          # text, like input() returns',
        'hours = int(raw_hours)   # converts "4" -> 4',
        'print(hours * 60)        # 240',
        '```',
        '',
        'If the text is not a valid whole number (like `"abc"`), `int()` raises a `ValueError`.',
      ].join('\n');

    case 'floor_div_mod':
      return [
        'Both `//` and `%` come from integer division, and they answer two complementary questions:',
        '',
        '| Operator | Name | What it gives | Example (`17` and `5`) |',
        '| --- | --- | --- | --- |',
        '| `//` | Floor (integer) division | How many **whole groups** fit | `17 // 5` gives `3` |',
        '| `%` | Modulo (remainder) | What is **left over** after whole groups | `17 % 5` gives `2` |',
        '',
        'A quick sanity check connects them: $(17 // 5) \\times 5 + (17 \\% 5) = 3 \\times 5 + 2 = 17$.',
        '',
        '```python',
        'seconds = 187',
        'minutes = seconds // 60   # 3 whole minutes',
        'leftover = seconds % 60   # 7 remaining seconds',
        'print(minutes, leftover)  # 3 7',
        '```',
      ].join('\n');

    case 'arrays':
      if (lang.toLowerCase() === 'java') {
        return [
          'In **Java**, an **array** holds a fixed number of elements of the same type in contiguous indexed slots starting at index `0`:',
          '',
          '```java',
          'int[] readings = {8, 3, 3, 5};',
          'System.out.println(readings[0]);  // 8 (instant O(1) lookup)',
          'System.out.println("Length: " + readings.length);',
          '',
          'for (int i = 0; i < readings.length; i++) {',
          '    System.out.println(i + " -> " + readings[i]);',
          '}',
          '```',
          '',
          '- Reading or updating `readings[i]` takes **$O(1)$** constant time.',
          '- If you need a sequence that grows dynamically in Java, use `ArrayList<Integer>`.',
        ].join('\n');
      }
      if (lang.toLowerCase() === 'c' || lang.toLowerCase() === 'c++') {
        return [
          `In **${lang}**, an array stores fixed-size elements of one type consecutively in memory, indexed from \`0\`:`,
          '',
          `\`\`\`${lang.toLowerCase() === 'c++' ? 'cpp' : 'c'}`,
          'int readings[4] = {8, 3, 3, 5};',
          'int first = readings[0]; // 8 (O(1) direct offset access)',
          '```',
          '',
          'Because elements sit side-by-side in memory, indexing is immediate, while inserting in the middle requires shifting later elements right.',
        ].join('\n');
      }
      return [
        'An **array** stores items in numbered, zero-based slots (`0, 1, 2, ...`). In **Python**, resizable `list` objects fill this role:',
        '',
        '```python',
        'scores = [8, 3, 3, 5]',
        'print(scores[0])      # 8 — reading by index takes O(1) time',
        'print(len(scores))    # 4',
        '',
        'for idx, value in enumerate(scores):',
        '    print(idx, value)',
        '```',
        '',
        '- **Lookup by index** (`scores[i]`): fast **$O(1)$** because the slot position is direct.',
        '- **Inserting or removing in the middle**: **$O(n)$** because elements after index `i` must shift left or right.',
      ].join('\n');

    case 'conditionals':
      return [
        'Conditionals let a program choose a branch using `if`, `elif`, and `else` based on boolean comparisons (`True` / `False`).',
        '',
        '```python',
        'score = 78',
        'if score < 0 or score > 100:',
        '    print("invalid")',
        'elif score >= 60:',
        '    print("pass")',
        'else:',
        '    print("retry")',
        '```',
        '',
        'Check invalid boundary values **first** so out-of-range inputs cannot slip into a broad passing branch.',
      ].join('\n');

    case 'loops':
      return [
        'A **loop** repeats work without duplicating code:',
        '- Use `for` when iterating over a sequence or a fixed `range(start, stop)` (remember `stop` is excluded).',
        '- Use `while` when repeating until a condition changes (and ensure the loop state moves toward stopping).',
        '',
        '```python',
        'total = 0',
        'for num in [2, 4, 1]:',
        '    total += num',
        'print(total)  # 7',
        '```',
      ].join('\n');

    case 'functions':
      return [
        'A **function** packages reusable logic under a clear name with parameters and a `return` value:',
        '',
        '```python',
        'def to_minutes(hours):',
        '    return hours * 60',
        '',
        'print(to_minutes(3))  # 180',
        '```',
        '',
        'Returning values (instead of only printing inside) makes functions easy to test and reuse.',
      ].join('\n');

    case 'collections':
      return [
        'Choosing the right Python collection depends on how you access the data:',
        '- **`list`**: preserves order and allows duplicates (`[1, 2, 2]`)',
        '- **`set`**: keeps unique items with fast membership checks (`"a" in seen`)',
        '- **`dict`**: maps keys to values (`counts.get(key, 0) + 1`)',
      ].join('\n');

    default: {
      const firstNote = level.notes[0] || level.objective;
      const lines = [
        `In **${level.id} (${level.title})**, the main goal is: ${level.objective}`,
        '',
        firstNote,
      ];
      if (level.example) {
        const fenceLang =
          level.language?.toLowerCase().includes('java')
            ? 'java'
            : level.language?.toLowerCase().includes('sql')
            ? 'sql'
            : level.language?.toLowerCase().includes('c++')
            ? 'cpp'
            : level.language?.toLowerCase().includes('c17')
            ? 'c'
            : level.language?.toLowerCase().includes('javascript')
            ? 'javascript'
            : 'python';
        lines.push('', `\`\`\`${fenceLang}`, level.example, '```');
      }
      return lines.join('\n');
    }
  }
}

function renderSimplifiedTopic(
  topic: TopicKey,
  level: CurriculumLevelShape
): string {
  switch (topic) {
    case 'variables':
      return [
        'Think of a **variable** simply as a labeled box holding one value.',
        '',
        '- `age = 20` puts `20` inside a box labeled `age`.',
        '- You can replace what is inside at any time (`age = 21`).',
        '- Then `print(age)` shows whatever is currently in that box.',
      ].join('\n');
    case 'int_conversion':
      return [
        'Simply put: anything typed with `input()` arrives as **text**, not a math number.',
        '',
        '`int("5")` turns the text `"5"` into the actual number `5` so you can add, subtract, or multiply with it.',
      ].join('\n');
    case 'floor_div_mod':
      return [
        'In simple words:',
        '- **`//`** tells you **how many full groups** you can make.',
        '- **`%`** tells you **how many are left over**.',
        '',
        'If you have `13` cookies and pack `5` per box: `13 // 5 = 2` full boxes, and `13 % 5 = 3` cookies left over.',
      ].join('\n');
    case 'arrays':
      return [
        'An **array** is just a numbered row of slots starting from `0`:',
        '- Slot `0` is the first item, slot `1` is the second, and so on.',
        '- Jumping straight to slot `2` is instant, while inserting a new item in the middle pushes the items behind it one step over.',
      ].join('\n');
    case 'python_intro':
      return 'Python is a programming language whose instructions read close to plain English—great for learning logic quickly without heavy syntax.';
    default:
      return [
        `Here is the short version for **${level.title}**:`,
        '',
        `- **Main idea:** ${level.objective}`,
        level.notes[0] ? `- **Key rule:** ${level.notes[0].split('. ')[0]}.` : '',
      ]
        .filter(Boolean)
        .join('\n');
  }
}

function renderTopicAnalogy(
  topic: TopicKey,
  level: CurriculumLevelShape
): string {
  switch (topic) {
    case 'arrays':
      return [
        'Imagine a row of **numbered school lockers** (`0, 1, 2, 3, ...`) bolted side by side:',
        '',
        '- Because the lockers sit in exact order, walking straight to Locker `#3` is instant—just like `arr[3]`.',
        '- If you want to squeeze a new locker into spot `#1`, everyone in lockers `#1`, `#2`, and `#3` has to shift one locker to the right to make room.',
      ].join('\n');
    case 'variables':
      return [
        'Think of a **variable** like a **labeled sticky note on a jar**:',
        '',
        '- The sticky note is the variable name (`score`).',
        '- Inside the jar sits the value (`10`).',
        '- Updating `score = 15` swaps the contents inside the jar while keeping the same sticky note on the front.',
      ].join('\n');
    case 'floor_div_mod':
      return [
        'Think of packing **apples into cartons of 6**:',
        '',
        '- If you pick `29` apples, **`29 // 6 = 4`** tells you how many **full cartons** you can seal.',
        '- **`29 % 6 = 5`** tells you how many **loose apples** remain on the table.',
      ].join('\n');
    case 'int_conversion':
      return [
        'Think of `int()` like **reading a price written on a cardboard sign** (`"25"`) so a calculator can do arithmetic with it:',
        '',
        'The digits `"25"` are just characters on paper until `int("25")` turns them into the numeric quantity `25`.',
      ].join('\n');
    default:
      return `Think of **${level.title}** as organizing one clean input-to-output step on an assembly station: verify what enters, apply one clear rule (${level.objective.toLowerCase()}), and check the edge cases before passing the result along.`;
  }
}

function renderTopicExample(
  topic: TopicKey,
  level: CurriculumLevelShape,
  lang: string
): string {
  const isJava = lang.toLowerCase() === 'java';
  switch (topic) {
    case 'variables':
      if (isJava) {
        return [
          'Here is a concrete Java variable example:',
          '',
          '```java',
          'int apples = 12;',
          'int eaten = 4;',
          'int remaining = apples - eaten;',
          'System.out.println("Remaining: " + remaining);  // 8',
          '```',
        ].join('\n');
      }
      return [
        'Here is a small Python variables example that tracks a timer conversion:',
        '',
        '```python',
        'total_minutes = 95',
        'hours = total_minutes // 60',
        'minutes = total_minutes % 60',
        'print(hours, "h", minutes, "min")  # 1 h 35 min',
        '```',
        '',
        'Each name (`total_minutes`, `hours`, `minutes`) holds a step so the formula stays readable.',
      ].join('\n');

    case 'int_conversion':
      return [
        'Here is how `int()` prevents string concatenation bugs:',
        '',
        '```python',
        'a = int("3")',
        'b = int("4")',
        'print("3" + "4")  # "34" (joined text)',
        'print(a + b)      # 7    (integer addition)',
        '```',
      ].join('\n');

    case 'floor_div_mod':
      return [
        '```python',
        'apples = 29',
        'box_size = 6',
        'full_boxes = apples // box_size  # 4',
        'leftover = apples % box_size     # 5',
        'print("Full:", full_boxes, "Left:", leftover)',
        '```',
      ].join('\n');

    case 'arrays':
      if (isJava) {
        return [
          'Here is an array traversal and value search in **Java**:',
          '',
          '```java',
          'int[] temps = {21, 24, 19, 24};',
          'int target = 24;',
          'for (int i = 0; i < temps.length; i++) {',
          '    if (temps[i] == target) {',
          '        System.out.println("Found at index " + i);',
          '    }',
          '}',
          '```',
        ].join('\n');
      }
      return [
        'Here is a Python list/array example that searches for matching indices without mutating the original list:',
        '',
        '```python',
        'temps = [21, 24, 19, 24]',
        'target = 24',
        'matches = [i for i, val in enumerate(temps) if val == target]',
        'print(matches)  # [1, 3]',
        '```',
      ].join('\n');

    default:
      if (level.example) {
        return [
          `Here is the worked example from **${level.id} (${level.title})**:`,
          '',
          '```python',
          level.example,
          '```',
        ].join('\n');
      }
      return [
        'Here is a quick example tracing input, transformation, and output:',
        '',
        '```python',
        'items = [10, 20, 30]',
        'print("Count:", len(items), "First:", items[0])',
        '```',
      ].join('\n');
  }
}

export function generateOfflineMentorReply(
  payload: MentorRequestPayload,
  curriculum: CurriculumShape
): {
  intent: MentorIntent;
  topic: TopicKey | null;
  levelId: string;
  reply: string;
} {
  const rawMessage = stripProfilePrefix(
    typeof payload.message === 'string'
      ? payload.message
      : typeof payload.question === 'string'
      ? payload.question
      : ''
  );
  const mode = (payload.lessonContext?.mode || payload.action || 'general').toLowerCase();
  const levelIdInput = (payload.lessonContext?.levelId || payload.levelId || 'P1').trim();
  const activeLevel =
    curriculum.levels.find((l) => l.id === levelIdInput) ?? curriculum.levels[0];

  const student: MentorStudentContext = {
    preferredStyle:
      payload.studentContext?.preferredStyle ||
      payload.learningMemory?.preferredStyle ||
      'simple',
    programmingLanguage:
      payload.studentContext?.programmingLanguage ||
      payload.learningMemory?.programmingLanguage ||
      'Python',
    careerObjective:
      payload.studentContext?.careerObjective ||
      payload.learningMemory?.careerObjective ||
      payload.role ||
      'Software developer',
    exploringBeforeDeciding: payload.studentContext?.exploringBeforeDeciding,
    experienceSummary: payload.studentContext?.experienceSummary,
    completedLevelIds: payload.studentContext?.completedLevelIds ?? [],
    passedQuizLevelIds: payload.studentContext?.passedQuizLevelIds ?? [],
    revisionTopics: payload.studentContext?.revisionTopics ?? [],
    lastError: payload.studentContext?.lastError,
    personalizationEnabled: payload.studentContext?.personalizationEnabled !== false,
  };

  const history = Array.isArray(payload.history) ? payload.history : [];
  const intent = classifyIntent(rawMessage, mode, curriculum);
  const topicSearchText =
    intent === 'language_switch'
      ? rawMessage.replace(/\b(in|to)\s+(java|python|c\+\+|cpp|c|javascript|js|sql)\b/gi, '').replace(/\b(python|java|c\+\+|cpp|javascript)\s+code\b/gi, '')
      : rawMessage;
  const directTopic = detectTopicInText(topicSearchText, curriculum);
  const resolvedTopic =
    directTopic ?? inferTopicFromHistory(history, curriculum, activeLevel).topic;
  const requestedLang = detectRequestedLanguage(rawMessage);

  let reply = '';

  switch (intent) {
    case 'greeting': {
      reply = `Hi! I'm NOVA, your study companion in SECOND BELL. Right now you're looking at **${activeLevel.id}: ${activeLevel.title}** — what would you like to explore, practise, or clarify?`;
      break;
    }

    case 'identity': {
      reply = [
        "I'm **NOVA**, your personal learning companion inside SECOND BELL.",
        '',
        'I can help you:',
        '- Understand programming, data structures, systems, and web concepts step by step',
        '- Walk through runnable examples or compare languages like Python and Java',
        '- Give progressive hints when you are stuck on a problem without spoiling answers',
        '- Recommend which quest fits your selected career path next',
      ].join('\n');
      break;
    }

    case 'thanks': {
      reply =
        "You're welcome! Whenever you want another example, a practice prompt, or help with the next quest, just ask.";
      break;
    }

    case 'simplify': {
      reply = renderSimplifiedTopic(resolvedTopic, activeLevel);
      break;
    }

    case 'analogy': {
      reply = renderTopicAnalogy(resolvedTopic, activeLevel);
      break;
    }

    case 'example': {
      reply = renderTopicExample(
        resolvedTopic,
        activeLevel,
        requestedLang || student.programmingLanguage || 'Python'
      );
      break;
    }

    case 'language_switch': {
      const targetLang = requestedLang || student.programmingLanguage || 'Python';
      if (
        /\bcode\b|\bshow me\b/.test(normalizeText(rawMessage)) &&
        !/\bexplain\b|\bsame thing\b/.test(normalizeText(rawMessage))
      ) {
        reply = renderTopicExample(resolvedTopic, activeLevel, targetLang);
      } else {
        reply = renderTopicExplanation(resolvedTopic, activeLevel, student, targetLang);
      }
      break;
    }

    case 'comparison': {
      if (resolvedTopic === 'floor_div_mod') {
        reply = renderTopicExplanation('floor_div_mod', activeLevel, student);
      } else {
        reply = renderTopicExplanation(resolvedTopic, activeLevel, student, requestedLang || undefined);
      }
      break;
    }

    case 'practice_question': {
      const firstPractice = activeLevel.practice?.[0];
      if (resolvedTopic === 'floor_div_mod' || resolvedTopic === 'int_conversion' || resolvedTopic === 'variables') {
        reply = [
          'Here is a quick ungraded practice question to test your understanding:',
          '',
          '**Problem:** Suppose a sensor logs `total_seconds = 143` as text (`"143"`). Convert it to an integer and print the number of whole minutes and leftover seconds separated by a space.',
          '',
          'Try writing the 3-line Python snippet yourself, or reply **"give me a hint"** if you want a nudge first.',
        ].join('\n');
      } else if (firstPractice) {
        reply = [
          `Here is an ungraded practice prompt from **${activeLevel.id}: ${activeLevel.title}**:`,
          '',
          `**${firstPractice.name}:** ${firstPractice.task}`,
          '',
          'Sketch your solution or ask me for a progressive hint whenever you want a clue.',
        ].join('\n');
      } else {
        reply =
          'Try writing a short snippet that reads an input, validates its boundary, and prints the expected result. Ask for a hint anytime!';
      }
      break;
    }

    case 'hint': {
      const prevHintsCount = history.filter(
        (h) => h.sender === 'nova' && /\bHint \d|nudge|First step:/i.test(h.text)
      ).length;
      const hintStep = Math.min(3, prevHintsCount + 1);
      const practiceHint = activeLevel.practice?.[0]?.hint;

      if (resolvedTopic === 'floor_div_mod' || resolvedTopic === 'int_conversion' || resolvedTopic === 'variables') {
        if (hintStep === 1) {
          reply =
            '**Hint 1 (Concept focus):** Start by turning the text input into an integer with `int(...)` before doing any math. Once you have a number, ask yourself which operator gives whole minutes and which gives the remaining seconds.';
        } else if (hintStep === 2) {
          reply =
            '**Hint 2 (Approach):** Divide by `60` using `//` for whole minutes, and use `% 60` for the leftover seconds. Multiply `minutes * 60 + seconds` mentally to verify it adds back to `143`.';
        } else {
          reply = [
            '**Hint 3 (Structure):** Fill in the missing expressions without jumping straight to an automated pass:',
            '',
            '```python',
            'total_seconds = int("143")',
            'minutes = ...  # whole groups of 60',
            'seconds = ...  # remainder after 60',
            'print(minutes, seconds)',
            '```',
          ].join('\n');
        }
      } else if (hintStep === 1) {
        reply = `**Hint 1 (Concept focus):** Focus on the goal of **${activeLevel.title}**: ${activeLevel.objective}${practiceHint ? ` (${practiceHint})` : ''}`;
      } else if (hintStep === 2) {
        reply =
          '**Hint 2 (Step-by-step plan):** Break your solution into three small parts:\n1. Parse or validate the input values.\n2. Apply the core rule or loop/condition step.\n3. Check edge cases (such as `0`, empty input, or boundary limits) before returning output.';
      } else {
        reply = [
          '**Hint 3 (Pseudocode outline):**',
          '',
          '```python',
          'def solve(data):',
          '    # 1. Validate boundaries or empty cases',
          '    # 2. Initialize your accumulator or result structure',
          '    # 3. Process items and return the clean result',
          '    pass',
          '```',
        ].join('\n');
      }
      break;
    }

    case 'next_quest': {
      const { level: nextLvl, routeName, project } = getNextRecommendedLevel(
        curriculum,
        student
      );
      const completedCount = student.completedLevelIds?.length ?? 0;
      const passedQuizOnly = (student.passedQuizLevelIds ?? []).filter(
        (id) => !(student.completedLevelIds ?? []).includes(id)
      );

      const parts = [
        `Based on your **${routeName}** path (${completedCount} verified level${completedCount === 1 ? '' : 's'} completed so far), your next recommended quest is **${nextLvl.id}: ${nextLvl.title}** in *${nextLvl.world || 'the curriculum'}*.`,
        '',
        `- **What you will practise:** ${nextLvl.objective}`,
        `- **Why now:** It is the earliest prerequisite-ready step toward your capstone (*${project}*).`,
      ];
      if (passedQuizOnly.includes(nextLvl.id)) {
        parts.push(
          `- **Note on your progress:** Passing the concept quiz in ${nextLvl.id} is a great start, and verifying the Coding Arena tasks + Boss Challenge is still needed to unlock full practical mastery and XP.`
        );
      }
      reply = parts.join('\n');
      break;
    }

    case 'career_alignment': {
      const q = normalizeText(rawMessage);
      const routes = curriculum.routes ?? {};
      const matchedRole =
        Object.keys(routes).find((r) => q.includes(r.toLowerCase())) ||
        (q.includes('embedded')
          ? 'Embedded developer'
          : student.careerObjective && routes[student.careerObjective]
          ? student.careerObjective
          : 'Software developer');
      const route = routes[matchedRole];

      if (matchedRole === 'Embedded developer') {
        reply = [
          `For an **Embedded developer**, these fundamentals translate directly to firmware and sensor pipelines:`,
          '',
          '- **Variables, integer division (`//`), and bounds checks** show up constantly when scaling raw ADC ticks, timers, and millisecond counters without wasting memory.',
          '- **Arrays (`D1`) and C foundations (`P6`)** teach fixed-width buffers where predicting index offsets and avoiding out-of-bounds writes is critical.',
          route
            ? `- **Your SECOND BELL milestone:** In the **${route.project}** capstone, you will filter valid simulated sensor samples (\`0\` to \`100\` in C), flag out-of-range inputs, and guard against division by zero.`
            : '',
        ]
          .filter(Boolean)
          .join('\n');
      } else {
        reply = [
          `For a **${matchedRole}**, mastering **${activeLevel.title}** strengthens the core logic and boundary-checking habits used in real codebases.`,
          route
            ? `\nIn SECOND BELL, this builds directly toward your capstone project: **${route.project}**.`
            : '',
        ].join('\n');
      }
      break;
    }

    case 'debug': {
      const errorHint = student.lastError?.trim();
      reply = [
        errorHint
          ? `Looking at your latest error (\`${errorHint.slice(0, 160)}\`), let's isolate where the actual value diverged from what was expected:`
          : 'To debug this quickly, check these three high-signal places:',
        '',
        '1. **Input type:** If reading text (`input()`), did you convert numbers with `int()` or `float()` first?',
        '2. **Boundary & empty cases:** Check index `0`, the final index `len(arr) - 1`, `0`, and empty inputs.',
        '3. **Print intermediate state:** Temporarily print the input and loop variables right before the failing line to see the exact values.',
        '',
        'Paste the failing snippet or error line if you want me to walk through it with you.',
      ].join('\n');
      break;
    }

    case 'concept': {
      reply = renderTopicExplanation(
        resolvedTopic,
        activeLevel,
        student,
        requestedLang || undefined
      );
      break;
    }

    case 'out_of_scope':
    default: {
      reply = [
        `I'm currently running in **Offline Study Assistant** mode, so I can only give grounded answers on SECOND BELL curriculum topics, programming fundamentals, data structures, systems, web development, and your current quest (**${activeLevel.id}: ${activeLevel.title}**).`,
        '',
        'Try asking me to:',
        `- Explain a concept in **${activeLevel.title}** or ask for an example`,
        '- Compare two operators or languages (for example, Python vs Java)',
        '- Give you an ungraded practice question or a progressive hint',
      ].join('\n');
      break;
    }
  }

  return {
    intent,
    topic: resolvedTopic,
    levelId: activeLevel.id,
    reply,
  };
}

function classifyUpstreamGeminiError(err: unknown): NovaStatusReason {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  const lower = msg.toLowerCase();
  if (lower.includes('request_timeout_45s') || lower.includes('timeout')) {
    return 'timeout';
  }
  if (
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    return 'quota_exhausted';
  }
  if (
    lower.includes('401') ||
    lower.includes('403') ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('unauthorized')
  ) {
    return 'invalid_credentials';
  }
  if (lower.includes('404') || lower.includes('not found') || lower.includes('unsupported')) {
    return 'model_unsupported';
  }
  return 'upstream_unavailable';
}

export async function handleMentorRequest(
  payload: MentorRequestPayload,
  curriculum: CurriculumShape
): Promise<MentorResponsePayload> {
  const rawMessage = stripProfilePrefix(
    typeof payload.message === 'string'
      ? payload.message
      : typeof payload.question === 'string'
      ? payload.question
      : ''
  ).slice(0, 1200);

  const levelIdInput = (payload.lessonContext?.levelId || payload.levelId || 'P1').trim();
  const activeLevel =
    curriculum.levels.find((l) => l.id === levelIdInput) ?? curriculum.levels[0];

  const offline = generateOfflineMentorReply(
    { ...payload, message: rawMessage },
    curriculum
  );

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      configured: false,
      live: false,
      connectionMode: 'offline_assistant',
      statusReason: 'missing_api_key',
      model: 'offline-study-assistant',
      levelId: activeLevel.id,
      intent: offline.intent,
      topic: offline.topic,
      reply: offline.reply,
    };
  }

  // Handle instant social greetings/closings without burning quota while still reporting live availability
  if (offline.intent === 'greeting' || offline.intent === 'thanks') {
    return {
      configured: true,
      live: true,
      connectionMode: 'live',
      statusReason: 'live',
      model: PRIMARY_GEMINI_MODEL,
      levelId: activeLevel.id,
      intent: offline.intent,
      topic: offline.topic,
      reply: offline.reply,
    };
  }

  const student: MentorStudentContext = {
    preferredStyle:
      payload.studentContext?.preferredStyle ||
      payload.learningMemory?.preferredStyle ||
      'simple',
    programmingLanguage:
      payload.studentContext?.programmingLanguage ||
      payload.learningMemory?.programmingLanguage ||
      'Python',
    careerObjective:
      payload.studentContext?.careerObjective ||
      payload.learningMemory?.careerObjective ||
      payload.role ||
      'Software developer',
    exploringBeforeDeciding: Boolean(payload.studentContext?.exploringBeforeDeciding),
    experienceSummary: payload.studentContext?.experienceSummary || '',
    completedLevelIds: payload.studentContext?.completedLevelIds ?? [],
    passedQuizLevelIds: payload.studentContext?.passedQuizLevelIds ?? [],
    revisionTopics: payload.studentContext?.revisionTopics ?? [],
    lastError: payload.studentContext?.lastError,
  };

  const completedList = student.completedLevelIds?.length
    ? student.completedLevelIds.join(', ')
    : 'None verified yet';
  const passedQuizOnly = (student.passedQuizLevelIds ?? []).filter(
    (id) => !(student.completedLevelIds ?? []).includes(id)
  );

  const systemInstruction = [
    'You are NOVA, a warm, knowledgeable, patient personal technical tutor inside the SECOND BELL learning platform.',
    'Follow natural conversational pedagogy:',
    '- Respond directly to what the student actually asked. Never output forced headings like "Objective Focus", "Core Concept", "Addressing Your Question", or "Career Alignment" as a fixed template.',
    '- Never output internal metadata tags, brackets like "[Student Learning Profile: ...]", user IDs, emails, or database paths.',
    '- Use clean Markdown: concise paragraphs, bullet lists, comparison tables when comparing operators/concepts, and fenced code blocks with language tags (e.g. ```python, ```java).',
    '- Adapt depth naturally using the internal student profile: style=' +
      `${student.preferredStyle}, primaryLanguage=${student.programmingLanguage}, ` +
      `${student.exploringBeforeDeciding ? 'student is still exploring career paths' : `careerGoal=${student.careerObjective}`}.`,
    `- Student progress context (internal only): verified completed levels=[${completedList}]; quiz-passed-only levels=[${passedQuizOnly.join(', ') || 'None'}]. Remember: passing MCQs does not equal practical mastery.`,
    student.revisionTopics?.length
      ? `- Revision topics flagged: ${student.revisionTopics.join(', ')}.`
      : '',
    'Academic integrity rules: Never award XP, unlock levels, verify skills, claim to run code you did not run, or reveal full graded Boss Battle / assessment solutions verbatim (provide progressive hints instead).',
    `Current curriculum context: ${activeLevel.id} — ${activeLevel.title} (${activeLevel.world || 'Learning World'}). Objective: ${activeLevel.objective}. Key notes: ${activeLevel.notes.join(' ')}`,
  ]
    .filter(Boolean)
    .join('\n');

  const recentHistory = (Array.isArray(payload.history) ? payload.history : [])
    .slice(-10)
    .filter((t) => t && typeof t.text === 'string' && stripProfilePrefix(t.text).length > 0);

  const steps = [
    ...recentHistory.map((turn) =>
      turn.sender === 'user'
        ? {
            type: 'user_input' as const,
            content: [{ type: 'text' as const, text: stripProfilePrefix(turn.text) }],
          }
        : {
            type: 'model_output' as const,
            content: [{ type: 'text' as const, text: stripProfilePrefix(turn.text) }],
          }
    ),
    {
      type: 'user_input' as const,
      content: [
        {
          type: 'text' as const,
          text: student.lastError && payload.lessonContext?.mode === 'coding'
            ? `${rawMessage}\n\n[Latest Coding Arena diagnostic: ${student.lastError.slice(0, 300)}]`
            : rawMessage,
        },
      ],
    },
  ];

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const runModel = async (modelName: string) =>
    Promise.race([
      ai.interactions.create({
        model: modelName,
        system_instruction: systemInstruction,
        input: steps,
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
  let lastErr: unknown = null;

  try {
    let interaction;
    try {
      interaction = await runModel(activeModel);
    } catch (primaryErr) {
      lastErr = primaryErr;
      const reason = classifyUpstreamGeminiError(primaryErr);
      if (
        activeModel !== FALLBACK_GEMINI_MODEL &&
        reason !== 'invalid_credentials' &&
        reason !== 'quota_exhausted'
      ) {
        activeModel = FALLBACK_GEMINI_MODEL;
        interaction = await runModel(activeModel);
      } else {
        throw primaryErr;
      }
    }

    const answer = interaction.output_text?.trim();
    if (!answer) {
      return {
        configured: true,
        live: false,
        connectionMode: 'offline_assistant',
        statusReason: 'upstream_unavailable',
        model: 'offline-study-assistant',
        levelId: activeLevel.id,
        intent: offline.intent,
        topic: offline.topic,
        reply: offline.reply,
      };
    }

    return {
      configured: true,
      live: true,
      connectionMode: 'live',
      statusReason: 'live',
      model: activeModel,
      levelId: activeLevel.id,
      intent: offline.intent,
      topic: offline.topic,
      reply: answer,
    };
  } catch (err) {
    const reason = classifyUpstreamGeminiError(err ?? lastErr);
    return {
      configured: reason !== 'invalid_credentials',
      live: false,
      connectionMode: reason === 'quota_exhausted' ? 'quota_exhausted' : 'offline_assistant',
      statusReason: reason,
      model: 'offline-study-assistant',
      levelId: activeLevel.id,
      intent: offline.intent,
      topic: offline.topic,
      reply: offline.reply,
    };
  }
}
