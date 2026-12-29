# top-level-function

Enforce top-level function to be declared using `function` instead of arrow function or function expression. With auto-fix.

## Rule Details

<!-- eslint-skip -->
```ts
// 👎 bad
export const square = (a: number, b: number): number => {
  const a2 = a * a
  const b2 = b * b
  return a2 + b2 + 2 * a * b
}
```

<!-- eslint-skip -->
```ts
// 👎 bad
export const square = function (a: number, b: number): number {
  const a2 = a * a
  const b2 = b * b
  return a2 + b2 + 2 * a * b
}
```

<!-- eslint-skip -->
```js
// 👍 good
export function square(a: number, b: number): number {
  const a2 = a * a
  const b2 = b * b
  return a2 + b2 + 2 * a * b
}
```

### Exceptions

The rule ignores a variable with a type annotation.

<!-- eslint-skip -->
```ts
// 👍 ok
export const square: MyFunction = (a: number, b: number): number => {
  const a2 = a * a
  const b2 = b * b
  return a2 + b2 + 2 * a * b
}
```

It also ignores functions that would behave differently as a declaration: a function expression with a name other than the variable's, and an arrow function using the `this` or `arguments` around it.

<!-- eslint-skip -->
```js
// 👍 ok
export const factorial = function inner(n) {
  return n ? n * inner(n - 1) : 1
}

export const getContext = () => {
  return this
}
```

### Comments

Comments in the parameters, the return type and the body are kept. When there is a comment anywhere else, such as before the `=>`, the function is reported without a fix.
