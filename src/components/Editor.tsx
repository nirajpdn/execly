import { useEffect, useRef, useImperativeHandle, forwardRef, useState, useCallback } from 'react';
import * as prettier from 'prettier/standalone';
import * as parserBabel from 'prettier/plugins/babel';
import * as parserEstree from 'prettier/plugins/estree';
import * as parserTypeScript from 'prettier/plugins/typescript';
import { Sparkles } from './Icons';
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
} from '@codemirror/view';
import { EditorState, Compartment } from '@codemirror/state';
import { defaultKeymap, historyKeymap, history, indentWithTab } from '@codemirror/commands';
import {
  bracketMatching,
  indentOnInput,
  syntaxHighlighting,
  defaultHighlightStyle,
  foldGutter,
} from '@codemirror/language';
import {
  closeBrackets,
  autocompletion,
  closeBracketsKeymap,
  completionKeymap,
} from '@codemirror/autocomplete';
import { lintGutter, linter } from '@codemirror/lint';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';
import { getCM6Diagnostics } from '../utils/linter';
import { TPL } from '../utils/templates';
import type { Lang, EditorHandle, CursorPos, Problem } from '../types';

interface EditorProps {
  lang: Lang;
  theme: 'dark' | 'light';
  onCursorChange: (cursor: CursorPos) => void;
  onProblemsChange: (problems: Problem[]) => void;
  onRun: () => void;
}

const langCompartment = new Compartment();
const linterCompartment = new Compartment();
const themeCompartment = new Compartment();

const Editor = forwardRef<EditorHandle, EditorProps>(function Editor(
  { lang, theme, onCursorChange, onProblemsChange, onRun },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const savedCode = useRef<Record<Lang, string>>({ js: TPL.js, ts: TPL.ts });
  const langRef = useRef<Lang>(lang);
  const onRunRef = useRef(onRun);
  const onCursorRef = useRef(onCursorChange);
  const onProblemsRef = useRef(onProblemsChange);

  // Keep refs in sync so closures always see latest callbacks.
  useEffect(() => {
    onRunRef.current = onRun;
  }, [onRun]);
  useEffect(() => {
    onCursorRef.current = onCursorChange;
  }, [onCursorChange]);
  useEffect(() => {
    onProblemsRef.current = onProblemsChange;
  }, [onProblemsChange]);

  useImperativeHandle(ref, () => ({
    getValue: () => viewRef.current?.state.doc.toString() ?? '',
  }));

  const [prettifying, setPrettifying] = useState(false);

  const handlePrettify = useCallback(async () => {
    const view = viewRef.current;
    if (!view || prettifying) return;
    setPrettifying(true);
    try {
      const code = view.state.doc.toString();
      const formatted = await prettier.format(code, {
        parser: lang === 'ts' ? 'typescript' : 'babel',
        plugins: lang === 'ts' ? [parserTypeScript, parserEstree] : [parserBabel, parserEstree],
        semi: true,
        singleQuote: true,
        trailingComma: 'es5',
        printWidth: 80,
        tabWidth: 2,
      });
      if (formatted !== code) {
        view.dispatch({
          changes: { from: 0, to: view.state.doc.length, insert: formatted },
        });
      }
    } catch {
      // leave code unchanged on parse error
    } finally {
      setPrettifying(false);
    }
  }, [lang, prettifying]);

  // Initialize editor once on mount.
  useEffect(() => {
    if (!containerRef.current) return;

    const buildLinterExt = (l: Lang) =>
      linter((view) => getCM6Diagnostics(view, l), { delay: 500 });

    const view = new EditorView({
      state: EditorState.create({
        doc: savedCode.current[lang],
        extensions: [
          themeCompartment.of(theme === 'dark' ? oneDark : []),
          lineNumbers(),
          highlightActiveLine(),
          highlightActiveLineGutter(),
          drawSelection(),
          foldGutter({
            markerDOM: (open) => {
              const el = document.createElement('span');
              el.className = 'cm-fold-marker';
              el.innerHTML = open
                ? `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`
                : `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>`;
              return el;
            },
          }),
          history(),
          bracketMatching(),
          closeBrackets(),
          indentOnInput(),
          autocompletion(),
          syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          lintGutter(),
          linterCompartment.of(buildLinterExt(lang)),
          langCompartment.of(javascript({ typescript: lang === 'ts', jsx: false })),
          keymap.of([
            {
              key: 'Mod-Enter',
              run: () => {
                onRunRef.current();
                return true;
              },
            },
            indentWithTab,
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            ...completionKeymap,
          ]),
          EditorView.updateListener.of((update) => {
            if (update.selectionSet || update.docChanged) {
              const { state } = update;
              const sel = state.selection.main;
              const line = state.doc.lineAt(sel.head);
              onCursorRef.current({
                line: line.number,
                col: sel.head - line.from + 1,
                selLen: sel.empty ? 0 : Math.abs(sel.to - sel.from),
              });
            }
          }),
          EditorView.theme({
            '&': { height: '100%', fontSize: '13px' },
            '.cm-scroller': {
              fontFamily: "'JetBrains Mono', Consolas, monospace",
              lineHeight: '1.65',
              overflow: 'auto',
            },
            '.cm-content': { padding: '8px 0' },
          }),
        ],
      }),
      parent: containerRef.current,
    });

    viewRef.current = view;
    langRef.current = lang;

    return () => {
      savedCode.current[langRef.current] = view.state.doc.toString();
      view.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reconfigure language + linter when lang prop changes.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    savedCode.current[langRef.current] = view.state.doc.toString();
    langRef.current = lang;

    view.dispatch({
      effects: [
        langCompartment.reconfigure(javascript({ typescript: lang === 'ts', jsx: false })),
        linterCompartment.reconfigure(linter((v) => getCM6Diagnostics(v, lang), { delay: 500 })),
      ],
      changes: {
        from: 0,
        to: view.state.doc.length,
        insert: savedCode.current[lang],
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  // Reconfigure theme when theme prop changes.
  useEffect(() => {
    viewRef.current?.dispatch({
      effects: themeCompartment.reconfigure(theme === 'dark' ? oneDark : []),
    });
  }, [theme]);

  return (
    <div id="ed-side">
      <div id="file-tab">
        <div className="ftab">
          <div className={'fdot fdot-' + lang} />
          <span>{lang === 'js' ? 'main.js' : 'main.ts'}</span>
        </div>
        <button
          className={'prettify-btn' + (prettifying ? ' prettifying' : '')}
          onClick={handlePrettify}
          disabled={prettifying}
          title="Format code (Prettier)"
        >
          <Sparkles size={12} />
          <span>{prettifying ? 'Formatting…' : 'Prettify'}</span>
        </button>
      </div>
      <div id="cm-wrapper" ref={containerRef} />
    </div>
  );
});

export default Editor;
