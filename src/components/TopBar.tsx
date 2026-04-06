import { Play, X, Loader, Command, CornerDownLeft, LayoutLR, LayoutTB } from './Icons';
import type { Lang } from '../types';

type LayoutDir = 'lr' | 'tb';

interface TopBarProps {
  lang: Lang;
  running: boolean;
  layoutDir: LayoutDir;
  onLangChange: (lang: Lang) => void;
  onLayoutChange: (dir: LayoutDir) => void;
  onRun: () => void;
  onClear: () => void;
}

export default function TopBar({
  lang,
  running,
  layoutDir,
  onLangChange,
  onLayoutChange,
  onRun,
  onClear,
}: TopBarProps) {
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

      <button id="clear-btn" onClick={onClear}>
        <X size={12} />
        Clear
      </button>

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
