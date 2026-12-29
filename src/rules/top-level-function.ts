import { createEslintRule } from "../utils";

export const RULE_NAME = "top-level-function";
export type MessageIds = "topLevelFunctionDeclaration";
export type Options = [];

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

        const fnExpression = declaration.init;
        // A named expression has its own binding, which the body may reference.
        if (fnExpression.type === "FunctionExpression" && fnExpression.id) {
          return;
        }
        const body = declaration.init.body;
        const id = declaration.id;

        context.report({
          node,
          loc: {
            start: id.loc.start,
            end: body.loc.start,
          },
          messageId: "topLevelFunctionDeclaration",
          fix(fixer) {
            const { sourceCode } = context;
            const code = sourceCode.text;
            const textName = code.slice(id.range[0], id.range[1]);
            const firstParam = fnExpression.params[0];
            const open = firstParam
              ? sourceCode.getTokenBefore(firstParam)
              : sourceCode.getFirstToken(fnExpression, token =>
                  token.value === "(" && token.range[0] >= (fnExpression.typeParameters?.range[1] ?? 0));

            let textArgs: string;
            if (open?.value === "(") {
              const close = sourceCode.getTokenAfter(fnExpression.params.at(-1) ?? open, token => token.value === ")");
              if (!close) {
                return null;
              }
              textArgs = code.slice(open.range[1], close.range[0]);
            } else {
              // An arrow with a single parameter can omit parentheses.
              textArgs = sourceCode.getText(firstParam);
            }
            const textBody = body.type === "BlockStatement"
              ? code.slice(body.range[0], body.range[1])
              : `{\n  return ${code.slice(body.range[0], body.range[1])}\n}`;
            const textGeneric = fnExpression.typeParameters
              ? code.slice(fnExpression.typeParameters.range[0], fnExpression.typeParameters.range[1])
              : "";
            const textTypeReturn = fnExpression.returnType
              ? code.slice(fnExpression.returnType.range[0], fnExpression.returnType.range[1])
              : "";
            const textAsync = fnExpression.async ? "async " : "";
            const star = fnExpression.generator ? "*" : "";

            const final = `${textAsync}function${star} ${textName} ${textGeneric}(${textArgs})${textTypeReturn} ${textBody}`;
            // console.log({
            //   input: code.slice(node.range[0], node.range[1]),
            //   output: final,
            // })
            return fixer.replaceTextRange([node.range[0], node.range[1]], final);
          },
        });
      },
    };
  },
});
