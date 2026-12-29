import { run } from "./_test";
import rule, { RULE_NAME } from "./top-level-function";

const valids = [
  "function foo() {}",
  // The function's own name can be used for recursion.
  "const named = function inner(n) { return n ? inner(n - 1) : 0 }",
  // allow arrow function inside function
  "function foo() { const bar = () => {} }",
  // allow arrow function when type is specified
  "const Foo: Bar = () => {}",
  // allow let/var
  "let foo = () => {}",
  // allow arrow function in as
  "const foo = (() => {}) as any",
  // allow iife
  ";(() => {})()",
  // allow export default
  "export default () => {}",
  "export default defineConfig(() => {})",
  // allow one-line arrow function
  "const foo = (x, y) => x + y",
  "const foo = async (x, y) => x + y",
  "const foo = () => String(123)",
  "const foo = () => ({})",
];

const invalids = [
  [
    "const gen = function* () { yield 1 }",
    "function* gen () { yield 1 }",
  ],
  [
    "export const gen = async function* (x) { yield x }",
    "export async function* gen (x) { yield x }",
  ],
  [
    "const foo = (/** @type {string} */ name /* last */) => { return name }",
    "function foo (/** @type {string} */ name /* last */) { return name }",
  ],
  [
    "const foo = function (/* empty */) {}",
    "function foo (/* empty */) {}",
  ],
  [
    "const foo = (x = bar(), /* tail */) => {}",
    "function foo (x = bar(), /* tail */) {}",
  ],
  [
    "const foo = <T extends () => void>(/* empty */): void => {}",
    "function foo <T extends () => void>(/* empty */): void {}",
  ],
  [
    "const foo = async x => { return x }",
    "async function foo (x) { return x }",
  ],
  [
    "const foo = (x, y) => \nx + y",
    "function foo (x, y) {\n  return x + y\n}",
  ],
  [
    "const foo = (as: string, bar: number) => { return as + bar }",
    "function foo (as: string, bar: number) { return as + bar }",
  ],
  [
    "const foo = <K, T extends Boolean>(as: string, bar: number): Omit<T, K> => \nas + bar",
    "function foo <K, T extends Boolean>(as: string, bar: number): Omit<T, K> {\n  return as + bar\n}",
  ],
  [
    "export const foo = () => {}",
    "export function foo () {}",
  ],
  [
    "export const foo = () => \n({})",
    "export function foo () {\n  return {}\n}",
  ],
  [
    "export const foo = async () => \n({})",
    "export async function foo () {\n  return {}\n}",
  ],
  [
    "const foo = function () {}",
    "function foo () {}",
  ],
  [
    "const foo = function (as: string, bar: number) { return as + bar }",
    "function foo (as: string, bar: number) { return as + bar }",
  ],
  [
    "const foo = function <K, T extends Boolean>(as: string, bar: number): Omit<T, K> { return as + bar }",
    "function foo <K, T extends Boolean>(as: string, bar: number): Omit<T, K> { return as + bar }",
  ],
  [
    "export const foo = function () {}",
    "export function foo () {}",
  ],
  [
    "export const foo = function () { \nreturn {} }",
    "export function foo () { \nreturn {} }",
  ],
  [
    "export const foo = async function () { \nreturn {}\n }",
    "export async function foo () { \nreturn {}\n }",
  ],
];

run({
  name: RULE_NAME,
  rule,
  valid: valids,
  invalid: invalids.map(i => ({
    code: i[0],
    output: i[1],
    errors: [{ messageId: "topLevelFunctionDeclaration" }],
  })),
});
