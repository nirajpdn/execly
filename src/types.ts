export type Lang = 'js' | 'ts';

export interface Problem {
  sev: 'error' | 'warn';
  msg: string;
  line: number;
  col: number;
  code: string;
}

export interface CursorPos {
  line: number;
  col: number;
  selLen: number;
}

export type ConsoleLine =
  | { type: 'log' | 'info' | 'warn' | 'error' | 'sys'; text: string }
  | { type: 'divider' };

export interface EditorHandle {
  getValue: () => string;
}
