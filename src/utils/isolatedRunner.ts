import type { Database, SqlJsStatic } from 'sql.js';
import type { Level, TestCase } from '../types/curriculum';
import type { EditorLanguageId } from '../components/arena/CodeEditorPane';

export type ExecutionStatus =
  | 'Passed'
  | 'Failed'
  | 'Runtime Error'
  | 'Compilation Error'
  | 'Time Limit Exceeded'
  | 'Pending Review'
  | 'Unavailable';

export type RuntimeKind =
  | 'python'
  | 'javascript'
  | 'sql'
  | 'html'
  | 'css'
  | 'compiled-manual'
  | 'non-coding';

export interface TestEvaluationResult {
  index: number;
  input: string;
  expected: string;
  actual: string;
  status: ExecutionStatus;
  error?: string;
  executable: boolean;
}

export interface ExecutionBatchResult {
  runtimeKind: RuntimeKind;
  overallStatus: ExecutionStatus;
  stdout: string;
  stderr: string;
  durationMs: number;
  tests: TestEvaluationResult[];
  previewHtml?: string;
  sandboxNotice?: string;
}

export function classifyLevelRuntime(level: Level): {
  runtimeKind: RuntimeKind;
  defaultEditorLanguage: EditorLanguageId;
  supportedLanguages: EditorLanguageId[];
  canExecuteInBrowser: boolean;
  notice: string;
} {
  const lang = (level.language ?? '').toLowerCase().trim();

  if (lang === 'python 3' || lang === 'python 3.10+' || lang === 'python') {
    return {
      runtimeKind: 'python',
      defaultEditorLanguage: 'python',
      supportedLanguages: ['python'],
      canExecuteInBrowser: true,
      notice:
        'Runs inside an isolated Pyodide Web Worker with a 5-second timeout and no access to host state.',
    };
  }

  if (lang === 'javascript') {
    return {
      runtimeKind: 'javascript',
      defaultEditorLanguage: 'javascript',
      supportedLanguages: ['javascript'],
      canExecuteInBrowser: true,
      notice:
        'Runs inside an isolated Blob Web Worker (DOM, storage, and network APIs disabled) with a 3-second timeout.',
    };
  }

  if (lang === 'sqlite') {
    return {
      runtimeKind: 'sql',
      defaultEditorLanguage: 'sql',
      supportedLanguages: ['sql'],
      canExecuteInBrowser: true,
      notice:
        'Runs against an isolated in-memory WebAssembly SQLite database (sql.js).',
    };
  }

  if (lang === 'html') {
    return {
      runtimeKind: 'html',
      defaultEditorLanguage: 'html',
      supportedLanguages: ['html', 'css'],
      canExecuteInBrowser: true,
      notice:
        'Renders in a sandboxed preview frame with scripts disabled; interactive checks are reviewed against criteria.',
    };
  }

  if (lang === 'css') {
    return {
      runtimeKind: 'css',
      defaultEditorLanguage: 'css',
      supportedLanguages: ['css', 'html'],
      canExecuteInBrowser: true,
      notice:
        'Applies your stylesheet inside a sandboxed preview card; layout checks are reviewed against criteria.',
    };
  }

  if (lang === 'c17') {
    return {
      runtimeKind: 'compiled-manual',
      defaultEditorLanguage: 'c',
      supportedLanguages: ['c'],
      canExecuteInBrowser: false,
      notice:
        'C17 execution is unavailable in-browser without a configured compiler sandbox. Draft your C code here, test locally with gcc/clang, and submit for review.',
    };
  }

  if (lang === 'c++17') {
    return {
      runtimeKind: 'compiled-manual',
      defaultEditorLanguage: 'cpp',
      supportedLanguages: ['cpp'],
      canExecuteInBrowser: false,
      notice:
        'C++17 execution is unavailable in-browser without a configured compiler sandbox. Draft your C++ code here, compile locally, and submit for review.',
    };
  }

  if (lang === 'java 17') {
    return {
      runtimeKind: 'compiled-manual',
      defaultEditorLanguage: 'java',
      supportedLanguages: ['java'],
      canExecuteInBrowser: false,
      notice:
        'Java 17 execution is unavailable in-browser without a configured JDK sandbox. Draft your classes here, run locally with javac/java, and submit for review.',
    };
  }

  if (
    lang.includes('node.js') ||
    lang.includes('react') ||
    lang.includes('bash') ||
    lang.includes('docker') ||
    lang.includes('sqlite + python')
  ) {
    const editorLang: EditorLanguageId = lang.includes('python')
      ? 'python'
      : lang.includes('node') || lang.includes('react')
      ? 'javascript'
      : 'plaintext';
    return {
      runtimeKind: 'compiled-manual',
      defaultEditorLanguage: editorLang,
      supportedLanguages: [editorLang],
      canExecuteInBrowser: false,
      notice: `${level.language} runtime is unavailable in-browser without a configured container/server sandbox. Use the editor to draft and submit structured verification evidence.`,
    };
  }

  return {
    runtimeKind: 'non-coding',
    defaultEditorLanguage: 'plaintext',
    supportedLanguages: ['plaintext'],
    canExecuteInBrowser: false,
    notice:
      'Structured technical, design, or evidence-review task. Complete the response fields and verification checklist below.',
  };
}

/**
 * Distinguishes machine-verifiable code/stdin test cases from descriptive rubric sentences.
 */
export function isExecutableTestCase(
  test: TestCase,
  runtimeKind: RuntimeKind,
  levelId: string
): boolean {
  const input = (test.input ?? '').trim();
  const expected = (test.expected ?? '').trim();

  if (!expected) return false;
  if (runtimeKind !== 'python' && runtimeKind !== 'javascript' && runtimeKind !== 'sql') {
    return false;
  }

  // Descriptive English phrases in expected output should not be executed blindly
  const descriptiveWords =
    /\b(or|no |only|matches|unsupported|contradicted|accepted|rejected|both|after|restore|clear|retained|passes|readable|overflow|columns|controls|without|about |mean |median |precision )\b/i;
  if (descriptiveWords.test(expected)) {
    return false;
  }

  if (runtimeKind === 'python') {
    // Function call or lambda call e.g. double(-2), erase([1,2],3), (lambda c: ...)(Counter())
    if (/^(\(lambda|[a-zA-Z_][a-zA-Z0-9_.]*\s*\()/.test(input)) {
      return true;
    }
    // Stdin levels (P1, P2, P3) with simple numeric/space/empty input and concise expected value
    if (['P1', 'P2', 'P3'].includes(levelId)) {
      if (input === '' || /^-?\d+(\s+-?\d+)*$/.test(input)) {
        return true;
      }
    }
    return false;
  }

  if (runtimeKind === 'javascript') {
    if (/^[a-zA-Z_$][a-zA-Z0-9_$.]*\s*\(/.test(input)) {
      return true;
    }
    return false;
  }

  if (runtimeKind === 'sql') {
    // SQL levels in curriculum use descriptive test inputs alongside concrete SQLite checks
    return false;
  }

  return false;
}

function normalizeOutput(val: string): string {
  return val
    .trim()
    .replace(/\r\n/g, '\n')
    .replace(/,\s+/g, ',')
    .replace(/:\s+/g, ':')
    .replace(/\s+/g, ' ');
}

function normalizeCollectionQuotes(val: string): string {
  return val.replace(/'([^']*)'/g, '"$1"');
}

function outputsMatch(actual: string, expected: string): boolean {
  const normActual = normalizeOutput(actual);
  const normExpected = normalizeOutput(expected);
  if (normActual === normExpected) return true;
  if (normalizeCollectionQuotes(normActual) === normalizeCollectionQuotes(normExpected)) {
    return true;
  }
  // Also tolerate stripped outer quotes for Python repr strings vs printed strings
  const stripQuotes = (s: string) => s.replace(/^['"]|['"]$/g, '');
  return stripQuotes(normActual) === stripQuotes(normExpected);
}

// ---------------- JAVASCRIPT ISOLATED BLOB WORKER ----------------

interface JsWorkerResponse {
  ok: boolean;
  stdout: string;
  result?: string;
  error?: string;
  errorType?: 'SyntaxError' | 'RuntimeError';
}

function runJsInWorker(
  code: string,
  stdinText: string,
  evalExpression?: string,
  timeoutMs = 3000
): Promise<JsWorkerResponse> {
  return new Promise((resolve) => {
    const workerSource = `
      self.fetch = undefined;
      self.XMLHttpRequest = undefined;
      self.WebSocket = undefined;
      self.importScripts = undefined;

      self.onmessage = function(e) {
        const { code, stdinText, evalExpression } = e.data;
        const logs = [];
        const lines = String(stdinText || '').split(/\\r?\\n/);
        let lineIdx = 0;
        const mockConsole = {
          log: (...args) => logs.push(args.map((a) => typeof a === 'string' ? a : JSON.stringify(a)).join(' ')),
          error: (...args) => logs.push(args.join(' ')),
          warn: (...args) => logs.push(args.join(' '))
        };
        const input = () => (lineIdx < lines.length ? lines[lineIdx++] : '');
        const readline = input;

        try {
          const wrapped = evalExpression
            ? code + '\\n;return (' + evalExpression + ');'
            : code;
          const fn = new Function('console', 'input', 'readline', wrapped);
          const ret = fn(mockConsole, input, readline);
          self.postMessage({
            ok: true,
            stdout: logs.join('\\n'),
            result: ret === undefined ? undefined : (typeof ret === 'string' ? ret : JSON.stringify(ret))
          });
        } catch (err) {
          const name = err && err.name ? err.name : 'Error';
          const msg = err && err.message ? err.message : String(err);
          self.postMessage({
            ok: false,
            stdout: logs.join('\\n'),
            error: name + ': ' + msg,
            errorType: name === 'SyntaxError' ? 'SyntaxError' : 'RuntimeError'
          });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    let finished = false;
    const timer = window.setTimeout(() => {
      if (finished) return;
      finished = true;
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        ok: false,
        stdout: '',
        error: `Execution timed out after ${timeoutMs / 1000}s.`,
      });
    }, timeoutMs);

    worker.onmessage = (evt: MessageEvent<JsWorkerResponse>) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(evt.data);
    };

    worker.onerror = (err) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        ok: false,
        stdout: '',
        error: err.message || 'Worker runtime error.',
        errorType: 'RuntimeError',
      });
    };

    worker.postMessage({ code, stdinText, evalExpression });
  });
}

// ---------------- PYTHON ISOLATED PYODIDE WORKER ----------------

interface PyWorkerResponse {
  ok: boolean;
  unavailable?: boolean;
  stdout: string;
  result?: string;
  error?: string;
  errorType?: 'SyntaxError' | 'RuntimeError';
}

function runPythonInWorker(
  code: string,
  stdinText: string,
  evalExpression?: string,
  timeoutMs = 5000
): Promise<PyWorkerResponse> {
  return new Promise((resolve) => {
    const workerSource = `
      let pyodideReady = null;

      async function getPyodide() {
        if (!pyodideReady) {
          importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.4/full/pyodide.js');
          pyodideReady = loadPyodide({
            indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.4/full/'
          });
        }
        return pyodideReady;
      }

      self.onmessage = async function(e) {
        const { code, stdinText, evalExpression } = e.data;
        let py;
        try {
          py = await getPyodide();
        } catch (loadErr) {
          self.postMessage({
            ok: false,
            unavailable: true,
            stdout: '',
            error: 'Python sandbox runtime could not load (offline or CDN blocked). Practice locally or verify manually.'
          });
          return;
        }

        try {
          py.globals.set('__sb_code', code);
          py.globals.set('__sb_stdin', stdinText || '');
          py.globals.set('__sb_expr', evalExpression || '');

          const outJson = await py.runPythonAsync(\`
import sys, io, json, builtins

_out = io.StringIO()
_lines = __sb_stdin.splitlines()
_idx = [0]

def _fake_input(prompt=''):
    if prompt:
        _out.write(str(prompt))
    if _idx[0] < len(_lines):
        val = _lines[_idx[0]]
        _idx[0] += 1
        return val
    return ''

_old_stdout = sys.stdout
_old_input = builtins.input
sys.stdout = _out
builtins.input = _fake_input
_ns = {}
_res = None
_err = None
_err_type = None

try:
    exec(__sb_code, _ns)
    if __sb_expr:
        _val = eval(__sb_expr, _ns)
        if _val is not None or __sb_expr:
            _res = repr(_val)
except SyntaxError as se:
    _err_type = 'SyntaxError'
    _err = f"SyntaxError: {se.msg} (line {se.lineno})"
except Exception as ex:
    _err_type = 'RuntimeError'
    _err = f"{type(ex).__name__}: {ex}"
finally:
    sys.stdout = _old_stdout
    builtins.input = _old_input

json.dumps({
    'ok': _err is None,
    'stdout': _out.getvalue(),
    'result': _res,
    'error': _err,
    'errorType': _err_type
})
\`);
          self.postMessage(JSON.parse(outJson));
        } catch (err) {
          self.postMessage({
            ok: false,
            stdout: '',
            error: String(err),
            errorType: 'RuntimeError'
          });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    let finished = false;
    const timer = window.setTimeout(() => {
      if (finished) return;
      finished = true;
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        ok: false,
        stdout: '',
        error: `Execution timed out after ${timeoutMs / 1000}s (Time Limit Exceeded).`,
      });
    }, timeoutMs);

    worker.onmessage = (evt: MessageEvent<PyWorkerResponse>) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(evt.data);
    };

    worker.onerror = (err) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        ok: false,
        unavailable: true,
        stdout: '',
        error: err.message || 'Python worker error.',
      });
    };

    worker.postMessage({ code, stdinText, evalExpression });
  });
}

// ---------------- SQLITE IN-MEMORY ISOLATED RUNNER ----------------

let sqlPromise: Promise<SqlJsStatic> | null = null;

async function getSqlEngine(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = Promise.all([
      import('sql.js'),
      import('sql.js/dist/sql-wasm.wasm?url'),
    ]).then(([sqlMod, wasmMod]) =>
      sqlMod.default({
        locateFile: () => wasmMod.default,
      })
    );
  }
  return sqlPromise;
}

function formatSqlResultTables(db: Database, query: string): string {
  const results = db.exec(query);
  if (results.length === 0) {
    return '(Query executed successfully · 0 rows returned)';
  }
  return results
    .map((res) => {
      const header = res.columns.join(' | ');
      const divider = res.columns.map((c) => '-'.repeat(Math.max(3, c.length))).join('-+-');
      const rows = res.values.map((row) => row.map((v) => String(v ?? 'NULL')).join(' | '));
      return [header, divider, ...rows].join('\n');
    })
    .join('\n\n');
}

// ---------------- MAIN UNIFIED EXECUTION ENTRYPOINT ----------------

export async function executeWorkspaceCode(params: {
  level: Level;
  code: string;
  customStdin: string;
  tests: TestCase[];
  runTests: boolean;
}): Promise<ExecutionBatchResult> {
  const { level, code, customStdin, tests, runTests } = params;
  const info = classifyLevelRuntime(level);
  const start = performance.now();

  if (info.runtimeKind === 'compiled-manual' || info.runtimeKind === 'non-coding') {
    return {
      runtimeKind: info.runtimeKind,
      overallStatus: 'Pending Review',
      stdout: '',
      stderr: '',
      durationMs: 0,
      sandboxNotice: info.notice,
      tests: tests.map((t, index) => ({
        index,
        input: t.input,
        expected: t.expected,
        actual: 'Manual verification required',
        status: 'Pending Review',
        executable: false,
      })),
    };
  }

  if (info.runtimeKind === 'html' || info.runtimeKind === 'css') {
    const previewHtml =
      info.runtimeKind === 'html'
        ? code
        : `<!doctype html><html><head><style>body{background:#0b1120;color:#f8fafc;font-family:system-ui,sans-serif;padding:16px}${code}</style></head><body><main class="card-grid"><article class="card"><h2>Preview Card A</h2><p>Responsive layout check inside sandboxed preview.</p></article><article class="card"><h2>Preview Card B</h2><p>Resize or inspect alignment and overflow.</p></article></main></body></html>`;

    return {
      runtimeKind: info.runtimeKind,
      overallStatus: 'Pending Review',
      stdout: 'Live sandbox preview updated.',
      stderr: '',
      durationMs: Math.round(performance.now() - start),
      previewHtml,
      sandboxNotice: info.notice,
      tests: tests.map((t, index) => ({
        index,
        input: t.input,
        expected: t.expected,
        actual: 'Inspect live preview against criterion',
        status: 'Pending Review',
        executable: false,
      })),
    };
  }

  if (info.runtimeKind === 'sql') {
    try {
      const SQL = await getSqlEngine();
      const db = new SQL.Database();
      try {
        // Seed starter schema if user didn't define tables in their snippet
        const starter = (level.starter ?? '').trim();
        const userCreates = /create\s+table/i.test(code);
        if (starter && !userCreates) {
          try {
            db.exec(starter);
          } catch {
            // Starter may contain partial comments or Python helpers on mixed levels
          }
        }
        const output = formatSqlResultTables(db, code);
        return {
          runtimeKind: 'sql',
          overallStatus: 'Pending Review',
          stdout: output,
          stderr: '',
          durationMs: Math.round(performance.now() - start),
          sandboxNotice: info.notice,
          tests: tests.map((t, index) => ({
            index,
            input: t.input,
            expected: t.expected,
            actual: 'Verify SQLite output above matches criterion',
            status: 'Pending Review',
            executable: false,
          })),
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          runtimeKind: 'sql',
          overallStatus: 'Runtime Error',
          stdout: '',
          stderr: `SQLite Error: ${msg}`,
          durationMs: Math.round(performance.now() - start),
          sandboxNotice: info.notice,
          tests: tests.map((t, index) => ({
            index,
            input: t.input,
            expected: t.expected,
            actual: '',
            status: 'Runtime Error',
            error: msg,
            executable: false,
          })),
        };
      } finally {
        db.close();
      }
    } catch (initErr) {
      return {
        runtimeKind: 'sql',
        overallStatus: 'Unavailable',
        stdout: '',
        stderr:
          initErr instanceof Error
            ? initErr.message
            : 'Failed to initialize WebAssembly SQLite engine.',
        durationMs: Math.round(performance.now() - start),
        sandboxNotice: info.notice,
        tests: [],
      };
    }
  }

  // Run-only mode (custom stdin) for Python / JavaScript
  if (!runTests) {
    if (info.runtimeKind === 'python') {
      const res = await runPythonInWorker(code, customStdin, undefined, 5000);
      const durationMs = Math.round(performance.now() - start);
      if (res.unavailable) {
        return {
          runtimeKind: 'python',
          overallStatus: 'Unavailable',
          stdout: '',
          stderr: res.error || 'Python sandbox unavailable.',
          durationMs,
          sandboxNotice: info.notice,
          tests: [],
        };
      }
      if (!res.ok) {
        const isTimeout = (res.error ?? '').includes('timed out');
        return {
          runtimeKind: 'python',
          overallStatus: isTimeout
            ? 'Time Limit Exceeded'
            : res.errorType === 'SyntaxError'
            ? 'Compilation Error'
            : 'Runtime Error',
          stdout: res.stdout,
          stderr: res.error || 'Execution error.',
          durationMs,
          sandboxNotice: info.notice,
          tests: [],
        };
      }
      return {
        runtimeKind: 'python',
        overallStatus: 'Passed',
        stdout: res.stdout || '(No stdout output)',
        stderr: '',
        durationMs,
        sandboxNotice: info.notice,
        tests: [],
      };
    }

    const jsRes = await runJsInWorker(code, customStdin, undefined, 3000);
    const durationMs = Math.round(performance.now() - start);
    if (!jsRes.ok) {
      const isTimeout = (jsRes.error ?? '').includes('timed out');
      return {
        runtimeKind: 'javascript',
        overallStatus: isTimeout
          ? 'Time Limit Exceeded'
          : jsRes.errorType === 'SyntaxError'
          ? 'Compilation Error'
          : 'Runtime Error',
        stdout: jsRes.stdout,
        stderr: jsRes.error || 'Execution error.',
        durationMs,
        sandboxNotice: info.notice,
        tests: [],
      };
    }
    return {
      runtimeKind: 'javascript',
      overallStatus: 'Passed',
      stdout: jsRes.stdout || jsRes.result || '(No console output)',
      stderr: '',
      durationMs,
      sandboxNotice: info.notice,
      tests: [],
    };
  }

  // Test-suite evaluation mode for Python / JavaScript
  const evaluatedTests: TestEvaluationResult[] = [];
  let aggregatedStdout = '';
  let firstError = '';
  let overallStatus: ExecutionStatus = 'Passed';

  for (let idx = 0; idx < tests.length; idx++) {
    const test = tests[idx];
    const executable = isExecutableTestCase(test, info.runtimeKind, level.id);

    if (!executable) {
      evaluatedTests.push({
        index: idx,
        input: test.input,
        expected: test.expected,
        actual: 'Descriptive criterion (review manually)',
        status: 'Pending Review',
        executable: false,
      });
      if (overallStatus === 'Passed') overallStatus = 'Pending Review';
      continue;
    }

    const isExprCall =
      /^(\(lambda|[a-zA-Z_$][a-zA-Z0-9_$.]*\s*\()/.test(test.input.trim());

    if (info.runtimeKind === 'python') {
      const starter = (level.starter ?? '').trim();
      const needsStarterHelpers =
        starter.length > 0 &&
        /def\s+chain\b/.test(starter) &&
        (!/def\s+chain\b/.test(code) || !/def\s+values\b/.test(code));
      const preparedCode = needsStarterHelpers ? `${starter}\n\n${code}` : code;

      const res = await runPythonInWorker(
        preparedCode,
        isExprCall ? '' : test.input,
        isExprCall ? test.input : undefined,
        5000
      );

      if (res.unavailable) {
        return {
          runtimeKind: 'python',
          overallStatus: 'Unavailable',
          stdout: '',
          stderr: res.error || 'Python sandbox unavailable.',
          durationMs: Math.round(performance.now() - start),
          sandboxNotice: info.notice,
          tests: tests.map((t, i) => ({
            index: i,
            input: t.input,
            expected: t.expected,
            actual: 'Python worker unavailable offline',
            status: 'Unavailable',
            error: res.error,
            executable: true,
          })),
        };
      }

      if (!res.ok) {
        const isTimeout = (res.error ?? '').includes('timed out');
        const st: ExecutionStatus = isTimeout
          ? 'Time Limit Exceeded'
          : res.errorType === 'SyntaxError'
          ? 'Compilation Error'
          : 'Runtime Error';
        overallStatus = st;
        if (!firstError) firstError = res.error ?? 'Execution error';
        evaluatedTests.push({
          index: idx,
          input: test.input,
          expected: test.expected,
          actual: res.stdout,
          status: st,
          error: res.error,
          executable: true,
        });
      } else {
        const actualRaw = isExprCall ? res.result ?? res.stdout : res.stdout;
        if (idx === 0 && res.stdout) aggregatedStdout = res.stdout;
        const pass = outputsMatch(actualRaw, test.expected);
        if (!pass && overallStatus === 'Passed') overallStatus = 'Failed';
        evaluatedTests.push({
          index: idx,
          input: test.input,
          expected: test.expected,
          actual: actualRaw.trim() || '(empty)',
          status: pass ? 'Passed' : 'Failed',
          executable: true,
        });
      }
    } else if (info.runtimeKind === 'javascript') {
      const res = await runJsInWorker(
        code,
        isExprCall ? '' : test.input,
        isExprCall ? test.input : undefined,
        3000
      );

      if (!res.ok) {
        const isTimeout = (res.error ?? '').includes('timed out');
        const st: ExecutionStatus = isTimeout
          ? 'Time Limit Exceeded'
          : res.errorType === 'SyntaxError'
          ? 'Compilation Error'
          : 'Runtime Error';
        overallStatus = st;
        if (!firstError) firstError = res.error ?? 'Execution error';
        evaluatedTests.push({
          index: idx,
          input: test.input,
          expected: test.expected,
          actual: res.stdout,
          status: st,
          error: res.error,
          executable: true,
        });
      } else {
        const actualRaw = isExprCall ? res.result ?? res.stdout : res.stdout;
        if (idx === 0 && res.stdout) aggregatedStdout = res.stdout;
        const pass = outputsMatch(actualRaw, test.expected);
        if (!pass && overallStatus === 'Passed') overallStatus = 'Failed';
        evaluatedTests.push({
          index: idx,
          input: test.input,
          expected: test.expected,
          actual: actualRaw.trim() || '(empty)',
          status: pass ? 'Passed' : 'Failed',
          executable: true,
        });
      }
    }
  }

  return {
    runtimeKind: info.runtimeKind,
    overallStatus,
    stdout: aggregatedStdout,
    stderr: firstError,
    durationMs: Math.round(performance.now() - start),
    sandboxNotice: info.notice,
    tests: evaluatedTests,
  };
}
