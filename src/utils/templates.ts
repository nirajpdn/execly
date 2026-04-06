import type { Lang } from '../types';

export const TPL: Record<Lang, string> = {
  js: `// JavaScript — runs natively in your browser (no server, no AI)
// Ctrl/Cmd + Enter to run

// 1. Basic console output 
console.log("1. Basic console output");
console.log("Hello, World!");
console.info("Info level message");
console.warn("Warning: something looks off");

// 2. Modern JS features
console.log("2. Modern JS features");
const { PI, sqrt } = Math;

const nums = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3];
const unique = [...new Set(nums)].sort((a, b) => a - b);
console.log("Sorted unique:", unique);

// 3. Closures & memoization
console.log("3. Closures & memoization");
function memoize(fn) {
  const cache = new Map();
  return function(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const val = fn.apply(this, args);
    cache.set(key, val);
    return val;
  };
}

const fib = memoize(n => n < 2 ? n : fib(n - 1) + fib(n - 2));
const fibs = Array.from({ length: 11 }, (_, i) => fib(i));
console.log("Fibonacci:", fibs);

// 4. Classes
console.log("4. Classes");
class Vector {
  constructor(x, y) { this.x = x; this.y = y; }
  add(v)   { return new Vector(this.x + v.x, this.y + v.y); }
  scale(s) { return new Vector(this.x * s, this.y * s); }
  get mag()  { return sqrt(this.x ** 2 + this.y ** 2); }
  toString() { return \`Vector(\${this.x}, \${this.y})\`; }
}

const v1 = new Vector(3, 4);
const v2 = new Vector(1, 2);
console.log(String(v1), "mag =", v1.mag);
console.log("v1 + v2 =", String(v1.add(v2)));

// 5. Async / top-level await
console.log("5. Async / top-level await")
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function loadUsers() {
  await sleep(0);
  return [
    { id: 1, name: "Alice", score: 95 },
    { id: 2, name: "Bob",   score: 87 },
    { id: 3, name: "Carol", score: 92 },
  ];
}

const users = await loadUsers();
users.forEach(u => console.log(\`  [\${u.id}] \${u.name} — \${u.score}pts\`));

// 6. Generators
console.log("6. Generators")
function* range(start, end, step = 1) {
  for (let i = start; i < end; i += step) yield i;
}
console.log("Even 0-18:", [...range(0, 19, 2)]);

// 7. Event loop & timers
console.log("7. Event loop & timers")
// Guess the output and run the code

setTimeout(() => {
  console.log("Set timeout 1");
},0)
console.log("Start");
new Promise((resolve) => {
  console.log("Promise 1");
  resolve();
}).then(() => {
  console.log("Promise 1 then");
})
setTimeout(() => {
  console.log("Set timeout 2");
},0)
new Promise((resolve)=> {
  console.log("Promise 2");
  resolve();
}).then(()=>{
  console.log("Promise 2 then");
})
console.log("End");`,

  ts: `// TypeScript — compiled by the official tsc in your browser
// Ctrl/Cmd + Enter to run

// ── 1. Interfaces & type aliases ─────────────────────
interface Point { x: number; y: number; }
type Color = "red" | "green" | "blue";

const palette: Record<Color, string> = {
  red: "#e74c3c", green: "#2ecc71", blue: "#3498db",
};
console.log("Palette:", JSON.stringify(palette));

// ── 2. Generics ───────────────────────────────────────
class Stack<T> {
  private items: T[] = [];
  push(...vals: T[]): this { this.items.push(...vals); return this; }
  pop(): T | undefined      { return this.items.pop(); }
  peek(): T | undefined     { return this.items.at(-1); }
  get size(): number        { return this.items.length; }
  toArray(): T[]            { return [...this.items]; }
}

const s = new Stack<number>().push(10, 20, 30);
console.log("Stack:", s.toArray(), "  peek:", s.peek());

// ── 3. Enums ──────────────────────────────────────────
enum Direction { N = "North", S = "South", E = "East", W = "West" }

const flip: Record<Direction, Direction> = {
  [Direction.N]: Direction.S,
  [Direction.S]: Direction.N,
  [Direction.E]: Direction.W,
  [Direction.W]: Direction.E,
};
console.log("Opposite of North:", flip[Direction.N]);

// ── 4. Utility types ──────────────────────────────────
interface User { id: number; name: string; email: string; age: number; }
type PublicUser  = Omit<User, "email">;
type UserPreview = Pick<User, "id" | "name">;

const user: PublicUser = { id: 1, name: "Alice", age: 30 };
console.log("User:", JSON.stringify(user));

// ── 5. Async with types ───────────────────────────────
async function fetchUsers(): Promise<User[]> {
  await new Promise(r => setTimeout(r, 0));
  return [
    { id: 1, name: "Alice", email: "alice@x.com", age: 28 },
    { id: 2, name: "Bob",   email: "bob@x.com",   age: 34 },
  ];
}

const users = await fetchUsers();
users.forEach(u => console.log(\`  [\${u.id}] \${u.name}  age=\${u.age}\`));

// ── 6. Type narrowing ─────────────────────────────────
function describe(val: string | number | boolean | null): string {
  if (val === null)              return "null";
  if (typeof val === "string")   return \`string("\${val}")\`;
  if (typeof val === "number")   return \`number(\${val.toFixed(2)})\`;
  return \`boolean(\${val})\`;
}
console.log(describe("hello"));
console.log(describe(3.14159));
console.log(describe(true));
console.log(describe(null));

// ── 7. Mapped & conditional types ────────────────────
type Nullable<T> = { [K in keyof T]: T[K] | null };
type IsString<T> = T extends string ? "yes" : "no";

type R1 = IsString<string>;   // "yes"
type R2 = IsString<number>;   // "no"
console.log("Type system works! ✓");`,
};
