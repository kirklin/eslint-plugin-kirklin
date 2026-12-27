# indent-unindent

Enforce consistent indentation style for content inside template string with `unindent` tag.

## Rule Details

<!-- eslint-skip -->
```js
// 👎 bad
import { unindent } from '../utils'

const cases = [
  unindent`
const foo = {
  bar: 'baz', qux: 'quux',
  fez: 'fum'
}`,
  unindent`
      if (true) {
        console.log('hello')
      }`,
]
```

<!-- eslint-skip -->
```js
// 👍 good
import { unindent } from '../utils'

const cases = [
  unindent`
    const foo = {
      bar: 'baz', qux: 'quux',
      fez: 'fum'
    }
  `,
  unindent`
    if (true) {
      console.log('hello')
    }
  `,
]
```

By default, this rule applies to template tags named `unindent`, `unIndent`, or `$`. It is specifically designed for the `unindent` utility function, which removes leading and trailing empty lines from a template string and strips common indentation from each line. This rule adjusts only the content within the template string without affecting the runtime result.

## Options

```ts
export default {
  rules: {
    "kirklin/indent-unindent": [
      "error",
      {
        indent: 2,
        tags: ["$", "unindent", "unIndent"],
      }
    ],
  },
};
```

### `indent`

- Type: `number`
- Default: `2`

Number of spaces to indent the template content relative to the surrounding code.

### `tags`

- Type: `string[]`
- Default: `['$', 'unindent', 'unIndent']`

The list of template tag identifiers the rule applies to. Matching is done by identifier name only — the rule does not check where the tag is imported from, so any local alias with one of these names will be picked up.

## Known Issues

This rule reports errors in files that use `CRLF`. Use `LF` line endings, for example with [`style/linebreak-style`](https://eslint.style/rules/linebreak-style).
