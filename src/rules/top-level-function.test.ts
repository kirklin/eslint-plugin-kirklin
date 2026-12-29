import { run } from "./_test";
import rule, { RULE_NAME } from "./top-level-function";

const valids = [
  "function foo() {}",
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
  // allow function expressions with a name of their own
  "const foo = function inner(n) { return n ? inner(n - 1) : 0 }",
  "export const foo = function* inner() { yield* inner() }",
  // allow arrow functions using what they inherit from the outside
  "const foo = () => { return this }",
  "const foo = (x = this) => { return x }",
  "const foo = () => { return () => this.bar }",
  "const foo = () => { return class { [this.bar] = 1 } }",
  "const foo = () => { return class extends this.Bar {} }",
  "const foo = () => { return arguments[0] }",
  "const foo = () => { return () => arguments }",
];

const invalids: [code: string, output: string | null][] = [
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
  // generators
  [
    "const foo = function* () { yield 1 }",
    "function* foo () { yield 1 }",
  ],
  [
    "export const foo = async function *<T>(x: T) { yield x }",
    "export async function* foo <T>(x: T) { yield x }",
  ],
  // function expressions repeating the variable name
  [
    "const foo = function foo(n) { return n ? foo(n - 1) : 0 }",
    "function foo (n) { return n ? foo(n - 1) : 0 }",
  ],
  // parameters
  [
    "const foo = x => { return (x) }",
    "function foo (x) { return (x) }",
  ],
  [
    "const foo = async x => { return (x) }",
    "async function foo (x) { return (x) }",
  ],
  [
    "const foo = (x => { return x })",
    "function foo (x) { return x }",
  ],
  [
    "const foo = ((x) => { return x });",
    "function foo (x) { return x }",
  ],
  [
    "const foo = (x = (1), { y } = bar(')'),) => { return x + y }",
    "function foo (x = (1), { y } = bar(')'),) { return x + y }",
  ],
  [
    "const foo = <T extends (x: number) => void>(fn: T): ((x: number) => void) => { return fn }",
    "function foo <T extends (x: number) => void>(fn: T): ((x: number) => void) { return fn }",
  ],
  // comments
  [
    "const foo = (/** @type {string} */ name /* last */) => { return name }",
    "function foo (/** @type {string} */ name /* last */) { return name }",
  ],
  [
    "const foo = function (/* empty */) {}",
    "function foo (/* empty */) {}",
  ],
  [
    "const foo = (\n  // first\n  a,\n  b, // second\n) => {}",
    "function foo (\n  // first\n  a,\n  b, // second\n) {}",
  ],
  [
    "const foo = <T /* type */>/* before */(x: T) /* after */ : /* result */ void => { /* body */ }",
    "function foo <T /* type */>/* before */(x: T) /* after */ : /* result */ void { /* body */ }",
  ],
  // `this` and `arguments` of an inner function
  [
    "const foo = () => { return function () { return [this, arguments] } }",
    "function foo () { return function () { return [this, arguments] } }",
  ],
  [
    "const foo = () => { return class { bar = this; accessor quux = this; static { this.baz = 1 } qux() { return this } } }",
    "function foo () { return class { bar = this; accessor quux = this; static { this.baz = 1 } qux() { return this } } }",
  ],
  [
    "const foo = function () { return [this, arguments] }",
    "function foo () { return [this, arguments] }",
  ],
  [
    "const foo = (x) => { return x.arguments }",
    "function foo (x) { return x.arguments }",
  ],
  // reported without a fix, which would drop the comment
  ["const /* name */ foo = () => {}", null],
  ["const foo = /* function */ () => {}", null],
  ["const foo = /* @__PURE__ */ function () {}", null],
  ["const foo = async /* params */ () => {}", null],
  ["const foo = () /* arrow */ => {}", null],
  ["const foo = () => /* body */ {}", null],
  ["const foo = () => (\n  // value\n  bar\n)", null],
  ["const foo = () => {} /* end */;", null],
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
