# eslint-plugin-kirklin

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![bundle][bundle-src]][bundle-href]
[![JSDocs][jsdocs-src]][jsdocs-href]
[![License][license-src]][license-href]
[![javascript_code style][code-style-image]][code-style-url]

ESLint rules for line breaks and imports, used by [`@kirklin/eslint-config`](https://github.com/kirklin/eslint-config).

## Usage

`@kirklin/eslint-config` already includes this plugin. To use the rules on their own:

```bash
pnpm add -D eslint-plugin-kirklin
```

```js
// eslint.config.js
import kirklin from "eslint-plugin-kirklin";

export default [
  {
    plugins: {
      kirklin,
    },
    rules: {
      "kirklin/consistent-list-newline": "error",
    },
  },
];
```

## Rules

| Rule | Description | Fixable | Options |
|-|-|:-:|:-:|
| [`consistent-chaining`](./src/rules/consistent-chaining.md) | Enforce consistent line breaks for chaining member access | ✓ | ✓ |
| [`consistent-list-newline`](./src/rules/consistent-list-newline.md) | Enforce consistent line breaks inside braces and parentheses | ✓ | ✓ |
| [`if-newline`](./src/rules/if-newline.md) | Enforce a newline between `if` and its consequent | ✓ |  |
| [`import-dedupe`](./src/rules/import-dedupe.md) | Remove duplicate names from an import | ✓ |  |
| [`indent-unindent`](./src/rules/indent-unindent.md) | Enforce consistent indentation inside `unindent` template strings | ✓ | ✓ |
| [`no-import-dist`](./src/rules/no-import-dist.md) | Prevent importing from a local `dist` folder |  |  |
| [`no-import-node-modules-by-path`](./src/rules/no-import-node-modules-by-path.md) | Prevent importing from `node_modules` by path |  |  |
| [`no-top-level-await`](./src/rules/no-top-level-await.md) | Prevent top-level `await` |  |  |
| [`no-ts-export-equal`](./src/rules/no-ts-export-equal.md) | Prevent `export =` in TypeScript files |  |  |
| [`top-level-function`](./src/rules/top-level-function.md) | Enforce top-level functions to use the `function` keyword | ✓ |  |

## License

[MIT](./LICENSE) License &copy; 2023-PRESENT [Kirk Lin](https://github.com/kirklin)

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/eslint-plugin-kirklin?style=flat&colorA=080f12&colorB=3491fa
[npm-version-href]: https://npmjs.com/package/eslint-plugin-kirklin
[npm-downloads-src]: https://img.shields.io/npm/dm/eslint-plugin-kirklin?style=flat&colorA=080f12&colorB=3491fa
[npm-downloads-href]: https://npmjs.com/package/eslint-plugin-kirklin
[bundle-src]: https://img.shields.io/bundlephobia/minzip/eslint-plugin-kirklin?style=flat&colorA=080f12&colorB=3491fa&label=minzip
[bundle-href]: https://bundlephobia.com/result?p=eslint-plugin-kirklin
[license-src]: https://img.shields.io/github/license/kirklin/eslint-plugin-kirklin.svg?style=flat&colorA=080f12&colorB=3491fa
[license-href]: https://github.com/kirklin/eslint-plugin-kirklin/blob/main/LICENSE
[jsdocs-src]: https://img.shields.io/badge/jsdocs-reference-080f12?style=flat&colorA=080f12&colorB=3491fa
[jsdocs-href]: https://www.jsdocs.io/package/eslint-plugin-kirklin
[code-style-image]: https://img.shields.io/badge/code__style-%40kirklin%2Feslint--config-3491fa?style=flat&colorA=080f12&colorB=3491fa
[code-style-url]: https://github.com/kirklin/eslint-config/
