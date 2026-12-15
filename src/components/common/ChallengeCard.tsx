import type { Challenge } from '../../types/curriculum';

interface ChallengeCardProps {
  challenge: Challenge;
  index: number;
}

export function ChallengeCard({ challenge, index }: ChallengeCardProps) {
  const isBoss = index === 3;

  return (
    <article
      className={`sb-card space-y-4 p-5 sm:p-6 ${
        isBoss ? 'border-[#8B5CF6]/40' : ''
      }`}
    >
      <div>
        <span
          className={`font-mono text-xs font-semibold uppercase tracking-widest ${
            isBoss ? 'text-[#8B5CF6]' : 'text-[#22D3EE]'
          }`}
        >
          {isBoss ? 'Boss Battle' : `Practice 0${index + 1}`}
        </span>
        <h3 className="mt-1 text-xl font-bold text-[#F8FAFC]">{challenge.name}</h3>
        <p className="mt-1.5 mb-0 text-sm text-[#A8B3CF]">{challenge.task}</p>
      </div>

      <div className="space-y-2">
        {challenge.tests.map((test, idx) => (
          <div
            key={`${test.input}-${idx}`}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 px-3.5 py-2.5 font-mono text-xs"
          >
            <span className="text-[#A8B3CF]">
              {test.input || '(empty input)'}
            </span>
            <span className="text-[#64F4C3]">→ {test.expected}</span>
          </div>
        ))}
      </div>

      <details className="border-t border-[#A8B3CF]/15 pt-3">
        <summary className="text-sm font-medium text-[#FBBF24]">Hint</summary>
        <p className="mt-2 mb-0 text-sm text-[#A8B3CF]">{challenge.hint}</p>
      </details>

      <details className="border-t border-[#A8B3CF]/15 pt-3">
        <summary className="text-sm font-medium text-[#64F4C3]">Worked solution</summary>
        <pre className="mt-3">{challenge.solution}</pre>
      </details>
    </article>
  );
}
