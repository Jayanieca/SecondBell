import { useEffect, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import {
  bracketMatching,
  defaultHighlightStyle,
  indentOnInput,
  syntaxHighlighting,
} from '@codemirror/language';
import { oneDark } from '@codemirror/theme-one-dark';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { sql } from '@codemirror/lang-sql';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';

export type EditorLanguageId =
  | 'python'
  | 'javascript'
  | 'c'
  | 'cpp'
  | 'java'
  | 'sql'
  | 'html'
  | 'css'
  | 'plaintext';

export type EditorThemeId = 'one-dark' | 'midnight';

interface CodeEditorPaneProps {
  value: string;
  onChange: (next: string) => void;
  language: EditorLanguageId;
  theme?: EditorThemeId;
  fontSize?: 12 | 14 | 16;
  minHeight?: string;
  ariaLabel?: string;
}

function resolveLanguageExtension(language: EditorLanguageId) {
  switch (language) {
    case 'python':
      return python();
    case 'javascript':
      return javascript({ jsx: true });
    case 'c':
    case 'cpp':
      return cpp();
    case 'java':
      return java();
    case 'sql':
      return sql();
    case 'html':
      return html();
    case 'css':
      return css();
    default:
      return [];
  }
}

function buildMidnightTheme(fontSize: number) {
  return EditorView.theme(
    {
      '&': {
        backgroundColor: '#060a14',
        color: '#f8fafc',
        fontSize: `${fontSize}px`,
        fontFamily: 'var(--font-mono)',
      },
      '.cm-content': {
        caretColor: '#64f4c3',
        padding: '12px 0',
      },
      '.cm-gutters': {
        backgroundColor: '#080d1a',
        color: '#64748b',
        borderRight: '1px solid rgba(168, 179, 207, 0.14)',
      },
      '.cm-activeLineGutter': {
        backgroundColor: '#10182b',
        color: '#64f4c3',
      },
      '.cm-activeLine': {
        backgroundColor: 'rgba(34, 211, 238, 0.06)',
      },
      '&.cm-focused .cm-cursor': {
        borderLeftColor: '#64f4c3',
      },
      '&.cm-focused .cm-selectionBackground, ::selection': {
        backgroundColor: 'rgba(34, 211, 238, 0.22)',
      },
      '.cm-matchingBracket': {
        backgroundColor: 'rgba(100, 244, 195, 0.22)',
        outline: '1px solid rgba(100, 244, 195, 0.6)',
      },
    },
    { dark: true }
  );
}

function buildOneDarkSizeTheme(fontSize: number) {
  return EditorView.theme({
    '&': {
      fontSize: `${fontSize}px`,
      fontFamily: 'var(--font-mono)',
    },
    '.cm-content': {
      padding: '12px 0',
    },
  });
}

export function CodeEditorPane({
  value,
  onChange,
  language,
  theme = 'one-dark',
  fontSize = 14,
  minHeight = '320px',
  ariaLabel = 'Code editor',
}: CodeEditorPaneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const langCompartment = useRef(new Compartment());
  const themeCompartment = useRef(new Compartment());
  const sizeCompartment = useRef(new Compartment());

  useEffect(() => {
    if (!containerRef.current) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        indentOnInput(),
        bracketMatching(),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
        langCompartment.current.of(resolveLanguageExtension(language)),
        themeCompartment.current.of(
          theme === 'one-dark'
            ? oneDark
            : [syntaxHighlighting(defaultHighlightStyle, { fallback: true }), buildMidnightTheme(fontSize)]
        ),
        sizeCompartment.current.of(
          theme === 'one-dark' ? buildOneDarkSizeTheme(fontSize) : buildMidnightTheme(fontSize)
        ),
        EditorView.theme({
          '&': { minHeight },
          '.cm-scroller': { overflow: 'auto', minHeight },
        }),
        EditorView.contentAttributes.of({ 'aria-label': ariaLabel }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();
    if (currentDoc !== value) {
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: value },
      });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: langCompartment.current.reconfigure(resolveLanguageExtension(language)),
    });
  }, [language]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: [
        themeCompartment.current.reconfigure(
          theme === 'one-dark'
            ? oneDark
            : [
                syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
                buildMidnightTheme(fontSize),
              ]
        ),
        sizeCompartment.current.reconfigure(
          theme === 'one-dark'
            ? buildOneDarkSizeTheme(fontSize)
            : buildMidnightTheme(fontSize)
        ),
      ],
    });
  }, [theme, fontSize]);

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-[14px] border border-[#A8B3CF]/20 bg-[#060A14]"
    />
  );
}
