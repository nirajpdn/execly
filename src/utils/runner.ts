import * as ts from 'typescript';
import * as Babel from '@babel/standalone';
import type { ConsoleLine } from '../types';

/** Transpile TypeScript → JavaScript using the official tsc. */
export function compileTS(code: string): string {
  const res = ts.transpileModule(code, {
    compilerOptions: {
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.None,
      strict: true,
      experimentalDecorators: true,
      removeComments: false,
    },
  });
  return res.outputText;
}

/** Transpile JavaScript through Babel (handles modern syntax broadly). */
export function transpileJS(code: string): string {
  const result = Babel.transform(code, {
    presets: [['env', { targets: { browsers: 'last 2 Chrome versions' }, modules: false }]],
    filename: 'main.js',
  });
  return result?.code ?? '';
}

/** Subset of console methods exposed inside the sandbox. */
export type SandboxConsole = Pick<
  Console,
  | 'log'
  | 'info'
  | 'warn'
  | 'error'
  | 'table'
  | 'clear'
  | 'assert'
  | 'dir'
  | 'group'
  | 'groupEnd'
  | 'count'
  | 'time'
  | 'timeEnd'
>;

function makeConsoleProxy(addLine: (line: ConsoleLine) => void): SandboxConsole {
  const addL = (type: ConsoleLine['type'], text: string) =>
    addLine(type === 'divider' ? { type: 'divider' } : { type, text });

  const fmt = (args: unknown[]) =>
    args
      .map((a) => {
        if (a === null) return 'null';
        if (a === undefined) return 'undefined';
        if (typeof a === 'string') return a;
        if (typeof a === 'function') return '[Function]';
        try {
          return JSON.stringify(a, null, 2);
        } catch {
          return String(a);
        }
      })
      .join(' ');

  return {
    log: (...a: unknown[]) => addL('log', fmt(a)),
    info: (...a: unknown[]) => addL('info', fmt(a)),
    warn: (...a: unknown[]) => addL('warn', fmt(a)),
    error: (...a: unknown[]) => addL('error', fmt(a)),
    table: (d: unknown) => {
      try {
        addL('log', JSON.stringify(d, null, 2));
      } catch {
        addL('log', String(d));
      }
    },
    clear: () => addL('sys', '[console cleared]'),
    assert: (c: unknown, ...a: unknown[]) => {
      if (!c) addL('error', 'Assertion failed: ' + fmt(a));
    },
    dir: (o: unknown) => {
      try {
        addL('log', JSON.stringify(o, null, 2));
      } catch {
        addL('log', String(o));
      }
    },
    group: (l = '') => addL('sys', `▼ ${l}`),
    groupEnd: () => {
      /* noop */
    },
    count: (l = 'default') => addL('log', `${l}: 1`),
    time: () => {
      /* noop */
    },
    timeEnd: () => {
      /* noop */
    },
  };
}

const SANDBOX_PARAM_NAMES = [
  'console',
  'Math',
  'Date',
  'JSON',
  'Array',
  'Object',
  'String',
  'Number',
  'Boolean',
  'Map',
  'Set',
  'WeakMap',
  'WeakSet',
  'Symbol',
  'Error',
  'TypeError',
  'RangeError',
  'Promise',
  'setTimeout',
  'setInterval',
  'clearTimeout',
  'clearInterval',
  'fetch',
  'parseInt',
  'parseFloat',
  'isNaN',
  'isFinite',
  'encodeURIComponent',
  'decodeURIComponent',
  'Proxy',
  'Reflect',
  'RegExp',
] as const;

/**
 * Execute compiled JS in a sandboxed `new Function` scope.
 * @returns A Promise (the async IIFE result) that callers should await.
 */
export function execute(jsCode: string, addLine: (line: ConsoleLine) => void): Promise<unknown> {
  const proxy = makeConsoleProxy(addLine);
  const wrapped = `return (async()=>{\n${jsCode}\n})()`;
  // eslint-disable-next-line no-new-func
  const fn = new Function(...SANDBOX_PARAM_NAMES, wrapped);
  return fn(
    proxy,
    Math,
    Date,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Map,
    Set,
    WeakMap,
    WeakSet,
    Symbol,
    Error,
    TypeError,
    RangeError,
    Promise,
    setTimeout,
    setInterval,
    clearTimeout,
    clearInterval,
    fetch,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    encodeURIComponent,
    decodeURIComponent,
    Proxy,
    Reflect,
    RegExp
  ) as Promise<unknown>;
}
