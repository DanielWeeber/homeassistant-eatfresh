import resolve from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import typescript from "@rollup/plugin-typescript";

/**
 * Comments inside the style sheets of the new interface are notes for developers. The minifier takes out the
 * comments of the script but not the text of the style sheets, so they go here, before it: only inside the
 * templates tagged css`...` of each compiled module, so that no other string or pattern of the bundle can be touched.
 */
const stripCssComments = {
  name: "strip-css-comments",
  transform(code, id) {
    if (!/\.ts$/.test(id)) return null;
    // The compiler writes the tag as "css `".
    const out = code.replace(/\bcss\s*`[^`]*`/g, (sheet) => sheet.replace(/\/\*[\s\S]*?\*\//g, ""));
    return out === code ? null : { code: out, map: null };
  },
};

// Three self-contained files: the sidebar panel, the dashboard cards, and the new interface (1.0.0, second panel).
const bundle = (input, file, beforeMinify = []) => ({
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
    ...beforeMinify,
    terser({ ecma: 2022, module: true, format: { comments: false } }),
  ],
});

export default [
  bundle("src/eatfresh-panel.ts", "eatfresh-panel.js"),
  bundle("src/eatfresh-cards.ts", "eatfresh-cards.js"),
  bundle("src/eatfresh-app.ts", "eatfresh-app.js", [stripCssComments]),
];
