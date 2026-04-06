import type { Lang } from '../types';

interface TopBarProps {
  lang: Lang;
  running: boolean;
  onLangChange: (lang: Lang) => void;
  onRun: () => void;
  onClear: () => void;
}

export default function TopBar({ lang, running, onLangChange, onRun, onClear }: TopBarProps) {
  return (
    <div id="topbar">
      <div id="logo">
        <span className="ljs">JS</span>
        <span className="lsep">/</span>
        <span className="lts">TS</span>
        <span className="logo-sub">Compiler</span>
      </div>

      <div id="lang-pill">
        <button
          id="btn-js"
          className={'pill-btn' + (lang === 'js' ? ' pill-js' : '')}
          onClick={() => onLangChange('js')}
        >
          JavaScript
        </button>
        <button
          id="btn-ts"
          className={'pill-btn' + (lang === 'ts' ? ' pill-ts' : '')}
          onClick={() => onLangChange('ts')}
        >
          TypeScript
        </button>
      </div>

      <button id="clear-btn" onClick={onClear}>
        ✕ Clear
      </button>

      <button
        id="run-btn"
        className={'m-' + lang}
        onClick={onRun}
        disabled={running}
      >
        {running ? (
          <>
            <span
              className="spin"
              style={{ borderTopColor: lang === 'js' ? '#000' : '#fff' }}
            />
            <span>Running…</span>
          </>
        ) : (
          <>
            <span>▶</span>
            <span>Run</span>
            <span className="kbd">⌘↵</span>
          </>
        )}
      </button>
    </div>
  );
}
