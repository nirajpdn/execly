import type { Lang, CursorPos, Problem } from '../types';

interface StatusBarProps {
  lang: Lang;
  cursor: CursorPos;
  problems: Problem[];
}

export default function StatusBar({ lang, cursor, problems }: StatusBarProps) {
  const errCount = problems.filter((p) => p.sev === 'error').length;
  const warnCount = problems.filter((p) => p.sev === 'warn').length;

  let statusClass = 'si s-ok';
  let statusText = '● Ready';
  if (errCount > 0) {
    statusClass = 'si s-err';
    statusText = `● ${errCount} error${errCount > 1 ? 's' : ''}`;
  } else if (warnCount > 0) {
    statusClass = 'si s-warn';
    statusText = `● ${warnCount} warning${warnCount > 1 ? 's' : ''}`;
  }

  return (
    <div id="statusbar">
      <span className={`si s-${lang}`} id="sb-lang">
        {lang.toUpperCase()}
      </span>
      <span className="si" id="sb-cur">
        Ln {cursor.line}, Col {cursor.col}
      </span>
      {cursor.selLen > 0 && (
        <span className="si" id="sb-sel">
          ({cursor.selLen} selected)
        </span>
      )}
      <div id="sb-r">
        <span className={statusClass} id="sb-st">
          {statusText}
        </span>
      </div>
    </div>
  );
}
