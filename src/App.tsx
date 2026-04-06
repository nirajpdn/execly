import { useState, useRef, useCallback, useEffect } from 'react';
import TopBar from './components/TopBar';
import Editor from './components/Editor';
import OutputPanel from './components/OutputPanel';
import StatusBar from './components/StatusBar';
import Resizer from './components/Resizer';
import { getJSLint, getTSDiagnostics } from './utils/linter';
import { compileTS, transpileJS, execute } from './utils/runner';
import './App.css';

import type { Lang, Problem, ConsoleLine, CursorPos, EditorHandle } from './types';

type TabKey = 'console' | 'problems' | 'compiled';
type LayoutDir = 'lr' | 'tb';
type Theme = 'dark' | 'light';

export default function App() {
  const [theme, setTheme] = useState<Theme>('dark');
  const [lang, setLang] = useState<Lang>('js');
  const [problems, setProblems] = useState<Problem[]>([]);
  const [consoleLines, setConsoleLines] = useState<ConsoleLine[]>([]);
  const [compiledJS, setCompiledJS] = useState('');
  const [cursor, setCursor] = useState<CursorPos>({ line: 1, col: 1, selLen: 0 });
  const [running, setRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('console');
  const [outWidth, setOutWidth] = useState(400);
  const [outHeight, setOutHeight] = useState(300);
  const [layoutDir, setLayoutDir] = useState<LayoutDir>('lr');
  const [stdinValue, setStdinValue] = useState('');

  const editorRef = useRef<EditorHandle>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);

  const clearConsole = useCallback(() => setConsoleLines([]), []);

  // ── run ──────────────────────────────────────────────────
  const runCode = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setActiveTab('console');
    setConsoleLines([]);

    // Local helpers that batch via functional setState to avoid stale closure issues.
    const addL = (type: ConsoleLine['type'], text = '') =>
      setConsoleLines((prev) => [
        ...prev,
        type === 'divider' ? { type: 'divider' } : { type, text },
      ]);
    const addD = () => setConsoleLines((prev) => [...prev, { type: 'divider' }]);

    addL('sys', `▶ ${lang.toUpperCase()} · ${new Date().toLocaleTimeString()}`);
    addD();

    const code = editorRef.current?.getValue() ?? '';
    const t0 = performance.now();

    // Run diagnostics synchronously before execution.
    const diags = lang === 'ts' ? getTSDiagnostics(code) : getJSLint(code);
    setProblems(diags);

    const addLine = (line: ConsoleLine) => setConsoleLines((prev) => [...prev, line]);

    try {
      let jsCode = code;

      if (lang === 'ts') {
        addL('sys', '⚙ Compiling TypeScript…');
        jsCode = compileTS(code);
        setCompiledJS(jsCode);
        addL('sys', '✓ Compiled successfully');
        addD();
      } else {
        addL('sys', '⚙ Transpiling with Babel…');
        jsCode = transpileJS(code);
        setCompiledJS(jsCode);
        addD();
      }

      const result = execute(jsCode, addLine);
      await result.catch((e: unknown) => addL('error', e instanceof Error ? e.message : String(e)));

      await new Promise<void>((r) => setTimeout(r, 80));
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      addL('error', e.message);
      e.stack
        ?.split('\n')
        .slice(1, 4)
        .forEach((l) => addL('error', '  ' + l.trim()));
    }

    addD();
    addL('sys', `✓ Done in ${(performance.now() - t0).toFixed(1)}ms`);
    setRunning(false);
  }, [lang, running]);

  // ── global keyboard shortcuts ────────────────────────────
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runCode();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        clearConsole();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [runCode, clearConsole]);

  return (
    <>
      <TopBar
        lang={lang}
        running={running}
        layoutDir={layoutDir}
        theme={theme}
        onLangChange={setLang}
        onLayoutChange={setLayoutDir}
        onThemeToggle={toggleTheme}
        onRun={runCode}
      />
      <div id="layout" className={layoutDir === 'tb' ? 'layout-tb' : ''}>
        <Editor
          ref={editorRef}
          lang={lang}
          theme={theme}
          onCursorChange={setCursor}
          onProblemsChange={setProblems}
          onRun={runCode}
        />
        <Resizer dir={layoutDir} onResize={layoutDir === 'lr' ? setOutWidth : setOutHeight} />
        <OutputPanel
          activeTab={activeTab}
          onTabChange={setActiveTab}
          consoleLines={consoleLines}
          problems={problems}
          compiledJS={compiledJS}
          stdinValue={stdinValue}
          onStdinChange={setStdinValue}
          onClear={clearConsole}
          style={layoutDir === 'lr' ? { width: outWidth } : { height: outHeight }}
        />
      </div>
      <StatusBar lang={lang} cursor={cursor} problems={problems} />
    </>
  );
}
