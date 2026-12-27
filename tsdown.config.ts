import { defineConfig } from "tsdown";

export default defineConfig({
  entry: [
    "src/index.ts",
  ],
  dts: true,
  deps: {
    // Its types cannot be inlined, and none of them are part of ours
    neverBundle: [
      /^@typescript-eslint\//,
    ],
  },
  // Otherwise a bare import of it stays in the types, and users do not have it installed
  treeshake: {
    moduleSideEffects: "no-external",
  },
});
