import { run } from "./_test";
import rule, { RULE_NAME } from "./import-dedupe";

const valids = [
  "import { a } from 'foo'",
];
const invalids: [code: string, output: string | null, errors?: number][] = [
  [
    "import { a, b, a, a, c, a } from 'foo'",
    "import { a, b,   c,  } from 'foo'",
    3,
  ],
  [
    "import { a, a , b } from 'foo'",
    "import { a,  b } from 'foo'",
  ],
  [
    "import { a, a\n, b } from 'foo'",
    "import { a,  b } from 'foo'",
  ],
  [
    "import { a, a /* last */ } from 'foo'",
    "import { a,  /* last */ } from 'foo'",
  ],
  // reported without a fix, which would drop the comment
  ["import { a, a /* again */, b } from 'foo'", null],
  // reported without a fix, as they are not the same import
  ["import a, { a } from 'foo'", null],
  ["import a, * as a from 'foo'", null],
  ["import { type a, a } from 'foo'", null],
  ["import { b as a, c as a } from 'foo'", null],
];

run({
  name: RULE_NAME,
  rule,
  valid: valids,
  invalid: invalids.map(i => ({
    code: i[0],
    output: i[1],
    errors: Array.from({ length: i[2] ?? 1 }, () => ({ messageId: "importDedupe" })),
  })),
});
