import * as ts from 'typescript';
import type { EditorView } from '@codemirror/view';
import type { Diagnostic } from '@codemirror/lint';
import type { Lang, Problem } from '../types';

/** Returns the byte offset of a 1-based (line, col) position inside `code`. */
function lineColToOffset(code: string, line: number, col: number): number {
  const lines = code.split('\n');
  let offset = 0;
  for (let i = 0; i < line - 1 && i < lines.length; i++) {
    offset += lines[i].length + 1; // +1 for \n
  }
  return offset + Math.max(0, col - 1);
}

/** Basic JS style warnings: var, ==, eval. */
export function getJSLint(code: string): Problem[] {
  const out: Problem[] = [];
  code.split('\n').forEach((line, i) => {
    if (/^\s*(\/\/|\/\*)/.test(line.trim())) return;
    const ln = i + 1;
    if (/\bvar\b/.test(line))
      out.push({
        sev: 'warn',
        msg: "Prefer 'const' or 'let' over 'var'",
        line: ln,
        col: line.indexOf('var') + 1,
        code: 'JS001',
      });
    if (/[^=!<>]==[^=]/.test(line))
      out.push({
        sev: 'warn',
        msg: "Use '===' instead of '=='",
        line: ln,
        col: line.search(/==/) + 1,
        code: 'JS002',
      });
    if (/\beval\s*\(/.test(line))
      out.push({
        sev: 'error',
        msg: 'eval() is dangerous',
        line: ln,
        col: line.indexOf('eval') + 1,
        code: 'JS003',
      });
  });
  return out;
}

/** Full TypeScript diagnostics via tsc running in-browser. */
export function getTSDiagnostics(code: string): Problem[] {
  try {
    const fname = 'main.ts';
    const src = ts.createSourceFile(fname, code, ts.ScriptTarget.ESNext, true);
    const host = ts.createCompilerHost({});
    const custom: ts.CompilerHost = {
      ...host,
      getSourceFile: (n, t) => (n === fname ? src : host.getSourceFile(n, t)),
      readFile: (n) => (n === fname ? code : host.readFile(n)),
      fileExists: (n) => n === fname || host.fileExists(n),
      writeFile: () => {
        /* no-op */
      },
    };
    const prog = ts.createProgram({
      rootNames: [fname],
      options: {
        target: ts.ScriptTarget.ESNext,
        module: ts.ModuleKind.None,
        strict: true,
        noEmit: true,
      },
      host: custom,
    });
    return [...prog.getSyntacticDiagnostics(src), ...prog.getSemanticDiagnostics(src)].map(
      (d): Problem => {
        let line = 1,
          col = 1;
        if (d.start != null) {
          const pre = code.substring(0, d.start).split('\n');
          line = pre.length;
          col = (pre.at(-1) ?? '').length + 1;
        }
        return {
          sev: d.category === ts.DiagnosticCategory.Error ? 'error' : 'warn',
          msg: ts.flattenDiagnosticMessageText(d.messageText, '\n'),
          line,
          col,
          code: 'TS' + d.code,
        };
      }
    );
  } catch {
    return [];
  }
}

/**
 * Returns CodeMirror 6 `Diagnostic` objects for use with the `linter` extension.
 */
export function getCM6Diagnostics(view: EditorView, lang: Lang): Diagnostic[] {
  const code = view.state.doc.toString();
  const raw = lang === 'ts' ? getTSDiagnostics(code) : getJSLint(code);
  const docLen = view.state.doc.length;

  return raw.map((p): Diagnostic => {
    const from = Math.min(lineColToOffset(code, p.line, p.col), docLen);
    const to = Math.min(from + 1, docLen);
    return {
      from,
      to,
      // CM6 uses 'warning', not 'warn'
      severity: p.sev === 'warn' ? 'warning' : 'error',
      message: `${p.msg}  [${p.code}]`,
    };
  });
}
