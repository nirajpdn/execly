# Execly — JS / TS Compiler

An in-browser JavaScript and TypeScript compiler/playground built with React + Vite. No server required — all compilation and execution happens in your browser tab.

## Features

- **JavaScript** execution via Babel transpilation + sandboxed `new Function`
- **TypeScript** compilation via the official `tsc` API (`ts.transpileModule`) and full type diagnostics (`ts.createProgram`)
- **CodeMirror 6** editor with One Dark theme, syntax highlighting, bracket matching, and inline lint markers
- **Problems panel** showing TS type errors / JS style warnings with line/col info
- **JS Out panel** showing the compiled output of your TS or Babel-transpiled JS
- Resizable editor / output split pane
- Status bar with cursor position and live error/warning count
- `stdin` input area (available to code at runtime as needed)

## Tech Stack

| Layer            | Package                                              |
| ---------------- | ---------------------------------------------------- |
| UI framework     | React 18 + Vite 5                                    |
| Editor           | CodeMirror 6 (`codemirror`, `@codemirror/*`)         |
| TS compilation   | `typescript` (official npm package, runs in-browser) |
| JS transpilation | `@babel/standalone`                                  |
| Theme            | `@codemirror/theme-one-dark`                         |
| Linting          | `@codemirror/lint`                                   |

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

Then open [http://localhost:5173](http://localhost:5173).

## Project Structure

```
src/
  components/
    TopBar.jsx        # Language switcher, Run & Clear buttons
    Editor.jsx        # CodeMirror 6 editor (forwardRef)
    OutputPanel.jsx   # Output / Problems / JS Out tabs + stdin
    StatusBar.jsx     # Bottom bar — lang, cursor, error count
    Resizer.jsx       # Drag-to-resize handle between panes
  utils/
    templates.js      # Default JS and TS starter snippets
    linter.js         # getJSLint, getTSDiagnostics, getCM6Diagnostics
    runner.js         # compileTS (tsc), transpileJS (Babel), execute (sandbox)
    format.js         # esc(), fmtArgs() helpers
  App.jsx             # Root component — all state lives here
  App.css             # All styles (dark theme, layout, CM6 overrides)
  main.jsx            # ReactDOM entry point
index.html
vite.config.js
```

## Keyboard Shortcuts

| Shortcut           | Action                                  |
| ------------------ | --------------------------------------- |
| `⌘ / Ctrl + Enter` | Run code                                |
| `⌘ / Ctrl + K`     | Clear console                           |
| `⌘ / Ctrl + /`     | Toggle comment (via CM6 default keymap) |
| `Tab`              | Indent                                  |
| `Shift + Tab`      | Unindent                                |
