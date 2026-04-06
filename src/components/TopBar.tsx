import { Play, Loader, Command, CornerDownLeft, LayoutLR, LayoutTB, Sun, Moon } from './Icons';
import type { Lang } from '../types';

type LayoutDir = 'lr' | 'tb';
type Theme = 'dark' | 'light';

interface TopBarProps {
  lang: Lang;
  running: boolean;
  layoutDir: LayoutDir;
  theme: Theme;
  onLangChange: (lang: Lang) => void;
  onLayoutChange: (dir: LayoutDir) => void;
  onThemeToggle: () => void;
  onRun: () => void;
}

export default function TopBar({
  lang,
  running,
  layoutDir,
  theme,
  onLangChange,
  onLayoutChange,
  onThemeToggle,
  onRun,
}: TopBarProps) {
  const isDark = theme === 'dark';
  return (
    <div id="topbar">
      <div id="logo">
        <span className="ljs">
          Exe<span className="lts">cly</span>
        </span>
        <span className="logo-sub">JS/TS Compiler</span>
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

      <div id="layout-pill">
        <button
          className={'layout-btn' + (layoutDir === 'lr' ? ' layout-active' : '')}
          title="Left / Right"
          onClick={() => onLayoutChange('lr')}
        >
          <LayoutLR size={13} />
        </button>
        <button
          className={'layout-btn' + (layoutDir === 'tb' ? ' layout-active' : '')}
          title="Top / Bottom"
          onClick={() => onLayoutChange('tb')}
        >
          <LayoutTB size={13} />
        </button>
      </div>

      <div id="theme-toggle-wrap">
        <button
          id="theme-toggle"
          onClick={onThemeToggle}
          title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          <span className="toggle-track">
            <span className="toggle-thumb">{isDark ? <Moon size={11} /> : <Sun size={11} />}</span>
          </span>
        </button>
      </div>

      <button id="run-btn" className={'m-' + lang} onClick={onRun} disabled={running}>
        {running ? (
          <>
            <Loader size={13} className="spin" />
            <span>Running…</span>
          </>
        ) : (
          <>
            <Play size={12} />
            <span>Run</span>
            <span className="kbd">
              <Command size={9} />
              <CornerDownLeft size={9} />
            </span>
          </>
        )}
      </button>
    </div>
  );
}
