import type { TSESTree } from "@typescript-eslint/utils";
import type { SourceCode } from "@typescript-eslint/utils/ts-eslint";
import { createEslintRule } from "../utils";

export const RULE_NAME = "top-level-function";
export type MessageIds = "topLevelFunctionDeclaration";
export type Options = [];

/**
 * Whether an arrow function uses the `this` or `arguments` around it. A function
 * declaration has its own, so the two would not be the same.
 */
function usesOuterContext(fn: TSESTree.ArrowFunctionExpression, sourceCode: Readonly<SourceCode>): boolean {
  function usesOuterThis(node: TSESTree.Node): boolean {
    switch (node.type) {
      case "ThisExpression": {
        return true;
      }
      case "FunctionDeclaration":
      case "FunctionExpression":
      case "StaticBlock": {
        return false;
      }
    }
    return (sourceCode.visitorKeys[node.type] ?? []).some((key) => {
      // The value of a class field is evaluated with the instance as `this`
      if ((node.type === "PropertyDefinition" || node.type === "AccessorProperty") && key === "value") {
        return false;
      }
      const child = node[key as keyof typeof node] as unknown as TSESTree.Node | (TSESTree.Node | null)[] | null | undefined;
      return [child].flat().some(i => i && usesOuterThis(i));
    });
  }

  return usesOuterThis(fn)
    || !!sourceCode.getScope?.(fn).through.some(i => i.identifier.name === "arguments");
}

export default createEslintRule<Options, MessageIds>({
  name: RULE_NAME,
  meta: {
    type: "problem",
    docs: {
      description: "Enforce top-level functions to be declared with function keyword",
    },
    fixable: "code",
    schema: [],
    messages: {
      topLevelFunctionDeclaration: "Top-level functions should be declared with function keyword",
    },
  },
  defaultOptions: [],
  create: (context) => {
    return {
      VariableDeclaration(node) {
        if (node.parent.type !== "Program" && node.parent.type !== "ExportNamedDeclaration") {
          return;
        }

        if (node.declarations.length !== 1) {
          return;
        }
        if (node.kind !== "const") {
          return;
        }
        if (node.declare) {
          return;
        }

        const declaration = node.declarations[0];

        if (
          declaration.init?.type !== "ArrowFunctionExpression"
          && declaration.init?.type !== "FunctionExpression"
        ) {
          return;
        }
        if (declaration.id?.type !== "Identifier") {
          return;
        }
        if (declaration.id.typeAnnotation) {
          return;
        }
        if (
          declaration.init.body.type !== "BlockStatement"
          && declaration.id?.loc.start.line === declaration.init?.body.loc.end.line
        ) {
          return;
        }

        const { sourceCode } = context;
        const fnExpression = declaration.init;
        const body = declaration.init.body;
        const id = declaration.id;

        // The function may call itself by its own name, which a declaration cannot keep
        if (fnExpression.type === "FunctionExpression" && fnExpression.id && fnExpression.id.name !== id.name) {
          return;
        }
        if (fnExpression.type === "ArrowFunctionExpression" && usesOuterContext(fnExpression, sourceCode)) {
          return;
        }

        context.report({
          node,
          loc: {
            start: id.loc.start,
            end: body.loc.start,
          },
          messageId: "topLevelFunctionDeclaration",
          fix(fixer) {
            const { typeParameters, params, returnType } = fnExpression;
            const open = sourceCode.getFirstToken(fnExpression, token =>
              token.value === "(" && token.range[0] >= (typeParameters?.range[1] ?? 0));

            // From the type parameters to the return type, with everything in between
            let signature: TSESTree.Range;
            let textSignature: string;
            if (open && (!params.length || open.range[0] < params[0].range[0])) {
              const close = sourceCode.getTokenAfter(params.at(-1) ?? open, token => token.value === ")")!;
              signature = [(typeParameters ?? open).range[0], (returnType ?? close).range[1]];
              textSignature = sourceCode.text.slice(...signature);
            } else {
              // The only parameter of an arrow function, without parentheses
              signature = params[0].range;
              textSignature = `(${sourceCode.getText(params[0])})`;
            }

            // Leave it to the user when a comment has no place in the declaration
            const isKept = (comment: TSESTree.Comment): boolean => [signature, body.range]
              .some(([start, end]) => comment.range[0] >= start && comment.range[1] <= end);
            if (!sourceCode.getCommentsInside(node).every(isKept)) {
              return null;
            }

            const textAsync = fnExpression.async ? "async " : "";
            const textStar = fnExpression.generator ? "*" : "";
            const textBody = body.type === "BlockStatement"
              ? sourceCode.getText(body)
              : `{\n  return ${sourceCode.getText(body)}\n}`;

            const final = `${textAsync}function${textStar} ${id.name} ${textSignature} ${textBody}`;
            return fixer.replaceText(node, final);
          },
        });
      },
    };
  },
});
