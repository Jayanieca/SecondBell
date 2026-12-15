import { BookOpen, Code2, ExternalLink, FileText, GraduationCap } from 'lucide-react';
import type { Level } from '../../types/curriculum';

type ResourceCategory =
  | 'Official Documentation'
  | 'Further Reading'
  | 'Additional Practice'
  | 'Supplementary Learning';

function classifyResource(url: string): {
  category: ResourceCategory;
  label: string;
} {
  const lower = url.toLowerCase();
  if (
    lower.includes('docs.python.org') ||
    lower.includes('developer.mozilla.org') ||
    lower.includes('react.dev') ||
    lower.includes('sqlite.org') ||
    lower.includes('git-scm.com') ||
    lower.includes('en.cppreference.com') ||
    lower.includes('docs.oracle.com') ||
    lower.includes('docs.docker.com') ||
    lower.includes('docs.github.com') ||
    lower.includes('flask.palletsprojects.com') ||
    lower.includes('nodejs.org') ||
    lower.includes('pytorch.org/docs') ||
    lower.includes('scikit-learn.org/stable')
  ) {
    return {
      category: 'Official Documentation',
      label: new URL(url).hostname.replace(/^www\./, ''),
    };
  }

  if (
    lower.includes('exercism') ||
    lower.includes('leetcode') ||
    lower.includes('sqlbolt') ||
    lower.includes('learngitbranching') ||
    lower.includes('flexboxfroggy')
  ) {
    return {
      category: 'Additional Practice',
      label: new URL(url).hostname.replace(/^www\./, ''),
    };
  }

  if (
    lower.includes('youtube') ||
    lower.includes('stanford') ||
    lower.includes('mit') ||
    lower.includes('cs50') ||
    lower.includes('course')
  ) {
    return {
      category: 'Supplementary Learning',
      label: new URL(url).hostname.replace(/^www\./, ''),
    };
  }

  return {
    category: 'Further Reading',
    label: new URL(url).hostname.replace(/^www\./, ''),
  };
}

const GROUP_META: Record<
  ResourceCategory,
  { icon: typeof BookOpen; color: string; desc: string }
> = {
  'Official Documentation': {
    icon: BookOpen,
    color: 'text-[#64F4C3]',
    desc: 'Primary language specifications and authoritative API manuals.',
  },
  'Further Reading': {
    icon: FileText,
    color: 'text-[#22D3EE]',
    desc: 'Deep technical guides, open textbooks, and architectural references.',
  },
  'Additional Practice': {
    icon: Code2,
    color: 'text-[#FBBF24]',
    desc: 'Hands-on sandboxes and interactive drills aligned with this topic.',
  },
  'Supplementary Learning': {
    icon: GraduationCap,
    color: 'text-[#C084FC]',
    desc: 'University lectures and extended conceptual walkthroughs.',
  },
};

export function ResourcesTab({ level }: { level: Level }) {
  const grouped: Record<ResourceCategory, Array<{ url: string; host: string }>> = {
    'Official Documentation': [],
    'Further Reading': [],
    'Additional Practice': [],
    'Supplementary Learning': [],
  };

  for (const src of level.sources) {
    try {
      const { category, label } = classifyResource(src);
      grouped[category].push({ url: src, host: label });
    } catch {
      grouped['Further Reading'].push({ url: src, host: src });
    }
  }

  const orderedCategories = Object.keys(grouped) as ResourceCategory[];

  return (
    <div className="space-y-5">
      <div className="sb-card p-6">
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#64F4C3]">
          Curated Reference Library · {level.id}
        </span>
        <h2 className="mt-1 text-2xl font-bold text-[#F8FAFC]">
          Approved Resources for {level.title}
        </h2>
        <p className="mt-1.5 mb-0 text-sm text-[#A8B3CF]">
          All {level.sources.length} external reference link
          {level.sources.length === 1 ? '' : 's'} below come directly from the Track B
          curriculum database and open in a new tab.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {orderedCategories.map((cat) => {
          const items = grouped[cat];
          const meta = GROUP_META[cat];
          const Icon = meta.icon;
          if (items.length === 0) return null;

          return (
            <div key={cat} className="sb-card space-y-3 p-5">
              <div className="flex items-center gap-2">
                <Icon className={`h-4 w-4 ${meta.color}`} />
                <h3 className="text-base font-bold text-[#F8FAFC]">{cat}</h3>
              </div>
              <p className="m-0 text-xs text-[#A8B3CF]">{meta.desc}</p>

              <div className="space-y-2 pt-1">
                {items.map((item) => (
                  <a
                    key={item.url}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start justify-between gap-2 rounded-xl border border-[#A8B3CF]/15 bg-[#080D1A]/75 p-3 text-xs text-[#22D3EE] transition-colors hover:border-[#22D3EE]"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[#F8FAFC]">{item.host}</div>
                      <div className="mt-0.5 break-all text-[#A8B3CF]">{item.url}</div>
                    </div>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
