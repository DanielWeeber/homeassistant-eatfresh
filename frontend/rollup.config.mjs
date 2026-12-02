import resolve from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import typescript from "@rollup/plugin-typescript";

/**
 * Reads the template literal that starts at the backtick `open` of `code`, with every ${…} inside it, however
 * deeply templates, strings and blocks nest there. Returns the static text pieces of this template (as offsets,
 * the expressions left out) and the offset just behind its closing backtick.
 */
function readTemplate(code, open) {
  const pieces = [];
  let start = open + 1;
  let i = start;
  while (i < code.length) {
    const c = code[i];
    if (c === "\\") {
      i += 2;
    } else if (c === "`") {
      pieces.push([start, i]);
      return { pieces, end: i + 1 };
    } else if (c === "$" && code[i + 1] === "{") {
      pieces.push([start, i]);
      i = skipExpression(code, i + 2);
      start = i;
    } else {
      i += 1;
    }
  }
  throw new Error(`unterminated template literal at offset ${open}`);
}

/** Skips the expression of a ${…} that starts at `from`; returns the offset just behind its closing brace. */
function skipExpression(code, from) {
  let depth = 0;
  let i = from;
  while (i < code.length) {
    const c = code[i];
    if (c === "`") {
      i = readTemplate(code, i).end;
    } else if (c === '"' || c === "'") {
      i += 1;
      while (i < code.length && code[i] !== c) i += code[i] === "\\" ? 2 : 1;
      i += 1;
    } else if (c === "/" && code[i + 1] === "/") {
      while (i < code.length && code[i] !== "\n") i += 1;
    } else if (c === "/" && code[i + 1] === "*") {
      const close = code.indexOf("*/", i + 2);
      if (close < 0) throw new Error(`unterminated comment at offset ${i}`);
      i = close + 2;
    } else if (c === "{") {
      depth += 1;
      i += 1;
    } else if (c === "}") {
      if (depth === 0) return i + 1;
      depth -= 1;
      i += 1;
    } else {
      i += 1;
    }
  }
  throw new Error(`unterminated \${…} at offset ${from}`);
}

/**
 * Comments inside the style sheets are notes for developers. The minifier takes out the comments of the script
 * but not the text of the style sheets, so they go here, before it: only in the static text of the templates
 * tagged css`...` of each compiled module, so that no other string or pattern of the bundle can be touched.
 * Each template is read to its real end, also when a ${…} inside it holds another template. A comment that
 * still stands in a style sheet afterwards (one that runs across a ${…}) stops the build.
 *
 * Limits (the tag is found with a regular expression, not with a parser): "css`" may stand in the sources only as
 * the tag of a style sheet, never in a comment, a string or the text of another template; and a ${…} inside a
 * style sheet holds no regular expression with a quote or a backquote in it. Neither happens today (every style
 * sheet is plain text), and most breaches stop the build (see noCommentLeft), but not every one would.
 */
const stripCssComments = {
  name: "strip-css-comments",
  transform(code, id) {
    if (!/\.ts$/.test(id)) return null;
    // The compiler writes the tag as "css `".
    const tag = /\bcss\s*`/g;
    const cuts = [];
    let m;
    while ((m = tag.exec(code))) {
      const { pieces, end } = readTemplate(code, m.index + m[0].length - 1);
      for (const [a, b] of pieces) {
        const text = code.slice(a, b);
        const clean = text.replace(/\/\*[\s\S]*?\*\//g, "");
        if (clean.includes("/*") || clean.includes("*/"))
          this.error(`a comment in a css\`…\` template is not closed within one piece of static text`);
        if (clean !== text) cuts.push([a, b, clean]);
      }
      tag.lastIndex = end;
    }
    if (!cuts.length) return null;
    let out = "";
    let at = 0;
    for (const [a, b, clean] of cuts) {
      out += code.slice(at, a) + clean;
      at = b;
    }
    return { code: out + code.slice(at), map: null };
  },
};

/**
 * The last word on the finished file: after the minifier no comment of the script is left, so any "*\/" is the
 * end of a comment that came from a style sheet. Then the build fails and names the place.
 */
const noCommentLeft = {
  name: "no-comment-left",
  renderChunk(code, chunk) {
    const at = code.indexOf("*/");
    if (at >= 0)
      this.error(`${chunk.fileName}: a comment is left in the bundle near "${code.slice(Math.max(0, at - 60), at + 2)}"`);
    return null;
  },
};

// Two self-contained files: the sidebar panel (the interface of 1.0.0) and the dashboard cards.
const bundle = (input, file) => ({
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
    stripCssComments,
    terser({ ecma: 2022, module: true, format: { comments: false } }),
    noCommentLeft,
  ],
});

export default [bundle("src/eatfresh-panel.ts", "eatfresh-panel.js"), bundle("src/eatfresh-cards.ts", "eatfresh-cards.js")];
