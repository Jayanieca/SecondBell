import { useState } from 'react';
import { BarChart3, Table2 } from 'lucide-react';
import type { SkillEvaluationRecord } from '../../types/curriculum';

interface SkillRadarChartProps {
  evaluations: SkillEvaluationRecord[];
}

export function SkillRadarChart({ evaluations }: SkillRadarChartProps) {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [activeIndex, setActiveIndex] = useState<number>(0);

  if (evaluations.length === 0) return null;

  const size = 340;
  const center = size / 2;
  const maxRadius = 112;
  const levels = [25, 50, 75, 100];
  const count = evaluations.length;

  const pointFor = (idx: number, valuePct: number) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, valuePct)) / 100) * maxRadius;
    return {
      x: center + Math.cos(angle) * r,
      y: center + Math.sin(angle) * r,
      labelX: center + Math.cos(angle) * (maxRadius + 24),
      labelY: center + Math.sin(angle) * (maxRadius + 24),
    };
  };

  const targetPoints = evaluations
    .map((e, i) => {
      const p = pointFor(i, e.targetScore);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const demonstratedPoints = evaluations
    .map((e, i) => {
      const p = pointFor(i, Math.max(4, e.demonstratedScore));
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const focusedSkill = evaluations[activeIndex] ?? evaluations[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-xs text-[#A8B3CF]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#64F4C3]" />
            Demonstrated
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm border border-[#22D3EE]" />
            Target Role Requirement
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#A8B3CF]/20 bg-[#080D1A] p-1">
          <button
            type="button"
            onClick={() => setViewMode('chart')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors sm:min-h-[32px] ${
              viewMode === 'chart'
                ? 'bg-[#17223B] text-[#64F4C3]'
                : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Radar
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors sm:min-h-[32px] ${
              viewMode === 'table'
                ? 'bg-[#17223B] text-[#64F4C3]'
                : 'text-[#A8B3CF] hover:text-[#F8FAFC]'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
            Accessible Table
          </button>
        </div>
      </div>

      {viewMode === 'chart' ? (
        <div className="grid items-center gap-4 md:grid-cols-[1fr_220px]">
          <svg
            viewBox={`-68 -10 ${size + 136} ${size + 20}`}
            className="mx-auto w-full max-w-[400px]"
            role="img"
            aria-label="Interactive skill profile radar chart"
          >
            <defs>
              <linearGradient id="radar-demo-fill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#64F4C3" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.25" />
              </linearGradient>
            </defs>

            {/* Concentric Grid Rings */}
            {levels.map((lvl) => {
              const ringPts = evaluations
                .map((_, i) => {
                  const p = pointFor(i, lvl);
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                })
                .join(' ');
              return (
                <polygon
                  key={lvl}
                  points={ringPts}
                  fill="none"
                  stroke="#A8B3CF"
                  strokeOpacity="0.16"
                  strokeWidth="1"
                />
              );
            })}

            {/* Axis Spokes */}
            {evaluations.map((_, i) => {
              const outer = pointFor(i, 100);
              return (
                <line
                  key={i}
                  x1={center}
                  y1={center}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="#A8B3CF"
                  strokeOpacity="0.2"
                  strokeWidth="1"
                />
              );
            })}

            {/* Target Polygon */}
            <polygon
              points={targetPoints}
              fill="none"
              stroke="#22D3EE"
              strokeWidth="1.8"
              strokeDasharray="5 4"
            />

            {/* Demonstrated Polygon */}
            <polygon
              points={demonstratedPoints}
              fill="url(#radar-demo-fill)"
              stroke="#64F4C3"
              strokeWidth="2.4"
            />

            {/* Interactive Skill Vertices & Labels */}
            {evaluations.map((skill, i) => {
              const pt = pointFor(i, Math.max(4, skill.demonstratedScore));
              const lblPt = pointFor(i, 100);
              const isSelected = activeIndex === i;
              const shortLabel =
                skill.skillName.length > 15
                  ? `${skill.skillName.slice(0, 14)}…`
                  : skill.skillName;

              return (
                <g
                  key={skill.skillName}
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => setActiveIndex(i)}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 6 : 4.2}
                    fill={isSelected ? '#FBBF24' : '#64F4C3'}
                    stroke="#080D1A"
                    strokeWidth="1.5"
                  />
                  <text
                    x={lblPt.labelX}
                    y={lblPt.labelY}
                    textAnchor={
                      lblPt.labelX < center - 10
                        ? 'end'
                        : lblPt.labelX > center + 10
                        ? 'start'
                        : 'middle'
                    }
                    dominantBaseline="middle"
                    fill={isSelected ? '#F8FAFC' : '#A8B3CF'}
                    fontSize="10"
                    fontWeight={isSelected ? '700' : '500'}
                  >
                    {shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Focused Vertex Detail Panel */}
          {focusedSkill && (
            <div className="rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/80 p-4 text-xs">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#22D3EE]">
                Selected Axis
              </div>
              <div className="mt-1 text-base font-bold text-[#F8FAFC]">
                {focusedSkill.skillName}
              </div>
              <div className="mt-3 space-y-2 font-mono">
                <div className="flex justify-between">
                  <span className="text-[#A8B3CF]">Classification</span>
                  <span className="font-semibold text-[#64F4C3]">
                    {focusedSkill.classification}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A8B3CF]">Demonstrated</span>
                  <span className="font-bold text-[#F8FAFC] tabular-nums">
                    {focusedSkill.demonstratedScore}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A8B3CF]">Target</span>
                  <span className="text-[#22D3EE] tabular-nums">
                    {focusedSkill.targetScore}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A8B3CF]">Confidence</span>
                  <span className="text-[#FBBF24]">{focusedSkill.confidence}</span>
                </div>
              </div>
              {focusedSkill.classification === 'UNASSESSED' && (
                <p className="mt-2.5 mb-0 text-[11px] text-[#FBBF24]">
                  More assessment required.
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#A8B3CF]/20 font-mono text-[11px] text-[#A8B3CF]">
                <th className="py-2 pr-3">Skill</th>
                <th className="py-2 pr-3">Level</th>
                <th className="py-2 pr-3">Demonstrated</th>
                <th className="py-2 pr-3">Target</th>
                <th className="py-2">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {evaluations.map((e) => (
                <tr key={e.skillName} className="border-b border-[#A8B3CF]/10">
                  <td className="py-2.5 pr-3 font-medium text-[#F8FAFC]">{e.skillName}</td>
                  <td className="py-2.5 pr-3 font-mono text-[#64F4C3]">
                    {e.classification}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-[#F8FAFC] tabular-nums">
                    {e.demonstratedScore}%
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-[#22D3EE] tabular-nums">
                    {e.targetScore}%
                  </td>
                  <td className="py-2.5 font-mono text-[#A8B3CF]">{e.confidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
