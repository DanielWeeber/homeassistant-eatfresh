import resolve from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import typescript from "@rollup/plugin-typescript";

/**
 * Comments inside the style sheets of the new interface are notes for developers. The minifier takes out the
 * comments of the script but not the text of the style sheets, so they go here, after it.
 */
const stripCssComments = {
  name: "strip-css-comments",
  renderChunk(code) {
    return code.replace(/\/\*[\s\S]*?\*\//g, "");
  },
};

// Three self-contained files: the sidebar panel, the dashboard cards, and the new interface (1.0.0, second panel).
const bundle = (input, file, after = []) => ({
  input,
  output: {
    file: `../custom_components/eatfresh/frontend/${file}`,
    format: "es",
    inlineDynamicImports: true,
    sourcemap: false,
  },
  plugins: [
    resolve({ browser: true }),
    typescript({ tsconfig: "./tsconfig.json" }),
    terser({ ecma: 2022, module: true, format: { comments: false } }),
    ...after,
  ],
});

export default [
  bundle("src/eatfresh-panel.ts", "eatfresh-panel.js"),
  bundle("src/eatfresh-cards.ts", "eatfresh-cards.js"),
  bundle("src/eatfresh-app.ts", "eatfresh-app.js", [stripCssComments]),
];
