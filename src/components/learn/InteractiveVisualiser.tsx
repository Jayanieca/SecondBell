import { useEffect, useMemo, useState } from 'react';
import { Play, RotateCcw, SkipForward } from 'lucide-react';
import type { Level } from '../../types/curriculum';
import { roles, curriculum } from '../../data/loadCurriculum';
import { Button } from '../ui/Button';

/* 1. PROGRAMMING FOREST LABS */
function ProgrammingVariableLab({ isBranch }: { isBranch: boolean }) {
  const [minutes, setMinutes] = useState(125);
  const [step, setStep] = useState(0);

  if (isBranch) {
    const passed = minutes >= 60;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex w-full min-w-0 flex-wrap items-center gap-3 text-xs font-medium text-[#F8FAFC] sm:w-auto">
          <span>Input score: <strong className="font-mono text-[#64F4C3] tabular-nums">{minutes}</strong></span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.min(100, minutes)}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="w-full max-w-[200px] sm:w-36"
          />
        </label>
          <span className="font-mono text-xs text-[#22D3EE]">
            Branch: {passed ? 'if score >= 60 → Pass' : 'else → Retry'}
          </span>
        </div>

        <div className="grid gap-2 font-mono text-xs sm:grid-cols-3">
          <div className="rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] p-3">
            <div className="text-[#A8B3CF]">score</div>
            <div className="mt-1 text-base font-bold tabular-nums text-[#F8FAFC]">
              {Math.min(100, minutes)}
            </div>
          </div>
          <div className="rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] p-3">
            <div className="text-[#A8B3CF]">score &gt;= 60</div>
            <div className={`mt-1 text-base font-bold ${passed ? 'text-[#64F4C3]' : 'text-[#FBBF24]'}`}>
              {String(passed)}
            </div>
          </div>
          <div className="rounded-xl border border-[#64F4C3]/30 bg-[#080D1A] p-3">
            <div className="text-[#A8B3CF]">Output</div>
            <div className="mt-1 text-base font-bold text-[#64F4C3]">
              {passed ? '"Pass"' : '"Needs Review"'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  const traceSteps = [
    { line: '1: n = int(input())', state: `n = ${minutes}` },
    { line: '2: h = n // 60', state: `n = ${minutes}, h = ${hours}` },
    { line: '3: m = n % 60', state: `n = ${minutes}, h = ${hours}, m = ${rem}` },
    { line: '4: print(h, "h", m, "min")', state: `Output: ${hours} h ${rem} min` },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex w-full min-w-0 flex-wrap items-center gap-3 text-xs font-medium text-[#F8FAFC] sm:w-auto">
          <span>Minutes (n): <strong className="font-mono text-[#64F4C3] tabular-nums">{minutes}</strong></span>
          <input
            type="range"
            min={0}
            max={240}
            value={minutes}
            onChange={(e) => {
              setMinutes(Number(e.target.value));
              setStep(0);
            }}
            className="w-full max-w-[200px] sm:w-36"
          />
        </label>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setStep((s) => (s + 1) % traceSteps.length)}
          >
            <SkipForward className="h-3.5 w-3.5" />
            Step ({step + 1}/{traceSteps.length})
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setStep(0)}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 font-mono text-xs">
          {traceSteps.map((s, idx) => (
            <div
              key={s.line}
              className={`rounded-lg border px-3 py-2 ${
                step === idx
                  ? 'border-[#64F4C3] bg-[#17223B] text-[#64F4C3]'
                  : 'border-[#A8B3CF]/15 bg-[#080D1A] text-[#A8B3CF]'
              }`}
            >
              {s.line}
            </div>
          ))}
        </div>
        <div className="flex flex-col justify-center rounded-xl border border-[#22D3EE]/30 bg-[#080D1A] p-4 font-mono text-xs">
          <div className="text-[#A8B3CF]">Active State at Line {step + 1}</div>
          <div className="mt-2 text-sm font-bold text-[#F8FAFC]">{traceSteps[step].state}</div>
        </div>
      </div>
    </div>
  );
}

function ProgrammingLoopCallLab() {
  const [limit, setLimit] = useState(4);
  const [iter, setIter] = useState(1);

  const runningSum = useMemo(() => {
    let total = 0;
    for (let i = 1; i <= iter; i++) total += i;
    return total;
  }, [iter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex w-full min-w-0 flex-wrap items-center gap-3 text-xs font-medium text-[#F8FAFC] sm:w-auto">
          <span>Upper bound (n): <strong className="font-mono text-[#64F4C3] tabular-nums">{limit}</strong></span>
          <input
            type="range"
            min={2}
            max={6}
            value={limit}
            onChange={(e) => {
              const next = Number(e.target.value);
              setLimit(next);
              setIter((cur) => Math.min(cur, next));
            }}
            className="w-full max-w-[180px] sm:w-32"
          />
        </label>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIter((i) => (i >= limit ? 1 : i + 1))}
          >
            <SkipForward className="h-3.5 w-3.5" />
            Next Iteration
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setIter(1)}>
            Reset
          </Button>
        </div>
      </div>

      <div className="grid gap-3 font-mono text-xs sm:grid-cols-3">
        <div className="rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] p-3">
          <div className="text-[#A8B3CF]">Current Call Frame</div>
          <div className="mt-1 font-bold text-[#22D3EE]">sum_to({limit}) · i = {iter}</div>
        </div>
        <div className="rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] p-3">
          <div className="text-[#A8B3CF]">Accumulator (total)</div>
          <div className="mt-1 text-base font-bold tabular-nums text-[#64F4C3]">{runningSum}</div>
        </div>
        <div className="rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] p-3">
          <div className="text-[#A8B3CF]">Loop Status</div>
          <div className="mt-1 font-bold text-[#FBBF24]">
            {iter === limit ? `Returns ${runningSum}` : `${limit - iter} iterations left`}
          </div>
        </div>
      </div>
    </div>
  );
}

/* 2. DSA MOUNTAINS LABS */
function DsaLab({ levelId }: { levelId: string }) {
  const [arr, setArr] = useState<number[]>([12, 25, 38, 51, 64, 79]);
  const [target, setTarget] = useState<number>(51);
  const [stack, setStack] = useState<string[]>(['A', 'B', 'C']);
  const [bfsOrder, setBfsOrder] = useState<'BFS' | 'DFS'>('BFS');

  if (levelId === 'D1' || levelId === 'D2') {
    const pushItem = () => {
      if (arr.length >= 8) return;
      setArr((prev) => [...prev, Math.floor(10 + Math.random() * 85)]);
    };
    const removeFirst = () => {
      if (arr.length <= 2) return;
      setArr((prev) => prev.slice(1));
    };
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#A8B3CF]">
            Array index shift & hash bucket (<code className="text-[#64F4C3]">val % 5</code>)
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={pushItem}>
              Append O(1)
            </Button>
            <Button variant="ghost" size="sm" onClick={removeFirst}>
              Delete Index 0 O(n)
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {arr.map((val, idx) => (
            <div
              key={`${idx}-${val}`}
              className="rounded-xl border border-[#38BDF8]/35 bg-[#080D1A] px-3 py-2 text-center font-mono text-xs"
            >
              <div className="text-[10px] text-[#A8B3CF]">idx [{idx}]</div>
              <div className="text-sm font-bold tabular-nums text-[#F8FAFC]">{val}</div>
              <div className="text-[10px] text-[#64F4C3]">b:{val % 5}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (levelId === 'D4' || levelId === 'D5') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#A8B3CF]">
            Stack (LIFO) vs Queue (FIFO) Operations
          </span>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setStack((s) =>
                  s.length < 6 ? [...s, String.fromCharCode(65 + s.length)] : s
                )
              }
            >
              Push / Enqueue
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStack((s) => s.slice(0, -1))}
            >
              Pop (LIFO)
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStack((s) => s.slice(1))}
            >
              Dequeue (FIFO)
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {stack.length === 0 ? (
            <span className="text-[#FBBF24]">Empty container</span>
          ) : (
            stack.map((node, idx) => (
              <div key={`${node}-${idx}`} className="flex items-center gap-2">
                <span className="rounded-lg border border-[#7DD3FC]/40 bg-[#080D1A] px-3 py-1.5 font-bold text-[#7DD3FC]">
                  {node}
                </span>
                {idx < stack.length - 1 && <span className="text-[#A8B3CF]">→</span>}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (levelId === 'D6' || levelId === 'D7') {
    const order =
      bfsOrder === 'BFS'
        ? ['Start (1)', 'Neighbor (2)', 'Neighbor (3)', 'Depth-2 (4)', 'Depth-2 (5)']
        : ['Start (1)', 'Branch (2)', 'Deep (4)', 'Backtrack (3)', 'Deep (5)'];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#A8B3CF]">
            Tree & Graph Traversal Order
          </span>
          <div className="flex gap-2">
            <Button
              variant={bfsOrder === 'BFS' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setBfsOrder('BFS')}
            >
              BFS (Queue)
            </Button>
            <Button
              variant={bfsOrder === 'DFS' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setBfsOrder('DFS')}
            >
              DFS (Stack)
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {order.map((item, idx) => (
            <div key={item} className="flex items-center gap-2">
              <span className="rounded-lg border border-[#64F4C3]/35 bg-[#080D1A] px-2.5 py-1.5 text-[#F8FAFC]">
                {idx + 1}. {item}
              </span>
              {idx < order.length - 1 && <span className="text-[#22D3EE]">→</span>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Binary search trace (D3 / D8)
  const steps: Array<{ low: number; mid: number; high: number; val: number }> = [];
  let lo = 0;
  let hi = arr.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    steps.push({ low: lo, mid, high: hi, val: arr[mid] });
    if (arr[mid] === target) break;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-xs text-[#F8FAFC]">
          <span>Search target:</span>
          <select
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            className="rounded-lg border border-[#A8B3CF]/25 bg-[#080D1A] px-2.5 py-1 font-mono text-xs"
          >
            {[12, 25, 38, 51, 64, 79, 44].map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <span className="font-mono text-xs text-[#64F4C3] tabular-nums">
          Comparisons: {steps.length} (O(log n))
        </span>
      </div>
      <div className="space-y-1.5 font-mono text-xs">
        {steps.map((s, idx) => (
          <div
            key={idx}
            className="flex flex-wrap items-center justify-between rounded-lg border border-[#A8B3CF]/15 bg-[#080D1A] px-3 py-2"
          >
            <span className="text-[#A8B3CF]">
              Step {idx + 1}: low={s.low}, mid={s.mid}, high={s.high}
            </span>
            <span className={s.val === target ? 'font-bold text-[#64F4C3]' : 'text-[#7DD3FC]'}>
              arr[{s.mid}] = {s.val} {s.val === target ? '(Found!)' : s.val < target ? '< target' : '> target'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 3. CORE SYSTEMS KINGDOM LABS */
function CoreSystemsLab({ levelId }: { levelId: string }) {
  const [quantum, setQuantum] = useState(2);
  const [sqlPreset, setSqlPreset] = useState<'all' | 'cs' | 'join'>('all');
  const [seats, setSeats] = useState(1);
  const [txStatus, setTxStatus] = useState('Idle · Seats remaining: 1');

  if (levelId === 'C2') {
    const burst = [
      { id: 'P1', time: 5 },
      { id: 'P2', time: 3 },
      { id: 'P3', time: 4 },
    ];
    const rem = burst.map((p) => ({ ...p }));
    const slices: string[] = [];
    let tick = 0;
    while (rem.some((p) => p.time > 0)) {
      for (const p of rem) {
        if (p.time <= 0) continue;
        const run = Math.min(quantum, p.time);
        slices.push(`${p.id} (${tick}→${tick + run})`);
        tick += run;
        p.time -= run;
      }
    }

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex w-full min-w-0 flex-wrap items-center gap-3 text-xs text-[#F8FAFC] sm:w-auto">
            <span>Time Quantum (q): <strong className="font-mono text-[#FBBF24] tabular-nums">{quantum}</strong></span>
            <input
              type="range"
              min={1}
              max={5}
              value={quantum}
              onChange={(e) => setQuantum(Number(e.target.value))}
              className="w-full max-w-[180px] sm:w-32"
            />
          </label>
          <span className="font-mono text-xs text-[#64F4C3] tabular-nums">
            Total ticks: {tick}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 font-mono text-xs">
          {slices.map((sl, i) => (
            <span
              key={i}
              className="rounded-lg border border-[#FBBF24]/35 bg-[#080D1A] px-2.5 py-1.5 text-[#F8FAFC]"
            >
              {sl}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (levelId === 'C3' || levelId === 'C4') {
    const rows = [
      { id: 1, name: 'Asha', dept: 'CSE', score: 92 },
      { id: 2, name: 'Rohan', dept: 'ECE', score: 84 },
      { id: 3, name: 'Maya', dept: 'CSE', score: 95 },
    ].filter((r) => (sqlPreset === 'cs' ? r.dept === 'CSE' : true));

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button
            variant={sqlPreset === 'all' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setSqlPreset('all')}
          >
            SELECT * FROM students
          </Button>
          <Button
            variant={sqlPreset === 'cs' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setSqlPreset('cs')}
          >
            WHERE dept = &apos;CSE&apos;
          </Button>
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A]">
          <table className="w-full text-left font-mono text-xs">
            <thead className="border-b border-[#A8B3CF]/15 text-[#A8B3CF]">
              <tr>
                <th className="px-3 py-2">id</th>
                <th className="px-3 py-2">name</th>
                <th className="px-3 py-2">dept</th>
                <th className="px-3 py-2">score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A8B3CF]/10 text-[#F8FAFC]">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-3 py-2 tabular-nums">{r.id}</td>
                  <td className="px-3 py-2">{r.name}</td>
                  <td className="px-3 py-2 text-[#64F4C3]">{r.dept}</td>
                  <td className="px-3 py-2 tabular-nums text-[#FBBF24]">{r.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-[#A8B3CF]">
          Atomic Reservation Guard (Prevents Overselling)
        </span>
        <div className="flex gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (seats > 0) {
                setSeats(seats - 1);
                setTxStatus('COMMIT OK · Seat reserved atomically.');
              } else {
                setTxStatus('ROLLBACK · 0 seats left; invariant preserved.');
              }
            }}
          >
            BEGIN + RESERVE
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSeats(1);
              setTxStatus('Reset · 1 seat available.');
            }}
          >
            Reset
          </Button>
        </div>
      </div>
      <div className="rounded-xl border border-[#FBBF24]/30 bg-[#080D1A] p-3 font-mono text-xs text-[#F8FAFC]">
        Remaining seats: <strong className="text-[#64F4C3]">{seats}</strong> · {txStatus}
      </div>
    </div>
  );
}

/* 4. SOFTWARE BUILDER CITY LABS */
function SoftwareBuilderLab({ levelId }: { levelId: string }) {
  const [cols, setCols] = useState<1 | 2 | 3>(2);
  const [courses, setCourses] = useState<string[]>(['Semantic HTML', 'Responsive CSS']);
  const [apiLog, setApiLog] = useState('GET /api/courses → 200 OK (2 items)');

  if (levelId === 'S1' || levelId === 'S2') {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#A8B3CF]">CSS Grid Column Preview</span>
          <div className="flex gap-1.5">
            {([1, 2, 3] as const).map((c) => (
              <Button
                key={c}
                variant={cols === c ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setCols(c)}
              >
                {c} Col{c > 1 ? 's' : ''}
              </Button>
            ))}
          </div>
        </div>
        <div
          className="grid gap-2.5 rounded-xl border border-[#38BDF8]/30 bg-[#080D1A] p-3"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {['Header Module', 'Lesson Card', 'Progress Tracker'].map((box) => (
            <div
              key={box}
              className="rounded-lg border border-[#A8B3CF]/20 bg-[#17223B] p-3 text-center text-xs font-semibold text-[#F8FAFC]"
            >
              {box}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-[#A8B3CF]">Mock API & State Persistence Simulator</span>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const next = `Module ${courses.length + 1}`;
              setCourses((prev) => [...prev, next]);
              setApiLog(`POST /api/courses → 201 Created ("${next}")`);
            }}
          >
            POST /courses
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setCourses((prev) => prev.slice(0, -1));
              setApiLog('DELETE /api/courses/last → 204 No Content');
            }}
          >
            DELETE Last
          </Button>
        </div>
      </div>
      <div className="rounded-xl border border-[#38BDF8]/30 bg-[#080D1A] p-3 font-mono text-xs">
        <div className="text-[#64F4C3]">{apiLog}</div>
        <div className="mt-2 text-[#A8B3CF]">
          State store ({courses.length}): {courses.join(', ') || '(empty)'}
        </div>
      </div>
    </div>
  );
}

/* 5. AI DIMENSION LABS */
function AiDimensionLab({ levelId }: { levelId: string }) {
  const [threshold, setThreshold] = useState(0.5);
  const [includeOutlier, setIncludeOutlier] = useState(false);

  if (levelId === 'A1' || levelId === 'A2') {
    const base = [12, 14, 15, 16, 18];
    const nums = includeOutlier ? [...base, 95] : base;
    const mean = (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
    const sorted = [...nums].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median =
      sorted.length % 2 === 0
        ? ((sorted[mid - 1] + sorted[mid]) / 2).toFixed(1)
        : sorted[mid].toFixed(1);

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#A8B3CF]">Mean vs Median Sensitivity to Outliers</span>
          <Button
            variant={includeOutlier ? 'gold' : 'secondary'}
            size="sm"
            onClick={() => setIncludeOutlier((v) => !v)}
          >
            {includeOutlier ? 'Remove Outlier (95)' : 'Inject Outlier (95)'}
          </Button>
        </div>
        <div className="grid gap-3 font-mono text-xs sm:grid-cols-3">
          <div className="rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] p-3">
            <div className="text-[#A8B3CF]">Dataset</div>
            <div className="mt-1 text-[#F8FAFC]">[{nums.join(', ')}]</div>
          </div>
          <div className="rounded-xl border border-[#C084FC]/30 bg-[#080D1A] p-3">
            <div className="text-[#A8B3CF]">Mean</div>
            <div className="mt-1 text-base font-bold tabular-nums text-[#C084FC]">{mean}</div>
          </div>
          <div className="rounded-xl border border-[#64F4C3]/30 bg-[#080D1A] p-3">
            <div className="text-[#A8B3CF]">Median</div>
            <div className="mt-1 text-base font-bold tabular-nums text-[#64F4C3]">{median}</div>
          </div>
        </div>
      </div>
    );
  }

  // Classification threshold & Confusion Matrix (A3..A8)
  const samples = [
    { p: 0.92, y: 1 },
    { p: 0.76, y: 1 },
    { p: 0.58, y: 0 },
    { p: 0.44, y: 1 },
    { p: 0.31, y: 0 },
    { p: 0.14, y: 0 },
  ];
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  for (const s of samples) {
    const pred = s.p >= threshold ? 1 : 0;
    if (pred === 1 && s.y === 1) tp++;
    else if (pred === 1 && s.y === 0) fp++;
    else if (pred === 0 && s.y === 0) tn++;
    else fn++;
  }
  const accuracy = Math.round(((tp + tn) / samples.length) * 100);
  const precision = tp + fp > 0 ? Math.round((tp / (tp + fp)) * 100) : 0;
  const recall = tp + fn > 0 ? Math.round((tp / (tp + fn)) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex w-full min-w-0 flex-wrap items-center gap-3 text-xs text-[#F8FAFC] sm:w-auto">
          <span>
            Decision Threshold:{' '}
            <strong className="font-mono text-[#C084FC] tabular-nums">
              {threshold.toFixed(2)}
            </strong>
          </span>
          <input
            type="range"
            min={0.1}
            max={0.9}
            step={0.05}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-full max-w-[200px] sm:w-36"
          />
        </label>
        <div className="font-mono text-xs text-[#64F4C3] tabular-nums">
          Acc: {accuracy}% · Prec: {precision}% · Rec: {recall}%
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5 font-mono text-xs sm:grid-cols-4">
        <div className="rounded-xl border border-[#64F4C3]/35 bg-[#080D1A] p-3">
          <div className="text-[#A8B3CF]">TP</div>
          <div className="mt-1 text-lg font-bold tabular-nums text-[#64F4C3]">{tp}</div>
        </div>
        <div className="rounded-xl border border-[#FBBF24]/35 bg-[#080D1A] p-3">
          <div className="text-[#A8B3CF]">FP</div>
          <div className="mt-1 text-lg font-bold tabular-nums text-[#FBBF24]">{fp}</div>
        </div>
        <div className="rounded-xl border border-[#FBBF24]/35 bg-[#080D1A] p-3">
          <div className="text-[#A8B3CF]">FN</div>
          <div className="mt-1 text-lg font-bold tabular-nums text-[#FBBF24]">{fn}</div>
        </div>
        <div className="rounded-xl border border-[#22D3EE]/35 bg-[#080D1A] p-3">
          <div className="text-[#A8B3CF]">TN</div>
          <div className="mt-1 text-lg font-bold tabular-nums text-[#22D3EE]">{tn}</div>
        </div>
      </div>
    </div>
  );
}

/* 6. INTERNSHIP CITADEL LABS */
function InternshipCitadelLab({ level }: { level: Level }) {
  const [filter, setFilter] = useState<'ALL' | 'ERROR' | 'WARN'>('ALL');
  const [timerRunning, setTimerRunning] = useState(false);
  const [seconds, setSeconds] = useState(90);

  useEffect(() => {
    if (!timerRunning || seconds <= 0) return;
    const id = window.setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, seconds]);

  if (level.id === 'I6' || level.id === 'I7' || level.id === 'I8') {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[#A8B3CF]">
            90-Second Interview Rehearsal Timer & Capstone Check
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold tabular-nums text-[#FBBF24]">
              {String(Math.floor(seconds / 60)).padStart(2, '0')}:
              {String(seconds % 60).padStart(2, '0')}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setTimerRunning((v) => !v)}
            >
              <Play className="h-3.5 w-3.5" />
              {timerRunning ? 'Pause' : 'Start'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTimerRunning(false);
                setSeconds(90);
              }}
            >
              Reset
            </Button>
          </div>
        </div>
        <div className="rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] p-3 text-xs text-[#A8B3CF]">
          Career Capstones ({roles.length}):{' '}
          <span className="text-[#F8FAFC]">
            {roles.map((r) => `${r}: ${curriculum.routes[r].project}`).slice(0, 3).join(' · ')}
          </span>
        </div>
      </div>
    );
  }

  const sampleLogs =
    level.log && level.log.length > 0
      ? level.log
      : [
          'INFO  auth-service: login succeeded for user_14',
          'WARN  gateway: slow upstream response (420ms)',
          'ERROR db-pool: connection timeout on shard_2',
          'INFO  ci-runner: 14/14 unit tests passed',
        ];
  const visible = sampleLogs.filter((l) =>
    filter === 'ALL' ? true : l.toUpperCase().includes(filter)
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-[#A8B3CF]">Interactive Log & Incident Filter</span>
        <div className="flex gap-1.5">
          {(['ALL', 'ERROR', 'WARN'] as const).map((f) => (
            <Button
              key={f}
              variant={filter === f ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>
      </div>
      <pre className="m-0 max-h-40 max-w-full overflow-x-auto overflow-y-auto rounded-xl border border-[#A8B3CF]/20 bg-[#060A14] p-3 font-mono text-xs text-[#A7F3D0]">
        {visible.join('\n') || 'No matching log entries.'}
      </pre>
    </div>
  );
}

export function InteractiveVisualiser({ level }: { level: Level }) {
  const prefix = level.id[0];

  return (
    <div className="sb-surface space-y-3 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A8B3CF]/15 pb-2.5">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#22D3EE]">
            Interactive Concept Simulator
          </span>
          <h3 className="mt-0.5 text-base font-bold text-[#F8FAFC]">
            Explore {level.title} Live
          </h3>
        </div>
        <span className="font-mono text-xs text-[#A8B3CF]">{level.world}</span>
      </div>

      {prefix === 'P' &&
        (level.id === 'P3' || level.id === 'P4' ? (
          <ProgrammingLoopCallLab />
        ) : (
          <ProgrammingVariableLab isBranch={level.id === 'P2'} />
        ))}
      {prefix === 'D' && <DsaLab levelId={level.id} />}
      {prefix === 'C' && <CoreSystemsLab levelId={level.id} />}
      {prefix === 'S' && <SoftwareBuilderLab levelId={level.id} />}
      {prefix === 'A' && <AiDimensionLab levelId={level.id} />}
      {prefix === 'I' && <InternshipCitadelLab level={level} />}
    </div>
  );
}
