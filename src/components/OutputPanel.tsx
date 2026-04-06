import { esc } from '../utils/format';
import type { ConsoleLine, Problem } from '../types';

function EmptyState() {
  return (
    <div className="empty">
      <div className="empty-icon">⚡</div>
      <div className="empty-msg">Ready to run</div>
      <div className="empty-sub">⌘ Enter &nbsp;/&nbsp; Ctrl Enter</div>
    </div>
  );
}

function ConsoleLineItem({ line }: { line: ConsoleLine }) {
  if (line.type === 'divider') return <div className="cl-div" />;
  const icon =
    ({ log: '›', info: 'ℹ', warn: '⚠', error: '✖', sys: '·' } as const)[line.type] ?? '›';
  return (
    <div className={`cl t-${line.type}`}>
      <span className="cl-icon">{icon}</span>
      <span className="cl-text" dangerouslySetInnerHTML={{ __html: esc(line.text) }} />
    </div>
  );
}

function ProblemItem({ prob }: { prob: Problem }) {
  return (
    <div className={`prob ${prob.sev === 'error' ? 'pe' : 'pw'}`}>
      <span style={{ marginTop: 1 }}>{prob.sev === 'error' ? '⊗' : '⚠'}</span>
      <div>
        <div className="prob-msg">{prob.msg}</div>
        <div className="prob-loc">
          Line {prob.line}, Col {prob.col} · {prob.code}
        </div>
      </div>
    </div>
  );
}

type TabKey = 'console' | 'problems' | 'compiled';

interface OutputPanelProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  consoleLines: ConsoleLine[];
  problems: Problem[];
  compiledJS: string;
  stdinValue: string;
  onStdinChange: (val: string) => void;
  style?: React.CSSProperties;
}

const TABS: { key: TabKey; label: string; id: string }[] = [
  { key: 'console', label: 'Output', id: 'ot-c' },
  { key: 'problems', label: 'Problems', id: 'ot-p' },
  { key: 'compiled', label: 'JS Out', id: 'ot-j' },
];

export default function OutputPanel({
  activeTab,
  onTabChange,
  consoleLines,
  problems,
  compiledJS,
  stdinValue,
  onStdinChange,
  style,
}: OutputPanelProps) {
  return (
    <div id="out-side" style={style}>
      <div id="out-header">
        <span id="out-label">Console</span>
        <div className="otabs">
          {TABS.map((t) => (
            <div
              key={t.key}
              id={t.id}
              className={'otab' + (activeTab === t.key ? ' on' : '')}
              onClick={() => onTabChange(t.key)}
            >
              {t.label}
              {t.key === 'problems' && problems.length > 0 && (
                <span className="pbadge">{problems.length}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div id="panel-console" className={'out-panel' + (activeTab === 'console' ? ' show' : '')}>
        {consoleLines.length === 0 ? (
          <EmptyState />
        ) : (
          consoleLines.map((line, i) => <ConsoleLineItem key={i} line={line} />)
        )}
      </div>

      <div id="panel-problems" className={'out-panel' + (activeTab === 'problems' ? ' show' : '')}>
        {problems.length === 0 ? (
          <div id="no-probs">No problems detected ✅</div>
        ) : (
          problems.map((p, i) => <ProblemItem key={i} prob={p} />)
        )}
      </div>

      <div id="panel-compiled" className={'out-panel' + (activeTab === 'compiled' ? ' show' : '')}>
        {compiledJS}
      </div>

      <div id="stdin-row">
        <label id="stdin-lbl" htmlFor="stdin">
          stdin / input
        </label>
        <textarea
          id="stdin"
          value={stdinValue}
          onChange={(e) => onStdinChange(e.target.value)}
          placeholder="Program input (if needed)…"
        />
      </div>
    </div>
  );
}
