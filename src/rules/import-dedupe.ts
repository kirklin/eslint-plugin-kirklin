import type { TSESTree } from "@typescript-eslint/utils";
import { createEslintRule } from "../utils";

export const RULE_NAME = "import-dedupe";
export type MessageIds = "importDedupe";
export type Options = [];

export default createEslintRule<Options, MessageIds>({
  name: RULE_NAME,
  meta: {
    type: "problem",
    docs: {
      description: "Fix duplication in imports",
    },
    fixable: "code",
    schema: [],
    messages: {
      importDedupe: "Expect no duplication in imports",
    },
  },
  defaultOptions: [],
  create: (context) => {
    return {
      ImportDeclaration(node) {
        if (node.specifiers.length <= 1) {
          return;
        }

        const { sourceCode } = context;
        const seen = new Map<string, TSESTree.ImportClause>();
        node.specifiers.forEach((n) => {
          const id = n.local.name;
          const first = seen.get(id);
          if (first) {
            context.report({
              node,
              loc: {
                start: n.loc.end,
                end: n.loc.start,
              },
              messageId: "importDedupe",
              fix(fixer) {
                // Different imports under one name, only the user knows which one to keep
                if (first.type !== n.type || sourceCode.getText(first) !== sourceCode.getText(n)) {
                  return null;
                }
                const next = sourceCode.getTokenAfter(n)!;
                if (next.value !== ",") {
                  return fixer.remove(n);
                }
                if (sourceCode.commentsExistBetween(n, next)) {
                  return null;
                }
                return fixer.removeRange([n.range[0], next.range[1]]);
              },
            });
          } else {
            seen.set(id, n);
          }
        });
      },
    };
  },
});
