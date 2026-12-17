const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { transformSync } = require("next/dist/build/swc");

// Load the same generated + static registry as the site. Next's SWC compiler
// handles its ES modules and aliases without adding a separate build package.
// An empty environment selects the checked-in generated-posts fallback; sitemap
// generation must not depend on a live API or expose deployment credentials.
async function loadLocalBlogPosts() {
  const root = path.resolve(__dirname, "..");
  const cache = new Map();

  function load(filename) {
    const absolute = path.resolve(filename);
    const relative = path.relative(root, absolute);
    if (relative.startsWith("..") || path.isAbsolute(relative)) {
      throw new Error(`Blog registry import is outside the project: ${filename}`);
    }
    const resolved = [absolute, `${absolute}.js`, `${absolute}.json`].find(
      (candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile(),
    );
    if (!resolved) throw new Error(`Cannot resolve blog registry module: ${filename}`);
    if (cache.has(resolved)) return cache.get(resolved).exports;
    const module = { exports: {} };
    cache.set(resolved, module);
    const source = fs.readFileSync(resolved, "utf8");
    if (resolved.endsWith(".json")) {
      module.exports = JSON.parse(source);
      return module.exports;
    }

    const { code } = transformSync(source, {
      filename: resolved,
      jsc: { parser: { syntax: "ecmascript" }, target: "es2020" },
      module: { type: "commonjs" },
    });
    vm.runInNewContext(code, {
      module,
      exports: module.exports,
      require(specifier) {
        if (specifier.startsWith("@/")) return load(path.join(root, specifier.slice(2)));
        if (specifier.startsWith(".")) return load(path.resolve(path.dirname(resolved), specifier));
        throw new Error(`Blog registry must use local data imports: ${specifier}`);
      },
      process: { env: {} },
      console,
      URL,
      fetch() { throw new Error("Network access is disabled while loading sitemap posts"); },
    }, { filename: resolved, timeout: 10000 });
    return module.exports;
  }

  const posts = await load(path.join(root, "lib/posts.js")).getPosts();
  if (!Array.isArray(posts)) throw new Error("The local blog registry must return an array");
  return posts;
}

module.exports = { loadLocalBlogPosts };
